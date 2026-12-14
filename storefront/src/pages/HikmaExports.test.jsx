// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import HikmaExports from './HikmaExports'
import { api } from '../services/api'

vi.mock('../services/api', () => ({
  api: {
    get: vi.fn(),
    post: vi.fn(),
    patch: vi.fn(),
    del: vi.fn(),
  },
}))

describe('HikmaExports page', () => {
  beforeEach(() => {
    api.get.mockResolvedValue({ reviews: [], summary: null })
  })

  afterEach(() => {
    cleanup()
    vi.clearAllMocks()
  })

  it('renders the entity heading, wholesale links, FAQs, and Hikma Exports reviews section', async () => {
    render(
      <MemoryRouter>
        <HikmaExports />
      </MemoryRouter>
    )

    expect(
      screen.getByRole('heading', {
        level: 1,
        name: /Hikma Exports — Chennai B2B Attar, Fragrance Oil & Packaging Exporter/i,
      })
    ).toBeTruthy()
    expect(screen.getByRole('link', { name: /Wholesale Enquiry/i }).getAttribute('href')).toBe('/wholesale')
    expect(screen.getByRole('heading', { name: /Hikma Exports FAQs/i })).toBeTruthy()
    expect(screen.getByText(/100g - 10kg/i)).toBeTruthy()
    expect(screen.getByText(/Arees 8ml from 12 pieces; Dahab 6ml from 6 pieces/i)).toBeTruthy()
    expect(screen.getByText(/GST-registered business with IEC/i)).toBeTruthy()

    const reviewsRegion = await screen.findByRole('region', { name: 'Customer reviews' })
    expect(reviewsRegion).toBeTruthy()
    expect(screen.getByRole('heading', { name: /Customer Reviews for Hikma Exports/i })).toBeTruthy()
    expect(screen.getByRole('link', { name: /Review Hikma Exports on Google/i })).toBeTruthy()
  })
})
