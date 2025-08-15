from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime

class WeatherCondition(BaseModel):
    text: str
    icon: Optional[str] = None
    code: Optional[int] = None

class WeatherLocation(BaseModel):
    name: str
    region: str
    country: str
    lat: float
    lon: float
    tz_id: Optional[str] = None
    localtime_epoch: Optional[int] = None
    localtime: str

class CurrentWeather(BaseModel):
    last_updated_epoch: Optional[int] = None
    last_updated: str
    temp_c: float
    temp_f: float
    is_day: Optional[int] = None
    condition: WeatherCondition
    wind_mph: float
    wind_kph: float
    wind_degree: int
    wind_dir: str
    pressure_mb: float
    pressure_in: float
    precip_mm: float
    precip_in: float
    humidity: int
    cloud: int
    feelslike_c: float
    feelslike_f: float
    vis_km: float
    vis_miles: float
    uv: float
    gust_mph: float
    gust_kph: float

class WeatherResponse(BaseModel):
    location: WeatherLocation
    current: CurrentWeather

class WeatherErrorResponse(BaseModel):
    error: dict = Field(..., example={"code": 1006, "message": "No matching location found."})

class WeatherQueryParams(BaseModel):
    city: str = Field(..., min_length=1, max_length=100, description="City name to fetch weather for")