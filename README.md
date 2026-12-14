# Civic Sense Tracking and Reporting

AI-Powered Civic Sense Tracking and Reporting System with Multi-Role Support (Admin, Citizen, Worker)

## Features

### Admin Features
- Login, Register, Dashboard
- View all complaints
- View AI-detected categories
- Verify complaints
- Assign complaints to departments and workers
- Update complaint status
- View reports and analytics
- Manage citizens and workers

### Citizen Features
- Home page
- Register and Login
- Dashboard
- Report issues with photos
- Track complaints
- View "My Complaints" page
- Receive notifications

### Worker Features
- View assigned complaints
- View issue details and photographs
- View complaint location on map
- Accept assigned work
- Update status
- Upload completion photos
- Submit resolution remarks

## Technology Stack

- **Backend**: FastAPI (Python)
- **Database**: PostgreSQL
- **AI/ML**: TensorFlow for complaint classification
- **Maps**: OpenStreetMap integration
- **Authentication**: JWT tokens
- **File Upload**: Support for photos

## Installation

### Prerequisites
- Python 3.9+
- PostgreSQL 12+
- pip

### Setup Steps

1. **Clone the repository**
```bash
cd c:\Users\swapn\PR
```

2. **Create virtual environment**
```bash
python -m venv venv
venv\Scripts\activate
```

3. **Install dependencies**
```bash
pip install -r requirements.txt
```

4. **Setup PostgreSQL Database**
```bash
# Create database
psql -U postgres
CREATE DATABASE complaint_db;
CREATE USER complaint_user WITH PASSWORD 'your_password';
GRANT ALL PRIVILEGES ON DATABASE complaint_db TO complaint_user;
\q
```

5. **Configure environment variables**
```bash
# Copy .env.example to .env
copy .env.example .env

# Edit .env file with your settings
DATABASE_URL=postgresql://complaint_user:your_password@localhost:5432/complaint_db
SECRET_KEY=your-super-secret-key-change-this
```

6. **Initialize database**
```bash
# Run migrations
alembic revision --autogenerate -m "Initial migration"
alembic upgrade head
```

7. **Create upload directories**
```bash
mkdir uploads
mkdir models
```

8. **Run the application**
```bash
python main.py
```

The API will be available at: http://localhost:8000

## API Documentation

Once the application is running, visit:
- **Swagger UI**: http://localhost:8000/docs
- **ReDoc**: http://localhost:8000/redoc

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user info

### Complaints (Citizen)
- `POST /api/complaints/` - Create new complaint
- `GET /api/complaints/` - Get user's complaints
- `GET /api/complaints/{id}` - Get complaint details
- `POST /api/complaints/{id}/photos` - Upload photos

### Admin
- `GET /api/admin/dashboard` - Get dashboard statistics
- `GET /api/admin/complaints` - Get all complaints
- `PATCH /api/admin/complaints/{id}/verify` - Verify complaint
- `PATCH /api/admin/complaints/{id}/assign` - Assign complaint
- `GET /api/admin/users` - Get all users
- `POST /api/admin/departments` - Create department
- `GET /api/admin/reports/analytics` - Get analytics

### Worker
- `GET /api/worker/dashboard` - Get worker dashboard
- `GET /api/worker/complaints/assigned` - Get assigned complaints
- `PATCH /api/worker/complaints/{id}/accept` - Accept complaint
- `POST /api/worker/complaints/{id}/complete` - Mark as resolved
- `GET /api/worker/complaints/{id}/location` - Get location

### Notifications
- `GET /api/notifications/` - Get notifications
- `GET /api/notifications/unread/count` - Get unread count
- `PATCH /api/notifications/{id}/read` - Mark as read

## AI Classification

The system uses TensorFlow to automatically categorize complaints into:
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

## Database Schema

### Users
- id, email, username, full_name, phone, hashed_password, role, is_active

### Complaints
- id, title, description, category, ai_confidence, status
- latitude, longitude, address
- citizen_id, department_id, worker_id
- timestamps (created_at, verified_at, assigned_at, resolved_at)
- resolution_remark

### Departments
- id, name, description

### Complaint Photos
- id, complaint_id, file_path, uploaded_by_role, uploaded_at

### Notifications
- id, user_id, title, message, is_read, created_at

## Testing

Create test users:

```python
# Admin user
{
  "email": "admin@example.com",
  "username": "admin",
  "password": "admin123",
  "full_name": "System Admin",
  "role": "admin"
}

# Citizen user
{
  "email": "citizen@example.com",
  "username": "citizen1",
  "password": "citizen123",
  "full_name": "John Doe",
  "phone": "1234567890",
  "role": "citizen"
}

# Worker user
{
  "email": "worker@example.com",
  "username": "worker1",
  "password": "worker123",
  "full_name": "Jane Worker",
  "phone": "0987654321",
  "role": "worker"
}
```

## Deployment

### Using Uvicorn
```bash
uvicorn main:app --host 0.0.0.0 --port 8000
```

### Using Gunicorn
```bash
gunicorn main:app --workers 4 --worker-class uvicorn.workers.UvicornWorker --bind 0.0.0.0:8000
```

## Security Considerations

1. Change `SECRET_KEY` in production
2. Use HTTPS in production
3. Configure CORS properly
4. Enable rate limiting
5. Use environment variables for sensitive data
6. Regular security audits

## Future Enhancements

- WebSocket support for real-time notifications
- Mobile app integration
- SMS notifications
- Email notifications
- Advanced analytics dashboard
- Multi-language support
- Offline mode support

## License

MIT License

## Support

For support, email support@example.com or open an issue in the repository.
