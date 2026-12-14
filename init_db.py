"""
Initialize database with sample data
Run this after creating the database schema
"""
from sqlalchemy.orm import Session
from app.database import SessionLocal, engine
from app.models import Base, User, Department, UserRole
from app.auth import get_password_hash


def init_database():
    """Initialize database with sample data"""
    print("Creating database tables...")
    Base.metadata.create_all(bind=engine)
    
    db = SessionLocal()
    
    try:
        # Check if admin already exists
        admin_exists = db.query(User).filter(User.role == UserRole.ADMIN).first()
        if admin_exists:
            print("Database already initialized!")
            return
        
        print("Creating default admin user...")
        # Create admin user
        admin = User(
            email="admin@complaint.com",
            username="admin",
            full_name="System Administrator",
            phone="1234567890",
            hashed_password=get_password_hash("admin123"),
            role=UserRole.ADMIN,
            is_active=True
        )
        db.add(admin)
        
        print("Creating sample citizen users...")
        # Create sample citizens
        citizen1 = User(
            email="citizen1@example.com",
            username="citizen1",
            full_name="John Doe",
            phone="1111111111",
            hashed_password=get_password_hash("citizen123"),
            role=UserRole.CITIZEN,
            is_active=True
        )
        
        citizen2 = User(
            email="citizen2@example.com",
            username="citizen2",
            full_name="Jane Smith",
            phone="2222222222",
            hashed_password=get_password_hash("citizen123"),
            role=UserRole.CITIZEN,
            is_active=True
        )
        
        db.add_all([citizen1, citizen2])
        
        print("Creating sample worker users...")
        # Create sample workers
        worker1 = User(
            email="worker1@example.com",
            username="worker1",
            full_name="Mike Johnson",
            phone="3333333333",
            hashed_password=get_password_hash("worker123"),
            role=UserRole.WORKER,
            is_active=True
        )
        
        worker2 = User(
            email="worker2@example.com",
            username="worker2",
            full_name="Sarah Williams",
            phone="4444444444",
            hashed_password=get_password_hash("worker123"),
            role=UserRole.WORKER,
            is_active=True
        )
        
        db.add_all([worker1, worker2])
        
        print("Creating departments...")
        # Create departments
        departments = [
            Department(name="Road Maintenance", description="Handles road repairs and maintenance"),
            Department(name="Water Supply", description="Manages water supply and distribution"),
            Department(name="Electricity", description="Handles electrical issues"),
            Department(name="Waste Management", description="Manages waste collection and disposal"),
            Department(name="Street Lighting", description="Maintains street lights"),
            Department(name="Drainage", description="Handles drainage and sewage issues"),
            Department(name="Public Health", description="Health and sanitation services"),
            Department(name="Parks", description="Parks and recreation maintenance"),
        ]
        
        db.add_all(departments)
        
        db.commit()
        print("\n" + "="*50)
        print("Database initialized successfully!")
        print("="*50)
        print("\nDefault login credentials:")
        print("\nAdmin:")
        print("  Username: admin")
        print("  Password: admin123")
        print("\nCitizen (Sample):")
        print("  Username: citizen1")
        print("  Password: citizen123")
        print("\nWorker (Sample):")
        print("  Username: worker1")
        print("  Password: worker123")
        print("\n" + "="*50)
        
    except Exception as e:
        print(f"Error initializing database: {e}")
        db.rollback()
    finally:
        db.close()


if __name__ == "__main__":
    init_database()
