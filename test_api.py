"""
API Testing Script
Test all endpoints of the Complaint Management System
"""
import requests
import json
from typing import Dict

BASE_URL = "http://localhost:8000"

class APITester:
    def __init__(self):
        self.admin_token = None
        self.citizen_token = None
        self.worker_token = None
        self.complaint_id = None
        
    def print_response(self, response, title):
        print(f"\n{'='*60}")
        print(f"{title}")
        print(f"{'='*60}")
        print(f"Status Code: {response.status_code}")
        try:
            print(f"Response: {json.dumps(response.json(), indent=2)}")
        except:
            print(f"Response: {response.text}")
    
    def test_register(self):
        """Test user registration"""
        print("\n\n### TESTING USER REGISTRATION ###")
        
        # Register citizen
        citizen_data = {
            "email": "testcitizen@example.com",
            "username": "testcitizen",
            "password": "test123",
            "full_name": "Test Citizen",
            "phone": "9876543210",
            "role": "citizen"
        }
        
        response = requests.post(f"{BASE_URL}/api/auth/register", json=citizen_data)
        self.print_response(response, "Register Citizen")
    
    def test_login(self):
        """Test user login"""
        print("\n\n### TESTING USER LOGIN ###")
        
        # Login as admin
        admin_creds = {
            "username": "admin",
            "password": "admin123"
        }
        response = requests.post(
            f"{BASE_URL}/api/auth/login",
            data=admin_creds
        )
        self.print_response(response, "Login Admin")
        if response.status_code == 200:
            self.admin_token = response.json()["access_token"]
        
        # Login as citizen
        citizen_creds = {
            "username": "citizen1",
            "password": "citizen123"
        }
        response = requests.post(
            f"{BASE_URL}/api/auth/login",
            data=citizen_creds
        )
        self.print_response(response, "Login Citizen")
        if response.status_code == 200:
            self.citizen_token = response.json()["access_token"]
        
        # Login as worker
        worker_creds = {
            "username": "worker1",
            "password": "worker123"
        }
        response = requests.post(
            f"{BASE_URL}/api/auth/login",
            data=worker_creds
        )
        self.print_response(response, "Login Worker")
        if response.status_code == 200:
            self.worker_token = response.json()["access_token"]
    
    def test_create_complaint(self):
        """Test creating a complaint"""
        print("\n\n### TESTING CREATE COMPLAINT ###")
        
        complaint_data = {
            "title": "Broken Road",
            "description": "There is a large pothole on Main Street causing traffic issues",
            "latitude": 40.7128,
            "longitude": -74.0060,
            "address": "123 Main Street"
        }
        
        headers = {"Authorization": f"Bearer {self.citizen_token}"}
        response = requests.post(
            f"{BASE_URL}/api/complaints/",
            data=complaint_data,
            headers=headers
        )
        self.print_response(response, "Create Complaint")
        if response.status_code == 201:
            self.complaint_id = response.json()["id"]
    
    def test_get_complaints(self):
        """Test getting complaints"""
        print("\n\n### TESTING GET COMPLAINTS ###")
        
        # Citizen view
        headers = {"Authorization": f"Bearer {self.citizen_token}"}
        response = requests.get(f"{BASE_URL}/api/complaints/", headers=headers)
        self.print_response(response, "Get Complaints (Citizen)")
        
        # Admin view
        headers = {"Authorization": f"Bearer {self.admin_token}"}
        response = requests.get(f"{BASE_URL}/api/admin/complaints", headers=headers)
        self.print_response(response, "Get All Complaints (Admin)")
    
    def test_admin_dashboard(self):
        """Test admin dashboard"""
        print("\n\n### TESTING ADMIN DASHBOARD ###")
        
        headers = {"Authorization": f"Bearer {self.admin_token}"}
        response = requests.get(f"{BASE_URL}/api/admin/dashboard", headers=headers)
        self.print_response(response, "Admin Dashboard")
    
    def test_verify_complaint(self):
        """Test verifying a complaint"""
        print("\n\n### TESTING VERIFY COMPLAINT ###")
        
        if not self.complaint_id:
            print("No complaint ID available")
            return
        
        headers = {"Authorization": f"Bearer {self.admin_token}"}
        response = requests.patch(
            f"{BASE_URL}/api/admin/complaints/{self.complaint_id}/verify?approve=true",
            headers=headers
        )
        self.print_response(response, "Verify Complaint")
    
    def test_assign_complaint(self):
        """Test assigning a complaint"""
        print("\n\n### TESTING ASSIGN COMPLAINT ###")
        
        if not self.complaint_id:
            print("No complaint ID available")
            return
        
        # Get worker ID and department ID first
        headers = {"Authorization": f"Bearer {self.admin_token}"}
        
        # Get workers
        response = requests.get(f"{BASE_URL}/api/admin/users?role=worker", headers=headers)
        workers = response.json()
        if not workers:
            print("No workers available")
            return
        worker_id = workers[0]["id"]
        
        # Get departments
        response = requests.get(f"{BASE_URL}/api/admin/departments", headers=headers)
        departments = response.json()
        if not departments:
            print("No departments available")
            return
        department_id = departments[0]["id"]
        
        # Assign complaint
        response = requests.patch(
            f"{BASE_URL}/api/admin/complaints/{self.complaint_id}/assign",
            params={"worker_id": worker_id, "department_id": department_id},
            headers=headers
        )
        self.print_response(response, "Assign Complaint")
    
    def test_worker_operations(self):
        """Test worker operations"""
        print("\n\n### TESTING WORKER OPERATIONS ###")
        
        # Worker dashboard
        headers = {"Authorization": f"Bearer {self.worker_token}"}
        response = requests.get(f"{BASE_URL}/api/worker/dashboard", headers=headers)
        self.print_response(response, "Worker Dashboard")
        
        # Get assigned complaints
        response = requests.get(f"{BASE_URL}/api/worker/complaints/assigned", headers=headers)
        self.print_response(response, "Get Assigned Complaints")
    
    def test_notifications(self):
        """Test notifications"""
        print("\n\n### TESTING NOTIFICATIONS ###")
        
        # Citizen notifications
        headers = {"Authorization": f"Bearer {self.citizen_token}"}
        response = requests.get(f"{BASE_URL}/api/notifications/", headers=headers)
        self.print_response(response, "Get Notifications (Citizen)")
        
        # Unread count
        response = requests.get(f"{BASE_URL}/api/notifications/unread/count", headers=headers)
        self.print_response(response, "Get Unread Count")
    
    def test_analytics(self):
        """Test analytics and reports"""
        print("\n\n### TESTING ANALYTICS ###")
        
        headers = {"Authorization": f"Bearer {self.admin_token}"}
        response = requests.get(f"{BASE_URL}/api/admin/reports/analytics", headers=headers)
        self.print_response(response, "Get Analytics")
    
    def run_all_tests(self):
        """Run all tests"""
        print("="*60)
        print("COMPLAINT MANAGEMENT SYSTEM - API TESTING")
        print("="*60)
        
        try:
            # Test registration
            self.test_register()
            
            # Test login
            self.test_login()
            
            if not self.citizen_token:
                print("\n\nFailed to login. Please ensure database is initialized.")
                return
            
            # Test complaint operations
            self.test_create_complaint()
            self.test_get_complaints()
            
            # Test admin operations
            self.test_admin_dashboard()
            self.test_verify_complaint()
            self.test_assign_complaint()
            
            # Test worker operations
            self.test_worker_operations()
            
            # Test notifications
            self.test_notifications()
            
            # Test analytics
            self.test_analytics()
            
            print("\n\n" + "="*60)
            print("ALL TESTS COMPLETED!")
            print("="*60)
            
        except requests.exceptions.ConnectionError:
            print("\n\nERROR: Could not connect to API server.")
            print("Please ensure the server is running at http://localhost:8000")
        except Exception as e:
            print(f"\n\nERROR: {str(e)}")


if __name__ == "__main__":
    tester = APITester()
    tester.run_all_tests()
