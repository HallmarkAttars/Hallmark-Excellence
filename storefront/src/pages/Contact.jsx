import { useEffect, useRef, useState } from 'react'
import { Navigate, useLocation, Link } from 'react-router-dom'
import { api } from '../services/api'
import { submitOrder } from '../services/mockApi'
import { InvoiceDownloadButton } from '../components/invoice/InvoiceActions'
import AnimatedCheck from '../components/ui/AnimatedCheck'
import { useCart } from '../context/CartContext'
import { lineUnitPrice, round2 } from '../utils/variantPricing'
import { submitContactForm } from '../utils/contactForm'
import { paymentMethodLabel } from '../utils/invoice'
import { getEmailError } from '../utils/email'
import { trackEvent, CURRENCY } from '../utils/analytics'
import posthog from '../posthog'
import {
  UserIcon,
  HomeIcon,
  BuildingIcon,
  MapPinIcon,
  LockIcon,
  PhoneIcon,
  MailIcon,
  CashOnDeliveryIcon,
  UpiIcon,
} from '../components/icons'
import { BUSINESS, CONTACT, SHOP } from '../data/content'
import SEO from '../components/seo/SEO'
import ReviewPrompt from '../components/review/ReviewPrompt'
import ReviewModal, { reviewModalDismissedKey } from '../components/review/ReviewModal'
import WhatsAppOrderModal, { waOrderModalSeenKey } from '../components/whatsapp/WhatsAppOrderModal'
import { orderReviewPostedKey } from '../components/review/OrderReviewForm'
import { buildBreadcrumbsSchema } from '../utils/seo'
import './Contact.css'

// Format the order's STORED Supabase timestamp for the customer, in
// Asia/Kolkata. The database created_at is the single source of truth — we
// never use new Date() as an authoritative order time. Returns null when no
// real timestamp exists so nothing fake is ever shown.
function formatOrderPlacedAt(value) {
  if (!value) return null
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return null
  const date = new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(d)
  // Normalize the meridiem to uppercase (en-IN engines vary: am/pm vs AM/PM).
  const time = new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  })
    .format(d)
    .replace(/\bam\b/i, 'AM')
    .replace(/\bpm\b/i, 'PM')
  return { date, time }
}

// Resolve the primary image from the cart snapshot. Cart items store
// `image` (from the product), but we also accept the common alternate field
// names and the first entry of an `images` array — all without any extra
// database reads.
function itemImage(item) {
  if (item.image) return item.image
  if (item.imageUrl) return item.imageUrl
  if (item.productImage) return item.productImage
  if (item.image_url) return item.image_url
  if (Array.isArray(item.images) && item.images.length > 0) return item.images[0]
  return null
}

// Single shared order-summary line used on both the checkout page and the
// order-success page. Image comes from the cart snapshot (no extra reads);
// a neutral placeholder is shown only when no image exists.
function OrderSummaryItem({ item }) {
  // Reuse the exact values the cart/checkout already compute — never a new
  // pricing system. unit_price is the amount charged per ONE unit of this
  // line: the selected variant's TOTAL price (variant products) or the
  // product price (variant-less products). × quantity = line total —
  // identical to the cart and to the server-side order math.
  const rawQty = item.quantity ?? item.qty
  const unitPrice = round2(lineUnitPrice(item))
  const quantity = Number.isFinite(Number(rawQty)) ? Number(rawQty) : 1
  const lineTotal = round2(unitPrice * quantity)
  const label = item.variant_label ||
    (item.quantity_value != null && item.quantity_unit
      ? `${item.quantity_value} ${item.quantity_unit}`
      : '')
  // Bulk-unlocked lines display the brand's bulk per-piece rate; other
  // piece-priced brand lines show the RESOLVED normal per-piece price (the
  // brand's standard price), never the line's own stale stored figure.
  const isBulkLine = item.bulk_active === true
  const perUnit = isBulkLine
    ? item.bulk_per_unit
    : (item.normal_per_piece != null
        ? item.normal_per_piece
        : item.variant_price_per_unit)
  const image = itemImage(item)

  return (
    <div className="order-summary-item">
      {image ? (
        <img
          src={image}
          alt={item.name}
          className="order-summary-item-img"
          loading="lazy"
        />
      ) : (
        <span className="order-summary-item-img order-summary-item-img--placeholder" aria-hidden="true">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 3 4 7v10l8 4 8-4V7l-8-4Z" />
            <path d="M4 7l8 4 8-4M12 11v10" />
          </svg>
        </span>
      )}
      <div className="order-summary-item-info">
        <span className="order-summary-name">{item.name}</span>
        {label && <span className="order-summary-variant">{label}</span>}
        <span className="order-summary-qty">
          ₹{unitPrice.toLocaleString('en-IN')} × {quantity}
          {perUnit != null && Number.isFinite(Number(perUnit)) && (
            <span className={`order-summary-per-unit${isBulkLine ? ' is-bulk' : ''}`}>
              {' '}₹{Number(perUnit).toLocaleString('en-IN')} /{' '}
              {String(item.quantity_unit || '').toLowerCase() === 'pieces'
                ? 'piece'
                : isBulkLine ? 'unit' : String(item.quantity_unit || '').toLowerCase()}
              {isBulkLine ? ' · bulk' : ''}
            </span>
          )}
        </span>
      </div>
      {/* Right side = LINE TOTAL (unit price × quantity), never the unit price. */}
      <span className="order-summary-price-wrap">
        <span
          className="order-summary-price"
          aria-label={`Line total ₹${lineTotal.toLocaleString('en-IN')}`}
        >
          ₹{lineTotal.toLocaleString('en-IN')}
        </span>
      </span>
    </div>
  )
}

const LAST_ORDER_KEY = 'arees_last_order'

export default function Contact() {
  const location = useLocation()
  const { clearCart, pricedItems, total: cartContextTotal } = useCart()

  const isCheckout = location.pathname === '/checkout'
  // Checkout lives on its own route (/checkout) so the navbar never highlights
  // "Contact" and the URL stays clean. The cart snapshot travels via router state,
  // falling back to active cart lines if state is lost on refresh.
  const checkout = location.state?.checkoutItems
    ? location.state
    : (pricedItems && pricedItems.length > 0 ? { checkoutItems: pricedItems, total: cartContextTotal } : null)

  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    house: '',
    building: '',
    landmark: '',
    pincode: '',
    city: '',
    addressLabel: 'Home',
    message: '',
  })
  const [submitting, setSubmitting] = useState(false)
  const [result, setResult] = useState(() => {
    if (typeof window !== 'undefined' && location.pathname === '/checkout') {
      try {
        const saved = sessionStorage.getItem(LAST_ORDER_KEY)
        if (saved) {
          const parsed = JSON.parse(saved)
          if (parsed?.orderNumber) return parsed
        }
      } catch {}
    }
    return null
  }) // { orderNumber, order } | { sent: true }
  const [error, setError] = useState('')
  // Selected payment method — an advance payment is REQUIRED to confirm the
  // order (no payment gateway; staff share instructions after placement and
  // confirm payment manually). UPI is the payment method used to make that
  // advance payment, but online payment is currently unavailable in the UI,
  // so 'cod' (displayed as 'Advance Payment') is the only selectable option.
  const [paymentMethod, setPaymentMethod] = useState('cod') // 'cod' (only enabled option)
  const [phoneTouched, setPhoneTouched] = useState(false)
  const [fieldErrors, setFieldErrors] = useState({}) // per-field messages shown next to each input
  // PIN-code lookup state: idle | loading | found | error
  const [pinInfo, setPinInfo] = useState({ status: 'idle', localities: [], city: '', state: '', locality: '', error: '', pinNotFound: false })
  const pinCache = useRef(new Map()) // session-only lookup cache
  const pinTimer = useRef(null)
  const currentPin = useRef('') // guards against stale async responses
  // One idempotency key per checkout session. Duplicate submissions (double
  // click, network retry, browser retry) are collapsed by the backend into the
  // same order — no duplicate order, no duplicate confirmation emails.
  const idempotencyKeyRef = useRef(null)
  if (isCheckout && !idempotencyKeyRef.current) {
    idempotencyKeyRef.current =
      typeof crypto !== 'undefined' && crypto.randomUUID
        ? crypto.randomUUID()
        : `ck-${Date.now()}-${Math.random().toString(36).slice(2)}`
  }

  // Indian mobile numbers only: exactly 10 digits. The +91 prefix is rendered
  // in the UI and prepended on submit — the user never types it.
  const phoneValid = /^\d{10}$/.test(form.phone)
  // Live feedback once the user interacts, plus the message set on submit.
  const showPhoneError = Boolean(fieldErrors.phone) || (phoneTouched && form.phone && !phoneValid)

  // Order placed successfully (checkout only). Inline state — refreshing the
  // page can never create a duplicate order because the submit handler is the
  // only place an order is created.
  const orderPlaced = isCheckout && Boolean(result?.orderNumber)
  const [waModalOpen, setWaModalOpen] = useState(false)
  const [reviewOpen, setReviewOpen] = useState(false)
  const [reviewDone, setReviewDone] = useState(false)

  useEffect(() => {
    if (!orderPlaced || !result?.orderNumber) return
    try {
      if (sessionStorage.getItem(waOrderModalSeenKey(result.orderNumber))) return
    } catch {
      /* storage unavailable */
    }
    setWaModalOpen(true)
  }, [orderPlaced, result?.orderNumber])

  useEffect(() => {
    if (!orderPlaced || !result?.orderNumber || waModalOpen) return undefined
    const ordId = result.orderNumber
    try {
      if (window.localStorage.getItem(orderReviewPostedKey(ordId))) {
        setReviewDone(true)
        return undefined
      }
      if (window.localStorage.getItem(reviewModalDismissedKey(ordId, 'confirmed'))) {
        return undefined
      }
    } catch {
      /* storage unavailable */
    }
    const timer = window.setTimeout(() => setReviewOpen(true), 1400)
    return () => window.clearTimeout(timer)
  }, [orderPlaced, result?.orderNumber, waModalOpen])

  // The order success view appears via an inline state swap (no route change),
  // so the browser keeps the checkout page's scroll position — a customer who
  // submits from near the bottom of the long form would land on the footer
  // instead of the confirmation. Jump back to the top the moment the success
  // view mounts. Fires ONLY when orderPlaced flips true; normal scrolling is
  // untouched afterwards. 'instant' is required because the global CSS uses
  // scroll-behavior: smooth, which would otherwise animate the jump.
  useEffect(() => {
    if (!orderPlaced) return
    // Engines that support the scroll-behavior CSS property (Chrome 61+,
    // Firefox 36+, Safari 15.4+) also accept behavior: 'instant', so this
    // feature check doubles as support for the instant scroll option; the
    // plain two-arg call covers anything older.
    if ('scrollBehavior' in document.documentElement.style) {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
    } else {
      window.scrollTo(0, 0)
    }
  }, [orderPlaced])

  // GA4 begin_checkout — fires ONCE when the checkout page has the cart
  // snapshot with items (not on re-renders or validation re-submits).
  const beginCheckoutTrackedRef = useRef(false)
  useEffect(() => {
    if (!isCheckout || !checkout || beginCheckoutTrackedRef.current) return
    beginCheckoutTrackedRef.current = true
    trackEvent('begin_checkout', {
      currency: CURRENCY,
      value: Number(checkout.total) || 0,
      items: Array.isArray(checkout.checkoutItems) ? checkout.checkoutItems.length : 0,
    })
  }, [isCheckout, checkout])

  const clearFieldError = (name) => setFieldErrors((fe) => ({ ...fe, [name]: '' }))

  // Arrow-key navigation for the payment radio cards (WAI-ARIA radiogroup
  // pattern). Only responds when focus is on one of the two option buttons;
  // selection changes and focus moves so keyboard users see the new state.
  const handlePaymentKeyDown = (e) => {
    const dir = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]
    if (dir === undefined) return
    if (!e.target.closest || !e.target.closest('.checkout-payment-option')) return
    e.preventDefault()
    // Only ENABLED options participate in arrow navigation — UPI is
    // currently unavailable (disabled), so 'cod' is the only option.
    const options = ['cod']
    const idx = options.indexOf(paymentMethod)
    const next = (idx + dir + options.length) % options.length
    setPaymentMethod(options[next])
    const nextBtn = document.querySelector(`.checkout-payment-option[data-method="${options[next]}"]`)
    nextBtn?.focus()
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm((f) => ({ ...f, [name]: value }))
    clearFieldError(name)
  }

  // Fixed Indian format: digits only, capped at 10, never a leading "+".
  const handlePhoneChange = (e) => {
    setPhoneTouched(true)
    setForm((f) => ({ ...f, phone: e.target.value.replace(/\D/g, '').slice(0, 10) }))
    clearFieldError('phone')
  }

  const applyPinResult = (result) => {
    if (result.status !== 'found' || !result.localities.length) {
      setPinInfo({ status: 'error', localities: [], city: '', state: '', locality: '', error: 'Pincode not found. Please check the pincode.', pinNotFound: true })
      return
    }
    setPinInfo({
      status: 'found',
      localities: result.localities,
      city: result.city,
      state: result.state,
      locality: result.localities.length === 1 ? result.localities[0].name : '',
      error: '',
      pinNotFound: false,
    })
    // AUTO-FILL the City field from the fetched pincode — the customer never
    // types the city when a valid pincode determines it.
    if (result.city) setForm((f) => ({ ...f, city: result.city }))
  }

  const lookupPincode = (pin) => {
    if (pinCache.current.has(pin)) {
      applyPinResult(pinCache.current.get(pin))
      return
    }
    setPinInfo({ status: 'loading', localities: [], city: '', state: '', locality: '', error: '', pinNotFound: false })
    // Same origin-safe api helper as every other storefront call.
    api.get(`/pincode/${pin}`)
      .then((data) => {
        // Ignore stale responses if the user has since changed the PIN.
        if (currentPin.current !== pin) return
        const result = {
          status: data.status,
          localities: Array.isArray(data.localities) ? data.localities : [],
          city: data.city || '',
          state: data.state || '',
        }
        pinCache.current.set(pin, result)
        applyPinResult(result)
      })
      .catch(() => {
        if (currentPin.current !== pin) return
        setPinInfo({ status: 'error', localities: [], city: '', state: '', locality: '', error: 'Unable to fetch city. Please try again.', pinNotFound: false })
      })
  }

  // Lookup only fires once exactly 6 digits exist, debounced slightly.
  const handlePincodeChange = (e) => {
    const digits = e.target.value.replace(/\D/g, '').slice(0, 6)
    currentPin.current = digits
    // A changed pincode invalidates the previous auto-fetched city — clear it
    // so a stale city can never ride along with a new pincode.
    setForm((f) => ({ ...f, pincode: digits, city: '' }))
    clearFieldError('pincode')
    setPinInfo({ status: 'idle', localities: [], city: '', state: '', locality: '', error: '', pinNotFound: false })
    window.clearTimeout(pinTimer.current)
    if (digits.length === 6) {
      pinTimer.current = window.setTimeout(() => lookupPincode(digits), 350)
    }
  }

  // Blur with a complete 6-digit pincode triggers the lookup immediately
  // (covers paste-and-tab flows where the debounce timer may not have fired).
  // Skipped while a lookup for this pincode is already in flight so the same
  // pin is never fetched twice.
  const handlePincodeBlur = () => {
    if (
      /^\d{6}$/.test(form.pincode) &&
      pinInfo.status !== 'found' &&
      pinInfo.status !== 'loading'
    ) {
      window.clearTimeout(pinTimer.current)
      currentPin.current = form.pincode
      lookupPincode(form.pincode)
    }
  }

  // Manual retry after a failed lookup — never clears other entered fields.
  const retryPincode = () => {
    if (/^\d{6}$/.test(form.pincode)) lookupPincode(form.pincode)
  }

  const handleLocalityChange = (e) => setPinInfo((p) => ({ ...p, locality: e.target.value }))

  useEffect(() => () => window.clearTimeout(pinTimer.current), [])

  // /checkout requires the cart snapshot carried in router state. A direct
  // visit (or a refresh after the order cleared the cart) safely falls back
  // to the cart page instead of rendering a broken checkout.
  if (isCheckout && !checkout) {
    return <Navigate to="/cart" replace />
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (isCheckout) {
      // Per-field validation — each message renders next to its own input.
      const errs = {}
      if (!form.name.trim()) errs.name = 'Name is required.'
      if (!form.email.trim()) {
        errs.email = 'Email is required.'
      } else {
        const emailError = getEmailError(form.email)
        if (emailError) errs.email = emailError
      }
      if (!phoneValid) errs.phone = 'Enter a valid 10-digit mobile number.'
      if (!form.house.trim()) errs.house = 'House No. & Floor is required.'
      if (!/^\d{6}$/.test(form.pincode)) errs.pincode = 'Enter a valid 6-digit PIN code.'
      if (!form.city.trim()) errs.city = 'City is required — enter a valid pincode or type it manually.'
      if (Object.keys(errs).length > 0) {
        setFieldErrors(errs)
        setError('')
        return
      }
      // Block submitting a PIN the postal lookup confirmed does not exist.
      // (Network failures do not hard-block ordering.)
      if (pinInfo.status === 'error' && pinInfo.pinNotFound) {
        setError(pinInfo.error)
        return
      }
    } else {
      if (!form.name.trim() || !form.email.trim() || !form.phone || !form.message.trim()) {
        setError('Please fill in all required fields.')
        return
      }
      // Contact form email — centralized format + disposable check (the
      // server/Formspree side can't validate the address for us).
      const contactEmailError = getEmailError(form.email)
      if (contactEmailError) {
        setError(contactEmailError)
        return
      }
      if (!phoneValid) {
        setError('Enter a valid 10-digit mobile number.')
        return
      }
    }

    setSubmitting(true)
    try {
      if (isCheckout) {
        // Build a complete snapshot of every item so orders remain
        // historically accurate even if the product/variant is edited later.
        const items = checkout.checkoutItems.map((item) => {
          const rawVariantId = item.variantId ?? item.variant_id ?? null
          const hasVariant = rawVariantId != null && String(rawVariantId) !== 'null' && String(rawVariantId) !== 'undefined'
          const varId = hasVariant ? (Number.isFinite(Number(rawVariantId)) ? Number(rawVariantId) : rawVariantId) : null

          // Validate selected variant against product's available variants list
          if (Array.isArray(item.variants) && item.variants.length > 0) {
            const valid = varId != null && item.variants.some((v) => String(v.id) === String(varId))
            if (!valid) {
              throw new Error(`Please select a valid variant for ${item.name || 'product'}.`)
            }
          }

          const quantity = Math.max(1, Number(item.quantity ?? item.qty ?? 1))
          const variantPieces = Math.max(1, Number(item.variantPieces ?? item.selectedVariant ?? (item.totalPieces && quantity > 0 ? Math.round(item.totalPieces / quantity) : 1)))
          const totalPieces = Math.max(1, Number(item.totalPieces ?? (item.pieces != null ? item.pieces : (variantPieces * quantity))))
          const unitPrice = round2(item.unitPrice ?? item.unit_price ?? lineUnitPrice(item))
          const totalPrice = round2(item.totalPrice ?? item.total_price ?? (unitPrice * (item.pieces != null || item.totalPieces != null ? totalPieces : quantity)))

          return {
            product_id: item.product_id ?? item.productId ?? item.id,
            productId: item.productId ?? item.product_id ?? item.id,
            variantId: varId,
            variant_id: varId,
            variantPieces,
            quantity,
            totalPieces,
            unitPrice,
            totalPrice,
            selectedVariant: variantPieces,
            product_name: item.name,
            image: item.image,
            pieces: totalPieces,
            unit_price: unitPrice,
            subtotal: totalPrice,
            ...(hasVariant
              ? {
                  variant_id: varId,
                  variantId: varId,
                  variantPieces,
                  totalPieces,
                  unitPrice,
                  totalPrice,
                  selectedVariant: variantPieces,
                  variant_label: item.variant_label,
                  quantity_value: variantPieces,
                  quantity_unit: item.quantity_unit || 'Pieces',
                  variant_total_price: round2(unitPrice * variantPieces),
                  variant_price_per_unit: round2(unitPrice),
                }
              : {}),
          }
        })

        // Structured address fields composed into the single `address` string
        // the order system already stores — no API contract change.
        const address = [form.house, form.building, form.landmark]
          .map((s) => s.trim())
          .filter(Boolean)
          .join(', ')

        const payload = {
          name: form.name,
          email: form.email.trim(),
          // Full Indian number in E.164 form (e.g. +919876543210) — the same
          // phone format the order system already expects.
          phone: `+91${form.phone}`,
          address,
          pincode: form.pincode,
          // City is always the customer's value — auto-fetched from the
          // pincode when the lookup succeeded, typed manually otherwise.
          city: form.city.trim(),
          // Optional locality/state extras from the PIN lookup.
          ...(pinInfo.status === 'found'
            ? { locality: pinInfo.locality, state: pinInfo.state }
            : {}),
          message: form.message,
          items,
          total: round2(checkout.total),
          // Selected payment method (cod | upi) — stored on the order so
          // staff can contact the customer about payment. No gateway.
          paymentMethod,
          idempotencyKey: idempotencyKeyRef.current,
        }
        const res = await submitOrder(payload)
        // Clear the cart ONLY after the order was created successfully.
        clearCart()
        const successResult = { orderNumber: res.orderNumber, order: res.order, phone: payload.phone }
        setResult(successResult)
        // GA4 purchase — transaction_id = order number so revenue de-dupes
        // correctly in GA4's reports.
        trackEvent('purchase', {
          transaction_id: String(res.orderNumber || ''),
          currency: CURRENCY,
          value: Number(payload.total) || 0,
          items: Array.isArray(payload.items) ? payload.items.length : 0,
          payment_method: payload.paymentMethod || null,
        })
        posthog.capture('order_placed', {
          value: Number(payload.total) || 0,
          currency: CURRENCY,
          item_count: Array.isArray(payload.items) ? payload.items.length : 0,
          payment_method: payload.paymentMethod || null,
        })
        try {
          sessionStorage.setItem(LAST_ORDER_KEY, JSON.stringify(successResult))
        } catch {}
      } else {
        // Contact form → Formspree. Only the four contact fields are sent —
        // no cart/order/auth data ever leaves the browser here. A non-OK
        // response OR a network failure throws the friendly message, keeping
        // the customer's input intact so they can retry.
        await submitContactForm(form)
        setResult({ sent: true })
        // GA4 generate_lead — the contact form is an enquiry the team
        // chases offline, so it is tracked as a lead, not a conversion.
        trackEvent('generate_lead', { channel: 'contact_form' })
        posthog.capture('contact_enquiry_submitted', { channel: 'contact_form' })
        setForm({ name: '', email: '', phone: '', house: '', building: '', landmark: '', pincode: '', city: '', addressLabel: 'Home', message: '' })
      }
    } catch (err) {
      setError(err.message || 'Something went wrong. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  // --- Order Success view -------------------------------------------------
  if (orderPlaced) {
    const order = result.order
    const items = checkout?.checkoutItems || order?.items || []
    const orderTotal = order?.total != null
      ? Number(order.total)
      : (order?.total_amount != null ? Number(order.total_amount) : Number(checkout?.total || 0))
    // Customer-facing label — the business now takes only advance payments,
    // so the stored legacy method always displays as 'Advance Payment'.
    const paymentMethod = paymentMethodLabel(order?.payment_method || 'Cash On Delivery')
    const orderStatus = order?.order_status || 'Pending'
    const orderNumber = result.orderNumber
    // Real line count (sum of quantities) for the confirmation summary.
    const itemCount = items.reduce((acc, it) => acc + Number(it.quantity ?? it.qty ?? 1), 0)
    // Real Supabase creation timestamp from the persisted order row.
    const placedAt = formatOrderPlacedAt(order?.created_at)

    return (
      <div className="order-success-wrapper">
        <SEO title="Order Received | Arees Perfumes" robots="noindex,nofollow" />
        <div className="order-success-card">
          {/* role="status" announces the confirmation to screen readers the
              moment it appears after the real order creation succeeds. */}
          <div className="order-success-head" role="status">
            {/* Premium animated checkmark — the same ring-draw + self-stroking
                check as the tracking page. Rendered ONLY after the real order
                was created. It confirms the order was RECEIVED, never that it
                is confirmed — the stored status below stays exactly as the
                database assigned it (Pending for new orders). */}
            <AnimatedCheck size={76} className="order-success-badge" />
            <h1 className="success-fade success-fade-1">Order Placed Successfully</h1>
            <p className="order-success-id success-fade success-fade-2">
              Order ID: <strong>#{orderNumber}</strong>
            </p>
            {placedAt && (
              <p className="order-success-placed success-fade success-fade-3">
                Placed on {placedAt.date} • {placedAt.time}
              </p>
            )}
            <p className="order-success-sub success-fade">
              Thank you for your order. Your order has been received successfully.
            </p>
          </div>

          <section className="order-success-section order-info" aria-label="Important information">
            <h2>Important Information</h2>
            <ul>
              <li>All rates are inclusive of GST.</li>
              <li>Transport / delivery charges are extra where applicable.</li>
              <li>We will contact you regarding transport or delivery charges once your order is ready for dispatch.</li>
              <li>
                Please save our contact number:{' '}
                <a href={`tel:${SHOP.phoneTel}`}>{SHOP.phoneDisplay}</a>
              </li>
            </ul>
          </section>

          <section id="order-summary" className="order-success-section order-success-summary success-fade success-fade-2" aria-label="Order summary">
            <h2>Order Summary</h2>
            {items.map((item, i) => (
              <OrderSummaryItem
                key={`${item.product_id ?? item.id}-${item.variant_id ?? ''}-${i}`}
                item={item}
              />
            ))}
            <div className="order-success-row">
              <span>Customer Name</span>
              <span>{order?.customer_name || order?.name || form.name}</span>
            </div>
            <div className="order-success-row">
              <span>Items</span>
              <span>{itemCount}</span>
            </div>
            <div className="order-success-row">
              <span>Subtotal</span>
              <span>₹{orderTotal.toLocaleString('en-IN')}</span>
            </div>
            <div className="order-success-row">
              <span>Delivery / Transport</span>
              <span>To be confirmed</span>
            </div>
            <div className="order-success-row order-success-total">
              <span>Total</span>
              <span>₹{orderTotal.toLocaleString('en-IN')}</span>
            </div>
            <div className="order-success-row">
              <span>Payment Method</span>
              <span>{paymentMethod}</span>
            </div>
            <p className="order-success-payment-note">
              An advance payment is required to confirm your order. Payment
              instructions will be provided after you place the order.
            </p>
            <div className="order-success-row">
              <span>Order Status</span>
              <span className="order-status-pill">{orderStatus}</span>
            </div>
          </section>

          <div className="order-success-actions">
            {/* Track the just-created order — prefill carries the real Order ID
                via router state; the phone is never prefilled. */}
            <Link to="/track-order" state={{ orderNumber }} className="btn btn-gold">
              Track Order
            </Link>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => setWaModalOpen(true)}
            >
              Confirm on WhatsApp
            </button>
            {/* View Order opens the saved order + invoice (state carries the
                full persisted row — never the cart). */}
            <Link to="/view-order" state={{ order: result.order, orderNumber }} className="btn btn-outline">
              View Order
            </Link>
            {/* Invoice is generated from the SAVED order record (result.order),
                never from the cart or live product prices. */}
            <InvoiceDownloadButton order={result.order} className="btn btn-primary" />
            <Link
              to="/shop"
              onClick={() => {
                try {
                  sessionStorage.removeItem(LAST_ORDER_KEY)
                } catch {}
              }}
              className="btn btn-outline order-success-continue"
            >
              Continue Shopping
            </Link>
            {!reviewDone && (
              <button
                type="button"
                className="btn btn-gold"
                onClick={() => setReviewOpen(true)}
              >
                Rate Your Experience
              </button>
            )}
          </div>

          {/* Invite the customer to review us on Google — inline, dismissible,
              shown at most once per order, never a modal. */}
          <ReviewPrompt placement="order-success" orderId={orderNumber} />

          <WhatsAppOrderModal
            open={waModalOpen}
            orderNumber={orderNumber}
            customerName={order?.customer_name || order?.name || form.name}
            items={items}
            orderTotal={orderTotal}
            itemCount={itemCount}
            paymentMethod={paymentMethod}
            orderStatus={orderStatus}
            onClose={() => setWaModalOpen(false)}
          />

          <ReviewModal
            open={reviewOpen}
            stage="confirmed"
            order={{
              orderId: orderNumber,
              status: orderStatus,
              customer_name: order?.customer_name || order?.name || form.name,
              phone: result?.phone || order?.phone || (form.phone ? `+91${form.phone}` : ''),
            }}
            verifiedPhone={result?.phone || order?.phone || (form.phone ? `+91${form.phone}` : '')}
            onDismiss={() => setReviewOpen(false)}
            onSubmitted={() => setReviewDone(true)}
          />
        </div>
      </div>
    )
  }

  // If a user navigates directly to /checkout with no items and no placed order,
  // redirect them to the cart instead of rendering an incomplete form.
  if (isCheckout && !checkout) {
    return <Navigate to="/cart" replace />
  }

  // Real line-level subtotal for the checkout summary — the sum of the same
  // resolved unit prices × quantities the item rows display. Delivery is
  // confirmed later, so the Total row uses the cart's authoritative total
  // from the checkout state.
  const checkoutSubtotal = isCheckout && checkout
    ? round2(
        checkout.checkoutItems.reduce((acc, it) => {
          const unitPrice = round2(lineUnitPrice(it))
          const rawQty = it.quantity ?? it.qty
          const qty = Number.isFinite(Number(rawQty)) ? Number(rawQty) : 1
          return acc + round2(unitPrice * qty)
        }, 0)
      )
    : 0

  // --- Contact / Checkout view -------------------------------------------
  return (
    <div>
      {isCheckout ? (
        <SEO
          title="Checkout | Arees Perfumes"
          robots="noindex,nofollow"
          canonical="/checkout"
        />
      ) : (
        <SEO
          title="Contact Arees Perfumes | Chennai"
          description="Contact Arees Perfumes in Mannadi, George Town, Chennai for retail orders, wholesale enquiries and fragrance consultations."
          canonical="/contact"
          schema={buildBreadcrumbsSchema([
            { name: 'Home', path: '/' },
            { name: 'Contact Us', path: '/contact' },
          ])}
        />
      )}
      <div className={`page-heading ${isCheckout ? 'page-heading--checkout' : 'page-heading--contact'}`}>
        <p className="eyebrow">{isCheckout ? CONTACT.checkout.eyebrow : CONTACT.eyebrow}</p>
        <h1>{isCheckout ? CONTACT.checkout.title : CONTACT.title}</h1>
        {isCheckout && <p className="checkout-head-sub">Complete your order securely</p>}
        {!isCheckout && <p className="page-heading-sub">{CONTACT.subtitle}</p>}
      </div>

      {isCheckout && (
        <nav className="checkout-progress" aria-label="Checkout progress">
          <ol className="checkout-progress-list">
            <li className="checkout-progress-step is-complete">
              <span className="checkout-progress-marker">1</span>
              <span className="checkout-progress-label">Delivery Details</span>
            </li>
            <li className="checkout-progress-step is-active">
              <span className="checkout-progress-marker">2</span>
              <span className="checkout-progress-label">Payment</span>
            </li>
            <li className="checkout-progress-step">
              <span className="checkout-progress-marker">3</span>
              <span className="checkout-progress-label">Confirmation</span>
            </li>
          </ol>
        </nav>
      )}

      {isCheckout ? (
        <div className="container contact-layout contact-layout--checkout">
          {/* Two-column grid: Delivery Information (left) + Order Summary (right) */}
          <div className="checkout-grid">
            {/* LEFT — Delivery Information card */}
            <div className="contact-form-col">
              <div className="checkout-card">
                <div className="checkout-card-head">
                  <span className="checkout-card-head-icon" aria-hidden="true">
                    <UserIcon size={18} />
                  </span>
                  <h2>Delivery Information</h2>
                </div>

                <form id="checkout-form" className="contact-form checkout-form" onSubmit={handleSubmit} noValidate>
                  <div className="form-row form-row--2">
                    <div className="form-field">
                      <label htmlFor="name">
                        Full Name <span className="required-star">*</span>
                      </label>
                      <input
                        id="name"
                        name="name"
                        placeholder="Enter your full name"
                        autoComplete="name"
                        value={form.name}
                        onChange={handleChange}
                        required
                      />
                      {fieldErrors.name && <p className="field-hint field-hint--error">{fieldErrors.name}</p>}
                    </div>
                    <div className="form-field">
                      <label htmlFor="email">
                        Email Address <span className="required-star">*</span>
                      </label>
                      <input
                        id="email"
                        name="email"
                        type="email"
                        autoComplete="email"
                        placeholder="you@example.com"
                        value={form.email}
                        onChange={handleChange}
                        required
                      />
                      {fieldErrors.email && <p className="field-hint field-hint--error">{fieldErrors.email}</p>}
                    </div>
                  </div>

                  <div className="form-field">
                    <label htmlFor="phone">
                      Phone Number <span className="required-star">*</span>
                      <span className="visually-hidden"> (Indian country code +91 is included)</span>
                    </label>
                    <div className="phone-field-row">
                      <span className="phone-prefix" aria-hidden="true">+91</span>
                      <input
                        id="phone"
                        name="phone"
                        type="tel"
                        inputMode="numeric"
                        maxLength={10}
                        autoComplete="tel-national"
                        pattern="[0-9]{10}"
                        className="phone-national-input"
                        placeholder="9876543210"
                        value={form.phone}
                        onChange={handlePhoneChange}
                        onBlur={() => setPhoneTouched(true)}
                        aria-invalid={showPhoneError || undefined}
                        aria-describedby={showPhoneError ? 'phone-error' : undefined}
                        required
                      />
                    </div>
                    {showPhoneError && (
                      <p className="field-hint field-hint--error" id="phone-error">
                        {fieldErrors.phone || 'Enter a valid 10-digit mobile number.'}
                      </p>
                    )}
                  </div>

                  <div className="form-field">
                    <label htmlFor="house">
                      House No. &amp; Floor <span className="required-star">*</span>
                    </label>
                    <input
                      id="house"
                      name="house"
                      placeholder="House No. & Floor"
                      value={form.house}
                      onChange={handleChange}
                      required
                    />
                    {fieldErrors.house && <p className="field-hint field-hint--error">{fieldErrors.house}</p>}
                  </div>

                  <div className="form-field">
                    <label htmlFor="building">
                      Building &amp; Block No. <span className="optional-tag">(Optional)</span>
                    </label>
                    <input
                      id="building"
                      name="building"
                      placeholder="Building & Block No. (Optional)"
                      value={form.building}
                      onChange={handleChange}
                    />
                  </div>

                  <div className="form-field">
                    <label htmlFor="landmark">
                      Landmark &amp; Area Name <span className="optional-tag">(Optional)</span>
                    </label>
                    <input
                      id="landmark"
                      name="landmark"
                      placeholder="Landmark & Area Name (Optional)"
                      value={form.landmark}
                      onChange={handleChange}
                    />
                  </div>

                  <div className="form-row form-row--2">
                    <div className="form-field">
                      <label htmlFor="pincode">
                        Pincode <span className="required-star">*</span>
                      </label>
                      <div className="pincode-input-row">
                        <input
                          id="pincode"
                          name="pincode"
                          type="text"
                          inputMode="numeric"
                          maxLength={6}
                          autoComplete="postal-code"
                          placeholder="600001"
                          value={form.pincode}
                          onChange={handlePincodeChange}
                          onBlur={handlePincodeBlur}
                          className={pinInfo.status === 'found' ? 'is-fetched' : ''}
                          required
                        />
                        {pinInfo.status === 'found' && (
                          <span className="pincode-ok" aria-hidden="true">
                            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                              <path d="m5 12.5 4.5 4.5L19 7.5" />
                            </svg>
                          </span>
                        )}
                        {pinInfo.status === 'loading' && <span className="pincode-spinner" aria-hidden="true" />}
                      </div>
                      {fieldErrors.pincode && (
                        <p className="field-hint field-hint--error">{fieldErrors.pincode}</p>
                      )}
                      {pinInfo.status === 'loading' && (
                        <p className="field-hint" role="status">Finding location…</p>
                      )}
                      {pinInfo.status === 'found' && (
                        <div className="pincode-result">
                          <p className="pincode-location">
                            <span className="pincode-check" aria-hidden="true">✓</span>{' '}
                            {pinInfo.city}, {pinInfo.state}
                          </p>
                          {pinInfo.localities.length > 1 && (
                            <label className="pincode-locality-label" htmlFor="pincode-locality">
                              Locality / Post Office
                            </label>
                          )}
                          {pinInfo.localities.length > 1 && (
                            <select
                              id="pincode-locality"
                              className="pincode-locality-select"
                              value={pinInfo.locality}
                              onChange={handleLocalityChange}
                            >
                              <option value="">Select locality</option>
                              {pinInfo.localities.map((l, i) => (
                                <option key={`${l.name}-${i}`} value={l.name}>{l.name}</option>
                              ))}
                            </select>
                          )}
                        </div>
                      )}
                      {pinInfo.status === 'error' && (
                        <p className="field-hint field-hint--error">
                          {pinInfo.error}
                          {!pinInfo.pinNotFound && (
                            <button type="button" className="pincode-retry" onClick={retryPincode}>
                              Retry
                            </button>
                          )}
                        </p>
                      )}
                    </div>

                    <div className="form-field">
                      <label htmlFor="city">
                        City <span className="required-star">*</span>
                      </label>
                      <input
                        id="city"
                        name="city"
                        placeholder={pinInfo.status === 'loading' ? 'Fetching city…' : 'Enter city'}
                        autoComplete="address-level2"
                        value={form.city}
                        onChange={handleChange}
                        readOnly={pinInfo.status === 'found'}
                        className={`checkout-city-input${pinInfo.status === 'found' ? ' is-fetched' : ''}`}
                        aria-describedby={pinInfo.status === 'loading' || pinInfo.status === 'found' ? 'city-status' : undefined}
                        required
                      />
                      {fieldErrors.city && <p className="field-hint field-hint--error">{fieldErrors.city}</p>}
                      {pinInfo.status === 'loading' && (
                        <p className="field-hint" id="city-status" role="status">Fetching city…</p>
                      )}
                      {pinInfo.status === 'found' && (
                        <p className="field-hint city-fetched" id="city-status">✓ Auto-filled from pincode</p>
                      )}
                    </div>
                  </div>

                  <div className="form-field">
                    <label id="address-label-title">Add address label</label>
                    <div className="address-label-row" role="radiogroup" aria-labelledby="address-label-title">
                      {[
                        { key: 'Home', icon: <HomeIcon size={15} /> },
                        { key: 'Work', icon: <BuildingIcon size={15} /> },
                        { key: 'Other', icon: <MapPinIcon size={15} /> },
                      ].map((opt) => (
                        <button
                          key={opt.key}
                          type="button"
                          className={`address-label-chip${form.addressLabel === opt.key ? ' is-active' : ''}`}
                          onClick={() => setForm((f) => ({ ...f, addressLabel: opt.key }))}
                          aria-pressed={form.addressLabel === opt.key}
                        >
                          {opt.icon} {opt.key}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="form-field">
                    <label htmlFor="message">Message <span className="optional-tag">(Optional)</span></label>
                    <textarea
                      id="message"
                      name="message"
                      rows={3}
                      placeholder="Add any special instructions for delivery..."
                      value={form.message}
                      onChange={handleChange}
                    />
                  </div>

                  {/* Payment Method — an advance payment is REQUIRED to confirm
                      the order. There is no payment gateway: no QR, no UPI ID
                      screen, no card form. The order is created with
                      payment_status 'Pending' and staff confirm payment after
                      sharing instructions. UPI (the method for the advance
                      payment) is shown but currently unavailable — the
                      'Advance Payment' requirement is the only selectable
                      option. */}
                  <div
                    className="checkout-payment"
                    role="radiogroup"
                    aria-labelledby="checkout-payment-title"
                    onKeyDown={handlePaymentKeyDown}
                  >
                    <div className="checkout-payment-head">
                      <span className="checkout-section-num" aria-hidden="true">2</span>
                      <h3 className="checkout-payment-title" id="checkout-payment-title">Payment Method</h3>
                    </div>
                    <div className="checkout-payment-options">
                      <button
                        type="button"
                        role="radio"
                        aria-checked={paymentMethod === 'cod'}
                        data-method="cod"
                        className={`checkout-payment-option${paymentMethod === 'cod' ? ' is-selected' : ''}`}
                        onClick={() => setPaymentMethod('cod')}
                      >
                        <span className="checkout-payment-radio" aria-hidden="true" />
                        <span className="checkout-payment-icon" aria-hidden="true">
                          <CashOnDeliveryIcon size={21} />
                        </span>
                        <span className="checkout-payment-option-body">
                          <strong>Advance Payment</strong>
                          <span>Pay the required amount in advance to confirm your order</span>
                        </span>
                      </button>
                      <button
                        type="button"
                        role="radio"
                        aria-checked={false}
                        data-method="upi"
                        disabled
                        tabIndex={-1}
                        className="checkout-payment-option is-disabled"
                      >
                        <span className="checkout-payment-radio" aria-hidden="true" />
                        <span className="checkout-payment-icon" aria-hidden="true">
                          <UpiIcon size={21} />
                        </span>
                        <span className="checkout-payment-option-body">
                          <strong>
                            UPI / Online Payment
                            <span className="checkout-payment-unavailable">Currently unavailable</span>
                          </strong>
                          <span>Pay securely using UPI, Cards, Net Banking etc.</span>
                        </span>
                      </button>
                    </div>
                    <p className="checkout-payment-note">
                      An advance payment is required to confirm your order.
                      Payment instructions will be provided after you place the order.
                    </p>
                  </div>

                  {error && <p className="contact-error">{error}</p>}

                  <button className="btn btn-primary checkout-submit" type="submit" disabled={submitting}>
                    <LockIcon size={15} /> {submitting ? 'Placing Order…' : 'Place Order'}
                  </button>
                  <p className="checkout-legal-links">
                    <Link to="/privacy-policy">Privacy &amp; Data Protection</Link>
                    <span aria-hidden="true">·</span>
                    <Link to="/terms">Terms of Service</Link>
                    <span aria-hidden="true">·</span>
                    <Link to="/shipping-returns">Shipping &amp; Returns</Link>
                  </p>
                </form>
              </div>
            </div>

            {/* RIGHT — Order Summary card (static, stays in its column) */}
            <div className="checkout-summary-col">
              <div className="order-summary">
                <h3>Order Summary</h3>
                <div className="order-summary-divider" aria-hidden="true" />
                <div className="order-summary-items">
                  {checkout.checkoutItems.map((item, i) => (
                    <OrderSummaryItem
                      key={`${item.product_id ?? item.id}-${item.variant_id ?? ''}-${i}`}
                      item={item}
                    />
                  ))}
                </div>
                <div className="order-summary-row">
                  <span>Subtotal</span>
                  <span>₹{checkoutSubtotal.toLocaleString('en-IN')}</span>
                </div>
                <div className="order-summary-row">
                  <span>Delivery / Transport</span>
                  <span className="order-summary-delivery">To be confirmed</span>
                </div>
                <div className="order-summary-row order-summary-note">
                  <span>Transport Charges are Excluded</span>
                </div>
                <div className="order-summary-row order-summary-total">
                  <span>Total</span>
                  <span>₹{checkout.total.toLocaleString('en-IN')}</span>
                </div>
                <Link to="/cart" className="checkout-return-link">
                  <span className="checkout-return-arrow" aria-hidden="true">←</span> Return to Cart
                </Link>
              </div>
            </div>
          </div>

        </div>
      ) : (
        <div className="container contact-layout contact-layout--page">
          <div className="contact-form-col">
            {result?.sent && (
              <div className="contact-toast" role="status">
                <strong>✓ Message sent successfully.</strong>
                <p>Thank you for contacting us. We'll get back to you soon.</p>
              </div>
            )}

            {!result && (
              <form
                className="contact-form contact-form--page"
                onSubmit={handleSubmit}
                noValidate
                aria-label="Contact form"
              >
                <h2 className="contact-form-title">Get in Touch</h2>

                <div className="form-field">
                  <label htmlFor="contact-name">
                    Name <span className="required-star">*</span>
                  </label>
                  <input
                    id="contact-name"
                    name="name"
                    placeholder="Enter your name"
                    autoComplete="name"
                    value={form.name}
                    onChange={handleChange}
                    required
                  />
                  {fieldErrors.name && <p className="field-hint field-hint--error">{fieldErrors.name}</p>}
                </div>

                <div className="form-field">
                  <label htmlFor="contact-email">
                    Email <span className="required-star">*</span>
                  </label>
                  <input
                    id="contact-email"
                    name="email"
                    type="email"
                    placeholder="you@example.com"
                    autoComplete="email"
                    value={form.email}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="form-field">
                  <label htmlFor="contact-phone">
                    Phone Number <span className="required-star">*</span>
                  </label>
                  <div className="phone-field-row">
                    <span className="phone-prefix" aria-hidden="true">+91</span>
                    <input
                      id="contact-phone"
                      name="phone"
                      type="tel"
                      inputMode="numeric"
                      maxLength={10}
                      autoComplete="tel-national"
                      className="phone-national-input"
                      placeholder="9876543210"
                      value={form.phone}
                      onChange={handlePhoneChange}
                      required
                    />
                  </div>
                  {fieldErrors.phone && (
                    <p className="field-hint field-hint--error" id="contact-phone-error">
                      {fieldErrors.phone}
                    </p>
                  )}
                </div>

                <div className="form-field">
                  <label htmlFor="contact-message">
                    Message <span className="required-star">*</span>
                  </label>
                  <textarea
                    id="contact-message"
                    name="message"
                    rows={4}
                    placeholder="How can we help you?"
                    value={form.message}
                    onChange={handleChange}
                    required
                  />
                </div>

                {error && <p className="contact-error">{error}</p>}

                <button
                  className="btn btn-primary contact-submit"
                  type="submit"
                  disabled={submitting}
                >
                  {submitting ? 'Sending…' : 'Send Message'}
                </button>
              </form>
            )}
          </div>

          <div className="contact-info-col">
            <div className="contact-info-card">
              <h2 className="contact-info-title">{CONTACT.info.title}</h2>

              <ul className="contact-info-list">
                <li className="contact-info-item">
                  <span className="contact-info-icon" aria-hidden="true">
                    <PhoneIcon size={17} />
                  </span>
                  <span className="contact-info-label">{CONTACT.info.phoneLabel}</span>
                  <a
                    className="contact-info-value contact-info-link"
                    href={`tel:${SHOP.phoneTel}`}
                  >
                    {SHOP.phoneDisplay}
                  </a>
                </li>
                <li className="contact-info-item">
                  <span className="contact-info-icon" aria-hidden="true">
                    <MailIcon size={17} />
                  </span>
                  <span className="contact-info-label">{CONTACT.info.emailLabel}</span>
                  <a
                    className="contact-info-value contact-info-link"
                    href={`mailto:${BUSINESS.email}`}
                  >
                    {BUSINESS.email}
                  </a>
                </li>
                <li className="contact-info-item">
                  <span className="contact-info-icon" aria-hidden="true">
                    <MapPinIcon size={17} />
                  </span>
                  <span className="contact-info-label">{CONTACT.info.addressLabel}</span>
                  <span className="contact-info-value">{BUSINESS.address}</span>
                </li>
              </ul>

              {/* Real Arees Attars location — interactive Google Maps embed.
                  The q= query pins the business address so the marker lands on
                  the actual shop, not the centre of Chennai. */}
              <div className="contact-map">
                <iframe
                  src={BUSINESS.mapEmbedUrl}
                  title="Arees Attars Chennai Location"
                  loading="lazy"
                  allowFullScreen
                  referrerPolicy="no-referrer-when-downgrade"
                />
                <a
                  className="contact-map-link"
                  href={BUSINESS.mapDirectionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Get Directions <span className="contact-map-link-arrow" aria-hidden="true">→</span>
                </a>
              </div>
            </div>
          </div>

        </div>
      )}
    </div>
  )
}
