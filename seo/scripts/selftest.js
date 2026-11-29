// Phase 5 self-test with clearly labelled SAMPLE data. No network, no secrets.
// Usage: node seo/scripts/selftest.js

const fs = require('fs')
const path = require('path')
const lib = require('./lib')

let passed = 0
let failed = 0
let skipped = 0

function check(name, condition, detail) {
  if (condition) {
    passed++
    console.log(`PASS  ${name}`)
  } else {
    failed++
    console.log(`FAIL  ${name}${detail ? ' — ' + detail : ''}`)
  }
}

function sampleState(overrides = {}) {
  return Object.assign({
    dry_run: true,
    paid_service: { enabled: false, monthly_limit_inr: 0, spent_inr: 0 },
    approvals: [],
    processed: { pages: [], emails: [], paid_requests: [] },
  }, overrides)
}

// SAMPLE catalogue: one known product, ₹240, no confirmed claims.
const catalogue = {
  'SAMPLE-1': { name: 'Sumaiya SAMPLE', price: 240, confirmedClaims: [] },
}

// 1. Reject an invented price / unsupported claim.
const badDraft = {
  title: 'SAMPLE Attar',
  meta: 'A natural, alcohol-free attar from ₹999',
  body: 'Long-lasting and skin-safe. Prices from ₹999.',
  sources: ['SAMPLE catalogue'],
}
const bad = lib.validateDraft(badDraft, catalogue)
check('rejects invented price (₹999 not in catalogue)',
  bad.violations.some((v) => v.includes('unverified price ₹999')), bad.violations.join('; '))

check('rejects unsupported alcohol-free / natural / long-lasting / skin-safe claims',
  ['alcohol-free', 'natural', 'long-lasting', 'skin-safe'].every((term) =>
    bad.violations.some((v) => v.includes(term))), bad.violations.join('; '))

const goodDraft = {
  title: 'SAMPLE Attar guide',
  meta: 'How to choose an attar — from ₹240',
  body: 'Compare families and ask the shop for current stock.',
  sources: ['SAMPLE catalogue'],
}
const good = lib.validateDraft(goodDraft, catalogue)
check('accepts verified price with sources', good.ok, good.violations.join('; '))

// 2. Reject two near-identical pages.
const pageA = {
  title: 'Best attar for gifting in Chennai',
  body: 'A short guide to choosing an attar gift for friends and family in Chennai.',
}
const pageB = {
  title: 'Best attar for gifting in Chennai',
  body: 'A short guide to choosing an attar gift for friends and family in Chennai.',
}
check('rejects two near-identical pages', lib.nearDuplicate(pageA, pageB) === true)

const pageC = {
  title: 'Wholesale attar minimum order terms',
  body: 'How bulk buyers confirm MOQ, lead time and documents with the Chennai desk.',
}
check('accepts genuinely distinct pages', lib.nearDuplicate(pageA, pageC) === false)

// 3. Block publishing without approval, including in dry-run.
const row = { id: 'SAMPLE-1', status: 'review_passed' }
check('blocks publish without approval', lib.canPublish(row, sampleState()).ok === false)
check('blocks publish in dry-run even with approval',
  lib.canPublish(row, sampleState({
    approvals: [{ id: 'SAMPLE-1', action: 'publish' }],
  })).ok === false)
check('allows publish only when approved and not dry-run',
  lib.canPublish(row, sampleState({
    dry_run: false,
    approvals: [{ id: 'SAMPLE-1', action: 'publish' }],
  })).ok === true)

// 4. Block paid calls at limit 0.
check('blocks paid call when limit is 0', lib.paidAllowed(sampleState(), 10).ok === false)
check('blocks paid call when service disabled',
  lib.paidAllowed(sampleState({ paid_service: { enabled: false, monthly_limit_inr: 1000, spent_inr: 0 } }), 10).ok === false)
check('enforces limit when enabled',
  lib.paidAllowed(sampleState({ paid_service: { enabled: true, monthly_limit_inr: 100, spent_inr: 95 } }), 10).ok === false)

// 5. Missing credentials / failed sources reported honestly (paths only, never read).
const creds = lib.credentialStatus([
  'C:/__definitely_missing__/no-key.json',
])
check('missing credential reported as MISSING', creds[0].status === 'MISSING')
check('credential check does not read file contents', creds[0].exists === false)

// 6. Resume without duplicate work.
const stateWithHistory = sampleState({ processed: { pages: ['SAMPLE-1'], emails: [], paid_requests: [] } })
check('resume skips already processed page', lib.isDuplicateWork(stateWithHistory, 'pages', 'SAMPLE-1') === true)
check('resume allows new page', lib.isDuplicateWork(stateWithHistory, 'pages', 'SAMPLE-2') === false)

// 7. No secrets exposed in committed example files.
const example = fs.readFileSync(path.join(__dirname, '..', 'config.example.yaml'), 'utf8')
check('config.example.yaml has no secret values', lib.secretScan(example).length === 0, lib.secretScan(example).join('; '))
const rules = fs.readFileSync(path.join(__dirname, '..', 'rules.md'), 'utf8')
check('rules.md has no secret values', lib.secretScan(rules).length === 0)

console.log(`\nSAMPLE self-test: ${passed} passed, ${failed} failed, ${skipped} not run.`)
process.exitCode = failed === 0 ? 0 : 1
