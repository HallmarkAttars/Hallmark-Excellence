import { describe, expect, it } from 'vitest'
import { LEGAL_PAGES } from './legal'

function collectPolicyText(page) {
  const parts = [page.title, page.intro]
  for (const section of page.sections) {
    parts.push(section.heading, ...(section.paragraphs || []), ...(section.points || []))
  }
  return parts.join('\n')
}

describe('Privacy & Data Protection Policy', () => {
  const policy = LEGAL_PAGES['privacy-policy']

  it('exposes the Privacy & Data Protection Policy metadata and sections', () => {
    expect(policy.title).toBe('Privacy & Data Protection Policy')
    expect(policy.entity).toBe('Hikma Exports')
    expect(policy.sections.length).toBeGreaterThanOrEqual(6)
  })

  it('discloses every verified database security control, data flow, and processor', () => {
    const text = collectPolicyText(policy)

    for (const term of [
      'Supabase',
      'Row Level Security',
      'Microsoft Clarity',
      'Google Analytics',
      'PostHog',
      'Seorce',
      'Brevo',
      'Formspree',
      'WhatsApp',
      'hikmaexports@gmail.com',
      '+91 98407 50467',
    ]) {
      expect(text).toContain(term)
    }

    expect(text).toMatch(/do not collect or store credit\/debit card numbers/i)
    expect(text).toMatch(/do not create storefront customer accounts or collect customer passwords/i)
  })
})
