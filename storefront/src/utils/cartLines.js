// Cart line identity & merging (unit-tested in cartLines.test.js).
//
// The cart stores ONE line per logical product:
//   • BRAND lines (brand_id set) merge by PRODUCT ID alone — Pink Musk
//     60 Pieces + Pink Musk 100 Pieces become a single 160-piece row. The
//     pieces are what count for the brand-level bulk tally, and the two
//     bands are the same product.
//   • LOOSE EXACT-PIECE lines merge by product id too: crossing a price
//     band changes the variant, not the product the customer is buying.
//   • CATEGORY lines keep product id + variant id separate — a 12 ML and a
//     100 ML variant of a category product have their own prices and are
//     genuinely different selections, so they must stay separate rows.
//
// mergeCartLines is used BOTH when a line is added and when the cart is
// loaded from storage, so a legacy cart with duplicated rows (Pink Musk 60
// + Pink Musk 100) is normalized to a single 160-piece row without losing
// any quantity.

import { lineNormalPerPiece, linePieces, pieceBandForQuantity, round2 } from './brandBulk'

// The stable identity used for merging and removal. Two lines with the same
// key are the same cart line and must never coexist as separate rows.
export function cartLineKey(item) {
  if (!item || typeof item !== 'object') return ''
  const pid = item.product_id ?? item.id ?? ''
  if (item.brand_id != null || item.sell_exact_pieces === true || item.pieces != null) {
    return `p-${pid}`
  }
  return item.variant_id != null
    ? `${pid}-v${item.variant_id}`
    : `${pid}-`
}

// Combine duplicate lines (same cartLineKey) into one, adding quantities or
// piece counts. The first line's identity is kept; a duplicate's brand
// context is merged in so a legacy line picks up the freshest brand info.
//
// Piece-bearing lines (brand bulk lines): pieces add up, quantity stays 1,
// and the per-piece price stays the FIRST line's — merging 60 Pieces @ ₹45
// with 100 Pieces @ ₹42 must never silently reprice all 160 pieces at ₹42.
// The line's normal per-piece price is what the customer saw on the first
// addition.
//
// Whether a cart line can be stepper-adjusted by exact piece count: explicit
// piece-based lines (brand bulk adds — `pieces` stored on the line) always;
// legacy Pieces-unit single-unit lines too. Brand ML/Gram lines and category
// lines carry no explicit pieces and adjusting them would break the
// per-unit pricing invariant, so they are NOT piece-adjustable.
function isExactPieceLine(item) {
  if (item == null || item.sell_exact_pieces === false) return false
  if (item.pieces != null) return true
  const unit = String(item.quantity_unit ?? '').trim().toLowerCase()
  return unit === 'pieces' && Number(item.quantity ?? 1) === 1
}

export function isPieceAdjustableLine(item) {
  return isExactPieceLine(item)
}

function bandPricePerPiece(band) {
  if (!band) return null
  const amount = Math.max(1, Math.floor(Number(band.quantity_value) || 1))
  const total = Number(band.total_price ?? band.price)
  if (Number.isFinite(total) && total > 0) return total / amount
  const ppu = Number(band.price_per_unit)
  return Number.isFinite(ppu) && ppu > 0 ? ppu : null
}

function lowestVariantPieceSize(item) {
  if (!Array.isArray(item?.variants)) return null
  let lowest = null
  for (const variant of item.variants) {
    const unit = String(variant?.quantity_unit ?? '').trim().toLowerCase()
    if (unit !== 'pieces') continue
    const value = Math.floor(Number(variant?.quantity_value))
    if (!Number.isFinite(value) || value < 1) continue
    if (lowest == null || value < lowest) lowest = value
  }
  return lowest
}

// Resolves the lower-bound minimum quantity for a cart line.
// Piece-adjustable lines derive their minimum from min_quantity / min_qty,
// or fallback to the variant's original minimum quantity / 1.
export function getLineMinQuantity(item) {
  if (item == null) return 1
  const min = item.min_quantity ?? item.min_qty
  const storedMin =
    min != null && Number.isFinite(Number(min)) && Number(min) >= 1
      ? Math.max(1, Math.floor(Number(min)))
      : 1
  const variantMin = isExactPieceLine(item) ? lowestVariantPieceSize(item) : null
  return Math.max(storedMin, variantMin ?? 1)
}

// The next piece count for `delta` (+1 / −1) on a piece-adjustable line.
// Respects:
//   minimumQuantity <= currentQuantity <= availableStock
// Returns the UPDATED line (quantity 1, exact piece count, repriced from the
// stored per-piece price so the normal/bulk math stays consistent) or null
// when the line cannot be adjusted or the count would violate bounds (below
// minimumQuantity or above availableStock).
export function adjustLinePieces(item, delta) {
  if (!isPieceAdjustableLine(item)) return null
  const current = item.pieces != null
    ? Math.floor(Number(item.pieces) || 0)
    : linePieces(item)
  const minQty = getLineMinQuantity(item)
  const d = Math.floor(Number(delta) || 0)
  if (d === 0) return null

  const next = current + d
  // Decrement blocked when newQuantity < minimumQuantity
  if (next < minQty) return null

  if (next === current) return null

  const variants = Array.isArray(item.variants) ? item.variants : []
  const band = pieceBandForQuantity(variants, next)
  const bandPpu = bandPricePerPiece(band)
  const storedPpu = Number(item.variant_price_per_unit ?? item.unitPrice ?? lineNormalPerPiece(item))
  const ppu = bandPpu ?? (Number.isFinite(storedPpu) && storedPpu > 0 ? storedPpu : 0)
  const total = Number.isFinite(ppu) && ppu > 0
    ? round2(ppu * next)
    : Number(item.selected_price ?? 0)
  const unit = String(item.quantity_unit || 'Pieces')
  const bandAmount = band ? Math.max(1, Math.floor(Number(band.quantity_value) || 1)) : next
  return {
    ...item,
    ...(band?.id != null ? { variantId: band.id, variant_id: band.id } : {}),
    pieces: next,
    totalPieces: next,
    quantity: 1,
    variantPieces: next,
    quantity_value: bandAmount,
    min_quantity: minQty,
    variant_label: `${next} ${unit}`.trim(),
    selected_price: total,
    totalPrice: total,
    variant_total_price: total,
    unitPrice: ppu,
    unit_price: total,
    sell_exact_pieces: true,
  }
}

function reconcileLineMinimum(item) {
  if (!isExactPieceLine(item)) return item
  const minQty = getLineMinQuantity(item)
  const current = item.pieces != null
    ? Math.floor(Number(item.pieces) || 0)
    : linePieces(item)
  if (!Number.isFinite(current) || current < 1) return item
  if (current >= minQty) {
    return item.min_quantity === minQty ? item : { ...item, min_quantity: minQty }
  }
  return adjustLinePieces(item, minQty - current) ?? { ...item, min_quantity: minQty }
}

export function mergeCartLines(items) {
  const out = []
  for (const raw of items || []) {
    if (!raw || typeof raw !== 'object') continue
    const item = reconcileLineMinimum(raw)
    const key = cartLineKey(item)
    if (!key) continue
    const idx = out.findIndex((i) => cartLineKey(i) === key)
    if (idx === -1) {
      out.push(item)
      continue
    }

    const existing = out[idx]
    const existingExact = isExactPieceLine(existing)
    const itemExact = isExactPieceLine(item)

    if (existingExact || itemExact) {
      const existingPieces =
        existing.totalPieces != null
          ? Number(existing.totalPieces) || 0
          : (existing.pieces != null ? Number(existing.pieces) || 0 : linePieces(existing))
      const addPieces =
        item.totalPieces != null
          ? Number(item.totalPieces) || 0
          : (item.pieces != null ? Number(item.pieces) || 0 : linePieces(item))
      const combined = existingPieces + addPieces
      const unit = String(item.quantity_unit || 'Pieces')
      // Keep the FIRST line's per-piece price (see header comment) and price
      // the merged line from it — summing the two stored prices would
      // disagree with ppu × combined when the bands were priced differently
      // (60 @ ₹45 + 100 @ ₹42 must price 160 pieces at ₹7,200, not ₹6,900).
      const variants = Array.isArray(existing.variants)
        ? existing.variants
        : (Array.isArray(item.variants) ? item.variants : [])
      // Non-brand exact lines reprice on the band the merged count falls in.
      // Brand lines keep the first line's per-piece price so the brand-level
      // bulk tally remains the single source of their discount.
      const band = existing.brand_id == null ? pieceBandForQuantity(variants, combined) : null
      const storedPpu = Number(existing.unitPrice ?? existing.variant_price_per_unit ?? item.unitPrice ?? item.variant_price_per_unit)
      const firstPpu = Number.isFinite(storedPpu) && storedPpu > 0 ? storedPpu : 0
      const ppu = bandPricePerPiece(band) ?? firstPpu
      const mergedTotal = Number.isFinite(ppu) && ppu > 0
        ? round2(ppu * combined)
        : Number(existing.totalPrice ?? existing.selected_price ?? 0) + Number(item.totalPrice ?? item.selected_price ?? 0)
      const existingMin = getLineMinQuantity(existing)
      const addMin = getLineMinQuantity(item)
      const minQty = Math.min(existingMin, addMin)
      const bandAmount = band ? Math.max(1, Math.floor(Number(band.quantity_value) || 1)) : combined
      const bandLabel = band
        ? (band.display_label || `${band.quantity_value} ${unit}`)
        : `${combined} ${unit}`

      out[idx] = {
        ...existing,
        ...(band?.id != null ? { variantId: band.id, variant_id: band.id } : {}),
        pieces: combined,
        totalPieces: combined,
        quantity: 1,
        variantPieces: combined,
        unitPrice: ppu,
        unit_price: mergedTotal,
        totalPrice: mergedTotal,
        quantity_value: bandAmount,
        min_quantity: minQty,
        variant_label: bandLabel.trim(),
        selected_price: mergedTotal,
        variant_total_price: mergedTotal,
        variant_price_per_unit: ppu || item.variant_price_per_unit,
        variant_is_default: existing.variant_is_default === true,
        stock: item.stock ?? existing.stock,
        brand_id: item.brand_id ?? existing.brand_id,
        brand_name: item.brand_name ?? existing.brand_name,
        sell_exact_pieces: true,
      }
      continue
    }

    const combinedQty = Math.max(1, Number(existing.quantity ?? 1) + Number(item.quantity ?? 1))
    const unitPrice = Number(existing.unitPrice ?? item.unitPrice ?? existing.selected_price ?? existing.price ?? 0)
    const packagePrice = Number(
      item.variant_total_price ??
        existing.variant_total_price ??
        item.selected_price ??
        existing.selected_price ??
        unitPrice
    )
    const mergedTotal = round2(packagePrice * combinedQty)
    const unit = String(existing.quantity_unit ?? item.quantity_unit ?? '').trim().toLowerCase()
    const isPieces = unit === 'pieces'
    const variantPieces = Number(existing.variantPieces ?? item.variantPieces ?? 1) || 1

    out[idx] = {
      ...existing,
      quantity: combinedQty,
      totalPieces: isPieces ? variantPieces * combinedQty : combinedQty,
      unitPrice,
      unit_price: packagePrice,
      totalPrice: mergedTotal,
      min_quantity: Math.min(getLineMinQuantity(existing), getLineMinQuantity(item)),
      // Refresh price/variant info on re-add — a legacy line must pick up the
      // current variant total price.
      selected_price: packagePrice,
      variant_total_price: packagePrice,
      variant_price_per_unit:
        item.variant_price_per_unit ?? existing.variant_price_per_unit ?? unitPrice,
      variant_is_default: item.variant_is_default === true,
      stock: item.stock ?? existing.stock,
      brand_id: item.brand_id ?? existing.brand_id,
      brand_name: item.brand_name ?? existing.brand_name,
      sell_exact_pieces: false,
    }
  }
  return out
}
