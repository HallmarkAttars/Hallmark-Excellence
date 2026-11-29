// Enforce the paid-API spending limit BEFORE any paid request.
// Usage: node seo/scripts/spend-guard.js                 -> print current policy
//        node seo/scripts/spend-guard.js <vendor> <amount>
// Exit 0 = allowed, 2 = blocked. Never prints a secret.

const fs = require('fs')
const path = require('path')
const { paidAllowed } = require('./lib')

const statePath = path.join(__dirname, '..', 'state.json')
const state = JSON.parse(fs.readFileSync(statePath, 'utf8'))
const args = process.argv.slice(2)

if (args.length === 0) {
  const s = state.paid_service || {}
  console.log(`paid_service.enabled=${s.enabled === true}`)
  console.log(`monthly_limit_inr=${s.monthly_limit_inr}`)
  console.log(`spent_inr=${s.spent_inr}`)
  console.log(s.enabled === true && Number(s.monthly_limit_inr) > 0
    ? 'Policy: paid calls permitted within limit.'
    : 'Policy: paid calls BLOCKED (service disabled or limit 0).')
  process.exit(0)
}

const vendor = args[0]
const amount = Number(args[1] || 0)
const verdict = paidAllowed(state, amount)

if (!verdict.ok) {
  console.error(`BLOCKED paid request to ${vendor}: ${verdict.reason}. No request was made and no spend was recorded.`)
  process.exit(2)
}

console.log(`ALLOWED paid request to ${vendor} for INR ${amount} (${verdict.reason}). Record spend in seo/state.json after the call.`)
