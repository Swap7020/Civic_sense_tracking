# 🏛️ Civic Sense Tracking and Reporting

**AI-Powered Civic Sense Tracking and Reporting System with Multi-Role Support**

A comprehensive full-stack web application for reporting, tracking, and resolving civic issues with AI-powered categorization, real-time notifications, and location-based tracking.

[![GitHub](https://img.shields.io/badge/GitHub-Civic_Sense-blue)](https://github.com/Swap7020/Civic_sense_tracking)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.109.0-green)](https://fastapi.tiangolo.com/)
[![React](https://img.shields.io/badge/React-18.2.0-blue)](https://reactjs.org/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-blue)](https://www.postgresql.org/)

---

## 🌟 Features

### 🤖 AI-Powered System
- **Automatic Categorization**: TensorFlow-based complaint classification
- **10 Categories**: Road Maintenance, Water Supply, Electricity, Waste Management, Street Lighting, Drainage, Public Health, Parks & Recreation, Traffic, Other
- **Confidence Scoring**: AI provides confidence levels for each classification

### 👥 Multi-Role Support
- **Admin**: Complete system oversight and management
- **Citizen**: Easy issue reporting and tracking
- **Worker**: Efficient complaint resolution workflow

### 📍 Location Features
- **OpenStreetMap Integration**: Interactive map for precise location marking
- **GPS Coordinates**: Automatic location detection
- **Address Mapping**: Convert coordinates to readable addresses

### 📸 Media Support
- **Photo Uploads**: Multiple photos per complaint
- **Before/After**: Citizens and workers can upload images
- **Resolution Documentation**: Workers document completed work

### 🔔 Real-Time Notifications
- **Status Updates**: Instant notifications on complaint progress
- **Assignment Alerts**: Workers notified of new assignments
- **Resolution Confirmations**: Citizens informed when issues are resolved

---

## 🎯 User Roles & Features

### 🔴 Admin Dashboard
- ✅ View all system complaints
- ✅ AI category insights and analytics
- ✅ Verify or reject complaints
- ✅ Assign complaints to departments and workers
- ✅ User management (activate/deactivate)
- ✅ Comprehensive reports and analytics
- ✅ Real-time statistics dashboard

### 🟢 Citizen Portal
- ✅ User-friendly homepage
- ✅ Quick registration and login
- ✅ Report issues with photos
- ✅ Interactive map for location selection
- ✅ Track complaint status
- ✅ "My Complaints" overview
- ✅ Real-time notifications

### 🟡 Worker Portal
- ✅ View assigned complaints
- ✅ Access issue details and photos
- ✅ View location on map with directions
- ✅ Accept/decline assignments
- ✅ Update complaint status
- ✅ Upload resolution photos
- ✅ Submit completion remarks

---

## 🛠️ Technology Stack

### Backend
- **FastAPI** - Modern Python web framework
- **PostgreSQL** - Reliable relational database
- **SQLAlchemy** - ORM for database operations
- **Alembic** - Database migrations
- **TensorFlow** - AI-powered categorization
- **JWT** - Secure authentication
- **Bcrypt** - Password hashing

### Frontend
- **React** - Modern UI library
- **React Router** - Client-side routing
- **React Leaflet** - OpenStreetMap integration
- **Axios** - HTTP client
- **React Toastify** - Notifications
- **Date-fns** - Date formatting

---

## 📋 Prerequisites

- **Python** 3.9 or higher
- **Node.js** 16 or higher
- **PostgreSQL** 12 or higher
- **Git**

---

## 🚀 Installation & Setup

### 1️⃣ Clone the Repository

```bash
git clone https://github.com/Swap7020/Civic_sense_tracking.git
cd Civic_sense_tracking
```

### 2️⃣ Backend Setup

```bash
# Create virtual environment
python -m venv venv

# Activate virtual environment
# Windows:
venv\Scripts\activate
# Linux/Mac:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Configure environment
cp .env.example .env
# Edit .env with your database credentials
```

### 3️⃣ Database Setup

```bash
# Create PostgreSQL database
psql -U postgres
CREATE DATABASE complaint_db;
CREATE USER complaint_user WITH PASSWORD 'your_password';
GRANT ALL PRIVILEGES ON DATABASE complaint_db TO complaint_user;
\q

# Run migrations
alembic upgrade head

# Initialize with sample data
python init_db.py
```

### 4️⃣ Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Start development server
npm start
```

### 5️⃣ Start Backend

```bash
# From project root
python main.py
```

---

## 🌐 Access Points

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:8000
- **API Documentation**: http://localhost:8000/docs
- **ReDoc**: http://localhost:8000/redoc

---

## 🔑 Default Credentials

### Admin
- **Username**: `admin`
- **Password**: `admin123`

### Citizen (Sample)
- **Username**: `citizen1`
- **Password**: `citizen123`

### Worker (Sample)
- **Username**: `worker1`
- **Password**: `worker123`

**⚠️ Change these credentials in production!**

---

## 📱 Screenshots

### Homepage
Modern landing page with features showcase

### Citizen Dashboard
Personal complaint tracking and statistics

### Report Issue
Interactive map with photo upload

### Admin Dashboard
System-wide analytics and management

### Worker Portal
Assigned complaints with location mapping

---

## 🗂️ Project Structure

```
Civic_sense_tracking/
├── app/
│   ├── routers/          # API endpoints
│   ├── models.py         # Database models
│   ├── schemas.py        # Pydantic schemas
│   ├── auth.py          # Authentication
│   ├── ai_classifier.py # AI categorization
│   └── utils.py         # Utility functions
├── frontend/
│   ├── src/
│   │   ├── components/  # Reusable components
│   │   ├── pages/       # Page components
│   │   ├── services/    # API services
│   │   └── context/     # React context
│   └── public/          # Static files
├── alembic/             # Database migrations
├── uploads/             # Uploaded files
├── models/              # AI models
├── main.py             # FastAPI entry point
├── init_db.py          # Database initialization
└── requirements.txt    # Python dependencies
```

---

## 🔧 Configuration

### Environment Variables (.env)

```env
DATABASE_URL=postgresql://user:password@localhost:5432/complaint_db
SECRET_KEY=your-secret-key-here
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30
UPLOAD_DIR=./uploads
AI_MODEL_PATH=./models/complaint_classifier.h5
```

---

## 📊 Database Schema

### Core Tables
- **users** - User accounts (admin, citizen, worker)
- **complaints** - Main complaint records
- **departments** - Organizational departments
- **complaint_photos** - Uploaded images
- **status_history** - Audit trail
- **notifications** - User notifications

---

## 🧪 Testing

```bash
# Run API tests
python test_api.py

# Frontend tests
cd frontend
npm test
```

---

## 🐳 Docker Deployment

```bash
# Start services
docker-compose up -d

# Stop services
docker-compose down
```

---

## 📖 API Documentation

Comprehensive API documentation is available at:
- **Swagger UI**: http://localhost:8000/docs
- **ReDoc**: http://localhost:8000/redoc

---

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 👨‍💻 Author

**Swapnil**
- GitHub: [@Swap7020](https://github.com/Swap7020)
- Project: [Civic Sense Tracking](https://github.com/Swap7020/Civic_sense_tracking)

---

## 🙏 Acknowledgments

- FastAPI for the amazing web framework
- React community for the UI library
- OpenStreetMap for mapping services
- TensorFlow for AI capabilities

---

## 📞 Support

For support and queries:
- Create an issue on GitHub
- Email: support@civicsense.com

---

## 🔮 Future Enhancements

- [ ] Real-time WebSocket notifications
- [ ] Email/SMS integration
- [ ] Mobile applications (iOS/Android)
- [ ] Advanced analytics with charts
- [ ] Multi-language support
- [ ] Offline mode support
- [ ] Export reports to PDF
- [ ] Public complaint map view
- [ ] Citizen feedback system
- [ ] Integration with government APIs

---

## 📈 Project Stats

- **Backend**: 30+ API endpoints
- **Frontend**: 15+ pages
- **Features**: 20+ major features
- **Files**: 61+ files
- **Lines of Code**: 7250+

---

**Made with ❤️ for better civic engagement**

🏛️ **Civic Sense Tracking and Reporting** - Making communities better, one complaint at a time.
