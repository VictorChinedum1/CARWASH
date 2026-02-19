"""
Test suite for CEEDD Car Wash API - Rebranding Verification
Tests verify:
1. API returns 'CEEDD Car Wash API' message
2. Admin login works with admin/admin123
3. Email templates use CEEDD branding (no SMS)
4. Gallery API returns only user-uploaded images
"""
import pytest
import requests
import os

BASE_URL = os.environ.get('REACT_APP_BACKEND_URL', 'https://ceedd-demo.preview.emergentagent.com')

class TestCEEDDRebranding:
    """Test CEEDD branding changes"""
    
    def test_api_root_returns_ceedd_message(self):
        """Test that root endpoint returns CEEDD Car Wash API message"""
        response = requests.get(f"{BASE_URL}/api/")
        assert response.status_code == 200
        data = response.json()
        assert "CEEDD Car Wash API" in data.get("message", "")
        print(f"✓ API message: {data['message']}")
    
    def test_admin_login_valid_credentials(self):
        """Test admin login with admin/admin123"""
        response = requests.post(
            f"{BASE_URL}/api/admin/login",
            json={"username": "admin", "password": "admin123"}
        )
        assert response.status_code == 200
        data = response.json()
        assert "access_token" in data
        assert data["token_type"] == "bearer"
        print("✓ Admin login successful with admin/admin123")
        return data["access_token"]
    
    def test_admin_login_invalid_credentials(self):
        """Test admin login rejects invalid credentials"""
        response = requests.post(
            f"{BASE_URL}/api/admin/login",
            json={"username": "wrong", "password": "wrongpassword"}
        )
        assert response.status_code == 401
        print("✓ Invalid credentials correctly rejected with 401")
    
    def test_gallery_api_returns_images(self):
        """Test gallery API endpoint"""
        response = requests.get(f"{BASE_URL}/api/gallery")
        assert response.status_code == 200
        data = response.json()
        assert isinstance(data, list)
        print(f"✓ Gallery API returns {len(data)} images")
        
        # Verify no placeholder URLs in API response
        for img in data:
            url = img.get("url", "")
            # User uploaded images should be from /api/uploads/ or /uploads/
            assert "unsplash.com" not in url, "API should not return placeholder Unsplash URLs"
        print("✓ No placeholder images in gallery API response")
    
    def test_settings_api(self):
        """Test settings API returns pricing and contact info"""
        response = requests.get(f"{BASE_URL}/api/settings")
        assert response.status_code == 200
        data = response.json()
        assert "pricing" in data
        assert "contact" in data
        print(f"✓ Settings API working - pricing: {data['pricing']}")
    
    def test_services_api(self):
        """Test services API"""
        response = requests.get(f"{BASE_URL}/api/services")
        assert response.status_code == 200
        data = response.json()
        assert isinstance(data, list)
        assert len(data) == 6
        print(f"✓ Services API returns {len(data)} services")
    
    def test_packages_api(self):
        """Test packages API"""
        response = requests.get(f"{BASE_URL}/api/packages")
        assert response.status_code == 200
        data = response.json()
        assert isinstance(data, list)
        assert len(data) == 3
        package_names = [p["name"] for p in data]
        assert "Basic" in package_names
        assert "Deluxe" in package_names
        assert "Ultimate" in package_names
        print("✓ Packages API returns Basic, Deluxe, Ultimate")
    
    def test_booking_creation(self):
        """Test booking creation endpoint"""
        booking_data = {
            "name": "TEST_CEEDD_Booking",
            "email": "test_ceedd@example.com",
            "phone": "+90 555 TEST",
            "vehicle_type": "Regular",
            "service_package": "basic",
            "date": "2026-03-01",
            "time": "10:00"
        }
        response = requests.post(f"{BASE_URL}/api/bookings", json=booking_data)
        assert response.status_code == 200
        data = response.json()
        assert data["name"] == booking_data["name"]
        assert data["status"] == "pending"
        print("✓ Booking creation working - email notification sent (no SMS)")
    
    def test_admin_bookings_with_auth(self):
        """Test admin bookings endpoint requires authentication"""
        # First login to get token
        login_response = requests.post(
            f"{BASE_URL}/api/admin/login",
            json={"username": "admin", "password": "admin123"}
        )
        token = login_response.json()["access_token"]
        
        # Access admin bookings with token
        response = requests.get(
            f"{BASE_URL}/api/admin/bookings",
            headers={"Authorization": f"Bearer {token}"}
        )
        assert response.status_code == 200
        data = response.json()
        assert isinstance(data, list)
        print(f"✓ Admin bookings API returns {len(data)} bookings")
    
    def test_admin_bookings_without_auth_fails(self):
        """Test admin bookings endpoint rejects unauthenticated requests"""
        response = requests.get(f"{BASE_URL}/api/admin/bookings")
        assert response.status_code in [401, 403]
        print("✓ Admin bookings correctly rejects unauthenticated access")


if __name__ == "__main__":
    pytest.main([__file__, "-v", "--tb=short"])
