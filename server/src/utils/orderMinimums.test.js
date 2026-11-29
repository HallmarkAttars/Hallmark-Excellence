import { describe, expect, it } from 'vitest'
import {
  assertMinimumPieceQuantity,
  lowestPieceSize,
} from './orderMinimums.js'

const variants = [
  { quantity_value: 12, quantity_unit: 'Pieces' },
  { quantity_value: 6, quantity_unit: 'Pieces' },
  { quantity_value: 100, quantity_unit: 'Gram' },
]

describe('lowestPieceSize', () => {
  it('returns the lowest Pieces variant quantity', () => {
    expect(lowestPieceSize(variants)).toBe(6)
  })

  it('ignores non-piece variants and invalid quantities', () => {
    expect(lowestPieceSize([
      { quantity_value: 100, quantity_unit: 'Gram' },
      { quantity_value: 0, quantity_unit: 'Pieces' },
      { quantity_value: 12, quantity_unit: 'Pieces' },
    ])).toBe(12)
  })

  it('returns null when no valid Pieces variant exists', () => {
    expect(lowestPieceSize([])).toBeNull()
    expect(lowestPieceSize(null)).toBeNull()
  })
})

describe('assertMinimumPieceQuantity', () => {
  it('rejects a piece quantity below the variant minimum', () => {
    expect(() => assertMinimumPieceQuantity({
      productName: 'Pink Musk',
      explicitPieces: 1,
      quantity: 1,
      productVariants: variants,
    })).toThrow('Pink Musk has a minimum order of 6 pieces. Please update your cart.')
  })

  it('accepts the minimum and larger exact quantities', () => {
    expect(() => assertMinimumPieceQuantity({
      productName: 'Pink Musk',
      explicitPieces: 6,
      quantity: 1,
      productVariants: variants,
    })).not.toThrow()

    expect(() => assertMinimumPieceQuantity({
      productName: 'Pink Musk',
      explicitPieces: 7,
      quantity: 1,
      productVariants: variants,
    })).not.toThrow()
  })

  it('leaves non-piece lines unchanged', () => {
    expect(() => assertMinimumPieceQuantity({
      productName: 'Oud',
      explicitPieces: null,
      quantity: 1,
      productVariants: variants,
    })).not.toThrow()
  })

  it('rejects piece counts that do not divide across the ordered units', () => {
    expect(() => assertMinimumPieceQuantity({
      productName: 'Pink Musk',
      explicitPieces: 7,
      quantity: 2,
      productVariants: variants,
    })).toThrow('Invalid piece quantity for Pink Musk.')
  })
})
