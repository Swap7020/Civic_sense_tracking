# Project Structure

## Directory Layout

```
PR/
├── app/
│   ├── __init__.py
│   ├── auth.py              # Authentication and authorization
│   ├── config.py            # Configuration settings
│   ├── database.py          # Database connection
│   ├── models.py            # SQLAlchemy models
│   ├── schemas.py           # Pydantic schemas
│   ├── ai_classifier.py     # AI complaint classification
│   ├── utils.py             # Utility functions
│   └── routers/
│       ├── __init__.py
│       ├── auth.py          # Authentication routes
│       ├── admin.py         # Admin routes
│       ├── complaints.py    # Complaint routes
│       ├── worker.py        # Worker routes
│       └── notifications.py # Notification routes
│
├── alembic/                 # Database migrations
│   ├── env.py
│   ├── script.py.mako
│   └── versions/
│
├── uploads/                 # Uploaded files (photos)
├── models/                  # AI models
│
├── main.py                  # FastAPI application entry point
├── init_db.py              # Database initialization script
├── test_api.py             # API testing script
├── start.ps1               # Quick start script (Windows)
│
├── requirements.txt        # Python dependencies
├── .env.example           # Environment variables template
├── .env                   # Environment variables (not in git)
├── .gitignore            # Git ignore rules
│
├── Dockerfile            # Docker configuration
├── docker-compose.yml    # Docker Compose configuration
├── alembic.ini          # Alembic configuration
│
├── README.md            # Project documentation
└── PROJECT_STRUCTURE.md # This file
```

## Key Components

### 1. Models (app/models.py)
- **User**: Admin, Citizen, Worker users
- **Complaint**: Main complaint entity
- **Department**: Organization departments
- **ComplaintPhoto**: Photos attached to complaints
- **StatusHistory**: Track status changes
- **Notification**: User notifications

### 2. API Routes

#### Authentication (`/api/auth`)
- POST `/register` - User registration
- POST `/login` - User login
- GET `/me` - Get current user

#### Complaints (`/api/complaints`)
- POST `/` - Create complaint (Citizen)
- GET `/` - List complaints
- GET `/{id}` - Get complaint details
- PATCH `/{id}` - Update complaint
- POST `/{id}/photos` - Upload photos
- GET `/{id}/history` - Get status history

#### Admin (`/api/admin`)
- GET `/dashboard` - Dashboard statistics
- GET `/complaints` - All complaints
- PATCH `/complaints/{id}/verify` - Verify complaint
- PATCH `/complaints/{id}/assign` - Assign to worker
- GET `/users` - All users
- POST `/departments` - Create department
- GET `/reports/analytics` - Analytics

#### Worker (`/api/worker`)
- GET `/dashboard` - Worker dashboard
- GET `/complaints/assigned` - Assigned complaints
- GET `/complaints/{id}` - Complaint details
- PATCH `/complaints/{id}/accept` - Accept work
- POST `/complaints/{id}/complete` - Mark resolved
- GET `/complaints/{id}/location` - Get location

#### Notifications (`/api/notifications`)
- GET `/` - Get notifications
- GET `/unread/count` - Unread count
- PATCH `/{id}/read` - Mark as read
- PATCH `/read-all` - Mark all as read
- DELETE `/{id}` - Delete notification

### 3. AI Classification (app/ai_classifier.py)
- Automatic complaint categorization
- TensorFlow-based classification
- Rule-based fallback
- Categories:
  - Road Maintenance
  - Water Supply
  - Electricity
  - Waste Management
  - Street Lighting
  - Drainage
  - Public Health
  - Parks and Recreation
  - Traffic
  - Other

### 4. Authentication System
- JWT token-based authentication
- Role-based access control (RBAC)
- Password hashing with bcrypt
- Token expiration

### 5. Notification System
- Real-time notifications
- Status change notifications
- Assignment notifications
- Unread count tracking

## Database Schema

### Users Table
```sql
id, email, username, full_name, phone, 
hashed_password, role, is_active, created_at
```

### Complaints Table
```sql
id, title, description, category, ai_confidence,
status, latitude, longitude, address,
citizen_id, department_id, worker_id,
created_at, verified_at, assigned_at, resolved_at,
resolution_remark
```

### Departments Table
```sql
id, name, description, created_at
```

### Complaint Photos Table
```sql
id, complaint_id, file_path, 
uploaded_by_role, uploaded_at
```

### Status History Table
```sql
id, complaint_id, old_status, new_status,
comment, changed_by, changed_at
```

### Notifications Table
```sql
id, user_id, title, message, 
is_read, created_at
```

## Workflow

### Citizen Workflow
1. Register/Login
2. Create complaint with photos and location
3. AI automatically categorizes complaint
4. Track complaint status
5. Receive notifications
6. View resolution

### Admin Workflow
1. Login to dashboard
2. View all complaints
3. Review AI categories
4. Verify/Reject complaints
5. Assign to department and worker
6. Monitor progress
7. View analytics and reports

### Worker Workflow
1. Login to dashboard
2. View assigned complaints
3. See complaint location on map
4. Accept work
5. Update status
6. Upload progress photos
7. Submit resolution with photos and remarks

## Security Features

1. **Authentication**
   - JWT tokens
   - Secure password hashing
   - Token expiration

2. **Authorization**
   - Role-based access control
   - Route protection
   - Resource ownership validation

3. **Data Validation**
   - Pydantic schemas
   - Input sanitization
   - Type checking

4. **File Upload Security**
   - File type validation
   - Size limits
   - Secure storage

## Environment Variables

```
DATABASE_URL=postgresql://user:password@localhost:5432/complaint_db
SECRET_KEY=your-secret-key
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30
UPLOAD_DIR=./uploads
AI_MODEL_PATH=./models/complaint_classifier.h5
```

## Development Setup

1. Install dependencies: `pip install -r requirements.txt`
2. Setup PostgreSQL database
3. Configure `.env` file
4. Run migrations: `alembic upgrade head`
5. Initialize data: `python init_db.py`
6. Start server: `python main.py`

## Testing

Run the test suite:
```bash
python test_api.py
```

## Deployment

### Docker Deployment
```bash
docker-compose up -d
```

### Manual Deployment
```bash
gunicorn main:app --workers 4 --worker-class uvicorn.workers.UvicornWorker --bind 0.0.0.0:8000
```

## Future Enhancements

1. WebSocket for real-time updates
2. Email/SMS notifications
3. Mobile app integration
4. Advanced analytics
5. Multi-language support
6. Offline mode
7. Report generation (PDF)
8. Payment integration
9. Feedback system
10. Advanced AI features
