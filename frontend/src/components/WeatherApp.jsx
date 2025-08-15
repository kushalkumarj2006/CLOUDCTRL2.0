import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Badge } from './ui/badge';
import { Progress } from './ui/progress';
import { Separator } from './ui/separator';
import { Switch } from './ui/switch';
import { Label } from './ui/label';
import { useToast } from '../hooks/use-toast';
import { 
  Search, 
  MapPin, 
  Thermometer, 
  Wind, 
  Droplets, 
  Eye, 
  Gauge, 
  Sun, 
  Cloud, 
  CloudRain, 
  CloudSnow, 
  Zap, 
  Moon,
  Sunrise,
  Sunset,
  Navigation,
  Clock,
  Calendar
} from 'lucide-react';
import axios from 'axios';

const WeatherApp = () => {
  const [searchCity, setSearchCity] = useState('');
  const [weatherData, setWeatherData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    // Load default city weather on app start
    fetchWeatherData('Bangalore');
  }, []);

  useEffect(() => {
    // Apply dark mode class to document
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  const fetchWeatherData = async (city) => {
    setLoading(true);
    try {
      // Using actual backend API
      const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
      const response = await axios.get(`${BACKEND_URL}/api/weather/current?city=${encodeURIComponent(city)}`);
      
      setWeatherData(response.data);
      toast({
        title: "Weather Updated",
        description: `Weather data loaded for ${city}`,
      });
    } catch (error) {
      console.error('Weather API Error:', error);
      
      let errorMessage = "Failed to fetch weather data";
      
      if (error.response) {
        // Server responded with error status
        switch (error.response.status) {
          case 404:
            errorMessage = `City "${city}" not found. Please check the spelling and try again.`;
            break;
          case 401:
            errorMessage = "Weather service authentication failed. Please try again later.";
            break;
          case 429:
            errorMessage = "Too many requests. Please wait a moment and try again.";
            break;
          case 500:
            errorMessage = "Weather service is temporarily unavailable. Please try again later.";
            break;
          default:
            errorMessage = error.response.data?.detail || "Failed to fetch weather data";
        }
      } else if (error.request) {
        // Network error
        errorMessage = "Network error. Please check your connection and try again.";
      }
      
      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchCity.trim()) {
      fetchWeatherData(searchCity.trim());
      setSearchCity('');
    }
  };

  const getWeatherIcon = (condition) => {
    const iconProps = { size: 64, className: "text-blue-500 dark:text-blue-400" };
    
    switch (condition.toLowerCase()) {
      case 'sunny':
      case 'clear':
        return <Sun {...iconProps} className="text-yellow-500 dark:text-yellow-400" />;
      case 'partly cloudy':
      case 'cloudy':
      case 'overcast':
        return <Cloud {...iconProps} className="text-gray-500 dark:text-gray-400" />;
      case 'rain':
      case 'drizzle':
      case 'shower':
        return <CloudRain {...iconProps} className="text-blue-600 dark:text-blue-400" />;
      case 'snow':
      case 'sleet':
        return <CloudSnow {...iconProps} className="text-blue-200 dark:text-blue-100" />;
      case 'thunderstorm':
        return <Zap {...iconProps} className="text-yellow-600 dark:text-yellow-400" />;
      default:
        return <Sun {...iconProps} />;
    }
  };

  const getUVIndexColor = (uv) => {
    if (uv <= 2) return 'bg-green-500';
    if (uv <= 5) return 'bg-yellow-500';
    if (uv <= 7) return 'bg-orange-500';
    if (uv <= 10) return 'bg-red-500';
    return 'bg-purple-500';
  };

  const getUVIndexDescription = (uv) => {
    if (uv <= 2) return 'Low';
    if (uv <= 5) return 'Moderate';
    if (uv <= 7) return 'High';
    if (uv <= 10) return 'Very High';
    return 'Extreme';
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-blue-50 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900 flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="animate-spin rounded-full h-16 w-16 border-4 border-blue-500 border-t-transparent mx-auto"></div>
          <p className="text-lg text-gray-600 dark:text-gray-300">Loading weather data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-blue-50 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900 transition-all duration-500">
      <div className="container mx-auto px-4 py-8 max-w-6xl">
        {/* Header */}
        <div className="text-center mb-8 space-y-6">
          <div className="flex items-center justify-between">
            <h1 className="text-4xl md:text-6xl font-bold bg-gradient-to-r from-blue-600 via-purple-600 to-blue-800 bg-clip-text text-transparent">
              CloudCtrl Weather
            </h1>
            <div className="flex items-center space-x-2">
              <Label htmlFor="theme-toggle" className="text-sm font-medium">
                Dark Mode
              </Label>
              <Switch
                id="theme-toggle"
                checked={darkMode}
                onCheckedChange={setDarkMode}
              />
            </div>
          </div>

          {/* Search Form */}
          <form onSubmit={handleSearch} className="max-w-md mx-auto">
            <div className="relative group">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
              <Input
                type="text"
                placeholder="Search for a city..."
                value={searchCity}
                onChange={(e) => setSearchCity(e.target.value)}
                className="pl-10 pr-20 py-3 text-lg bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm border-2 border-transparent focus:border-blue-500 transition-all duration-300 group-hover:bg-white/90 dark:group-hover:bg-slate-800/90"
              />
              <Button 
                type="submit" 
                className="absolute right-2 top-1/2 transform -translate-y-1/2 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 transition-all duration-300 hover:scale-105"
              >
                Search
              </Button>
            </div>
          </form>
        </div>

        {weatherData && (
          <div className="space-y-6 animate-in slide-in-from-bottom-4 duration-500">
            {/* Location Info */}
            <Card className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm border-0 shadow-lg hover:shadow-xl transition-all duration-300">
              <CardContent className="p-6">
                <div className="flex items-center justify-center space-x-4 text-center">
                  <MapPin className="h-5 w-5 text-blue-500" />
                  <div>
                    <h2 className="text-2xl font-bold text-gray-800 dark:text-white">{weatherData.location.name}</h2>
                    <p className="text-gray-600 dark:text-gray-300">{weatherData.location.region}, {weatherData.location.country}</p>
                    <p className="text-sm text-gray-500 dark:text-gray-400 flex items-center justify-center space-x-2 mt-1">
                      <Clock className="h-4 w-4" />
                      <span>{weatherData.location.localtime}</span>
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Main Weather Display */}
            <Card className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm border-0 shadow-lg hover:shadow-xl transition-all duration-300">
              <CardContent className="p-8">
                <div className="flex flex-col md:flex-row items-center justify-center space-y-6 md:space-y-0 md:space-x-12">
                  <div className="text-center transform hover:scale-105 transition-transform duration-300">
                    {getWeatherIcon(weatherData.current.condition.text)}
                    <p className="mt-2 text-lg font-medium text-gray-700 dark:text-gray-300">
                      {weatherData.current.condition.text}
                    </p>
                  </div>
                  
                  <div className="text-center">
                    <div className="text-6xl md:text-8xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                      {Math.round(weatherData.current.temp_c)}°
                    </div>
                    <div className="flex items-center justify-center space-x-4 mt-2">
                      <Badge variant="secondary" className="text-sm">
                        {Math.round(weatherData.current.temp_f)}°F
                      </Badge>
                      <Badge variant="outline" className="text-sm">
                        Feels like {Math.round(weatherData.current.feelslike_c)}°C
                      </Badge>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Weather Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {/* Wind Information */}
              <Card className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm border-0 shadow-lg hover:shadow-xl transition-all duration-300 group">
                <CardHeader className="pb-3">
                  <CardTitle className="flex items-center space-x-2 text-blue-600 dark:text-blue-400">
                    <Wind className="h-5 w-5" />
                    <span>Wind</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-gray-600 dark:text-gray-400">Speed</span>
                    <span className="font-semibold">{weatherData.current.wind_kph} km/h</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600 dark:text-gray-400">Direction</span>
                    <div className="flex items-center space-x-1">
                      <Navigation className="h-4 w-4 transform" style={{transform: `rotate(${weatherData.current.wind_degree}deg)`}} />
                      <span className="font-semibold">{weatherData.current.wind_dir}</span>
                    </div>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600 dark:text-gray-400">Gust</span>
                    <span className="font-semibold">{weatherData.current.gust_kph} km/h</span>
                  </div>
                </CardContent>
              </Card>

              {/* Humidity */}
              <Card className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm border-0 shadow-lg hover:shadow-xl transition-all duration-300">
                <CardHeader className="pb-3">
                  <CardTitle className="flex items-center space-x-2 text-blue-600 dark:text-blue-400">
                    <Droplets className="h-5 w-5" />
                    <span>Humidity</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-2xl font-bold">{weatherData.current.humidity}%</span>
                  </div>
                  <Progress value={weatherData.current.humidity} className="h-3" />
                  <div className="text-sm text-gray-600 dark:text-gray-400">
                    Precipitation: {weatherData.current.precip_mm} mm
                  </div>
                </CardContent>
              </Card>

              {/* Visibility */}
              <Card className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm border-0 shadow-lg hover:shadow-xl transition-all duration-300">
                <CardHeader className="pb-3">
                  <CardTitle className="flex items-center space-x-2 text-blue-600 dark:text-blue-400">
                    <Eye className="h-5 w-5" />
                    <span>Visibility</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="text-2xl font-bold">{weatherData.current.vis_km} km</div>
                  <div className="text-sm text-gray-600 dark:text-gray-400">
                    {weatherData.current.vis_miles} miles
                  </div>
                </CardContent>
              </Card>

              {/* Pressure */}
              <Card className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm border-0 shadow-lg hover:shadow-xl transition-all duration-300">
                <CardHeader className="pb-3">
                  <CardTitle className="flex items-center space-x-2 text-blue-600 dark:text-blue-400">
                    <Gauge className="h-5 w-5" />
                    <span>Pressure</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="text-2xl font-bold">{weatherData.current.pressure_mb} mb</div>
                  <div className="text-sm text-gray-600 dark:text-gray-400">
                    {weatherData.current.pressure_in} in
                  </div>
                </CardContent>
              </Card>

              {/* UV Index */}
              <Card className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm border-0 shadow-lg hover:shadow-xl transition-all duration-300">
                <CardHeader className="pb-3">
                  <CardTitle className="flex items-center space-x-2 text-blue-600 dark:text-blue-400">
                    <Sun className="h-5 w-5" />
                    <span>UV Index</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-2xl font-bold">{weatherData.current.uv}</span>
                    <Badge className={`${getUVIndexColor(weatherData.current.uv)} text-white`}>
                      {getUVIndexDescription(weatherData.current.uv)}
                    </Badge>
                  </div>
                  <Progress value={weatherData.current.uv * 10} className="h-3" />
                </CardContent>
              </Card>

              {/* Cloud Cover */}
              <Card className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm border-0 shadow-lg hover:shadow-xl transition-all duration-300">
                <CardHeader className="pb-3">
                  <CardTitle className="flex items-center space-x-2 text-blue-600 dark:text-blue-400">
                    <Cloud className="h-5 w-5" />
                    <span>Cloud Cover</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="text-2xl font-bold">{weatherData.current.cloud}%</div>
                  <Progress value={weatherData.current.cloud} className="h-3" />
                </CardContent>
              </Card>
            </div>

            {/* Last Updated */}
            <Card className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm border-0 shadow-lg">
              <CardContent className="p-4">
                <div className="flex items-center justify-center space-x-2 text-sm text-gray-600 dark:text-gray-400">
                  <Calendar className="h-4 w-4" />
                  <span>Last updated: {weatherData.current.last_updated}</span>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
};

export default WeatherApp;