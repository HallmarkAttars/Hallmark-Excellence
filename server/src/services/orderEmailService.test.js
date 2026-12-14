// Unit tests for Delivered email HTML/params & safe skipping behavior.

import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import {
  buildOrderEmailParams,
  buildDeliveredEmailHtml,
  buildDeliveredEmailText,
  sendOrderStatusEmail,
} from './orderEmailService'

const ENV_KEYS = [
  'BREVO_API_KEY',
  'BREVO_ORDER_DELIVERED_TEMPLATE_ID',
  'FRONTEND_URL',
  'STOREFRONT_URL',
  'JWT_SECRET',
  'GOOGLE_REVIEW_URL',
]

let saved = {}

beforeEach(() => {
  saved = {}
  for (const k of ENV_KEYS) saved[k] = process.env[k]
  process.env.FRONTEND_URL = 'https://www.areesperfumes.in'
  process.env.JWT_SECRET = 'test-secret-key'
  delete process.env.BREVO_API_KEY
  delete process.env.BREVO_ORDER_DELIVERED_TEMPLATE_ID
  delete process.env.GOOGLE_REVIEW_URL
})

afterEach(() => {
  for (const k of ENV_KEYS) {
    if (saved[k] === undefined) delete process.env[k]
    else process.env[k] = saved[k]
  }
})

const ORDER = {
  order_number: 'ORD-592546',
  order_status: 'Delivered',
  total: 1450,
  created_at: '2026-10-01T10:00:00Z',
  notes: JSON.stringify({
    customer_name: 'Fathima <script>alert(1)</script>',
    email: 'fathima@example.com',
    phone: '+919876543210',
    items: [
      { product_name: 'Royal Oud & Musk', variant_label: '8ml', quantity: 2, unit_price: 725 },
    ],
  }),
}

describe('buildOrderEmailParams (review links)', () => {
  it('builds signed reviewUrl and Hikma Exports googleReviewUrl', () => {
    const params = buildOrderEmailParams(ORDER)
    expect(params.reviewUrl).toContain('https://www.areesperfumes.in/track-order?order_id=ORD-592546&review=1&rt=')
    expect(params.review_url).toBe(params.reviewUrl)
    expect(params.googleReviewUrl).toContain('placeid=ChIJa5hHrcdvUjoRdEjj7LYXrvs')
    expect(params.google_review_url).toBe(params.googleReviewUrl)
  })
})

describe('buildDeliveredEmailHtml & buildDeliveredEmailText', () => {
  it('escapes HTML, includes both review CTAs, and obeys Chennai-only wording', () => {
    const params = buildOrderEmailParams(ORDER)
    const html = buildDeliveredEmailHtml(params)
    const text = buildDeliveredEmailText(params)

    expect(html).not.toContain('<script>')
    expect(html).toContain('&lt;script&gt;')
    expect(html).toContain('Rate Your Order')
    expect(html).toContain('Review Hikma Exports on Google')
    expect(html).toContain('Royal Oud &amp; Musk')
    expect(html).not.toMatch(/Moore Street|Mannadi/i)
    expect(text).toContain(params.reviewUrl)
    expect(text).toContain(params.googleReviewUrl)
  })
})

describe('sendOrderStatusEmail (Delivered)', () => {
  it('skips when status did not change', async () => {
    const res = await sendOrderStatusEmail({ order: ORDER, oldStatus: 'Delivered', newStatus: 'Delivered' })
    expect(res).toMatchObject({ status: 'skipped' })
  })

  it('skips when customer email is missing or invalid', async () => {
    const res = await sendOrderStatusEmail({
      order: { ...ORDER, notes: JSON.stringify({ phone: '+919876543210' }) },
      oldStatus: 'Shipped',
      newStatus: 'Delivered',
    })
    expect(res).toMatchObject({ status: 'skipped', reason: 'No valid customer email' })
  })

  it('skips gracefully without throwing when BREVO_API_KEY is missing', async () => {
    const res = await sendOrderStatusEmail({
      order: ORDER,
      oldStatus: 'Shipped',
      newStatus: 'Delivered',
    })
    expect(res).toMatchObject({ status: 'skipped', reason: 'BREVO_API_KEY not configured' })
  })
})
