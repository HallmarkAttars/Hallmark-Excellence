import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../../services/api'
import { BUSINESS } from '../../data/content'
import './CustomerLove.css'

function formatReviewMonth(iso) {
  if (!iso) return ''
  try {
    return new Intl.DateTimeFormat('en-IN', {
      month: 'short',
      year: 'numeric',
    }).format(new Date(iso))
  } catch {
    return ''
  }
}

// Customer reviews showcase backed by GET /api/reviews/public (approved +
// display-consented reviews, first name only). Never fabricates reviews or
// ratings; optionally surfaces a factual aggregate badge and Hikma Exports
// Google Business Profile link.
export default function CustomerLove({
  eyebrow = 'From Verified Customers',
  title = 'Real Words, Real Customers',
  subtitle = 'Verified reviews from confirmed and delivered orders — collected directly from customers.',
  showGoogleLink = false,
  hideWhenEmpty = true,
  embedded = false,
} = {}) {
  const [reviews, setReviews] = useState([])
  const [summary, setSummary] = useState(null)
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    let alive = true
    api
      .get('/reviews/public')
      .then((data) => {
        if (!alive) return
        setReviews(Array.isArray(data?.reviews) ? data.reviews : [])
        setSummary(data?.summary && data.summary.count > 0 ? data.summary : null)
        setLoaded(true)
      })
      .catch(() => {
        if (!alive) return
        setReviews([])
        setSummary(null)
        setLoaded(true)
      })
    return () => {
      alive = false
    }
  }, [])

  if (!loaded) return null
  if (reviews.length === 0 && hideWhenEmpty) return null

  const googleReviewUrl = BUSINESS?.googleReviewUrl || ''
  const googlePlaceUrl = BUSINESS?.googlePlaceUrl || ''

  const body = (
    <>
      <div className="customer-love-head">
        <p className="customer-love-eyebrow">{eyebrow}</p>
        <h2 className="customer-love-title">{title}</h2>
        <p className="customer-love-sub">{subtitle}</p>
        {summary && summary.count > 0 && summary.average > 0 && (
          <p className="customer-love-summary" aria-label={`Average rating ${summary.average.toFixed(1)} out of 5 across ${summary.count} verified reviews`}>
            <span className="customer-love-summary-star" aria-hidden="true">★</span>{' '}
            <strong>{summary.average.toFixed(1)}</strong> · Based on {summary.count} verified{' '}
            {summary.count === 1 ? 'review' : 'reviews'}
          </p>
        )}
      </div>

      {reviews.length > 0 ? (
        <div className="customer-love-grid">
          {reviews.map((r, idx) => {
            const monthLabel = formatReviewMonth(r.created_at)
            return (
              <figure className="customer-love-card" key={idx}>
                <div className="customer-love-card-top">
                  <span
                    className="customer-love-stars"
                    role="img"
                    aria-label={`${r.rating} out of 5 stars`}
                  >
                    {[1, 2, 3, 4, 5].map((n) => (
                      <svg
                        key={n}
                        width="15"
                        height="15"
                        viewBox="0 0 24 24"
                        fill="currentColor"
                        aria-hidden="true"
                        className={n <= r.rating ? 'is-on' : 'is-off'}
                      >
                        <path d="m12 2 3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77 5.82 21l1.18-6.88-5-4.87 6.91-1.01L12 2z" />
                      </svg>
                    ))}
                  </span>
                  <span className="customer-love-badge">Verified Order</span>
                </div>
                <blockquote className="customer-love-text">{r.review_text}</blockquote>
                <figcaption className="customer-love-foot">
                  <span className="customer-love-name">— {r.first_name}</span>
                  {monthLabel && <span className="customer-love-date">{monthLabel}</span>}
                </figcaption>
              </figure>
            )
          })}
        </div>
      ) : (
        <div className="customer-love-empty">
          <p>
            Customer reviews submitted from confirmed and delivered orders appear here after review.
            Already ordered with Hikma Exports?
          </p>
        </div>
      )}

      {(showGoogleLink || !hideWhenEmpty) && (
        <div className="customer-love-actions">
          <Link to="/track-order" className="btn btn-primary">
            Rate Your Order
          </Link>
          {googleReviewUrl && (
            <a
              href={googleReviewUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-gold"
            >
              Review Hikma Exports on Google
            </a>
          )}
          {googlePlaceUrl && (
            <a
              href={googlePlaceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="customer-love-place-link"
            >
              View Hikma Exports Google Profile →
            </a>
          )}
        </div>
      )}
    </>
  )

  return (
    <section
      className={`customer-love-section${embedded ? ' is-embedded' : ''}`}
      aria-label="Customer reviews"
    >
      {embedded ? body : <div className="container">{body}</div>}
    </section>
  )
}
