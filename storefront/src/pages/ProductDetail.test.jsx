// @vitest-environment jsdom
import { describe, it, expect, vi, afterEach } from 'vitest'
import { render, screen, cleanup, fireEvent, waitFor } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import ProductDetail from './ProductDetail'
import { CartProvider } from '../context/CartContext'
import { ToastProvider } from '../context/ToastContext'
import { getProductById, getBrands } from '../services/mockApi'

const mockSampleProduct = {
  id: 10,
  name: 'Royal Musk',
  brand_name: 'Arees',
  category_name: 'Attar',
  price: 0,
  image: 'royal_musk.jpg',
  is_in_stock: true,
  rating: 4.8,
  review_count: 55,
  variants: [
    { id: 101, display_label: '6 Pieces', quantity_value: 6, quantity_unit: 'Pieces', price: 240, price_per_unit: 40, is_default: true, active: true },
    { id: 102, display_label: '12 Pieces', quantity_value: 12, quantity_unit: 'Pieces', price: 450, price_per_unit: 37.5, is_default: false, active: true },
    { id: 103, display_label: '24 Pieces', quantity_value: 24, quantity_unit: 'Pieces', price: 800, price_per_unit: 33.33, is_default: false, active: true },
    { id: 104, display_label: '36 Pieces', quantity_value: 36, quantity_unit: 'Pieces', price: 1200, price_per_unit: 33.33, is_default: false, active: true },
    { id: 105, display_label: '60 Pieces', quantity_value: 60, quantity_unit: 'Pieces', price: 1800, price_per_unit: 30, is_default: false, active: true },
    { id: 106, display_label: '72 Pieces', quantity_value: 72, quantity_unit: 'Pieces', price: 2160, price_per_unit: 30, is_default: false, active: true },
    { id: 107, display_label: '96 Pieces', quantity_value: 96, quantity_unit: 'Pieces', price: 2880, price_per_unit: 30, is_default: false, active: true },
    { id: 108, display_label: '120 Pieces', quantity_value: 120, quantity_unit: 'Pieces', price: 3600, price_per_unit: 30, is_default: false, active: true },
    { id: 109, display_label: '180 Pieces', quantity_value: 180, quantity_unit: 'Pieces', price: 5400, price_per_unit: 30, is_default: false, active: true },
    { id: 110, display_label: '216 Pieces', quantity_value: 216, quantity_unit: 'Pieces', price: 6480, price_per_unit: 30, is_default: false, active: true },
  ],
}

vi.mock('../services/mockApi', () => ({
  getProductById: vi.fn(() => Promise.resolve(mockSampleProduct)),
  getRelatedProducts: vi.fn(() => Promise.resolve([])),
  getBrands: vi.fn(() => Promise.resolve([])),
}))

function renderProductDetail(props = {}) {
  return render(
    <MemoryRouter initialEntries={['/product/10']}>
      <ToastProvider>
        <CartProvider>
          <Routes>
            <Route path="/product/:id" element={<ProductDetail {...props} />} />
          </Routes>
        </CartProvider>
      </ToastProvider>
    </MemoryRouter>
  )
}

describe('ProductDetail Component Pricing & Variant Logic', () => {
  afterEach(() => {
    cleanup()
  })

  it('TEST 1 & 3: Automatically selects default active variant and displays its price on load', async () => {
    renderProductDetail()

    // Wait for product to load
    await waitFor(() => {
      expect(screen.getByRole('heading', { level: 1, name: 'Royal Musk' })).toBeTruthy()
    })

    // 6 Pieces should be automatically selected
    const btn6 = screen.getByRole('button', { name: /^6 Pieces/i })
    expect(btn6.classList.contains('is-active')).toBe(true)

    // Price should display ₹240, NOT ₹0
    expect(screen.getAllByText(/240/).length).toBeGreaterThan(0)
    expect(screen.queryByText(/₹0/)).toBeNull()
  })

  it('TEST 2: Changing variant immediately updates the price to that variant price', async () => {
    renderProductDetail()

    await waitFor(() => {
      expect(screen.getByRole('heading', { level: 1, name: 'Royal Musk' })).toBeTruthy()
    })

    expect(screen.getAllByText(/240/).length).toBeGreaterThan(0)

    // Click 24 Pieces
    const btn24 = screen.getByRole('button', { name: /24 Pieces/i })
    fireEvent.click(btn24)

    // Price should now show ₹800
    await waitFor(() => {
      expect(screen.getAllByText(/800/).length).toBeGreaterThan(0)
      expect(btn24.classList.contains('is-active')).toBe(true)
    })
  })

  it('selects 216 Pieces and initializes quantity to 1 with totalPieces = 216', async () => {
    renderProductDetail()

    await waitFor(() => {
      expect(screen.getByRole('heading', { level: 1, name: 'Royal Musk' })).toBeTruthy()
    })

    const btn216 = screen.getByRole('button', { name: /216 Pieces/i })
    fireEvent.click(btn216)

    expect(btn216.classList.contains('is-active')).toBe(true)
    expect(screen.getByText('216 Pieces × 1')).toBeTruthy()
    expect(screen.getByText('Total Pieces: 216')).toBeTruthy()
    expect(screen.getByText(/6,480/)).toBeTruthy()
    expect(screen.queryByText(/Something went wrong/i)).toBeNull()
  })

  it('clicking + increments quantity to 2 and totalPieces to 432 (216 × 2)', async () => {
    renderProductDetail()

    await waitFor(() => {
      expect(screen.getByRole('heading', { level: 1, name: 'Royal Musk' })).toBeTruthy()
    })

    const btn216 = screen.getByRole('button', { name: /216 Pieces/i })
    fireEvent.click(btn216)

    const plusBtn = screen.getByRole('button', { name: /Increase quantity/i })
    fireEvent.click(plusBtn)

    // Quantity is now 2 packages
    expect(screen.getByText('2')).toBeTruthy()
    expect(screen.getByText('216 Pieces × 2')).toBeTruthy()
    expect(screen.getByText('Total Pieces: 432')).toBeTruthy()
    // 30 per piece * 432 pieces = 12,960
    expect(screen.getByText(/12,960/)).toBeTruthy()
    expect(btn216.classList.contains('is-active')).toBe(true)
    expect(screen.queryByText(/Something went wrong/i)).toBeNull()
  })

  it('clicking + twice increments quantity 1 → 2 → 3 and totalPieces 216 → 432 → 648', async () => {
    renderProductDetail()

    await waitFor(() => {
      expect(screen.getByRole('heading', { level: 1, name: 'Royal Musk' })).toBeTruthy()
    })

    const btn216 = screen.getByRole('button', { name: /216 Pieces/i })
    fireEvent.click(btn216)

    const plusBtn = screen.getByRole('button', { name: /Increase quantity/i })
    fireEvent.click(plusBtn)
    fireEvent.click(plusBtn)

    expect(screen.getByText('3')).toBeTruthy()
    expect(screen.getByText('216 Pieces × 3')).toBeTruthy()
    expect(screen.getByText('Total Pieces: 648')).toBeTruthy()
    // 30 per piece * 648 pieces = 19,440
    expect(screen.getByText(/19,440/)).toBeTruthy()
    expect(screen.queryByText(/Something went wrong/i)).toBeNull()
  })

  it('clicking - decrements quantity 3 → 2 → 1 and never drops below 1', async () => {
    renderProductDetail()

    await waitFor(() => {
      expect(screen.getByRole('heading', { level: 1, name: 'Royal Musk' })).toBeTruthy()
    })

    const btn216 = screen.getByRole('button', { name: /216 Pieces/i })
    fireEvent.click(btn216)

    const plusBtn = screen.getByRole('button', { name: /Increase quantity/i })
    fireEvent.click(plusBtn)
    fireEvent.click(plusBtn)
    expect(screen.getByText('3')).toBeTruthy()

    const minusBtn = screen.getByRole('button', { name: /Decrease quantity/i })
    fireEvent.click(minusBtn)
    expect(screen.getByText('2')).toBeTruthy()
    expect(screen.getByText('216 Pieces × 2')).toBeTruthy()
    expect(screen.getByText('Total Pieces: 432')).toBeTruthy()

    fireEvent.click(minusBtn)
    expect(screen.getByText('1')).toBeTruthy()
    expect(screen.getByText('216 Pieces × 1')).toBeTruthy()
    expect(screen.getByText('Total Pieces: 216')).toBeTruthy()

    // At 1, minus button is disabled and clicking it does not decrease below 1
    expect(minusBtn.disabled).toBe(true)
    fireEvent.click(minusBtn)
    expect(screen.getByText('1')).toBeTruthy()
    expect(screen.getByText('Total Pieces: 216')).toBeTruthy()
  })

  it('when changing variant, quantity remains independent (e.g. 216 Pieces with qty 2 to 60 Pieces yields 60 Pieces × 2 = 120 Total Pieces)', async () => {
    renderProductDetail()

    await waitFor(() => {
      expect(screen.getByRole('heading', { level: 1, name: 'Royal Musk' })).toBeTruthy()
    })

    // Select 216 Pieces
    const btn216 = screen.getByRole('button', { name: /216 Pieces/i })
    fireEvent.click(btn216)

    // Increase quantity to 2
    const plusBtn = screen.getByRole('button', { name: /Increase quantity/i })
    fireEvent.click(plusBtn)
    expect(screen.getByText('216 Pieces × 2')).toBeTruthy()
    expect(screen.getByText('Total Pieces: 432')).toBeTruthy()

    // Switch variant to 60 Pieces
    const btn60 = screen.getByRole('button', { name: /60 Pieces/i })
    fireEvent.click(btn60)

    // Quantity must remain 2!
    expect(screen.getByText('2')).toBeTruthy()
    expect(screen.getByText('60 Pieces × 2')).toBeTruthy()
    expect(screen.getByText('Total Pieces: 120')).toBeTruthy()
    // 30 per piece * 120 pieces = 3,600
    expect(screen.getByText(/3,600/)).toBeTruthy()
  })

  it('Add to Cart provides cart data { variantId, variantPieces, quantity, totalPieces, unitPrice, totalPrice }', async () => {
    const onAddToCart = vi.fn()
    renderProductDetail({ onAddToCart })

    await waitFor(() => {
      expect(screen.getByRole('heading', { level: 1, name: 'Royal Musk' })).toBeTruthy()
    })

    // Select 60 Pieces (variantId: 105, price_per_unit: 30)
    const btn60 = screen.getByRole('button', { name: /60 Pieces/i })
    fireEvent.click(btn60)

    // Quantity to 2
    const plusBtn = screen.getByRole('button', { name: /Increase quantity/i })
    fireEvent.click(plusBtn)

    // Click Add to Cart
    const addBtn = screen.getByRole('button', { name: /Add to Cart/i })
    fireEvent.click(addBtn)

    expect(onAddToCart).toHaveBeenCalledTimes(1)
    expect(onAddToCart).toHaveBeenCalledWith({
      productId: 10,
      variantId: 105,
      variantPieces: 60,
      quantity: 2,
      totalPieces: 120,
      unitPrice: 30,
      totalPrice: 3600,
      sell_exact_pieces: false,
    })
  })

  it('allows exact loose piece counts and auto-switches to the 72-piece band at 75', async () => {
    getProductById.mockResolvedValueOnce({ ...mockSampleProduct, sell_exact_pieces: true })
    const onAddToCart = vi.fn()
    renderProductDetail({ onAddToCart })

    await waitFor(() => {
      expect(screen.getByRole('heading', { level: 1, name: 'Royal Musk' })).toBeTruthy()
    })

    fireEvent.click(screen.getByRole('button', { name: /60 Pieces/i }))
    expect(screen.getByLabelText('Exact pieces').value).toBe('60')

    const input = screen.getByLabelText('Exact pieces')
    fireEvent.change(input, { target: { value: '75' } })
    fireEvent.blur(input)

    await waitFor(() => {
      expect(screen.getByText('Total Pieces: 75')).toBeTruthy()
      expect(screen.getAllByText(/2,250/).length).toBeGreaterThan(0)
      expect(screen.getByRole('button', { name: /72 Pieces/i }).classList.contains('is-active')).toBe(true)
    })

    fireEvent.click(screen.getByRole('button', { name: /Add to Cart/i }))
    expect(onAddToCart).toHaveBeenCalledWith({
      productId: 10,
      variantId: 106,
      variantPieces: 75,
      quantity: 1,
      totalPieces: 75,
      unitPrice: 30,
      totalPrice: 2250,
      sell_exact_pieces: true,
    })
  })

  it('never enables exact pieces for Fragrance Oil even with a legacy true flag', async () => {
    getProductById.mockResolvedValueOnce({
      ...mockSampleProduct,
      category_name: 'Fragrance Oil',
      category_slug: '10',
      sell_exact_pieces: true,
    })
    renderProductDetail()

    await waitFor(() => {
      expect(screen.getByRole('heading', { level: 1, name: 'Royal Musk' })).toBeTruthy()
    })

    fireEvent.click(screen.getByRole('button', { name: /60 Pieces/i }))
    expect(screen.queryByLabelText('Exact pieces')).toBeNull()
    expect(screen.getByText('Total Pieces: 60')).toBeTruthy()
  })

  it('keeps Gram products pack-based and shows pack math plus total weight', async () => {
    getProductById.mockResolvedValueOnce({
      ...mockSampleProduct,
      id: 11,
      name: 'Royal Oud',
      price: 0,
      variants: [
        {
          id: 201,
          display_label: '100 Gram',
          quantity_value: 100,
          quantity_unit: 'Gram',
          price: 850,
          price_per_unit: 8.5,
          is_default: true,
          active: true,
        },
      ],
    })
    renderProductDetail()

    await waitFor(() => {
      expect(screen.getByRole('heading', { level: 1, name: 'Royal Oud' })).toBeTruthy()
    })

    expect(screen.queryByLabelText('Exact pieces')).toBeNull()
    fireEvent.click(screen.getByRole('button', { name: /Increase quantity/i }))

    await waitFor(() => {
      expect(screen.getByText('100 Gram × 2')).toBeTruthy()
      expect(
        screen.getByText((_, element) =>
          element?.classList?.contains('pd-total-pieces') &&
          /Total 200 gram/i.test(element.textContent)
        )
      ).toBeTruthy()
      expect(screen.getAllByText(/1,700/).length).toBeGreaterThan(0)
    })
  })

  it('no page reload or error occurs when interacting with quantity and variants', async () => {
    renderProductDetail()

    await waitFor(() => {
      expect(screen.getByRole('heading', { level: 1, name: 'Royal Musk' })).toBeTruthy()
    })

    // Rapidly click various variants and plus/minus
    fireEvent.click(screen.getByRole('button', { name: /216 Pieces/i }))
    const plus = screen.getByRole('button', { name: /Increase quantity/i })
    fireEvent.click(plus)
    fireEvent.click(plus)
    const minus = screen.getByRole('button', { name: /Decrease quantity/i })
    fireEvent.click(minus)

    fireEvent.click(screen.getByRole('button', { name: /12 Pieces/i }))
    fireEvent.click(plus)

    expect(screen.queryByText(/Something went wrong/i)).toBeNull()
    expect(screen.queryByRole('alert')).toBeNull()
  })

  it('shows factual dispatch, delivery and payment info with the policy link', async () => {
    const { container } = renderProductDetail()

    await waitFor(() => {
      expect(screen.getByRole('heading', { level: 1, name: 'Royal Musk' })).toBeTruthy()
    })

    const block = container.querySelector('.pd-fulfilment')
    expect(block).toBeTruthy()
    const text = block.textContent || ''

    // Wording stays consistent with /shipping-returns and checkout payment
    expect(/dispatch/i.test(text)).toBe(true)
    expect(/across india/i.test(text)).toBe(true)
    expect(/advance payment via upi/i.test(text)).toBe(true)
    expect(/cash on delivery|\bcod\b/i.test(text)).toBe(false)
    expect(/working day/i.test(text)).toBe(false)

    const policy = container.querySelector('a[href="/shipping-returns"]')
    expect(policy).toBeTruthy()
  })

  it('hides the Brand spec and uses the approved authenticity copy for category products', async () => {
    getProductById.mockResolvedValueOnce({
      ...mockSampleProduct,
      id: 12,
      name: 'Generic Attar',
      brand_id: null,
      brand_name: null,
    })

    const { container } = renderProductDetail()

    await waitFor(() => {
      expect(screen.getByRole('heading', { level: 1, name: 'Generic Attar' })).toBeTruthy()
    })

    const specs = container.querySelector('.pd-specs-grid')
    expect(specs).toBeTruthy()
    const labels = Array.from(specs.querySelectorAll('.pd-spec-label')).map((el) => el.textContent)
    expect(labels).not.toContain('Brand')
    expect(specs.textContent).toContain('Alcohol-Free Perfume Oil / Attar')
    expect(specs.textContent).toContain('Chennai - 600001, Tamil Nadu')
    expect(specs.textContent).not.toMatch(/Mannadi|George Town/i)

    const fulfilment = container.querySelector('.pd-fulfilment')
    expect(fulfilment.textContent).toContain('From our Chennai store')
    expect(fulfilment.textContent).not.toContain('Mannadi')
  })

  it('keeps the Brand spec link for branded products', async () => {
    const { container } = renderProductDetail()

    await waitFor(() => {
      expect(screen.getByRole('heading', { level: 1, name: 'Royal Musk' })).toBeTruthy()
    })

    const specs = container.querySelector('.pd-specs-grid')
    const labels = Array.from(specs.querySelectorAll('.pd-spec-label')).map((el) => el.textContent)
    expect(labels).toContain('Brand')
    expect(container.querySelector('.pd-specs-grid a[href="/brand/arees"]')).toBeTruthy()
  })

  it('shows non-oil formulation labels for bakhoor and packaging products', async () => {
    getProductById.mockResolvedValueOnce({
      ...mockSampleProduct,
      id: 13,
      name: 'Noora Bakhoor',
      category_name: 'Bakhoor',
      category_slug: 'bakhoor',
    })

    const { container, unmount } = renderProductDetail()
    await waitFor(() => {
      expect(screen.getByRole('heading', { level: 1, name: 'Noora Bakhoor' })).toBeTruthy()
    })
    expect(container.querySelector('.pd-specs-grid').textContent).toContain('Scented Bakhoor / Incense')
    unmount()

    getProductById.mockResolvedValueOnce({
      ...mockSampleProduct,
      id: 14,
      name: '30ml Cyril Spray Bottle',
      category_name: 'Spray Bottles',
      category_slug: 'spray-bottles',
    })
    const pkg = renderProductDetail()
    await waitFor(() => {
      expect(screen.getByRole('heading', { level: 1, name: '30ml Cyril Spray Bottle' })).toBeTruthy()
    })
    expect(pkg.container.querySelector('.pd-specs-grid').textContent).toContain('Perfumery Packaging')
  })

  it('shows the selected quantity against its bulk milestone (24 → 120 → 36 → 180 → 60 → 72 → 216 → 96)', async () => {
    const areesBrand = {
      id: 'brand-arees',
      name: 'Arees 8ml',
      slug: 'arees',
      bulk_enabled: true,
      standard_price: 60,
      bulk_tiers: [
        { minQuantity: 12, price: 50 },
        { minQuantity: 120, price: 46 },
        { minQuantity: 180, price: 45 },
        { minQuantity: 216, price: 43 },
      ],
    }
    const brandedProduct = {
      ...mockSampleProduct,
      id: 11,
      name: 'Sports Polo',
      brand_id: 'brand-arees',
      brand_name: 'Arees 8ml',
      sell_exact_pieces: true,
      variants: [6, 12, 24, 36, 60, 72, 96, 120, 180, 216].map((n, i) => ({
        id: 201 + i,
        display_label: `${n} Pieces`,
        quantity_value: n,
        quantity_unit: 'Pieces',
        price: n * 50,
        total_price: n * 50,
        price_per_unit: 50,
        is_default: n === 6,
        active: true,
      })),
    }

    getProductById.mockResolvedValueOnce(brandedProduct)
    getBrands.mockResolvedValueOnce([areesBrand])

    const { container } = renderProductDetail()

    await waitFor(() => {
      expect(container.querySelector('.pd-bulk-card')).toBeTruthy()
    })

    const countText = () => container.querySelector('.pd-bulk-count')?.textContent || ''
    const targetText = () => container.querySelector('.pd-bulk-min')?.textContent || ''
    const progressWidth = () => container.querySelector('.pd-bulk-fill')?.style.width || ''
    const perPieceText = () => container.querySelector('.pd-price-per-piece')?.textContent || ''

    const choose = async (qty) => {
      fireEvent.click(screen.getByRole('button', { name: new RegExp(`^${qty} Pieces`) }))
      await waitFor(() => {
        expect(screen.getByRole('button', { name: new RegExp(`^${qty} Pieces`) }).classList.contains('is-active')).toBe(true)
      })
    }

    await choose(24)
    expect(countText()).toMatch(/24\s*\/\s*120\s*pieces/)
    expect(targetText()).toMatch(/Next:\s*120\s*pieces/)
    expect(progressWidth()).toBe('20%')
    expect(perPieceText()).toMatch(/50/)

    await choose(120)
    expect(countText()).toMatch(/120\s*\/\s*120\s*pieces/)
    expect(targetText()).toMatch(/Next:\s*180\s*pieces/)
    expect(progressWidth()).toBe('100%')
    expect(perPieceText()).toMatch(/46/)

    await choose(36)
    expect(countText()).toMatch(/36\s*\/\s*120\s*pieces/)
    expect(progressWidth()).toBe('30%')

    await choose(180)
    expect(countText()).toMatch(/180\s*\/\s*180\s*pieces/)
    expect(targetText()).toMatch(/Next:\s*216\s*pieces/)
    expect(progressWidth()).toBe('100%')

    await choose(60)
    expect(countText()).toMatch(/60\s*\/\s*120\s*pieces/)
    expect(progressWidth()).toBe('50%')

    await choose(72)
    expect(countText()).toMatch(/72\s*\/\s*120\s*pieces/)
    expect(progressWidth()).toBe('60%')

    await choose(216)
    expect(countText()).toMatch(/216\s*\/\s*216\s*pieces/)
    expect(targetText()).toMatch(/Best bulk rate unlocked/)
    expect(progressWidth()).toBe('100%')

    await choose(96)
    expect(countText()).toMatch(/96\s*\/\s*120\s*pieces/)
    expect(targetText()).toMatch(/Next:\s*120\s*pieces/)
    expect(progressWidth()).toBe('80%')

    await choose(12)
    expect(countText()).toMatch(/12\s*\/\s*12\s*pieces/)
    expect(targetText()).toMatch(/Next:\s*120\s*pieces/)
    expect(progressWidth()).toBe('100%')

    await choose(6)
    expect(countText()).toMatch(/6\s*\/\s*12\s*pieces/)
    expect(targetText()).toMatch(/From\s*12\s*pieces/)
    expect(progressWidth()).toBe('50%')
  })
})
