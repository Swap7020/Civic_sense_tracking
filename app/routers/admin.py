from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import func
from typing import List
from datetime import datetime, timedelta
from app.database import get_db
from app.models import (
    User, Complaint, Department, UserRole, ComplaintStatus
)
from app.schemas import (
    UserResponse, DepartmentCreate, DepartmentResponse,
    ComplaintUpdate, ComplaintStats, CategoryStats, DashboardStats
)
from app.auth import require_role
from app.utils import notify_worker_assignment

router = APIRouter(prefix="/api/admin", tags=["Admin"])


@router.get("/dashboard", response_model=DashboardStats)
def get_admin_dashboard(
    current_user: User = Depends(require_role([UserRole.ADMIN])),
    db: Session = Depends(get_db)
):
    """Get admin dashboard statistics"""
    # Complaint statistics
    total = db.query(Complaint).count()
    pending = db.query(Complaint).filter(Complaint.status == ComplaintStatus.PENDING).count()
    verified = db.query(Complaint).filter(Complaint.status == ComplaintStatus.VERIFIED).count()
    assigned = db.query(Complaint).filter(Complaint.status == ComplaintStatus.ASSIGNED).count()
    in_progress = db.query(Complaint).filter(Complaint.status == ComplaintStatus.IN_PROGRESS).count()
    resolved = db.query(Complaint).filter(Complaint.status == ComplaintStatus.RESOLVED).count()
    rejected = db.query(Complaint).filter(Complaint.status == ComplaintStatus.REJECTED).count()
    
    complaint_stats = ComplaintStats(
        total_complaints=total,
        pending=pending,
        verified=verified,
        assigned=assigned,
        in_progress=in_progress,
        resolved=resolved,
        rejected=rejected
    )
    
    # Category distribution
    category_data = db.query(
        Complaint.category,
        func.count(Complaint.id).label('count')
    ).group_by(Complaint.category).all()
    
    category_distribution = [
        CategoryStats(
            category=cat,
            count=count,
            percentage=round((count / total * 100) if total > 0 else 0, 2)
        )
        for cat, count in category_data
    ]
    
    # Recent complaints
    recent_complaints = db.query(Complaint).order_by(
        Complaint.created_at.desc()
    ).limit(10).all()
    
    return DashboardStats(
        complaint_stats=complaint_stats,
        category_distribution=category_distribution,
        recent_complaints=recent_complaints
    )


@router.get("/complaints", response_model=List[dict])
def get_all_complaints(
    skip: int = 0,
    limit: int = 100,
    status: ComplaintStatus = None,
    current_user: User = Depends(require_role([UserRole.ADMIN])),
    db: Session = Depends(get_db)
):
    """Get all complaints (Admin only)"""
    query = db.query(Complaint)
    
    if status:
        query = query.filter(Complaint.status == status)
    
    complaints = query.order_by(Complaint.created_at.desc()).offset(skip).limit(limit).all()
    return complaints


@router.patch("/complaints/{complaint_id}/verify")
def verify_complaint(
    complaint_id: int,
    approve: bool,
    current_user: User = Depends(require_role([UserRole.ADMIN])),
    db: Session = Depends(get_db)
):
    """Verify or reject a complaint"""
    complaint = db.query(Complaint).filter(Complaint.id == complaint_id).first()
    
    if not complaint:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Complaint not found"
        )
    
    if approve:
        complaint.status = ComplaintStatus.VERIFIED
        complaint.verified_at = datetime.utcnow()
        message = "Complaint verified successfully"
    else:
        complaint.status = ComplaintStatus.REJECTED
        message = "Complaint rejected"
    
    db.commit()
    
    return {"message": message, "complaint": complaint}


@router.patch("/complaints/{complaint_id}/assign")
def assign_complaint(
    complaint_id: int,
    worker_id: int,
    department_id: int,
    current_user: User = Depends(require_role([UserRole.ADMIN])),
    db: Session = Depends(get_db)
):
    """Assign complaint to worker and department"""
    complaint = db.query(Complaint).filter(Complaint.id == complaint_id).first()
    
    if not complaint:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Complaint not found"
        )
    
    # Verify worker exists and has correct role
    worker = db.query(User).filter(
        User.id == worker_id,
        User.role == UserRole.WORKER
    ).first()
    
    if not worker:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Worker not found"
        )
    
    # Verify department exists
    department = db.query(Department).filter(Department.id == department_id).first()
    if not department:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Department not found"
        )
    
    complaint.worker_id = worker_id
    complaint.department_id = department_id
    complaint.status = ComplaintStatus.ASSIGNED
    complaint.assigned_at = datetime.utcnow()
    
    db.commit()
    
    # Notify worker
    notify_worker_assignment(
        db=db,
        complaint_id=complaint_id,
        worker_id=worker_id,
        complaint_title=complaint.title
    )
    
    return {"message": "Complaint assigned successfully", "complaint": complaint}


@router.get("/users", response_model=List[UserResponse])
def get_all_users(
    role: UserRole = None,
    current_user: User = Depends(require_role([UserRole.ADMIN])),
    db: Session = Depends(get_db)
):
    """Get all users"""
    query = db.query(User)
    
    if role:
        query = query.filter(User.role == role)
    
    users = query.all()
    return users


@router.patch("/users/{user_id}/status")
def toggle_user_status(
    user_id: int,
    is_active: bool,
    current_user: User = Depends(require_role([UserRole.ADMIN])),
    db: Session = Depends(get_db)
):
    """Activate or deactivate a user"""
    user = db.query(User).filter(User.id == user_id).first()
    
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )
    
    user.is_active = is_active
    db.commit()
    
    return {"message": f"User {'activated' if is_active else 'deactivated'} successfully"}


@router.post("/departments", response_model=DepartmentResponse, status_code=status.HTTP_201_CREATED)
def create_department(
    department: DepartmentCreate,
    current_user: User = Depends(require_role([UserRole.ADMIN])),
    db: Session = Depends(get_db)
):
    """Create a new department"""
    # Check if department already exists
    existing = db.query(Department).filter(Department.name == department.name).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Department already exists"
        )
    
    new_department = Department(
        name=department.name,
        description=department.description
    )
    
    db.add(new_department)
    db.commit()
    db.refresh(new_department)
    
    return new_department


@router.get("/departments", response_model=List[DepartmentResponse])
def get_departments(
    current_user: User = Depends(require_role([UserRole.ADMIN])),
    db: Session = Depends(get_db)
):
    """Get all departments"""
    departments = db.query(Department).all()
    return departments


@router.get("/reports/analytics")
def get_analytics(
    start_date: str = None,
    end_date: str = None,
    current_user: User = Depends(require_role([UserRole.ADMIN])),
    db: Session = Depends(get_db)
):
    """Get detailed analytics and reports"""
    query = db.query(Complaint)
    
    # Apply date filters if provided
    if start_date:
        query = query.filter(Complaint.created_at >= datetime.fromisoformat(start_date))
    if end_date:
        query = query.filter(Complaint.created_at <= datetime.fromisoformat(end_date))
    
    complaints = query.all()
    
    # Calculate metrics
    total = len(complaints)
    resolved = sum(1 for c in complaints if c.status == ComplaintStatus.RESOLVED)
    avg_resolution_time = None
    
    if resolved > 0:
        resolution_times = [
            (c.resolved_at - c.created_at).total_seconds() / 3600  # hours
            for c in complaints
            if c.resolved_at and c.status == ComplaintStatus.RESOLVED
        ]
        avg_resolution_time = sum(resolution_times) / len(resolution_times) if resolution_times else None
    
    # Category-wise breakdown
    category_breakdown = {}
    for complaint in complaints:
        cat = complaint.category or "Uncategorized"
        if cat not in category_breakdown:
            category_breakdown[cat] = {
                "total": 0,
                "resolved": 0,
                "pending": 0
            }
        category_breakdown[cat]["total"] += 1
        if complaint.status == ComplaintStatus.RESOLVED:
            category_breakdown[cat]["resolved"] += 1
        elif complaint.status in [ComplaintStatus.PENDING, ComplaintStatus.VERIFIED]:
            category_breakdown[cat]["pending"] += 1
    
    return {
        "total_complaints": total,
        "resolved_complaints": resolved,
        "resolution_rate": round((resolved / total * 100) if total > 0 else 0, 2),
        "avg_resolution_time_hours": round(avg_resolution_time, 2) if avg_resolution_time else None,
        "category_breakdown": category_breakdown
    }
