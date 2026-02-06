#!/usr/bin/env python3

import requests
import sys
import json
from datetime import datetime
from typing import Dict, Any, Optional

class LocalBuddyAPITester:
    def __init__(self, base_url="https://where-is-local.preview.emergentagent.com/api"):
        self.base_url = base_url
        self.token = None
        self.user_id = None
        self.tests_run = 0
        self.tests_passed = 0
        self.test_results = []

    def log_test(self, name: str, success: bool, details: str = ""):
        """Log test result"""
        self.tests_run += 1
        if success:
            self.tests_passed += 1
            print(f"✅ {name}")
        else:
            print(f"❌ {name} - {details}")
        
        self.test_results.append({
            "test": name,
            "success": success,
            "details": details
        })

    def run_test(self, name: str, method: str, endpoint: str, expected_status: int, 
                 data: Optional[Dict] = None, headers: Optional[Dict] = None) -> tuple[bool, Dict]:
        """Run a single API test"""
        url = f"{self.base_url}/{endpoint}"
        test_headers = {'Content-Type': 'application/json'}
        
        if self.token:
            test_headers['Authorization'] = f'Bearer {self.token}'
        
        if headers:
            test_headers.update(headers)

        try:
            if method == 'GET':
                response = requests.get(url, headers=test_headers, timeout=10)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=test_headers, timeout=10)
            elif method == 'PUT':
                response = requests.put(url, json=data, headers=test_headers, timeout=10)
            elif method == 'DELETE':
                response = requests.delete(url, headers=test_headers, timeout=10)

            success = response.status_code == expected_status
            response_data = {}
            
            try:
                response_data = response.json()
            except:
                response_data = {"raw_response": response.text}

            details = f"Status: {response.status_code}"
            if not success:
                details += f", Expected: {expected_status}, Response: {response.text[:200]}"

            self.log_test(name, success, details)
            return success, response_data

        except Exception as e:
            self.log_test(name, False, f"Error: {str(e)}")
            return False, {}

    def test_health_check(self):
        """Test health endpoint"""
        success, response = self.run_test("Health Check", "GET", "health", 200)
        return success

    def test_root_endpoint(self):
        """Test root API endpoint"""
        success, response = self.run_test("Root Endpoint", "GET", "", 200)
        return success

    def test_user_registration(self):
        """Test user registration"""
        timestamp = int(datetime.now().timestamp())
        test_user = {
            "email": f"test.user.{timestamp}@example.com",
            "password": "TestPass123!",
            "name": f"Test User {timestamp}",
            "user_type": "customer"
        }
        
        success, response = self.run_test(
            "User Registration", "POST", "auth/register", 200, test_user
        )
        
        if success and 'token' in response:
            self.token = response['token']
            self.user_id = response.get('user_id')
            print(f"   Registered user: {response.get('email')}")
            return True
        return False

    def test_user_login(self):
        """Test user login with existing credentials"""
        # First register a user
        timestamp = int(datetime.now().timestamp())
        register_data = {
            "email": f"login.test.{timestamp}@example.com",
            "password": "TestPass123!",
            "name": f"Login Test User {timestamp}",
            "user_type": "customer"
        }
        
        reg_success, reg_response = self.run_test(
            "Registration for Login Test", "POST", "auth/register", 200, register_data
        )
        
        if not reg_success:
            return False
        
        # Now test login
        login_data = {
            "email": register_data["email"],
            "password": register_data["password"]
        }
        
        success, response = self.run_test(
            "User Login", "POST", "auth/login", 200, login_data
        )
        
        if success and 'token' in response:
            # Update token for subsequent tests
            self.token = response['token']
            self.user_id = response.get('user_id')
            print(f"   Logged in user: {response.get('email')}")
            return True
        return False

    def test_get_current_user(self):
        """Test getting current user info"""
        if not self.token:
            self.log_test("Get Current User", False, "No auth token available")
            return False
        
        success, response = self.run_test("Get Current User", "GET", "auth/me", 200)
        
        if success and response.get('user_id') == self.user_id:
            print(f"   User info: {response.get('name')} ({response.get('email')})")
            return True
        return False

    def test_list_vendors(self):
        """Test listing vendors"""
        success, response = self.run_test("List Vendors", "GET", "vendors", 200)
        
        if success:
            vendors = response if isinstance(response, list) else []
            print(f"   Found {len(vendors)} vendors")
            return True
        return False

    def test_get_vendor_by_id(self):
        """Test getting specific vendor"""
        # First get list of vendors to find a valid ID
        list_success, vendors = self.run_test("Get Vendors for ID Test", "GET", "vendors", 200)
        
        if not list_success or not vendors:
            # Try with known demo vendor IDs
            demo_ids = ["vendor_demo001", "vendor_demo002", "vendor_demo003"]
            for vendor_id in demo_ids:
                success, response = self.run_test(
                    f"Get Vendor {vendor_id}", "GET", f"vendors/{vendor_id}", 200
                )
                if success:
                    print(f"   Vendor: {response.get('shop_name', 'Unknown')}")
                    return True
            return False
        
        # Use first vendor from list
        if vendors and len(vendors) > 0:
            vendor_id = vendors[0].get('vendor_id')
            success, response = self.run_test(
                "Get Vendor by ID", "GET", f"vendors/{vendor_id}", 200
            )
            if success:
                print(f"   Vendor: {response.get('shop_name', 'Unknown')}")
                return True
        
        return False

    def test_create_vendor_profile(self):
        """Test creating vendor profile (requires auth)"""
        if not self.token:
            self.log_test("Create Vendor Profile", False, "No auth token available")
            return False
        
        timestamp = int(datetime.now().timestamp())
        vendor_data = {
            "shop_name": f"Test Food Truck {timestamp}",
            "description": "Delicious test food for testing purposes",
            "cuisine_type": ["American", "Fast Food"],
            "price_range": "$",
            "address": "123 Test Street, Test City",
            "latitude": 40.7128,
            "longitude": -74.0060,
            "phone": "+1-555-TEST-123"
        }
        
        success, response = self.run_test(
            "Create Vendor Profile", "POST", "vendors", 201, vendor_data
        )
        
        if success:
            print(f"   Created vendor: {response.get('shop_name')}")
            return True
        return False

    def test_create_review(self):
        """Test creating a review"""
        if not self.token:
            self.log_test("Create Review", False, "No auth token available")
            return False
        
        # Get a vendor to review
        list_success, vendors = self.run_test("Get Vendors for Review Test", "GET", "vendors", 200)
        
        if not list_success or not vendors:
            # Try with demo vendor
            vendor_id = "vendor_demo001"
        else:
            vendor_id = vendors[0].get('vendor_id')
        
        review_data = {
            "vendor_id": vendor_id,
            "rating": 5,
            "comment": "Great food and service! Highly recommend for budget-conscious students."
        }
        
        success, response = self.run_test(
            "Create Review", "POST", "reviews", 200, review_data
        )
        
        if success:
            print(f"   Created review for vendor: {vendor_id}")
            return True
        return False

    def test_get_vendor_reviews(self):
        """Test getting reviews for a vendor"""
        # Try with demo vendor first
        vendor_id = "vendor_demo001"
        success, response = self.run_test(
            f"Get Reviews for {vendor_id}", "GET", f"reviews/vendor/{vendor_id}", 200
        )
        
        if success:
            reviews = response if isinstance(response, list) else []
            print(f"   Found {len(reviews)} reviews for vendor")
            return True
        return False

    def test_favorites_flow(self):
        """Test adding and removing favorites"""
        if not self.token:
            self.log_test("Favorites Flow", False, "No auth token available")
            return False
        
        # Get a vendor to favorite
        list_success, vendors = self.run_test("Get Vendors for Favorites Test", "GET", "vendors", 200)
        
        if not list_success or not vendors:
            vendor_id = "vendor_demo001"
        else:
            vendor_id = vendors[0].get('vendor_id')
        
        # Add to favorites
        add_success, _ = self.run_test(
            "Add to Favorites", "POST", f"favorites/{vendor_id}", 200
        )
        
        if not add_success:
            return False
        
        # Get favorites list
        list_success, favorites = self.run_test(
            "Get Favorites List", "GET", "favorites", 200
        )
        
        if not list_success:
            return False
        
        # Remove from favorites
        remove_success, _ = self.run_test(
            "Remove from Favorites", "DELETE", f"favorites/{vendor_id}", 200
        )
        
        return remove_success

    def run_all_tests(self):
        """Run all API tests"""
        print("🚀 Starting LocalBuddy API Tests")
        print("=" * 50)
        
        # Basic connectivity tests
        self.test_health_check()
        self.test_root_endpoint()
        
        # Auth tests
        self.test_user_registration()
        self.test_user_login()
        self.test_get_current_user()
        
        # Vendor tests
        self.test_list_vendors()
        self.test_get_vendor_by_id()
        self.test_create_vendor_profile()
        
        # Review tests
        self.test_create_review()
        self.test_get_vendor_reviews()
        
        # Favorites tests
        self.test_favorites_flow()
        
        # Print summary
        print("\n" + "=" * 50)
        print(f"📊 Test Results: {self.tests_passed}/{self.tests_run} passed")
        
        if self.tests_passed == self.tests_run:
            print("🎉 All tests passed!")
            return 0
        else:
            print("❌ Some tests failed")
            failed_tests = [r for r in self.test_results if not r['success']]
            print("\nFailed tests:")
            for test in failed_tests:
                print(f"  - {test['test']}: {test['details']}")
            return 1

def main():
    tester = LocalBuddyAPITester()
    return tester.run_all_tests()

if __name__ == "__main__":
    sys.exit(main())