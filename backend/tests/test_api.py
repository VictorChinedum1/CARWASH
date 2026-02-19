"""
Backend API Tests for Lefkosa Oto Yıkama Car Wash Website
Tests: Admin login, bookings management, settings, gallery, contact APIs
"""
import pytest
import requests
import os
import uuid
from datetime import datetime

# Get BASE_URL from environment variable (same as frontend uses)
BASE_URL = os.environ.get('REACT_APP_BACKEND_URL', '').rstrip('/')

class TestHealthCheck:
    """Basic health check tests"""
    
    def test_root_endpoint(self):
        """Test root API endpoint returns correct message"""
        response = requests.get(f"{BASE_URL}/api/")
        assert response.status_code == 200
        data = response.json()
        assert "message" in data
        assert data["message"] == "Lefkosa Oto Yıkama API"
        print("✓ Root endpoint working correctly")


class TestAdminAuth:
    """Admin authentication tests"""
    
    def test_admin_login_success(self):
        """Test admin login with valid credentials"""
        response = requests.post(f"{BASE_URL}/api/admin/login", json={
            "username": "admin",
            "password": "admin123"
        })
        assert response.status_code == 200
        data = response.json()
        assert "access_token" in data
        assert "token_type" in data
        assert data["token_type"] == "bearer"
        assert len(data["access_token"]) > 0
        print("✓ Admin login with valid credentials works")
    
    def test_admin_login_invalid_credentials(self):
        """Test admin login with invalid credentials"""
        response = requests.post(f"{BASE_URL}/api/admin/login", json={
            "username": "wrong",
            "password": "wrong123"
        })
        assert response.status_code == 401
        data = response.json()
        assert "detail" in data
        assert "Invalid credentials" in data["detail"]
        print("✓ Admin login rejects invalid credentials")


class TestSettings:
    """Settings API tests - dynamic pricing, contact, social media"""
    
    def test_get_settings(self):
        """Test GET settings returns all required fields"""
        response = requests.get(f"{BASE_URL}/api/settings")
        assert response.status_code == 200
        data = response.json()
        
        # Verify pricing structure
        assert "pricing" in data
        assert "basic" in data["pricing"]
        assert "deluxe" in data["pricing"]
        assert "ultimate" in data["pricing"]
        assert isinstance(data["pricing"]["basic"], (int, float))
        
        # Verify contact structure
        assert "contact" in data
        assert "phone" in data["contact"]
        assert "email" in data["contact"]
        
        # Verify social media structure
        assert "social_media" in data
        assert "facebook" in data["social_media"]
        assert "instagram" in data["social_media"]
        
        print("✓ Settings endpoint returns complete data structure")
    
    def test_update_settings_requires_auth(self):
        """Test settings update requires authentication"""
        response = requests.put(f"{BASE_URL}/api/admin/settings", json={
            "pricing": {"basic": 600}
        })
        assert response.status_code in [401, 403]
        print("✓ Settings update requires authentication")
    
    def test_update_settings_with_auth(self):
        """Test settings update with valid token"""
        # First login to get token
        login_response = requests.post(f"{BASE_URL}/api/admin/login", json={
            "username": "admin",
            "password": "admin123"
        })
        token = login_response.json()["access_token"]
        
        # Get current settings
        current_settings = requests.get(f"{BASE_URL}/api/settings").json()
        original_basic = current_settings["pricing"]["basic"]
        
        # Update settings
        new_price = 555  # Test price
        response = requests.put(
            f"{BASE_URL}/api/admin/settings",
            json={"pricing": {"basic": new_price, "deluxe": 850, "ultimate": 1250}},
            headers={"Authorization": f"Bearer {token}"}
        )
        assert response.status_code == 200
        data = response.json()
        assert "message" in data
        assert "Settings updated" in data["message"]
        
        # Verify settings were updated
        verify_response = requests.get(f"{BASE_URL}/api/settings")
        assert verify_response.status_code == 200
        assert verify_response.json()["pricing"]["basic"] == new_price
        
        # Restore original
        requests.put(
            f"{BASE_URL}/api/admin/settings",
            json={"pricing": {"basic": original_basic, "deluxe": 850, "ultimate": 1250}},
            headers={"Authorization": f"Bearer {token}"}
        )
        print("✓ Settings update with auth works correctly")


class TestServices:
    """Services API tests"""
    
    def test_get_services(self):
        """Test services endpoint returns expected services"""
        response = requests.get(f"{BASE_URL}/api/services")
        assert response.status_code == 200
        data = response.json()
        assert isinstance(data, list)
        assert len(data) == 6
        
        # Check service structure
        service = data[0]
        assert "id" in service
        assert "title" in service
        assert "description" in service
        assert "icon" in service
        print(f"✓ Services endpoint returns {len(data)} services")


class TestPackages:
    """Packages API tests"""
    
    def test_get_packages(self):
        """Test packages endpoint returns 3 packages"""
        response = requests.get(f"{BASE_URL}/api/packages")
        assert response.status_code == 200
        data = response.json()
        assert isinstance(data, list)
        assert len(data) == 3
        
        # Check package names
        package_names = [p["name"] for p in data]
        assert "Basic" in package_names
        assert "Deluxe" in package_names
        assert "Ultimate" in package_names
        print("✓ Packages endpoint returns 3 packages (Basic, Deluxe, Ultimate)")


class TestBookings:
    """Booking CRUD tests"""
    
    @pytest.fixture
    def auth_token(self):
        """Get admin token for authenticated requests"""
        response = requests.post(f"{BASE_URL}/api/admin/login", json={
            "username": "admin",
            "password": "admin123"
        })
        return response.json()["access_token"]
    
    def test_create_booking(self):
        """Test booking creation"""
        unique_email = f"TEST_booking_{uuid.uuid4().hex[:8]}@test.com"
        booking_data = {
            "name": "TEST_Booking User",
            "email": unique_email,
            "phone": "+90 555 123 4567",
            "vehicle_type": "sedan",
            "service_package": "basic",
            "date": "2026-02-15",
            "time": "10:00",
            "additional_notes": "Test booking from pytest"
        }
        
        response = requests.post(f"{BASE_URL}/api/bookings", json=booking_data)
        assert response.status_code == 200
        data = response.json()
        
        # Verify response contains booking ID
        assert "id" in data
        assert data["name"] == booking_data["name"]
        assert data["email"] == booking_data["email"]
        assert data["status"] == "pending"
        
        print(f"✓ Booking created successfully with ID: {data['id']}")
        return data["id"]
    
    def test_get_bookings(self):
        """Test fetching bookings list"""
        response = requests.get(f"{BASE_URL}/api/bookings")
        assert response.status_code == 200
        data = response.json()
        assert isinstance(data, list)
        print(f"✓ Bookings list fetched successfully ({len(data)} bookings)")
    
    def test_admin_get_bookings(self, auth_token):
        """Test admin can fetch all bookings"""
        response = requests.get(
            f"{BASE_URL}/api/admin/bookings",
            headers={"Authorization": f"Bearer {auth_token}"}
        )
        assert response.status_code == 200
        data = response.json()
        assert isinstance(data, list)
        print(f"✓ Admin bookings list fetched ({len(data)} bookings)")
    
    def test_approve_booking_flow(self, auth_token):
        """Test booking creation and approval flow"""
        # Create a test booking
        unique_email = f"TEST_approve_{uuid.uuid4().hex[:8]}@test.com"
        booking_data = {
            "name": "TEST_Approve User",
            "email": unique_email,
            "phone": "+90 555 999 8888",
            "vehicle_type": "suv",
            "service_package": "deluxe",
            "date": "2026-02-20",
            "time": "14:00"
        }
        
        create_response = requests.post(f"{BASE_URL}/api/bookings", json=booking_data)
        assert create_response.status_code == 200
        booking_id = create_response.json()["id"]
        
        # Approve the booking
        approve_response = requests.put(
            f"{BASE_URL}/api/admin/bookings/{booking_id}/approve",
            headers={"Authorization": f"Bearer {auth_token}"}
        )
        assert approve_response.status_code == 200
        data = approve_response.json()
        assert "message" in data
        assert "approved" in data["message"].lower()
        
        print(f"✓ Booking {booking_id} approved successfully")
    
    def test_decline_booking_flow(self, auth_token):
        """Test booking creation and decline flow"""
        # Create a test booking
        unique_email = f"TEST_decline_{uuid.uuid4().hex[:8]}@test.com"
        booking_data = {
            "name": "TEST_Decline User",
            "email": unique_email,
            "phone": "+90 555 777 6666",
            "vehicle_type": "truck",
            "service_package": "ultimate",
            "date": "2026-02-25",
            "time": "16:00"
        }
        
        create_response = requests.post(f"{BASE_URL}/api/bookings", json=booking_data)
        assert create_response.status_code == 200
        booking_id = create_response.json()["id"]
        
        # Decline the booking
        decline_response = requests.put(
            f"{BASE_URL}/api/admin/bookings/{booking_id}/decline",
            json={"status": "declined", "decline_reason": "time_taken"},
            headers={"Authorization": f"Bearer {auth_token}"}
        )
        assert decline_response.status_code == 200
        data = decline_response.json()
        assert "message" in data
        assert "declined" in data["message"].lower()
        
        print(f"✓ Booking {booking_id} declined successfully")


class TestGallery:
    """Gallery API tests"""
    
    @pytest.fixture
    def auth_token(self):
        """Get admin token"""
        response = requests.post(f"{BASE_URL}/api/admin/login", json={
            "username": "admin",
            "password": "admin123"
        })
        return response.json()["access_token"]
    
    def test_get_gallery(self):
        """Test fetching gallery images"""
        response = requests.get(f"{BASE_URL}/api/gallery")
        assert response.status_code == 200
        data = response.json()
        assert isinstance(data, list)
        print(f"✓ Gallery fetched successfully ({len(data)} images)")
    
    def test_add_and_delete_gallery_image(self, auth_token):
        """Test adding and deleting gallery image"""
        # Add image
        image_data = {
            "url": "https://images.unsplash.com/photo-test-delete",
            "category": "exterior"
        }
        
        add_response = requests.post(
            f"{BASE_URL}/api/admin/gallery",
            json=image_data,
            headers={"Authorization": f"Bearer {auth_token}"}
        )
        assert add_response.status_code == 200
        image_id = add_response.json()["id"]
        
        # Verify image was added
        gallery_response = requests.get(f"{BASE_URL}/api/gallery")
        gallery = gallery_response.json()
        assert any(img["id"] == image_id for img in gallery)
        
        # Delete image
        delete_response = requests.delete(
            f"{BASE_URL}/api/admin/gallery/{image_id}",
            headers={"Authorization": f"Bearer {auth_token}"}
        )
        assert delete_response.status_code == 200
        
        # Verify image was deleted
        verify_response = requests.get(f"{BASE_URL}/api/gallery")
        updated_gallery = verify_response.json()
        assert not any(img["id"] == image_id for img in updated_gallery)
        
        print(f"✓ Gallery image add/delete flow works correctly")


class TestContact:
    """Contact form API tests"""
    
    def test_create_contact_message(self):
        """Test creating a contact message"""
        unique_email = f"TEST_contact_{uuid.uuid4().hex[:8]}@test.com"
        contact_data = {
            "name": "TEST_Contact User",
            "email": unique_email,
            "subject": "Test Subject from pytest",
            "message": "This is a test message from automated testing"
        }
        
        response = requests.post(f"{BASE_URL}/api/contacts", json=contact_data)
        assert response.status_code == 200
        data = response.json()
        assert "id" in data
        assert data["name"] == contact_data["name"]
        assert data["email"] == contact_data["email"]
        
        print(f"✓ Contact message created successfully with ID: {data['id']}")
    
    def test_get_contacts(self):
        """Test fetching contact messages"""
        response = requests.get(f"{BASE_URL}/api/contacts")
        assert response.status_code == 200
        data = response.json()
        assert isinstance(data, list)
        print(f"✓ Contacts list fetched successfully ({len(data)} messages)")


if __name__ == "__main__":
    pytest.main([__file__, "-v", "--tb=short"])
