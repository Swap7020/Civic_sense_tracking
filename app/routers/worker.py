from fastapi import APIRouter, Depends, HTTPException, status, UploadFile, File, Form
from sqlalchemy.orm import Session
from typing import List, Optional
from datetime import datetime
from app.database import get_db
from app.models import User, Complaint, UserRole, ComplaintStatus, ComplaintPhoto
from app.schemas import ComplaintResponse, ComplaintDetailResponse
from app.auth import require_role
from app.utils import save_upload_file, notify_complaint_status_change

router = APIRouter(prefix="/api/worker", tags=["Worker"])


@router.get("/dashboard")
def get_worker_dashboard(
    current_user: User = Depends(require_role([UserRole.WORKER])),
    db: Session = Depends(get_db)
):
    """Get worker dashboard with assigned complaints"""
    # Get assigned complaints
    assigned_complaints = db.query(Complaint).filter(
        Complaint.worker_id == current_user.id
    ).all()
    
    # Statistics
    total_assigned = len(assigned_complaints)
    in_progress = sum(1 for c in assigned_complaints if c.status == ComplaintStatus.IN_PROGRESS)
    completed = sum(1 for c in assigned_complaints if c.status == ComplaintStatus.RESOLVED)
    pending_acceptance = sum(1 for c in assigned_complaints if c.status == ComplaintStatus.ASSIGNED)
    
    return {
        "total_assigned": total_assigned,
        "in_progress": in_progress,
        "completed": completed,
        "pending_acceptance": pending_acceptance,
        "recent_assignments": assigned_complaints[:10]
    }


@router.get("/complaints/assigned", response_model=List[ComplaintResponse])
def get_assigned_complaints(
    status: Optional[ComplaintStatus] = None,
    current_user: User = Depends(require_role([UserRole.WORKER])),
    db: Session = Depends(get_db)
):
    """Get complaints assigned to current worker"""
    query = db.query(Complaint).filter(Complaint.worker_id == current_user.id)
    
    if status:
        query = query.filter(Complaint.status == status)
    
    complaints = query.order_by(Complaint.assigned_at.desc()).all()
    return complaints


@router.get("/complaints/{complaint_id}", response_model=ComplaintDetailResponse)
def get_assigned_complaint_detail(
    complaint_id: int,
    current_user: User = Depends(require_role([UserRole.WORKER])),
    db: Session = Depends(get_db)
):
    """Get detailed information about an assigned complaint"""
    complaint = db.query(Complaint).filter(
        Complaint.id == complaint_id,
        Complaint.worker_id == current_user.id
    ).first()
    
    if not complaint:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Complaint not found or not assigned to you"
        )
    
    return complaint


@router.patch("/complaints/{complaint_id}/accept")
def accept_complaint(
    complaint_id: int,
    current_user: User = Depends(require_role([UserRole.WORKER])),
    db: Session = Depends(get_db)
):
    """Accept assigned complaint and start work"""
    complaint = db.query(Complaint).filter(
        Complaint.id == complaint_id,
        Complaint.worker_id == current_user.id
    ).first()
    
    if not complaint:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Complaint not found or not assigned to you"
        )
    
    if complaint.status != ComplaintStatus.ASSIGNED:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Complaint is not in assigned status"
        )
    
    complaint.status = ComplaintStatus.IN_PROGRESS
    db.commit()
    
    # Notify citizen
    notify_complaint_status_change(
        db=db,
        complaint_id=complaint_id,
        citizen_id=complaint.citizen_id,
        new_status="in_progress"
    )
    
    return {"message": "Complaint accepted. Work in progress.", "complaint": complaint}


@router.patch("/complaints/{complaint_id}/update-status")
def update_complaint_status(
    complaint_id: int,
    status: ComplaintStatus = Form(...),
    remark: Optional[str] = Form(None),
    current_user: User = Depends(require_role([UserRole.WORKER])),
    db: Session = Depends(get_db)
):
    """Update complaint status"""
    complaint = db.query(Complaint).filter(
        Complaint.id == complaint_id,
        Complaint.worker_id == current_user.id
    ).first()
    
    if not complaint:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Complaint not found or not assigned to you"
        )
    
    complaint.status = status
    
    if remark:
        complaint.resolution_remark = remark
    
    if status == ComplaintStatus.RESOLVED:
        complaint.resolved_at = datetime.utcnow()
    
    db.commit()
    
    # Notify citizen
    notify_complaint_status_change(
        db=db,
        complaint_id=complaint_id,
        citizen_id=complaint.citizen_id,
        new_status=status.value
    )
    
    return {"message": "Status updated successfully", "complaint": complaint}


@router.post("/complaints/{complaint_id}/complete")
async def complete_complaint(
    complaint_id: int,
    resolution_remark: str = Form(...),
    photos: List[UploadFile] = File([]),
    current_user: User = Depends(require_role([UserRole.WORKER])),
    db: Session = Depends(get_db)
):
    """Mark complaint as resolved with photos and remarks"""
    complaint = db.query(Complaint).filter(
        Complaint.id == complaint_id,
        Complaint.worker_id == current_user.id
    ).first()
    
    if not complaint:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Complaint not found or not assigned to you"
        )
    
    # Update complaint
    complaint.status = ComplaintStatus.RESOLVED
    complaint.resolution_remark = resolution_remark
    complaint.resolved_at = datetime.utcnow()
    
    # Save resolution photos
    for photo in photos:
        file_path = await save_upload_file(photo, f"complaints/{complaint_id}/resolution")
        complaint_photo = ComplaintPhoto(
            complaint_id=complaint_id,
            file_path=file_path,
            uploaded_by_role=UserRole.WORKER
        )
        db.add(complaint_photo)
    
    db.commit()
    
    # Notify citizen
    notify_complaint_status_change(
        db=db,
        complaint_id=complaint_id,
        citizen_id=complaint.citizen_id,
        new_status="resolved"
    )
    
    return {
        "message": "Complaint resolved successfully",
        "complaint": complaint
    }


@router.get("/complaints/{complaint_id}/location")
def get_complaint_location(
    complaint_id: int,
    current_user: User = Depends(require_role([UserRole.WORKER])),
    db: Session = Depends(get_db)
):
    """Get complaint location details for navigation"""
    complaint = db.query(Complaint).filter(
        Complaint.id == complaint_id,
        Complaint.worker_id == current_user.id
    ).first()
    
    if not complaint:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Complaint not found or not assigned to you"
        )
    
    return {
        "complaint_id": complaint.id,
        "latitude": complaint.latitude,
        "longitude": complaint.longitude,
        "address": complaint.address,
        "google_maps_url": f"https://www.google.com/maps?q={complaint.latitude},{complaint.longitude}"
    }
