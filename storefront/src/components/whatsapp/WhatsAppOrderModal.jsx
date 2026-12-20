import { useEffect, useId, useMemo, useRef, useState } from 'react'
import {
  ORDER_WHATSAPP_OPTIONS,
  buildOrderWhatsAppMessage,
  buildWhatsAppUrl,
  trackWhatsAppLead,
} from '../../utils/whatsapp'
import './WhatsAppOrderModal.css'

export const waOrderModalSeenKey = (orderId) =>
  `arees:wa-order-modal-seen:${orderId || 'unknown'}`

function WhatsAppIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M21 11.5a8.5 8.5 0 0 1-12.4 7.6L3 20l1-5.3A8.5 8.5 0 1 1 21 11.5Z" />
      <path d="M8.8 7.6c.2-.5.4-.5.7-.5h.5c.2 0 .4 0 .6.5s.7 1.7.7 1.8c0 .1 0 .2-.1.4l-.3.5c-.1.2-.3.3-.1.6.4.7 1 1.4 1.8 1.9.5.3.7.3 1-.1l.4-.5c.2-.2.4-.1.6 0l1.5.8c.2.1.4.2.4.3 0 .8-.4 1.5-1.1 1.9-1.7.9-4-.5-5.6-2-1.2-1.2-2.2-2.9-2-4.4 0-.4.1-.8.3-1.2Z" />
    </svg>
  )
}

function CheckIcon() {
  return (
    <svg
      width="28"
      height="28"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <polyline points="20 6 9 17 4 12" />
    </svg>
  )
}

// Native <dialog> popup shown right after order placement so customers can pick
// a confirmation option and jump to a prefilled WhatsApp chat in one tap.
export default function WhatsAppOrderModal({
  open,
  orderNumber,
  customerName,
  items = [],
  orderTotal = 0,
  itemCount = 1,
  paymentMethod = 'Advance Payment',
  orderStatus = 'Pending',
  onClose,
}) {
  const dialogRef = useRef(null)
  const titleId = useId()
  const radioName = useId()
  const [selectedId, setSelectedId] = useState(ORDER_WHATSAPP_OPTIONS[0].id)

  useEffect(() => {
    if (open) setSelectedId(ORDER_WHATSAPP_OPTIONS[0].id)
  }, [open, orderNumber])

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

  // Progressive light-dismiss fallback when `closedby` is unsupported.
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

  const selectedOption =
    ORDER_WHATSAPP_OPTIONS.find((opt) => opt.id === selectedId) || ORDER_WHATSAPP_OPTIONS[0]

  const whatsappHref = useMemo(
    () =>
      buildWhatsAppUrl(
        buildOrderWhatsAppMessage({
          optionLabel: selectedOption.label,
          orderNumber,
          customerName,
          items,
          orderTotal,
          paymentMethod,
          orderStatus,
        })
      ),
    [selectedOption.label, orderNumber, customerName, items, orderTotal, paymentMethod, orderStatus]
  )

  const persistSeen = () => {
    if (!orderNumber) return
    try {
      sessionStorage.setItem(waOrderModalSeenKey(orderNumber), '1')
    } catch {
      /* ignore */
    }
  }

  const handleClose = () => {
    persistSeen()
    if (onClose) onClose()
  }

  const requestClose = () => {
    const el = dialogRef.current
    if (el && typeof el.close === 'function' && el.open) {
      el.close()
    } else {
      handleClose()
    }
  }

  const handleSendClick = () => {
    trackWhatsAppLead('order_success_popup')
    requestClose()
  }

  const displayName = String(customerName || '').trim() || 'Customer'
  const totalFormatted = Number(orderTotal || 0).toLocaleString('en-IN')

  return (
    <dialog
      ref={dialogRef}
      className="wa-order-modal"
      closedby="any"
      aria-labelledby={titleId}
      onClose={handleClose}
    >
      <div className="wa-order-modal-shell">
        <button
          type="button"
          className="wa-order-modal-close"
          onClick={requestClose}
          aria-label="Close WhatsApp popup"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M18 6 6 18M6 6l12 12" />
          </svg>
        </button>

        <div className="wa-order-modal-badge" aria-hidden="true">
          <CheckIcon />
        </div>

        <h2 id={titleId} className="wa-order-modal-title">
          Order Placed &mdash; #{orderNumber}
        </h2>
        <p className="wa-order-modal-sub">
          Thank you, {displayName}. Confirm on WhatsApp for faster dispatch.
        </p>

        <div className="wa-order-modal-summary">
          Customer: <strong>{displayName}</strong> | {itemCount} {itemCount === 1 ? 'item' : 'items'} | Total:{' '}
          <strong>&#8377;{totalFormatted}</strong> ({paymentMethod})
        </div>

        <fieldset className="wa-order-modal-options">
          <legend className="wa-order-modal-legend">Choose a WhatsApp option:</legend>
          {ORDER_WHATSAPP_OPTIONS.map((opt) => {
            const active = selectedId === opt.id
            return (
              <label
                key={opt.id}
                className={`wa-order-modal-option${active ? ' is-selected' : ''}`}
              >
                <input
                  type="radio"
                  name={radioName}
                  value={opt.id}
                  checked={active}
                  onChange={() => setSelectedId(opt.id)}
                />
                <span>{opt.label}</span>
              </label>
            )
          })}
        </fieldset>

        <a
          href={whatsappHref}
          target="_blank"
          rel="noopener noreferrer"
          className="wa-order-modal-cta"
          onClick={handleSendClick}
        >
          <WhatsAppIcon />
          <span>Send on WhatsApp</span>
        </a>

        <button
          type="button"
          className="wa-order-modal-skip"
          onClick={requestClose}
        >
          Skip &amp; View Order
        </button>
      </div>
    </dialog>
  )
}
