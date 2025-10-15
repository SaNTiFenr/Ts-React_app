import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { useTheme } from '../contexts/ThemeContext'
import './HomePage.css'

type User = {
  id: number
  name: string
  email: string
  role: 'Admin' | 'User' | 'Manager'
}

type Order = {
  id: number
  number: string
  customer: string
  total: number
  status: 'New' | 'Processing' | 'Shipped'
}

const TABS = ['users', 'orders', 'stats'] as const
type TabKey = typeof TABS[number]

const HomePage = () => {
  const { t, i18n } = useTranslation()
  const { theme, toggleTheme } = useTheme()
  const [activeTab, setActiveTab] = useState<TabKey>('users')

  const changeLanguage = (lng: string) => {
    i18n.changeLanguage(lng)
  }

  const users: User[] = useMemo(
    () => [
      { id: 1, name: 'Иван Петров', email: 'ivan@example.com', role: 'Admin' },
      { id: 2, name: 'Анна Смирнова', email: 'anna@example.com', role: 'User' },
      { id: 3, name: 'Дмитрий Волков', email: 'd.volkov@example.com', role: 'Manager' },
      { id: 4, name: 'Светлана Орлова', email: 'sveta@example.com', role: 'User' },
    ],
    []
  )

  const orders: Order[] = useMemo(
    () => [
      { id: 101, number: 'ORD-1001', customer: 'Иван Петров', total: 12990, status: 'New' },
      { id: 102, number: 'ORD-1002', customer: 'Анна Смирнова', total: 5590, status: 'Processing' },
      { id: 103, number: 'ORD-1003', customer: 'Дмитрий Волков', total: 21990, status: 'Shipped' },
      { id: 104, number: 'ORD-1004', customer: 'Светлана Орлова', total: 3490, status: 'New' },
    ],
    []
  )

  return (
    <div className={`home-page ${theme}`}>
      <div className="header">
        {/* <h1>{t('title')}</h1> */}
        <div className="controls">
          <Link to="/weather" className="weather-link">
            🌤️ {t('weather.weatherForecast')}
          </Link>
          <Link to="/star-wars" className="star-wars-link">
            ⭐ {t('starWars.title')}
          </Link>
          <div className="language-switcher">
            <button
              className={`lang-btn ${i18n.language === 'en' ? 'active' : ''}`}
              onClick={() => changeLanguage('en')}
            >
              EN
            </button>
            <button
              className={`lang-btn ${i18n.language === 'ru' ? 'active' : ''}`}
              onClick={() => changeLanguage('ru')}
            >
              RU
            </button>
          </div>
          <div className="theme-switcher">
            <button
              className={`theme-btn ${theme === 'light' ? 'active' : ''}`}
              onClick={() => toggleTheme()}
              title={theme === 'light' ? t('theme.light') : t('theme.dark')}
            >
              {theme === 'light' ? '☀️' : '🌙'}
            </button>
          </div>
        </div>
      </div>

      <div className="tabs">
        {TABS.map((tab) => (
          <button
            key={tab}
            className={`tab ${activeTab === tab ? 'active' : ''}`}
            onClick={() => setActiveTab(tab)}
          >
            {t(`tabs.${tab}`)}
          </button>
        ))}
      </div>

      {activeTab === 'users' && (
        <div className="table-wrapper">
          <table className="table">
            <thead>
              <tr>
                <th>{t('users.columns.id')}</th>
                <th>{t('users.columns.name')}</th>
                <th>{t('users.columns.email')}</th>
                <th>{t('users.columns.role')}</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id}>
                  <td>{u.id}</td>
                  <td>{u.name}</td>
                  <td>{u.email}</td>
                  <td>{t(`users.roles.${u.role}`)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {activeTab === 'orders' && (
        <div className="table-wrapper">
          <table className="table">
            <thead>
              <tr>
                <th>{t('orders.columns.id')}</th>
                <th>{t('orders.columns.number')}</th>
                <th>{t('orders.columns.customer')}</th>
                <th>{t('orders.columns.total')}</th>
                <th>{t('orders.columns.status')}</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.id}>
                  <td>{o.id}</td>
                  <td>{o.number}</td>
                  <td>{o.customer}</td>
                  <td>{o.total.toLocaleString(i18n.language === 'ru' ? 'ru-RU' : 'en-US')}</td>
                  <td>{t(`orders.statuses.${o.status}`)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {activeTab === 'stats' && (
        <div className="stats">
          <div className="stat">
            <div className="stat-value">{users.length}</div>
            <div className="stat-label">{t('stats.users')}</div>
          </div>
          <div className="stat">
            <div className="stat-value">{orders.length}</div>
            <div className="stat-label">{t('stats.orders')}</div>
          </div>
        </div>
      )}
    </div>
  )
}

export default HomePage
