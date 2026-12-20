// ============================================================================
// SEO helpers — sitemap.xml / robots.txt generation & Schema.org JSON-LD builders
//
// Pure functions shared by:
//   - Vercel serverless functions (api/sitemap.js and api/robots.js)
//   - Storefront SEO component (src/components/seo/SEO.jsx)
//   - Unit tests (src/utils/seo.test.js)
//
// Kept free of any direct DOM manipulation so they are 100% unit-testable.
// ============================================================================

import { ABOUT, BUSINESS, HIKMA_EXPORTS, SHOP, SOUTH_INDIA, WHOLESALE, WHOLESALE_CONTACT } from '../data/content.js'
import { GUIDES } from '../data/guides.js'
import { getCategoryContent } from '../data/categoryContent.js'
import { normalizeCategorySlug } from './categorySlug.js'
import { isProductInStock } from './stock.js'
import { cloudinarySrc, cloudinarySrcSet } from './productImage.js'
import { brandPublicSlug } from './brandSlug.js'
import { brandDisplay } from './brandDisplay.js'

export { normalizeCategorySlug } from './categorySlug.js'

// --------------------------------------------------------------------------
// Canonical domain & Brand Identity
// --------------------------------------------------------------------------
// ONE canonical storefront domain: the live host (https://www.areesperfumes.in).
export const CANONICAL_ORIGIN = 'https://www.areesperfumes.in'
export const DEFAULT_BRAND = 'Arees Perfumes'
export const DEFAULT_TITLE = 'Arees Perfumes | Attars, Bakhoor & Arabic Perfumes in Chennai'
export const DEFAULT_DESCRIPTION =
  'Premium attars, bakhoor, oud and Arabic perfumes from Arees Perfumes — alcohol-free, delivered across India, with retail, wholesale and export supply from Chennai.'
export const BRAND_LOGO = `${CANONICAL_ORIGIN}/HE%20color%20Logo.png`
export const DEFAULT_OG_IMAGE = `${CANONICAL_ORIGIN}/og-image.jpg`

const WWW_HOST = 'www.areesperfumes.in'
const APEX_HOST = 'areesperfumes.in'

function normalizeHost(host) {
  const value = String(host).toLowerCase()
  return value === APEX_HOST ? WWW_HOST : value
}

export function normalizeGuideSlug(slug) {
  return String(slug ?? '').trim().toLowerCase()
}

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

// Product URL builder — prefers the SEO slug (keyword-rich URLs) and falls
// back to the raw product id, which STAYS VALID even after slugs ship
// (per the rollout decision: UUID URLs remain valid; canonicals consolidate
// onto the slug form when one exists).
export function productPath(product) {
  if (!product) return '/product/'
  const key = product.slug || product.id || ''
  return `/product/${encodeURIComponent(key)}`
}

// Lowest honest retail starting price across a product list (variant-aware
// when variant pricing is embedded, else the product price). Returns a
// positive integer or null — never invents a number the data does not show.
export function priceFromProducts(products) {
  const list = Array.isArray(products) ? products : []
  const prices = []
  for (const product of list) {
    if (!product) continue
    if (product.is_active === false) continue
    // Only derive a "from" price when variant data is actually present. A
    // lightweight link/summary row carries products.price, which for variant
    // products is the bulk total (not the starting variant price) - showing
    // that as "from" would mislead.
    if (!Array.isArray(product.variants)) continue
    const variants = product.variants
    if (variants.length > 0) {
      for (const variant of variants) {
        const raw = Number(variant?.total_price ?? variant?.price ?? 0)
        if (Number.isFinite(raw) && raw > 0) prices.push(Math.round(raw))
      }
    } else {
      const raw = Number(product.price ?? 0)
      if (Number.isFinite(raw) && raw > 0) prices.push(Math.round(raw))
    }
  }
  if (prices.length === 0) return null
  return Math.min(...prices)
}

export function cleanProductName(value) {
  return String(value ?? '').replace(/\s+/g, ' ').trim()
}

// --------------------------------------------------------------------------
// Site URL resolution
// --------------------------------------------------------------------------
export function resolveSiteUrl(siteUrl, headers = {}) {
  if (siteUrl) {
    const normalized = String(siteUrl).replace(
      /^https?:\/\/areesperfumes\.in(?=(\/|$))/i,
      CANONICAL_ORIGIN
    )
    return normalized.replace(/\/+$/, '')
  }
  const proto = headers['x-forwarded-proto'] || 'https'
  const host = String(headers['x-forwarded-host'] || headers['host'] || '').split(',')[0].trim()
  if (!host) throw new Error('Cannot resolve the site URL: no host header and no SITE_URL configured.')
  return `${proto}://${normalizeHost(host)}`
}

// --------------------------------------------------------------------------
// XML escaping & lastmod formatting
// --------------------------------------------------------------------------
export function xmlEscape(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
}

function lastmodFromTimestamp(createdAt) {
  const match = /^\d{4}-\d{2}-\d{2}/.exec(String(createdAt ?? ''))
  return match ? match[0] : null
}

// --------------------------------------------------------------------------
// Sitemap
// --------------------------------------------------------------------------
// Public indexable commercial pages only.
// Utility/transactional routes (/cart, /checkout, /track-order, /view-order)
// are deliberately NOT included in sitemap.
export const STATIC_PAGES = [
  '/',
  '/shop',
  '/catalog',
  '/categories',
  '/brands',
  '/wholesale',
  '/hikma-exports',
  '/guides',
  '/retail',
  '/attar-perfume-shop-south-india',
  '/about',
  '/contact',
]

export function buildSitemapXml({ baseUrl, pages = STATIC_PAGES, categories = [], brands = [], products = [], guides = GUIDES }) {
  const base = String(baseUrl || CANONICAL_ORIGIN).replace(/\/+$/, '')

  const seen = new Set()
  const entries = []

  // Only list category/brand pages that have at least one live product. The
  // fallback catalog snapshot does not carry category/brand relations, so the
  // filter is applied only when the live product payload exposes them.
  const categoryIds = new Set(
    products.map((product) => product?.category_id).filter((value) => value != null)
  )
  const categorySlugs = new Set(
    products.map((product) => normalizeCategorySlug(product?.category_slug)).filter(Boolean)
  )
  const brandIds = new Set(
    products.map((product) => product?.brand_id).filter((value) => value != null)
  )
  const brandSlugs = new Set(
    products.map((product) => product?.brand_slug).filter(Boolean)
  )
  const filterCategories = categoryIds.size > 0 || categorySlugs.size > 0
  const filterBrands = brandIds.size > 0 || brandSlugs.size > 0
  const categoryHasProducts = (category) =>
    !filterCategories ||
    categoryIds.has(category.id) ||
    categorySlugs.has(normalizeCategorySlug(category.slug))
  const brandHasProducts = (brand) =>
    !filterBrands ||
    brandIds.has(brand.id) ||
    brandSlugs.has(brand.slug)

  const addEntry = (rawLoc, timestamp) => {
    if (!rawLoc) return
    const encodedLoc = encodeURI(rawLoc)
    if (seen.has(encodedLoc)) return
    seen.add(encodedLoc)
    entries.push({
      loc: encodedLoc,
      lastmod: lastmodFromTimestamp(timestamp),
    })
  }

  for (const path of pages) {
    if (!path) continue
    const cleanPath = path === '/' ? '/' : (path.startsWith('/') ? path : `/${path}`).replace(/\/+$/, '')
    addEntry(`${base}${cleanPath}`)
  }
  for (const category of categories) {
    if (!category?.slug) continue
    if (category.is_active === false) continue
    if (!categoryHasProducts(category)) continue
    const slug = normalizeCategorySlug(category.slug)
    if (!slug) continue
    addEntry(`${base}/categories/${slug}`, category.updated_at || category.created_at)
  }
  for (const guide of guides) {
    if (!guide?.slug) continue
    if (guide.is_active === false) continue
    const slug = normalizeGuideSlug(guide.slug)
    if (!slug) continue
    addEntry(`${base}/guides/${slug}`, guide.updated || guide.published)
  }
  for (const brand of brands) {
    if (!brand?.slug) continue
    if (brand.is_active === false) continue
    if (!brandHasProducts(brand)) continue
    const publicSlug = brandPublicSlug(brand.slug)
    if (!publicSlug) continue
    addEntry(`${base}/brand/${publicSlug}`, brand.updated_at || brand.created_at)
  }
  for (const product of products) {
    if (!product?.id) continue
    if (product.is_active === false) continue
    // Never emit bare UUID product URLs in sitemap.xml — they cannibalize
    // canonical slug URLs and 301-redirect anyway.
    if (!product.slug && UUID_RE.test(String(product.id))) continue
    addEntry(`${base}${productPath(product)}`, product.updated_at || product.created_at)
  }

  const body = entries
    .map(({ loc, lastmod }) => {
      const lastmodTag = lastmod ? `\n    <lastmod>${lastmod}</lastmod>` : ''
      return `  <url>\n    <loc>${xmlEscape(loc)}</loc>${lastmodTag}\n  </url>`
    })
    .join('\n')

  return (
    '<?xml version="1.0" encoding="UTF-8"?>\n' +
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    `${body}\n` +
    '</urlset>'
  )
}

// --------------------------------------------------------------------------
// Robots
// --------------------------------------------------------------------------
export function buildRobotsTxt(baseUrl) {
  const base = String(baseUrl || CANONICAL_ORIGIN).replace(/\/+$/, '')
  // Search engines and AI answer engines are explicitly welcomed, including
  // crawlers that collect content for model training. Private endpoints stay
  // blocked for every group.
  const groups = [
    ['*'],
    ['Googlebot', 'Googlebot-Image', 'Googlebot-News', 'AdsBot-Google'],
    ['Bingbot', 'msnbot'],
    ['GPTBot', 'OAI-SearchBot', 'ChatGPT-User'],
    ['ClaudeBot', 'Claude-SearchBot', 'Claude-User', 'anthropic-ai'],
    ['PerplexityBot', 'Perplexity-User'],
    ['Google-Extended'],
    ['CCBot'],
    ['Applebot', 'Applebot-Extended'],
    ['Amazonbot'],
    ['meta-externalagent', 'FacebookBot'],
    ['Bytespider'],
    ['cohere-ai'],
    ['YouBot'],
    ['Diffbot'],
    ['AI2Bot'],
  ]
  const lines = []
  for (const agents of groups) {
    lines.push(...agents.map((agent) => `User-agent: ${agent}`))
    lines.push('Allow: /', 'Disallow: /api/', 'Disallow: /admin/', '')
  }
  lines.push(`Sitemap: ${base}/sitemap.xml`, '')
  return lines.join('\n')
}

// --------------------------------------------------------------------------
// Schema.org JSON-LD Structured Data Builders
// --------------------------------------------------------------------------

function localBusinessSameAs() {
  return [
    BUSINESS.googlePlaceUrl,
    'https://www.instagram.com/hikma_exports/',
    'https://www.linkedin.com/in/hikmaexports-wholeseler-of-arees-dahab-brands-perfume-makers/',
    'https://www.reddit.com/user/Hikma-Exports775/',
    'https://www.facebook.com/p/Arees-perfumes-100063628376890',
  ].filter(Boolean)
}

function organizationSameAs() {
  return [
    BUSINESS.googlePlaceUrl,
    'https://www.instagram.com/hikma_exports/',
    'https://www.linkedin.com/in/hikmaexports-wholeseler-of-arees-dahab-brands-perfume-makers/',
    'https://www.reddit.com/user/Hikma-Exports775/',
    'https://www.facebook.com/p/Arees-perfumes-100063628376890',
  ].filter(Boolean)
}

// 1. Organization Schema
export function buildOrganizationSchema(origin = CANONICAL_ORIGIN) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': `${origin}/#organization`,
    name: 'Arees Perfumes',
    // Google Business Profile name is the ground truth for local entity
    // matching, so the GBP trading name is listed with the brand names.
    alternateName: ['Arees Attars & Perfumes'],
    description:
      'Arees Perfumes is the Chennai retail fragrance brand of Hikma Exports, offering alcohol-free attars, oud, bakhoor and perfume oils for retail and wholesale.',
    disambiguatingDescription:
      'Chennai fragrance brand for alcohol-free attars, oud, bakhoor and perfume oils, part of Hikma Exports.',
    url: origin,
    logo: `${origin}/HE%20color%20Logo.png`,
    slogan: 'Alcohol-free attars, oud and perfume oils from Chennai',
    knowsAbout: [
      'Attar',
      'Oud oil',
      'Fragrance oil',
      'Bakhoor',
      'Roll-on perfume',
      'Perfume packaging',
      'Wholesale perfume supply',
    ],
    email: WHOLESALE_CONTACT.email,
    telephone: SHOP.phoneTel,
    parentOrganization: {
      '@type': 'Organization',
      '@id': `${origin}/hikma-exports#organization`,
      name: 'Hikma Exports',
      alternateName: 'Hikma Perfumes',
      url: `${origin}/hikma-exports`,
      telephone: WHOLESALE_CONTACT.phoneTel,
      sameAs: [WHOLESALE_CONTACT.googleMapsUrl],
    },
    contactPoint: {
      '@type': 'ContactPoint',
      contactType: 'customer support',
      telephone: SHOP.phoneTel,
      email: WHOLESALE_CONTACT.email,
      areaServed: ['IN'],
      availableLanguage: ['English', 'Tamil', 'Hindi'],
    },
    address: {
      '@type': 'PostalAddress',
      ...SHOP.addressParts,
    },
    areaServed: ['Chennai', 'Tamil Nadu', 'South India', 'India'],
    sameAs: organizationSameAs(),
  }
}

// 2. WebSite Schema (SearchAction ready)
export function buildWebSiteSchema(origin = CANONICAL_ORIGIN) {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'Arees Perfumes',
    alternateName: 'Arees Attars & Perfumes',
    url: origin,
    description: DEFAULT_DESCRIPTION,
    publisher: {
      '@type': 'Organization',
      '@id': `${origin}/#organization`,
      name: 'Arees Perfumes',
      logo: {
        '@type': 'ImageObject',
        url: `${origin}/HE%20color%20Logo.png`,
      },
    },
  }
}

// 3. LocalBusiness Schema (the public Arees Attars & Perfumes shop)
export function buildLocalBusinessSchema(origin = CANONICAL_ORIGIN) {
  return {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    '@id': `${origin}/#localbusiness`,
    name: SHOP.name,
    alternateName: ['Arees Perfumes'],
    description:
      'Arees Attars & Perfumes is the Chennai retail shop of Arees Perfumes, a fragrance brand under Hikma Exports, offering alcohol-free attars, oud, bakhoor and perfume oils for retail and wholesale.',
    image: `${origin}/Hero.webp`,
    url: origin,
    telephone: SHOP.phoneTel,
    email: WHOLESALE_CONTACT.email,
    priceRange: '₹₹',
    currenciesAccepted: 'INR',
    address: {
      '@type': 'PostalAddress',
      ...SHOP.addressParts,
    },
    geo: SHOP.geo,
    hasMap: BUSINESS.mapDirectionsUrl,
    openingHoursSpecification: SHOP.hoursSpecification,
    sameAs: localBusinessSameAs(),
    parentOrganization: {
      '@id': `${origin}/#organization`,
    },
    areaServed: ['Chennai', 'Tamil Nadu', 'South India', 'India'],
  }
}

// 3a. Hikma Exports Organization Schema
export function buildHikmaExportsSchema({ origin = CANONICAL_ORIGIN, sameAs = [] } = {}) {
  const links = (Array.isArray(sameAs) ? sameAs : [sameAs]).filter(
    (link) => link && link !== '#'
  )

  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': `${origin}/hikma-exports#organization`,
    name: 'Hikma Exports',
    alternateName: ['Hikma Perfumes'],
    description:
      'Hikma Exports is a Chennai-based perfume wholesaler and exporter, and the parent company of the separate Arees and Dahab fragrance brands. Its fragrance identity, Hikma Perfumes, supplies attars, oud oils, fragrance oils, bakhoor and perfume packaging for wholesale and export.',
    disambiguatingDescription:
      'Chennai, India B2B fragrance manufacturer and exporter (parent wholesale division of Arees Perfumes and Dahab, distinct from unrelated pharmaceutical or third-party fragrance companies).',
    url: `${origin}/hikma-exports`,
    logo: `${origin}/HE%20color%20Logo.png`,
    email: WHOLESALE_CONTACT.email,
    telephone: WHOLESALE_CONTACT.phoneTel,
    address: {
      '@type': 'PostalAddress',
      ...WHOLESALE_CONTACT.addressParts,
    },
    hasMap: WHOLESALE_CONTACT.googleMapsUrl,
    openingHoursSpecification: WHOLESALE_CONTACT.hoursSpecification,
    ...(links.length ? { sameAs: links } : {}),
    contactPoint: {
      '@type': 'ContactPoint',
      contactType: 'sales',
      telephone: WHOLESALE_CONTACT.phoneTel,
      email: WHOLESALE_CONTACT.email,
      areaServed: ['IN', 'AE', 'SG', 'MY', 'LK', 'SA', 'MV'],
      availableLanguage: ['English', 'Tamil', 'Hindi'],
      hoursAvailable: {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
        opens: '10:00',
        closes: '21:00',
      },
    },
    brand: [
      {
        '@type': 'Brand',
        name: 'Arees Perfumes',
        url: `${origin}/brand/arees`,
      },
      {
        '@type': 'Brand',
        name: 'Dahab',
        url: `${origin}/brand/dahab`,
      },
    ],
    areaServed: ['India', 'United Arab Emirates', 'Singapore', 'Malaysia', 'Sri Lanka', 'Saudi Arabia', 'Maldives'],
    knowsAbout: [
      'Attars',
      'Oud oils',
      'Fragrance oils',
      'Bakhoor',
      'Perfume packaging',
      'Wholesale perfume supply',
      'Perfume export',
      'Private label perfume',
      'Event and function fragrance orders',
      'GST invoicing',
      'IEC export documentation',
    ],
  }
}

// 3b. Wholesale Service Schema
export function buildWholesaleServiceSchema({ origin = CANONICAL_ORIGIN } = {}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Service',
    '@id': `${origin}/wholesale#service`,
    name: 'Wholesale Attars & Perfume Oils Supply',
    serviceType: 'Wholesale attar and perfume oil supply',
    description:
      'Wholesale supply of alcohol-free attars, oud and fragrance oils, roll-on perfumes, bakhoor and perfume packaging from Hikma Exports in Chennai, for retailers, perfumers, distributors and export buyers. Loose attar and fragrance oil orders start at 100 g; the separate Arees and Dahab brands start from 6 pieces with live per-brand tiers.',
    url: `${origin}/wholesale`,
    provider: {
      '@type': 'Organization',
      name: 'Hikma Exports',
      alternateName: 'Hikma Perfumes',
      url: `${origin}/hikma-exports`,
      telephone: WHOLESALE_CONTACT.phoneTel,
      email: WHOLESALE_CONTACT.email,
      address: {
        '@type': 'PostalAddress',
        ...WHOLESALE_CONTACT.addressParts,
      },
    },
    areaServed: ['India', 'United Arab Emirates', 'Singapore', 'Malaysia', 'Sri Lanka', 'Saudi Arabia', 'Maldives'],
    availableChannel: {
      '@type': 'ServiceChannel',
      servicePhone: {
        '@type': 'ContactPoint',
        telephone: WHOLESALE_CONTACT.phoneTel,
        contactType: 'sales',
        email: WHOLESALE_CONTACT.email,
        hoursAvailable: {
          '@type': 'OpeningHoursSpecification',
          dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
          opens: '10:00',
          closes: '21:00',
        },
      },
      serviceUrl: `${origin}/wholesale`,
    },
  }
}

// 4. FAQPage Schema
export function buildFAQSchema(faqs = []) {
  const entries = Array.isArray(faqs)
    ? faqs.filter((faq) => faq?.question && faq?.answer)
    : []
  if (entries.length === 0) return null

  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: entries.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer,
      },
    })),
  }
}

// 5. Product Schema (with Binary Stock Availability: InStock / OutOfStock)
// `variant` lets callers describe the exact purchasable size the visitor has
// selected. When omitted, the product's default variant is used.
function isPackagingProduct(product) {
  const haystack = `${product?.name || ''} ${product?.category_name || ''}`
  return /bottle|packaging|sprayer|empty jar|perfume box/i.test(haystack)
}

function packagingFallbackDescription(productName) {
  return `${productName} - wholesale perfume and attar packaging supplied from Chennai. Suitable for retail and bulk orders, with delivery across India.`
}

export function buildProductSchema(product, origin = CANONICAL_ORIGIN, variant = null) {
  if (!product) return null

  const variants = Array.isArray(product.variants) ? product.variants : []
  const activeVariants = variants.filter(
    (item) =>
      item &&
      item.active !== false &&
      Number(item.total_price ?? item.price ?? 0) > 0
  )
  const selectedVariant =
    variant ||
    (activeVariants.length > 0
      ? activeVariants.reduce((lowest, current) =>
          Number(current.total_price ?? current.price ?? 0) < Number(lowest.total_price ?? lowest.price ?? 0)
            ? current
            : lowest
        )
      : null)

  const hasKnownStock =
    typeof product.is_in_stock === 'boolean' || product.stock_quantity != null
  const inStock = isProductInStock(product)
  const availability = hasKnownStock
    ? inStock
      ? 'https://schema.org/InStock'
      : 'https://schema.org/OutOfStock'
    : undefined
  const brandName = cleanProductName(product.brand_name) || 'Arees Perfumes'
  const productName = cleanProductName(product.name) || 'Product'
  const categoryName = cleanProductName(product.category_name)
  const cleanDescription = String(product.description || '').replace(/\s+/g, ' ').trim()
  const packaging = isPackagingProduct(product)
  const productUrl = `${origin}${productPath(product)}`
  const image = cloudinarySrc(product.image, { width: 1200 }) || product.image

  const variantPrice = (item) => {
    const value = Number(item?.total_price ?? item?.price ?? 0)
    return Number.isFinite(value) && value > 0 ? value : 0
  }
  const variantName = (item) => {
    if (!item) return productName
    const label = item.display_label
      || (item.quantity_value != null && item.quantity_unit
        ? `${item.quantity_value} ${item.quantity_unit}`
        : '')
    return label ? `${productName} - ${label}` : productName
  }
  const offerBase = {
    priceCurrency: 'INR',
    ...(availability ? { availability } : {}),
    itemCondition: 'https://schema.org/NewCondition',
    url: productUrl,
    seller: {
      '@type': 'LocalBusiness',
      '@id': `${origin}/#localbusiness`,
      name: SHOP.name,
      url: origin,
    },
    hasMerchantReturnPolicy: {
      '@type': 'MerchantReturnPolicy',
      applicableCountry: 'IN',
      returnPolicyCategory: 'https://schema.org/MerchantReturnFiniteReturnWindow',
      merchantReturnDays: 23,
      merchantReturnLink: `${origin}/shipping-returns`,
    },
  }

  let offers
  let hasVariant

  if (variant && selectedVariant) {
    offers = {
      '@type': 'Offer',
      ...offerBase,
      price: variantPrice(selectedVariant),
      name: variantName(selectedVariant),
      sku: selectedVariant.id || product.id,
    }
  } else if (activeVariants.length > 1) {
    const prices = activeVariants.map(variantPrice).filter((value) => value > 0)
    offers = {
      '@type': 'AggregateOffer',
      ...offerBase,
      lowPrice: Math.min(...prices),
      highPrice: Math.max(...prices),
      offerCount: activeVariants.length,
    }
    hasVariant = activeVariants.map((item) => ({
      '@type': 'Product',
      name: variantName(item),
      sku: item.id,
      offers: {
        '@type': 'Offer',
        ...offerBase,
        price: variantPrice(item),
      },
    }))
  } else {
    const price = selectedVariant ? variantPrice(selectedVariant) : Number(product.price || 0)
    if (Number.isFinite(price) && price > 0) {
      offers = {
        '@type': 'Offer',
        ...offerBase,
        price,
        name: variantName(selectedVariant),
        sku: selectedVariant?.id || product.id,
      }
    }
  }

  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: productName,
    url: productUrl,
    ...(product.sku || product.id ? { sku: String(product.sku || product.id) } : {}),
    image: image ? [image] : [`${origin}/Hero.webp`],
    description:
      packaging
        ? packagingFallbackDescription(productName)
        : cleanDescription ||
          `Shop ${productName} from Arees Perfumes. Pure, long-lasting attar crafted with excellence in Chennai.`,
    brand: {
      '@type': 'Brand',
      name: brandName,
    },
    ...(categoryName ? { category: categoryName } : {}),
    ...(offers ? { offers } : {}),
    ...(hasVariant ? { hasVariant } : {}),
  }
}

// 4a. Product page SEO descriptor (title, description, canonical, schema).
// Shared by the React page and the server-rendered /api/meta function so the
// crawler-visible head and the client-updated head always match.
export function buildProductSeo(product, { origin = CANONICAL_ORIGIN, variant = null } = {}) {
  if (!product) return null

  const brandTitle = cleanProductName(product.brand_name) || 'Arees Perfumes'
  const catTitle = cleanProductName(product.category_name)
  const productName = cleanProductName(product.name) || 'Product'
  // Only add the brand segment when it is a real distinct brand; otherwise the
  // suffix would read "| Arees Perfumes | Arees Perfumes".
  const brandSuffix =
    brandTitle && brandTitle.trim().toLowerCase() !== 'arees perfumes' ? ` | ${brandTitle}` : ''
  const packaging = isPackagingProduct(product)
  const title = packaging
    ? `${productName}${catTitle ? ` - ${catTitle}` : ''} | Wholesale Packaging`
    : catTitle
      ? (productName.toLowerCase().includes(catTitle.toLowerCase())
          ? `${productName}${brandSuffix} | Arees Perfumes`
          : `${productName} - ${catTitle}${brandSuffix} | Arees Perfumes`)
      : `${productName}${brandSuffix} | Arees Perfumes`

  const cleanDbDesc = String(product.description || '').replace(/\s+/g, ' ').trim()
  const lowerCat = catTitle.toLowerCase()
  const productType = packaging
    ? 'perfume packaging'
    : lowerCat
      ? (lowerCat.includes('oil') ? lowerCat : `${lowerCat} oil`)
      : 'fragrance'

  // SERP snippet upgrade: append honest price/availability/delivery cues so
  // product results carry a reason to click. Never invent a price — the floor
  // comes from the same variant data the page renders.
  const variantPrices = (Array.isArray(product.variants) ? product.variants : [])
    .map((item) => Number(item?.total_price ?? item?.price ?? 0))
    .filter((value) => Number.isFinite(value) && value > 0)
  const lowestPrice = variantPrices.length > 0
    ? Math.min(...variantPrices)
    : Number(product.price || 0)
  const inStock = isProductInStock(product)
  const suffixBits = []
  if ((packaging || !cleanDbDesc.includes('₹')) && Number.isFinite(lowestPrice) && lowestPrice > 0) {
    suffixBits.push(`From ₹${Math.round(lowestPrice)}`)
  }
  suffixBits.push(inStock ? 'in stock' : 'check availability')
  suffixBits.push(packaging ? 'wholesale' : 'alcohol-free')
  suffixBits.push('delivery across India')
  const snippetSuffix = suffixBits.join(' · ')

  const truncateWords = (value, maxLength) => {
    const text = String(value ?? '').replace(/\s+/g, ' ').trim()
    if (text.length <= maxLength) return text
    const sentenceEnd = text.slice(0, maxLength + 1).search(/[.!?](?=\s|$)/)
    if (sentenceEnd >= Math.max(40, Math.floor(maxLength * 0.6))) {
      return text.slice(0, sentenceEnd + 1)
    }
    const cutoff = Math.max(0, maxLength - 1)
    const slice = text.slice(0, cutoff)
    const lastSpace = slice.lastIndexOf(' ')
    const safe = lastSpace > Math.max(20, Math.floor(cutoff * 0.6))
      ? slice.slice(0, lastSpace)
      : slice
    return `${safe.replace(/[\s,;:.!?-]+$/, '')}…`
  }

  const withSnippetSuffix = (base) => {
    const separator = ' — '
    const room = 160 - separator.length - snippetSuffix.length
    if (room >= 40) {
      return `${truncateWords(base, room)}${separator}${snippetSuffix}`
    }
    return truncateWords(base, 160)
  }

  let description
  if (packaging) {
    description = withSnippetSuffix(packagingFallbackDescription(productName))
  } else if (cleanDbDesc && cleanDbDesc.length >= 60) {
    description = withSnippetSuffix(cleanDbDesc)
  } else if (cleanDbDesc) {
    description = withSnippetSuffix(
      `${cleanDbDesc}. 100% alcohol-free concentrated ${productType} by ${brandTitle}.`
    )
  } else {
    description = withSnippetSuffix(
      `Discover ${productName} by ${brandTitle}. Authentic alcohol-free concentrated ${productType} for retail and wholesale.`
    )
  }

  const breadcrumbs = [
    { name: 'Home', path: '/' },
    { name: 'Shop', path: '/shop' },
  ]
  if (product.brand_name) {
    breadcrumbs.push({
      name: cleanProductName(product.brand_name),
      path: `/brand/${brandPublicSlug(product.brand_slug || 'arees')}`,
    })
  }
  if (catTitle) {
    breadcrumbs.push({
      name: catTitle,
      path: `/categories/${normalizeCategorySlug(product.category_slug || 'attars')}`,
    })
  }
  breadcrumbs.push({ name: productName, path: productPath(product) })

  return {
    title,
    description,
    canonical: productPath(product),
    image: cloudinarySrc(product.image, { width: 1200 }) || product.image || DEFAULT_OG_IMAGE,
    // The exact image the PDP renders above the fold. api/meta.js preloads
    // this URL so React does not discover the LCP image several seconds late.
    lcpImage: cloudinarySrc(product.image, { width: 900 }) || product.image || DEFAULT_OG_IMAGE,
    lcpImageSrcSet: cloudinarySrcSet(product.image, [450, 600, 900]),
    type: 'product',
    schema: [
      buildProductSchema(product, origin, variant),
      buildBreadcrumbsSchema(breadcrumbs, origin),
    ].filter(Boolean),
  }
}

export function buildCollectionPageSchema({
  name,
  description,
  path,
  products = [],
  origin = CANONICAL_ORIGIN,
} = {}) {
  const collectionName = cleanProductName(name)
  if (!collectionName || !path) return null
  const items = (Array.isArray(products) ? products : [])
    .filter((product) => product?.id)
    .slice(0, 24)
  if (items.length === 0) return null

  const url = String(path).startsWith('http')
    ? String(path)
    : `${origin}${String(path).startsWith('/') ? path : `/${path}`}`

  return {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: collectionName,
    description: description || undefined,
    url,
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: items.length,
      itemListElement: items.map((product, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        url: `${origin}${productPath(product)}`,
        name: cleanProductName(product.name) || undefined,
      })),
    },
  }
}

// 4b. Category page SEO descriptor.
export function buildCategorySeo(category, slug, { origin = CANONICAL_ORIGIN, products = [] } = {}) {
  const catName = cleanProductName(category?.name) || 'Category'
  const canonicalSlug = normalizeCategorySlug(slug)
  const lowerSlug = canonicalSlug.toLowerCase()

  let title = `${catName} | Pure Attars & Fragrance Oils | Arees Perfumes`
  let description = category?.description || `Explore authentic ${catName} at Arees Perfumes. 100% alcohol-free concentrated oils and traditional fragrances delivered across India.`
  let introDesc = category?.description || null

  if (lowerSlug === '10') {
    title = 'Wholesale Fragrance Oils & Attar Bases in Chennai | Hikma Exports'
    description = 'Source concentrated fragrance oils and attar bases in bulk from Hikma Exports in Mannadi, Chennai. Explore 290+ alcohol-free scents for retailers, perfumers and export buyers.'
    introDesc = 'Explore concentrated fragrance oils and traditional attar bases supplied by Hikma Exports from Mannadi, George Town, Chennai. The range covers floral, woody, musky, amber and oud-led profiles for retailers, perfumers, distributors and export buyers. Share the scents, pack sizes and quantities you need for a wholesale quotation.'
  } else if (lowerSlug === '1') {
    title = 'Wholesale Roll-On Attars in Chennai | Arees and Dahab | Hikma Exports'
    description = 'Source alcohol-free 6ml and 8ml roll-on attars in bulk from Arees Perfumes and Dahab. Wholesale and export enquiries are handled by Hikma Exports in Mannadi, Chennai.'
    introDesc = 'Browse ready-to-retail roll-on attars from the Arees and Dahab collections, supplied wholesale by Hikma Exports in Chennai. These alcohol-free fragrance oils are packed for retail shelves, gifting and distribution. Share your preferred scents, pack sizes and quantities to request wholesale pricing.'
  } else if (lowerSlug.includes('fragrance') || lowerSlug.includes('oil')) {
    title = 'Fragrance Oils & Pure Concentrated Attars | Arees Perfumes'
    description = 'Discover premium fragrance oils and concentrated attars by Arees Perfumes. Artisanal alcohol-free perfume oils crafted for daily wear and distinctive longevity.'
    introDesc = introDesc || 'Explore our comprehensive selection of concentrated fragrance oils and traditional attars. Each blend is formulated without alcohol, delivering authentic scent throw, rich skin warmth, and all-day longevity.'
  } else if (lowerSlug.includes('roll') || lowerSlug.includes('pocket')) {
    title = 'Roll-On Attars & Pocket Perfumes | Alcohol-Free Oils | Arees Perfumes'
    description = 'Shop pocket-friendly roll-on attars and pure perfume oils from Arees and Dahab. Convenient rollerballs, travel-ready sizes, and intense fragrance oils.'
    introDesc = introDesc || 'Convenient, travel-ready roll-on attars designed for effortless touch-ups throughout the day. Handcrafted with concentrated, skin-friendly essential oils that last for hours.'
  } else if (lowerSlug.includes('bakhoor') || lowerSlug.includes('bukhoor')) {
    title = 'Bakhoor & Traditional Incense Fragrances | Arees Perfumes'
    description = 'Artisanal Bakhoor, scented wood chips, and oriental incense by Arees Perfumes. Infuse your living spaces and garments with rich Arabian oud and amber aromas.'
    introDesc = introDesc || 'Immerse your spaces in oriental luxury with Arees artisanal bakhoor. Formulated with aromatic wood chips, precious resins, and pure fragrance oils.'
  } else if (lowerSlug.includes('display') || lowerSlug.includes('bottle')) {
    title = 'Attar Display Bottles & Crystal Vials | Arees Perfumes'
    description = 'Elegant attar display bottles, crystal perfume flacons, and traditional applicators. Perfect for vanity displays, gifts, and bespoke fragrance oils.'
    introDesc = introDesc || 'Finely crafted glass and crystal display bottles for attars and concentrated oils. Featuring glass wand applicators and airtight caps.'
  }

  // Editorial category copy (all 10 live categories) keyed by category NAME,
  // overriding scrambled/empty DB descriptions. Looked up defensively: no
  // editorial match means the slug-branch values above stand unchanged.
  const editorial = getCategoryContent(category)
  if (editorial) {
    if (editorial.title) title = editorial.title
    if (editorial.metaDescription) description = editorial.metaDescription
    if (editorial.intro) introDesc = editorial.intro
  }

  // Retail-only categories advertise an honest "from ₹" price (approved
  // decision: publish price ranges to lift SERP CTR). The two wholesale
  // category pages (ids 1 and 10) quote on request instead.
  const isWholesaleCategory = canonicalSlug === '1' || canonicalSlug === '10'
  const priceFrom = priceFromProducts(products)
  if (!isWholesaleCategory && priceFrom && !description.includes('₹')) {
    description = `${description} Prices from ₹${priceFrom}.`
  }

  const breadcrumbs = [
    { name: 'Home', path: '/' },
    { name: 'Categories', path: '/categories' },
    { name: catName, path: `/categories/${canonicalSlug}` },
  ]

  return {
    name: catName,
    title,
    description,
    introDesc,
    canonical: `/categories/${canonicalSlug}`,
    type: 'website',
    schema: [
      buildBreadcrumbsSchema(breadcrumbs, origin),
      buildCollectionPageSchema({
        name: catName,
        description,
        path: `/categories/${canonicalSlug}`,
        products,
        origin,
      }),
    ].filter(Boolean),
  }
}

// 4c. Brand page SEO descriptor.
export function buildBrandSeo(brand, slug, { origin = CANONICAL_ORIGIN, products = [] } = {}) {
  const display = brandDisplay(brand, slug)
  const publicSlug = display.slug
  const brandName = display.name
  const title = display.title
  const description = display.description

  const breadcrumbs = [
    { name: 'Home', path: '/' },
    { name: 'Shop', path: '/shop' },
    { name: brandName, path: `/brand/${publicSlug}` },
  ]

  return {
    brandName,
    title,
    description,
    canonical: `/brand/${publicSlug}`,
    type: 'website',
    schema: [
      buildBreadcrumbsSchema(breadcrumbs, origin),
      buildCollectionPageSchema({
        name: brandName,
        description,
        path: `/brand/${publicSlug}`,
        products,
        origin,
      }),
    ].filter(Boolean),
  }
}

// 4d. Wholesale landing page SEO descriptor.
export function buildWholesaleSeo({ origin = CANONICAL_ORIGIN } = {}) {
  return {
    title: 'Wholesale Attars, Bulk Fragrance Oils & Export Supply | Arees Chennai',
    description:
      'Source bulk fragrance oils, roll-on attars, and perfumery bottles from Chennai for South India retail counters and export to UAE, Singapore, Malaysia & GCC.',
    canonical: '/wholesale',
    image: DEFAULT_OG_IMAGE,
    type: 'website',
    schema: [
      buildWholesaleServiceSchema({ origin }),
      buildFAQSchema(WHOLESALE.faqs),
      buildBreadcrumbsSchema(
        [
          { name: 'Home', path: '/' },
          { name: 'Wholesale Attars', path: '/wholesale' },
        ],
        origin
      ),
    ].filter(Boolean),
  }
}

// 4e. Hikma Exports entity page SEO descriptor.
export function buildHikmaExportsSeo({ origin = CANONICAL_ORIGIN, sameAs = HIKMA_EXPORTS.sameAs } = {}) {
  return {
    title: 'Hikma Exports Chennai — Wholesale Attar & Fragrance Oil Exporter',
    description:
      'Hikma Exports (Chennai, India) is the B2B wholesale & export division behind Arees Perfumes, supplying attars, fragrance oils & perfumery packaging globally.',
    canonical: '/hikma-exports',
    image: DEFAULT_OG_IMAGE,
    type: 'website',
    schema: [
      buildHikmaExportsSchema({ origin, sameAs }),
      buildWholesaleServiceSchema({ origin }),
      buildFAQSchema(HIKMA_EXPORTS.faqs),
      buildBreadcrumbsSchema(
        [
          { name: 'Home', path: '/' },
          { name: 'Hikma Exports', path: '/hikma-exports' },
        ],
        origin
      ),
    ].filter(Boolean),
  }
}

// 4e-2. Chennai / South India local landing page SEO descriptor.
export function buildSouthIndiaSeo({ origin = CANONICAL_ORIGIN } = {}) {
  return {
    title: 'Attar Shop in Chennai & South India | Arees Perfumes',
    description:
      'Attar shop in Chennai for attars, oud, bakhoor and roll-on perfume oils. Retail and wholesale supply delivered across Chennai and South India.',
    canonical: '/attar-perfume-shop-south-india',
    image: DEFAULT_OG_IMAGE,
    type: 'website',
    schema: [
      buildBreadcrumbsSchema(
        [
          { name: 'Home', path: '/' },
          { name: 'Attar Shop in Chennai', path: '/attar-perfume-shop-south-india' },
        ],
        origin
      ),
      buildFAQSchema(SOUTH_INDIA.faqs),
      buildLocalBusinessSchema(origin),
    ].filter(Boolean),
  }
}

// 4f. Editorial guides index and article SEO descriptors.
export function buildGuidesIndexSeo({ origin = CANONICAL_ORIGIN } = {}) {
  return {
    title: 'Attar, Perfume Oil & Wholesale Guides | Arees Perfumes',
    description:
      'Practical guides to attars, perfume oils, storage, gifting, private label and wholesale fragrance buying from Arees Perfumes and Hikma Exports in Chennai.',
    canonical: '/guides',
    image: DEFAULT_OG_IMAGE,
    type: 'website',
    schema: buildBreadcrumbsSchema(
      [
        { name: 'Home', path: '/' },
        { name: 'Guides', path: '/guides' },
      ],
      origin
    ),
  }
}

export function buildArticleSchema(guide, { origin = CANONICAL_ORIGIN } = {}) {
  if (!guide?.slug || !guide?.title) return null
  const url = `${origin}/guides/${normalizeGuideSlug(guide.slug)}`
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: guide.title,
    description: guide.description,
    image: guide.image ? [absoluteAssetUrl(guide.image, origin)] : [`${origin}/Hero.webp`],
    datePublished: guide.published || guide.updated || undefined,
    dateModified: guide.updated || guide.published || undefined,
    author: {
      '@type': 'Organization',
      name: 'Arees Perfumes',
      url: origin,
    },
    publisher: {
      '@type': 'Organization',
      name: 'Arees Perfumes',
      logo: {
        '@type': 'ImageObject',
        url: `${origin}/HE%20color%20Logo.png`,
      },
    },
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': url,
    },
    articleSection: guide.category || 'Fragrance Guides',
  }
}

function absoluteAssetUrl(value, origin = CANONICAL_ORIGIN) {
  if (!value) return DEFAULT_OG_IMAGE
  if (/^https?:\/\//i.test(String(value))) return String(value)
  return `${origin}${String(value).startsWith('/') ? value : `/${value}`}`
}

export function buildGuideSeo(guide, { origin = CANONICAL_ORIGIN } = {}) {
  if (!guide?.slug || !guide?.title) return null
  const slug = normalizeGuideSlug(guide.slug)
  return {
    title: guide.seoTitle || `${guide.title} | Arees Perfumes`,
    description: guide.description,
    canonical: `/guides/${slug}`,
    image: absoluteAssetUrl(guide.image, origin),
    type: 'article',
    schema: [
      buildArticleSchema(guide, { origin }),
      buildFAQSchema(guide.faqs),
      buildBreadcrumbsSchema(
        [
          { name: 'Home', path: '/' },
          { name: 'Guides', path: '/guides' },
          { name: guide.title, path: `/guides/${slug}` },
        ],
        origin
      ),
    ].filter(Boolean),
  }
}

const CATALOG_FAQS = [
  {
    question: 'What is the Arees Perfumes catalogue?',
    answer:
      'The Arees Perfumes catalogue lists retail and wholesale formats for Arees and Dahab attars, bakhoor, luxury roll-ons and bulk fragrance oils from Chennai.',
  },
  {
    question: 'What is the minimum order quantity?',
    answer:
      'Loose attar and fragrance oils start at 100 g. Branded Arees and Dahab roll-on packs start from 6 pieces depending on the line.',
  },
  {
    question: 'Are the catalogue attars alcohol-free?',
    answer:
      'Attar, oud and fragrance-oil lines are confirmed alcohol-free concentrates. Bakhoor is a separate 50 g incense range with no alcohol-free confirmation.',
  },
  {
    question: 'Where can I enquire about export orders?',
    answer:
      'Export orders are quoted in writing by the Chennai desk. Confirmed destinations include the UAE, Singapore, Malaysia, Sri Lanka, Saudi Arabia and the Maldives.',
  },
]

const STATIC_PAGE_SEO = {
  '/hikma-exports': buildHikmaExportsSeo(),
  '/guides': buildGuidesIndexSeo(),
  '/catalog': {
    title: 'Product Catalogue & Price Sheet | Hikma Exports — Arees Perfumes',
    description:
      'Retail and wholesale catalogue of Arees and Dahab attars, bakhoor, luxury roll-ons and bulk fragrance oils from Chennai, with confirmed price tiers and MOQ.',
    canonical: '/catalog',
    type: 'website',
    schema: [
      buildOrganizationSchema(),
      buildBreadcrumbsSchema([
        { name: 'Home', path: '/' },
        { name: 'Product Catalogue', path: '/catalog' },
      ]),
      buildFAQSchema(CATALOG_FAQS),
    ].filter(Boolean),
  },
  '/about': {
    title: 'About Arees Perfumes | Hikma Exports Chennai',
    description:
      'Learn about Arees Perfumes, a Chennai fragrance brand under Hikma Exports, offering alcohol-free attars, oud and perfume oils for retail and wholesale.',
    canonical: '/about',
    type: 'website',
    schema: [
      buildBreadcrumbsSchema([
        { name: 'Home', path: '/' },
        { name: 'About Us', path: '/about' },
      ]),
      buildFAQSchema(ABOUT.faqs),
    ].filter(Boolean),
  },
  '/wholesale': buildWholesaleSeo(),
  '/contact': {
    title: 'Contact Arees Perfumes | Chennai',
    description:
      'Contact Arees Perfumes in Chennai for retail orders, wholesale enquiries and fragrance consultations.',
    canonical: '/contact',
    type: 'website',
    schema: buildBreadcrumbsSchema([
      { name: 'Home', path: '/' },
      { name: 'Contact Us', path: '/contact' },
    ]),
  },
  '/shop': {
    title: 'Shop Premium Attars, Oud & Perfumes | Arees Perfumes',
    description:
      'Shop premium attars, oud, perfumes and traditional fragrance oils from Arees Perfumes. Discover long-lasting, alcohol-free scents crafted in Chennai.',
    canonical: '/shop',
    type: 'website',
    schema: buildBreadcrumbsSchema([
      { name: 'Home', path: '/' },
      { name: 'Shop', path: '/shop' },
    ]),
  },
  '/categories': {
    title: 'All Fragrance Categories | Arees Perfumes',
    description:
      'Explore all fragrance categories at Arees Perfumes. Discover pure attars, oud oils, musk, and traditional perfumes crafted with excellence in Chennai.',
    canonical: '/categories',
    type: 'website',
    schema: buildBreadcrumbsSchema([
      { name: 'Home', path: '/' },
      { name: 'Categories', path: '/categories' },
    ]),
  },
  '/brands': {
    title: 'Our Fragrance Brands | Arees Perfumes',
    description:
      'Discover our exclusive collections of authentic luxury attars, perfumes, and oud oils crafted with heritage and excellence.',
    canonical: '/brands',
    type: 'website',
    schema: buildBreadcrumbsSchema([
      { name: 'Home', path: '/' },
      { name: 'Brands', path: '/brands' },
    ]),
  },
  '/retail': {
    title: 'Retail Attars & Pure Perfume Oils | Buy Online | Arees Perfumes',
    description:
      'Discover pure retail attars and alcohol-free perfume oils from Arees Perfumes. Handcrafted roll-on attars, artisanal oud, musk, and floral blends delivered across India.',
    canonical: '/retail',
    type: 'website',
    schema: buildBreadcrumbsSchema([
      { name: 'Home', path: '/' },
      { name: 'Retail Attars', path: '/retail' },
    ]),
  },
  '/attar-perfume-shop-south-india': buildSouthIndiaSeo(),
}

export function buildStaticPageSeo(slug) {
  const key = String(slug || '').replace(/^\/+|\/+$/g, '')
  const path = key ? `/${key}` : '/'
  const descriptor = STATIC_PAGE_SEO[path]
  if (!descriptor) return null
  return {
    image: DEFAULT_OG_IMAGE,
    ...descriptor,
  }
}

// 6. BreadcrumbList Schema
export function buildBreadcrumbsSchema(crumbs = [], origin = CANONICAL_ORIGIN) {
  if (!Array.isArray(crumbs) || crumbs.length === 0) return null

  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: crumbs.map((crumb, index) => {
      const itemUrl = crumb.path.startsWith('http')
        ? crumb.path
        : `${origin}${crumb.path.startsWith('/') ? crumb.path : `/${crumb.path}`}`
      return {
        '@type': 'ListItem',
        position: index + 1,
        name: crumb.name,
        item: itemUrl,
      }
    }),
  }
}
