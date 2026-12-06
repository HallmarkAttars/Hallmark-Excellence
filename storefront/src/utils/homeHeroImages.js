// Curated homepage hero rotation — 4 brand-authentic, full-bleed luxury
// editorial banners composed directly from Arees & Dahab's real product lines:
//   1. Arees 8ml & Dahab 6ml Roll-On Attars
//   2. Arees Bakhoor (Ameer al Oudh, Bait al Oudh, Noora)
//   3. Arees Luxury 12ml (Club de Delight, Hawas, Oudh)
//   4. Arees 1kg Wholesale & Export Concentrated Oils
//
// Each master is composed with the real company products on the right ~55% and
// clean dark espresso-charcoal negative space on the left ~40%, so all 4 render
// as full-bleed `photo` slides with razor-sharp typography, zero flyer text
// clash, and lightweight desktop (<90 KB) & mobile (<67 KB) WebP payloads.

const HOME_HERO_SLIDES = [
  {
    layout: 'photo',
    src: '/hero/hero-attars-v2.webp',
    mobileWebp: '/hero/hero-attars-v2-mobile.webp',
    alt: 'Arees Shahi Oudh and Oudh Kuwaiti roll-on attars alongside Dahab Royal Marriage roll-on perfume',
    brandName: 'Arees 8ml & Dahab Roll-Ons',
    shortLabel: 'Roll-On Attars',
    kicker: 'SHAHI OUDH · OUDH KUWAITI · ROYAL MARRIAGE',
    href: '/brand/arees',
    fit: 'cover',
    mobileFit: 'cover',
    focus: '50% 50%',
    mobileFocus: '50% 50%',
    brightness: 1,
    duration: 6000,
  },
  {
    layout: 'photo',
    src: '/hero/hero-bakhoor-v2.webp',
    mobileWebp: '/hero/hero-bakhoor-v2-mobile.webp',
    alt: 'Arees Bakhoor collection featuring Ameer al Oudh, Bait al Oudh and Noora incense tins with brass mabkhara',
    brandName: 'Arees Bakhoor',
    shortLabel: 'Bakhoor',
    kicker: 'ARABIC INCENSE · AMEER AL OUDH, NOORA & BAIT AL OUDH',
    href: '/brand/bakhoor',
    fit: 'cover',
    mobileFit: 'cover',
    focus: '50% 50%',
    mobileFocus: '50% 50%',
    brightness: 1,
    duration: 6000,
  },
  {
    layout: 'photo',
    src: '/hero/hero-luxury-oud-v2.webp',
    mobileWebp: '/hero/hero-luxury-oud-v2-mobile.webp',
    alt: 'Arees Luxury 12ml concentrated perfume collection featuring Club de Delight, Hawas and Oudh teardrop bottles',
    brandName: 'Arees Luxury 12ml',
    shortLabel: 'Luxury 12ml',
    kicker: 'CONCENTRATED 12ML · HAWAS, OUDH & CLUB DE DELIGHT',
    href: '/brand/arees-luxury',
    fit: 'cover',
    mobileFit: 'cover',
    focus: '50% 50%',
    mobileFocus: '50% 50%',
    brightness: 1,
    duration: 6000,
  },
  {
    layout: 'photo',
    src: '/hero/hero-wholesale-v2.webp',
    mobileWebp: '/hero/hero-wholesale-v2-mobile.webp',
    alt: 'Arees 1kg wholesale aluminium concentrated perfume oil canisters featuring Aseel, Hawas Ice and Oud Kuwait 1st',
    brandName: 'Arees 1kg Bulk Oils',
    shortLabel: 'Wholesale 1kg',
    kicker: 'BULK FROM 100G TO 1KG · CHENNAI & EXPORT',
    href: '/wholesale',
    fit: 'cover',
    mobileFit: 'cover',
    focus: '50% 50%',
    mobileFocus: '50% 50%',
    brightness: 1,
    duration: 6000,
  },
]

/**
 * Build the homepage hero slides.
 *
 * The order is fixed: Roll-On Attars, Arees Bakhoor, Arees Luxury 12ml, and
 * Arees 1kg Wholesale & Export. Every slide uses local optimized WebP assets
 * built directly from our real company product imagery.
 *
 * @returns {Array<Object>} copies of the curated slide metadata
 */
export function buildHomeHeroImages() {
  return HOME_HERO_SLIDES.map((slide) => ({ ...slide }))
}
