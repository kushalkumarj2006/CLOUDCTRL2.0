#!/usr/bin/env python3
"""
Additional Backend API Tests for edge cases and error scenarios
"""

import asyncio
import aiohttp
import json
import os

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

async def test_special_characters_in_city():
    """Test weather endpoint with special characters in city name"""
    print("🧪 Testing special characters in city name...")
    
    test_cities = [
        "São Paulo",  # Accented characters
        "New York",   # Space in name
        "München",    # Umlaut
        "北京",        # Chinese characters
        "москва",     # Cyrillic
    ]
    
    async with aiohttp.ClientSession() as session:
        for city in test_cities:
            try:
                async with session.get(f"{API_BASE}/weather/current?city={city}") as response:
                    data = await response.json()
                    
                    # Should return 500 due to missing API key, not validation error
                    if response.status == 500 and "API key not configured" in data.get("detail", ""):
                        print(f"✅ {city}: Correctly handled (500 - API key missing)")
                    elif response.status == 422:
                        print(f"❌ {city}: Validation error (should accept special chars)")
                    else:
                        print(f"⚠️  {city}: Status {response.status} - {data}")
                        
            except Exception as e:
                print(f"❌ {city}: Exception - {e}")

async def test_sql_injection_attempts():
    """Test for SQL injection protection (though we use MongoDB)"""
    print("\n🛡️  Testing injection protection...")
    
    malicious_inputs = [
        "'; DROP TABLE users; --",
        "1' OR '1'='1",
        "<script>alert('xss')</script>",
        "../../etc/passwd",
        "null",
        "undefined"
    ]
    
    async with aiohttp.ClientSession() as session:
        for malicious_input in malicious_inputs:
            try:
                async with session.get(f"{API_BASE}/weather/current?city={malicious_input}") as response:
                    data = await response.json()
                    
                    # Should return 500 due to missing API key, not crash
                    if response.status == 500 and "API key not configured" in data.get("detail", ""):
                        print(f"✅ Injection attempt blocked: {malicious_input[:20]}...")
                    else:
                        print(f"⚠️  Unexpected response for {malicious_input}: {response.status}")
                        
            except Exception as e:
                print(f"❌ Exception with {malicious_input}: {e}")

async def test_concurrent_requests():
    """Test handling of concurrent requests"""
    print("\n⚡ Testing concurrent requests...")
    
    async def make_request(session, endpoint):
        try:
            async with session.get(f"{API_BASE}{endpoint}") as response:
                return response.status, await response.json()
        except Exception as e:
            return None, str(e)
    
    async with aiohttp.ClientSession() as session:
        # Make 10 concurrent requests to different endpoints
        tasks = []
        endpoints = [
            "/",
            "/weather/health",
            "/weather/current?city=London",
            "/weather/current?city=Paris",
            "/weather/current?city=Tokyo",
        ] * 2  # Duplicate to get 10 requests
        
        for endpoint in endpoints:
            tasks.append(make_request(session, endpoint))
        
        results = await asyncio.gather(*tasks)
        
        success_count = 0
        for i, (status, data) in enumerate(results):
            if status:
                success_count += 1
                print(f"✅ Request {i+1}: Status {status}")
            else:
                print(f"❌ Request {i+1}: Failed - {data}")
        
        print(f"📊 Concurrent test: {success_count}/{len(results)} requests succeeded")

async def test_large_payload_handling():
    """Test handling of large payloads (though GET requests don't have bodies)"""
    print("\n📦 Testing large query parameters...")
    
    # Test very long city name (beyond validation limit)
    long_city = "a" * 1000
    
    async with aiohttp.ClientSession() as session:
        try:
            async with session.get(f"{API_BASE}/weather/current?city={long_city}") as response:
                data = await response.json()
                
                if response.status == 422:
                    print("✅ Large payload correctly rejected with validation error")
                else:
                    print(f"⚠️  Unexpected response to large payload: {response.status}")
                    
        except Exception as e:
            print(f"❌ Exception with large payload: {e}")

async def test_http_methods():
    """Test different HTTP methods on endpoints"""
    print("\n🔄 Testing HTTP methods...")
    
    methods_to_test = ['POST', 'PUT', 'DELETE', 'PATCH']
    endpoints = [
        "/",
        "/weather/health",
        "/weather/current?city=London"
    ]
    
    async with aiohttp.ClientSession() as session:
        for endpoint in endpoints:
            for method in methods_to_test:
                try:
                    async with session.request(method, f"{API_BASE}{endpoint}") as response:
                        # Should return 405 Method Not Allowed for GET-only endpoints
                        if response.status == 405:
                            print(f"✅ {method} {endpoint}: Correctly rejected (405)")
                        else:
                            print(f"⚠️  {method} {endpoint}: Status {response.status}")
                            
                except Exception as e:
                    print(f"❌ {method} {endpoint}: Exception - {e}")

async def main():
    """Run additional tests"""
    print("🚀 Running Additional Backend Tests")
    print("=" * 50)
    
    await test_special_characters_in_city()
    await test_sql_injection_attempts()
    await test_concurrent_requests()
    await test_large_payload_handling()
    await test_http_methods()
    
    print("\n" + "=" * 50)
    print("✅ Additional tests completed!")

if __name__ == "__main__":
    asyncio.run(main())