import requests
import sys
from datetime import datetime
import json

class ZenithBankAPITester:
    def __init__(self, base_url="https://zenith-banking-app.preview.emergentagent.com"):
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
                    return True, response_data
                except:
                    return True, {}
            else:
                print(f"❌ Failed - Expected {expected_status}, got {response.status_code}")
                print(f"   Response: {response.text[:200]}...")
                self.failed_tests.append({
                    "test": name,
                    "expected": expected_status,
                    "actual": response.status_code,
                    "response": response.text[:200]
                })
                return False, {}

        except Exception as e:
            print(f"❌ Failed - Error: {str(e)}")
            self.failed_tests.append({
                "test": name,
                "error": str(e)
            })
            return False, {}

    def test_seed_database(self):
        """Test database seeding"""
        success, response = self.run_test(
            "Seed Database",
            "POST",
            "seed",
            200
        )
        return success

    def test_login_oziegbe(self):
        """Test login with Oziegbe credentials"""
        success, response = self.run_test(
            "Login - Oziegbe",
            "POST",
            "auth/login",
            200,
            data={"email": "oziegbe@ozzysports.com", "password": "password123"}
        )
        if success:
            print(f"   User: {response.get('name')} - {response.get('role')}")
        return success, response

    def test_login_oseagwina(self):
        """Test login with Oseagwina credentials"""
        success, response = self.run_test(
            "Login - Oseagwina",
            "POST",
            "auth/login",
            200,
            data={"email": "oseagwina@ozzysports.com", "password": "password123"}
        )
        if success:
            print(f"   User: {response.get('name')} - {response.get('role')}")
        return success, response

    def test_login_invalid(self):
        """Test login with invalid credentials"""
        success, response = self.run_test(
            "Login - Invalid Credentials",
            "POST",
            "auth/login",
            401,
            data={"email": "invalid@email.com", "password": "wrongpassword"}
        )
        return success

    def test_get_account(self):
        """Test getting account information"""
        success, response = self.run_test(
            "Get Account",
            "GET",
            "account",
            200
        )
        if success:
            print(f"   Company: {response.get('company_name')}")
            print(f"   Balance: {response.get('currency')}{response.get('balance')}")
            print(f"   Signatories: {len(response.get('signatories', []))}")
        return success, response

    def test_get_transactions(self):
        """Test getting transactions"""
        success, response = self.run_test(
            "Get Transactions",
            "GET",
            "transactions",
            200
        )
        if success:
            print(f"   Transactions found: {len(response)}")
            if response:
                print(f"   First transaction: {response[0].get('description')} - {response[0].get('amount')}")
        return success, response

    def test_create_transfer(self):
        """Test creating a transfer"""
        success, response = self.run_test(
            "Create Transfer",
            "POST",
            "transfer",
            200,
            data={
                "recipient": "Test Recipient",
                "amount": 50.00,
                "description": "Test transfer"
            }
        )
        if success:
            print(f"   Transfer ID: {response.get('id')}")
            print(f"   Amount: {response.get('amount')}")
        return success, response

    def test_insufficient_funds_transfer(self):
        """Test transfer with insufficient funds"""
        success, response = self.run_test(
            "Transfer - Insufficient Funds",
            "POST",
            "transfer",
            400,
            data={
                "recipient": "Test Recipient",
                "amount": 1000.00,  # More than available balance
                "description": "Test insufficient funds"
            }
        )
        return success

def main():
    print("🏦 Zenith Bank API Testing Suite")
    print("=" * 50)
    
    tester = ZenithBankAPITester()
    
    # Test sequence
    print("\n📊 Starting API Tests...")
    
    # 1. Seed database first
    if not tester.test_seed_database():
        print("❌ Database seeding failed, stopping tests")
        return 1
    
    # 2. Test login functionality
    oziegbe_success, oziegbe_data = tester.test_login_oziegbe()
    oseagwina_success, oseagwina_data = tester.test_login_oseagwina()
    tester.test_login_invalid()
    
    # 3. Test account data
    account_success, account_data = tester.test_get_account()
    
    # 4. Test transactions
    transactions_success, transactions_data = tester.test_get_transactions()
    
    # 5. Test transfers
    transfer_success, transfer_data = tester.test_create_transfer()
    tester.test_insufficient_funds_transfer()
    
    # 6. Verify balance after transfer
    if transfer_success:
        print("\n🔄 Verifying balance after transfer...")
        final_account_success, final_account_data = tester.test_get_account()
        if final_account_success and account_success:
            original_balance = account_data.get('balance', 0)
            final_balance = final_account_data.get('balance', 0)
            expected_balance = original_balance - 50.00
            if abs(final_balance - expected_balance) < 0.01:
                print(f"✅ Balance correctly updated: {original_balance} -> {final_balance}")
                tester.tests_passed += 1
            else:
                print(f"❌ Balance not updated correctly: Expected {expected_balance}, got {final_balance}")
                tester.failed_tests.append({
                    "test": "Balance Update Verification",
                    "expected": expected_balance,
                    "actual": final_balance
                })
            tester.tests_run += 1
    
    # Print results
    print(f"\n📊 Test Results:")
    print(f"Tests passed: {tester.tests_passed}/{tester.tests_run}")
    print(f"Success rate: {(tester.tests_passed/tester.tests_run)*100:.1f}%")
    
    if tester.failed_tests:
        print(f"\n❌ Failed Tests:")
        for failure in tester.failed_tests:
            print(f"   - {failure}")
    
    # Validate key requirements
    print(f"\n🔍 Key Requirements Validation:")
    
    # Check if both signatories can login
    if oziegbe_success and oseagwina_success:
        print("✅ Both signatories can login")
    else:
        print("❌ Signatory login issues")
    
    # Check account data
    if account_success and account_data:
        if account_data.get('company_name') == 'Ozzy Sports LLC':
            print("✅ Company name correct")
        else:
            print(f"❌ Company name incorrect: {account_data.get('company_name')}")
            
        if account_data.get('currency') == '£':
            print("✅ Currency correct")
        else:
            print(f"❌ Currency incorrect: {account_data.get('currency')}")
            
        signatories = account_data.get('signatories', [])
        if len(signatories) == 2:
            print("✅ Both signatories present")
            signatory_names = [s.get('name') for s in signatories]
            if 'Oziegbe Akhenisi' in signatory_names and 'Oseagwina Akhenisi' in signatory_names:
                print("✅ Signatory names correct")
            else:
                print(f"❌ Signatory names incorrect: {signatory_names}")
        else:
            print(f"❌ Wrong number of signatories: {len(signatories)}")
    
    # Check transactions
    if transactions_success and transactions_data:
        initial_deposit = any(t.get('description') == 'Initial deposit' for t in transactions_data)
        if initial_deposit:
            print("✅ Initial deposit transaction found")
        else:
            print("❌ Initial deposit transaction not found")
    
    return 0 if tester.tests_passed == tester.tests_run else 1

if __name__ == "__main__":
    sys.exit(main())