from fastapi import APIRouter, Depends, HTTPException, status, UploadFile, File, Form
from sqlalchemy.orm import Session
from sqlalchemy import func, or_
from typing import List, Optional
from datetime import datetime
from app.database import get_db
from app.models import Complaint, User, UserRole, ComplaintStatus, ComplaintPhoto, StatusHistory
from app.schemas import (
    ComplaintCreate,
    ComplaintResponse,
    ComplaintDetailResponse,
    ComplaintUpdate
)
from app.auth import get_current_active_user, require_role
from app.ai_classifier import classify_complaint
from app.utils import save_upload_file, notify_complaint_status_change

router = APIRouter(prefix="/api/complaints", tags=["Complaints"])


@router.post("/", response_model=ComplaintResponse, status_code=status.HTTP_201_CREATED)
async def create_complaint(
    title: str = Form(...),
    description: str = Form(...),
    latitude: float = Form(...),
    longitude: float = Form(...),
    address: Optional[str] = Form(None),
    photos: List[UploadFile] = File([]),
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """Create a new complaint (Citizen only)"""
    if current_user.role != UserRole.CITIZEN:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only citizens can create complaints"
        )
    
    # AI Classification
    classification = classify_complaint(title, description)
    
    # Create complaint
    new_complaint = Complaint(
        title=title,
        description=description,
        category=classification["category"],
        ai_confidence=classification["confidence"],
        latitude=latitude,
        longitude=longitude,
        address=address,
        citizen_id=current_user.id,
        status=ComplaintStatus.PENDING
    )
    
    db.add(new_complaint)
    db.commit()
    db.refresh(new_complaint)
    
    # Save photos
    for photo in photos:
        file_path = await save_upload_file(photo, f"complaints/{new_complaint.id}")
        complaint_photo = ComplaintPhoto(
            complaint_id=new_complaint.id,
            file_path=file_path,
            uploaded_by_role=UserRole.CITIZEN
        )
        db.add(complaint_photo)
    
    db.commit()
    db.refresh(new_complaint)
    
    return new_complaint


@router.get("/", response_model=List[ComplaintResponse])
def get_complaints(
    skip: int = 0,
    limit: int = 100,
    status: Optional[ComplaintStatus] = None,
    category: Optional[str] = None,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """Get complaints based on user role"""
    query = db.query(Complaint)
    
    # Filter based on role
    if current_user.role == UserRole.CITIZEN:
        query = query.filter(Complaint.citizen_id == current_user.id)
    elif current_user.role == UserRole.WORKER:
        query = query.filter(Complaint.worker_id == current_user.id)
    # Admin sees all complaints
    
    # Apply filters
    if status:
        query = query.filter(Complaint.status == status)
    if category:
        query = query.filter(Complaint.category == category)
    
    complaints = query.order_by(Complaint.created_at.desc()).offset(skip).limit(limit).all()
    return complaints


@router.get("/{complaint_id}", response_model=ComplaintDetailResponse)
def get_complaint(
    complaint_id: int,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """Get complaint details"""
    complaint = db.query(Complaint).filter(Complaint.id == complaint_id).first()
    
    if not complaint:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Complaint not found"
        )
    
    # Check permissions
    if current_user.role == UserRole.CITIZEN and complaint.citizen_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Access denied"
        )
    elif current_user.role == UserRole.WORKER and complaint.worker_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Access denied"
        )
    
    return complaint


@router.patch("/{complaint_id}", response_model=ComplaintResponse)
def update_complaint(
    complaint_id: int,
    complaint_update: ComplaintUpdate,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """Update complaint (Admin/Worker)"""
    complaint = db.query(Complaint).filter(Complaint.id == complaint_id).first()
    
    if not complaint:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Complaint not found"
        )
    
    # Check permissions
    if current_user.role == UserRole.CITIZEN:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Citizens cannot update complaint status"
        )
    
    if current_user.role == UserRole.WORKER and complaint.worker_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You can only update complaints assigned to you"
        )
    
    # Track status change
    old_status = complaint.status
    
    # Update fields
    if complaint_update.status:
        complaint.status = complaint_update.status
        
        if complaint_update.status == ComplaintStatus.VERIFIED:
            complaint.verified_at = datetime.utcnow()
        elif complaint_update.status == ComplaintStatus.ASSIGNED:
            complaint.assigned_at = datetime.utcnow()
        elif complaint_update.status == ComplaintStatus.RESOLVED:
            complaint.resolved_at = datetime.utcnow()
    
    if complaint_update.department_id and current_user.role == UserRole.ADMIN:
        complaint.department_id = complaint_update.department_id
    
    if complaint_update.worker_id and current_user.role == UserRole.ADMIN:
        complaint.worker_id = complaint_update.worker_id
    
    if complaint_update.resolution_remark:
        complaint.resolution_remark = complaint_update.resolution_remark
    
    # Add to status history
    if complaint_update.status and old_status != complaint_update.status:
        status_history = StatusHistory(
            complaint_id=complaint_id,
            old_status=old_status,
            new_status=complaint_update.status,
            changed_by=current_user.id
        )
        db.add(status_history)
        
        # Send notification
        notify_complaint_status_change(
            db=db,
            complaint_id=complaint_id,
            citizen_id=complaint.citizen_id,
            new_status=complaint_update.status.value
        )
    
    db.commit()
    db.refresh(complaint)
    
    return complaint


@router.post("/{complaint_id}/photos", status_code=status.HTTP_201_CREATED)
async def upload_complaint_photos(
    complaint_id: int,
    photos: List[UploadFile] = File(...),
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """Upload additional photos to a complaint"""
    complaint = db.query(Complaint).filter(Complaint.id == complaint_id).first()
    
    if not complaint:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Complaint not found"
        )
    
    # Check permissions
    if current_user.role == UserRole.CITIZEN and complaint.citizen_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Access denied"
        )
    elif current_user.role == UserRole.WORKER and complaint.worker_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Access denied"
        )
    
    # Save photos
    uploaded_photos = []
    for photo in photos:
        file_path = await save_upload_file(photo, f"complaints/{complaint_id}")
        complaint_photo = ComplaintPhoto(
            complaint_id=complaint_id,
            file_path=file_path,
            uploaded_by_role=current_user.role
        )
        db.add(complaint_photo)
        uploaded_photos.append(complaint_photo)
    
    db.commit()
    
    return {"message": f"{len(uploaded_photos)} photos uploaded successfully"}


@router.get("/{complaint_id}/history")
def get_complaint_history(
    complaint_id: int,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """Get complaint status history"""
    complaint = db.query(Complaint).filter(Complaint.id == complaint_id).first()
    
    if not complaint:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Complaint not found"
        )
    
    history = db.query(StatusHistory).filter(
        StatusHistory.complaint_id == complaint_id
    ).order_by(StatusHistory.changed_at.desc()).all()
    
    return history
