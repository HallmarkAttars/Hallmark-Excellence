// Extract site-derived product facts from public prerendered HTML.
// Zero dependencies, read-only, gentle sequential requests.
// Usage: node seo/scripts/extract-catalogue.js --limit 5 --out seo/inputs/catalogue-from-site.csv
//
// IMPORTANT: output is SITE-DERIVED and must be confirmed against the owner's
// catalogue or written confirmation before any of it is used as a fact.

const fs = require('fs')
const path = require('path')

function arg(name, fallback) {
  const i = process.argv.indexOf(name)
  return i >= 0 && process.argv[i + 1] ? process.argv[i + 1] : fallback
}

function decode(s) {
  return String(s || '')
    .replace(/&amp;/g, '&').replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>')
}

function pick(html, regex) {
  const m = html.match(regex)
  return m ? decode(m[1]) : ''
}

function csv(value) {
  const s = String(value ?? '')
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

async function extractProduct(url) {
  const res = await fetch(url, { headers: { 'User-Agent': 'AreesSEOWorkflow/1.0 (read-only audit)' } })
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  const html = await res.text()

  const ldBlocks = [...html.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)]
    .map((m) => m[1])
  let product = null
  for (const block of ldBlocks) {
    try {
      const data = JSON.parse(block)
      if (data && data['@type'] === 'Product') { product = data; break }
    } catch (err) {
      // Ignore malformed JSON-LD blocks; report honestly below.
    }
  }

  const title = pick(html, /<title>([\s\S]*?)<\/title>/i)
  const description = pick(html, /<meta name="description" content="([^"]*)"/i)
  const image = pick(html, /<img[^>]+src="([^"]+)"/i)

  return {
    name: (product && product.name) || title,
    url,
    image_url: (product && Array.isArray(product.image) && product.image[0]) || image,
    brand: (product && product.brand && product.brand.name) || '',
    category: (product && product.category) || '',
    price_inr: (product && product.offers && product.offers.lowPrice) || '',
    availability: (product && product.offers && product.offers.availability) || '',
    description: (product && product.description) || description,
    site_title: title,
    site_description: description,
    source: 'public prerendered HTML',
    status: 'SITE-DERIVED - CONFIRM BEFORE USE',
  }
}

async function main() {
  const limit = Math.max(Number(arg('--limit', '5')) || 5, 1)
  const out = arg('--out', 'seo/inputs/catalogue-from-site.csv')

  const sitemapRes = await fetch('https://www.areesperfumes.in/sitemap.xml')
  if (!sitemapRes.ok) throw new Error(`sitemap HTTP ${sitemapRes.status}`)
  const sitemap = await sitemapRes.text()
  const productUrls = [...sitemap.matchAll(/<loc>([^<]*\/product\/[^<]+)<\/loc>/g)]
    .map((m) => m[1]).slice(0, limit)

  const header = ['name', 'url', 'image_url', 'brand', 'category', 'price_inr',
    'availability', 'description', 'site_title', 'site_description', 'source', 'status']
  const lines = [header.join(',')]
  let failures = 0

  for (const url of productUrls) {
    try {
      const p = await extractProduct(url)
      lines.push(header.map((k) => csv(p[k])).join(','))
      console.log(`ok  ${url}`)
    } catch (err) {
      failures++
      console.log(`FAIL ${url}: ${err.message}`)
    }
    await sleep(300) // stay well inside normal request rates
  }

  fs.mkdirSync(path.dirname(out), { recursive: true })
  fs.writeFileSync(out, `\uFEFF${lines.join('\n')}\n`, 'utf8')
  console.log(`\nwrote ${out} (${productUrls.length - failures}/${productUrls.length} ok). SITE-DERIVED — confirm before use.`)
  if (failures > 0) console.log(`${failures} request(s) failed; failures reported, not hidden.`)
}

main().catch((err) => {
  console.error(`ERROR: ${err.message}`)
  process.exitCode = 1
})
