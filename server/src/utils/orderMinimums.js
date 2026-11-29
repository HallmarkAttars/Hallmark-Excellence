function lowestPieceSize(productVariants) {
  let lowest = null

  for (const variant of productVariants || []) {
    const unit = String(variant?.quantity_unit ?? '').trim().toLowerCase()
    if (unit !== 'pieces') continue

    const value = Math.floor(Number(variant?.quantity_value))
    if (!Number.isFinite(value) || value < 1) continue
    if (lowest == null || value < lowest) lowest = value
  }

  return lowest
}

function assertMinimumPieceQuantity({ productName, explicitPieces, quantity, productVariants }) {
  if (explicitPieces == null) return

  const minimum = lowestPieceSize(productVariants)
  if (minimum == null) return

  if (explicitPieces < minimum) {
    throw new Error(
      `${productName} has a minimum order of ${minimum} pieces. Please update your cart.`
    )
  }

  const unitCount = Math.max(1, Math.floor(Number(quantity) || 1))
  if (explicitPieces % unitCount !== 0) {
    throw new Error(`Invalid piece quantity for ${productName}.`)
  }
}

module.exports = {
  lowestPieceSize,
  assertMinimumPieceQuantity,
}
