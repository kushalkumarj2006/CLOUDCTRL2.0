import React from 'react';
import './App.css';
import WeatherApp from './components/WeatherApp';
import { Toaster } from './components/ui/toaster';

function App() {
  return (
    <div className="App">
      <WeatherApp />
      <Toaster />
    </div>
  );
}

export default App;