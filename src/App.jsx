import React, { useState, useEffect } from 'react'
import './App.css'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000'
const REFRESH_INTERVAL = 10000 // 10 seconds

function App() {
  const [reviews, setReviews] = useState([])
  const [analytics, setAnalytics] = useState(null)
  const [ratingDistribution, setRatingDistribution] = useState({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [filterRating, setFilterRating] = useState(0) // 0 = all

  const fetchReviews = async () => {
    try {
      const res = await fetch(`${API_URL}/api/admin/reviews`)
      if (!res.ok) {
        throw new Error('Failed to fetch reviews')
      }
      const data = await res.json()
      setReviews(data.reviews || [])
      setAnalytics(data.analytics || {})
      setRatingDistribution(data.rating_distribution || {})
      setError(null)
    } catch (err) {
      setError(err.message || 'Failed to load reviews')
      console.error('Error fetching reviews:', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchReviews()
    const interval = setInterval(fetchReviews, REFRESH_INTERVAL)
    return () => clearInterval(interval)
  }, [])

  const filteredReviews = filterRating === 0
    ? reviews
    : reviews.filter(r => r.rating === filterRating)

  const getRatingColor = (rating) => {
    if (rating >= 4) return '#4caf50'
    if (rating === 3) return '#ff9800'
    return '#f44336'
  }

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A'
    const date = new Date(dateString)
    return date.toLocaleString()
  }

  if (loading && reviews.length === 0) {
    return (
      <div className="app">
        <div className="loading">Loading reviews...</div>
      </div>
    )
  }

  return (
    <div className="app">
      <header className="dashboard-header">
        <h1>ADMIN DASHBOARD</h1>
        <p>REVIEW MANAGEMENT & ANALYTICS</p>
        <button onClick={fetchReviews} className="refresh-button">
          ♻️ REFRESH
        </button>
      </header>

      {error && (
        <div className="error-banner">
          {error}
        </div>
      )}

      {analytics && (
        <div className="analytics-section">
          <div className="stat-card">
            <div className="stat-value">{analytics.total_reviews || 0}</div>
            <div className="stat-label">TOTAL REVIEWS</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">{analytics.average_rating || 0}</div>
            <div className="stat-label">AVERAGE RATING</div>
          </div>
          <div className="stat-card positive">
            <div className="stat-value">{analytics.high_ratings_count || 0}</div>
            <div className="stat-label">HIGH RATINGS (4-5)</div>
            <div className="stat-percentage">{analytics.high_ratings_percentage || 0}%</div>
          </div>
          <div className="stat-card negative">
            <div className="stat-value">{analytics.low_ratings_count || 0}</div>
            <div className="stat-label">LOW RATINGS (1-2)</div>
            <div className="stat-percentage">{analytics.low_ratings_percentage || 0}%</div>
          </div>
        </div>
      )}

      <div className="rating-distribution">
        <h2>RATING DISTRIBUTION</h2>
        <div className="distribution-bars">
          {[5, 4, 3, 2, 1].map(rating => (
            <div key={rating} className="distribution-item">
              <span className="rating-label">{rating} ⭐</span>
              <div className="bar-container">
                <div
                  className="bar"
                  style={{
                    width: `${((ratingDistribution[rating] || 0) / (analytics?.total_reviews || 1)) * 100}%`,
                    backgroundColor: getRatingColor(rating)
                  }}
                />
              </div>
              <span className="bar-value">{ratingDistribution[rating] || 0}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="filters">
        <h2>REVIEWS</h2>
        <div className="filter-buttons">
          <button
            className={filterRating === 0 ? 'active' : ''}
            onClick={() => setFilterRating(0)}
          >
            All ({reviews.length})
          </button>
          {[5, 4, 3, 2, 1].map(rating => (
            <button
              key={rating}
              className={filterRating === rating ? 'active' : ''}
              onClick={() => setFilterRating(rating)}
            >
              {rating} ⭐ ({reviews.filter(r => r.rating === rating).length})
            </button>
          ))}
        </div>
      </div>

      <div className="reviews-list">
        {filteredReviews.length === 0 ? (
          <div className="empty-state">
            <p>No reviews found</p>
          </div>
        ) : (
          filteredReviews.map(review => (
            <div key={review.review_id} className="review-card">
              <div className="review-header">
                <div className="review-rating" style={{ color: getRatingColor(review.rating) }}>
                  {review.rating} ⭐
                </div>
                <div className="review-date">{formatDate(review.created_at)}</div>
              </div>
              <div className="review-text">
                {review.review_text}
              </div>
              {review.ai_summary && (
                <div className="ai-section">
                  <h3>AI SUMMARY</h3>
                  <p>{review.ai_summary}</p>
                </div>
              )}
              {review.ai_recommended_actions && (
                <div className="ai-section actions">
                  <h3>RECOMMENDED ACTIONS</h3>
                  <div className="actions-content">
                    {review.ai_recommended_actions.split('\n').map((action, idx) => (
                      action.trim() && (
                        <div key={idx} className="action-item">
                          {action.trim().startsWith('•') ? action.trim() : `• ${action.trim()}`}
                        </div>
                      )
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))
        )}
      </div>

      <div className="auto-refresh-indicator">
        AUTO-REFRESH: {REFRESH_INTERVAL / 1000} SEC
      </div>
    </div>
  )
}

export default App


