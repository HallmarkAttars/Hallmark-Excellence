import { SHOP, WHOLESALE_CONTACT } from '../data/content'
import { trackEvent } from './analytics'
import posthog from '../posthog'

// Retail and wholesale both use the same public WhatsApp number; the
// prefilled messages stay separate so each enquiry reaches the right queue.
export const WHATSAPP_NUMBER = SHOP.phoneTel.replace(/\D/g, '')
export const WHOLESALE_WHATSAPP_NUMBER = WHOLESALE_CONTACT.phoneTel.replace(/\D/g, '')

export const DEFAULT_WHATSAPP_MESSAGE =
  'Hello Arees Perfumes - I would like to ask about attars, oud and perfume oils. Please help me with availability and delivery.'

export const DEFAULT_WHOLESALE_WHATSAPP_MESSAGE =
  'Hello Hikma Exports - I am interested in wholesale/bulk attar supply. Please share the price list and MOQ.'

export function buildWhatsAppUrl(
  message = DEFAULT_WHATSAPP_MESSAGE,
  number = WHATSAPP_NUMBER
) {
  const text = String(message ?? '').trim() || DEFAULT_WHATSAPP_MESSAGE
  return `https://wa.me/${number}?text=${encodeURIComponent(text)}`
}

export function buildWholesaleWhatsAppUrl(
  message = DEFAULT_WHOLESALE_WHATSAPP_MESSAGE
) {
  return buildWhatsAppUrl(message, WHOLESALE_WHATSAPP_NUMBER)
}

export const ORDER_WHATSAPP_OPTIONS = [
  { id: 'confirm_upi', label: 'Confirm Order & Get UPI Payment Details' },
  { id: 'delivery', label: 'Ask Delivery / Transport Charges' },
  { id: 'gst_bulk', label: 'Request GST Invoice / Bulk Discount' },
]

// Build an ASCII-safe, privacy-minimal prefilled WhatsApp order message.
// Never includes email, phone, or street address in the URL query string.
export function buildOrderWhatsAppMessage({
  optionLabel = ORDER_WHATSAPP_OPTIONS[0].label,
  orderNumber = '',
  customerName = '',
  items = [],
  orderTotal = 0,
  paymentMethod = 'Advance Payment',
  orderStatus = 'Pending',
} = {}) {
  const safeItems = Array.isArray(items) ? items : []
  const itemLines = safeItems.slice(0, 12).map((it) => {
    const qty = Math.max(1, Number(it?.quantity ?? it?.qty ?? 1))
    const variant = String(
      it?.variantLabel || it?.display_label || it?.variant_name || it?.variant || ''
    ).trim()
    const hasLineTotal = it?.totalPrice != null || it?.total_price != null
    const raw = Number(it?.totalPrice ?? it?.total_price ?? it?.price ?? 0)
    const line = Math.round(Number.isFinite(raw) ? raw * (hasLineTotal ? 1 : qty) : 0)
    const name = String(it?.name || it?.product_name || 'Item').trim()
    return `- ${name}${variant ? ` (${variant})` : ''} x ${qty} - Rs.${line.toLocaleString('en-IN')}`
  })
  if (safeItems.length > 12) {
    itemLines.push(`- +${safeItems.length - 12} more item(s)`)
  }

  const totalNum = Number(orderTotal)
  const totalText = Number.isFinite(totalNum) ? totalNum.toLocaleString('en-IN') : '0'
  const lines = [
    'Hello Arees Perfumes,',
    '',
    `Option: ${String(optionLabel || ORDER_WHATSAPP_OPTIONS[0].label).trim()}`,
    `Order ID: #${String(orderNumber || 'NA').trim()}`,
    `Customer: ${String(customerName || 'Customer').trim()}`,
  ]
  if (itemLines.length > 0) {
    lines.push('Items:', ...itemLines)
  }
  lines.push(
    `Subtotal: Rs.${totalText}`,
    'Delivery: To be confirmed',
    `Payment: ${paymentMethod} (${orderStatus})`,
    '',
    'Please share payment & dispatch details.'
  )
  return lines.join('\n')
}

export const WHATSAPP_URL = buildWhatsAppUrl()
export const WHOLESALE_WHATSAPP_URL = buildWholesaleWhatsAppUrl()

// GA4 generate_lead — opening a WhatsApp chat is a primary enquiry CTA
// (header, footer, product pages, and the wholesale desk).
export function trackWhatsAppLead(source) {
  trackEvent('generate_lead', { channel: 'whatsapp', source })
  posthog.capture('whatsapp_lead_started', { source })
}
