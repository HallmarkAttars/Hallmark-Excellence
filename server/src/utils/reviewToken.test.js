// Unit tests for signed order-review tokens (no DB/Express required).

import { describe, expect, it } from 'vitest'
import { createReviewToken, verifyReviewToken, buildReviewUrl } from './reviewToken'

const SECRET = 'test-jwt-secret-key'

describe('createReviewToken & verifyReviewToken', () => {
  it('verifies a valid token round-trip with normalized inputs', () => {
    const token = createReviewToken({
      orderNumber: '#ord-592546',
      phone: '+91 98765 43210',
      secret: SECRET,
    })
    expect(token).toMatch(/^[A-Za-z0-9_-]{16,128}$/)
    expect(
      verifyReviewToken({
        token,
        orderNumber: 'ORD-592546',
        phone: '9876543210',
        secret: SECRET,
      })
    ).toBe(true)
  })

  it('rejects wrong order number, wrong phone, tampered token, or wrong secret', () => {
    const token = createReviewToken({
      orderNumber: 'ORD-592546',
      phone: '+919876543210',
      secret: SECRET,
    })
    expect(verifyReviewToken({ token, orderNumber: 'ORD-592547', phone: '+919876543210', secret: SECRET })).toBe(false)
    expect(verifyReviewToken({ token, orderNumber: 'ORD-592546', phone: '+919876543211', secret: SECRET })).toBe(false)
    expect(verifyReviewToken({ token: `${token.slice(0, -1)}A`, orderNumber: 'ORD-592546', phone: '+919876543210', secret: SECRET })).toBe(false)
    expect(verifyReviewToken({ token, orderNumber: 'ORD-592546', phone: '+919876543210', secret: 'other-secret' })).toBe(false)
  })

  it('returns empty string / false when secret, phone, or orderNumber is missing', () => {
    expect(createReviewToken({ orderNumber: 'ORD-592546', phone: '9876543210', secret: '' })).toBe('')
    expect(createReviewToken({ orderNumber: 'ORD-592546', phone: '', secret: SECRET })).toBe('')
    expect(createReviewToken({ orderNumber: '', phone: '9876543210', secret: SECRET })).toBe('')
    expect(verifyReviewToken({ token: '', orderNumber: 'ORD-592546', phone: '9876543210', secret: SECRET })).toBe(false)
  })
})

describe('buildReviewUrl', () => {
  it('builds a signed deep-link when secret and phone are present', () => {
    const url = buildReviewUrl({
      baseUrl: 'https://www.areesperfumes.in/',
      orderNumber: '#ord-592546',
      phone: '+919876543210',
      secret: SECRET,
    })
    const parsed = new URL(url)
    expect(parsed.origin).toBe('https://www.areesperfumes.in')
    expect(parsed.pathname).toBe('/track-order')
    expect(parsed.searchParams.get('order_id')).toBe('ORD-592546')
    expect(parsed.searchParams.get('review')).toBe('1')
    expect(parsed.searchParams.get('rt')).toBeTruthy()
  })

  it('falls back cleanly without rt when secret or phone is missing', () => {
    const url = buildReviewUrl({
      baseUrl: 'https://www.areesperfumes.in',
      orderNumber: 'ORD-592546',
      phone: '',
      secret: SECRET,
    })
    expect(url).toBe('https://www.areesperfumes.in/track-order?order_id=ORD-592546&review=1')
  })

  it('returns empty string when baseUrl or orderNumber is missing', () => {
    expect(buildReviewUrl({ baseUrl: '', orderNumber: 'ORD-592546', phone: '9876543210', secret: SECRET })).toBe('')
    expect(buildReviewUrl({ baseUrl: 'https://www.areesperfumes.in', orderNumber: '', phone: '9876543210', secret: SECRET })).toBe('')
  })
})
