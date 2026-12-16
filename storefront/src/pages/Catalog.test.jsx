// @vitest-environment jsdom

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import Catalog from './Catalog'

const FIXTURE = {
  stats: { total_products: 3, web_images: 1, orig_images: 1 },
  sections: [
    {
      id: 'arees-8ml',
      title: 'AREES 8ML',
      subtitle: 'Arees 8ml/6ml Attars & Bakhoor',
      group: 'Branded Attars & Bakhoor',
      hasCode: false,
      hasPrice: true,
      items: [
        { isDivider: true, label: 'NEW ARRIVAL', isWebNew: false },
        {
          sno: 1,
          code: '',
          name: 'AREES KASTURI 8ML',
          sub: 'NEW ARRIVAL',
          retail: '₹60',
          wholesale: '12+ ₹50 | 120+ ₹46 / pc',
          webUrl: '',
          imgSource: 'original',
          images: ['/catalog/img/sample123.webp'],
        },
        {
          sno: 2,
          code: '',
          name: 'AREES BLACK MUSK 8ML',
          sub: 'SIGNATURE',
          retail: '₹60',
          wholesale: '12+ ₹50 / pc',
          webUrl: 'https://www.areesperfumes.in/product/arees-black-musk-8ml',
          imgSource: 'website',
          images: ['https://res.cloudinary.com/demo/image/upload/sample.webp'],
        },
      ],
    },
    {
      id: 'roll-on-bottle',
      title: 'ROLL ON BOTTLE',
      subtitle: 'Glass roll-on bottles',
      group: 'Bottles & Packaging',
      hasCode: true,
      hasPrice: true,
      items: [
        {
          sno: 1,
          code: 'RB-6ML',
          name: 'Classic 6ml Clear Bottle',
          sub: '',
          retail: 'Ask Rate',
          wholesale: '144+ pcs pack',
          webUrl: '',
          imgSource: 'original',
          images: [],
        },
      ],
    },
  ],
}

beforeEach(() => {
  vi.stubGlobal(
    'fetch',
    vi.fn(async () => ({
      ok: true,
      json: async () => FIXTURE,
    }))
  )
})

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

const renderCatalog = () =>
  render(
    <MemoryRouter>
      <Catalog />
    </MemoryRouter>
  )

describe('Catalog page (/catalog)', () => {
  it('loads catalog-data.json, shows Price Guide & Collections, and avoids George Town / Mannadi', async () => {
    const { container } = renderCatalog()

    expect(await screen.findByText(/1\. Brand Retail & Wholesale Price Guide/i)).toBeTruthy()
    expect(screen.getByText(/2\. Browse Our Product Collections/i)).toBeTruthy()
    expect(screen.getByRole('button', { name: /^AREES 8ML 2$/i })).toBeTruthy()
    expect(container.textContent).not.toMatch(/George Town|Mannadi|Moore St/i)
  })

  it('switches to a collection tab, toggles Grid view, and links internal products', async () => {
    renderCatalog()
    await screen.findByText(/1\. Brand Retail & Wholesale Price Guide/i)

    fireEvent.click(screen.getByRole('button', { name: /^AREES 8ML 2$/i }))
    expect(screen.getByText('AREES KASTURI 8ML')).toBeTruthy()
    const productLink = screen.getByRole('link', { name: /View Product/i })
    expect(productLink.getAttribute('href')).toBe('/product/arees-black-musk-8ml')

    fireEvent.click(screen.getByRole('button', { name: 'Card Grid' }))
    expect(document.querySelector('.catalog-cards-grid')).toBeTruthy()
  })

  it('filters via live search, opens photo lightbox, and builds WhatsApp enquiry list', async () => {
    renderCatalog()
    await screen.findByText(/1\. Brand Retail & Wholesale Price Guide/i)

    const search = screen.getByRole('searchbox', { name: /Search products in catalogue/i })
    fireEvent.change(search, { target: { value: 'KASTURI' } })
    expect(screen.getByText('AREES KASTURI 8ML')).toBeTruthy()
    expect(screen.queryByText('Classic 6ml Clear Bottle')).toBeNull()

    fireEvent.click(screen.getByRole('button', { name: /Zoom image of AREES KASTURI 8ML/i }))
    const lightbox = document.querySelector('dialog.catalog-lightbox')
    expect(lightbox?.hasAttribute('open')).toBe(true)
    fireEvent.click(screen.getByRole('button', { name: 'Close photo preview' }))

    fireEvent.click(screen.getByRole('button', { name: '+ Add Enquiry' }))
    expect(screen.getByRole('button', { name: /Enquiry List \(1\)/i })).toBeTruthy()

    fireEvent.click(screen.getByRole('button', { name: /Enquiry List \(1\)/i }))
    const waLink = screen.getByRole('link', { name: /Send Enquiry on WhatsApp \(1\)/i })
    expect(waLink.getAttribute('href')).toContain('https://wa.me/919840750467?text=')
    expect(waLink.getAttribute('href')).toContain('AREES%20KASTURI%208ML')
  })

  it('renders print letterhead/footer, triggers window.print, and expands all items during beforeprint', async () => {
    const bulkItems = Array.from({ length: 40 }, (_, i) => ({
      sno: i + 1,
      code: `C-${i + 1}`,
      name: `OIL SAMPLE ${i + 1}`,
      sub: '',
      retail: '₹100',
      wholesale: '1 kg ₹900',
      webUrl: '',
      imgSource: 'original',
      images: [],
    }))
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => ({
        ok: true,
        json: async () => ({
          stats: { total_products: 40 },
          sections: [
            {
              id: 'bulk-oils',
              title: 'BULK OILS',
              subtitle: 'Perfume oils',
              group: 'Fragrance Oils',
              hasCode: true,
              hasPrice: true,
              items: bulkItems,
            },
          ],
        }),
      }))
    )

    const printSpy = vi.spyOn(window, 'print').mockImplementation(() => {})
    vi.stubGlobal('requestAnimationFrame', (cb) => {
      cb(0)
      return 0
    })

    const { container } = renderCatalog()
    await screen.findByText(/1\. Brand Retail & Wholesale Price Guide/i)

    expect(container.querySelector('.catalog-print-meta')?.textContent).toContain('hikmaexports@gmail.com')
    expect(container.querySelector('.catalog-print-footer')?.textContent).toContain('+91 98407 50467')
    expect(container.textContent).not.toMatch(/George Town|Mannadi|Moore St/i)

    fireEvent.click(screen.getByRole('button', { name: /^BULK OILS 40$/i }))
    expect(screen.queryByText('OIL SAMPLE 40')).toBeNull()

    fireEvent.click(screen.getByRole('button', { name: /Print \/ Save PDF/i }))
    expect(printSpy).toHaveBeenCalledTimes(1)
    expect(screen.getByText('OIL SAMPLE 40')).toBeTruthy()

    fireEvent(window, new Event('afterprint'))
    expect(screen.queryByText('OIL SAMPLE 40')).toBeNull()
  })
})
