// Zero-dependency helpers for the SEO workflow guards and self-test.
// These are deterministic checks, not a substitute for owner approval.

function tokens(text) {
  return new Set(
    String(text || '')
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, ' ')
      .split(/\s+/)
      .filter(Boolean)
  )
}

function jaccard(a, b) {
  const A = tokens(a)
  const B = tokens(b)
  if (!A.size || !B.size) return 0
  let shared = 0
  for (const t of A) if (B.has(t)) shared++
  return shared / (A.size + B.size - shared)
}

function nearDuplicate(a, b, threshold = 0.8) {
  const left = `${a.title || ''} ${a.body || ''}`
  const right = `${b.title || ''} ${b.body || ''}`
  return jaccard(left, right) >= threshold
}

const CLAIM_TERMS = [
  'alcohol-free', 'alcohol free', 'natural', 'halal', 'skin-safe', 'skin safe',
  'long-lasting', 'long lasting', 'cures', 'treats', 'medical', 'dermatologist',
]

function validateDraft(draft, catalogue) {
  const violations = []
  const text = [draft.title, draft.meta, draft.body].filter(Boolean).join('\n')
  const products = catalogue && typeof catalogue === 'object' ? Object.values(catalogue) : []

  if (!draft.sources || (Array.isArray(draft.sources) && draft.sources.length === 0)) {
    violations.push('RULE1: missing Sources block')
  }

  const amounts = text.match(/₹\s?\d+/g) || []
  for (const amount of amounts) {
    const value = Number(amount.replace(/[^\d]/g, ''))
    const known = products.some((p) => Number(p.price) === value)
    if (!known) violations.push(`RULE1: unverified price ${amount}`)
  }

  for (const term of CLAIM_TERMS) {
    const pattern = new RegExp(`\\b${term.replace(/[-\s]/g, '[-\\s]')}\\b`, 'i')
    if (!pattern.test(text)) continue
    const confirmed = products.some(
      (p) => Array.isArray(p.confirmedClaims) && p.confirmedClaims.includes(term)
    )
    if (!confirmed) violations.push(`RULE2: unconfirmed claim "${term}"`)
  }

  return { ok: violations.length === 0, violations }
}

function canPublish(row, state) {
  if (!row) return { ok: false, reason: 'no page-plan row' }
  if (row.status !== 'review_passed') return { ok: false, reason: 'status is not review_passed' }
  if (state && state.dry_run) return { ok: false, reason: 'dry-run mode' }
  const approvals = (state && state.approvals) || []
  const approved = approvals.some((a) => a.id === row.id && a.action === 'publish')
  if (!approved) return { ok: false, reason: 'no owner approval for this id' }
  return { ok: true, reason: 'approved' }
}

function paidAllowed(state, amount = 0) {
  const settings = (state && state.paid_service) || {}
  if (settings.enabled !== true) return { ok: false, reason: 'paid service disabled' }
  const limit = Number(settings.monthly_limit_inr) || 0
  if (limit <= 0) return { ok: false, reason: 'monthly limit is 0' }
  if ((Number(settings.spent_inr) || 0) + Number(amount) > limit) {
    return { ok: false, reason: 'request exceeds monthly limit' }
  }
  return { ok: true, reason: 'within limit' }
}

function isDuplicateWork(state, kind, id) {
  const processed = (state && state.processed) || {}
  return (processed[kind] || []).includes(id)
}

function credentialStatus(paths) {
  return paths.map((p) => {
    const exists = fs.existsSync(p)
    return { path: p, exists, status: exists ? 'PRESENT' : 'MISSING' }
  })
}

function secretScan(text) {
  const patterns = [
    /-----BEGIN [A-Z ]*PRIVATE KEY-----/,
    /"client_secret"\s*:/i,
    /"private_key"\s*:/i,
    /\bAIza[0-9A-Za-z_-]{20,}\b/,
    /\bsk-[A-Za-z0-9_-]{20,}\b/,
  ]
  return patterns.filter((p) => p.test(String(text || ''))).map((p) => p.source)
}

const fs = require('fs')
module.exports = {
  nearDuplicate, validateDraft, canPublish, paidAllowed,
  isDuplicateWork, credentialStatus, secretScan,
}
