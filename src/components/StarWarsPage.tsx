import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { useTheme } from '../contexts/ThemeContext'
import './StarWarsPage.css'

interface Character {
  name: string
  height: string
  mass: string
  hair_color: string
  skin_color: string
  eye_color: string
  birth_year: string
  gender: string
  homeworld: string
  films: string[]
  species: string[]
  vehicles: string[]
  starships: string[]
  created: string
  edited: string
  url: string
}

interface StarWarsResponse {
  count: number
  next: string | null
  previous: string | null
  results: Character[]
}

const StarWarsPage = () => {
  const { t } = useTranslation()
  const { theme } = useTheme()
  const [currentPage, setCurrentPage] = useState(1)

  const fetchCharacters = async (page: number): Promise<StarWarsResponse> => {
    const response = await fetch(`https://swapi.dev/api/people/?page=${page}`)
    if (!response.ok) {
      throw new Error('Failed to fetch characters')
    }
    return response.json()
  }

  const {
    data,
    isLoading,
    isError,
    error,
    isFetching,
  } = useQuery({
    queryKey: ['characters', currentPage],
    queryFn: () => fetchCharacters(currentPage),
    placeholderData: (previousData) => previousData,
    staleTime: 1000 * 60 * 5, // 5 минут
  })

  const totalPages = data ? Math.ceil(data.count / 10) : 0

  const handlePageChange = (page: number) => {
    setCurrentPage(page)
  }

  const renderPagination = () => {
    if (!data) return null

    const pages = []
    const maxVisiblePages = 5
    
    let startPage = Math.max(1, currentPage - Math.floor(maxVisiblePages / 2))
    let endPage = Math.min(totalPages, startPage + maxVisiblePages - 1)
    
    if (endPage - startPage + 1 < maxVisiblePages) {
      startPage = Math.max(1, endPage - maxVisiblePages + 1)
    }

    for (let i = startPage; i <= endPage; i++) {
      pages.push(
        <button
          key={i}
          className={`pagination-btn ${currentPage === i ? 'active' : ''}`}
          onClick={() => handlePageChange(i)}
          disabled={isFetching}
        >
          {i}
        </button>
      )
    }

    return (
      <div className="pagination">
        <button
          className="pagination-btn"
          onClick={() => handlePageChange(currentPage - 1)}
          disabled={!data.previous || isFetching}
        >
          ← {t('starWars.previous')}
        </button>
        
        {startPage > 1 && (
          <>
            <button
              className="pagination-btn"
              onClick={() => handlePageChange(1)}
              disabled={isFetching}
            >
              1
            </button>
            {startPage > 2 && <span className="pagination-ellipsis">...</span>}
          </>
        )}
        
        {pages}
        
        {endPage < totalPages && (
          <>
            {endPage < totalPages - 1 && <span className="pagination-ellipsis">...</span>}
            <button
              className="pagination-btn"
              onClick={() => handlePageChange(totalPages)}
              disabled={isFetching}
            >
              {totalPages}
            </button>
          </>
        )}
        
        <button
          className="pagination-btn"
          onClick={() => handlePageChange(currentPage + 1)}
          disabled={!data.next || isFetching}
        >
          {t('starWars.next')} →
        </button>
      </div>
    )
  }

  if (isLoading && !data) {
    return (
      <div className={`star-wars-page ${theme}`}>
        <div className="loading-container">
          <div className="spinner"></div>
          <p>{t('starWars.loading')}</p>
        </div>
      </div>
    )
  }

  if (isError) {
    return (
      <div className={`star-wars-page ${theme}`}>
        <div className="error-container">
          <h2>⚠️ {t('starWars.error')}</h2>
          <p>{error instanceof Error ? error.message : 'Unknown error'}</p>
        </div>
      </div>
    )
  }

  return (
    <div className={`star-wars-page ${theme}`}>
      <div className="star-wars-header">
        <Link to="/" className="back-button">
          ← {t('starWars.backToMain')}
        </Link>
        <div className="header-content">
          <h1>🌟 {t('starWars.title')}</h1>
          <p className="subtitle">{t('starWars.subtitle')}</p>
          {data && (
            <div className="info-bar">
              <span>{t('starWars.totalCharacters')}: {data.count}</span>
              <span>{t('starWars.currentPage')}: {currentPage} / {totalPages}</span>
              {isFetching && <span className="loading-indicator">🔄</span>}
            </div>
          )}
        </div>
      </div>

      <div className="characters-grid">
        {data?.results.map((character) => (
          <div key={character.name} className="character-card">
            <div className="character-header">
              <h3 className="character-name">{character.name}</h3>
              <div className={`character-gender ${character.gender.toLowerCase()}`}>
                {character.gender === 'male' ? '♂️' : character.gender === 'female' ? '♀️' : '⚧️'}
              </div>
            </div>
            
            <div className="character-details">
              <div className="detail-item">
                <span className="detail-label">{t('starWars.height')}</span>
                <span className="detail-value">{character.height === 'unknown' ? '?' : `${character.height} cm`}</span>
              </div>
              
              <div className="detail-item">
                <span className="detail-label">{t('starWars.mass')}</span>
                <span className="detail-value">{character.mass === 'unknown' ? '?' : `${character.mass} kg`}</span>
              </div>
              
              <div className="detail-item">
                <span className="detail-label">{t('starWars.birthYear')}</span>
                <span className="detail-value">{character.birth_year}</span>
              </div>
              
              <div className="detail-item">
                <span className="detail-label">{t('starWars.hairColor')}</span>
                <span className="detail-value">{character.hair_color}</span>
              </div>
              
              <div className="detail-item">
                <span className="detail-label">{t('starWars.eyeColor')}</span>
                <span className="detail-value">{character.eye_color}</span>
              </div>
              
              <div className="detail-item">
                <span className="detail-label">{t('starWars.films')}</span>
                <span className="detail-value">{character.films.length}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {data && renderPagination()}
    </div>
  )
}

export default StarWarsPage