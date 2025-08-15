// WeatherAPI.com integration
// Replace YOUR_API_KEY_HERE with your actual API key from WeatherAPI.com
const WEATHER_API_KEY = "YOUR_API_KEY_HERE";
const BASE_URL = "https://api.weatherapi.com/v1";

export const fetchCurrentWeather = async (city) => {
  try {
    const response = await fetch(
      `${BASE_URL}/current.json?key=${WEATHER_API_KEY}&q=${city}&aqi=no`
    );
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const data = await response.json();
    
    if (data.error) {
      throw new Error(data.error.message);
    }
    
    return data;
  } catch (error) {
    console.error('Weather API Error:', error);
    throw error;
  }
};

export const fetchWeatherForecast = async (city, days = 1) => {
  try {
    const response = await fetch(
      `${BASE_URL}/forecast.json?key=${WEATHER_API_KEY}&q=${city}&days=${days}&aqi=no&alerts=no`
    );
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const data = await response.json();
    
    if (data.error) {
      throw new Error(data.error.message);
    }
    
    return data;
  } catch (error) {
    console.error('Weather Forecast API Error:', error);
    throw error;
  }
};

// Function to get user's current location weather
export const fetchLocationWeather = async () => {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error('Geolocation is not supported by this browser.'));
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const { latitude, longitude } = position.coords;
          const data = await fetchCurrentWeather(`${latitude},${longitude}`);
          resolve(data);
        } catch (error) {
          reject(error);
        }
      },
      (error) => {
        reject(error);
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 600000 // 10 minutes
      }
    );
  });
};