import { useEffect, useState } from 'react'
import { api } from '../../services/api'
import { BUSINESS } from '../../data/content'
import { reviewClickedKey } from './ReviewPrompt'
import posthog from '../../posthog'
import './OrderReviewForm.css'

// "Rate your experience" — 2-step dual-destination review card:
//   Step 1: Verified save to Supabase `order_reviews` (status = 'pending')
//   Step 2: Neutral 1-tap hand-off to Hikma Exports Google Business Profile
//           (all 1–5 star ratings get the exact same Google invitation).

export const orderReviewPostedKey = (orderId) =>
  `arees:order-review-posted:${orderId || 'unknown'}`

const STAR_LABELS = ['Very poor', 'Poor', 'Average', 'Good', 'Excellent']
const QUICK_TOPICS = [
  'Fragrance quality',
  'Packaging',
  'Ordering experience',
  'Delivery',
  'Customer service',
]

export default function OrderReviewForm({
  order,
  verifiedPhone = '',
  reviewToken = '',
  stage = 'delivered',
  onSubmitted,
  onClose,
  compact = false,
}) {
  const orderId = order?.orderId
  const [posted, setPosted] = useState(() => {
    if (order?.has_review) return true
    try {
      return Boolean(orderId && window.localStorage.getItem(orderReviewPostedKey(orderId)))
    } catch {
      return false
    }
  })
  const [rating, setRating] = useState(0)
  const [hovered, setHovered] = useState(0)
  const [text, setText] = useState('')
  const [submittedText, setSubmittedText] = useState('')
  const [copied, setCopied] = useState(false)
  const [consent, setConsent] = useState(false)
  const [phone, setPhone] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (order?.has_review) {
      setPosted(true)
      return
    }
    try {
      if (orderId && window.localStorage.getItem(orderReviewPostedKey(orderId))) {
        setPosted(true)
      }
    } catch {
      /* storage unavailable — default to showing the form */
    }
  }, [orderId, order?.has_review])

  const effectivePhone = order?.phone || verifiedPhone || ''
  const hasVerification = Boolean(effectivePhone || reviewToken)

  if (!orderId) return null

  const googleReviewUrl = BUSINESS?.googleReviewUrl || ''
  const fallbackUrl =
    BUSINESS?.googleReviewFallbackUrl &&
    BUSINESS?.googleReviewFallbackUrl !== googleReviewUrl
      ? BUSINESS.googleReviewFallbackUrl
      : ''

  const trackGoogleStart = (source) => {
    try {
      window.localStorage.setItem(reviewClickedKey(orderId), '1')
    } catch {
      /* ignore */
    }
    if (typeof window.gtag === 'function') {
      window.gtag('event', 'google_review_click', { placement: stage, source })
    }
    posthog.capture('google_review_started', { placement: stage, source })
  }

  const handleCopyAndOpenGoogle = async () => {
    if (submittedText && navigator.clipboard?.writeText) {
      try {
        await navigator.clipboard.writeText(submittedText)
        setCopied(true)
        window.setTimeout(() => setCopied(false), 3000)
      } catch {
        /* clipboard blocked — still open Google */
      }
    }
    trackGoogleStart('post-submit-hikma-google')
  }

  if (posted) {
    return (
      <section
        id="order-review"
        className={`order-review-card is-thanks${compact ? ' is-compact' : ''}`}
        aria-label="Review submitted"
      >
        <div className="order-review-steps" aria-label="Review progress">
          <span className="order-review-step is-done">✓ 1. Saved to Hikma Exports</span>
          <span className="order-review-step-sep" aria-hidden="true">→</span>
          <span className="order-review-step is-active">2. Google Business Profile</span>
        </div>

        <p className="order-review-thanks-heading">Thank you for rating this order!</p>
        <p className="order-review-thanks-note">
          Your review is saved with our team and may appear on the website after a quick check.
        </p>

        {googleReviewUrl && (
          <div className="order-review-google-box">
            <p className="order-review-google-title">
              Share it on the Hikma Exports Google Profile
            </p>
            {submittedText ? (
              <blockquote className="order-review-quote">“{submittedText}”</blockquote>
            ) : (
              <p className="order-review-google-sub">
                Your honest Google review helps other fragrance buyers across Chennai and India find Hikma Exports.
              </p>
            )}
            <div className="order-review-google-actions">
              <a
                className="btn btn-gold order-review-google-btn"
                href={googleReviewUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={handleCopyAndOpenGoogle}
              >
                {submittedText
                  ? (copied ? 'Copied! Opening Google…' : 'Copy Review & Open Hikma Exports on Google')
                  : 'Share on Hikma Exports Google Profile'}
              </a>
              {fallbackUrl && (
                <a
                  className="order-review-google-fallback"
                  href={fallbackUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackGoogleStart('post-submit-fallback')}
                >
                  Open Hikma Exports listing
                </a>
              )}
            </div>
          </div>
        )}

        {onClose && (
          <button type="button" className="btn btn-outline order-review-done-btn" onClick={onClose}>
            Done
          </button>
        )}
      </section>
    )
  }

  const toggleTopic = (topic) => {
    setText((prev) => {
      const trimmed = prev.trim()
      if (trimmed.toLowerCase().includes(topic.toLowerCase())) return prev
      const starter = `${topic}: `
      const next = trimmed ? `${trimmed}\n${starter}` : starter
      return next.slice(0, 1000)
    })
  }

  const submit = async (e) => {
    e.preventDefault()
    if (!rating) {
      setError('Please choose a star rating first.')
      return
    }
    setSubmitting(true)
    setError('')
    const trimmedText = text.trim()
    try {
      const payload = { orderId, rating, consentShow: consent }
      if (trimmedText) payload.reviewText = trimmedText
      if (reviewToken) payload.reviewToken = reviewToken
      else if (effectivePhone) payload.phone = effectivePhone
      else payload.phone = phone
      await api.post('/reviews', payload)
      try {
        window.localStorage.setItem(orderReviewPostedKey(orderId), '1')
      } catch {
        /* ignore */
      }
      posthog.capture('order_review_submitted', {
        rating,
        display_consent: consent,
        has_comment: Boolean(trimmedText),
        stage,
      })
      setSubmittedText(trimmedText)
      setPosted(true)
      if (onSubmitted) onSubmitted({ rating, reviewText: trimmedText })
    } catch (err) {
      const code = Number(err?.status)
      if (code === 409) {
        try {
          window.localStorage.setItem(orderReviewPostedKey(orderId), '1')
        } catch {
          /* ignore */
        }
        setPosted(true)
      } else if (code === 403 || code === 400) {
        setError(err?.message || 'We could not verify this order with the details provided.')
      } else {
        setError('Could not save your review right now. Please try again.')
      }
    } finally {
      setSubmitting(false)
    }
  }

  const activeStar = hovered || rating
  const headingText = stage === 'confirmed'
    ? 'Rate your ordering experience'
    : 'Rate your experience'
  const subtitleText = stage === 'confirmed'
    ? 'Saved with Hikma Exports — and you can share it on Google right after.'
    : 'Tell us how your parcel arrived. Saved to our website and ready to share on Google.'

  return (
    <section
      id="order-review"
      className={`order-review-card${compact ? ' is-compact' : ''}`}
      aria-label="Rate your experience"
    >
      <div className="order-review-steps" aria-label="Review steps">
        <span className="order-review-step is-active">1. Save to Website</span>
        <span className="order-review-step-sep" aria-hidden="true">→</span>
        <span className="order-review-step">2. Hikma Exports Google Profile</span>
      </div>

      <h3 className="order-review-heading">{headingText}</h3>
      <p className="order-review-subtitle">{subtitleText}</p>

      <form onSubmit={submit}>
        <div
          className="order-review-stars"
          role="radiogroup"
          aria-label="Star rating"
        >
          {[1, 2, 3, 4, 5].map((value) => (
            <button
              type="button"
              key={value}
              role="radio"
              aria-checked={rating === value}
              className={`order-review-star${value <= activeStar ? ' is-on' : ''}`}
              aria-label={`${value} star${value > 1 ? 's' : ''} — ${STAR_LABELS[value - 1]}`}
              onMouseEnter={() => setHovered(value)}
              onMouseLeave={() => setHovered(0)}
              onClick={() => {
                setRating(value)
                setError('')
              }}
            >
              <svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false">
                <path d="m12 2 3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77 5.82 21l1.18-6.88-5-4.87 6.91-1.01L12 2z" />
              </svg>
            </button>
          ))}
        </div>
        {rating > 0 && (
          <p className="order-review-star-label" aria-hidden="true">
            {rating} / 5 — {STAR_LABELS[rating - 1]}
          </p>
        )}

        <div className="order-review-topics" aria-label="Optional review topics">
          {QUICK_TOPICS.map((topic) => (
            <button
              key={topic}
              type="button"
              className="order-review-topic-chip"
              onClick={() => toggleTopic(topic)}
            >
              + {topic}
            </button>
          ))}
        </div>

        <label className="order-review-label" htmlFor={`order-review-text-${orderId}`}>
          Your comments (optional)
        </label>
        <textarea
          id={`order-review-text-${orderId}`}
          className="order-review-textarea"
          value={text}
          maxLength={1000}
          rows={3}
          placeholder="What did you love? What can we do better?"
          onChange={(e) => setText(e.target.value)}
        />
        <p className="order-review-char-count">{text.length} / 1000</p>

        {!hasVerification && (
          <>
            <label className="order-review-label" htmlFor={`order-review-phone-${orderId}`}>
              Mobile number used for the order
            </label>
            <input
              id={`order-review-phone-${orderId}`}
              className="order-review-phone"
              type="tel"
              inputMode="numeric"
              autoComplete="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="98765 43210"
            />
          </>
        )}

        <label className="order-review-consent">
          <input
            type="checkbox"
            checked={consent}
            onChange={(e) => setConsent(e.target.checked)}
          />
          <span>
            You may show my review on the Hikma Exports / Arees Perfumes website with my first name.
          </span>
        </label>

        {error && (
          <p className="order-review-error" role="alert">
            {error}
          </p>
        )}

        <button type="submit" className="btn btn-gold order-review-submit" disabled={submitting}>
          {submitting ? 'Saving…' : 'Submit Review'}
        </button>
      </form>
    </section>
  )
}
