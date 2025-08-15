import os
import aiohttp
import logging
from typing import Optional
from fastapi import HTTPException
from models.weather_models import WeatherResponse, WeatherErrorResponse

logger = logging.getLogger(__name__)

class WeatherService:
    def __init__(self):
        # Explicitly load environment variables
        from dotenv import load_dotenv
        from pathlib import Path
        
        ROOT_DIR = Path(__file__).parent.parent
        load_dotenv(ROOT_DIR / '.env')
        
        self.api_key = os.getenv("WEATHER_API_KEY")
        self.base_url = "https://api.weatherapi.com/v1"
        
        if not self.api_key:
            logger.warning("WEATHER_API_KEY not found in environment variables")
        else:
            logger.info(f"Weather API key loaded successfully (key starts with: {self.api_key[:10]}...)")
    
    async def get_current_weather(self, city: str) -> WeatherResponse:
        """
        Fetch current weather data for a given city from WeatherAPI.com
        
        Args:
            city (str): City name to fetch weather for
            
        Returns:
            WeatherResponse: Weather data for the city
            
        Raises:
            HTTPException: If API call fails or returns error
        """
        if not self.api_key:
            raise HTTPException(
                status_code=500, 
                detail="Weather API key not configured"
            )
        
        url = f"{self.base_url}/current.json"
        params = {
            "key": self.api_key,
            "q": city,
            "aqi": "no"
        }
        
        try:
            async with aiohttp.ClientSession() as session:
                async with session.get(url, params=params, timeout=10) as response:
                    data = await response.json()
                    
                    # Check for API errors
                    if response.status != 200:
                        if "error" in data:
                            error_msg = data["error"].get("message", "Unknown error occurred")
                            error_code = data["error"].get("code", response.status)
                            
                            # Map common errors to appropriate HTTP status codes
                            if error_code == 1006:  # No matching location found
                                raise HTTPException(status_code=404, detail=error_msg)
                            elif error_code == 2006:  # API key invalid
                                raise HTTPException(status_code=401, detail="Invalid API key")
                            elif error_code == 2007:  # API key exceeded calls per month quota
                                raise HTTPException(status_code=429, detail="API quota exceeded")
                            else:
                                raise HTTPException(status_code=400, detail=error_msg)
                        else:
                            raise HTTPException(
                                status_code=response.status,
                                detail=f"Weather API returned status {response.status}"
                            )
                    
                    # Validate and return the response
                    try:
                        return WeatherResponse(**data)
                    except Exception as e:
                        logger.error(f"Failed to parse weather API response: {e}")
                        logger.debug(f"Raw response data: {data}")
                        raise HTTPException(
                            status_code=500,
                            detail="Invalid response format from weather API"
                        )
                        
        except aiohttp.ClientTimeout:
            logger.error(f"Timeout while fetching weather for {city}")
            raise HTTPException(
                status_code=408,
                detail="Weather service timeout. Please try again."
            )
        except aiohttp.ClientError as e:
            logger.error(f"Network error while fetching weather for {city}: {e}")
            raise HTTPException(
                status_code=503,
                detail="Weather service temporarily unavailable"
            )
        except HTTPException:
            # Re-raise HTTP exceptions as they are already handled
            raise
        except Exception as e:
            logger.error(f"Unexpected error while fetching weather for {city}: {e}")
            raise HTTPException(
                status_code=500,
                detail="Internal server error while fetching weather data"
            )

# Create a singleton instance
weather_service = WeatherService()