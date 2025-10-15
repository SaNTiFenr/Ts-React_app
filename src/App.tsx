import { Routes, Route } from 'react-router-dom'
import HomePage from './components/HomePage'
import WeatherPage from './components/WeatherPage'
import StarWarsPage from './components/StarWarsPage'
import './App.css'

function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/weather" element={<WeatherPage />} />
      <Route path="/star-wars" element={<StarWarsPage />} />
    </Routes>
  )
}

export default App