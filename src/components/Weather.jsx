import React, { useEffect, useRef, useState } from 'react';
import './Weather.css';

const Weather = () => {
  const inputRef = useRef();
  const [weatherData, setWeatherData] = useState(false);
  const [favorites, setFavorites] = useState(() => {
    const saved = localStorage.getItem('weatherFavorites');
    return saved ? JSON.parse(saved) : ['Seattle', 'Paris', 'Tokyo'];
  });
  const [currentTime, setCurrentTime] = useState(new Date());
  const [backgroundTheme, setBackgroundTheme] = useState('day');
  const [loading, setLoading] = useState(false);

  // Mise à jour de l'heure
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Sauvegarde des favoris
  useEffect(() => {
    localStorage.setItem('weatherFavorites', JSON.stringify(favorites));
  }, [favorites]);

  const getWeatherEmoji = (iconCode) => {
    const emojiMap = {
      '01d': '☀️', '01n': '🌙',
      '02d': '⛅', '02n': '☁️',
      '03d': '☁️', '03n': '☁️',
      '04d': '☁️', '04n': '☁️',
      '09d': '🌧️', '09n': '🌧️',
      '10d': '🌦️', '10n': '🌧️',
      '11d': '⛈️', '11n': '⛈️',
      '13d': '❄️', '13n': '❄️',
      '50d': '🌫️', '50n': '🌫️'
    };
    return emojiMap[iconCode] || '🌤️';
  };

  const search = async (city) => {
    if (city === "") {
      alert("Veuillez entrer le nom d'une ville");
      return;
    }
    
    setLoading(true);
    try {
      const url = `https://api.openweathermap.org/data/2.5/weather?q=${city}&units=metric&appid=${import.meta.env.VITE_APP_ID}`;
      const response = await fetch(url);
      const data = await response.json();
      
      if (!response.ok) {
        alert(data.message);
        setLoading(false);
        return;
      }

      setWeatherData({
        humidity: data.main.humidity,
        windSpeed: data.wind.speed,
        temperature: Math.floor(data.main.temp),
        location: data.name,
        country: data.sys.country,
        description: data.weather[0].description,
        icon: data.weather[0].icon
      });
    } catch (error) {
      setWeatherData(false);
      console.error("Erreur lors de la récupération des données météo:", error);
      alert("Erreur lors de la récupération des données météo");
    }
    setLoading(false);
  };

  const removeFromFavorites = (city) => {
    setFavorites(favorites.filter(fav => fav !== city));
  };

  useEffect(() => {
    search("Fes");
  }, []);

  return (
    <div className={`weather-container ${backgroundTheme}`}>
      <div className="weather-card">
        {/* Sélecteur de thème Day/Night */}
        <div className="theme-selector">
          <button
            onClick={() => setBackgroundTheme('day')}
            className={`theme-button ${backgroundTheme === 'day' ? 'active' : ''}`}
          >
            ☀️ Day
          </button>
          <button
            onClick={() => setBackgroundTheme('night')}
            className={`theme-button ${backgroundTheme === 'night' ? 'active' : ''}`}
          >
            🌙 Night
          </button>
        </div>

        {/* Heure et date */}
        <div className="time-container">
          <div className="date">
            {currentTime.toLocaleDateString('en-US', { 
    weekday: 'long', 
    day: 'numeric',
    month: 'long', 
    year: 'numeric'
  })}
          </div>
          <div className="time">
            {currentTime.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
          </div>
        </div>

        {/* Barre de recherche */}
        <div className="search-container">
          <input
            ref={inputRef}
            type="text"
            placeholder="Search.."
            className="search-input"
            onKeyDown={(e) => e.key === 'Enter' && search(inputRef.current.value)}
          />
          <button
            onClick={() => search(inputRef.current.value)}
            className="search-button"
            disabled={loading}
          >
            🔍
          </button>
        </div>

       

        {loading ? (
          <div className="loading">
            <div className="loading-icon">🌀</div>
            <p className="loading-text">Chargement...</p>
          </div>
        ) : weatherData ? (
          <>
            {/* Informations principales */}
            <div className="weather-main">
              <div className="weather-icon">
                {getWeatherEmoji(weatherData.icon)}
              </div>
              
              <h1 className="temperature">
                {weatherData.temperature}°
              </h1>
              
              <div className="location">
                {weatherData.location}
              </div>
              
              <p className="description">
                {weatherData.description}
              </p>
            </div>

            {/* Vitesse du vent et humidité uniquement */}
            <div className="data-grid">
              <div className="data-item">
                <div className="data-icon">💨</div>
                <p className="data-value">{weatherData.windSpeed} km/h</p>
                <p className="data-label">Wind Speed</p>
              </div>
              
              <div className="data-item">
                <div className="data-icon">💧</div>
                <p className="data-value">{weatherData.humidity}%</p>
                <p className="data-label">Humidity</p>
              </div>
            </div>
          </>
        ) : (
          <div className="loading">
            <div className="no-data-icon">🌤️</div>
            <p className="loading-text">Recherchez une ville pour voir la météo</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Weather;