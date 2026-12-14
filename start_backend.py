"""
Simple script to start FastAPI backend without database
For demonstration purposes
"""
import uvicorn

if __name__ == "__main__":
    print("=" * 60)
    print("🚀 Starting Civic Sense Tracking and Reporting Backend")
    print("=" * 60)
    print("\n📍 API will be available at: http://localhost:8000")
    print("📚 API Docs: http://localhost:8000/docs")
    print("📖 ReDoc: http://localhost:8000/redoc")
    print("\n⚠️  Note: Database connection may fail - configure PostgreSQL")
    print("=" * 60)
    print("\n")
    
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
