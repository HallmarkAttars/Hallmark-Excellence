// Parse the owner-supplied Fragrance Book HTML into a confirmed catalogue CSV.
// Zero dependencies. Reads the file as DATA — never evaluates scripts from it.
// Usage: node seo/scripts/parse-fragrance-book.js
//        node seo/scripts/parse-fragrance-book.js --in <path> --out <path>

const fs = require('fs')

function arg(name, fallback) {
  const i = process.argv.indexOf(name)
  return i >= 0 && process.argv[i + 1] ? process.argv[i + 1] : fallback
}

const source = arg('--in', 'C:/Users/acer/Downloads/Arees-Fragrance-Book.html')
const out = arg('--out', 'seo/inputs/catalogue.csv')
const html = fs.readFileSync(source, 'utf8')

const CDN = 'https://res.cloudinary.com/llo1vkiz/image/upload/'
function rollImg(key, width) { return `${CDN}w_${width},c_scale/${key.replace('/', '/perfume-ecommerce/')}` }
function oilImg(key, width) { return `${CDN}w_${width},c_scale/perfume-ecommerce/${key}` }

function arrayVar(name) {
  const m = html.match(new RegExp(`var ${name}=(\\[[\\s\\S]*?\\]);`))
  if (!m) throw new Error(`array ${name} not found`)
  return JSON.parse(m[1])
}

function oilRows() {
  const m = html.match(/var OIL_DATA=`([\s\S]*?)`;/)
  if (!m) throw new Error('OIL_DATA not found')
  return m[1].split('\n').map((line) => line.trim()).filter(Boolean).map((line) => line.split('|'))
}

const HEADER = [
  'id', 'name', 'brand', 'line', 'size', 'slug', 'image_url', 'notes', 'family',
  'price_mrp_inr', 'price_max_bulk_inr', 'price_tiers_100_250_500_1kg',
  'alcohol_free_confirmed', 'confirmed_claims', 'stock', 'brand_note', 'source', 'status',
]

const BOOK = `owner-supplied ${source.split('/').pop()}`
const rows = []
let n = 0
function slugify(s) { return s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') }
function add(fields) {
  const base = {
    id: `CAT-${String(++n).padStart(4, '0')}`,
    brand: '', line: '', size: '', slug: '', image_url: '', notes: '', family: '',
    price_mrp_inr: '', price_max_bulk_inr: '', price_tiers_100_250_500_1kg: '',
    alcohol_free_confirmed: '', confirmed_claims: '', stock: 'MISSING',
    brand_note: '', source: BOOK, status: 'CONFIRMED FROM BOOK',
  }
  rows.push(Object.assign(base, fields))
}

const rollClaims = 'alcohol-free; long-lasting (book roll-on card description)'

// Arees 8ml: array entries are [name, imageKey, notes, bestsellerMrp]
for (const p of arrayVar('AREES')) {
  add({
    name: p[0], brand: 'Arees', line: '8ml roll-on attar', size: '8ml',
    slug: `arees-${slugify(p[0])}`, image_url: rollImg(p[1], 600),
    notes: p[2], price_mrp_inr: p[3] || 60, price_max_bulk_inr: 43,
    price_tiers_100_250_500_1kg: '',
    alcohol_free_confirmed: 'YES', confirmed_claims: rollClaims,
    brand_note: 'Arees house scent — not a third-party product',
  })
}

// Dahab 6ml: [name, imageKey, notes]; collection MRP 40, max bulk 36
for (const p of arrayVar('DAHAB')) {
  add({
    name: p[0], brand: 'Dahab', line: '6ml roll-on attar', size: '6ml',
    slug: `dahab-${slugify(p[0])}`, image_url: rollImg(p[1], 600),
    notes: p[2], price_mrp_inr: 40, price_max_bulk_inr: 36,
    alcohol_free_confirmed: 'YES', confirmed_claims: rollClaims,
    brand_note: 'Dahab house scent — not a third-party product',
  })
}

// Luxury 12ml
for (const p of arrayVar('LUX')) {
  add({
    name: p[0], brand: 'Arees Luxury', line: '12ml luxury', size: '12ml',
    slug: `luxury-${slugify(p[0])}`, image_url: rollImg(p[1], 600),
    notes: p[2], price_mrp_inr: 200, price_max_bulk_inr: 160,
    alcohol_free_confirmed: 'MISSING', confirmed_claims: '',
  })
}

// Bakhoor 50g
for (const p of arrayVar('BAK')) {
  add({
    name: p[0], brand: 'Arees Bakhoor', line: 'bakhoor', size: '50g',
    slug: `bakhoor-${slugify(p[0])}`, image_url: rollImg(p[1], 600),
    notes: p[2], price_mrp_inr: 220, price_max_bulk_inr: 180,
    alcohol_free_confirmed: 'MISSING', confirmed_claims: '',
  })
}

// Face wash 100g
for (const p of arrayVar('FACE')) {
  add({
    name: p[0], brand: 'Arees', line: 'face wash', size: '100g',
    slug: `face-${slugify(p[0])}`, image_url: rollImg(p[1], 600),
    notes: p[2], price_mrp_inr: 83, price_max_bulk_inr: 70,
    alcohol_free_confirmed: 'MISSING', confirmed_claims: '',
  })
}

// Glass bottles and spray bottles: price text lives in the array.
for (const p of arrayVar('BOTTLES')) {
  add({
    name: p[0], brand: 'Arees Packaging', line: 'packaging', size: '',
    slug: `packaging-${slugify(p[0])}`, image_url: rollImg(p[1], 600),
    notes: p[2], price_mrp_inr: p[3], price_max_bulk_inr: '',
    price_tiers_100_250_500_1kg: p[4] || '',
    alcohol_free_confirmed: 'MISSING', confirmed_claims: '',
  })
}
for (const p of arrayVar('SPRAY')) {
  add({
    name: p[0], brand: 'Arees Packaging', line: 'spray bottle', size: p[0].match(/^\d+ml/)?.[0] || '',
    slug: `packaging-${slugify(p[0])}`, image_url: rollImg(p[1], 600),
    notes: '', price_mrp_inr: p[3], price_max_bulk_inr: p[5],
    price_tiers_100_250_500_1kg: `${p[2]} pcs`,
    alcohol_free_confirmed: 'MISSING', confirmed_claims: '',
  })
}

// Fragrance / bulk oils: name|slug|image|100g,250g,500g,1kg|notes|family|usage
for (const p of oilRows()) {
  add({
    name: p[0], brand: 'Arees Oils', line: 'fragrance oil', size: '100g–10kg',
    slug: p[1] || slugify(p[0]), image_url: oilImg(p[2], 600),
    notes: p[4], family: p[5], price_tiers_100_250_500_1kg: p[3] || 'MISSING',
    price_mrp_inr: (p[3] || '').split(',')[0] || 'MISSING', price_max_bulk_inr: '',
    alcohol_free_confirmed: 'YES', confirmed_claims: 'alcohol-free concentrate (book family guide)',
    brand_note: 'Arees interpretation; designer names indicate scent direction only (book)',
  })
}

function csv(value) {
  const s = String(value ?? '')
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
}

fs.mkdirSync(require('path').dirname(out), { recursive: true })
fs.writeFileSync(out, `\uFEFF${HEADER.join(',')}\n${rows.map((r) => HEADER.map((k) => csv(r[k])).join(',')).join('\n')}\n`, 'utf8')
console.log(`wrote ${out}: ${rows.length} rows`)
console.log('alcohol-free confirmed:', rows.filter((r) => r.alcohol_free_confirmed === 'YES').length)
console.log('stock MISSING:', rows.filter((r) => r.stock === 'MISSING').length)
