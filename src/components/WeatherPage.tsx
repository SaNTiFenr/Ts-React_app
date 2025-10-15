import { useState, useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { useTheme } from '../contexts/ThemeContext'
import './WeatherPage.css'

interface WeatherData {
  dt: number
  main: {
    temp: number
    feels_like: number
    humidity: number
    pressure: number
  }
  weather: Array<{
    main: string
    description: string
    icon: string
  }>
  wind: {
    speed: number
    deg: number
  }
  dt_txt: string
}

interface WeatherResponse {
  list: WeatherData[]
  city: {
    name: string
    country: string
  }
}

const WeatherPage = () => {
  const { t } = useTranslation()
  const { theme } = useTheme()
  const [weatherData, setWeatherData] = useState<WeatherResponse | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [, setCity] = useState('Moscow')
  const [coords, setCoords] = useState({ lat: 55.7558, lon: 37.6173 })

  // API ключ OpenWeatherMap из переменных окружения
  const API_KEY = import.meta.env.VITE_OPENWEATHER_API_KEY || 'demo_key'

  const fetchWeatherData = async (lat: number, lon: number) => {
    setLoading(true)
    setError(null)
    
    // Проверяем, настроен ли API ключ
    if (API_KEY === 'demo_key' || !API_KEY) {
      setError('API ключ OpenWeatherMap не настроен. Пожалуйста, добавьте VITE_OPENWEATHER_API_KEY в файл .env')
      setLoading(false)
      return
    }
    
    try {
      // Используем бесплатный API для демонстрации (5-day forecast)
      const response = await fetch(
        `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric&lang=${t('weather.lang')}`
      )
      
      if (!response.ok) {
        if (response.status === 401) {
          throw new Error('Неверный API ключ OpenWeatherMap')
        }
        throw new Error('Не удалось получить данные о погоде')
      }
      
      const data: WeatherResponse = await response.json()
      setWeatherData(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Произошла ошибка')
    } finally {
      setLoading(false)
    }
  }

  const getCityCoordinates = async (cityName: string) => {
    if (API_KEY === 'demo_key' || !API_KEY) {
      setError('API ключ OpenWeatherMap не настроен. Пожалуйста, добавьте VITE_OPENWEATHER_API_KEY в файл .env')
      return
    }
    
    try {
      const response = await fetch(
        `https://api.openweathermap.org/geo/1.0/direct?q=${cityName}&limit=1&appid=${API_KEY}`
      )
      
      if (!response.ok) {
        throw new Error('Город не найден')
      }
      
      const data = await response.json()
      if (data.length > 0) {
        const { lat, lon, name, country } = data[0]
        setCoords({ lat, lon })
        setCity(`${name}, ${country}`)
        fetchWeatherData(lat, lon)
      } else {
        setError('Город не найден')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ошибка поиска города')
    }
  }

  const handleCitySearch = (e: React.FormEvent) => {
    e.preventDefault()
    const formData = new FormData(e.currentTarget as HTMLFormElement)
    const cityName = formData.get('city') as string
    if (cityName.trim()) {
      getCityCoordinates(cityName.trim())
    }
  }

  const getCurrentLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords
          setCoords({ lat: latitude, lon: longitude })
          fetchWeatherData(latitude, longitude)
        },
        () => {
          setError('Не удалось получить ваше местоположение')
        }
      )
    } else {
      setError('Геолокация не поддерживается вашим браузером')
    }
  }

  useEffect(() => {
    // Загружаем данные для Москвы по умолчанию
    fetchWeatherData(coords.lat, coords.lon)
  }, [])

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleDateString(t('weather.dateLocale'), {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      hour: '2-digit'
    })
  }

  const getWeatherIcon = (iconCode: string) => {
    return `https://openweathermap.org/img/wn/${iconCode}@2x.png`
  }

  return (
    <div className={`weather-page ${theme}`}>
      <div className="weather-header">
        <Link to="/" className="back-button">
          ← {t('weather.backToMain')}
        </Link>
        <h1>{t('weather.title')}</h1>
      </div>

      <div className="weather-controls">
        <form onSubmit={handleCitySearch} className="city-search">
          <input
            type="text"
            name="city"
            placeholder={t('weather.searchPlaceholder')}
            className="city-input"
          />
          <button type="submit" className="search-button">
            {t('weather.search')}
          </button>
        </form>
        
        <button onClick={getCurrentLocation} className="location-button">
          📍 {t('weather.currentLocation')}
        </button>
      </div>

      {loading && (
        <div className="loading">
          <div className="spinner"></div>
          <p>{t('weather.loading')}</p>
        </div>
      )}

      {error && (
        <div className="error">
          <p>{error}</p>
          <button onClick={() => setError(null)} className="close-error">
            ✕
          </button>
        </div>
      )}

      {weatherData && !loading && !error && (
        <div className="weather-content">
          <div className="current-location">
            <h2>{weatherData.city.name}, {weatherData.city.country}</h2>
          </div>

          <div className="weather-grid">
            {weatherData.list.slice(0, 8).map((item) => (
              <div key={item.dt} className="weather-card">
                <div className="weather-time">
                  {formatDate(item.dt_txt)}
                </div>
                
                <div className="weather-main">
                  <img
                    src={getWeatherIcon(item.weather[0].icon)}
                    alt={item.weather[0].description}
                    className="weather-icon"
                  />
                  <div className="temperature">
                    {Math.round(item.main.temp)}°C
                  </div>
                </div>

                <div className="weather-details">
                  <div className="weather-description">
                    {item.weather[0].description}
                  </div>
                  
                  <div className="weather-info">
                    <div className="info-item">
                      <span className="info-label">{t('weather.feelsLike')}</span>
                      <span className="info-value">{Math.round(item.main.feels_like)}°C</span>
                    </div>
                    
                    <div className="info-item">
                      <span className="info-label">{t('weather.humidity')}</span>
                      <span className="info-value">{item.main.humidity}%</span>
                    </div>
                    
                    <div className="info-item">
                      <span className="info-label">{t('weather.pressure')}</span>
                      <span className="info-value">{item.main.pressure} hPa</span>
                    </div>
                    
                    <div className="info-item">
                      <span className="info-label">{t('weather.wind')}</span>
                      <span className="info-value">{item.wind.speed} m/s</span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {!weatherData && !loading && !error && (
        <div className="no-data">
          <p>{t('weather.noData')}</p>
        </div>
      )}
    </div>
  )
}

export default WeatherPage
