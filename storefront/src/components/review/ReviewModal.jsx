import { useEffect, useId, useRef } from 'react'
import OrderReviewForm from './OrderReviewForm'
import './ReviewModal.css'

// Native <dialog> popup for collecting order reviews right after confirmation
// ("confirmed") or delivery ("delivered"). Uses top-layer modal semantics with
// progressive light-dismiss fallback when `closedby` is unsupported.

export const reviewModalDismissedKey = (orderId, stage = 'delivered') =>
  `arees:review-modal-dismissed:${stage || 'delivered'}:${orderId || 'unknown'}`

export default function ReviewModal({
  open,
  order,
  stage = 'delivered',
  verifiedPhone = '',
  reviewToken = '',
  onDismiss,
  onSubmitted,
}) {
  const dialogRef = useRef(null)
  const submittedRef = useRef(false)
  const titleId = useId()
  const orderId = order?.orderId

  useEffect(() => {
    submittedRef.current = false
  }, [orderId, open])

  useEffect(() => {
    const el = dialogRef.current
    if (!el) return
    if (open) {
      if (typeof el.showModal === 'function') {
        if (!el.open) el.showModal()
      } else {
        el.setAttribute('open', '')
      }
    } else if (typeof el.close === 'function') {
      if (el.open) el.close()
    } else {
      el.removeAttribute('open')
    }
  }, [open])

  // Progressive light-dismiss fallback for browsers without native `closedby`.
  useEffect(() => {
    const el = dialogRef.current
    if (!el || typeof HTMLDialogElement === 'undefined' || 'closedBy' in HTMLDialogElement.prototype) {
      return undefined
    }
    const isOutside = (e) => {
      const r = el.getBoundingClientRect()
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom
    }
    let pressedOutside = false
    const onPointerDown = (e) => {
      pressedOutside = isOutside(e)
    }
    const onPointerUp = (e) => {
      if (pressedOutside && isOutside(e)) {
        if (typeof el.close === 'function') el.close()
        else handleClose()
      }
    }
    el.addEventListener('pointerdown', onPointerDown)
    el.addEventListener('pointerup', onPointerUp)
    return () => {
      el.removeEventListener('pointerdown', onPointerDown)
      el.removeEventListener('pointerup', onPointerUp)
    }
  })

  const persistDismissIfNeeded = () => {
    if (!submittedRef.current && orderId) {
      try {
        window.localStorage.setItem(reviewModalDismissedKey(orderId, stage), '1')
      } catch {
        /* ignore */
      }
    }
  }

  const handleClose = () => {
    persistDismissIfNeeded()
    if (onDismiss) onDismiss()
  }

  const requestClose = () => {
    const el = dialogRef.current
    if (el && typeof el.close === 'function' && el.open) {
      el.close()
    } else {
      handleClose()
    }
  }

  const handleSubmitted = (info) => {
    submittedRef.current = true
    if (onSubmitted) onSubmitted(info)
  }

  const stageLabel = stage === 'confirmed' ? 'Order Confirmed' : 'Order Delivered'

  return (
    <dialog
      ref={dialogRef}
      className="review-modal"
      closedby="any"
      aria-labelledby={titleId}
      onClose={handleClose}
    >
      <div className="review-modal-shell">
        <header className="review-modal-header">
          <div className="review-modal-meta">
            {orderId && (
              <span className="review-modal-pill">
                Order #{orderId} · {stageLabel}
              </span>
            )}
            <h1 id={titleId} className="review-modal-title">
              How was your experience with Hikma Exports?
            </h1>
          </div>
          <button
            type="button"
            className="review-modal-close"
            onClick={requestClose}
            aria-label="Close review popup"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          </button>
        </header>

        <div className="review-modal-body">
          {order && (
            <OrderReviewForm
              order={order}
              verifiedPhone={verifiedPhone}
              reviewToken={reviewToken}
              stage={stage}
              onSubmitted={handleSubmitted}
              onClose={requestClose}
              compact
            />
          )}
        </div>
      </div>
    </dialog>
  )
}
