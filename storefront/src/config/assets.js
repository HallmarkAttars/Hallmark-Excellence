/**
 * ==========================================================================
 * ASSET CONFIGURATION
 * --------------------------------------------------------------------------
 * Central place for every STATIC image / icon used by the storefront.
 * Products, categories, brands and their images stay in Supabase — this file
 * only holds the site's fixed visual assets (logo, hero, banners, about).
 *
 * For local files: reference them as "/your-file.jpg" (they live in /public).
 * For remote files: just paste the full URL as a string.
 *
 * Change a value here and every component consuming it updates immediately.
 * ==========================================================================
 */

export const IMAGES = {
  // Brand logos
  logo: '/HE color Logo.png', // Invoices (jsPDF) — PNG required
  logoNav: '/HE color Logo.png', // Navbar — use HE color Logo
  logoLight: '/HE white Logo.png', // Footer (dark background)

  // Hero — full-bleed background image (dark overlay is applied in CSS).
  // WebP is the primary (optimized) variant; mobile variant is sized for phone screens.
  heroBackground: '/Hero.webp',
  heroBackgroundWebp: '/Hero.webp',
  heroBackgroundMobile: '/Hero-mobile.webp',

  // Homepage collection banners — used as FALLBACKS; the live card/cover
  // images come from the Admin/database per brand (brands.card_image_url /
  // cover_image_url) and take precedence when set.
  collections: {
    arees: 'https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?w=1200&q=70',
    dahab: 'https://images.unsplash.com/photo-1615634260167-c8cdede054de?w=1200&q=70',
    'misk-al-arab': 'https://images.unsplash.com/photo-1594035910387-fea47794261f?w=1200&q=70',
    'oud-al-haramain': 'https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?w=1200&q=70',
    'amber-oud': 'https://images.unsplash.com/photo-1615634260167-c8cdede054de?w=1200&q=70',
  },

  // About page story image — real Arees & Dahab product craft still life (4:3)
  aboutImage: '/about/about-arees-craft.webp',
  aboutImageMobile: '/about/about-arees-craft-800.webp',

  // Hikma Exports portfolio image — real Arees & Dahab company products
  hikmaExportsImage: '/hikma-exports/hikma-exports-portfolio.webp',
  hikmaExportsImageMobile: '/hikma-exports/hikma-exports-portfolio-800.webp',
}
