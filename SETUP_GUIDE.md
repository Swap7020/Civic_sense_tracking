# Complaint Management System - Setup Guide

## Quick Start (Windows)

### Option 1: Using PowerShell Script (Recommended)

1. **Open PowerShell as Administrator**
2. **Navigate to project directory**
   ```powershell
   cd c:\Users\swapn\PR
   ```

3. **Run the start script**
   ```powershell
   .\start.ps1
   ```

The script will:
- Create virtual environment
- Install dependencies
- Initialize database
- Start the server

### Option 2: Manual Setup

#### Step 1: Install Prerequisites

1. **Python 3.9+**
   - Download from https://www.python.org/downloads/
   - Add to PATH during installation

2. **PostgreSQL 12+**
   - Download from https://www.postgresql.org/download/windows/
   - Remember the password you set for postgres user

#### Step 2: Setup PostgreSQL Database

1. Open PowerShell and connect to PostgreSQL:
   ```powershell
   psql -U postgres
   ```

2. Create database and user:
   ```sql
   CREATE DATABASE complaint_db;
   CREATE USER complaint_user WITH PASSWORD 'your_password';
   GRANT ALL PRIVILEGES ON DATABASE complaint_db TO complaint_user;
   \q
   ```

#### Step 3: Setup Project

1. **Create virtual environment**
   ```powershell
   cd c:\Users\swapn\PR
   python -m venv venv
   ```

2. **Activate virtual environment**
   ```powershell
   .\venv\Scripts\Activate.ps1
   ```

3. **Install dependencies**
   ```powershell
   pip install -r requirements.txt
   ```

4. **Configure environment**
   ```powershell
   # Copy the example file
   copy .env.example .env
   
   # Edit .env file with your database credentials
   notepad .env
   ```

   Update these lines in `.env`:
   ```
   DATABASE_URL=postgresql://complaint_user:your_password@localhost:5432/complaint_db
   SECRET_KEY=change-this-to-a-random-secret-key
   ```

#### Step 4: Initialize Database

1. **Run database initialization**
   ```powershell
   python init_db.py
   ```

   This will create:
   - Database tables
   - Default admin user
   - Sample users (citizens and workers)
   - Sample departments

#### Step 5: Start the Server

```powershell
python main.py
```

The API will be available at: **http://localhost:8000**

## Default Login Credentials

### Admin
- **Username**: `admin`
- **Password**: `admin123`

### Citizen (Sample)
- **Username**: `citizen1`
- **Password**: `citizen123`

### Worker (Sample)
- **Username**: `worker1`
- **Password**: `worker123`

## Accessing the API

### API Documentation
- **Swagger UI**: http://localhost:8000/docs
- **ReDoc**: http://localhost:8000/redoc

### Testing the API

1. **Using Swagger UI** (Recommended for beginners)
   - Open http://localhost:8000/docs
   - Click on any endpoint
   - Click "Try it out"
   - Fill in parameters
   - Click "Execute"

2. **Using the Test Script**
   ```powershell
   python test_api.py
   ```

3. **Using Postman**
   - Import the API endpoints from http://localhost:8000/openapi.json

## Common Issues and Solutions

### Issue 1: "psql: command not found"
**Solution**: Add PostgreSQL to PATH
```powershell
$env:Path += ";C:\Program Files\PostgreSQL\15\bin"
```

### Issue 2: "pip: command not found"
**Solution**: Reinstall Python and check "Add to PATH" during installation

### Issue 3: Database connection error
**Solution**: 
- Check if PostgreSQL is running
- Verify database credentials in `.env`
- Test connection: `psql -U complaint_user -d complaint_db`

### Issue 4: Port 8000 already in use
**Solution**: 
- Find and stop the process using port 8000
- Or change the port in `main.py`

### Issue 5: Module not found errors
**Solution**: 
- Ensure virtual environment is activated
- Reinstall dependencies: `pip install -r requirements.txt`

## Docker Setup (Alternative)

If you prefer using Docker:

1. **Install Docker Desktop**
   - Download from https://www.docker.com/products/docker-desktop

2. **Start the application**
   ```powershell
   docker-compose up -d
   ```

3. **View logs**
   ```powershell
   docker-compose logs -f
   ```

4. **Stop the application**
   ```powershell
   docker-compose down
   ```

## Next Steps

1. **Change Default Passwords**
   - Login as admin
   - Change all default passwords

2. **Create Departments**
   - Use admin panel to create departments
   - Or use the API: POST `/api/admin/departments`

3. **Test the Workflow**
   - Register as a citizen
   - Create a complaint
   - Login as admin and verify
   - Assign to worker
   - Login as worker and resolve

4. **Explore the API**
   - Read the documentation at `/docs`
   - Try different endpoints
   - Test file uploads

## Production Deployment

### Security Checklist
- [ ] Change SECRET_KEY to a strong random value
- [ ] Use environment-specific .env files
- [ ] Enable HTTPS
- [ ] Configure CORS properly
- [ ] Set up firewall rules
- [ ] Enable rate limiting
- [ ] Regular database backups
- [ ] Update dependencies regularly

### Recommended Services
- **Hosting**: AWS, Google Cloud, Azure, DigitalOcean
- **Database**: AWS RDS, Google Cloud SQL, Azure Database
- **File Storage**: AWS S3, Google Cloud Storage
- **Domain**: Namecheap, GoDaddy

## Support

For issues and questions:
1. Check the README.md file
2. Review API documentation at `/docs`
3. Run the test script to verify setup
4. Check logs for error messages

## Development Tips

1. **Auto-reload during development**
   - The server automatically reloads when you change code
   - No need to restart manually

2. **Database migrations**
   ```powershell
   # Create migration
   alembic revision --autogenerate -m "description"
   
   # Apply migration
   alembic upgrade head
   ```

3. **View database**
   - Use pgAdmin 4
   - Or command line: `psql -U complaint_user -d complaint_db`

4. **Clear database**
   ```powershell
   # Drop all tables
   alembic downgrade base
   
   # Recreate
   alembic upgrade head
   python init_db.py
   ```

## License

MIT License - See LICENSE file for details
