import os
import uuid
from datetime import datetime
from typing import List
from fastapi import UploadFile
from sqlalchemy.orm import Session
from app.models import Notification, User
from app.config import settings


async def save_upload_file(file: UploadFile, folder: str = "complaints") -> str:
    """Save uploaded file and return the file path"""
    # Create upload directory if it doesn't exist
    upload_dir = os.path.join(settings.UPLOAD_DIR, folder)
    os.makedirs(upload_dir, exist_ok=True)
    
    # Generate unique filename
    file_extension = os.path.splitext(file.filename)[1]
    unique_filename = f"{uuid.uuid4()}{file_extension}"
    file_path = os.path.join(upload_dir, unique_filename)
    
    # Save file
    with open(file_path, "wb") as buffer:
        content = await file.read()
        buffer.write(content)
    
    return file_path


def create_notification(
    db: Session,
    user_id: int,
    title: str,
    message: str
) -> Notification:
    """Create a notification for a user"""
    notification = Notification(
        user_id=user_id,
        title=title,
        message=message
    )
    db.add(notification)
    db.commit()
    db.refresh(notification)
    return notification


def notify_complaint_status_change(
    db: Session,
    complaint_id: int,
    citizen_id: int,
    new_status: str
):
    """Send notification when complaint status changes"""
    status_messages = {
        "verified": "Your complaint has been verified by the admin.",
        "assigned": "Your complaint has been assigned to a worker.",
        "in_progress": "Work has started on your complaint.",
        "resolved": "Your complaint has been resolved.",
        "rejected": "Your complaint has been rejected."
    }
    
    message = status_messages.get(new_status, f"Your complaint status has been updated to {new_status}.")
    
    create_notification(
        db=db,
        user_id=citizen_id,
        title=f"Complaint #{complaint_id} Status Update",
        message=message
    )


def notify_worker_assignment(
    db: Session,
    complaint_id: int,
    worker_id: int,
    complaint_title: str
):
    """Notify worker when assigned a complaint"""
    create_notification(
        db=db,
        user_id=worker_id,
        title="New Complaint Assigned",
        message=f"You have been assigned complaint #{complaint_id}: {complaint_title}"
    )


def calculate_distance(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    """Calculate distance between two coordinates in kilometers"""
    from math import radians, cos, sin, asin, sqrt
    
    # Convert to radians
    lon1, lat1, lon2, lat2 = map(radians, [lon1, lat1, lon2, lat2])
    
    # Haversine formula
    dlon = lon2 - lon1
    dlat = lat2 - lat1
    a = sin(dlat/2)**2 + cos(lat1) * cos(lat2) * sin(dlon/2)**2
    c = 2 * asin(sqrt(a))
    r = 6371  # Radius of earth in kilometers
    return c * r
