from fastapi import APIRouter, HTTPException, Query, Depends
from models.weather_models import WeatherResponse, WeatherErrorResponse, WeatherQueryParams
from services.weather_service import weather_service
import logging

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/weather", tags=["weather"])

@router.get(
    "/current",
    response_model=WeatherResponse,
    responses={
        200: {"description": "Current weather data", "model": WeatherResponse},
        400: {"description": "Bad request - invalid city name", "model": WeatherErrorResponse},
        404: {"description": "City not found", "model": WeatherErrorResponse},
        401: {"description": "Invalid API key", "model": WeatherErrorResponse},
        429: {"description": "API quota exceeded", "model": WeatherErrorResponse},
        500: {"description": "Internal server error", "model": WeatherErrorResponse},
        503: {"description": "Weather service unavailable", "model": WeatherErrorResponse},
    },
    summary="Get current weather for a city",
    description="Fetch current weather data for any city worldwide using WeatherAPI.com"
)
async def get_current_weather(
    city: str = Query(
        ..., 
        min_length=1, 
        max_length=100,
        description="City name to fetch weather for. Can include country/state for more precise results.",
        example="Bangalore"
    )
):
    """
    Get current weather data for a specified city.
    
    - **city**: Name of the city to get weather for (required)
    
    Returns detailed current weather information including:
    - Temperature (Celsius and Fahrenheit)
    - Weather condition with description
    - Wind speed, direction, and gusts
    - Humidity and precipitation
    - Atmospheric pressure
    - Visibility and cloud cover
    - UV index and "feels like" temperature
    """
    try:
        # Validate and sanitize input
        city = city.strip()
        if not city:
            raise HTTPException(status_code=400, detail="City name cannot be empty")
        
        logger.info(f"Fetching weather data for city: {city}")
        
        # Get weather data from service
        weather_data = await weather_service.get_current_weather(city)
        
        logger.info(f"Successfully fetched weather data for {city}")
        return weather_data
        
    except HTTPException:
        # Re-raise HTTP exceptions from the service
        raise
    except Exception as e:
        logger.error(f"Unexpected error in weather endpoint for city {city}: {e}")
        raise HTTPException(
            status_code=500,
            detail="Internal server error while processing weather request"
        )

@router.get(
    "/health",
    summary="Weather service health check",
    description="Check if the weather service is healthy and API key is configured"
)
async def health_check():
    """
    Health check endpoint for the weather service.
    
    Returns:
    - Service status
    - API key configuration status
    """
    try:
        api_key_configured = bool(weather_service.api_key)
        
        return {
            "status": "healthy",
            "service": "weather",
            "api_key_configured": api_key_configured,
            "message": "Weather service is operational" if api_key_configured 
                      else "Weather service requires API key configuration"
        }
    except Exception as e:
        logger.error(f"Health check failed: {e}")
        raise HTTPException(
            status_code=500,
            detail="Health check failed"
        )