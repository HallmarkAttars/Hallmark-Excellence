// Vercel serverless function — server-rendered <head> for dynamic routes.
//
// vercel.json rewrites /product/:id, /categories/:slug and /brand/:slug here.
// The function fetches the public API record, builds the same SEO descriptor
// the React page uses, injects it into the built index.html shell, and returns
// the real HTTP status (404 for missing records instead of a soft-200 SPA).
//
// The shell is fetched from /index.html (a static file), never from the
// rewritten route itself, so there is no rewrite recursion.

import {
  CANONICAL_ORIGIN,
  DEFAULT_OG_IMAGE,
  DEFAULT_TITLE,
  DEFAULT_DESCRIPTION,
  buildOrganizationSchema,
  buildWebSiteSchema,
  buildLocalBusinessSchema,
  buildProductSeo,
  buildCategorySeo,
  buildBrandSeo,
  buildStaticPageSeo,
  buildGuideSeo,
  normalizeCategorySlug,
  cleanProductName,
  productPath,
  priceFromProducts,
  buildFAQSchema,
} from '../src/utils/seo.js'
import { brandApiSlug, brandPublicSlug } from '../src/utils/brandSlug.js'
import { brandDisplay } from '../src/utils/brandDisplay.js'
import { cloudinarySrc, cloudinarySrcSet } from '../src/utils/productImage.js'
import { ABOUT, BUSINESS, CONTACT, HERO, HOME_FAQS, HIKMA_EXPORTS, SHOP, SOUTH_INDIA, WHOLESALE, WHOLESALE_CONTACT } from '../src/data/content.js'
import { getCategoryContent } from '../src/data/categoryContent.js'
import { GUIDES, getGuideBySlug } from '../src/data/guides.js'

// Read at request time so the same module works on runtimes (Cloudflare Pages
// Functions) where `process.env` is populated per request, not at import.
function apiBaseUrl() {
  return process.env.VITE_API_BASE_URL || 'https://api.areesperfumes.in/api'
}
const FETCH_TIMEOUT_MS = 5000
const SHELL_TIMEOUT_MS = 3000

// Last-good rendered metadata per route. Vercel keeps a warm function instance
// for a while, so when the upstream API is briefly unreachable we can still
// serve the page a crawler or customer saw minutes ago instead of a 503.
// Entries are also covered by the CDN's stale-while-revalidate window.
const SEO_CACHE = globalThis.__AREES_SEO_CACHE__ || new Map()
globalThis.__AREES_SEO_CACHE__ = SEO_CACHE
const SEO_CACHE_TTL_MS = 7 * 24 * 60 * 60 * 1000
const SEO_CACHE_MAX_ENTRIES = 300

function seoCacheKey({ type, id, slug }) {
  const key = type === 'product' ? id : slug || id
  return `${type}:${String(key || '').trim().toLowerCase()}`
}

function readSeoCached(key) {
  const entry = SEO_CACHE.get(key)
  if (!entry) return null
  if (Date.now() - entry.cachedAt > SEO_CACHE_TTL_MS) {
    SEO_CACHE.delete(key)
    return null
  }
  return entry
}

function writeSeoCached(key, value) {
  if (value?.status !== 200) return
  if (SEO_CACHE.size >= SEO_CACHE_MAX_ENTRIES) {
    const oldest = SEO_CACHE.keys().next().value
    if (oldest !== undefined) SEO_CACHE.delete(oldest)
  }
  SEO_CACHE.set(key, { ...value, cachedAt: Date.now() })
}

function httpError(status, message) {
  const error = new Error(message)
  error.status = status
  return error
}

async function fetchJson(path) {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS)
  try {
    const res = await fetch(`${apiBaseUrl()}${path}`, {
      signal: controller.signal,
      headers: { accept: 'application/json' },
    })
    if (!res.ok) throw httpError(res.status, `Upstream ${path} responded ${res.status}`)
    return await res.json()
  } finally {
    clearTimeout(timer)
  }
}

// fetchJson that degrades to null instead of throwing — used for enrichment
// data (hub-page links) where a failure must not fail the whole page.
async function safeFetchJson(path) {
  try {
    return await fetchJson(path)
  } catch {
    return null
  }
}

function readQuery(req) {
  if (req && req.query && typeof req.query === 'object') return req.query
  try {
    return Object.fromEntries(new URL(req?.url || '/', 'http://localhost').searchParams)
  } catch {
    return {}
  }
}

function absoluteUrl(value) {
  if (!value) return DEFAULT_OG_IMAGE
  if (/^https?:\/\//i.test(String(value))) return String(value)
  return `${CANONICAL_ORIGIN}${String(value).startsWith('/') ? value : `/${value}`}`
}

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

export function buildNotFoundSeo() {
  return {
    title: 'Page Not Found | Arees Perfumes',
    description: 'The page you requested could not be found. Browse authentic attars, oud, and fragrance oils at Arees Perfumes.',
    canonical: null,
    image: DEFAULT_OG_IMAGE,
    type: 'website',
    robots: 'noindex,follow',
    schema: [],
  }
}

const UTILITY_PAGE_SEO = {
  cart: {
    title: 'Shopping Cart | Arees Perfumes',
    description: 'Review the attars and fragrance oils in your Arees Perfumes shopping cart.',
  },
  checkout: {
    title: 'Checkout | Arees Perfumes',
    description: 'Complete your Arees Perfumes order securely.',
  },
  'track-order': {
    title: 'Track Order | Arees Perfumes',
    description: 'Track the status of your Arees Perfumes order.',
  },
  'view-order': {
    title: 'View Order | Arees Perfumes',
    description: 'View the details of your Arees Perfumes order.',
  },
  'privacy-policy': {
    title: 'Privacy & Cookies Policy | Arees Perfumes',
    description: 'How Arees Perfumes and Hikma Exports collect, use, share and protect the personal, order and analytics data you share on this website.',
  },
  terms: {
    title: 'Terms of Service | Arees Perfumes',
    description: 'Terms for buying from Arees Perfumes online, including payment, delivery, returns, international orders and the legal entity behind the storefront.',
  },
  'shipping-returns': {
    title: 'Shipping & Returns | Arees Perfumes',
    description: 'Delivery, dispatch, international shipping, returns and refund rules for online retail orders from Arees Perfumes and Hikma Exports in Chennai.',
  },
  catalog: {
    title: 'Product Catalogue & Price Sheet | Hikma Exports — Arees Perfumes',
    description: 'Interactive retail and wholesale product catalogue for Hikma Exports (Arees & Dahab) in Chennai — attars, perfume oils, bakhoor and perfumery packaging.',
  },
}

export function buildUtilitySeo(slug) {
  const key = String(slug || '').trim().toLowerCase()
  const page = UTILITY_PAGE_SEO[key]
  if (!page) return null
  return {
    ...page,
    canonical: `/${key}`,
    image: DEFAULT_OG_IMAGE,
    type: 'website',
    robots: 'noindex,follow',
    schema: [],
  }
}

export function buildHomeSeo() {
  return {
    title: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
    canonical: '/',
    image: DEFAULT_OG_IMAGE,
    type: 'website',
    robots: 'index,follow',
    schema: [
      buildOrganizationSchema(),
      buildWebSiteSchema(),
      buildLocalBusinessSchema(),
      buildFAQSchema(HOME_FAQS),
    ],
  }
}

function renderParagraphs(paragraphs = []) {
  return paragraphs.map((paragraph) => `<p>${escapeHtml(paragraph)}</p>`).join('')
}

function renderSections(sections = []) {
  return sections
    .map(
      (section) =>
        `<section><h2>${escapeHtml(section.heading)}</h2>${renderParagraphs(section.paragraphs)}</section>`
    )
    .join('')
}

function renderFaqs(faqs = []) {
  return faqs
    .map(
      (faq) =>
        `<article><h3>${escapeHtml(faq.question)}</h3><p>${escapeHtml(faq.answer)}</p></article>`
    )
    .join('')
}

function renderQuickFacts(facts = []) {
  return `<section><h2>MOQ, Hours &amp; Export Facts</h2><ul>${facts
    .map((fact) => `<li><strong>${escapeHtml(fact.label)}:</strong> ${escapeHtml(fact.value)}</li>`)
    .join('')}</ul></section>`
}

function renderLinks(links = []) {
  return links
    .map((link) => `<a href="${escapeHtml(link.to)}">${escapeHtml(link.label)}</a>`)
    .join(' ')
}

function renderContact(heading, { wholesale = false } = {}) {
  const phone = wholesale ? WHOLESALE_CONTACT : SHOP
  const retailLine = wholesale
    ? ''
    : `<p>Wholesale desk: ${escapeHtml(WHOLESALE_CONTACT.hours)} — <a href="tel:${escapeHtml(WHOLESALE_CONTACT.phoneTel)}">${escapeHtml(WHOLESALE_CONTACT.phoneDisplay)}</a></p>`
  return `<section><h2>${escapeHtml(heading)}</h2><p>${escapeHtml(BUSINESS.address)}</p>${retailLine}<p>Phone / WhatsApp: <a href="tel:${escapeHtml(phone.phoneTel)}">${escapeHtml(phone.phoneDisplay)}</a></p><p>Email: <a href="mailto:${escapeHtml(WHOLESALE_CONTACT.email)}">${escapeHtml(WHOLESALE_CONTACT.email)}</a></p><p><a href="${escapeHtml(BUSINESS.mapDirectionsUrl)}">Get directions</a></p></section>`
}

// Raw, crawlable fallback for the two B2B landing pages. The React app
// replaces this markup when it mounts; the no-JS/crawler path keeps the
// page's primary copy, FAQs and contact details in the initial HTML.
export function buildB2bBodyHtml(slug) {
  const contactHeading = slug === 'hikma-exports' ? 'Contact Hikma Exports' : 'Contact the Wholesale Desk'
  const contact = renderContact(contactHeading, { wholesale: true })

  if (slug === 'wholesale') {
    return `<main data-prerender="true">
<header><p>${escapeHtml(WHOLESALE.eyebrow)}</p><h1>${escapeHtml(WHOLESALE.title)}</h1><p>${escapeHtml(WHOLESALE.intro)}</p></header>
<section><h2>${escapeHtml(WHOLESALE.overviewHeading)}</h2>${renderParagraphs(WHOLESALE.overviewParagraphs)}</section>
${renderQuickFacts(WHOLESALE.quickFacts)}
<section><h2>Our Wholesale Product Range</h2>${WHOLESALE.productRange.map((item) => `<article><h3>${escapeHtml(item.title)}</h3><p>${escapeHtml(item.description)}</p><p>${renderLinks(item.links)}</p></article>`).join('')}</section>
<section><h2>Transparent Bulk Quantity Tiers</h2><p>${escapeHtml(WHOLESALE.tiersNote)}</p></section>
<section><h2>How Wholesale Ordering Works</h2>${WHOLESALE.process.map((step) => `<article><h3>${escapeHtml(step.title)}</h3><p>${escapeHtml(step.description)}</p></article>`).join('')}</section>
${renderSections(WHOLESALE.sections)}
<section><h2>What to Include in Your Wholesale Enquiry</h2><ul>${WHOLESALE.buyerChecklist.map((item) => `<li>${escapeHtml(item)}</li>`).join('')}</ul></section>
<section><h2>Wholesale &amp; Export FAQs</h2>${renderFaqs(WHOLESALE.faqs)}</section>
${contact}
</main>`
  }

  if (slug === 'hikma-exports') {
    return `<main data-prerender="true">
<header><p>${escapeHtml(HIKMA_EXPORTS.eyebrow)}</p><h1>${escapeHtml(HIKMA_EXPORTS.title)}</h1><p>${escapeHtml(HIKMA_EXPORTS.intro)}</p></header>
${renderQuickFacts(HIKMA_EXPORTS.quickFacts)}
<section>${renderParagraphs(HIKMA_EXPORTS.introParagraphs)}</section>
${renderSections(HIKMA_EXPORTS.sections)}
<section><h2>What Hikma Exports Supplies</h2>${HIKMA_EXPORTS.offerings.map((item) => `<article><h3>${escapeHtml(item.title)}</h3><p>${escapeHtml(item.description)}</p></article>`).join('')}</section>
<section><h2>Core Wholesale &amp; Export Categories</h2><ul><li><a href="/categories/fragrance-oils">Bulk Fragrance Oils</a></li><li><a href="/categories/roll-on-attars">Roll-On Attars</a></li><li><a href="/categories/spray-bottles">Perfume Spray Bottles</a></li><li><a href="/wholesale">Wholesale Attars &amp; Pricing Tiers</a></li></ul></section>
<section><h2>Hikma Exports FAQs</h2>${renderFaqs(HIKMA_EXPORTS.faqs)}</section>
${contact}
</main>`
  }

  return ''
}

// Static fallback metadata for canonical categories when the live /categories
// API is cold-starting or unreachable, so Googlebot receives 200 OK + editorial
// HTML instead of a 503 noindex response.
const FALLBACK_CATEGORIES = {
  'roll-on-attars': { slug: '1', name: 'Roll on Attars' },
  'fragrance-oils': { slug: '10', name: 'Fragrance Oil' },
  'spray-bottles': { slug: '3', name: 'Spray Bottles' },
  bakhoor: { slug: 'Bakhoor ', name: 'Bakhoor' },
  'roll-on-bottles': { slug: 'roll-on-bottles', name: 'Roll on Bottles' },
  'fancy-attar-bottles': { slug: 'Roll on', name: 'Fancy Bottle' },
  'roll-on-bottle-caps': { slug: 'Caps', name: 'Caps for Roll on Bottles' },
  'spray-bottle-pumps': { slug: 'Pump', name: 'Pump & Cap for Spray Bottles' },
  'display-bottles': { slug: 'Display bottles ', name: 'Canter Bottle' },
  'face-wash': { slug: 'Face wash', name: 'Arees Face Wash' },
}

// Canonical storefront categories (must match storefront/src/utils/categorySlug.js
// aliases). Rendered as crawlable links into the server/no-JS home body so the
// indexed homepage passes internal link equity into category URLs.
const HOME_CATEGORY_LINKS = [
  { to: '/categories/roll-on-attars', label: 'Roll-On Attars' },
  { to: '/categories/bakhoor', label: 'Bakhoor' },
  { to: '/categories/fragrance-oils', label: 'Fragrance Oils' },
  { to: '/categories/spray-bottles', label: 'Spray Bottles' },
  { to: '/categories/roll-on-bottles', label: 'Roll-On Bottles' },
  { to: '/categories/display-bottles', label: 'Display Bottles' },
  { to: '/categories/face-wash', label: 'Arees Face Wash' },
]

const HOME_BRAND_LINKS = [
  { to: '/brand/arees', label: 'Arees' },
  { to: '/brand/bakhoor', label: 'Arees Bakhoor' },
  { to: '/brand/arees-luxury', label: 'Arees Luxury' },
  { to: '/brand/dahab', label: 'Dahab' },
]

function renderCategoryLinks() {
  return `<ul>${HOME_CATEGORY_LINKS.map(
    ({ to, label }) => `<li><a href="${to}">${escapeHtml(label)}</a></li>`
  ).join('')}</ul>`
}

function renderBrandLinks() {
  return `<ul>${HOME_BRAND_LINKS.map(
    ({ to, label }) => `<li><a href="${to}">${escapeHtml(label)}</a></li>`
  ).join('')}</ul>`
}

export function buildHomeBodyHtml(data = {}) {
  // Honest "from ₹" anchor from the live catalogue (graceful when products
  // fail to fetch — the section simply drops out).
  const priceFrom = priceFromProducts(data.products)
  const priceLine = priceFrom
    ? `<p>Attars, bakhoor, oud and concentrated fragrance oils from ₹${priceFrom} — delivered across India, with wholesale and quotation-based export supply from our Chennai desk.</p>`
    : ''
  return `<main data-prerender="true">
<header><h1>${escapeHtml(HERO.title.join(' '))}</h1><p>${escapeHtml(HERO.subtitle)}</p></header>
${priceLine}
<section><h2>Shop Attars, Oud &amp; Fragrance Oils</h2><p>Browse alcohol-free attars and concentrated perfume oils from Arees Perfumes.</p><p><a href="/shop">Shop all attars</a> <a href="/categories">Explore categories</a> <a href="/brands">Our brands</a></p></section>
<section><h2>Shop by Category</h2>${renderCategoryLinks()}</section>
<section><h2>Shop by Brand</h2>${renderBrandLinks()}</section>
<section><h2>Wholesale &amp; Export</h2><p>Our Chennai wholesale desk supplies loose attar and fragrance oils from 100 g, branded Arees and Dahab packs from 6 pieces per brand, private-label orders and quotation-based export support.</p><p><a href="/wholesale">Wholesale enquiry</a> <a href="/hikma-exports">Hikma Exports — Chennai Fragrance Exporter</a></p></section>
<section><h2>Fragrance Guides</h2><p>Practical guides to choosing, storing and sourcing attars and perfume oils.</p><p><a href="/guides">Read the guides</a></p></section>
<section><h2>Frequently Asked Questions</h2>${renderFaqs(HOME_FAQS)}</section>
<p><a href="/contact">Contact Arees Perfumes</a></p>
</main>`
}

export function buildSouthIndiaBodyHtml() {
  const store = SOUTH_INDIA.store
  return `<main data-prerender="true">
<header><p>${escapeHtml(SOUTH_INDIA.eyebrow)}</p><h1>${escapeHtml(SOUTH_INDIA.title)}</h1><p>${escapeHtml(SOUTH_INDIA.intro)}</p></header>
<section><h2>${escapeHtml(SOUTH_INDIA.heritage.heading)}</h2>${renderParagraphs(SOUTH_INDIA.heritage.paragraphs)}</section>
<section><h2>Why Fragrance Buyers in South India Choose Arees</h2>${SOUTH_INDIA.reasons.map((reason) => `<article><h3>${escapeHtml(reason.title)}</h3><p>${escapeHtml(reason.description)}</p></article>`).join('')}</section>
<section><h2>${escapeHtml(store.heading)}</h2><p>${escapeHtml(BUSINESS.address)}</p><p>${escapeHtml(store.landmark)}</p><p>${store.hours.map((line) => escapeHtml(line)).join(' ')}</p><p>${escapeHtml(store.wholesaleHours)}</p><p>Phone / WhatsApp: <a href="tel:${escapeHtml(SHOP.phoneTel)}">${escapeHtml(SHOP.phoneDisplay)}</a></p><p>Email: <a href="mailto:${escapeHtml(WHOLESALE_CONTACT.email)}">${escapeHtml(WHOLESALE_CONTACT.email)}</a></p><p><a href="${escapeHtml(BUSINESS.mapDirectionsUrl)}">${escapeHtml(store.directionsLabel)}</a></p></section>
<section><h2>${escapeHtml(SOUTH_INDIA.coverage.heading)}</h2><p>${escapeHtml(SOUTH_INDIA.coverage.intro)}</p>${SOUTH_INDIA.coverage.regions.map((region) => `<article><h3>${escapeHtml(region.title)}</h3><p>${escapeHtml(region.description)}</p></article>`).join('')}</section>
<section><h2>${escapeHtml(SOUTH_INDIA.cta.heading)}</h2><p>${escapeHtml(SOUTH_INDIA.cta.intro)}</p><p><a href="/shop">Shop attars</a> <a href="/wholesale">Wholesale supply</a> <a href="/contact">Contact us</a></p><p>Popular collections: <a href="/categories/roll-on-attars">roll-on attars</a> <a href="/categories/bakhoor">bakhoor</a> <a href="/categories/fragrance-oils">fragrance oils</a>.</p></section>
</main>`
}

export function buildStaticBodyHtml(slug, data = {}) {
  if (slug === 'home') return buildHomeBodyHtml(data)
  if (slug === 'wholesale' || slug === 'hikma-exports') return buildB2bBodyHtml(slug)
  if (slug === 'guides') return buildGuideIndexBodyHtml()
  if (slug === 'attar-perfume-shop-south-india' || slug === 'south-india') {
    return buildSouthIndiaBodyHtml()
  }

  if (slug === 'about') {
    return `<main data-prerender="true">
<header><p>${escapeHtml(ABOUT.eyebrow)}</p><h1>${escapeHtml(ABOUT.title)}</h1></header>
<section><h2>${escapeHtml(ABOUT.story.heading)}</h2>${renderParagraphs(ABOUT.story.paragraphs)}</section>
<section><h2>${escapeHtml(ABOUT.hikma.heading)}</h2>${renderParagraphs(ABOUT.hikma.paragraphs)}</section>
<section><h2>Our Standards</h2>${ABOUT.values.map((value) => `<article><h3>${escapeHtml(value.title)}</h3><p>${escapeHtml(value.description)}</p></article>`).join('')}</section>
<section><h2>FAQs</h2>${renderFaqs(ABOUT.faqs)}</section>
<p><a href="/hikma-exports">Hikma Exports — Chennai Fragrance Exporter</a> <a href="/wholesale">Wholesale enquiry</a></p>
</main>`
  }

  if (slug === 'contact') {
    return `<main data-prerender="true">
<header><p>${escapeHtml(CONTACT.eyebrow)}</p><h1>${escapeHtml(CONTACT.title)}</h1><p>${escapeHtml(CONTACT.subtitle)}</p></header>
${renderContact('Visit or Reach Us')}
</main>`
  }

  const simplePages = {
    shop: {
      title: 'Shop Attars, Oud & Fragrance Oils',
      intro: 'Browse alcohol-free attars, oud and concentrated fragrance oils from Arees Perfumes and Dahab, with delivery across India.',
      links: [
        { to: '/categories', label: 'Explore categories' },
        { to: '/brands', label: 'Our brands' },
        { to: '/wholesale', label: 'Wholesale enquiry' },
      ],
    },
    categories: {
      title: 'Fragrance Categories',
      intro: 'Explore attars, oud oils, fragrance oils, bakhoor and perfume packaging from Arees Perfumes in Chennai.',
      links: [
        { to: '/shop', label: 'Shop all attars' },
        { to: '/wholesale', label: 'Wholesale supply' },
        { to: '/guides', label: 'Fragrance guides' },
      ],
    },
    brands: {
      title: 'Our Fragrance Brands',
      intro: 'Discover Arees and Dahab, the retail fragrance collections of Arees Perfumes and Hikma Exports.',
      links: [
        { to: '/brand/arees', label: 'Arees Perfumes' },
        { to: '/brand/dahab', label: 'Dahab' },
        { to: '/hikma-exports', label: 'Hikma Exports' },
      ],
    },
    retail: {
      title: 'Retail Attars & Pure Perfume Oils',
      intro: 'Shop alcohol-free attars and concentrated perfume oils for personal wear, gifting and everyday use.',
      links: [
        { to: '/shop', label: 'Shop attars' },
        { to: '/categories', label: 'Categories' },
        { to: '/wholesale', label: 'Wholesale enquiry' },
      ],
    },
  }

  const page = simplePages[slug]
  if (!page) return ''

  // Crawlable internal links so hub pages (shop / categories / brands) stop
  // being "thin, never crawled" in GSC. Data is fetched live in
  // buildSeoForRoute with graceful fallback to the static links below —
  // the page must never 500 because of a botched fetch.
  const products = Array.isArray(data.products) ? data.products : []
  const categories = Array.isArray(data.categories) ? data.categories : []
  const brands = Array.isArray(data.brands) ? data.brands : []

  const productLinks = products
    .filter((p) => p?.id)
    .slice(0, 24)
    .map((p) => `<li><a href="${escapeHtml(productHref(p))}">${escapeHtml(cleanProductName(p.name) || 'Product')}</a></li>`)
    .join('')
  const productBrandSlugs = new Set(products.map((p) => p?.brand_slug).filter(Boolean))
  const productBrandIds = new Set(products.map((p) => p?.brand_id).filter(Boolean))
  const brandsHaveProductData = productBrandSlugs.size > 0 || productBrandIds.size > 0

  const categoryLinks = categories
    .filter((c) => (c?.slug || c?.id) && (c.product_count == null || Number(c.product_count) > 0))
    .slice(0, 20)
    .map((c) => `<li><a href="/categories/${escapeHtml(normalizeCategorySlug(c.slug || c.id) || (c.slug || c.id))}">${escapeHtml(cleanProductName(c.name) || c.name)}</a></li>`)
    .join('')
  const brandLinks = brands
    .filter((b) => b?.slug || b?.id)
    .filter((b) => !brandsHaveProductData || productBrandSlugs.has(b.slug) || productBrandIds.has(b.id))
    .slice(0, 20)
    .map((b) => {
      const publicSlug = brandPublicSlug(b.slug || b.id)
      return publicSlug
        ? `<li><a href="/brand/${escapeHtml(publicSlug)}">${escapeHtml(cleanProductName(b.name) || b.name)}</a></li>`
        : ''
    })
    .join('')

  const productSection = productLinks
    ? `<section><h2>Popular attars &amp; fragrance oils</h2><ul class="seo-product-links">${productLinks}</ul></section>`
    : ''
  const categorySection = categoryLinks
    ? `<section><h2>Shop by category</h2><ul class="seo-category-links">${categoryLinks}</ul></section>`
    : ''
  const brandSection = brandLinks
    ? `<section><h2>Shop by brand</h2><ul class="seo-brand-links">${brandLinks}</ul></section>`
    : ''

  const priceFrom = priceFromProducts(products)
  const priceLine = priceFrom
    ? `<p>Attars, oud and concentrated fragrance oils from ₹${priceFrom}, delivered across India, with wholesale and export supply via Hikma Exports (Singapore, Malaysia, UAE, Sri Lanka, Maldives).</p>`
    : ''

  return `<main data-prerender="true">
<header><h1>${escapeHtml(page.title)}</h1><p>${escapeHtml(page.intro)}</p></header>
${[priceLine, productSection, categorySection, brandSection].filter(Boolean).join('\n')}
<p>${renderLinks(page.links)}</p>
</main>`
}

// Product-link helper for server-rendered body HTML. Prefers the SEO slug;
// falls back to the raw id (which the API and routes still accept).
function productHref(product) {
  return productPath(product)
}

export function buildProductBodyHtml(product, related = []) {
  if (!product?.name) return ''
  const productName = cleanProductName(product.name)
  const brandName = cleanProductName(product.brand_name) || 'Arees Perfumes'
  const brandSlug = product.brand_slug ? brandPublicSlug(product.brand_slug) : ''
  const categoryName = cleanProductName(product.category_name)
  const categorySlug = categoryName ? normalizeCategorySlug(product.category_slug || 'attars') : ''
  const description = cleanProductName(product.description)
    || `${productName} is an alcohol-free fragrance from Arees Perfumes, available for retail and wholesale from Chennai.`
  const image = cloudinarySrc(product.image, { width: 900 }) || product.image
  const imageSrcSet = cloudinarySrcSet(product.image, [450, 600, 900])
  const imageAlt = [productName, brandName, categoryName, 'Arees Perfumes']
    .filter(Boolean)
    .join(' - ')

  // Crawlable price + availability from the same data the page renders.
  const variants = Array.isArray(product.variants) ? product.variants : []
  const variantPrices = variants
    .map((v) => Number(v?.total_price ?? v?.price ?? 0))
    .filter((n) => Number.isFinite(n) && n > 0)
  const displayPrice = variantPrices.length > 0 ? Math.min(...variantPrices) : Number(product.price || 0)
  const inStock = product.is_in_stock !== false
  const priceLine = displayPrice > 0 ? `Price from ₹${Math.round(displayPrice)}` : ''
  const stockLine = inStock ? 'In stock' : 'Currently out of stock'

  const relatedLinks = (Array.isArray(related) ? related : [])
    .filter((p) => p?.id)
    .slice(0, 6)
    .map((p) => `<li><a href="${escapeHtml(productHref(p))}">${escapeHtml(cleanProductName(p.name) || 'Product')}</a></li>`)
    .join('')

  return `<main data-prerender="true">
<nav><a href="/">Home</a> / <a href="/shop">Shop</a>${categoryName ? ` / <a href="/categories/${escapeHtml(categorySlug)}">${escapeHtml(categoryName)}</a>` : ''}</nav>
<h1>${escapeHtml(productName)}</h1>
${image ? `<img src="${escapeHtml(image)}"${imageSrcSet ? ` srcset="${escapeHtml(imageSrcSet)}" sizes="(max-width: 767px) 92vw, 50vw"` : ''} alt="${escapeHtml(imageAlt)}" decoding="async" fetchpriority="high" />` : ''}
<p>${escapeHtml(description)}</p>
<p>${[priceLine, stockLine].filter(Boolean).join(' — ') || 'Available at Arees Perfumes, Chennai'}</p>
<p>Brand: ${brandSlug ? `<a href="/brand/${escapeHtml(brandSlug)}">${escapeHtml(brandName)}</a>` : escapeHtml(brandName)}${categorySlug ? ` | Category: <a href="/categories/${escapeHtml(categorySlug)}">${escapeHtml(categoryName)}</a>` : ''}</p>
<p>Available for retail and wholesale from Arees Perfumes in Chennai.</p>
${relatedLinks ? `<section><h2>You may also like</h2><ul>${relatedLinks}</ul></section>` : ''}
<p><a href="/wholesale">Wholesale enquiry</a> <a href="/contact">Contact us</a></p>
</main>`
}

export function buildCategoryBodyHtml(category, slug, products = []) {
  if (!category?.name) return ''
  const categoryName = cleanProductName(category.name)
  const canonicalSlug = normalizeCategorySlug(slug)
  // Editorial copy wins over the (scrambled or empty) DB description, both
  // for the intro paragraph and for the extra crawlable content sections.
  const editorial = getCategoryContent(category)
  const intro = editorial?.intro ||
    category.description ||
    `Explore authentic ${categoryName} from Arees Perfumes, with alcohol-free attars and fragrance oils supplied from Chennai.`
  const links = (Array.isArray(products) ? products : [])
    .slice(0, 24)
    .map((product) => `<li><a href="${escapeHtml(productHref(product))}">${escapeHtml(cleanProductName(product.name))}</a></li>`)
    .join('')
  // Wholesale categories (roll-on attars and fragrance oils — raw DB slugs
  // "1" and "10") quote on request; retail categories show the honest
  // "from ₹" floor computed from live prices.
  const isWholesaleCategory =
    ['roll-on-attars', 'fragrance-oils'].includes(normalizeCategorySlug(slug))
  const priceFrom = isWholesaleCategory ? null : priceFromProducts(products)
  const priceLine = priceFrom
    ? `<p>Prices from ₹${priceFrom} for retail — wholesale rates on request from our Chennai desk.</p>`
    : '<p>Wholesale rates on request from our Chennai desk.</p>'
  // Editorial deep-dive sections + related-guide links (renderFaqs-style
  // additive block; empty when the category has no editorial entry).
  const editorialHtml = editorial
    ? [
        (editorial.sections || [])
          .map(
            (section) =>
              `<section><h2>${escapeHtml(section.heading)}</h2>` +
              (section.paragraphs || []).map((paragraph) => `<p>${escapeHtml(paragraph)}</p>`).join('') +
              '</section>',
          )
          .join(''),
        (editorial.relatedGuides || []).length
          ? `<p>${editorial.relatedGuides.map((link) => `<a href="${escapeHtml(link.to)}">${escapeHtml(link.label)}</a>`).join(' ')}</p>`
          : '',
      ]
        .filter(Boolean)
        .join('')
    : ''
  return `<main data-prerender="true">
<nav><a href="/">Home</a> / <a href="/categories">Categories</a></nav>
<h1>${escapeHtml(categoryName)}</h1>
<p>${escapeHtml(intro)}</p>
${priceLine}
${links ? `<h2>Products in this category</h2><ul>${links}</ul>` : ''}
${editorialHtml}
<p><a href="/wholesale">Wholesale enquiry</a> <a href="/hikma-exports">Hikma Exports</a></p>
</main>`
}

export function buildBrandBodyHtml(brand, slug, products = []) {
  if (!brand?.name) return ''
  const display = brandDisplay(brand, slug)
  const brandName = display.name
  const description = cleanProductName(brand.long_description) || cleanProductName(brand.description)
  const tagline = cleanProductName(brand.tagline)
  const links = (Array.isArray(products) ? products : [])
    .slice(0, 24)
    .map((product) => `<li><a href="${escapeHtml(productHref(product))}">${escapeHtml(cleanProductName(product.name))}</a></li>`)
    .join('')
  const categoryLinks = [
    { to: '/categories/roll-on-attars', label: 'Roll-On Attars' },
    { to: '/categories/fragrance-oils', label: 'Fragrance Oils' },
    { to: '/categories/bakhoor', label: 'Bakhoor' },
  ]
    .map(({ to, label }) => `<li><a href="${to}">${label}</a></li>`)
    .join('')
  return `<main data-prerender="true">
<nav><a href="/">Home</a> / <a href="/brands">Brands</a></nav>
<h1>${escapeHtml(display.heading)}</h1>
${description ? `<p>${escapeHtml(description)}</p>` : `<p>Explore ${escapeHtml(brandName)} attars and fragrance oils from Arees Perfumes in Chennai.</p>`}
${tagline ? `<p>${escapeHtml(tagline)}.</p>` : ''}
${links ? `<section><h2>Products by ${escapeHtml(brandName)}</h2><ul>${links}</ul></section>` : ''}
<section><h2>Shop by Category</h2><ul>${categoryLinks}</ul></section>
<section><h2>Buying from Arees Perfumes</h2><p>Shop ${escapeHtml(brandName)} online with delivery across India, or visit Arees Perfumes at ${escapeHtml(BUSINESS.address)}. Wholesale and export enquiries are handled by our Chennai desk.</p><p><a href="/guides/attar-vs-perfume-oil">Attar vs perfume oil guide</a> <a href="/wholesale">Wholesale enquiry</a> <a href="/contact">Contact us</a></p></section>
</main>`
}

// Crawlable fallback for the editorial guides. React replaces this markup
// after hydration; the initial HTML keeps the guide copy, FAQs and links.
export function buildGuideIndexBodyHtml() {
  return `<main data-prerender="true">
<header><p>Fragrance Guides</p><h1>Attar, Perfume Oil &amp; Wholesale Guides</h1><p>Practical guides to choosing, storing and sourcing attars, perfume oils and fragrance packaging from Arees Perfumes and Hikma Exports in Chennai.</p></header>
<section><h2>All Guides</h2>${GUIDES.map((guide) => `<article><h3><a href="/guides/${escapeHtml(guide.slug)}">${escapeHtml(guide.title)}</a></h3><p>${escapeHtml(guide.excerpt)}</p></article>`).join('')}</section>
</main>`
}

export function buildGuideBodyHtml(slug) {
  const guide = getGuideBySlug(slug)
  if (!guide) return ''
  return `<main data-prerender="true">
<header><p>${escapeHtml(guide.category)}</p><h1>${escapeHtml(guide.title)}</h1><p>${escapeHtml(guide.excerpt)}</p></header>
${guide.shopCta || guide.wholesaleCta ? `<p>${[guide.shopCta && `<a href="${escapeHtml(guide.shopCta.to)}">${escapeHtml(guide.shopCta.label)}</a>`, guide.wholesaleCta && `<a href="${escapeHtml(guide.wholesaleCta.to)}">${escapeHtml(guide.wholesaleCta.label)}</a>`].filter(Boolean).join(' ')}</p>` : ''}
${renderSections(guide.sections)}
<section><h2>Frequently Asked Questions</h2>${renderFaqs(guide.faqs)}</section>
${guide.related?.length ? `<section><h2>Related Reading</h2><ul>${guide.related.map((item) => `<li><a href="${escapeHtml(item.to)}">${escapeHtml(item.label)}</a></li>`).join('')}</ul></section>` : ''}
</main>`
}

export async function buildSeoForRoute({ type, id, slug } = {}) {
  if (type === 'product') {
    // Product keys accept BOTH the raw UUID and the SEO slug — the server
    // resolves either (/products/:idOrSlug), so old UUID URLs stay valid
    // while canonicals consolidate onto the slug form.
    const productKey = String(id || '').trim()
    if (!productKey || productKey.length > 100 || /[^0-9a-zA-Z-]/.test(productKey)) {
      throw httpError(404, 'Invalid product id')
    }
    const data = await fetchJson(`/products/${encodeURIComponent(productKey)}`)
    const product = data?.product ?? data
    if (!product || !product.id) throw httpError(404, 'Product not found')

    // Related products for crawlable internal links. Best-effort: the page
    // must never 500 because this secondary fetch failed.
    let related = []
    try {
      const rel = await fetchJson(`/products/${encodeURIComponent(product.id)}/related?limit=6`)
      related = Array.isArray(rel?.products) ? rel.products : []
    } catch {
      related = []
    }
    return {
      status: 200,
      seo: buildProductSeo(product),
      bodyHtml: buildProductBodyHtml(product, related),
    }
  }

  if (type === 'category') {
    if (!slug) throw httpError(404, 'Missing category slug')
    const canonicalSlug = normalizeCategorySlug(slug)
    let category = null
    let upstreamFailed = false
    try {
      const data = await fetchJson('/categories')
      category = (data?.categories || []).find(
        (item) => normalizeCategorySlug(item.slug) === canonicalSlug
      ) || null
    } catch {
      upstreamFailed = true
      category = FALLBACK_CATEGORIES[canonicalSlug] || null
    }
    if (!category) {
      if (upstreamFailed) throw new Error(`Upstream /categories unavailable for ${canonicalSlug}`)
      throw httpError(404, 'Category not found')
    }
    let products = []
    let productsChecked = false
    if (!upstreamFailed) {
      try {
        const productsResult = await fetchJson(
          `/categories/${encodeURIComponent(category.slug)}/products?summary=true`
        )
        products = Array.isArray(productsResult?.products) ? productsResult.products : []
        productsChecked = true
      } catch {
        // Keep the category page indexable if the product count check fails;
        // the page itself is still a valid category landing page.
      }
    }
    const seo = buildCategorySeo(category, canonicalSlug, { products })
    if (productsChecked && products.length === 0) seo.robots = 'noindex,follow'
    return {
      status: 200,
      seo,
      bodyHtml: buildCategoryBodyHtml(category, canonicalSlug, products),
    }
  }

  if (type === 'brand') {
    if (!slug) throw httpError(404, 'Missing brand slug')
    const apiSlug = brandApiSlug(slug)
    const publicSlug = brandPublicSlug(slug)
    if (!apiSlug || !publicSlug) throw httpError(404, 'Brand not found')
    const [data, productsResult] = await Promise.allSettled([
      fetchJson('/brands'),
      fetchJson(`/brands/${encodeURIComponent(apiSlug)}/products?summary=true`),
    ])
    if (data.status === 'rejected') throw data.reason
    const brand = (data.value?.brands || []).find((item) => String(item.slug) === String(apiSlug))
    if (!brand) throw httpError(404, 'Brand not found')
    let products = []
    let productsChecked = false
    if (productsResult.status === 'fulfilled') {
      products = Array.isArray(productsResult.value?.products) ? productsResult.value.products : []
      productsChecked = true
    }
    const seo = buildBrandSeo(brand, publicSlug, { products })
    if (productsChecked && products.length === 0) seo.robots = 'noindex,follow'
    return {
      status: 200,
      seo,
      bodyHtml: buildBrandBodyHtml(brand, publicSlug, products),
    }
  }

  if (type === 'guide') {
    if (!slug) throw httpError(404, 'Missing guide slug')
    const guide = getGuideBySlug(slug)
    if (!guide) throw httpError(404, 'Guide not found')
    return {
      status: 200,
      seo: buildGuideSeo(guide),
      bodyHtml: buildGuideBodyHtml(slug),
    }
  }

  if (type === 'page') {
    if (!slug) throw httpError(404, 'Missing page slug')
    const seo = slug === 'home' ? buildHomeSeo() : buildStaticPageSeo(slug)
    if (!seo) throw httpError(404, 'Page not found')

    // Hub pages get real product/category/brand links in the server-rendered
    // body. Best-effort fetches: on failure the builder falls back to its
    // static links, so the page never 500s.
    let pageData = {}
    if (slug === 'home') {
      // The home body renders category/brand/product links plus a starting
      // price, so the lightweight product index is enough.
      const res = await safeFetchJson('/products/links')
      pageData.products = Array.isArray(res?.products) ? res.products : []
    } else if (slug === 'shop' || slug === 'retail') {
      // Only link lists are rendered, so skip pricing/variants/descriptions.
      const res = await safeFetchJson('/products/links')
      pageData.products = Array.isArray(res?.products) ? res.products : []
    }
    if (slug === 'categories') {
      const [catRes, brandRes, productRes] = await Promise.all([
        safeFetchJson('/categories'),
        safeFetchJson('/brands'),
        safeFetchJson('/products/links'),
      ])
      pageData.categories = Array.isArray(catRes?.categories) ? catRes.categories : []
      pageData.brands = Array.isArray(brandRes?.brands) ? brandRes.brands : []
      pageData.products = Array.isArray(productRes?.products) ? productRes.products : []
    }
    if (slug === 'brands') {
      const [brandRes, productRes] = await Promise.all([
        safeFetchJson('/brands'),
        safeFetchJson('/products/links'),
      ])
      pageData.brands = Array.isArray(brandRes?.brands) ? brandRes.brands : []
      pageData.products = Array.isArray(productRes?.products) ? productRes.products : []
    }

    return {
      status: 200,
      seo,
      bodyHtml: buildStaticBodyHtml(slug, pageData),
    }
  }

  if (type === 'utility') {
    const seo = buildUtilitySeo(slug)
    if (!seo) throw httpError(404, 'Page not found')
    return {
      status: 200,
      seo,
      bodyHtml: '',
    }
  }

  throw httpError(404, 'Unknown route')
}

// ---------------------------------------------------------------------------
// Seorce tag gating (environment + route)
// ---------------------------------------------------------------------------
// The Seorce SEO/analytics tag lives in the index.html shell, so it would
// otherwise be served on EVERY route through this function. We gate it here:
//   • production host only (www / apex) — keeps Vercel previews and local
//     dev out of Seorce's analytics (their script has no opt-out flag);
//   • never on noindex/PII routes: /track-order (accepts ?order_id= deep
//     links), /view-order, the legal pages, and 404/503/error shells.
// Cart and checkout stay ACTIVE (their URLs carry no personal data) so the
// funnel analytics still get conversion context. This is server-side gating
// for document loads — a loaded script can still follow a client-side
// route change made later in the same session; those paths carry no order
// identifiers in their URL, so no PII is exposed to Seorce there.
const SEORCE_EXCLUDED_UTILITY_SLUGS = new Set([
  'track-order',
  'view-order',
  'privacy-policy',
  'terms',
  'shipping-returns',
])

// Anchored on the src attribute so only the vendor tag (never other scripts)
// is matched. The loader variant is identified by its data-seorce-loader
// marker because its vendor URL lives in a data attribute, not src.
const SEORCE_TAG_RE = /<script[^>]*src=["'][^"']*scripts\.seorce\.com[^"']*["'][^>]*>\s*<\/script>/i
const SEORCE_LOADER_RE = /<script[^>]*data-seorce-loader[^>]*>[\s\S]*?<\/script>/i
const SEORCE_HINT_RE = /<link[^>]+scripts\.seorce\.com[^>]*>/gi

function hostAllowsSeorce(req) {
  const headers = req?.headers || {}
  const rawHost = String(headers['x-forwarded-host'] || headers.host || '')
    .split(',')[0]
    .trim()
    .toLowerCase()
    .split(':')[0]
  // www and apex are the same production site; anything else (previews,
  // localhost, staging) is excluded.
  return rawHost.replace(/^www\./i, '') === 'areesperfumes.in'
}

function routeAllowsSeorce(status, type, slug) {
  if (status !== 200) return false
  if (type === 'notfound') return false
  if (type === 'utility' && SEORCE_EXCLUDED_UTILITY_SLUGS.has(String(slug || '').trim().toLowerCase())) {
    return false
  }
  return true
}

function stripSeorceTags(shell) {
  return String(shell || '')
    .replace(SEORCE_TAG_RE, '')
    .replace(SEORCE_LOADER_RE, '')
    .replace(SEORCE_HINT_RE, '')
}

export function injectSeoHtml(shellHtml, seo, bodyHtml = '') {
  const canonicalUrl = seo?.canonical ? absoluteUrl(seo.canonical) : ''
  const isHome = canonicalUrl === CANONICAL_ORIGIN || canonicalUrl === `${CANONICAL_ORIGIN}/`
  const imageUrl = absoluteUrl(seo?.image)
  const title = escapeHtml(seo?.title || 'Arees Perfumes')
  const description = escapeHtml(seo?.description || '')
  const robots = escapeHtml(seo?.robots || 'index,follow')
  const type = escapeHtml(seo?.type || 'website')

  const schemas = (Array.isArray(seo?.schema) ? seo.schema : [seo?.schema]).filter(Boolean)
  const jsonLd = schemas
    .map(
      (item) =>
        `<script type="application/ld+json" data-seo="true">${JSON.stringify(item).replace(/</g, '\\u003c')}</script>`
    )
    .join('\n')

  // Product pages render their main gallery image immediately above the fold.
  // Discover it in the server-rendered head instead of waiting for the React
  // bundle + catalog fetch to mount it. The srcset/sizes mirror
  // ProductDetail.jsx so the preload and the <img> resolve to the same file.
  const productImagePreload =
    !isHome && type === 'product' && seo?.lcpImage
      ? `<link rel="preload" as="image" href="${escapeHtml(absoluteUrl(seo.lcpImage))}"${
          seo.lcpImageSrcSet
            ? ` imagesrcset="${escapeHtml(seo.lcpImageSrcSet)}"`
            : ''
        } imagesizes="(max-width: 767px) 92vw, 50vw" fetchpriority="high" />`
      : ''

  const canonicalTag = canonicalUrl
    ? `<link rel="canonical" href="${escapeHtml(canonicalUrl)}" />`
    : ''
  const ogUrlTag = canonicalUrl
    ? `<meta property="og:url" content="${escapeHtml(canonicalUrl)}" />`
    : ''
  const head = `<title>${title}</title>
<meta name="description" content="${description}" />
<meta name="robots" content="${robots}" />
${canonicalTag}
${productImagePreload}
<meta property="og:site_name" content="Arees Perfumes" />
<meta property="og:type" content="${type}" />
<meta property="og:title" content="${title}" />
<meta property="og:description" content="${description}" />
${ogUrlTag}
<meta property="og:image" content="${escapeHtml(imageUrl)}" />
<meta name="twitter:card" content="summary_large_image" />
<meta name="twitter:title" content="${title}" />
<meta name="twitter:description" content="${description}" />
<meta name="twitter:image" content="${escapeHtml(imageUrl)}" />
${jsonLd}`

  let html = String(shellHtml || '')
  html = html
    .replace(/<title[^>]*>[\s\S]*?<\/title>/gi, '')
    .replace(/<meta[^>]+(?:name|property)=["'](?:description|robots|og:[^"']+|twitter:[^"']+)["'][^>]*>/gi, '')
    .replace(/<link[^>]+rel=["']canonical["'][^>]*>/gi, '')
  if (!isHome) {
    // The shell preloads the homepage hero for the home page. Every other
    // route was downloading it too (62 KB mobile / 181 KB desktop) while the
    // actual route image competed for bandwidth. Strip only the hero preloads;
    // the navbar logo stays preloaded because it renders on every route.
    html = html.replace(
      /<link[^>]+href=["'](?:\/Hero(?:-mobile)?\.webp|\/hero\/(?:rollon-8ml|hero-attars(?:-v\d+)?)(?:-mobile)?\.webp)["'][^>]*>/gi,
      ''
    )
  }
  html = html.replace(/<script[^>]*type=["']application\/ld\+json["'][^>]*>[\s\S]*?<\/script>/gi, '')

  if (bodyHtml) {
    const emptyRootRe = /(<div id=["']root["'][^>]*>)\s*(<\/div>)/i
    const rootMatch = /<div id=["']root["'][^>]*>/i.exec(html)
    const bodyMatch = /<\/body>/i.exec(html)
    if (emptyRootRe.test(html)) {
      html = html.replace(emptyRootRe, () => `<div id="root">${bodyHtml}</div>`)
    } else if (rootMatch && bodyMatch && rootMatch.index < bodyMatch.index) {
      const rootEnd = rootMatch.index + rootMatch[0].length
      const lastClose = html.lastIndexOf('</div>', bodyMatch.index)
      if (lastClose !== -1 && lastClose >= rootEnd) {
        html = html.slice(0, rootEnd) + bodyHtml + html.slice(lastClose)
      }
    }
  }

  if (/<\/head>/i.test(html)) {
    return html.replace(/<\/head>/i, `${head}\n</head>`)
  }
  return `${head}\n${html}`
}

// Only ever fetch the HTML shell from a host we control. The Host /
// X-Forwarded-Host headers are attacker-controlled, so using them unchecked
// turns this function into an SSRF primitive. Unknown hosts fall through to
// VERCEL_URL / the canonical origin instead of being fetched.
function shellCandidates(req) {
  const headers = req?.headers || {}
  const rawProto = String(headers['x-forwarded-proto'] || 'https').split(',')[0].trim().toLowerCase()
  const rawHost = String(headers['x-forwarded-host'] || headers.host || '').split(',')[0].trim()

  let hostname = ''
  let port = ''
  let hasCredentials = false
  try {
    const parsed = new URL(`https://${rawHost}/`)
    hostname = parsed.hostname.toLowerCase()
    port = parsed.port ? `:${parsed.port}` : ''
    hasCredentials = Boolean(parsed.username || parsed.password)
  } catch {
    // Malformed host — no host-derived candidate.
  }

  const candidates = []
  const isProductionHost = hostname === 'www.areesperfumes.in' || hostname === 'areesperfumes.in'
  const isLocalHost = hostname === 'localhost' || hostname === '127.0.0.1'

  if (!hasCredentials && isProductionHost) {
    candidates.push(`https://${hostname}${port}/index.html`)
  } else if (!hasCredentials && isLocalHost && (rawProto === 'http' || rawProto === 'https')) {
    candidates.push(`${rawProto}://${hostname}${port}/index.html`)
  }

  if (process.env.VERCEL_URL) candidates.push(`https://${process.env.VERCEL_URL}/index.html`)
  if (process.env.CF_PAGES_URL) candidates.push(`${process.env.CF_PAGES_URL.replace(/\/$/, '')}/index.html`)
  if (process.env.DEPLOY_PRIME_URL) candidates.push(`${process.env.DEPLOY_PRIME_URL.replace(/\/$/, '')}/index.html`)
  if (process.env.URL) candidates.push(`${process.env.URL.replace(/\/$/, '')}/index.html`)
  candidates.push(`${CANONICAL_ORIGIN}/index.html`)
  return [...new Set(candidates)]
}

async function fetchAssetShell(req) {
  const assets = req?.env?.ASSETS
  if (!assets || typeof assets.fetch !== 'function') return null
  try {
    const res = await assets.fetch(
      new Request('https://assets.local/index.html', { headers: { accept: 'text/html' } })
    )
    if (!res.ok) return null
    const html = await res.text()
    return html.includes('id="root"') ? html : null
  } catch {
    return null
  }
}

async function fetchShell(req) {
  const assetShell = await fetchAssetShell(req)
  if (assetShell) return assetShell

  const candidates = shellCandidates(req)

  let lastError = null
  for (const url of [...new Set(candidates)]) {
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), SHELL_TIMEOUT_MS)
    try {
      const res = await fetch(url, { headers: { accept: 'text/html' }, signal: controller.signal })
      if (res.ok) {
        const html = await res.text()
        if (html.includes('id="root"')) return html
        lastError = new Error(`Shell ${url} did not contain the app root`)
      } else {
        lastError = new Error(`Shell ${url} responded ${res.status}`)
      }
    } catch (error) {
      lastError = error
    } finally {
      clearTimeout(timer)
    }
  }
  throw lastError || new Error('Unable to load the HTML shell')
}

function redirectLocation(canonical, query) {
  const params = new URLSearchParams()
  if (query?.variant) params.set('variant', String(query.variant))
  const suffix = params.toString()
  return `${CANONICAL_ORIGIN}${canonical}${suffix ? `?${suffix}` : ''}`
}

// Legacy category aliases that must 301 to their canonical keyword URLs.
// Enforced here so the redirect works regardless of which platform rewrite serves the route.
const LEGACY_CATEGORY_REDIRECTS = {
  '1': '/categories/roll-on-attars',
  '3': '/categories/spray-bottles',
  '10': '/categories/fragrance-oils',
  'Display bottles ': '/categories/display-bottles',
  'Display bottles': '/categories/display-bottles',
  'display bottles ': '/categories/display-bottles',
  'display bottles': '/categories/display-bottles',
  'Face wash': '/categories/face-wash',
  'face wash': '/categories/face-wash',
  'Bakhoor ': '/categories/bakhoor',
  'Bakhoor': '/categories/bakhoor',
  'Roll on': '/categories/fancy-attar-bottles',
  'Caps': '/categories/roll-on-bottle-caps',
  'Caps ': '/categories/roll-on-bottle-caps',
  'Pump': '/categories/spray-bottle-pumps',
  'Pump ': '/categories/spray-bottle-pumps',
}

export default async function handler(req, res) {
  const query = readQuery(req)
  const type = String(query.type || '')
  const id = String(query.id || '')
  const slug = String(query.slug || '')
  const legacyCategory = LEGACY_CATEGORY_REDIRECTS[slug]
  if (type === 'category' && legacyCategory) {
    res.statusCode = 301
    res.setHeader('Location', redirectLocation(legacyCategory, query))
    res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=3600')
    res.end()
    return
  }
  const cacheKey = seoCacheKey({ type, id, slug })

  let status = 200
  let seo
  let bodyHtml = ''
  let degraded = false

  try {
    const result = await buildSeoForRoute({ type, id, slug })
    status = result.status
    seo = result.seo
    bodyHtml = result.bodyHtml || ''
    writeSeoCached(cacheKey, result)
  } catch (error) {
    if (error?.status === 404) {
      status = 404
      seo = buildNotFoundSeo()
    } else {
      // Upstream unavailable: serve the last good render for this exact route
      // when we have one, so crawlers and customers do not see a 503 while the
      // API is restarting or sleeping.
      const cached = readSeoCached(cacheKey)
      if (cached) {
        status = cached.status
        seo = cached.seo
        bodyHtml = cached.bodyHtml || ''
        degraded = true
        console.warn('[meta] serving cached SEO (upstream unavailable):', cacheKey)
      } else {
        console.error('[meta] failed to build SEO:', error)
        status = 503
        seo = {
          ...buildNotFoundSeo(),
          title: 'Temporarily Unavailable | Arees Perfumes',
          description: 'We could not load this page right now. Please try again shortly.',
          robots: 'noindex,nofollow',
        }
      }
    }
  }

  if (
    status === 200 &&
    type === 'product' &&
    seo?.canonical &&
    seo.canonical !== `/product/${id}`
  ) {
    res.statusCode = 301
    res.setHeader('Location', redirectLocation(seo.canonical, query))
    res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=3600')
    res.end()
    return
  }

  if (
    status === 200 &&
    type === 'category' &&
    seo?.canonical &&
    seo.canonical !== `/categories/${slug}`
  ) {
    res.statusCode = 301
    res.setHeader('Location', redirectLocation(seo.canonical, query))
    res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=3600')
    res.end()
    return
  }

  if (
    status === 200 &&
    type === 'brand' &&
    seo?.canonical &&
    seo.canonical !== `/brand/${slug}`
  ) {
    res.statusCode = 301
    res.setHeader('Location', redirectLocation(seo.canonical, query))
    res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=3600')
    res.end()
    return
  }

  let shell
  try {
    shell = await fetchShell(req)
  } catch (error) {
    console.error('[meta] failed to fetch the HTML shell:', error)
    res.statusCode = 500
    res.setHeader('Content-Type', 'text/plain; charset=utf-8')
    res.setHeader('Cache-Control', 'no-store')
    res.end('Unable to render page.')
    return
  }

  const keepSeorce = hostAllowsSeorce(req) && routeAllowsSeorce(status, type, slug)
  const html = injectSeoHtml(keepSeorce ? shell : stripSeorceTags(shell), seo, status === 200 ? bodyHtml : '')
  res.statusCode = status
  res.setHeader('Content-Type', 'text/html; charset=utf-8')
  res.setHeader(
    'Cache-Control',
    status === 200
      ? `public, max-age=0, s-maxage=${degraded ? 30 : 600}, stale-while-revalidate=604800`
      : 'no-store'
  )
  if (degraded) res.setHeader('X-Arees-Degraded', '1')
  if (status !== 200) res.setHeader('X-Robots-Tag', 'noindex, follow')
  if (status === 503) res.setHeader('Retry-After', '300')
  if (req?.method === 'HEAD') {
    res.end()
    return
  }
  res.end(html)
}
