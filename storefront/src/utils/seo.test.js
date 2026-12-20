// ============================================================================
// SEO helpers — unit tests for storefront/src/utils/seo.js
//
// Covers:
//   - Canonical origin & brand defaults
//   - Site URL resolution
//   - Sitemap.xml generation (public pages only, excludes private/utility pages)
//   - Robots.txt generation (proper disallows, does not block public pages)
//   - Schema.org builders (Organization, WebSite, LocalBusiness, Product, Breadcrumbs)
//   - Binary stock availability in Product Schema (InStock vs OutOfStock)
// ============================================================================

import { describe, expect, it } from 'vitest'
import {
  buildRobotsTxt,
  buildSitemapXml,
  resolveSiteUrl,
  xmlEscape,
  CANONICAL_ORIGIN,
  DEFAULT_BRAND,
  DEFAULT_TITLE,
  DEFAULT_DESCRIPTION,
  DEFAULT_OG_IMAGE,
  BRAND_LOGO,
  STATIC_PAGES,
  productPath,
  buildOrganizationSchema,
  buildWebSiteSchema,
  buildLocalBusinessSchema,
  buildHikmaExportsSchema,
  buildWholesaleServiceSchema,
  buildFAQSchema,
  buildProductSchema,
  buildBreadcrumbsSchema,
  buildCollectionPageSchema,
  buildProductSeo,
  buildCategorySeo,
  buildBrandSeo,
  cleanProductName,
  buildWholesaleSeo,
  buildHikmaExportsSeo,
  buildSouthIndiaSeo,
  buildGuidesIndexSeo,
  buildGuideSeo,
  buildArticleSchema,
  buildStaticPageSeo,
} from './seo'
import { normalizeCategorySlug } from './categorySlug'
import { GUIDES } from '../data/guides.js'
import { BUSINESS } from '../data/content.js'

describe('canonical domain & brand identity', () => {
  it('pins the live www host as the canonical origin', () => {
    expect(CANONICAL_ORIGIN).toBe('https://www.areesperfumes.in')
  })

  it('builds canonical product paths from slugs when available', () => {
    expect(productPath({ id: 'uuid-1', slug: 'sumaiya' })).toBe('/product/sumaiya')
    expect(productPath({ id: 'uuid-1' })).toBe('/product/uuid-1')
  })

  it('sets Arees Perfumes as the primary brand name', () => {
    expect(DEFAULT_BRAND).toBe('Arees Perfumes')
  })

  it('provides a strong default homepage title containing Arees Perfumes and Chennai', () => {
    expect(DEFAULT_TITLE).toContain('Arees Perfumes')
    expect(DEFAULT_TITLE).toContain('Bakhoor')
    expect(DEFAULT_TITLE).toContain('Chennai')
  })

  it('provides a descriptive homepage meta description', () => {
    expect(DEFAULT_DESCRIPTION).toContain('Arees Perfumes')
    expect(DEFAULT_DESCRIPTION.length).toBeGreaterThan(50)
    expect(DEFAULT_DESCRIPTION.length).toBeLessThan(180)
  })
})

describe('category slug normalization', () => {
  it('trims whitespace and maps the legacy display-bottles slug', () => {
    expect(normalizeCategorySlug('Display bottles ')).toBe('display-bottles')
    expect(normalizeCategorySlug('Display%20bottles%20')).toBe('display-bottles')
    expect(normalizeCategorySlug('display-bottles')).toBe('display-bottles')
  })

  it('maps every legacy raw DB slug to its canonical public slug', () => {
    expect(normalizeCategorySlug('1')).toBe('roll-on-attars')
    expect(normalizeCategorySlug('3')).toBe('spray-bottles')
    expect(normalizeCategorySlug('10')).toBe('fragrance-oils')
    expect(normalizeCategorySlug('Face wash')).toBe('face-wash')
    expect(normalizeCategorySlug('Face%20wash')).toBe('face-wash')
    expect(normalizeCategorySlug('Bakhoor ')).toBe('bakhoor')
    expect(normalizeCategorySlug('Bakhoor')).toBe('bakhoor')
    expect(normalizeCategorySlug('Roll on')).toBe('fancy-attar-bottles')
    expect(normalizeCategorySlug('Caps')).toBe('roll-on-bottle-caps')
    expect(normalizeCategorySlug('Caps ')).toBe('roll-on-bottle-caps')
    expect(normalizeCategorySlug('Pump')).toBe('spray-bottle-pumps')
    expect(normalizeCategorySlug('Pump ')).toBe('spray-bottle-pumps')
  })

  it('keeps already-clean and empty/unknown slugs unchanged', () => {
    expect(normalizeCategorySlug('roll-on-bottles')).toBe('roll-on-bottles')
    expect(normalizeCategorySlug('fancy-attar-bottles')).toBe('fancy-attar-bottles')
    expect(normalizeCategorySlug('roll-on-bottle-caps')).toBe('roll-on-bottle-caps')
    expect(normalizeCategorySlug('spray-bottle-pumps')).toBe('spray-bottle-pumps')
    expect(normalizeCategorySlug('')).toBe('')
    expect(normalizeCategorySlug('nonsense')).toBe('nonsense')
    expect(normalizeCategorySlug(null)).toBe('')
  })
})

describe('resolveSiteUrl', () => {
  it('prefers an explicit SITE_URL over request headers', () => {
    expect(resolveSiteUrl('https://example.com/', { 'x-forwarded-host': 'other.com' })).toBe('https://example.com')
  })

  it('normalizes the apex forwarded host to the live www host', () => {
    expect(resolveSiteUrl(null, { 'x-forwarded-proto': 'https', 'x-forwarded-host': 'areesperfumes.in' })).toBe(
      'https://www.areesperfumes.in'
    )
    expect(resolveSiteUrl(null, { host: 'areesperfumes.in' })).toBe('https://www.areesperfumes.in')
    expect(resolveSiteUrl(null, { 'x-forwarded-host': 'AREESPERFUMES.IN' })).toBe('https://www.areesperfumes.in')
  })

  it('keeps the www forwarded host as the base URL', () => {
    expect(resolveSiteUrl(null, { 'x-forwarded-proto': 'https', 'x-forwarded-host': 'www.areesperfumes.in' })).toBe(
      'https://www.areesperfumes.in'
    )
  })

  it('throws when no host and no SITE_URL are available', () => {
    expect(() => resolveSiteUrl(null, {})).toThrow()
  })
})

describe('buildSitemapXml', () => {
  it('emits public indexable commercial pages only (excludes track-order, cart, checkout)', () => {
    const xml = buildSitemapXml({
      baseUrl: 'https://www.areesperfumes.in',
      categories: [{ slug: 'perfume-oils', created_at: '2026-08-01T10:00:00Z' }],
      brands: [{ slug: 'arees', created_at: '2026-07-15T10:00:00Z' }],
      products: [{ id: 'prod-abc', created_at: '2026-08-13T09:00:00Z' }],
    })
    expect(xml.startsWith('<?xml version="1.0" encoding="UTF-8"?>')).toBe(true)
    expect(xml).toContain('<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">')
    expect(xml).toContain('<loc>https://www.areesperfumes.in/</loc>')
    expect(xml).toContain('<loc>https://www.areesperfumes.in/shop</loc>')
    expect(xml).toContain('<loc>https://www.areesperfumes.in/categories</loc>')
    expect(xml).toContain('<loc>https://www.areesperfumes.in/brands</loc>')
    expect(xml).toContain('<loc>https://www.areesperfumes.in/wholesale</loc>')
    expect(xml).toContain('<loc>https://www.areesperfumes.in/hikma-exports</loc>')
    expect(xml).toContain('<loc>https://www.areesperfumes.in/retail</loc>')
    expect(xml).toContain('<loc>https://www.areesperfumes.in/attar-perfume-shop-south-india</loc>')
    expect(xml).toContain('<loc>https://www.areesperfumes.in/about</loc>')
    expect(xml).toContain('<loc>https://www.areesperfumes.in/contact</loc>')
    expect(xml).toContain('<loc>https://www.areesperfumes.in/brand/arees</loc>')
    expect(xml).toContain('<loc>https://www.areesperfumes.in/product/prod-abc</loc>')
    // Private/utility routes must NOT be in sitemap:
    expect(xml).not.toContain('/track-order')
    expect(xml).not.toContain('/cart')
    expect(xml).not.toContain('/checkout')
    expect(xml).not.toContain('/view-order')
    expect(xml).not.toContain('/admin')
    expect(xml.endsWith('</urlset>')).toBe(true)
  })

  it('prefers the product slug over the raw id in sitemap URLs', () => {
    const xml = buildSitemapXml({
      baseUrl: 'https://www.areesperfumes.in',
      pages: [],
      categories: [],
      brands: [],
      products: [
        {
          id: '11111111-1111-4111-8111-111111111111',
          slug: 'arees-black-musk-attar',
          created_at: '2026-08-13T09:00:00Z',
        },
      ],
    })
    expect(xml).toContain('<loc>https://www.areesperfumes.in/product/arees-black-musk-attar</loc>')
    expect(xml).not.toContain('/product/11111111-1111-4111-8111-111111111111')
  })

  it('skips rows without a usable slug/id or where is_active is false', () => {
    const xml = buildSitemapXml({
      baseUrl: 'https://www.areesperfumes.in',
      pages: [],
      categories: [{ slug: null }, { slug: '' }, {}, { slug: 'hidden', is_active: false }],
      brands: [{ slug: undefined }, {}, { slug: 'archived', is_active: false }],
      products: [{ id: null }, {}, { id: 'p-deleted', is_active: false }],
      guides: [],
    })
    expect(xml).not.toContain('<loc>')
    expect(xml).toContain('</urlset>')
  })

  it('properly URL-encodes slugs with spaces and deduplicates URLs', () => {
    const xml = buildSitemapXml({
      baseUrl: 'https://www.areesperfumes.in',
      pages: ['/shop', '/shop'],
      categories: [{ slug: 'Test Category' }, { slug: 'Test Category' }],
      brands: [],
      products: [],
    })
    expect(xml).toContain('<loc>https://www.areesperfumes.in/categories/Test%20Category</loc>')
    expect(xml).not.toContain('/categories/Test Category<')
    const count = (xml.match(/<loc>https:\/\/www\.areesperfumes\.in\/shop<\/loc>/g) || []).length
    expect(count).toBe(1)
  })

  it('emits clean canonical URLs for the remaining raw packaging-category slugs', () => {
    const xml = buildSitemapXml({
      baseUrl: 'https://www.areesperfumes.in',
      pages: [],
      categories: [
        { slug: 'Roll on' },
        { slug: 'Caps' },
        { slug: 'Pump' },
        { slug: 'roll-on-bottles' },
      ],
      brands: [],
      products: [],
    })
    expect(xml).toContain('<loc>https://www.areesperfumes.in/categories/fancy-attar-bottles</loc>')
    expect(xml).toContain('<loc>https://www.areesperfumes.in/categories/roll-on-bottle-caps</loc>')
    expect(xml).toContain('<loc>https://www.areesperfumes.in/categories/spray-bottle-pumps</loc>')
    expect(xml).toContain('<loc>https://www.areesperfumes.in/categories/roll-on-bottles</loc>')
    expect(xml).not.toContain('/categories/Roll%20on')
    expect(xml).not.toContain('/categories/Caps')
    expect(xml).not.toContain('/categories/Pump')
  })

  it('emits the canonical display-bottles category URL without a trailing space', () => {
    const xml = buildSitemapXml({
      baseUrl: 'https://www.areesperfumes.in',
      pages: [],
      categories: [{ id: 'c-1', slug: 'Display bottles ', name: 'Canter Bottle' }],
      brands: [],
      products: [{ id: 'p-1', category_id: 'c-1' }],
      guides: [],
    })
    expect(xml).toContain('<loc>https://www.areesperfumes.in/categories/display-bottles</loc>')
    expect(xml).not.toContain('Display%20bottles%20')
  })

  it('includes the guides index and guide articles', () => {
    const xml = buildSitemapXml({
      baseUrl: 'https://www.areesperfumes.in',
      pages: ['/guides'],
      categories: [],
      brands: [],
      products: [],
      guides: [{ slug: 'attar-vs-perfume-oil', updated: '2026-10-26' }],
    })
    expect(xml).toContain('<loc>https://www.areesperfumes.in/guides</loc>')
    expect(xml).toContain('<loc>https://www.areesperfumes.in/guides/attar-vs-perfume-oil</loc>')
    expect(xml).toContain('<lastmod>2026-10-26</lastmod>')
  })

  it('uses updated_at for lastmod and emits one public Arees Luxury brand URL', () => {
    const xml = buildSitemapXml({
      baseUrl: 'https://www.areesperfumes.in',
      pages: [],
      categories: [],
      brands: [
        {
          slug: 'oud-al-haramain',
          created_at: '2026-01-01T00:00:00Z',
          updated_at: '2026-08-02T12:00:00Z',
        },
      ],
      products: [],
    })
    expect(xml).toContain('<loc>https://www.areesperfumes.in/brand/arees-luxury</loc>')
    expect(xml).not.toContain('/brand/oud-al-haramain</loc>')
    expect((xml.match(/<lastmod>2026-08-02<\/lastmod>/g) || []).length).toBe(1)
  })

  it('lists only categories and brands that have at least one live product', () => {
    const xml = buildSitemapXml({
      baseUrl: 'https://www.areesperfumes.in',
      pages: [],
      categories: [
        { id: 'c-1', slug: 'roll-on-attars' },
        { id: 'c-2', slug: 'empty-category' },
      ],
      brands: [
        { id: 'b-1', slug: 'arees' },
        { id: 'b-2', slug: 'empty-brand' },
      ],
      products: [
        { id: 'p-1', category_id: 'c-1', category_slug: 'roll-on-attars', brand_id: 'b-1', brand_slug: 'arees' },
      ],
    })
    expect(xml).toContain('/categories/roll-on-attars')
    expect(xml).toContain('/brand/arees')
    expect(xml).not.toContain('/categories/empty-category')
    expect(xml).not.toContain('/brand/empty-brand')
  })
})

describe('buildRobotsTxt', () => {
  it('allows public crawling of noindex utility pages and disallows private paths', () => {
    const robots = buildRobotsTxt('https://www.areesperfumes.in')
    expect(robots).toContain('User-agent: *')
    expect(robots).toContain('Allow: /')
    expect(robots).toContain('Disallow: /api/')
    expect(robots).toContain('Disallow: /admin/')
    expect(robots).not.toContain('Disallow: /cart')
    expect(robots).not.toContain('Disallow: /checkout')
    expect(robots).not.toContain('Disallow: /track-order')
    expect(robots).not.toContain('Disallow: /view-order')
    expect(robots).not.toContain('Disallow: /account')
    expect(robots).toContain('Sitemap: https://www.areesperfumes.in/sitemap.xml')
  })

  it('does NOT block public product, category, shop, or brand paths', () => {
    const robots = buildRobotsTxt()
    expect(robots).not.toContain('Disallow: /shop')
    expect(robots).not.toContain('Disallow: /product')
    expect(robots).not.toContain('Disallow: /brand')
    expect(robots).not.toContain('Disallow: /categories')
  })

  it('explicitly welcomes search and AI crawlers, including training crawlers', () => {
    const robots = buildRobotsTxt()
    for (const agent of [
      'Googlebot',
      'Bingbot',
      'GPTBot',
      'OAI-SearchBot',
      'ChatGPT-User',
      'ClaudeBot',
      'Claude-SearchBot',
      'PerplexityBot',
      'Google-Extended',
      'CCBot',
      'Applebot-Extended',
      'Amazonbot',
      'meta-externalagent',
      'Bytespider',
      'cohere-ai',
      'Diffbot',
      'AI2Bot',
    ]) {
      expect(robots).toContain(`User-agent: ${agent}`)
    }
    expect(robots).toContain('User-agent: *')
    expect(robots).not.toContain('Disallow: /\n')
  })

  it('keeps private paths blocked in every crawler group', () => {
    const robots = buildRobotsTxt()
    const groups = robots.split(/\n\n+/).filter((group) => group.includes('User-agent:'))
    for (const group of groups) {
      expect(group).toContain('Disallow: /api/')
      expect(group).toContain('Disallow: /admin/')
    }
  })
})

describe('Schema.org JSON-LD Builders', () => {
  describe('buildOrganizationSchema', () => {
    it('generates valid Organization schema for Arees Perfumes', () => {
      const schema = buildOrganizationSchema()
      expect(schema['@context']).toBe('https://schema.org')
      expect(schema['@type']).toBe('Organization')
      expect(schema.name).toBe('Arees Perfumes')
      expect(schema.alternateName).toEqual(['Arees Attars & Perfumes'])
      expect(schema.parentOrganization.name).toBe('Hikma Exports')
      expect(schema.parentOrganization['@id']).toBe(
        'https://www.areesperfumes.in/hikma-exports#organization'
      )
      expect(schema.description).toContain('Hikma Exports')
      expect(schema.description).not.toContain('Hallmark of Excellence')
      expect(schema.address.addressLocality).toBe('Chennai')
      expect(schema.url).toBe('https://www.areesperfumes.in')
      expect(schema.telephone).toBe('+919840750467')
      expect(schema.email).toBe('hikmaexports@gmail.com')
      expect(schema.sameAs).toContain(BUSINESS.googlePlaceUrl)
      expect(schema.sameAs).toContain('https://www.instagram.com/hikma_exports/')
      expect(schema.sameAs).toContain('https://www.linkedin.com/in/hikmaexports-wholeseler-of-arees-dahab-brands-perfume-makers/')
      expect(schema.logo).toBe(BRAND_LOGO)
      expect(schema.slogan).toContain('Chennai')
      expect(schema.knowsAbout).toEqual(
        expect.arrayContaining(['Attar', 'Oud oil', 'Bakhoor'])
      )
      expect(schema.areaServed).toEqual(
        expect.arrayContaining(['Chennai', 'India'])
      )
    })

    it('uses a dedicated 1200x630 social image and a clean brand logo', () => {
      expect(DEFAULT_OG_IMAGE).toBe(`${CANONICAL_ORIGIN}/og-image.jpg`)
      expect(BRAND_LOGO).toBe(`${CANONICAL_ORIGIN}/HE%20color%20Logo.png`)
    })
  })

  describe('buildWebSiteSchema', () => {
    it('generates valid WebSite schema', () => {
      const schema = buildWebSiteSchema()
      expect(schema['@type']).toBe('WebSite')
      expect(schema.name).toBe('Arees Perfumes')
      expect(schema.alternateName).toBe('Arees Attars & Perfumes')
      expect(schema.url).toBe('https://www.areesperfumes.in')
    })
  })

  describe('buildLocalBusinessSchema', () => {
    it('generates accurate Chennai LocalBusiness schema from verified data', () => {
      const schema = buildLocalBusinessSchema()
      expect(schema['@type']).toBe('LocalBusiness')
      // The GBP trading name is the primary local entity name; the website
      // brand stays in alternateName so both entity names stay consistent
      // across GBP, the storefront and structured data.
      expect(schema.name).toBe('Arees Attars & Perfumes')
      expect(schema.alternateName).toEqual(['Arees Perfumes'])
      expect(schema.description).toContain('Hikma Exports')
      expect(schema.parentOrganization['@id']).toBe(
        'https://www.areesperfumes.in/#organization'
      )
      expect(schema.address.addressLocality).toBe('Chennai')
      expect(schema.address.postalCode).toBe('600001')
      expect(schema.address.streetAddress).toContain('Moore St')
      expect(schema.telephone).toBe('+919840750467')
      expect(schema.geo.latitude).toBeCloseTo(13.094717)
      expect(schema.geo.longitude).toBeCloseTo(80.290871)
      expect(schema.openingHoursSpecification[0].opens).toBe('10:00')
      expect(schema.openingHoursSpecification[0].closes).toBe('21:00')
      expect(schema.sameAs).toContain(BUSINESS.googlePlaceUrl)
      expect(schema.sameAs).toContain('https://www.instagram.com/hikma_exports/')
      expect(schema.sameAs).toContain('https://www.linkedin.com/in/hikmaexports-wholeseler-of-arees-dahab-brands-perfume-makers/')
    })
  })

  describe('buildFAQSchema', () => {
    it('builds a FAQPage from question/answer pairs', () => {
      const schema = buildFAQSchema([
        { question: 'Where is Arees Perfumes located?', answer: 'Chennai.' },
      ])
      expect(schema['@type']).toBe('FAQPage')
      expect(schema.mainEntity).toHaveLength(1)
      expect(schema.mainEntity[0].name).toBe('Where is Arees Perfumes located?')
      expect(schema.mainEntity[0].acceptedAnswer.text).toBe('Chennai.')
    })

    it('returns null when there are no usable FAQs', () => {
      expect(buildFAQSchema([])).toBeNull()
      expect(buildFAQSchema([{ question: 'Missing answer' }])).toBeNull()
    })
  })

  describe('buildProductSchema', () => {
    it('returns null for null product', () => {
      expect(buildProductSchema(null)).toBeNull()
    })

    it('generates Product schema with InStock availability when is_in_stock is true', () => {
      const product = {
        id: 'p-101',
        name: 'Arees Black Musk',
        price: 450,
        image: 'https://example.com/musk.jpg',
        description: 'Fine black musk attar.',
        brand_name: 'Arees Perfumes',
        category_name: 'Attar',
        is_in_stock: true,
      }
      const schema = buildProductSchema(product)
      expect(schema['@context']).toBe('https://schema.org')
      expect(schema['@type']).toBe('Product')
      expect(schema.name).toBe('Arees Black Musk')
      expect(schema.brand.name).toBe('Arees Perfumes')
      expect(schema.offers.seller['@id']).toBe(
        'https://www.areesperfumes.in/#localbusiness'
      )
      expect(schema.offers.seller.name).toBe('Arees Attars & Perfumes')
      expect(schema.offers.price).toBe(450)
      expect(schema.offers.priceCurrency).toBe('INR')
      expect(schema.offers.availability).toBe('https://schema.org/InStock')
      expect(schema.offers.url).toBe('https://www.areesperfumes.in/product/p-101')
      expect(schema.sku).toBe('p-101')
      expect(schema.offers.hasMerchantReturnPolicy).toMatchObject({
        '@type': 'MerchantReturnPolicy',
        applicableCountry: 'IN',
        merchantReturnDays: 23,
        merchantReturnLink: 'https://www.areesperfumes.in/shipping-returns',
      })
    })

    it('generates Product schema with OutOfStock availability when is_in_stock is false', () => {
      const product = {
        id: 'p-102',
        name: 'Arees White Oudh',
        price: 850,
        brand_name: 'Arees Perfumes',
        is_in_stock: false,
      }
      const schema = buildProductSchema(product)
      expect(schema.offers.availability).toBe('https://schema.org/OutOfStock')
    })

    it('never includes numerical stock quantities in schema', () => {
      const product = {
        id: 'p-103',
        name: 'Arees Amber Rose',
        price: 600,
        stock: 500,
        is_in_stock: true,
      }
      const schema = buildProductSchema(product)
      expect(JSON.stringify(schema)).not.toContain('500')
      expect(schema.offers.availability).toBe('https://schema.org/InStock')
    })

    it('uses the selected variant total price and variant sku', () => {
      const product = {
        id: 'p-104',
        name: 'Arees Royal Oud',
        price: 240,
        is_in_stock: true,
        variants: [
          { id: 'v-10ml', is_default: true, price: 24, total_price: 240, display_label: '10 ml' },
          { id: 'v-50ml', is_default: false, price: 155.52, total_price: 7776, display_label: '50 ml' },
        ],
      }
      const schema = buildProductSchema(product, 'https://www.areesperfumes.in', product.variants[1])
      expect(schema.offers.price).toBe(7776)
      expect(schema.offers.sku).toBe('v-50ml')
      expect(schema.offers.seller.name).toBe('Arees Attars & Perfumes')
    })

    it('ignores inactive variants when choosing the default offer', () => {
      const product = {
        id: 'p-106',
        name: 'Arees Night Musk',
        price: 999,
        is_in_stock: true,
        variants: [
          { id: 'v-inactive', is_default: true, active: false, total_price: 999 },
          { id: 'v-active', is_default: false, active: true, total_price: 450 },
        ],
      }
      const schema = buildProductSchema(product)
      expect(schema.offers.price).toBe(450)
      expect(schema.offers.sku).toBe('v-active')
    })

    it('uses an AggregateOffer and hasVariant entries for multi-variant products', () => {
      const product = {
        id: 'p-107',
        name: 'Arees Oud',
        price: 240,
        is_in_stock: true,
        variants: [
          { id: 'v-6', is_default: true, quantity_value: 6, quantity_unit: 'Pieces', total_price: 240 },
          { id: 'v-216', is_default: false, quantity_value: 216, quantity_unit: 'Pieces', total_price: 7776 },
        ],
      }
      const schema = buildProductSchema(product)
      expect(schema.offers['@type']).toBe('AggregateOffer')
      expect(schema.offers.lowPrice).toBe(240)
      expect(schema.offers.highPrice).toBe(7776)
      expect(schema.offers.offerCount).toBe(2)
      expect(schema.offers.price).toBeUndefined()
      expect(schema.hasVariant).toHaveLength(2)
      expect(schema.hasVariant[1].offers.price).toBe(7776)
    })

    it('does not emit unverified aggregateRating markup', () => {
      const schema = buildProductSchema({
        id: 'p-105',
        name: 'Arees Musk',
        price: 300,
        rating: 4.8,
        review_count: 12,
      })
      expect(schema.aggregateRating).toBeUndefined()
    })
  })

  describe('page SEO descriptors', () => {
    const product = {
      id: 'p-201',
      name: 'Arees Black Musk',
      description:
        'A rich, alcohol-free black musk attar with a warm, long-lasting trail for daily wear and special occasions.',
      price: 450,
      image: 'https://res.cloudinary.com/demo/image/upload/v1/musk.jpg',
      brand_name: 'Arees Perfumes',
      brand_slug: 'arees',
      category_name: 'Attar',
      category_slug: 'attar',
      is_in_stock: true,
      variants: [{ id: 'v-201', is_default: true, total_price: 450 }],
    }

    it('builds a product descriptor shared by the client and server head', () => {
      const seo = buildProductSeo(product, { variant: product.variants[0] })
      expect(seo.title).toContain('Arees Black Musk')
      expect(seo.canonical).toBe('/product/p-201')
      expect(seo.type).toBe('product')
      expect(seo.schema[0].offers.price).toBe(450)
      expect(seo.schema[1]['@type']).toBe('BreadcrumbList')
    })

    it('adds price, stock and delivery cues to the product SERP snippet', () => {
      const seo = buildProductSeo(product, { variant: product.variants[0] })
      expect(seo.description).toContain('From ₹450')
      expect(seo.description).toContain('in stock')
      expect(seo.description).toContain('alcohol-free')
      expect(seo.description).toContain('delivery across India')
      expect(seo.description.length).toBeLessThanOrEqual(160)
    })

    it('ends a truncated product snippet at a complete sentence when one fits', () => {
      const seo = buildProductSeo({
        ...product,
        name: 'Sumaiya',
        description:
          'Sumaiya is a soft floral roll-on attar with rose, jasmine and a clean musk finish. This attar is a practical choice for gifting, travel and everyday fragrance wear. It can be worn alone or layered with other attars to build a personal signature. Supplied in Dahab 6ml roll-on packs for retail, gifting and wholesale orders across India.',
      })
      expect(seo.description).toContain('clean musk finish.')
      expect(seo.description).not.toContain('This attar is…')
      expect(seo.description.length).toBeLessThanOrEqual(160)
    })

    it('adds the canonical product URL to Product schema', () => {
      const seo = buildProductSeo(product)
      expect(seo.schema[0].url).toBe('https://www.areesperfumes.in/product/p-201')
    })

    it('normalizes product whitespace and omits an invented category', () => {
      const seo = buildProductSeo({
        id: 'p-clean',
        name: '  HAWAS   LUXURY  ',
        brand_name: ' Arees   Luxury ',
        description: 'A rich oud fragrance oil.',
        price: 500,
        is_in_stock: true,
      })
      expect(seo.title).toBe('HAWAS LUXURY | Arees Luxury | Arees Perfumes')
      expect(seo.schema[0].name).toBe('HAWAS LUXURY')
      expect(seo.schema[0].brand.name).toBe('Arees Luxury')
      expect(seo.schema[0].category).toBeUndefined()
    })

    it('builds category SEO with an intro description and breadcrumbs', () => {
      const seo = buildCategorySeo(
        { name: 'Fragrance Oils', description: 'Concentrated alcohol-free oils.' },
        'fragrance-oils'
      )
      expect(seo.title).toContain('Fragrance Oils')
      expect(seo.introDesc).toBe('Concentrated alcohol-free oils.')
      expect(seo.canonical).toBe('/categories/fragrance-oils')
      expect(seo.schema[0]['@type']).toBe('BreadcrumbList')
      expect(seo.schema).toHaveLength(1)
    })

    it('targets bakhoor perfume and attar queries on the bakhoor category page', () => {
      const seo = buildCategorySeo({ name: 'Bakhoor ', description: '' }, 'bakhoor')
      expect(seo.title).toContain('Bakhoor Perfume')
      expect(seo.title).toContain('Attar')
      expect(seo.description.toLowerCase()).toContain('bakhoor perfume')
      expect(seo.description.toLowerCase()).toContain('bakhoor attar')
      expect(seo.canonical).toBe('/categories/bakhoor')
    })

    it('adds a collection ItemList for category products', () => {
      const seo = buildCategorySeo(
        { name: 'Fragrance Oils', description: 'Concentrated alcohol-free oils.' },
        'fragrance-oils',
        {
          products: [
            { id: 'p-1', name: '  Royal Oud  ' },
            { id: 'p-2', name: 'Amber Musk' },
          ],
        }
      )
      const collection = seo.schema[1]
      expect(collection['@type']).toBe('CollectionPage')
      expect(collection.mainEntity['@type']).toBe('ItemList')
      expect(collection.mainEntity.numberOfItems).toBe(2)
      expect(collection.mainEntity.itemListElement[0].url).toBe(
        `${CANONICAL_ORIGIN}/product/p-1`
      )
      expect(collection.mainEntity.itemListElement[0].name).toBe('Royal Oud')
    })

    it('uses editorial copy for live catalogue categories even with scrambled DB descriptions', () => {
      // Live records have scrambled/empty DB descriptions (e.g. Bakhoor is
      // empty; packaging categories describe other goods). The name-keyed
      // editorial map must win over the DB copy.
      const seo = buildCategorySeo({ name: 'Bakhoor ', description: '' }, 'Bakhoor ')
      expect(seo.title).toBe('Bakhoor Perfume, Attar & Fragrance Online | Arees Perfumes')
      expect(seo.description).toContain('scented wood chips')
      expect(seo.introDesc).toContain('Shop bakhoor perfume')
    })

    it('falls back to existing behaviour for unknown categories', () => {
      const seo = buildCategorySeo(
        { name: 'Attar Test', description: 'Concentrated alcohol-free oils.' },
        'attar-test'
      )
      expect(seo.introDesc).toBe('Concentrated alcohol-free oils.')
    })

    it('gives every live category a distinct SEO title', () => {
      const names = [
        'Bakhoor ',
        'Roll on Attars',
        'Fragrance Oil',
        'Roll on Bottles',
        'Fancy Bottle',
        'Spray Bottles',
        'Canter Bottle',
      ]
      const titles = names.map((name) => buildCategorySeo({ name }, normalizeCategorySlug(name)).title)
      expect(new Set(titles).size).toBe(titles.length)
    })

    it('keeps the Arees Luxury brand URL self-canonical', () => {
      const seo = buildBrandSeo({ name: 'Arees Luxury', slug: 'oud-al-haramain' }, 'arees-luxury')
      expect(seo.brandName).toBe('Arees Luxury')
      expect(seo.title).toContain('Arees Luxury')
      expect(seo.canonical).toBe('/brand/arees-luxury')
    })

    it('uses public collection names and readable metadata for size-qualified API brands', () => {
      const arees = buildBrandSeo({ name: 'Arees 8ml', slug: 'arees' }, 'arees')
      const dahab = buildBrandSeo({ name: 'Dahab 6ml', slug: 'dahab' }, 'dahab')

      expect(arees.brandName).toBe('Arees')
      expect(arees.title).toBe('Arees Perfumes | Attars, Oud & Perfume Oils')
      expect(arees.description.length).toBeLessThanOrEqual(160)
      expect(dahab.brandName).toBe('Dahab')
      expect(dahab.title.length).toBeLessThanOrEqual(60)
      expect(dahab.description.length).toBeLessThanOrEqual(160)
    })

    it('canonicalizes the legacy Oud Al Haramain slug to Arees Luxury', () => {
      const seo = buildBrandSeo({ name: 'Arees Luxury', slug: 'oud-al-haramain' }, 'oud-al-haramain')
      expect(seo.canonical).toBe('/brand/arees-luxury')
      expect(seo.brandName).toBe('Arees Luxury')
    })

    it('adds a collection ItemList for brand products', () => {
      const seo = buildBrandSeo(
        { name: 'Arees Luxury', slug: 'oud-al-haramain' },
        'arees-luxury',
        { products: [{ id: 'p-3', name: 'Oud Royale' }] }
      )
      expect(seo.schema[1]['@type']).toBe('CollectionPage')
      expect(seo.schema[1].mainEntity.itemListElement).toHaveLength(1)
      expect(seo.schema[1].mainEntity.itemListElement[0].name).toBe('Oud Royale')
    })
  })

  describe('Wholesale landing page SEO', () => {
    it('builds wholesale Service, FAQ, and breadcrumb schema', () => {
      const seo = buildWholesaleSeo()
      expect(seo.title).toContain('Wholesale Attars')
      expect(seo.description).toContain('Chennai')
      expect(seo.description).toContain('fragrance oils')
      expect(seo.description.length).toBeLessThanOrEqual(160)
      expect(seo.canonical).toBe('/wholesale')
      expect(seo.schema.map((item) => item['@type'])).toEqual(
        expect.arrayContaining(['Service', 'FAQPage', 'BreadcrumbList'])
      )
    })

    it('builds a Service schema with the Hikma Exports provider', () => {
      const schema = buildWholesaleServiceSchema()
      expect(schema['@type']).toBe('Service')
      expect(schema.provider.name).toBe('Hikma Exports')
      expect(schema.areaServed).toEqual(
        expect.arrayContaining(['India', 'Singapore', 'United Arab Emirates', 'Maldives'])
      )
      expect(schema.description).toContain('100 g')
      expect(schema.description).toContain('6 pieces')
      expect(schema.description).toContain('separate Arees and Dahab')
    })
  })

  describe('Hikma Exports entity SEO', () => {
    it('builds an Organization schema for Hikma Exports', () => {
      const schema = buildHikmaExportsSchema()
      expect(schema['@type']).toBe('Organization')
      expect(schema.name).toBe('Hikma Exports')
      expect(schema.alternateName).toContain('Hikma Perfumes')
      expect(schema.address.streetAddress).toContain('Moore St')
      expect(schema.address.postalCode).toBe('600001')
      expect(schema.brand.map((item) => item.name)).toEqual(
        expect.arrayContaining(['Arees Perfumes', 'Dahab'])
      )
      expect(schema.hasMap).toContain('google.com/maps')
      expect(schema.hasMap).toContain('HIKMA%20Exports')
      expect(schema.openingHoursSpecification[0].opens).toBe('10:00')
      expect(schema.openingHoursSpecification[0].closes).toBe('21:00')
    })

    it('accepts a Google Business Profile URL as sameAs', () => {
      const schema = buildHikmaExportsSchema({
        sameAs: ['https://www.google.com/maps/place/?q=place_id:test'],
      })
      expect(schema.sameAs).toEqual(['https://www.google.com/maps/place/?q=place_id:test'])
    })

    it('builds the page descriptor with Organization, Service, FAQ, and breadcrumb schema', () => {
      const seo = buildHikmaExportsSeo()
      expect(seo.title).toContain('Hikma Exports')
      expect(seo.title).toContain('Chennai')
      expect(seo.description.length).toBeLessThanOrEqual(160)
      expect(seo.canonical).toBe('/hikma-exports')
      expect(seo.schema.map((item) => item['@type'])).toEqual(
        expect.arrayContaining(['Organization', 'Service', 'FAQPage', 'BreadcrumbList'])
      )
      expect(seo.schema[0].sameAs).toContain(
        'https://www.google.com/maps/search/?api=1&query=HIKMA%20Exports%2C%2083%20%26%2084%20Moore%20Street%2C%20Mannadi%2C%20Chennai'
      )
      expect(seo.schema[0].sameAs).toContain('https://www.instagram.com/hikma_exports/')
    })

    it('omits bare UUID product URLs from sitemap.xml and omits Offer on zero-price products', () => {
      const xml = buildSitemapXml({
        baseUrl: 'https://www.areesperfumes.in',
        products: [
          { id: '7cb75fd3-51ff-4362-b606-eb7c3fe8c3a1' },
          { id: '7cb75fd3-51ff-4362-b606-eb7c3fe8c3a2', slug: 'javadhu-2' },
        ],
      })
      expect(xml).not.toContain('7cb75fd3-51ff-4362-b606-eb7c3fe8c3a1')
      expect(xml).toContain('/product/javadhu-2')

      const zeroPriceSchema = buildProductSchema({
        id: 'marikolundu-arees',
        slug: 'marikolundu-arees',
        name: 'Marikolundu Arees',
        price: 0,
      })
      expect(zeroPriceSchema.offers).toBeUndefined()
    })

    it('returns static descriptors for server-rendered routes', () => {
      expect(buildStaticPageSeo('about').canonical).toBe('/about')
      expect(buildStaticPageSeo('/hikma-exports').canonical).toBe('/hikma-exports')
      expect(buildStaticPageSeo('missing-page')).toBeNull()
    })

    it('uses Hikma Exports as the parent entity on retail static pages', () => {
      const about = buildStaticPageSeo('about')
      const contact = buildStaticPageSeo('contact')
      expect(about.title).toContain('Arees Perfumes')
      expect(about.title).toContain('Hikma Exports')
      expect(about.description).toContain('Hikma Exports')
      expect(about.description).not.toContain('Hallmark of Excellence')
      expect(contact.title).toContain('Arees Perfumes')
    })
  })

  describe('South India landing page SEO', () => {
    it('builds a local Chennai descriptor with LocalBusiness and FAQ schema', () => {
      const seo = buildSouthIndiaSeo()
      expect(seo.title).toContain('Chennai')
      expect(seo.canonical).toBe('/attar-perfume-shop-south-india')
      expect(seo.schema.map((item) => item['@type'])).toEqual(
        expect.arrayContaining(['LocalBusiness', 'FAQPage', 'BreadcrumbList'])
      )
      const faq = seo.schema.find((item) => item['@type'] === 'FAQPage')
      expect(faq.mainEntity.map((item) => item.name)).toEqual(
        expect.arrayContaining(['Where can I buy attar in Chennai?'])
      )
      expect(buildStaticPageSeo('attar-perfume-shop-south-india').canonical).toBe(
        '/attar-perfume-shop-south-india'
      )
    })
  })

  describe('editorial guide SEO', () => {
    it('builds a guides index descriptor and includes it in static pages', () => {
      const seo = buildGuidesIndexSeo()
      expect(seo.canonical).toBe('/guides')
      expect(seo.title).toContain('Guides')
      expect(buildStaticPageSeo('guides').canonical).toBe('/guides')
      expect(STATIC_PAGES).toContain('/guides')
      expect(STATIC_PAGES).toContain('/catalog')
      expect(buildStaticPageSeo('catalog').canonical).toBe('/catalog')
    })

    it('builds an article descriptor with Article, FAQ and breadcrumb schema', () => {
      const guide = GUIDES[0]
      const seo = buildGuideSeo(guide)
      expect(seo.canonical).toBe(`/guides/${guide.slug}`)
      expect(seo.type).toBe('article')
      expect(seo.schema.map((item) => item['@type'])).toEqual(
        expect.arrayContaining(['Article', 'FAQPage', 'BreadcrumbList'])
      )
      expect(seo.schema[0].headline).toBe(guide.title)
      expect(seo.schema[0].author.name).toBe('Arees Perfumes')
    })

    it('returns null for an invalid guide', () => {
      expect(buildGuideSeo(null)).toBeNull()
      expect(buildArticleSchema({})).toBeNull()
    })
  })

  describe('buildBreadcrumbsSchema', () => {
    it('generates BreadcrumbList schema with 1-based positions', () => {
      const crumbs = [
        { name: 'Home', path: '/' },
        { name: 'Categories', path: '/categories' },
        { name: 'Attars', path: '/categories/attars' },
      ]
      const schema = buildBreadcrumbsSchema(crumbs)
      expect(schema['@type']).toBe('BreadcrumbList')
      expect(schema.itemListElement).toHaveLength(3)
      expect(schema.itemListElement[0]).toEqual({
        '@type': 'ListItem',
        position: 1,
        name: 'Home',
        item: 'https://www.areesperfumes.in/',
      })
      expect(schema.itemListElement[2]).toEqual({
        '@type': 'ListItem',
        position: 3,
        name: 'Attars',
        item: 'https://www.areesperfumes.in/categories/attars',
      })
    })
  })
})
