import { useEffect, useRef, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { getProductById, getRelatedProducts } from '../services/mockApi'
import { cloudinarySrc, cloudinarySrcSet } from '../utils/productImage'
import { useCart } from '../context/CartContext'
import { useToast } from '../context/ToastContext'
import {
  getApplicableBulkTier,
  getBulkMilestone,
  getBulkTiers,
  getNextBulkTier,
  lineNormalPerPiece,
  pieceBandForQuantity,
  pieceWord,
  productPageBrandPieces,
  round2,
} from '../utils/brandBulk'
import { getStockStatus, isProductInStock } from '../utils/stock'
import { getDefaultVariant } from '../utils/productPricing'
import { trackEvent, CURRENCY } from '../utils/analytics'
import posthog from '../posthog'
import ProductGrid from '../components/product/ProductGrid'
import SkeletonProductDetail from '../components/skeleton/SkeletonProductDetail'
import SkeletonProductGrid from '../components/skeleton/SkeletonProductGrid'
import SEO from '../components/seo/SEO'
import { buildProductSeo, cleanProductName, productPath } from '../utils/seo'
import { normalizeCategorySlug } from '../utils/categorySlug'
import { brandPublicSlug } from '../utils/brandSlug'
import { buildWholesaleQuotePath } from '../utils/wholesaleQuote'
import { getFamilyLabel, getProductFamilies } from '../data/fragranceFamilies'
import { isFragranceOilProduct } from '../utils/exactPieces'
import './ProductDetail.css'

// Extract piece quantity from a variant (either quantity_value or numeric match from display_label)
export function getVariantAmount(v) {
  if (!v) return 1
  if (typeof v === 'number') return v
  if (v.quantity_value != null && Number.isFinite(Number(v.quantity_value)) && Number(v.quantity_value) > 0) {
    return Math.floor(Number(v.quantity_value))
  }
  const match = String(v.display_label || '').match(/(\d+)/)
  if (match) {
    const parsed = parseInt(match[1], 10)
    if (Number.isFinite(parsed) && parsed > 0) return parsed
  }
  return 1
}

export function isPieceVariant(v) {
  if (!v) return false
  const u = String(v.quantity_unit ?? '').trim().toLowerCase()
  const l = String(v.display_label ?? '').toLowerCase()
  return u === 'pieces' || l.includes('piece')
}

// Display unit for the per-unit price (e.g. "₹10 / piece").
function unitDisplay(unit) {
  return String(unit || '').toLowerCase()
}

// Frontend-only wishlist persistence (localStorage) — no backend, no cart
// changes. Mirrors how the cart itself persists locally.
const WISHLIST_KEY = 'ad_wishlist_v1'
function readWishlist() {
  try {
    const raw = localStorage.getItem(WISHLIST_KEY)
    const list = raw ? JSON.parse(raw) : []
    return Array.isArray(list) ? list.map(String) : []
  } catch {
    return []
  }
}

function StarIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" stroke="none" aria-hidden="true">
      <path d="M12 2.8 15 8.4l6.2.9-4.5 4.4 1 6.2L12 17.1 6.3 19.9l1-6.2L2.8 9.3 9 8.4l3-5.6Z" />
    </svg>
  )
}

function HeartIcon({ filled }) {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill={filled ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 20.5 4.7 13.4a4.9 4.9 0 0 1 0-6.9 4.6 4.6 0 0 1 6.7 0l.6.6.6-.6a4.6 4.6 0 0 1 6.7 0 4.9 4.9 0 0 1 0 6.9L12 20.5Z" />
    </svg>
  )
}

function BagIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 8h14l-1.2 11a2 2 0 0 1-2 1.8H8.2a2 2 0 0 1-2-1.8L5 8Z" />
      <path d="M8.5 10V6.5a3.5 3.5 0 0 1 7 0V10" />
    </svg>
  )
}

export default function ProductDetail({ onAddToCart }) {
  const { id } = useParams()
  const [searchParams] = useSearchParams()
  const variantParam = searchParams.get('variant')
  const { addItem, brandPieces, bulkRules } = useCart()
  const { notifyAddSuccess, notifyAddError } = useToast()
  const [product, setProduct] = useState(null)
  const [related, setRelated] = useState(null)
  const [loading, setLoading] = useState(true)
  const [added, setAdded] = useState(false)
  // `quantity` is the number of selected packs/rolls (Gram, ML and sealed
  // Pieces). `pieceQty` is the exact piece count for loose Pieces products.
  // They are separate so a 100 Gram x 2 order can never become "2 grams".
  const [selectedVariant, setSelectedVariant] = useState(null)
  const [selectedVariantId, setSelectedVariantId] = useState(null)
  const [quantity, setQuantity] = useState(1)
  const [pieceQty, setPieceQty] = useState(1)
  const [pieceDraft, setPieceDraft] = useState(null)

  // "Please select a variant" hint when Add to Cart is clicked too early.
  const [variantHint, setVariantHint] = useState(false)
  const [error, setError] = useState(null)
  const [reloadKey, setReloadKey] = useState(0)
  const [adding, setAdding] = useState(false)
  const [selectionInCart, setSelectionInCart] = useState(false)
  // Description "Read more" — purely visual (line clamp), no data change.
  const [descOpen, setDescOpen] = useState(false)
  // Frontend-only wishlist toggle (localStorage).
  const [wishlistIds, setWishlistIds] = useState(readWishlist)
  const addedTimer = useRef(null)
  const addingRef = useRef(false)

  // Clear feedback timers on unmount.
  useEffect(() => () => {
    if (addedTimer.current) clearTimeout(addedTimer.current)
  }, [])

  useEffect(() => {
    setLoading(true)
    setError(null)
    setAdded(false)
    setSelectedVariant(null)
    setSelectedVariantId(null)
    setVariantHint(false)
    setQuantity(1)
    setPieceQty(1)
    setPieceDraft(null)
    setSelectionInCart(false)
    setDescOpen(false)
    addingRef.current = false
    getProductById(id, { refresh: reloadKey > 0 })
      .then((p) => {
        setProduct(p)
        setLoading(false)
        if (p) {
          // GA4 shopping funnel start — fires once per product page load.
          trackEvent('view_item', {
            currency: CURRENCY,
            value: Number(p.price) || 0,
            item_id: p.id,
            item_name: p.name,
            category: p.category_name || undefined,
            brand: p.brand_name || 'Arees Perfumes',
          })
          const variants = Array.isArray(p.variants) ? p.variants : []
          let activeVar = null
          if (variantParam && variants.length > 0) {
            activeVar = variants.find((v) => String(v.id) === String(variantParam))
          }
          if (!activeVar) {
            activeVar = getDefaultVariant(p)
          }

          if (activeVar) {
            const isPiece = isPieceVariant(activeVar)
            const varAmount = getVariantAmount(activeVar)
            setSelectedVariant(isPiece ? varAmount : 1)
            setSelectedVariantId(activeVar.id)
            setQuantity(1)
            setPieceQty(
              isPiece && p.sell_exact_pieces === true && !isFragranceOilProduct(p)
                ? varAmount
                : 1
            )
            setPieceDraft(null)
          }
          getRelatedProducts(p).then(setRelated).catch(() => setRelated([]))
        }
      })
      .catch((err) => {
        setError(err.message || 'Failed to load product.')
        setLoading(false)
      })
  }, [id, reloadKey, variantParam])

  if (error) {
    return (
      <>
        <SEO
          title="Unable to Load Product | Arees Perfumes"
          description="This product could not be loaded. Please try again or browse our attars and fragrance oils."
          canonical={null}
          robots="noindex,follow"
        />
        <div className="error-state" role="alert">
          <p>{error}</p>
          <button
            type="button"
            className="btn btn-outline"
            onClick={() => setReloadKey((k) => k + 1)}
          >
            Try Again
          </button>
        </div>
      </>
    )
  }
  if (loading) return <SkeletonProductDetail />
  if (!product) {
    return (
      <>
        <SEO
          title="Product Not Found | Arees Perfumes"
          description="The product you requested could not be found. Browse our attars, oud, and fragrance oils."
          canonical={null}
          robots="noindex,follow"
        />
        <div className="empty-state">
          Product not found. <Link to="/shop">Back to Shop</Link>
        </div>
      </>
    )
  }

  const variants = Array.isArray(product.variants) ? product.variants : []
  const hasVariants = variants.length > 0
  const inWishlist = wishlistIds.includes(String(product.id))

  const defaultVariant =
    getDefaultVariant(product) ||
    (variants.length ? variants.find((v) => v.is_default) || variants[0] : null)

  const chosenVariant = hasVariants
    ? (variants.find((v) => String(v.id) === String(selectedVariantId)) ||
       variants.find((v) => getVariantAmount(v) === selectedVariant) ||
       defaultVariant ||
       variants[0] ||
       null)
    : null

  const pieceBands = variants
    .filter((v) => isPieceVariant(v))
    .sort((a, b) => getVariantAmount(a) - getVariantAmount(b))
  const lowestPieceSize = pieceBands.length ? getVariantAmount(pieceBands[0]) : 1
  const resolvedPieceQty = Math.max(
    lowestPieceSize,
    Math.floor(Number(pieceQty) || lowestPieceSize)
  )

  // Exact pieces only when the admin explicitly enables the loose packet
  // mode for this product. Sealed rolls and Gram/ML stay pack-based.
  const exactPiecesMode =
    hasVariants &&
    product.sell_exact_pieces === true &&
    !isFragranceOilProduct(product) &&
    Boolean(chosenVariant && isPieceVariant(chosenVariant))

  const activeVariant = exactPiecesMode
    ? (pieceBandForQuantity(variants, resolvedPieceQty) || chosenVariant)
    : chosenVariant

  const isBrandProduct = product.brand_id != null
  const isPiecesUnit = hasVariants && Boolean(activeVariant && isPieceVariant(activeVariant))

  const variantSelected = hasVariants ? Boolean(activeVariant || selectedVariant) : true
  const totalPrice = hasVariants
    ? Number(activeVariant?.total_price ?? activeVariant?.price ?? 0)
    : Number(product.price)
  const perUnit = hasVariants
    ? Number(
        activeVariant?.price_per_unit ??
          (isPieceVariant(activeVariant) && getVariantAmount(activeVariant) > 0
            ? Number(activeVariant.total_price ?? activeVariant.price ?? 0) / getVariantAmount(activeVariant)
            : activeVariant?.price) ??
          0
      )
    : null
  const selectedUnit = hasVariants ? activeVariant?.quantity_unit : null

  const variantLabel = (v) => {
    if (!v) return ''
    if (v.display_label) return v.display_label
    const val = v.quantity_value ?? getVariantAmount(v)
    const unit = v.quantity_unit || 'Pieces'
    return `${val} ${unit}`.trim()
  }

  // Stock resolution: product-level boolean availability (single source of truth)
  const isInStock = isProductInStock(product)
  const stockInfo = getStockStatus(isInStock)
  const isOutOfStock = !isInStock

  // --- Brand-level bulk pricing (brand products only) ----------------------
  const brandRule =
    product.brand_id != null ? bulkRules[String(product.brand_id)] || null : null
  const isBrandBulkProduct = Boolean(brandRule)
  const cartBrandPieces =
    product.brand_id != null ? brandPieces[String(product.brand_id)] || 0 : 0

  const handleVariantSelect = (v) => {
    if (!v) return
    const found = variants.find((item) => item && String(item.id) === String(v.id))
    if (!found) return

    const isPiece = isPieceVariant(found)
    const varAmount = getVariantAmount(found)
    const exactForThisProduct =
      product.sell_exact_pieces === true && !isFragranceOilProduct(product)

    setSelectedVariant(isPiece ? varAmount : 1)
    setSelectedVariantId(found.id)
    // Loose Pieces starts at the selected band; pack modes keep the number
    // of packs the customer already chose.
    if (isPiece && exactForThisProduct) {
      setPieceQty(varAmount)
      setPieceDraft(null)
    } else {
      setPieceQty(1)
      setPieceDraft(null)
    }
    setVariantHint(false)
    setSelectionInCart(false)
  }

  const resolvePieceQty = (raw) => {
    const parsed = Math.floor(Number(raw))
    if (!Number.isFinite(parsed) || parsed < 1) return lowestPieceSize
    return Math.max(lowestPieceSize, parsed)
  }

  const applyPieceQty = (raw) => {
    const next = resolvePieceQty(raw)
    setPieceQty(next)
    setPieceDraft(null)
    const band = pieceBandForQuantity(variants, next)
    if (band) {
      setSelectedVariantId(band.id)
      setSelectedVariant(getVariantAmount(band))
    }
    setSelectionInCart(false)
  }

  const commitPieceDraft = () => {
    if (!exactPiecesMode) {
      setPieceDraft(null)
      return
    }
    applyPieceQty(pieceDraft ?? resolvedPieceQty)
  }

  const variantPieces = hasVariants && activeVariant ? getVariantAmount(activeVariant) : 1
  const totalPieces = exactPiecesMode
    ? resolvedPieceQty
    : (isPiecesUnit ? variantPieces * quantity : quantity)
  const totalAmount = hasVariants ? variantPieces * quantity : quantity

  // Pieces the CURRENT selection would add to the brand tally.
  const selectionPieces = !variantSelected ? 0 : totalPieces

  const totalBrandPieces = isBrandBulkProduct
    ? productPageBrandPieces(cartBrandPieces, selectionPieces, selectionInCart)
    : 0

  const brandTiers = isBrandBulkProduct ? getBulkTiers(brandRule) : null
  const firstBulkTier = brandTiers ? brandTiers[0] : null
  const bulkMinQty = firstBulkTier ? firstBulkTier.minQuantity : 0
  const applicableTier = isBrandBulkProduct
    ? getApplicableBulkTier(brandRule, totalBrandPieces)
    : null
  const brandUnlocked = isBrandBulkProduct && Boolean(applicableTier)
  // The next tier the customer has not reached yet — the next rate to chase.
  // Below the first tier it is the unlock goal; after 12 it is 120, then 180,
  // then 216; once the top tier is reached it is null (best rate unlocked).
  const nextTier = isBrandBulkProduct
    ? getNextBulkTier(brandRule, totalBrandPieces)
    : null
  // The milestone the current total belongs to (exact thresholds stay on that
  // tier, quantities between thresholds round up). Drives the count/progress.
  const bulkMilestone = isBrandBulkProduct
    ? getBulkMilestone(brandRule, totalBrandPieces)
    : null
  const brandRemaining = nextTier
    ? Math.max(0, nextTier.minQuantity - totalBrandPieces)
    : 0
  const bulkPerPiece = applicableTier
    ? applicableTier.price
    : firstBulkTier
      ? firstBulkTier.price
      : 0
  const bulkThresholdShown = bulkMilestone ? bulkMilestone.minQuantity : bulkMinQty

  const pieceStylePrice = isBrandBulkProduct || isPiecesUnit

  const ownPerPiece =
    pieceStylePrice && variantSelected && hasVariants && activeVariant
      ? lineNormalPerPiece({
          variant_id: activeVariant.id,
          quantity_unit: activeVariant.quantity_unit || (isPieceVariant(activeVariant) ? 'Pieces' : ''),
          quantity_value: activeVariant.quantity_value ?? variantPieces,
          variant_price_per_unit: Number(
            activeVariant?.price_per_unit ??
              (isPieceVariant(activeVariant) && variantPieces > 0
                ? Number(activeVariant.total_price ?? activeVariant.price ?? 0) / variantPieces
                : activeVariant.price ?? 0)
          ),
          variant_total_price: Number(activeVariant?.total_price ?? activeVariant?.price ?? 0),
        })
      : Number(product.price)

  const brandStandardPerPiece = isBrandBulkProduct
    ? Number(brandRule?.standard_price ?? 0)
    : 0
  const useBrandStandard =
    isBrandBulkProduct &&
    isPiecesUnit &&
    Number.isFinite(brandStandardPerPiece) &&
    brandStandardPerPiece > 0
  const normalPerPiece = useBrandStandard ? brandStandardPerPiece : ownPerPiece
  const bulkApplied =
    isBrandBulkProduct &&
    brandUnlocked &&
    bulkPerPiece > 0 &&
    bulkPerPiece < normalPerPiece
  const chargedPerPiece = bulkApplied ? bulkPerPiece : normalPerPiece

  // One selected pack/roll (e.g. 72 Pieces, 100 Gram). The line total is
  // always this pack price times the number of packs, except loose Pieces
  // where it is the band's per-piece price times the exact piece count.
  const varPackagePrice = hasVariants && activeVariant
    ? Number(activeVariant.total_price ?? activeVariant.price ?? 0)
    : Number(product.price || 0)
  const packPerPiece = variantPieces > 0 ? varPackagePrice / variantPieces : 0
  const pricePerPiece = bulkApplied
    ? bulkPerPiece
    : (useBrandStandard ? brandStandardPerPiece : packPerPiece)
  const lineTotal = bulkApplied || useBrandStandard
    ? round2(pricePerPiece * totalPieces)
    : exactPiecesMode
      ? round2(packPerPiece * resolvedPieceQty)
      : round2(varPackagePrice * quantity)

  const lineUnitPrice = exactPiecesMode
    ? (resolvedPieceQty > 0 ? round2(lineTotal / resolvedPieceQty) : packPerPiece)
    : (isPiecesUnit
        ? packPerPiece
        : Number(activeVariant?.price_per_unit ?? perUnit ?? varPackagePrice))

  // Top price row: per-piece price (bulk-aware) once a variant is chosen.
  const topPerPiece = pieceStylePrice ? chargedPerPiece : perUnit
  const topPriceSuffix = pieceStylePrice
    ? (isPiecesUnit ? ' / piece' : ' / unit')
    : hasVariants
      ? ` / ${unitDisplay(selectedUnit)}`
      : ''

  const canDecrease = !isOutOfStock && (
    exactPiecesMode ? resolvedPieceQty > lowestPieceSize : quantity > 1
  )
  const canIncrease = !isOutOfStock

  // Progress is the selected/brand total against its milestone: 24/120 = 20%,
  // 120/120 = 100%, 36/120 = 30%, 96/120 = 80%.
  const bulkPct = bulkMilestone && bulkMilestone.minQuantity > 0
    ? Math.min(100, Math.max(0, (totalBrandPieces / bulkMilestone.minQuantity) * 100))
    : 0
  const bulkSavingsPerPiece = bulkApplied
    ? Math.max(0, Number(normalPerPiece) - bulkPerPiece)
    : 0

  const markSelectionChanged = () => setSelectionInCart(false)

  const handleDecrease = () => {
    if (isOutOfStock || !canDecrease) return
    markSelectionChanged()
    if (exactPiecesMode) {
      applyPieceQty(resolvedPieceQty - 1)
      return
    }
    setQuantity((q) => {
      const current = Number.isInteger(q) && q > 0 ? q : 1
      return Math.max(1, current - 1)
    })
  }

  const handleIncrease = () => {
    if (isOutOfStock) return
    markSelectionChanged()
    if (exactPiecesMode) {
      applyPieceQty(resolvedPieceQty + 1)
      return
    }
    setQuantity((q) => {
      const current = Number.isInteger(q) && q > 0 ? q : 1
      return current + 1
    })
  }

  // Frontend-only wishlist toggle — no backend, no cart changes.
  const toggleWishlist = () => {
    posthog.capture('wishlist_updated', {
      product_id: product.id,
      action: inWishlist ? 'removed' : 'added',
    })
    setWishlistIds((prev) => {
      const pid = String(product.id)
      const next = prev.includes(pid)
        ? prev.filter((x) => x !== pid)
        : [...prev, pid]
      try {
        localStorage.setItem(WISHLIST_KEY, JSON.stringify(next))
      } catch {
        // Storage unavailable — the in-memory toggle still works for the session.
      }
      return next
    })
  }

  const handleAdd = () => {
    const isValidVariant = hasVariants
      ? Boolean(activeVariant && variants.some((v) => v && String(v.id) === String(activeVariant.id)))
      : true

    if (hasVariants && !isValidVariant) {
      setVariantHint(true)
      return
    }
    setVariantHint(false)
    if (isOutOfStock || adding || addingRef.current) return

    const lineQuantity = exactPiecesMode ? 1 : quantity
    const cartVariantPieces = exactPiecesMode ? totalPieces : variantPieces
    const cartMinQuantity = exactPiecesMode ? lowestPieceSize : 1

    const cartPayload = {
      productId: product.id,
      variantId: activeVariant?.id ?? null,
      variantPieces: cartVariantPieces,
      quantity: lineQuantity,
      totalPieces,
      unitPrice: lineUnitPrice,
      totalPrice: lineTotal,
      sell_exact_pieces: exactPiecesMode,
    }

    // GA4 add_to_cart — fires once per accepted Add to Cart action.
    trackEvent('add_to_cart', {
      currency: CURRENCY,
      value: Number(lineTotal) || 0,
      item_id: product.id,
      item_name: cleanProductName(product.name),
      ...(activeVariant?.id ? { variant: String(variantLabel(activeVariant) ?? activeVariant.id) } : {}),
    })

    if (typeof onAddToCart === 'function') {
      onAddToCart(cartPayload)
    }

    const variantInfo = hasVariants && activeVariant
      ? {
          variant_id: activeVariant.id,
          variantId: activeVariant.id,
          variant_label: variantLabel(activeVariant),
          variantPieces: cartVariantPieces,
          quantity: lineQuantity,
          totalPieces,
          quantity_value: variantPieces,
          quantity_unit: activeVariant.quantity_unit || (isPieceVariant(activeVariant) ? 'Pieces' : ''),
          min_quantity: cartMinQuantity,
          total_price: lineTotal,
          totalPrice: lineTotal,
          variant_total_price: lineTotal,
          price_per_unit: lineUnitPrice,
          unit_price: lineUnitPrice,
          unitPrice: lineUnitPrice,
          is_default: String(activeVariant.id) === String(defaultVariant?.id),
          selectedVariant: cartVariantPieces,
        }
      : null

    setAdding(true)
    addingRef.current = true
    try {
      addItem(
        {
          id: product.id,
          productId: product.id,
          name: cleanProductName(product.name),
          price: Number(product.price),
          image: product.image,
          stock: product.stock != null ? Number(product.stock) : null,
          brand_id: product.brand_id ?? null,
          brand_name: product.brand_name ?? null,
          quantity_unit: activeVariant?.quantity_unit || (isPieceVariant(activeVariant) ? 'Pieces' : ''),
          variantId: activeVariant?.id ?? null,
          variant_id: activeVariant?.id ?? null,
          variantPieces: cartVariantPieces,
          quantity: lineQuantity,
          totalPieces,
          unitPrice: lineUnitPrice,
          unit_price: lineUnitPrice,
          totalPrice: lineTotal,
          total_price: lineTotal,
          selectedVariant: cartVariantPieces,
          pieces: exactPiecesMode ? totalPieces : null,
          sell_exact_pieces: exactPiecesMode,
          variants: product.variants,
        },
        lineQuantity,
        variantInfo,
        exactPiecesMode ? totalPieces : null
      )
      posthog.capture('add_to_cart', {
        product_id: product.id,
        variant_id: activeVariant?.id ?? null,
        quantity: lineQuantity,
        total_pieces: totalPieces,
        value: Number(lineTotal) || 0,
        currency: CURRENCY,
        source: 'product_detail',
      })
      setSelectionInCart(true)
      addingRef.current = false
      setAdding(false)
      setAdded(true)
      notifyAddSuccess(product)
      addedTimer.current = setTimeout(() => setAdded(false), 2000)
    } catch {
      addingRef.current = false
      setAdding(false)
      notifyAddError()
    }
  }

  const displayName = cleanProductName(product.name) || 'Product'
  const brandTitle = cleanProductName(product.brand_name) || 'Arees Perfumes'
  const catTitle = cleanProductName(product.category_name)
  const brandPath = `/brand/${brandPublicSlug(product.brand_slug || 'arees')}`
  const imageAlt = [displayName, brandTitle, catTitle, 'Arees Perfumes'].filter(Boolean).join(' - ')
  // Fragrance family from the product's own copy (data/fragranceFamilies.js).
  const productFamilies = getProductFamilies(product)
  const productFamilyLabels = productFamilies.map(getFamilyLabel)
  const seo = buildProductSeo(product, { variant: activeVariant })
  const wholesaleQuantityText = exactPiecesMode
    ? `${totalPieces} pieces`
    : hasVariants && activeVariant
      ? `${quantity} x ${variantLabel(activeVariant)}`
      : `${quantity} units`
  const wholesaleQuotePath = buildWholesaleQuotePath({
    productName: displayName,
    productUrl: productPath(product),
    variantLabel: activeVariant ? variantLabel(activeVariant) : '',
    quantityText: wholesaleQuantityText,
  })

  return (
    <div className="container product-detail">
      <SEO
        title={seo.title}
        description={seo.description}
        canonical={seo.canonical}
        image={seo.image}
        type={seo.type}
        schema={seo.schema}
      />

      {/* Visible Breadcrumbs */}
      <nav className="pd-breadcrumbs" aria-label="Breadcrumbs">
        <ol>
          <li><Link to="/">Home</Link></li>
          <li><Link to="/shop">Shop</Link></li>
          {product.brand_name && (
            <li><Link to={brandPath}>{brandTitle}</Link></li>
          )}
          {catTitle && (
            <li><Link to={`/categories/${normalizeCategorySlug(product.category_slug || 'attars')}`}>{catTitle}</Link></li>
          )}
          <li>
            <Link to={productPath(product)} className="pd-breadcrumb-current" aria-current="page">
              {displayName}
            </Link>
          </li>
        </ol>
      </nav>

      <div className="product-detail-layout">
        {/* One main product image — the only image access on the page
            (the thumbnail/gallery navigation was removed). */}
        <div className="product-detail-gallery">
          <div className="product-detail-main-image">
            {/* Main (LCP) product image — eager, optimized Cloudinary size */}
            <img
              src={cloudinarySrc(product.image, { width: 900 })}
              srcSet={cloudinarySrcSet(product.image, [450, 600, 900])}
              sizes="(max-width: 767px) 92vw, 50vw"
              alt={imageAlt}
              width={900}
              height={1125}
              decoding="async"
              fetchpriority="high"
            />
          </div>
        </div>

        {/* Information — eyebrow · title · rating · price · description */}
        <div className="product-detail-info">
          {(product.brand_name || product.category_name) && (
            <p className="pd-eyebrow">{cleanProductName(product.brand_name) || catTitle}</p>
          )}
          <h1 className="pd-title">{displayName}</h1>

          {product.rating != null && (
            <div className="pd-rating">
              <span className="pd-rating-star"><StarIcon /></span>
              <span className="pd-rating-value">{product.rating}</span>
              <span className="pd-rating-count">
                ({Number(product.review_count ?? 0).toLocaleString('en-IN')} reviews)
              </span>
            </div>
          )}

          {/* Per-piece price — revealed only after a variant is selected
              (existing behaviour). Green + struck normal while bulk is on. */}
          {variantSelected && (
            <div className="pd-price-row price-reveal">
              {bulkApplied && (
                <s className="pd-price-normal">₹{Number(normalPerPiece).toLocaleString('en-IN')}</s>
              )}
              {topPerPiece != null ? (
                <span className={`pd-price-per-piece ${bulkApplied ? 'is-bulk' : ''}`}>
                  ₹{Number(topPerPiece).toLocaleString('en-IN')}{topPriceSuffix}
                </span>
              ) : (
                <span className="pd-price-per-piece">
                  ₹{Number(totalPrice).toLocaleString('en-IN')}
                </span>
              )}
              {bulkApplied && <span className="pd-bulk-badge">✓ Bulk price</span>}
            </div>
          )}

          {/* Stock status — shows for product */}
          {stockInfo != null && (
            <p className={`product-detail-stock ${stockInfo.badgeClass}`}>
              {stockInfo.badgeText}
            </p>
          )}

          {/* Description with a "Read more" toggle for longer copy */}
          {product.description && (
            <div className="pd-desc-block">
              <p className={`pd-desc ${descOpen ? 'is-open' : ''}`}>{product.description}</p>
              {product.description.length > 120 && (
                <button
                  type="button"
                  className="pd-desc-toggle"
                  onClick={() => setDescOpen((o) => !o)}
                  aria-expanded={descOpen}
                >
                  {descOpen ? 'Read less' : 'Read more'}
                </button>
              )}
            </div>
          )}

          <p className="pd-wholesale-link">
            Buying in bulk?{' '}
            <Link to={wholesaleQuotePath}>Send this selection to our trade desk</Link>.
          </p>

          {/* Bulk-pricing card — brand-level, live, one source of truth.
              Positioned directly under the description so the offer is
              visible before any variant is picked (progress shows the
              cart's brand pieces + the current selection). GREEN
              information while unlocked; neutral when locked. */}
          {isBrandBulkProduct && (
            <div className="pd-bulk-card" aria-live="polite">
              <div className="pd-bulk-head">
                <span className={`pd-bulk-status ${brandUnlocked ? 'is-unlocked' : ''}`}>
                  {brandUnlocked ? '✓ Bulk Price Active' : '✓ Bulk Price'}
                </span>
                <span className="pd-bulk-rate">
                  ₹{Number(bulkPerPiece).toLocaleString('en-IN')} / piece
                  {brandUnlocked && nextTier ? ' now' : ''}
                </span>
              </div>
              {!brandUnlocked ? (
                <p className="pd-bulk-min">
                  From {Number(bulkMinQty).toLocaleString('en-IN')} pieces
                </p>
              ) : nextTier ? (
                <p className="pd-bulk-min">
                  Next: {Number(nextTier.minQuantity).toLocaleString('en-IN')} pieces · ₹
                  {Number(nextTier.price).toLocaleString('en-IN')} / piece
                </p>
              ) : (
                <p className="pd-bulk-min">Best bulk rate unlocked</p>
              )}
              <div className="pd-bulk-progress">
                <div className="pd-bulk-track">
                  <span
                    className={`pd-bulk-fill ${brandUnlocked ? 'is-unlocked' : ''}`}
                    style={{ width: `${bulkPct}%` }}
                  />
                </div>
                <span className="pd-bulk-count">
                  {Number(totalBrandPieces).toLocaleString('en-IN')} /{' '}
                  {Number(bulkThresholdShown).toLocaleString('en-IN')} pieces
                  {brandUnlocked && <span className="pd-bulk-check"> ✓</span>}
                </span>
              </div>
              {brandUnlocked ? (
                <>
                  {bulkSavingsPerPiece > 0 && (
                    <p className="pd-bulk-save">
                      You save ₹{Number(bulkSavingsPerPiece).toLocaleString('en-IN', { maximumFractionDigits: 2 })} / piece
                    </p>
                  )}
                  {nextTier && (
                    <p className="pd-bulk-next">
                      Add {Number(brandRemaining).toLocaleString('en-IN')} more{' '}
                      {pieceWord(brandRemaining)} to unlock the next rate
                    </p>
                  )}
                </>
              ) : (
                <p className="pd-bulk-locked">
                  Add {Number(brandRemaining).toLocaleString('en-IN')} more{' '}
                  {brandTitle} {pieceWord(brandRemaining)} to unlock bulk price
                </p>
              )}
              <p className="pd-bulk-quote">
                Need a different pack or private label?{' '}
                <Link to={wholesaleQuotePath}>Request a quote for this item</Link>.
              </p>
            </div>
          )}

          {/* Variant selection — strong dark active state */}
          {hasVariants && (
            <div className="variant-selector">
              <p className="pd-section-title">Select Variant</p>
              <div className="variant-options">
                {variants.map((v) => {
                  const active = activeVariant
                    ? String(activeVariant.id) === String(v.id)
                    : (selectedVariant != null && getVariantAmount(v) === selectedVariant)
                  return (
                    <button
                      key={v.id}
                      type="button"
                      className={`variant-option ${active ? 'is-active' : ''} ${isOutOfStock ? 'is-out-of-stock' : ''}`}
                      onClick={() => handleVariantSelect(v)}
                      aria-pressed={active}
                    >
                      {variantLabel(v)} {isOutOfStock ? '(Out of Stock)' : ''}
                    </button>
                  )
                })}
              </div>
            </div>
          )}

          {/* Quantity — stepper + selected label + TOTAL. One quantity state,
              one handler pair, one Add to Cart — identical on every breakpoint. */}
          {variantSelected && (
            <div className="pd-quantity">
              <p className="pd-section-title">Quantity</p>
              <div className="pd-quantity-row">
                <div className="qty-selector" aria-label="Quantity">
                  <button
                    type="button"
                    onClick={handleDecrease}
                    disabled={!canDecrease}
                    aria-label="Decrease quantity"
                  >
                    −
                  </button>
                  <span aria-live="polite">
                    {exactPiecesMode ? resolvedPieceQty : quantity}
                  </span>
                  <button
                    type="button"
                    onClick={handleIncrease}
                    disabled={!canIncrease}
                    aria-label="Increase quantity"
                  >
                    +
                  </button>
                </div>
                <div className="pd-qty-total">
                  <p className="pd-selected-label">
                    {exactPiecesMode
                      ? `Loose ${pieceWord(resolvedPieceQty)} selected`
                      : hasVariants && activeVariant
                        ? `${variantLabel(activeVariant)} × ${quantity}`
                        : `${quantity} selected`}
                  </p>
                  {isPiecesUnit && (
                    <p className="pd-total-pieces">
                      Total Pieces: {Number(totalPieces).toLocaleString('en-IN')}
                    </p>
                  )}
                  {hasVariants && activeVariant && !isPiecesUnit && (
                    <p className="pd-total-pieces">
                      {variantLabel(activeVariant)} × {quantity} · Total{' '}
                      {Number(totalAmount).toLocaleString('en-IN')} {unitDisplay(selectedUnit)}
                    </p>
                  )}
                  <p className="pd-total">
                    ₹{Number(lineTotal).toLocaleString('en-IN')}{' '}
                    <span className="pd-total-word">TOTAL</span>
                  </p>
                </div>
              </div>

              {exactPiecesMode && (
                <div className="pd-exact-pieces">
                  <label htmlFor="exact-piece-qty">Exact pieces</label>
                  <input
                    id="exact-piece-qty"
                    type="number"
                    inputMode="numeric"
                    min={lowestPieceSize}
                    step="1"
                    value={pieceDraft ?? resolvedPieceQty}
                    onChange={(e) => {
                      const raw = e.target.value
                      setPieceDraft(raw === '' ? '' : raw.replace(/[^\d]/g, ''))
                    }}
                    onBlur={commitPieceDraft}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault()
                        commitPieceDraft()
                      }
                    }}
                    aria-describedby="exact-piece-hint"
                  />
                  <small id="exact-piece-hint">
                    Minimum {lowestPieceSize}. The correct price band applies automatically.
                  </small>
                </div>
              )}
            </div>
          )}

          {/* Primary action + wishlist */}
          <div className="product-detail-actions">
            <button
              className={`btn btn-primary pd-add-btn ${isOutOfStock ? 'is-out-of-stock' : ''}`}
              onClick={handleAdd}
              disabled={adding || isOutOfStock}
            >
              <BagIcon /> {isOutOfStock ? 'Out of Stock' : adding ? 'Adding…' : added ? 'Added ✓' : 'Add to Cart'}
            </button>
            <button
              type="button"
              className={`pd-wishlist ${inWishlist ? 'is-saved' : ''}`}
              onClick={toggleWishlist}
              aria-pressed={inWishlist}
            >
              <HeartIcon filled={inWishlist} />
              {inWishlist ? 'Saved' : 'Wishlist'}
            </button>
          </div>

          {hasVariants && variantHint && (
            <p className="product-detail-variant-hint" role="alert">Please select a variant</p>
          )}

        </div>
      </div>

      {/* Product Authenticity & Specifications */}
      <section className="pd-details-section" aria-labelledby="pd-specs-heading">
        <h2 id="pd-specs-heading" className="pd-specs-heading">Product Details & Authenticity</h2>
        <div className="pd-specs-grid">
          <div className="pd-spec-item">
            <span className="pd-spec-label">Fragrance Formulation</span>
            <span className="pd-spec-value">
              {/bottle|packaging|sprayer|empty jar|perfume box|\bcaps?\b/i.test(`${product.name || ''} ${product.category_name || ''}`)
                ? 'Perfumery Packaging'
                : /bakhoor|bakur|bukhur|incense/i.test(`${product.name || ''} ${product.category_name || ''}`)
                  ? 'Scented Bakhoor / Incense'
                  : /face wash/i.test(`${product.name || ''} ${product.category_name || ''}`)
                    ? 'Personal Care'
                    : /\bdpg\b/i.test(product.name || '')
                      ? 'Carrier Solvent (DPG)'
                      : 'Alcohol-Free Perfume Oil / Attar'}
            </span>
          </div>
          {product.brand_name && (
            <div className="pd-spec-item">
              <span className="pd-spec-label">Brand</span>
              <span className="pd-spec-value">
                <Link to={brandPath}>{brandTitle}</Link>
              </span>
            </div>
          )}
          {catTitle && (
            <div className="pd-spec-item">
              <span className="pd-spec-label">Category</span>
              <span className="pd-spec-value">
                <Link to={`/categories/${normalizeCategorySlug(product.category_slug || 'attars')}`}>{catTitle}</Link>
              </span>
            </div>
          )}
          {productFamilies.length > 0 && (
            <div className="pd-spec-item">
              <span className="pd-spec-label">Fragrance Family</span>
              <span className="pd-spec-value">{productFamilyLabels.join(', ')}</span>
            </div>
          )}
          <div className="pd-spec-item">
            <span className="pd-spec-label">Ordering Options</span>
            <span className="pd-spec-value">Retail & Bulk / Wholesale Available</span>
          </div>
          <div className="pd-spec-item">
            <span className="pd-spec-label">Boutique Origin</span>
            <span className="pd-spec-value">Chennai - 600001, Tamil Nadu</span>
          </div>
        </div>

        {/* Dispatch & payment facts — wording mirrors /shipping-returns and the
            checkout payment step (advance payment via UPI; no COD claim). */}
        <div className="pd-fulfilment">
          <div className="pd-fulfilment-item">
            <span className="pd-fulfilment-label">Dispatch</span>
            <span>From our Chennai store — timing depends on stock and packing, and we contact you if there is an expected delay.</span>
          </div>
          <div className="pd-fulfilment-item">
            <span className="pd-fulfilment-label">Delivery</span>
            <span>Across India. Shipping charges are shown at checkout or communicated before dispatch.</span>
          </div>
          <div className="pd-fulfilment-item">
            <span className="pd-fulfilment-label">Payment</span>
            <span>
              Advance payment via UPI — payment instructions are shared after you place the order.
            </span>
          </div>
          <Link to="/shipping-returns" className="pd-fulfilment-link">
            Shipping &amp; Returns →
          </Link>
        </div>
      </section>

      {related === null && (
        <div className="product-detail-related">
          <h2>You May Also Like</h2>
          <SkeletonProductGrid />
        </div>
      )}
      {related !== null && related.length > 0 && (
        <div className="product-detail-related">
          <h2>You May Also Like</h2>
          <ProductGrid products={related} />
        </div>
      )}
    </div>
  )
}
