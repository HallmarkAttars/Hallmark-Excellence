import { describe, it, expect } from 'vitest'
import { buildHomeHeroImages } from './homeHeroImages'

describe('buildHomeHeroImages', () => {
  it('returns the four brand-authentic product hero slides in fixed order', () => {
    const images = buildHomeHeroImages()

    expect(images).toHaveLength(4)
    expect(images.map((img) => img.src)).toEqual([
      '/hero/hero-attars-v2.webp',
      '/hero/hero-bakhoor-v2.webp',
      '/hero/hero-luxury-oud-v2.webp',
      '/hero/hero-wholesale-v2.webp',
    ])
    expect(images.map((img) => img.brandName)).toEqual([
      'Arees 8ml & Dahab Roll-Ons',
      'Arees Bakhoor',
      'Arees Luxury 12ml',
      'Arees 1kg Bulk Oils',
    ])
  })

  it('starts with the roll-on attars hero and its mobile asset', () => {
    const [first] = buildHomeHeroImages()

    expect(first.src).toBe('/hero/hero-attars-v2.webp')
    expect(first.mobileWebp).toBe('/hero/hero-attars-v2-mobile.webp')
  })

  it('uses only local optimized WebP assets', () => {
    const images = buildHomeHeroImages()

    for (const image of images) {
      expect(image.src.startsWith('/hero/')).toBe(true)
      expect(image.src.endsWith('.webp')).toBe(true)
      expect(image.mobileWebp.startsWith('/hero/')).toBe(true)
      expect(image.mobileWebp.endsWith('.webp')).toBe(true)
      expect(image.src).not.toContain('unsplash')
      expect(image.mobileWebp).not.toContain('unsplash')
    }
  })

  it('renders every slide as a full-bleed photo banner with cover fit', () => {
    const images = buildHomeHeroImages()

    for (const image of images) {
      expect(image.layout).toBe('photo')
      expect(image.fit).toBe('cover')
      expect(image.mobileFit).toBe('cover')
      expect(image.duration).toBe(6000)
    }
  })

  it('links each slide to the brand or wholesale page it represents', () => {
    const images = buildHomeHeroImages()

    expect(images.map((img) => img.href)).toEqual([
      '/brand/arees',
      '/brand/bakhoor',
      '/brand/arees-luxury',
      '/wholesale',
    ])

    for (const image of images) {
      expect(image.href.startsWith('/')).toBe(true)
    }
  })

  it('supplies focal points, kickers, short labels, alt text and uniform brightness per slide', () => {
    for (const image of buildHomeHeroImages()) {
      expect(image.focus).toMatch(/^\d+% \d+%$/)
      expect(image.mobileFocus).toMatch(/^\d+% \d+%$/)
      expect(typeof image.brightness).toBe('number')
      expect(image.brightness).toBeGreaterThan(0)
      expect(image.alt.length).toBeGreaterThan(0)
      expect(image.brandName.length).toBeGreaterThan(0)
      expect(image.shortLabel.length).toBeGreaterThan(0)
      expect(image.kicker.length).toBeGreaterThan(0)
    }
  })

  it('returns fresh copies so consumers cannot mutate the curated set', () => {
    const first = buildHomeHeroImages()
    first[1].src = '/mutated.webp'
    expect(buildHomeHeroImages()[1].src).toBe('/hero/hero-bakhoor-v2.webp')
  })
})
