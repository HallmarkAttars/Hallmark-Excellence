// ==========================================================================
// SITE CONTENT
// Edit copy here — components read from this file, not hardcoded strings.
//
// STATIC copy lives here. DYNAMIC data (products, categories, brands,
// orders, prices, stock, customers) stays in Supabase / mockApi and must
// NEVER be moved into this file.
// ==========================================================================

// --------------------------------------------------------------------------
// BUSINESS — single source of truth for contact & social information.
// Footer, Contact page, order success and social strips all read from here.
// --------------------------------------------------------------------------
const ADDRESS = '83 & 84, Moore St, Mannadi, George Town, Chennai, Greater Chennai, Tamil Nadu 600001'
const ADDRESS_PARTS = {
  streetAddress: '83 & 84, Moore St, Mannadi, George Town',
  addressLocality: 'Chennai',
  addressRegion: 'Tamil Nadu',
  postalCode: '600001',
  addressCountry: 'IN',
}
const MAP_EMBED_URL =
  'https://www.google.com/maps?q=Arees%20Attars%20%26%20Perfumes%2C%2083%20Moore%20Street%2C%20Mannady%2C%20Chennai%2C%20Tamil%20Nadu%20600001&z=17&output=embed'
const MAP_DIRECTIONS_URL =
  'https://www.google.com/maps/dir/?api=1&destination=Arees%20Attars%20%26%20Perfumes%2C%2083%20Moore%20Street%2C%20Mannady%2C%20Chennai'
const GOOGLE_PLACE_ID = 'ChIJa5hHrcdvUjoRdEjj7LYXrvs'

// The shop and the wholesale desk share one public phone number. Keep their
// names and hours distinct so schema and page copy never mix the retail shop
// with the Hikma Exports trading desk.
export const SHOP = {
  name: 'Arees Attars & Perfumes',
  phoneDisplay: '+91 98407 50467',
  phoneTel: '+919840750467',
  hours: [
    'Monday - Saturday: 10:00 AM - 9:00 PM',
    'Sunday: Closed',
  ],
  hoursSpecification: [
    {
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
      opens: '10:00',
      closes: '21:00',
    },
  ],
  address: ADDRESS,
  addressParts: ADDRESS_PARTS,
  geo: {
    '@type': 'GeoCoordinates',
    latitude: 13.094717,
    longitude: 80.290871,
  },
}

export const WHOLESALE_CONTACT = {
  name: 'Hikma Exports',
  phoneDisplay: '+91 98407 50467',
  phoneTel: '+919840750467',
  email: 'hikmaexports@gmail.com',
  hours: 'Monday - Saturday: 10:00 AM - 9:00 PM',
  closed: 'Sunday: Closed',
  hoursSpecification: [
    {
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
      opens: '10:00',
      closes: '21:00',
    },
  ],
  googleMapsUrl:
    'https://www.google.com/maps/search/?api=1&query=HIKMA%20Exports%2C%2083%20%26%2084%20Moore%20Street%2C%20Mannadi%2C%20Chennai',
  address: ADDRESS,
  addressParts: ADDRESS_PARTS,
}

export const BUSINESS = {
  name: SHOP.name,
  tagline: 'The Art of Significance Attars',
  phoneDisplay: SHOP.phoneDisplay,
  phoneTel: SHOP.phoneTel,
  email: WHOLESALE_CONTACT.email,
  wholesaleHours: WHOLESALE_CONTACT.hours,
  shop: SHOP,
  wholesale: WHOLESALE_CONTACT,
  address: SHOP.address,
  addressParts: SHOP.addressParts,
  geo: SHOP.geo,
  mapEmbedUrl: MAP_EMBED_URL,
  mapDirectionsUrl: MAP_DIRECTIONS_URL,
  // Official Hikma Exports Google Business Profile (Chennai).
  // Customers are invited to review this listing after ordering or delivery.
  //
  // NEVER copy review links out of a Google Search URL. The desktop/mobile
  // "review links" Google surfaces (a search?q=… URL) carry per-session
  // tokens (sxsrf, uds, si, ved) that expire within minutes and are bound to
  // one browser — they break for every other visitor. The stable data is the
  // feature ID in the desktop URL's #lrd fragment:
  //   0x3a526fc7ad47986b:0xfbae17b6ece34874
  // From this pair (cell + CID hex) the official Place ID is derived with
  // Google's fixed encoding (base64 of 0A 12 09 <cell LE> 11 <cid LE>);
  // the encoder was validated against Google's canonical Sydney pair
  // (0x6b12ae37b47f5b37:0x8eaddfcd1b32ca52 → ChIJN1t_tDeuEmsRUsoyG83frY4).
  googlePlaceId: GOOGLE_PLACE_ID,
  googlePlaceUrl: `https://www.google.com/maps/place/?q=place_id:${GOOGLE_PLACE_ID}`,
  // One tap straight to Google's "write a review" form (desktop + mobile).
  googleReviewUrl:
    `https://search.google.com/local/writereview?placeid=${GOOGLE_PLACE_ID}`,
  googleReviewShortUrl: 'https://g.page/r/CXRI4-y2F677EBM/review',
  // Stable fallback opening the listing (2 extra taps to the review form).
  googleMapsCid: 18135458823893370996,
  googleReviewFallbackUrl:
    'https://www.google.com/maps?cid=18135458823893370996',
  social: [
    { key: 'instagram', label: 'Instagram', href: 'https://www.instagram.com/hikma_exports/' },
    { key: 'facebook', label: 'Facebook', href: '#' },
    // href '#' → Footer resolves the WhatsApp icon to the shared WHATSAPP_URL
  // (utils/whatsapp.js) so one constant carries number + pre-filled text.
  { key: 'whatsapp', label: 'WhatsApp', href: '#' },
  ],
  // Lookup helpers — components should resolve by key, never by array index.
  socialByKey: (key) => BUSINESS.social.find((s) => s.key === key),
}

// --------------------------------------------------------------------------
// INVOICE — branding for the customer invoice / order receipt.
// companyName is the legal-style name printed on the invoice. Phone, email
// and address use the Hikma Exports wholesale contact (never invented).
// --------------------------------------------------------------------------
export const INVOICE = {
  // Legal-style name printed on the invoice (copyright line).
  companyName: 'Hikma Exports',
  // Premium header brand title (reference design) — stacked centred on the
  // invoice and used for the thank-you sign-off ("— Team Arees Perfumes").
  // Falls back to companyName when unset.
  brandTitle: 'Arees Perfumes',
  gstNote: 'Prices are inclusive of applicable GST.',
  thanks: 'Thank you for your order.',
}

// --------------------------------------------------------------------------
// NAVIGATION — header nav (desktop + mobile drawer) and footer "Company".
// `end: true` keeps the Home link highlighted only on the exact "/" route.
// Brand links are NOT listed here — the header "Brands" dropdown (desktop
// and mobile) and the footer Shop column render the LIVE brand list fetched
// from GET /api/brands (name, slug, active state, display position all come
// from the database), so an Admin edit shows up everywhere instantly.
// --------------------------------------------------------------------------
export const NAV_LINKS = [
  { to: '/', label: 'Home', end: true },
  { to: '/shop', label: 'Shop' },
  { to: '/categories', label: 'Categories' },
  { to: '/wholesale', label: 'Wholesale' },
  { to: '/guides', label: 'Guides' },
  { to: '/about', label: 'About Us' },
  { to: '/contact', label: 'Contact' },
  { to: '/track-order', label: 'Track Order' },
]

// --------------------------------------------------------------------------
// HERO — homepage hero section
// --------------------------------------------------------------------------
export const HERO = {
  eyebrow: 'THE ART OF FINE FRAGRANCE',
  title: ['YOUR SCENT,', 'YOUR SIGNATURE'],
  subtitle: 'Alcohol-free attars, bakhoor and Arabic oud oils — crafted in Chennai for retail, wholesale and export.',
  primaryCta: { label: 'Shop the Collection', to: '/shop' },
  secondaryCta: { label: 'Explore Attars', to: '/categories' },
}

// --------------------------------------------------------------------------
// ANNOUNCEMENTS — rotating bar above the header (Ajmal-style).
// Factual messages only; every link resolves to a real page.
// --------------------------------------------------------------------------
export const ANNOUNCEMENTS = [
  { label: 'Delivery across India', to: '/shipping-returns' },
  { label: 'Wholesale & export enquiries', to: '/wholesale' },
  { label: 'Shop the collection', to: '/shop' },
]

// --------------------------------------------------------------------------
// HOMEPAGE — section headings for the shared category / featured grids
// --------------------------------------------------------------------------
export const HOME_CATEGORIES = {
  eyebrow: 'EXPLORE OUR COLLECTION',
  title: 'Shop by Category',
  subtitle: 'Discover your signature scent from our exclusive range',
  viewAll: { label: 'VIEW ALL', to: '/categories' },
}

export const HOME_FEATURED = {
  title: 'Featured Fragrances',
  subtitle: 'Scents, made by hand — oud, rose and amber from our atelier in Chennai.',
  viewAll: { label: 'Browse All Featured', to: '/shop' },
}

// --------------------------------------------------------------------------
// OUR BRANDS — homepage heading above the Arees / Dahab collection cards.
// The cards themselves are the existing COLLECTIONS banners (see below),
// rendered in Home.jsx — this is only the section heading.
// --------------------------------------------------------------------------
export const HOME_BRANDS = {
  title: 'Our Brands',
  subtitle: 'Timeless fragrances crafted with heritage and excellence.',
}

// --------------------------------------------------------------------------
// HOMEPAGE — FAQ block answers (factual; sourced from the same data the
// wholesale, contact and south-india pages use). Rendered on the homepage,
// in the server-rendered home body, and embedded as FAQPage schema.
// --------------------------------------------------------------------------
export const HOME_FAQS = [
  // P-019 — answer-first brand definition for search and AI answers.
  {
    group: 'store-orders',
    question: 'What is Arees Perfumes?',
    answer:
      'Arees Perfumes is a Chennai fragrance brand under Hikma Exports, offering alcohol-free attars, oud, bakhoor and concentrated perfume oils for retail and wholesale customers. Alongside its sister brand Dahab, it supplies 8ml and 6ml roll-on attars, loose fragrance oils from 100 g, and private-label and export support.',
  },
  {
    group: 'store-orders',
    question: 'Where is Arees Perfumes located?',
    answer:
      `Our shop and wholesale desk are in Chennai, Tamil Nadu 600001. The shop is open Monday to Saturday from 10:00 AM to 9:00 PM and closed on Sunday. Call or WhatsApp us on ${SHOP.phoneDisplay} for directions or wholesale enquiries.`,
  },
  {
    group: 'store-orders',
    question: 'Do you deliver across India?',
    answer:
      'Yes. Online orders are packed in Chennai and dispatched through our courier and transport partners, with delivery across India.',
  },
  {
    group: 'store-orders',
    question: 'Are your attars alcohol-free?',
    answer:
      'Our verified attar, oud and concentrated fragrance oil lines are alcohol-free concentrates. Check each product listing or ask our Chennai desk on +91 98407 50467 for per-SKU confirmation.',
  },
  {
    group: 'wholesale-export',
    question: 'Can I order wholesale or in bulk?',
    answer:
      'Yes. Loose attar and fragrance oil orders start at 100 g, and branded Arees and Dahab packs have separate minimums starting from 6 pieces depending on the line. Share your scents, sizes and quantities for a formal quotation from our Chennai wholesale desk.',
  },
  {
    group: 'wholesale-export',
    question: 'Do you export internationally?',
    answer:
      'Export orders (Singapore, Malaysia, UAE, Sri Lanka, Maldives and other confirmed destinations) are quotation-based through our Chennai export desk, which holds GST and IEC registration. Share your requirement on WhatsApp or email for pricing, lead time and documents.',
  },
]

// --------------------------------------------------------------------------
// BRAND HERO IMAGES — collection-page hero banner backgrounds.
// The images live in storefront/public; the brand NAME (from the database)
// picks the image via brandHeroImage(name). Public URL paths are used
// (e.g. '/Arees8ml.webp') — never filesystem paths.
// --------------------------------------------------------------------------
export const BRAND_HERO_IMAGES = {
  'arees 12ml': '/arees12ml-hero.webp',
  'arees bakhoor': '/hero/brand-arees-bakhoor-v2.webp',
  'arees luxury': '/hero/brand-arees-luxury-v2.webp',
  'arees 8ml': '/hero/brand-arees-8ml-v2.webp',
  'dahab 6ml': '/hero/brand-dahab-6ml-v2.webp',
}

export const BRAND_HERO_MOBILE_IMAGES = {
  'arees 12ml': '/arees12ml-hero-mobile.webp',
  'arees bakhoor': '/hero/brand-arees-bakhoor-v2-mobile.webp',
  'arees luxury': '/hero/brand-arees-luxury-v2-mobile.webp',
  'arees 8ml': '/hero/brand-arees-8ml-v2-mobile.webp',
  'dahab 6ml': '/hero/brand-dahab-6ml-v2-mobile.webp',
}

// Normalized brand-name → hero image lookup (case/space-insensitive).
// Returns null when the brand has no hero image (the plain dark header
// remains) — never a hardcoded fallback image.
export function brandHeroImage(name) {
  if (!name) return null
  const key = String(name).trim().toLowerCase()
  return BRAND_HERO_IMAGES[key] || null
}

export function brandHeroMobileImage(name) {
  if (!name) return null
  const key = String(name).trim().toLowerCase()
  return BRAND_HERO_MOBILE_IMAGES[key] || null
}

// --------------------------------------------------------------------------
// COLLECTIONS — homepage brand banner copy (fallbacks; live copy comes from
// the Admin/database per brand and overrides these when set).
// --------------------------------------------------------------------------
export const COLLECTIONS = {
  arees: {
    eyebrow: 'Arees Collection',
    lines: ['Timeless Scents', 'Pure Elegance'],
    description: 'Discover timeless fragrances crafted with refined elegance.',
    button: 'Shop Now',
  },
  dahab: {
    eyebrow: 'Dahab Collection',
    lines: ['Rich Heritage', 'Lasting Impressions'],
    description: 'A rich fragrance collection created to leave a lasting impression.',
    button: 'Shop Now',
  },
  'misk-al-arab': {
    eyebrow: 'Arees Bakhoor Collection',
    lines: ['Traditional bakhoor', 'and scented woods'],
    description: 'Traditional scented wood chips, incense and bakhoor blends.',
    button: 'Shop Now',
  },
  'oud-al-haramain': {
    eyebrow: 'Oud Al Haramain Collection',
    lines: ['Sacred oud,', 'deeply rooted'],
    description: 'Rich and smoky scents of timeless heritage.',
    button: 'Shop Now',
  },
  'amber-oud': {
    eyebrow: 'Amber Oud Collection',
    lines: ['Warm amber,', 'luminous oud'],
    description: 'Golden resinous blends of quiet luxury.',
    button: 'Shop Now',
  },
}

// --------------------------------------------------------------------------
// SOCIAL_STRIP — homepage "Follow Our Journey" band
// --------------------------------------------------------------------------
export const SOCIAL_STRIP = {
  title: 'Follow Our Journey',
  subtitle: 'Scent, made by hand — oud, rose and amber from our atelier.',
  cta: { label: 'Follow Us on Instagram', href: BUSINESS.socialByKey('instagram').href },
}

// --------------------------------------------------------------------------
// ABOUT — About page copy (image lives in assets.js)
// --------------------------------------------------------------------------
export const ABOUT = {
  eyebrow: 'Our Story',
  title: 'Arees Perfumes by Hikma Exports',
  story: {
    heading: 'A Craft, Not a Category',
    paragraphs: [
      'Arees Perfumes is a Chennai fragrance brand under Hikma Exports, operating alongside its sister brand Dahab. With 30 years of experience in the perfumery industry, we offer attars, oud oils, fine fragrances, and packaging solutions for customers, perfumers, retailers, wholesalers, and fragrance businesses from Chennai.',
      'Hikma Exports is the parent company. Hallmark of Excellence is the trade name shown on our logo and is not a separate parent company.',
      'Our goal is simple: to bring all your perfumery needs together in one place.',
    ],
  },
  hikma: {
    heading: 'Our Fragrance House',
    paragraphs: [
      'Hikma Exports brings together our retail fragrance houses, wholesale supply and packaging expertise. Arees Perfumes and Dahab are separate fragrance brands under Hikma Exports, focused on alcohol-free attars, oud oils, fragrance oils, bakhoor and roll-on perfumes.',
      'From Chennai, Tamil Nadu, we supply attars, oud oils, fragrance oils, bakhoor, roll-on perfumes, and perfume packaging to customers and trade partners across India and international export markets.',
    ],
  },
  // P-020 — clarify the distinct-but-related brands for search and AI answers.
  relationship: {
    heading: 'How Arees, Dahab and Hikma Exports relate',
    paragraphs: [
      'Arees Perfumes and Dahab are separate retail fragrance brands under Hikma Exports. Hikma Perfumes is the name used by Hikma Exports for wholesale and export supply. Arees leans bold and smoky; Dahab leans golden and floral. Both retail brands are part of the same Chennai business, serving retail customers, perfumers, gift shops and export buyers.',
      'Each brand keeps its own identity and product pages. Hikma Exports handles loose attar and fragrance oil orders from 100 g, branded Arees and Dahab roll-on packs from 6 pieces, private-label orders and quotation-based export support. GST invoice and IEC documentation are available.',
    ],
  },
  faqs: [
    {
      question: 'How are Arees Perfumes, Dahab and Hikma Exports related?',
      answer:
        'Arees Perfumes and Dahab are separate retail fragrance brands under Hikma Exports, the Chennai parent company. Hikma Perfumes is the wholesale and export identity used by Hikma Exports. All three names refer to the same Chennai business.',
    },
    {
      question: 'Who owns Arees Perfumes?',
      answer:
        'Arees Perfumes is a retail fragrance brand under Hikma Exports, the Chennai-based parent company. Dahab is its sister retail brand.',
    },
    {
      question: 'What is Hallmark of Excellence?',
      answer:
        'Hallmark of Excellence is the trade name shown on the Arees Perfumes and Dahab logo. It is not a separate parent company; Hikma Exports is the parent company.',
    },
    {
      question: 'Where is Arees Perfumes located?',
      answer:
        'Arees Perfumes operates from Chennai, Tamil Nadu 600001, India. Call or WhatsApp +91 98407 50467 (Mon–Sat 10:00 AM – 9:00 PM; Sunday closed).',
    },
    {
      question: 'What products does Arees Perfumes offer?',
      answer:
        'Arees Perfumes offers alcohol-free attars, oud and fragrance oils, roll-on perfumes, bakhoor, and perfume packaging including bottles, caps, and pumps. Products are available for retail and wholesale.',
    },
    {
      question: 'Does Arees Perfumes offer wholesale supply?',
      answer:
        'Yes. Wholesale enquiries are handled through our Chennai wholesale desk, with bulk pricing and packaging support for retailers, perfumers, gift shops, and fragrance brands.',
    },
  ],
  values: [
    {
      title: 'Small Batch',
      description: 'Every attar is blended in limited runs so quality never scales down.',
    },
    {
      title: 'Alcohol-Free',
      description: 'Pure oil concentrates that sit closer to skin and last far longer.',
    },
    {
      title: 'Two Houses, One Standard',
      description: 'Arees leans bold and smoky; Dahab leans golden and floral. Both are held to the same bar.',
    },
  ],
}

// --------------------------------------------------------------------------
// HIKMA EXPORTS — parent company / wholesale and export entity page
// --------------------------------------------------------------------------
export const HIKMA_EXPORTS = {
  eyebrow: 'Hikma Exports',
  title: 'Hikma Exports — Chennai B2B Attar, Fragrance Oil & Packaging Exporter',
  intro:
    'Hikma Exports is a Chennai, India B2B fragrance manufacturer and exporter (parent wholesale division of Arees Perfumes and Dahab, distinct from unrelated pharmaceutical or third-party fragrance companies). Confirmed export markets include UAE, Singapore, Malaysia, Sri Lanka, Saudi Arabia and Maldives. Official phone / WhatsApp: +91 98407 50467 (Mon–Sat 10:00 AM – 9:00 PM; Sunday closed).',
  // P-018 — answer-first entity block for search engines and AI answers.
  answerHeading: 'What is Hikma Exports?',
  quickFacts: [
    { label: 'Loose attar / fragrance oil MOQ', value: '100g - 10kg (tiers at 100g, 250g, 500g, 1kg+)' },
    { label: 'Branded Arees / Dahab packs', value: 'Arees 8ml from 12 pieces; Dahab 6ml from 6 pieces (per brand)' },
    { label: 'Standard lead time', value: 'Confirmed in written quotation by SKU mix, pack size & destination' },
    { label: 'Shipping & payment terms', value: 'Domestic India courier/transport; export shipping & payment terms confirmed per proforma' },
    { label: 'Export certificates & docs', value: 'GST-registered business with IEC; COA / MSDS / IFRA confirmed per SKU on quotation where held' },
    { label: 'Official phone & desk hours', value: '+91 98407 50467 | Mon–Sat: 10:00 AM – 9:00 PM; Sun closed' },
  ],
  exportMarkets: ['Singapore', 'Malaysia', 'UAE', 'Sri Lanka', 'Saudi Arabia', 'Maldives'],
  introParagraphs: [
    'Hikma Exports is the Chennai-based wholesale and export desk of the Arees Perfumes and Dahab fragrance brands. It supplies alcohol-free attars, oud and fragrance oils, 6ml and 8ml roll-on perfumes, bakhoor and perfume packaging to retailers, perfumers, distributors and export buyers. Its wholesale and trade identity is Hikma Perfumes.',
    'Hikma Perfumes is the fragrance identity used by Hikma Exports. Arees Perfumes and Dahab are the group\'s retail brands, giving trade buyers and individual customers access to the same fragrance standards.',
    'Current buyer markets include Singapore, Malaysia, the UAE, Sri Lanka and the Maldives, with Saudi Arabia also confirmed, alongside customers across India. GST and IEC documentation are available for trade and export orders; registration numbers are shared directly with buyers when required.',
  ],
  sections: [
    {
      heading: 'Exporting Attars from India',
      paragraphs: [
        'Hikma Exports is the Chennai wholesale and export desk of Arees Perfumes and Dahab. We supply alcohol-free attars, oud and fragrance oils, 6ml and 8ml roll-on perfumes, bakhoor and perfume packaging to retailers, perfumers, distributors and export partners.',
        'Confirmed export markets include UAE, Singapore, Malaysia, Sri Lanka, Saudi Arabia and the Maldives. Each quotation confirms minimum order quantity, unit price, lead time, packing, shipping terms, payment terms and destination documents. GST invoice and IEC documentation are available.',
        'Share your destination country, product list, pack sizes, quantities, labelling requirements and preferred shipping terms. Loose oils start at 100 g; branded Arees and Dahab packs start from 6 pieces. Contact the Chennai desk on +91 98407 50467.',
      ],
    },
    {
      heading: 'Hikma Perfumes: The Fragrance Identity of Hikma Exports',
      paragraphs: [
        'Hikma Perfumes is the name behind Hikma Exports\' wholesale fragrance supply. It covers traditional attars, concentrated oud and fragrance oils, ready-to-retail roll-ons, bakhoor and the packaging components needed to bring a fragrance line to market.',
        'The identity connects our trade division with the Arees Perfumes and Dahab collections, so retail customers and wholesale buyers can source from a familiar Chennai fragrance house.',
      ],
    },
    {
      heading: 'Wholesale Supply & International Export from Chennai',
      paragraphs: [
        'Hikma Exports supplies retailers, perfumers, distributors, gift shops and fragrance brands across India. We also handle international export orders for buyers who need Chennai-made fragrance oils, attars and packaging.',
        'Current buyer markets include Singapore, Malaysia, the UAE, Sri Lanka, Saudi Arabia and the Maldives. Share your destination, product list and quantities so the team can confirm availability, pricing and dispatch options from Chennai.',
      ],
    },
    {
      heading: 'MOQ, Wholesale Desk Hours & Order Terms',
      paragraphs: [
        'Loose attar and fragrance oil orders start at 100 g. Arees and Dahab are separate brands with their own minimums, starting from 6 pieces depending on the line. Each brand is priced against its own live tiers.',
        'The wholesale desk is available Monday to Saturday from 10:00 AM to 9:00 PM, and is closed on Sunday (official phone / WhatsApp: +91 98407 50467). Production and dispatch lead time, shipping terms, and payment terms are confirmed in the written quotation because they depend on the product mix, pack sizes and destination.',
        'GST invoicing is available for domestic orders. For export orders, IEC and destination-specific documentation (including COA, MSDS or IFRA where applicable and held for the ordered line) are confirmed in writing with the quotation.',
      ],
    },
    {
      heading: 'Private Label, Events & Function Orders',
      paragraphs: [
        'Hikma Exports supports private-label and own-brand orders for retailers, fragrance brands, events and functions. Buyers can discuss labels, bottles, caps, pumps and pack sizes around their requirement.',
        'Private-label feasibility, minimum quantities and lead time are reviewed per order. Share your artwork, target quantity, event date or launch timeline so the team can confirm the right components and schedule.',
      ],
    },
    {
      heading: 'What Export Buyers Should Share',
      paragraphs: [
        'Send your destination country, product list, required pack sizes, quantities, labelling requirements and preferred shipping terms. The Chennai team will confirm availability, pricing, documentation and dispatch options for your order.',
        'For buyers planning a private-label or custom packaging range, share your artwork, bottle and cap preferences, and target order volume so the team can assess the right components.',
      ],
    },
    {
      heading: 'What an Export Quotation Confirms',
      paragraphs: [
        'Each export quotation confirms the minimum order quantity, unit price, lead time, packing and labelling details, shipping terms, payment terms and documentation required for the destination.',
        'Because these terms depend on the product mix, quantities and destination, they are confirmed in writing for each enquiry rather than presented as a single published rate.',
      ],
    },
    {
      heading: 'Arees Perfumes, Dahab & the Hikma Exports Group',
      paragraphs: [
        'Hikma Exports is the parent company of the separate Arees and Dahab fragrance brands. Arees Perfumes and Dahab are the group\'s retail fragrance brands, while Hikma Perfumes supports wholesale and trade supply.',
        'This structure keeps retail collections and bulk supply under one quality standard, with a single Chennai team handling fragrance development, packing and order coordination.',
      ],
    },
  ],
  offerings: [
    {
      title: 'Alcohol-Free Attars',
      description:
        'Traditional attars and concentrated perfume oils without alcohol, suited to retail shelves and private-label ranges.',
    },
    {
      title: 'Oud & Fragrance Oils',
      description:
        'Oud oils, amber, musk, floral and oriental fragrance oils in bulk for blending, decanting and finished perfume production.',
    },
    {
      title: 'Roll-On Perfumes',
      description:
        'Ready-to-retail 6ml and 8ml roll-on perfumes under the Arees and Dahab collections, with optional custom labelling.',
    },
    {
      title: 'Bakhoor & Incense',
      description:
        'Arabian bakhoor chips, aromatic resins and traditional incense for specialty stores, gifting and export orders.',
    },
    {
      title: 'Perfume Packaging',
      description:
        'Glass roll-on bottles, spray bottles, caps, pumps and display bottles for brands assembling their own fragrance lines.',
    },
    {
      title: 'Private Label & Event Orders',
      description:
        'Own-brand labels, bottles, caps and packs for retailers, fragrance brands, events and functions, reviewed per order.',
    },
    {
      title: 'Wholesale & Export Support',
      description:
        'Bulk pricing, pack-size planning, GST invoicing, IEC documentation and order coordination for trade buyers.',
    },
  ],
  faqs: [
    {
      question: 'What is Hikma Exports?',
      answer:
        'Hikma Exports is a Chennai-based perfume wholesaler and exporter, and the parent company of the separate Arees and Dahab fragrance brands. It trades as Hikma Perfumes and supplies attars, oud oils, fragrance oils, bakhoor and packaging from Chennai.',
    },
    {
      question: 'Is Hikma Perfumes the same company as Hikma Exports?',
      answer:
        'Hikma Perfumes is the fragrance identity used by Hikma Exports. Arees Perfumes and Dahab are the group\'s retail brands, while Hikma Perfumes supports wholesale and trade supply.',
    },
    {
      question: 'What is Hallmark of Excellence?',
      answer:
        'Hallmark of Excellence is the trade name shown on the Arees Perfumes and Dahab logo. It is not a separate parent company; Hikma Exports is the parent company.',
    },
    {
      question: 'Where is Hikma Exports located?',
      answer:
        'Hikma Exports is based in Chennai, Tamil Nadu, India, alongside Arees Perfumes and Dahab.',
    },
    {
      question: 'What is the minimum order quantity?',
      answer:
        'Loose attar and fragrance oil orders start at 100 g. Arees and Dahab have separate bulk rules, starting from 6 pieces depending on the brand and line. Each brand is priced independently.',
    },
    {
      question: 'What are the wholesale desk hours and lead time?',
      answer:
        'The wholesale desk is available Monday to Saturday from 10:00 AM to 9:00 PM, and is closed on Sunday. Official phone / WhatsApp: +91 98407 50467. Production and dispatch lead time, shipping terms and payment terms are confirmed in the written quotation because they depend on the product mix, quantities and destination.',
    },
    {
      question: 'Does Hikma Exports handle international export orders?',
      answer:
        'Yes. Hikma Exports supplies buyers across India and international markets including Singapore, Malaysia, the UAE, Sri Lanka, Saudi Arabia and the Maldives. Share your destination, product list and quantities so the team can confirm pricing and logistics.',
    },
    {
      question: 'What products can I buy wholesale from Hikma Exports?',
      answer:
        'Hikma Exports supplies alcohol-free attars, oud and fragrance oils, roll-on perfumes, bakhoor, and perfume packaging including bottles, caps and pumps.',
    },
    {
      question: 'How do I place a wholesale or export enquiry?',
      answer:
        `Use the wholesale enquiry form, call ${WHOLESALE_CONTACT.phoneDisplay}, email ${WHOLESALE_CONTACT.email}, or visit our Chennai office.`,
    },
    {
      question: 'What information should export buyers send?',
      answer:
        'Include your destination country, product list, quantities, required pack sizes, labelling requirements and preferred shipping terms so the team can confirm availability, pricing and dispatch options.',
    },
    {
      question: 'Do you support private label, events and functions?',
      answer:
        'Yes. Hikma Exports supports private-label and own-brand orders for retailers, fragrance brands, events and functions. Share your artwork, target quantity, event date or launch timeline so the team can confirm feasibility, minimum quantities and lead time.',
    },
    {
      question: 'Do you have GST, IEC and export certificates (COA/MSDS/IFRA)?',
      answer:
        'Yes. Hikma Exports is a GST-registered business with an Import Export Code (IEC). Registration numbers, shipping/payment terms, and SKU-specific documents (such as COA, MSDS or IFRA where held for the ordered line) are confirmed in writing with the quotation.',
    },
  ],
  sameAs: [
    WHOLESALE_CONTACT.googleMapsUrl,
    'https://www.instagram.com/hikma_exports/',
    'https://www.linkedin.com/in/hikmaexports-wholeseler-of-arees-dahab-brands-perfume-makers/',
    'https://www.reddit.com/user/Hikma-Exports775/',
    'https://www.facebook.com/p/Arees-perfumes-100063628376890',
  ],
}

// --------------------------------------------------------------------------
// WHOLESALE — B2B landing page copy and buyer FAQs
// --------------------------------------------------------------------------
export const WHOLESALE = {
  eyebrow: 'B2B & Commercial Supply',
  title: 'Wholesale Attars, Bulk Fragrance Oils & Perfumery Packaging from Chennai',
  intro:
    'Arees Perfumes and Hikma Exports supply bulk fragrance oils (from 100 g), roll-on attars (Arees 8 ml from 12 pieces; Dahab 6 ml from 6 pieces), bakhoor, and empty perfumery bottles from Chennai across South India and for export to UAE, Singapore, Malaysia, Sri Lanka, Saudi Arabia and Maldives. Official phone / WhatsApp: +91 98407 50467 (Mon–Sat 10:00 AM – 9:00 PM; Sunday closed).',
  overviewHeading: 'Wholesale Perfume Supply from Chennai',
  overviewParagraphs: [
    'Hikma Exports, the parent company of the separate Arees and Dahab fragrance brands, supplies wholesale attars and bulk perfume oils to perfumers, retailers, gift shops, event buyers and boutique fragrance brands. Based in Chennai, the team combines traditional Arabian perfumery with commercial order support.',
    'Loose attar and fragrance oil orders start at 100 g (tiers at 100 g, 250 g, 500 g, 1 kg up to 10 kg). Arees 8 ml starts at 12 pieces and Dahab 6 ml starts at 6 pieces, priced separately per brand. Lead time, shipping/payment terms, and export documentation (GST, IEC, and COA/MSDS/IFRA where held per SKU) are confirmed in writing per quotation.',
  ],
  guideCta: {
    label: 'Read the 2027 wholesale attar sourcing guide',
    to: '/guides/wholesale-attar-sourcing-guide-2027',
  },
  quickFacts: [
    { label: 'Loose attar / fragrance oil MOQ', value: '100g - 10kg' },
    { label: 'Branded Arees / Dahab packs', value: 'Arees 8ml: 12+ pcs; Dahab 6ml: 6+ pcs' },
    { label: 'Standard lead time', value: 'Confirmed in written quotation per SKU mix' },
    { label: 'Shipping & payment terms', value: 'India courier/transport; export terms per proforma' },
    { label: 'Export certificates & docs', value: 'GST + IEC; COA/MSDS/IFRA per SKU where held' },
    { label: 'Official phone & desk hours', value: '+91 98407 50467 | Mon–Sat: 10:00 AM – 9:00 PM; Sun closed' },
  ],
  productRange: [
    {
      title: 'Wholesale Roll-on Attars',
      description:
        'Ready-to-retail 6ml and 8ml roll-on attar bottles under the separate Arees and Dahab collections. Branded packs start from 6 pieces depending on the brand and line; each brand is priced separately.',
      links: [
        { label: 'View Roll-On Attars', to: '/categories/roll-on-attars' },
        { label: 'Explore Arees Wholesale', to: '/brand/arees' },
      ],
    },
    {
      title: 'Bulk Concentrated Fragrance Oils',
      description:
        'Pure attar bases and undiluted perfume oils in commercial quantities for blending, decanting and custom perfume creation. Loose oils start at 100 g.',
      links: [{ label: 'View Fragrance Oils', to: '/categories/fragrance-oils' }],
    },
    {
      title: 'Bottles, Caps & Packaging Solutions',
      description:
        'Glass roll-on bottles, spray bottles, aluminium and gold caps, spray pumps and display bottles for brands assembling their own fragrance lines.',
      links: [
        { label: 'View Spray Bottles', to: '/categories/spray-bottles' },
        { label: 'Request Packaging Details', to: '/contact' },
      ],
    },
    {
      title: 'Bakhoor & Traditional Incense',
      description:
        'Arabian bakhoor chips and aromatic resins for specialty stores, religious occasions, gifting and export orders.',
      links: [{ label: 'Explore Hikma Exports', to: '/hikma-exports' }],
    },
    {
      title: 'Private Label & Event Orders',
      description:
        'Own-brand labels, bottles, caps and packs for retailers, fragrance brands, events and functions. Minimum quantities and lead time are reviewed per order.',
      links: [{ label: 'Discuss Private Label', to: '/contact' }],
    },
    {
      title: 'Export & Domestic Supply',
      description:
        'Wholesale supply across India and export orders to buyers in Singapore, Malaysia, the UAE, Sri Lanka, Saudi Arabia, the Maldives and other confirmed destinations.',
      links: [{ label: 'Export Enquiry', to: '/hikma-exports' }],
    },
  ],
  packagingShowcase: {
    src: '/wholesale/wholesale-range.webp',
    srcSet:
      '/wholesale/wholesale-range-900.webp 900w, /wholesale/wholesale-range.webp 1536w',
    sizes: '(max-width: 900px) 92vw, 1000px',
    alt: 'Arees 1kg bulk fragrance oil canisters, Arees 8ml and Dahab 6ml roll-on attars, Arees Bakhoor, and empty roll-on packaging bottles supplied by Hikma Exports',
    caption:
      'Wholesale supply range from Chennai: Arees 1kg bulk concentrated oils, Arees 8ml & Dahab 6ml roll-ons, Arees Bakhoor, and 3ml–12ml perfumery bottles.',
    bottleChartSrc: '/wholesale/rollon-bottle-range.webp',
  },
  tiersNote:
    'Rates below are live per-brand tiers from the catalogue. Arees and Dahab are separate brands and do not combine toward one tier; minimums start from 6 pieces depending on the line. Loose attar and fragrance oil orders start at 100 g. Private-label and larger requirements are quoted individually.',
  process: [
    {
      title: 'Browse Real Catalogue',
      description: 'Explore the live catalogue with current pricing and variant configurations.',
    },
    {
      title: 'Assemble Order Request',
      description: 'Add required quantities to your list or reach our desk directly via WhatsApp with your SKU list.',
    },
    {
      title: 'Receive Formal Invoice',
      description: 'Get a computer-generated GST-compliant invoice specifying exact item rates, quantities, and transport.',
    },
    {
      title: 'Secure Dispatch',
      description: 'Orders are carefully packed and dispatched through reliable courier and transport networks from Chennai.',
    },
  ],
  sections: [
    {
      heading: 'Where to Buy Attar in Bulk for Resale',
      paragraphs: [
        'Retailers and distributors buy loose attar and fragrance oils from the Chennai wholesale desk. Loose oils start at 100 g and run up to 10 kg, with lower per-gram rates at 250 g, 500 g and 1 kg. Branded Arees 8ml and Dahab 6ml roll-on packs start from 6 pieces per brand; brands are priced separately.',
        'Send your scent list, pack sizes and quantities on WhatsApp +91 98407 50467 or use the wholesale enquiry form. You receive a written quotation with GST invoice details, lead time and documentation.',
        'Confirmed tiers: Arees 8ml MRP ₹60, 12+ ₹50, 120+ ₹46, 180+ ₹45, 216+ ₹43; Dahab 6ml MRP ₹40, 120+ ₹38, 180+ ₹37, 216+ ₹36. Loose oil example: Oud Kuwait 1st ₹3,000 / ₹7,000 / ₹11,000 / ₹20,000 at 100 g / 250 g / 500 g / 1 kg.',
      ],
    },
    {
      heading: 'Wholesale Fragrance Supply for Trade Buyers',
      paragraphs: [
        'Our wholesale range covers ready-to-retail 6ml and 8ml roll-on attars, concentrated fragrance oils and attar bases, bakhoor, and glass packaging components. Retailers, perfume brands, gift shops and distributors can source multiple lines from one Chennai supplier.',
        'The catalogue combines the Arees and Dahab collections with bulk fragrance oils for blending, decanting and finished perfume production. Share the scents, pack sizes and quantities you need so the team can confirm availability and wholesale pricing.',
      ],
    },
    {
      heading: 'MOQ, Wholesale Desk Hours & Order Terms',
      paragraphs: [
        'Loose attar and fragrance oil orders start at 100 g. Arees and Dahab are separate brands with separate bulk rules; minimum quantities start from 6 pieces depending on the line.',
        'Minimum order quantities: loose attar and fragrance oils start at 100 g, with larger tiers at 250 g, 500 g and 1 kg up to 10 kg. Branded Arees and Dahab roll-on packs start from 6 pieces per brand. Arees 8ml has a 12-piece minimum with MRP ₹60 and 12+ ₹50; Dahab 6ml is available from 6 pieces at MRP ₹40. Each brand is priced independently.',
        'The wholesale desk is available Monday to Saturday from 10:00 AM to 9:00 PM, and is closed on Sunday (official phone / WhatsApp: +91 98407 50467). Production and dispatch lead time, shipping terms, and payment terms are confirmed in the written quotation because they depend on the product mix, quantities and destination.',
        'GST invoicing is available for domestic orders. For export orders, IEC and destination-specific documentation (including COA, MSDS or IFRA where applicable and held for the ordered line) are confirmed in writing with the quotation.',
      ],
    },
    {
      heading: 'Private Label, Events & Function Orders',
      paragraphs: [
        'Arees Perfumes and Hikma Exports support private-label and own-brand orders for retailers, fragrance brands, events and functions. Buyers can discuss labels, bottles, caps, pumps and pack sizes around their requirement.',
        'Private-label feasibility, minimum quantities and lead time are reviewed per order. Share your artwork, target quantity, event date or launch timeline so the team can confirm the right components and schedule.',
      ],
    },
    {
      heading: 'How to Request Wholesale Pricing',
      paragraphs: [
        'Send your product list, required quantities, preferred pack sizes and delivery destination by phone, email or the wholesale enquiry form. If you are comparing several scents, include the product names or catalogue references so the quotation is accurate.',
        'For export enquiries, include the destination country, labelling requirements and preferred shipping terms. The Chennai team will confirm the commercial details and dispatch options for your order.',
      ],
    },
    {
      heading: 'What Your Quotation Confirms',
      paragraphs: [
        'Every wholesale or export quotation confirms the minimum order quantity, unit price, lead time, packing and labelling details, shipping terms, payment terms and documentation for your destination.',
        'These details depend on the products, quantities and destination, so they are confirmed in writing for your enquiry rather than published as a single rate. Share your requirement and the Chennai team will send the applicable terms.',
      ],
    },
    {
      heading: 'Packaging, Labelling and Order Support',
      paragraphs: [
        'Wholesale buyers can ask about roll-on bottles, spray bottles, caps, pumps and display bottles alongside fragrance oils and finished roll-ons. Custom labelling and packaging requirements are reviewed per order.',
        'Orders are coordinated from Chennai, with support for pack-size planning, invoice documentation and dispatch through courier and transport networks.',
      ],
    },
  ],
  buyerChecklist: [
    'Product names or scent families you want to stock',
    'Estimated quantities and preferred pack sizes',
    'Retail, distribution or export destination',
    'Destination city or port for export enquiries',
    'Label, bottle, cap or pump requirements',
    'Preferred delivery timeline and shipping terms',
    'Preferred payment terms',
    'GST details for invoicing, if required',
    'IEC and destination country for export orders',
  ],
  faqs: [
    {
      question: 'What products can I buy wholesale from Hikma Exports?',
      answer:
        'Hikma Exports supplies alcohol-free attars, oud and fragrance oils, roll-on perfumes, bakhoor, and perfume packaging including bottles, caps and pumps.',
    },
    {
      question: 'What is the wholesale minimum order quantity?',
      answer:
        'Loose attar and fragrance oil orders start at 100 g. Arees and Dahab have separate bulk rules, starting from 6 pieces depending on the brand and line. Each brand is priced independently.',
    },
    {
      question: 'Can I get attar samples before a bulk order?',
      answer:
        'Our catalogue and fragrance book do not publish a sample policy for attars, fragrance oils or roll-on packs. Ask the Chennai wholesale desk on WhatsApp +91 98407 50467 for availability, quantity and any charges, and get the terms in writing before you plan a bulk order. Do not assume free samples.',
    },
    {
      question: 'What are the wholesale desk hours and lead time?',
      answer:
        'The wholesale desk is available Monday to Saturday from 10:00 AM to 9:00 PM, and is closed on Sunday. Official phone / WhatsApp: +91 98407 50467. Production and dispatch lead time, shipping terms and payment terms are confirmed in the written quotation because they depend on the product mix, quantities and destination.',
    },
    {
      question: 'Can I order both roll-on attars and fragrance oils in bulk?',
      answer:
        'Yes. The wholesale range includes ready-to-retail 6ml and 8ml roll-on attars as well as concentrated fragrance oils and attar bases for blending and decanting.',
    },
    {
      question: 'Do you handle export enquiries?',
      answer:
        'Yes. Hikma Exports supplies buyers across India and international markets including Singapore, Malaysia, the UAE, Sri Lanka, Saudi Arabia and the Maldives. Include the destination country, product list, quantities, labelling requirements and preferred shipping terms in your enquiry.',
    },
    {
      question: 'Do you support private label, events and functions?',
      answer:
        'Yes. We support private-label and own-brand orders for retailers, fragrance brands, events and functions. Share your artwork, target quantity, event date or launch timeline so the team can confirm feasibility, minimum quantities and lead time.',
    },
    {
      question: 'Do you have GST, IEC and export certificates (COA/MSDS/IFRA)?',
      answer:
        'Yes. Hikma Exports is a GST-registered business with an Import Export Code (IEC). Registration numbers, shipping/payment terms, and SKU-specific documents (such as COA, MSDS or IFRA where held for the ordered line) are confirmed in writing with the quotation.',
    },
    {
      question: 'Can I request custom labelling or packaging?',
      answer:
        'Share your label, bottle, cap or pump requirements with the team. Custom labelling and packaging options are reviewed against your order quantity and destination.',
    },
    {
      question: 'Where is the wholesale office?',
      answer:
        'The wholesale desk is based in Chennai, Tamil Nadu, India. It is available Monday to Saturday from 10:00 AM to 9:00 PM and is closed on Sunday (phone / WhatsApp: +91 98407 50467).',
    },
  ],
}

// --------------------------------------------------------------------------
// SOUTH INDIA �?" regional boutique and local supply landing page
// --------------------------------------------------------------------------
export const SOUTH_INDIA = {
  eyebrow: 'Regional Boutique & Supply Hub',
  title: 'Attar Shop in Chennai & South India',
  intro:
    'Three decades of authentic fragrance craftsmanship rooted in Chennai - serving perfume lovers and businesses across South India.',
  heritage: {
    heading: 'Trusted Attar and Perfume Tradition in Chennai & South India',
    paragraphs: [
      "Based in Chennai, Tamil Nadu, Arees Perfumes has spent over 30 years supplying high-grade concentrated perfume oils, authentic attars, and bespoke packaging to fragrance enthusiasts across Tamil Nadu, Kerala, Karnataka, Andhra Pradesh, and Telangana.",
      'South India has a deep, cherished heritage of natural scent appreciation - from traditional Marikolundu and Sandalwood to precious Arabian Oudh, Amber, and floral absolutes. We honour this rich history by formulating alcohol-free perfume oils using pure distillation techniques and small-batch artisan blending.',
    ],
  },
  reasons: [
    {
      title: 'Concentrated Alcohol-Free Attar & Oil Lines',
      description:
        'Our verified attar, oud and roll-on perfume oil lines are alcohol-free concentrates suited to daily wear, gifting and commercial blending. Check per-SKU catalogue details or ask our Chennai desk.',
    },
    {
      title: 'Both Retail & Wholesale Under One Roof',
      description:
        'Whether you need a single 6ml roll-on for personal daily wear or hundreds of wholesale bottles for a perfume store in Bengaluru, Hyderabad, Kochi, or Madurai, we provide direct pricing without intermediary margins.',
    },
    {
      title: 'Fast, Secure South India Delivery',
      description:
        'Strategically positioned in central Chennai with daily dispatches through premier logistics partners, supporting prompt transit across South Indian districts and metropolitan centres.',
    },
    {
      title: 'Extensive 370+ Fragrance Collection',
      description:
        'From classic Arabian Oudh and Black Musk to traditional Indian florals, fresh aquatic notes, and luxury bakhoor resins - explore one of South India\'s most comprehensive attar selections.',
    },
    {
      title: 'Wholesale MOQ & Export Support',
      description:
        'Loose attar and fragrance oil orders start at 100 g. Arees and Dahab are separate brands with their own bulk minimums, starting from 6 pieces depending on the line. Export orders are handled for buyers in India and markets including Singapore, Malaysia, the UAE, Sri Lanka and the Maldives.',
    },
    {
      title: 'Private Label for Events & Functions',
      description:
        'We support private-label and own-brand orders for retailers, fragrance brands, events and functions. Share your artwork, target quantity and event date so the team can confirm feasibility and lead time.',
    },
  ],
  store: {
    heading: 'Visit Our Chennai Boutique',
    addressLabel: 'Boutique Address',
    landmark: 'Landmark: Opposite Kalaiyam School, Mannadi, George Town',
    directionsLabel: 'Get Directions on Google Maps',
    hoursHeading: 'Visiting Hours',
    hours: SHOP.hours,
    contactHeading: 'Phone & WhatsApp',
    wholesaleHours: `Wholesale desk: ${WHOLESALE_CONTACT.hours} (${WHOLESALE_CONTACT.name}: ${WHOLESALE_CONTACT.phoneDisplay})`,
  },
  coverage: {
    heading: 'South India Delivery & Service Coverage',
    intro:
      'We deliver carefully packaged retail orders and bulk wholesale consignments to major South Indian regions:',
    regions: [
      {
        title: 'Tamil Nadu',
        description: 'Chennai, Coimbatore, Madurai, Tiruchirappalli, Salem, Tirunelveli, Vellore, and all districts.',
      },
      {
        title: 'Kerala',
        description: 'Kochi, Thiruvananthapuram, Kozhikode, Thrissur, Malappuram, Kannur, and statewide express delivery.',
      },
      {
        title: 'Karnataka',
        description: 'Bengaluru, Mysuru, Mangaluru, Hubballi, Belagavi, and regional commercial centres.',
      },
      {
        title: 'Andhra Pradesh & Telangana',
        description: 'Hyderabad, Visakhapatnam, Vijayawada, Guntur, Warangal, Tirupati, and Rayalaseema districts.',
      },
    ],
  },
  cta: {
    heading: 'Explore Our South India Collections Online',
    intro: 'Order directly for home delivery or coordinate bulk supply with our Chennai desk.',
  },
  faqs: [
    {
      question: 'Where can I buy attar in Chennai?',
      answer:
        `Visit the ${SHOP.name} boutique in Chennai, Tamil Nadu 600001, or order online for delivery across India. The shop is open Monday to Saturday, 10:00 AM to 9:00 PM and closed on Sunday. Call or WhatsApp us on ${SHOP.phoneDisplay} for directions, retail or wholesale enquiries.`,
    },
    {
      question: 'Do you sell attar wholesale in Chennai?',
      answer:
        'Yes. Loose attar and fragrance oil orders start at 100 g, and branded Arees and Dahab packs have separate minimums starting from 6 pieces depending on the line. Wholesale and export enquiries are handled by Hikma Exports from the same Chennai address.',
    },
    {
      question: 'Do you deliver attars across South India?',
      answer:
        'Yes. Retail orders and bulk consignments are dispatched from Chennai to Tamil Nadu, Kerala, Karnataka, Andhra Pradesh and Telangana. Share your pin code and quantity for delivery timelines.',
    },
    {
      question: 'Are the attars alcohol-free?',
      answer:
        'Yes. The attars, oud oils and roll-on perfume oils sold at Arees Perfumes are concentrated alcohol-free fragrance oils. Ask the team if you need help choosing a scent family for daily wear, gifting or religious occasions.',
    },
    {
      question: 'Do you export perfume from Chennai?',
      answer:
        'Export orders are quotation-based through Hikma Exports, a GST-registered exporter with IEC. Buyers in Singapore, Malaysia, the UAE, Sri Lanka and the Maldives can share their requirement for pricing, lead time and documents.',
    },
  ],
}

// --------------------------------------------------------------------------
// CONTACT �?" Contact page / checkout page headings + side info block
// --------------------------------------------------------------------------
export const CONTACT = {
  eyebrow: 'Contact Us',
  title: "We'd Love to Hear From You",
  subtitle:
    'Have a question about our products, orders or collections? Our team is here to help.',
  info: {
    title: 'Visit or Reach Us',
    phoneLabel: 'Phone',
    emailLabel: 'Email',
    addressLabel: 'Address',
    // Values come from BUSINESS (single source of truth) — never duplicated here.
  },
  checkout: {
    eyebrow: 'Checkout',
    title: 'Complete Your Order',
  },
}

// --------------------------------------------------------------------------
// FOOTER — footer copy (logo image lives in assets.js)
// --------------------------------------------------------------------------
export const FOOTER = {
  description:
    'The Art of Significance Attars — small-batch oils crafted from oud, rose, and resin, made to be worn close and remembered long after.',
  columns: [
    {
      heading: 'Shop',
      // Brand links are appended dynamically by Footer.jsx from the live
      // brand list (see Navbar comment above) — nothing hard-coded here.
      links: [
        { label: 'All Attars', to: '/shop' },
        { label: 'Categories', to: '/categories' },
        { label: 'Retail Attars', to: '/retail' },
        { label: 'Product Catalogue', to: '/catalog' },
      ],
    },
    {
      heading: 'Wholesale & Stores',
      links: [
        { label: 'Wholesale Attars', to: '/wholesale' },
        { label: 'Hikma Exports', to: '/hikma-exports' },
        { label: 'Attars South India', to: '/attar-perfume-shop-south-india' },
      ],
    },
    {
      heading: 'Company',
      links: [
        { label: 'About Us', to: '/about' },
        { label: 'Guides', to: '/guides' },
        { label: 'Contact', to: '/contact' },
        { label: 'Track Order', to: '/track-order' },
      ],
    },
    {
      // Deep-link support for the pages ranking at position 5-13 on their
      // target queries (GSC 90d data): guides and the two newest canonical
      // category URLs get no other sitewide entry points.
      heading: 'Guides & Buying Help',
      links: [
        { label: 'Roll-On Attars Guide', to: '/guides/roll-on-attar-guide' },
        { label: 'Bakhoor Guide', to: '/guides/bakhoor-guide' },
        { label: 'Where to Buy Attar in Chennai', to: '/guides/buy-attar-chennai' },
        { label: 'Roll-On Attars', to: '/categories/roll-on-attars' },
        { label: 'Fragrance Oils', to: '/categories/fragrance-oils' },
      ],
    },
    {
      heading: 'Legal',
      links: [
        { label: 'Privacy & Data Protection', to: '/privacy-policy' },
        { label: 'Terms of Service', to: '/terms' },
        { label: 'Shipping & Returns', to: '/shipping-returns' },
      ],
    },
  ],
  copyright: `© ${new Date().getFullYear()} Hikma Exports (Arees and Dahab brands). All rights reserved.`,
}

// --------------------------------------------------------------------------
// INTERIOR PAGES — static page headings
// --------------------------------------------------------------------------
export const SHOP_PAGE = {
  eyebrow: 'Our Collection',
  title: 'Find Your Signature Scent',
  subtitle: 'Explore attars and fragrances from Arees and Dahab, crafted for every mood and occasion.',
}

export const CATEGORIES_PAGE = {
  eyebrow: 'Browse',
  title: 'All Categories',
  subtitle: 'Find your signature scent by fragrance family.',
}

export const TRACK_ORDER_PAGE = {
  eyebrow: 'Track Your Order',
  title: 'Track Your Order',
  subtitle: 'Enter your order details to check the latest status.',
}
