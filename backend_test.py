import requests
import sys
import json
from datetime import datetime

class CarWashAPITester:
    def __init__(self, base_url="https://ceedd-demo.preview.emergentagent.com"):
        self.base_url = base_url
        self.api_url = f"{base_url}/api"
        self.tests_run = 0
        self.tests_passed = 0
        self.test_results = []
        self.admin_token = None

    def log_test(self, name, success, details=""):
        """Log test result"""
        self.tests_run += 1
        if success:
            self.tests_passed += 1
            status = "✅ PASSED"
        else:
            status = "❌ FAILED"
        
        result = {
            "test_name": name,
            "status": "PASSED" if success else "FAILED", 
            "details": details
        }
        self.test_results.append(result)
        print(f"{status} - {name}")
        if details:
            print(f"    Details: {details}")

    def test_root_endpoint(self):
        """Test API root endpoint"""
        try:
            response = requests.get(f"{self.api_url}/", timeout=10)
            success = response.status_code == 200
            
            if success:
                data = response.json()
                expected_message = "Lefkosa Oto Yıkama API"
                if data.get("message") == expected_message:
                    self.log_test("Root endpoint (/api/)", True, f"Response: {data}")
                else:
                    self.log_test("Root endpoint (/api/)", False, f"Unexpected message: {data}")
            else:
                self.log_test("Root endpoint (/api/)", False, f"Status: {response.status_code}")
            
            return success
        except Exception as e:
            self.log_test("Root endpoint (/api/)", False, f"Error: {str(e)}")
            return False

    def test_services_endpoint(self):
        """Test services endpoint"""
        try:
            response = requests.get(f"{self.api_url}/services", timeout=10)
            success = response.status_code == 200
            
            if success:
                services = response.json()
                if isinstance(services, list) and len(services) == 6:
                    service_titles = [s.get('title') for s in services]
                    expected_titles = ["Exterior Wash", "Interior Detailing", "Wheel & Tire Care", "Wax & Polish", "Engine Bay Cleaning", "Headlight Restoration"]
                    if all(title in service_titles for title in expected_titles):
                        self.log_test("Services endpoint", True, f"Found {len(services)} services")
                    else:
                        self.log_test("Services endpoint", False, f"Missing expected services")
                else:
                    self.log_test("Services endpoint", False, f"Expected 6 services, got {len(services) if isinstance(services, list) else 'invalid format'}")
            else:
                self.log_test("Services endpoint", False, f"Status: {response.status_code}")
            
            return success
        except Exception as e:
            self.log_test("Services endpoint", False, f"Error: {str(e)}")
            return False

    def test_packages_endpoint(self):
        """Test packages endpoint"""
        try:
            response = requests.get(f"{self.api_url}/packages", timeout=10)
            success = response.status_code == 200
            
            if success:
                packages = response.json()
                if isinstance(packages, list) and len(packages) == 3:
                    package_names = [p.get('name') for p in packages]
                    expected_names = ["Basic", "Deluxe", "Ultimate"]
                    expected_prices = [500, 850, 1250]  # TRY prices
                    
                    if all(name in package_names for name in expected_names):
                        # Check pricing
                        prices = [p.get('price') for p in packages]
                        if all(price in prices for price in expected_prices):
                            self.log_test("Packages endpoint", True, f"Found 3 packages with correct pricing: {prices}")
                        else:
                            self.log_test("Packages endpoint", False, f"Incorrect pricing: {prices}, expected: {expected_prices}")
                    else:
                        self.log_test("Packages endpoint", False, f"Missing expected packages")
                else:
                    self.log_test("Packages endpoint", False, f"Expected 3 packages, got {len(packages) if isinstance(packages, list) else 'invalid format'}")
            else:
                self.log_test("Packages endpoint", False, f"Status: {response.status_code}")
            
            return success
        except Exception as e:
            self.log_test("Packages endpoint", False, f"Error: {str(e)}")
            return False

    def test_create_booking(self):
        """Test booking creation"""
        test_booking = {
            "name": "Test User",
            "email": "test@example.com",
            "phone": "+90 555 123 4567",
            "vehicle_type": "regular",
            "service_package": "basic",
            "date": "2025-01-15",
            "time": "10:00",
            "additional_notes": "Test booking for API testing"
        }
        
        try:
            response = requests.post(
                f"{self.api_url}/bookings",
                json=test_booking,
                headers={"Content-Type": "application/json"},
                timeout=10
            )
            
            success = response.status_code == 200
            
            if success:
                booking_response = response.json()
                if all(key in booking_response for key in ['id', 'name', 'email', 'phone']):
                    self.log_test("Create booking", True, f"Booking created with ID: {booking_response.get('id')}")
                    return booking_response.get('id')
                else:
                    self.log_test("Create booking", False, "Missing required fields in response")
            else:
                self.log_test("Create booking", False, f"Status: {response.status_code}, Response: {response.text}")
            
            return None
        except Exception as e:
            self.log_test("Create booking", False, f"Error: {str(e)}")
            return None

    def test_get_bookings(self):
        """Test get all bookings"""
        try:
            response = requests.get(f"{self.api_url}/bookings", timeout=10)
            success = response.status_code == 200
            
            if success:
                bookings = response.json()
                if isinstance(bookings, list):
                    self.log_test("Get bookings", True, f"Retrieved {len(bookings)} bookings")
                else:
                    self.log_test("Get bookings", False, "Response is not a list")
            else:
                self.log_test("Get bookings", False, f"Status: {response.status_code}")
            
            return success
        except Exception as e:
            self.log_test("Get bookings", False, f"Error: {str(e)}")
            return False

    def test_create_contact(self):
        """Test contact creation"""
        test_contact = {
            "name": "Test User",
            "email": "test@example.com", 
            "subject": "API Testing",
            "message": "This is a test contact message for API testing."
        }
        
        try:
            response = requests.post(
                f"{self.api_url}/contacts",
                json=test_contact,
                headers={"Content-Type": "application/json"},
                timeout=10
            )
            
            success = response.status_code == 200
            
            if success:
                contact_response = response.json()
                if all(key in contact_response for key in ['id', 'name', 'email', 'subject']):
                    self.log_test("Create contact", True, f"Contact created with ID: {contact_response.get('id')}")
                else:
                    self.log_test("Create contact", False, "Missing required fields in response")
            else:
                self.log_test("Create contact", False, f"Status: {response.status_code}, Response: {response.text}")
            
            return success
        except Exception as e:
            self.log_test("Create contact", False, f"Error: {str(e)}")
            return False

    def test_get_contacts(self):
        """Test get all contacts"""
        try:
            response = requests.get(f"{self.api_url}/contacts", timeout=10)
            success = response.status_code == 200
            
            if success:
                contacts = response.json()
                if isinstance(contacts, list):
                    self.log_test("Get contacts", True, f"Retrieved {len(contacts)} contacts")
                else:
                    self.log_test("Get contacts", False, "Response is not a list")
            else:
                self.log_test("Get contacts", False, f"Status: {response.status_code}")
            
            return success
        except Exception as e:
            self.log_test("Get contacts", False, f"Error: {str(e)}")
            return False

    def test_admin_login(self):
        """Test admin login functionality"""
        try:
            admin_credentials = {
                "username": "admin",
                "password": "admin123"
            }
            
            response = requests.post(
                f"{self.api_url}/admin/login",
                json=admin_credentials,
                headers={"Content-Type": "application/json"},
                timeout=10
            )
            
            success = response.status_code == 200
            
            if success:
                login_response = response.json()
                if 'access_token' in login_response and 'token_type' in login_response:
                    self.admin_token = login_response['access_token']
                    self.log_test("Admin login", True, "Admin login successful")
                    return True
                else:
                    self.log_test("Admin login", False, "Missing token in response")
            else:
                self.log_test("Admin login", False, f"Status: {response.status_code}, Response: {response.text}")
            
            return False
        except Exception as e:
            self.log_test("Admin login", False, f"Error: {str(e)}")
            return False

    def test_admin_get_bookings(self):
        """Test admin get bookings with authentication"""
        if not self.admin_token:
            self.log_test("Admin get bookings", False, "No admin token available")
            return False
            
        try:
            headers = {
                "Authorization": f"Bearer {self.admin_token}",
                "Content-Type": "application/json"
            }
            
            response = requests.get(f"{self.api_url}/admin/bookings", headers=headers, timeout=10)
            success = response.status_code == 200
            
            if success:
                bookings = response.json()
                if isinstance(bookings, list):
                    self.log_test("Admin get bookings", True, f"Retrieved {len(bookings)} bookings as admin")
                else:
                    self.log_test("Admin get bookings", False, "Response is not a list")
            else:
                self.log_test("Admin get bookings", False, f"Status: {response.status_code}")
            
            return success
        except Exception as e:
            self.log_test("Admin get bookings", False, f"Error: {str(e)}")
            return False

    def test_admin_approve_booking(self):
        """Test admin approve booking functionality"""
        if not self.admin_token:
            self.log_test("Admin approve booking", False, "No admin token available")
            return False
        
        # First create a booking to approve
        booking_id = self.test_create_booking()
        if not booking_id:
            self.log_test("Admin approve booking", False, "Could not create test booking")
            return False
            
        try:
            headers = {
                "Authorization": f"Bearer {self.admin_token}",
                "Content-Type": "application/json"
            }
            
            response = requests.put(
                f"{self.api_url}/admin/bookings/{booking_id}/approve", 
                headers=headers, 
                timeout=10
            )
            
            success = response.status_code == 200
            
            if success:
                approve_response = response.json()
                if 'message' in approve_response and 'booking_id' in approve_response:
                    self.log_test("Admin approve booking", True, f"Booking {booking_id} approved successfully")
                else:
                    self.log_test("Admin approve booking", False, "Missing expected fields in approval response")
            else:
                self.log_test("Admin approve booking", False, f"Status: {response.status_code}")
            
            return success
        except Exception as e:
            self.log_test("Admin approve booking", False, f"Error: {str(e)}")
            return False

    def test_admin_decline_booking(self):
        """Test admin decline booking functionality"""
        if not self.admin_token:
            self.log_test("Admin decline booking", False, "No admin token available")
            return False
        
        # First create a booking to decline
        booking_id = self.test_create_booking()
        if not booking_id:
            self.log_test("Admin decline booking", False, "Could not create test booking")
            return False
            
        try:
            headers = {
                "Authorization": f"Bearer {self.admin_token}",
                "Content-Type": "application/json"
            }
            
            decline_data = {
                "status": "declined",
                "decline_reason": "time_taken"
            }
            
            response = requests.put(
                f"{self.api_url}/admin/bookings/{booking_id}/decline",
                json=decline_data,
                headers=headers, 
                timeout=10
            )
            
            success = response.status_code == 200
            
            if success:
                decline_response = response.json()
                if 'message' in decline_response and 'booking_id' in decline_response:
                    self.log_test("Admin decline booking", True, f"Booking {booking_id} declined successfully")
                else:
                    self.log_test("Admin decline booking", False, "Missing expected fields in decline response")
            else:
                self.log_test("Admin decline booking", False, f"Status: {response.status_code}")
            
            return success
        except Exception as e:
            self.log_test("Admin decline booking", False, f"Error: {str(e)}")
            return False

    def run_all_tests(self):
        """Run all backend API tests"""
        print("🚗 Starting Lefkosa Oto Yıkama API Testing...")
        print("=" * 50)
        
        # Test API endpoints
        self.test_root_endpoint()
        self.test_services_endpoint() 
        self.test_packages_endpoint()
        self.test_create_booking()
        self.test_get_bookings()
        self.test_create_contact()
        self.test_get_contacts()
        
        # Test admin functionality
        print("\n🔐 Testing Admin Functionality...")
        self.test_admin_login()
        self.test_admin_get_bookings()
        self.test_admin_approve_booking()  
        self.test_admin_decline_booking()
        
        # Summary
        print("\n" + "=" * 50)
        print(f"📊 Test Results: {self.tests_passed}/{self.tests_run} passed")
        
        if self.tests_passed == self.tests_run:
            print("🎉 All API tests passed!")
            return True
        else:
            print("⚠️  Some API tests failed. Check details above.")
            return False

def main():
    tester = CarWashAPITester()
    success = tester.run_all_tests()
    
    # Save results to JSON file
    results = {
        "timestamp": datetime.now().isoformat(),
        "total_tests": tester.tests_run,
        "passed_tests": tester.tests_passed,
        "success_rate": f"{(tester.tests_passed/tester.tests_run)*100:.1f}%" if tester.tests_run > 0 else "0%",
        "test_details": tester.test_results
    }
    
    with open('/app/backend_test_results.json', 'w') as f:
        json.dump(results, f, indent=2)
    
    return 0 if success else 1

if __name__ == "__main__":
    sys.exit(main())