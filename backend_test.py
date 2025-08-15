#!/usr/bin/env python3
"""
Backend API Test Suite for CloudCtrl Weather API
Tests all weather API endpoints and error handling scenarios
"""

import asyncio
import aiohttp
import json
import os
import sys
from typing import Dict, Any
from datetime import datetime

# Get the backend URL from frontend .env file
def get_backend_url():
    """Get backend URL from frontend .env file"""
    try:
        with open('/app/frontend/.env', 'r') as f:
            for line in f:
                if line.startswith('REACT_APP_BACKEND_URL='):
                    return line.split('=', 1)[1].strip()
    except FileNotFoundError:
        pass
    return "http://localhost:8001"

BACKEND_URL = get_backend_url()
API_BASE = f"{BACKEND_URL}/api"

class WeatherAPITester:
    def __init__(self):
        self.session = None
        self.test_results = []
        
    async def __aenter__(self):
        self.session = aiohttp.ClientSession()
        return self
        
    async def __aexit__(self, exc_type, exc_val, exc_tb):
        if self.session:
            await self.session.close()
    
    def log_test(self, test_name: str, status: str, details: str = "", response_data: Dict = None):
        """Log test results"""
        result = {
            "test": test_name,
            "status": status,
            "details": details,
            "timestamp": datetime.now().isoformat(),
            "response_data": response_data
        }
        self.test_results.append(result)
        
        # Print immediate feedback
        status_symbol = "✅" if status == "PASS" else "❌" if status == "FAIL" else "⚠️"
        print(f"{status_symbol} {test_name}: {status}")
        if details:
            print(f"   Details: {details}")
        if response_data and status == "FAIL":
            print(f"   Response: {json.dumps(response_data, indent=2)}")
        print()

    async def test_root_endpoint(self):
        """Test the root API endpoint"""
        try:
            async with self.session.get(f"{API_BASE}/") as response:
                data = await response.json()
                
                if response.status == 200:
                    if "message" in data and "CloudCtrl Weather API" in data["message"]:
                        self.log_test("Root Endpoint", "PASS", 
                                    f"Status: {response.status}, Message: {data.get('message')}")
                    else:
                        self.log_test("Root Endpoint", "FAIL", 
                                    f"Unexpected response format", data)
                else:
                    self.log_test("Root Endpoint", "FAIL", 
                                f"Expected 200, got {response.status}", data)
                    
        except Exception as e:
            self.log_test("Root Endpoint", "FAIL", f"Exception: {str(e)}")

    async def test_health_endpoint(self):
        """Test the weather health check endpoint"""
        try:
            async with self.session.get(f"{API_BASE}/weather/health") as response:
                data = await response.json()
                
                if response.status == 200:
                    required_fields = ["status", "service", "api_key_configured", "message"]
                    missing_fields = [field for field in required_fields if field not in data]
                    
                    if not missing_fields:
                        api_key_status = data.get("api_key_configured", False)
                        self.log_test("Weather Health Check", "PASS", 
                                    f"Status: {data.get('status')}, API Key Configured: {api_key_status}")
                    else:
                        self.log_test("Weather Health Check", "FAIL", 
                                    f"Missing fields: {missing_fields}", data)
                else:
                    self.log_test("Weather Health Check", "FAIL", 
                                f"Expected 200, got {response.status}", data)
                    
        except Exception as e:
            self.log_test("Weather Health Check", "FAIL", f"Exception: {str(e)}")

    async def test_weather_without_api_key(self):
        """Test weather endpoint without valid API key (should return 500)"""
        try:
            async with self.session.get(f"{API_BASE}/weather/current?city=Bangalore") as response:
                data = await response.json()
                
                if response.status == 500:
                    if "detail" in data and "API key not configured" in data["detail"]:
                        self.log_test("Weather API Without Key", "PASS", 
                                    f"Correctly returned 500 error: {data.get('detail')}")
                    else:
                        self.log_test("Weather API Without Key", "FAIL", 
                                    f"Wrong error message format", data)
                else:
                    self.log_test("Weather API Without Key", "FAIL", 
                                f"Expected 500, got {response.status}", data)
                    
        except Exception as e:
            self.log_test("Weather API Without Key", "FAIL", f"Exception: {str(e)}")

    async def test_weather_empty_city(self):
        """Test weather endpoint with empty city parameter"""
        try:
            async with self.session.get(f"{API_BASE}/weather/current?city=") as response:
                data = await response.json()
                
                if response.status == 422:  # FastAPI validation error
                    self.log_test("Weather API Empty City", "PASS", 
                                f"Correctly returned validation error: {response.status}")
                elif response.status == 400:
                    self.log_test("Weather API Empty City", "PASS", 
                                f"Correctly returned bad request: {response.status}")
                else:
                    self.log_test("Weather API Empty City", "FAIL", 
                                f"Expected 400/422, got {response.status}", data)
                    
        except Exception as e:
            self.log_test("Weather API Empty City", "FAIL", f"Exception: {str(e)}")

    async def test_weather_missing_city_param(self):
        """Test weather endpoint without city parameter"""
        try:
            async with self.session.get(f"{API_BASE}/weather/current") as response:
                data = await response.json()
                
                if response.status == 422:  # FastAPI validation error for missing required param
                    self.log_test("Weather API Missing City Param", "PASS", 
                                f"Correctly returned validation error: {response.status}")
                else:
                    self.log_test("Weather API Missing City Param", "FAIL", 
                                f"Expected 422, got {response.status}", data)
                    
        except Exception as e:
            self.log_test("Weather API Missing City Param", "FAIL", f"Exception: {str(e)}")

    async def test_weather_long_city_name(self):
        """Test weather endpoint with very long city name"""
        long_city = "a" * 150  # Exceeds max_length=100
        try:
            async with self.session.get(f"{API_BASE}/weather/current?city={long_city}") as response:
                data = await response.json()
                
                if response.status == 422:  # FastAPI validation error
                    self.log_test("Weather API Long City Name", "PASS", 
                                f"Correctly returned validation error for long city name")
                else:
                    self.log_test("Weather API Long City Name", "FAIL", 
                                f"Expected 422, got {response.status}", data)
                    
        except Exception as e:
            self.log_test("Weather API Long City Name", "FAIL", f"Exception: {str(e)}")

    async def test_api_response_format(self):
        """Test that API responses follow expected format"""
        try:
            # Test health endpoint response format
            async with self.session.get(f"{API_BASE}/weather/health") as response:
                if response.status == 200:
                    data = await response.json()
                    expected_structure = {
                        "status": str,
                        "service": str,
                        "api_key_configured": bool,
                        "message": str
                    }
                    
                    format_valid = True
                    for key, expected_type in expected_structure.items():
                        if key not in data:
                            format_valid = False
                            break
                        if not isinstance(data[key], expected_type):
                            format_valid = False
                            break
                    
                    if format_valid:
                        self.log_test("API Response Format", "PASS", 
                                    "Health endpoint returns correct JSON structure")
                    else:
                        self.log_test("API Response Format", "FAIL", 
                                    "Health endpoint response format invalid", data)
                else:
                    self.log_test("API Response Format", "FAIL", 
                                f"Health endpoint returned {response.status}")
                    
        except Exception as e:
            self.log_test("API Response Format", "FAIL", f"Exception: {str(e)}")

    async def test_cors_headers(self):
        """Test CORS headers are present"""
        try:
            async with self.session.get(f"{API_BASE}/") as response:
                cors_headers = {
                    'access-control-allow-origin': response.headers.get('access-control-allow-origin'),
                    'access-control-allow-methods': response.headers.get('access-control-allow-methods'),
                    'access-control-allow-headers': response.headers.get('access-control-allow-headers')
                }
                
                if cors_headers['access-control-allow-origin']:
                    self.log_test("CORS Headers", "PASS", 
                                f"CORS headers present: {cors_headers['access-control-allow-origin']}")
                else:
                    self.log_test("CORS Headers", "FAIL", 
                                "CORS headers missing", cors_headers)
                    
        except Exception as e:
            self.log_test("CORS Headers", "FAIL", f"Exception: {str(e)}")

    async def run_all_tests(self):
        """Run all test cases"""
        print(f"🚀 Starting Weather API Backend Tests")
        print(f"📍 Testing against: {API_BASE}")
        print("=" * 60)
        
        # Run all tests
        await self.test_root_endpoint()
        await self.test_health_endpoint()
        await self.test_weather_without_api_key()
        await self.test_weather_empty_city()
        await self.test_weather_missing_city_param()
        await self.test_weather_long_city_name()
        await self.test_api_response_format()
        await self.test_cors_headers()
        
        # Summary
        print("=" * 60)
        print("📊 TEST SUMMARY")
        print("=" * 60)
        
        passed = len([r for r in self.test_results if r["status"] == "PASS"])
        failed = len([r for r in self.test_results if r["status"] == "FAIL"])
        total = len(self.test_results)
        
        print(f"✅ Passed: {passed}")
        print(f"❌ Failed: {failed}")
        print(f"📈 Total: {total}")
        print(f"📊 Success Rate: {(passed/total)*100:.1f}%")
        
        if failed > 0:
            print("\n🔍 FAILED TESTS:")
            for result in self.test_results:
                if result["status"] == "FAIL":
                    print(f"   ❌ {result['test']}: {result['details']}")
        
        print("\n" + "=" * 60)
        return passed, failed, total

async def main():
    """Main test runner"""
    try:
        async with WeatherAPITester() as tester:
            passed, failed, total = await tester.run_all_tests()
            
            # Exit with appropriate code
            if failed == 0:
                print("🎉 All tests passed!")
                sys.exit(0)
            else:
                print(f"⚠️  {failed} test(s) failed!")
                sys.exit(1)
                
    except Exception as e:
        print(f"💥 Test runner failed: {e}")
        sys.exit(1)

if __name__ == "__main__":
    asyncio.run(main())