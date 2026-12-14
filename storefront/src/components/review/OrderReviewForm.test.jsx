// @vitest-environment jsdom

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, fireEvent, cleanup } from '@testing-library/react'
import OrderReviewForm, { orderReviewPostedKey } from './OrderReviewForm'
import { api } from '../../services/api'

vi.mock('../../services/api', () => ({
  api: {
    get: vi.fn(),
    post: vi.fn(),
    patch: vi.fn(),
    del: vi.fn(),
  },
}))

const order = {
  orderId: 'ORD-592546',
  status: 'Delivered',
  customer_name: 'Mubarak',
  phone: '+919876543210',
  items: [],
  total: 1200,
}

beforeEach(() => {
  window.localStorage.clear()
  vi.clearAllMocks()
  api.post.mockReset()
})

afterEach(() => cleanup())

const open = (props = {}) => render(<OrderReviewForm order={order} {...props} />)

describe('OrderReviewForm', () => {
  it('renders the rating group, comment field, topic chips and submit button', () => {
    open()
    expect(screen.getByRole('radiogroup', { name: 'Star rating' })).toBeTruthy()
    expect(screen.getByLabelText(/Your comments/)).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Submit Review' })).toBeTruthy()
    expect(screen.getByRole('button', { name: '+ Fragrance quality' })).toBeTruthy()
    expect(screen.queryByLabelText(/Mobile number/)).toBeNull()
  })

  it('asks for the order phone when order phone, verifiedPhone, and reviewToken are missing', () => {
    open({ order: { ...order, phone: undefined } })
    expect(screen.getByLabelText(/Mobile number/)).toBeTruthy()
  })

  it('hides the phone input when verifiedPhone or reviewToken is provided', () => {
    open({ order: { ...order, phone: undefined }, verifiedPhone: '9876543210' })
    expect(screen.queryByLabelText(/Mobile number/)).toBeNull()
    cleanup()
    open({ order: { ...order, phone: undefined }, reviewToken: 'signed-token-12345678' })
    expect(screen.queryByLabelText(/Mobile number/)).toBeNull()
  })

  it('blocks submit without a rating', async () => {
    open()
    fireEvent.click(screen.getByRole('button', { name: 'Submit Review' }))
    expect(await screen.findByRole('alert')).toBeTruthy()
    expect(api.post).not.toHaveBeenCalled()
  })

  it('submits a star-only review and shows Step 2 Hikma Exports Google Profile hand-off', async () => {
    api.post.mockResolvedValue({ ok: true, status: 'pending' })
    open()
    fireEvent.click(screen.getByRole('radio', { name: '4 stars — Good' }))
    fireEvent.click(screen.getByRole('button', { name: 'Submit Review' }))

    await screen.findByText(/Thank you for rating this order/)
    expect(api.post).toHaveBeenCalledWith('/reviews', {
      orderId: 'ORD-592546',
      rating: 4,
      consentShow: false,
      phone: '+919876543210',
    })
    expect(window.localStorage.getItem(orderReviewPostedKey('ORD-592546'))).toBe('1')
    expect(screen.getByRole('link', { name: /Share on Hikma Exports Google Profile/i })).toBeTruthy()
  })

  it('submits with reviewToken and offers Copy Review & Open Hikma Exports on Google', async () => {
    api.post.mockResolvedValue({ ok: true, status: 'pending' })
    Object.assign(navigator, {
      clipboard: { writeText: vi.fn().mockResolvedValue(undefined) },
    })

    open({
      order: { ...order, phone: undefined },
      reviewToken: 'signed-token-12345678',
    })
    fireEvent.click(screen.getByRole('radio', { name: '5 stars — Excellent' }))
    fireEvent.click(screen.getByRole('button', { name: '+ Fragrance quality' }))
    fireEvent.change(screen.getByLabelText(/Your comments/), {
      target: { value: 'Beautiful attar, quick delivery.' },
    })
    fireEvent.click(screen.getByRole('checkbox'))
    fireEvent.click(screen.getByRole('button', { name: 'Submit Review' }))

    await screen.findByText(/Thank you for rating this order/)
    expect(api.post).toHaveBeenCalledWith('/reviews', {
      orderId: 'ORD-592546',
      rating: 5,
      consentShow: true,
      reviewToken: 'signed-token-12345678',
      reviewText: 'Beautiful attar, quick delivery.',
    })
    const googleLink = screen.getByRole('link', { name: /Copy Review & Open Hikma Exports on Google/i })
    expect(googleLink).toBeTruthy()
    fireEvent.click(googleLink)
    expect(navigator.clipboard.writeText).toHaveBeenCalledWith('Beautiful attar, quick delivery.')
  })

  it('does not resend after 409 (already reviewed) and hides the form', async () => {
    api.post.mockRejectedValue(Object.assign(new Error('This order already has a review. Thank you!'), { status: 409 }))
    open()
    fireEvent.click(screen.getByRole('radio', { name: '5 stars — Excellent' }))
    fireEvent.click(screen.getByRole('button', { name: 'Submit Review' }))

    await screen.findByText(/Thank you for rating this order/)
    expect(window.localStorage.getItem(orderReviewPostedKey('ORD-592546'))).toBe('1')
  })

  it('surfaces the server message for a failed verification (403)', async () => {
    api.post.mockRejectedValue(Object.assign(new Error('We could not verify this order with the details provided.'), { status: 403 }))
    open()
    fireEvent.click(screen.getByRole('radio', { name: '5 stars — Excellent' }))
    fireEvent.click(screen.getByRole('button', { name: 'Submit Review' }))

    expect(await screen.findByRole('alert')).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Submit Review' })).toBeTruthy()
  })

  it('stays hidden when order.has_review is true or posted flag exists in storage', async () => {
    const { container, rerender } = render(<OrderReviewForm order={{ ...order, has_review: true }} />)
    await screen.findByText(/Thank you for rating this order/)
    expect(container.querySelector('form')).toBeNull()

    rerender(<OrderReviewForm order={order} />)
    window.localStorage.setItem(orderReviewPostedKey('ORD-592546'), '1')
    cleanup()
    const { container: c2 } = render(<OrderReviewForm order={order} />)
    await screen.findByText(/Thank you for rating this order/)
    expect(c2.querySelector('form')).toBeNull()
  })

  it('renders nothing without an order id', () => {
    const { container } = render(<OrderReviewForm order={{ status: 'Delivered' }} />)
    expect(container.firstChild).toBeNull()
  })
})
