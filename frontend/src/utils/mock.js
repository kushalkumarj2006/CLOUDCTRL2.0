// Mock weather data - will be replaced with actual API calls later
const mockWeatherData = {
  bangalore: {
    location: {
      name: "Bangalore",
      region: "Karnataka",
      country: "India",
      lat: 12.97,
      lon: 77.59,
      localtime: "2025-01-27 15:30"
    },
    current: {
      temp_c: 24.5,
      temp_f: 76.1,
      condition: {
        text: "Partly cloudy"
      },
      wind_mph: 8.1,
      wind_kph: 13.0,
      wind_degree: 240,
      wind_dir: "WSW",
      pressure_mb: 1013.0,
      pressure_in: 29.91,
      precip_mm: 0.0,
      precip_in: 0.0,
      humidity: 65,
      cloud: 50,
      feelslike_c: 26.2,
      feelslike_f: 79.2,
      vis_km: 10.0,
      vis_miles: 6.0,
      uv: 6.0,
      gust_mph: 12.5,
      gust_kph: 20.1,
      last_updated: "2025-01-27 15:15"
    }
  },
  mumbai: {
    location: {
      name: "Mumbai",
      region: "Maharashtra",
      country: "India",
      lat: 19.07,
      lon: 72.88,
      localtime: "2025-01-27 15:30"
    },
    current: {
      temp_c: 28.3,
      temp_f: 82.9,
      condition: {
        text: "Sunny"
      },
      wind_mph: 6.7,
      wind_kph: 10.8,
      wind_degree: 180,
      wind_dir: "S",
      pressure_mb: 1015.0,
      pressure_in: 29.97,
      precip_mm: 0.0,
      precip_in: 0.0,
      humidity: 72,
      cloud: 20,
      feelslike_c: 31.1,
      feelslike_f: 88.0,
      vis_km: 15.0,
      vis_miles: 9.0,
      uv: 8.0,
      gust_mph: 10.2,
      gust_kph: 16.4,
      last_updated: "2025-01-27 15:15"
    }
  },
  delhi: {
    location: {
      name: "Delhi",
      region: "Delhi",
      country: "India",
      lat: 28.67,
      lon: 77.22,
      localtime: "2025-01-27 15:30"
    },
    current: {
      temp_c: 18.7,
      temp_f: 65.7,
      condition: {
        text: "Overcast"
      },
      wind_mph: 4.3,
      wind_kph: 6.9,
      wind_degree: 90,
      wind_dir: "E",
      pressure_mb: 1018.0,
      pressure_in: 30.06,
      precip_mm: 0.0,
      precip_in: 0.0,
      humidity: 58,
      cloud: 85,
      feelslike_c: 18.7,
      feelslike_f: 65.7,
      vis_km: 8.0,
      vis_miles: 5.0,
      uv: 3.0,
      gust_mph: 7.6,
      gust_kph: 12.2,
      last_updated: "2025-01-27 15:15"
    }
  },
  london: {
    location: {
      name: "London",
      region: "England",
      country: "United Kingdom",
      lat: 51.52,
      lon: -0.11,
      localtime: "2025-01-27 10:00"
    },
    current: {
      temp_c: 7.2,
      temp_f: 45.0,
      condition: {
        text: "Rain"
      },
      wind_mph: 12.8,
      wind_kph: 20.6,
      wind_degree: 225,
      wind_dir: "SW",
      pressure_mb: 1008.0,
      pressure_in: 29.77,
      precip_mm: 2.5,
      precip_in: 0.10,
      humidity: 89,
      cloud: 95,
      feelslike_c: 4.1,
      feelslike_f: 39.4,
      vis_km: 6.0,
      vis_miles: 4.0,
      uv: 1.0,
      gust_mph: 18.4,
      gust_kph: 29.6,
      last_updated: "2025-01-27 10:00"
    }
  },
  newyork: {
    location: {
      name: "New York",
      region: "New York",
      country: "United States",
      lat: 40.71,
      lon: -74.01,
      localtime: "2025-01-27 05:00"
    },
    current: {
      temp_c: 3.4,
      temp_f: 38.1,
      condition: {
        text: "Snow"
      },
      wind_mph: 15.2,
      wind_kph: 24.5,
      wind_degree: 315,
      wind_dir: "NW",
      pressure_mb: 1022.0,
      pressure_in: 30.18,
      precip_mm: 1.2,
      precip_in: 0.05,
      humidity: 75,
      cloud: 100,
      feelslike_c: -2.1,
      feelslike_f: 28.2,
      vis_km: 3.0,
      vis_miles: 2.0,
      uv: 1.0,
      gust_mph: 22.1,
      gust_kph: 35.6,
      last_updated: "2025-01-27 05:00"
    }
  }
};

export const getWeatherMockData = async (city) => {
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 1000));
  
  const cityKey = city.toLowerCase().replace(/\s+/g, '');
  
  // Return specific city data if available, otherwise return default data with city name
  if (mockWeatherData[cityKey]) {
    return mockWeatherData[cityKey];
  }
  
  // Return default data with the searched city name
  return {
    location: {
      name: city,
      region: "Unknown Region",
      country: "Unknown Country",
      lat: 0.0,
      lon: 0.0,
      localtime: new Date().toLocaleString()
    },
    current: {
      temp_c: 22.0,
      temp_f: 71.6,
      condition: {
        text: "Clear"
      },
      wind_mph: 5.0,
      wind_kph: 8.0,
      wind_degree: 180,
      wind_dir: "S",
      pressure_mb: 1013.0,
      pressure_in: 29.91,
      precip_mm: 0.0,
      precip_in: 0.0,
      humidity: 60,
      cloud: 25,
      feelslike_c: 24.0,
      feelslike_f: 75.2,
      vis_km: 10.0,
      vis_miles: 6.0,
      uv: 5.0,
      gust_mph: 8.0,
      gust_kph: 12.9,
      last_updated: new Date().toLocaleString()
    }
  };
};