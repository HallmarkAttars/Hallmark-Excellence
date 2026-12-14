// Signed, stateless order-review tokens (HMAC-SHA256) used to authenticate
// one-tap review links in Delivered emails without exposing phone/email PII in
// the URL. Pure Node crypto + reviewValidation normalizers (no DB/Express).

const crypto = require('crypto')
const { normalizeOrderId, normalizeStoredPhone } = require('./reviewValidation')

const TOKEN_PREFIX = 'order-review:v1'

/**
 * Generates an HMAC-SHA256 base64url token bound to orderNumber and stored phone.
 * Returns '' if any required input is missing.
 */
function createReviewToken({ orderNumber, phone, secret } = {}) {
  const normOrder = normalizeOrderId(orderNumber)
  const normPhone = normalizeStoredPhone(phone)
  const key = secret != null ? String(secret) : ''
  if (!normOrder || !normPhone || !key) return ''

  return crypto
    .createHmac('sha256', key)
    .update(`${TOKEN_PREFIX}|${normOrder}|${normPhone}`)
    .digest('base64url')
}

/**
 * Constant-time verification of a review token against an orderNumber + stored phone.
 */
function verifyReviewToken({ token, orderNumber, phone, secret } = {}) {
  const expected = createReviewToken({ orderNumber, phone, secret })
  const actual = token != null ? String(token).trim() : ''
  if (!actual || !expected) return false

  const actualBuf = Buffer.from(actual, 'utf8')
  const expectedBuf = Buffer.from(expected, 'utf8')
  if (actualBuf.length !== expectedBuf.length) return false
  return crypto.timingSafeEqual(actualBuf, expectedBuf)
}

/**
 * Builds the storefront tracking deep-link with review intent and optional signed token.
 */
function buildReviewUrl({ baseUrl, orderNumber, phone, secret } = {}) {
  const base = String(baseUrl || '').trim().replace(/\/+$/, '')
  const normOrder = normalizeOrderId(orderNumber)
  if (!base || !normOrder) return ''

  let url = `${base}/track-order?order_id=${encodeURIComponent(normOrder)}&review=1`
  const tok = createReviewToken({ orderNumber: normOrder, phone, secret })
  if (tok) {
    url += `&rt=${encodeURIComponent(tok)}`
  }
  return url
}

module.exports = {
  createReviewToken,
  verifyReviewToken,
  buildReviewUrl,
}
