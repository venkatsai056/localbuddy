#!/usr/bin/env python3
"""
Backend API Testing for LocalBuddy Admin Functionality
"""

import requests
import sys
from datetime import datetime

class AdminAPITester:
    def __init__(self, base_url="https://localbuddy-admin.preview.emergentagent.com/api"):
        self.base_url = base_url
        self.admin_token = None
        self.tests_run = 0
        self.tests_passed = 0
        
        # Admin credentials from the requirements
        self.admin_email = "paspuletivenkatasai@gmail.com"
        self.admin_phone = "7995781862" 
        self.admin_password = "Venkatasai@123"

    def run_test(self, name, method, endpoint, expected_status, data=None, headers=None):
        """Run a single API test"""
        url = f"{self.base_url}/{endpoint}"
        if headers is None:
            headers = {'Content-Type': 'application/json'}
        
        if self.admin_token:
            headers['Authorization'] = f'Bearer {self.admin_token}'

        self.tests_run += 1
        print(f"\n🔍 Testing {name}...")
        print(f"   URL: {url}")
        if data:
            print(f"   Data: {data}")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=headers)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=headers)

            print(f"   Status: {response.status_code}")
            success = response.status_code == expected_status
            
            if success:
                self.tests_passed += 1
                print(f"✅ PASSED - {name}")
                try:
                    resp_data = response.json()
                    if endpoint == 'admin/login' and 'token' in resp_data:
                        print(f"   Token received: {resp_data['token'][:50]}...")
                    elif endpoint == 'admin/dashboard':
                        print(f"   Customer count: {resp_data.get('customer_count', 0)}")
                        print(f"   Vendor count: {resp_data.get('vendor_count', 0)}")
                except:
                    pass
                return success, response.json() if response.content else {}
            else:
                print(f"❌ FAILED - Expected {expected_status}, got {response.status_code}")
                if response.content:
                    try:
                        error_data = response.json()
                        print(f"   Error: {error_data.get('detail', 'Unknown error')}")
                    except:
                        print(f"   Response: {response.text[:200]}")
                return False, {}

        except Exception as e:
            print(f"❌ FAILED - Exception: {str(e)}")
            return False, {}

    def test_admin_login_correct_credentials(self):
        """Test admin login with correct credentials"""
        success, response = self.run_test(
            "Admin Login - Correct Credentials",
            "POST",
            "admin/login",
            200,
            data={
                "email": self.admin_email,
                "phone": self.admin_phone,
                "password": self.admin_password
            }
        )
        if success and 'token' in response:
            self.admin_token = response['token']
            return True
        return False

    def test_admin_login_wrong_email(self):
        """Test admin login with wrong email"""
        success, _ = self.run_test(
            "Admin Login - Wrong Email",
            "POST", 
            "admin/login",
            401,
            data={
                "email": "wrong@email.com",
                "phone": self.admin_phone,
                "password": self.admin_password
            }
        )
        return success

    def test_admin_login_wrong_phone(self):
        """Test admin login with wrong phone"""
        success, _ = self.run_test(
            "Admin Login - Wrong Phone",
            "POST",
            "admin/login", 
            401,
            data={
                "email": self.admin_email,
                "phone": "1234567890",
                "password": self.admin_password
            }
        )
        return success

    def test_admin_login_wrong_password(self):
        """Test admin login with wrong password"""
        success, _ = self.run_test(
            "Admin Login - Wrong Password",
            "POST",
            "admin/login",
            401,
            data={
                "email": self.admin_email, 
                "phone": self.admin_phone,
                "password": "WrongPassword123"
            }
        )
        return success

    def test_admin_dashboard_with_token(self):
        """Test admin dashboard with valid token"""
        if not self.admin_token:
            print("❌ SKIPPED - No admin token available")
            return False
            
        success, response = self.run_test(
            "Admin Dashboard - With Valid Token",
            "GET",
            "admin/dashboard", 
            200
        )
        
        if success:
            # Verify response structure
            required_fields = ['customer_count', 'vendor_count', 'customers', 'vendors']
            for field in required_fields:
                if field not in response:
                    print(f"❌ Missing required field: {field}")
                    return False
            print(f"   Dashboard data structure looks correct")
        return success

    def test_admin_dashboard_without_token(self):
        """Test admin dashboard without token"""
        temp_token = self.admin_token
        self.admin_token = None
        
        success, _ = self.run_test(
            "Admin Dashboard - Without Token",
            "GET",
            "admin/dashboard",
            401
        )
        
        self.admin_token = temp_token
        return success

    def test_health_endpoint(self):
        """Test basic health endpoint"""
        success, _ = self.run_test(
            "Health Check",
            "GET",
            "health",
            200
        )
        return success

def main():
    print("🚀 Starting LocalBuddy Admin API Tests")
    print("=" * 60)
    
    tester = AdminAPITester()
    
    # Test sequence
    all_tests_passed = True
    
    # 1. Basic health check
    if not tester.test_health_endpoint():
        print("❌ Health check failed - API may be down")
        all_tests_passed = False
    
    # 2. Admin login tests  
    if not tester.test_admin_login_correct_credentials():
        print("❌ Admin login with correct credentials failed - stopping tests")
        return 1
    
    # Test incorrect login attempts
    tester.test_admin_login_wrong_email()
    tester.test_admin_login_wrong_phone()
    tester.test_admin_login_wrong_password()
    
    # 3. Dashboard tests
    if not tester.test_admin_dashboard_with_token():
        print("❌ Admin dashboard access failed")
        all_tests_passed = False
        
    tester.test_admin_dashboard_without_token()
    
    # Print final results
    print("\n" + "=" * 60)
    print(f"📊 FINAL RESULTS")
    print(f"Tests Run: {tester.tests_run}")
    print(f"Tests Passed: {tester.tests_passed}")
    print(f"Success Rate: {(tester.tests_passed/tester.tests_run)*100:.1f}%")
    
    if tester.tests_passed == tester.tests_run:
        print("🎉 ALL TESTS PASSED!")
        return 0
    else:
        print(f"❌ {tester.tests_run - tester.tests_passed} TESTS FAILED")
        return 1

if __name__ == "__main__":
    sys.exit(main())