# Weather App API Contracts & Integration Plan

## 📋 API Contracts

### 1. Get Current Weather
**Endpoint:** `GET /api/weather/current`
**Query Parameters:**
- `city` (required): City name to fetch weather for

**Response Format:**
```json
{
  "location": {
    "name": "string",
    "region": "string", 
    "country": "string",
    "lat": "number",
    "lon": "number",
    "localtime": "string"
  },
  "current": {
    "temp_c": "number",
    "temp_f": "number",
    "condition": {
      "text": "string"
    },
    "wind_mph": "number",
    "wind_kph": "number",
    "wind_degree": "number",
    "wind_dir": "string",
    "pressure_mb": "number",
    "pressure_in": "number",
    "precip_mm": "number",
    "precip_in": "number",
    "humidity": "number",
    "cloud": "number",
    "feelslike_c": "number",
    "feelslike_f": "number",
    "vis_km": "number",
    "vis_miles": "number",
    "uv": "number",
    "gust_mph": "number",
    "gust_kph": "number",
    "last_updated": "string"
  }
}
```

### 2. Error Response Format
```json
{
  "error": {
    "code": "number",
    "message": "string"
  }
}
```

## 🔄 Mock Data Replacement

### Current Mock Implementation:
- **File:** `/app/frontend/src/utils/mock.js`
- **Function:** `getWeatherMockData(city)`
- **Cities Available:** bangalore, mumbai, delhi, london, newyork

### Integration Points:
1. **WeatherApp.jsx** - Line 44: `getWeatherMockData(city)` → Replace with API call
2. **Mock Response Format** - Already matches WeatherAPI.com response structure
3. **Error Handling** - Currently shows toast notifications

## 🔧 Backend Implementation Plan

### Dependencies Required:
- `requests` - For external API calls
- `python-dotenv` - Environment variables (already installed)
- `fastapi` - Web framework (already installed)

### Environment Variables:
- `WEATHER_API_KEY` - WeatherAPI.com API key

### Backend Endpoints to Create:
1. **GET /api/weather/current?city={city_name}**
   - Fetch current weather from WeatherAPI.com
   - Handle API errors and rate limiting
   - Return standardized response format

### Error Handling:
- Invalid city names
- API key issues  
- Network timeouts
- Rate limiting
- Invalid API responses

## 🔀 Frontend & Backend Integration

### Changes Required in Frontend:

1. **Replace Mock Calls:**
   ```javascript
   // Current (mock):
   const data = await getWeatherMockData(city);
   
   // New (API):
   const response = await fetch(`${API}/weather/current?city=${city}`);
   const data = await response.json();
   ```

2. **Update WeatherApp.jsx:**
   - Import axios for API calls
   - Replace `getWeatherMockData` calls
   - Update error handling for API responses
   - Handle loading states properly

3. **Remove Mock Dependencies:**
   - Remove import of `getWeatherMockData`
   - Keep mock file for development/testing purposes

### Backend File Structure:
```
/app/backend/
├── server.py (main FastAPI app)
├── routers/
│   └── weather.py (weather endpoints)
├── services/
│   └── weather_service.py (WeatherAPI integration)
├── models/
│   └── weather_models.py (Pydantic models)
└── .env (API keys)
```

## 🧪 Testing Strategy

### Backend Testing:
1. Test with valid city names
2. Test with invalid city names
3. Test API key validation
4. Test rate limiting handling
5. Test network error scenarios

### Integration Testing:
1. Verify frontend can fetch data from backend
2. Test error scenarios end-to-end
3. Validate response format matches frontend expectations
4. Test loading states and user feedback

## 🔐 Security Considerations

1. **API Key Protection:**
   - Store in environment variables
   - Never expose in frontend code
   - Handle key validation errors gracefully

2. **Rate Limiting:**
   - Implement caching for repeated requests
   - Add request throttling if needed
   - Handle WeatherAPI rate limits

3. **Input Validation:**
   - Sanitize city name inputs
   - Validate query parameters
   - Prevent injection attacks

## 📝 Implementation Order

1. ✅ Frontend with mock data (COMPLETED)
2. 🔄 Backend API endpoints (NEXT)
3. 🔄 Frontend-backend integration (AFTER BACKEND)
4. 🔄 Error handling and edge cases
5. 🔄 Testing and validation