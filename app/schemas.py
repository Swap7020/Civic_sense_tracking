from pydantic import BaseModel, EmailStr, Field
from datetime import datetime
from typing import Optional, List
from app.models import UserRole, ComplaintStatus


# User Schemas
class UserBase(BaseModel):
    email: EmailStr
    username: str
    full_name: Optional[str] = None
    phone: Optional[str] = None


class UserCreate(UserBase):
    password: str
    role: UserRole


class UserLogin(BaseModel):
    username: str
    password: str


class UserResponse(UserBase):
    id: int
    role: UserRole
    is_active: bool
    created_at: datetime
    
    class Config:
        from_attributes = True


class Token(BaseModel):
    access_token: str
    token_type: str
    user: UserResponse


# Department Schemas
class DepartmentBase(BaseModel):
    name: str
    description: Optional[str] = None


class DepartmentCreate(DepartmentBase):
    pass


class DepartmentResponse(DepartmentBase):
    id: int
    created_at: datetime
    
    class Config:
        from_attributes = True


# Complaint Schemas
class ComplaintBase(BaseModel):
    title: str
    description: str
    latitude: float
    longitude: float
    address: Optional[str] = None


class ComplaintCreate(ComplaintBase):
    pass


class ComplaintUpdate(BaseModel):
    status: Optional[ComplaintStatus] = None
    department_id: Optional[int] = None
    worker_id: Optional[int] = None
    resolution_remark: Optional[str] = None


class ComplaintPhotoResponse(BaseModel):
    id: int
    file_path: str
    uploaded_by_role: Optional[UserRole]
    uploaded_at: datetime
    
    class Config:
        from_attributes = True


class ComplaintResponse(ComplaintBase):
    id: int
    category: Optional[str]
    ai_confidence: Optional[float]
    status: ComplaintStatus
    citizen_id: int
    department_id: Optional[int]
    worker_id: Optional[int]
    created_at: datetime
    verified_at: Optional[datetime]
    assigned_at: Optional[datetime]
    resolved_at: Optional[datetime]
    resolution_remark: Optional[str]
    photos: List[ComplaintPhotoResponse] = []
    
    class Config:
        from_attributes = True


class ComplaintDetailResponse(ComplaintResponse):
    citizen: UserResponse
    worker: Optional[UserResponse] = None
    department: Optional[DepartmentResponse] = None


# Status History Schemas
class StatusHistoryResponse(BaseModel):
    id: int
    old_status: Optional[ComplaintStatus]
    new_status: ComplaintStatus
    comment: Optional[str]
    changed_by: Optional[int]
    changed_at: datetime
    
    class Config:
        from_attributes = True


# Notification Schemas
class NotificationCreate(BaseModel):
    user_id: int
    title: str
    message: str


class NotificationResponse(BaseModel):
    id: int
    title: str
    message: str
    is_read: bool
    created_at: datetime
    
    class Config:
        from_attributes = True


# Analytics Schemas
class ComplaintStats(BaseModel):
    total_complaints: int
    pending: int
    verified: int
    assigned: int
    in_progress: int
    resolved: int
    rejected: int


class CategoryStats(BaseModel):
    category: str
    count: int
    percentage: float


class DashboardStats(BaseModel):
    complaint_stats: ComplaintStats
    category_distribution: List[CategoryStats]
    recent_complaints: List[ComplaintResponse]
