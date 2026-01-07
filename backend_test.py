import requests
import sys
import json
from datetime import datetime

class RestaurantAPITester:
    def __init__(self, base_url="https://gourmet-hub-34.preview.emergentagent.com"):
        self.base_url = base_url
        self.api_url = f"{base_url}/api"
        self.tests_run = 0
        self.tests_passed = 0
        self.failed_tests = []

    def run_test(self, name, method, endpoint, expected_status, data=None, headers=None):
        """Run a single API test"""
        url = f"{self.api_url}/{endpoint}"
        if headers is None:
            headers = {'Content-Type': 'application/json'}

        self.tests_run += 1
        print(f"\n🔍 Testing {name}...")
        print(f"   URL: {url}")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=headers, timeout=10)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=headers, timeout=10)

            success = response.status_code == expected_status
            if success:
                self.tests_passed += 1
                print(f"✅ Passed - Status: {response.status_code}")
                try:
                    response_data = response.json()
                    print(f"   Response: {json.dumps(response_data, indent=2)[:200]}...")
                except:
                    print(f"   Response: {response.text[:200]}...")
            else:
                print(f"❌ Failed - Expected {expected_status}, got {response.status_code}")
                print(f"   Response: {response.text[:200]}...")
                self.failed_tests.append({
                    'name': name,
                    'expected': expected_status,
                    'actual': response.status_code,
                    'response': response.text[:200]
                })

            return success, response.json() if success and response.text else {}

        except Exception as e:
            print(f"❌ Failed - Error: {str(e)}")
            self.failed_tests.append({
                'name': name,
                'error': str(e)
            })
            return False, {}

    def test_root_endpoint(self):
        """Test root API endpoint"""
        return self.run_test("Root API", "GET", "", 200)

    def test_contact_form(self):
        """Test contact form submission"""
        contact_data = {
            "name": "Test User",
            "email": "test@example.com",
            "phone": "(555) 123-4567",
            "message": "This is a test message from automated testing."
        }
        return self.run_test("Contact Form Submission", "POST", "contact", 200, contact_data)

    def test_reservation_creation(self):
        """Test reservation creation"""
        reservation_data = {
            "name": "John Doe",
            "email": "john@example.com",
            "phone": "(555) 987-6543",
            "date": "2025-02-15",
            "time": "19:00",
            "guests": 4,
            "special_requests": "Window seat preferred"
        }
        return self.run_test("Create Reservation", "POST", "reservations", 200, reservation_data)

    def test_get_reservations(self):
        """Test getting reservations"""
        return self.run_test("Get Reservations", "GET", "reservations", 200)

    def test_menu_items_get(self):
        """Test getting menu items"""
        return self.run_test("Get Menu Items", "GET", "menu", 200)

    def test_menu_items_by_category(self):
        """Test getting menu items by category"""
        return self.run_test("Get Menu Items by Category", "GET", "menu?category=Starters", 200)

    def test_featured_menu_items(self):
        """Test getting featured menu items"""
        return self.run_test("Get Featured Menu Items", "GET", "menu/featured", 200)

    def test_create_menu_item(self):
        """Test creating a menu item"""
        menu_item_data = {
            "name": "Test Dish",
            "description": "A delicious test dish for automated testing",
            "price": 15.99,
            "category": "Starters",
            "is_featured": True
        }
        return self.run_test("Create Menu Item", "POST", "menu", 200, menu_item_data)

    def test_order_creation(self):
        """Test order creation"""
        order_data = {
            "customer_name": "Jane Smith",
            "email": "jane@example.com",
            "phone": "(555) 111-2222",
            "delivery_address": "123 Test Street, Test City, TC 12345",
            "items": [
                {
                    "menu_item_id": "1",
                    "name": "Caesar Salad",
                    "quantity": 2,
                    "price": 12.99
                },
                {
                    "menu_item_id": "2",
                    "name": "Grilled Salmon",
                    "quantity": 1,
                    "price": 26.99
                }
            ],
            "total_amount": 52.97
        }
        return self.run_test("Create Order", "POST", "orders", 200, order_data)

    def test_get_orders(self):
        """Test getting orders"""
        return self.run_test("Get Orders", "GET", "orders", 200)

    def test_newsletter_subscription(self):
        """Test newsletter subscription"""
        newsletter_data = {
            "email": "newsletter@example.com"
        }
        return self.run_test("Newsletter Subscription", "POST", "newsletter", 200, newsletter_data)

    def run_all_tests(self):
        """Run all API tests"""
        print("🚀 Starting Restaurant API Tests...")
        print(f"Testing against: {self.base_url}")
        
        # Test basic connectivity
        self.test_root_endpoint()
        
        # Test menu functionality
        self.test_menu_items_get()
        self.test_menu_items_by_category()
        self.test_featured_menu_items()
        self.test_create_menu_item()
        
        # Test contact form
        self.test_contact_form()
        
        # Test reservations
        self.test_reservation_creation()
        self.test_get_reservations()
        
        # Test orders
        self.test_order_creation()
        self.test_get_orders()
        
        # Test newsletter
        self.test_newsletter_subscription()
        
        # Print summary
        print(f"\n📊 Test Summary:")
        print(f"Tests run: {self.tests_run}")
        print(f"Tests passed: {self.tests_passed}")
        print(f"Tests failed: {self.tests_run - self.tests_passed}")
        print(f"Success rate: {(self.tests_passed/self.tests_run)*100:.1f}%")
        
        if self.failed_tests:
            print(f"\n❌ Failed Tests:")
            for test in self.failed_tests:
                if 'error' in test:
                    print(f"  - {test['name']}: {test['error']}")
                else:
                    print(f"  - {test['name']}: Expected {test.get('expected')}, got {test.get('actual')}")
        
        return self.tests_passed == self.tests_run

def main():
    tester = RestaurantAPITester()
    success = tester.run_all_tests()
    return 0 if success else 1

if __name__ == "__main__":
    sys.exit(main())