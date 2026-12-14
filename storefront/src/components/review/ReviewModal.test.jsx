// @vitest-environment jsdom

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, fireEvent, cleanup } from '@testing-library/react'
import ReviewModal, { reviewModalDismissedKey } from './ReviewModal'
import { api } from '../../services/api'

vi.mock('../../services/api', () => ({
  api: {
    get: vi.fn(),
    post: vi.fn(),
    patch: vi.fn(),
    del: vi.fn(),
  },
}))

const ORDER = {
  orderId: 'ORD-592546',
  status: 'Delivered',
  phone: '+919876543210',
}

beforeEach(() => {
  window.localStorage.clear()
  vi.clearAllMocks()
})

afterEach(() => cleanup())

describe('ReviewModal', () => {
  it('opens native dialog with stage pill and renders OrderReviewForm inside', () => {
    const onDismiss = vi.fn()
    render(
      <ReviewModal
        open
        order={ORDER}
        stage="confirmed"
        verifiedPhone="9876543210"
        onDismiss={onDismiss}
      />
    )
    const dialog = document.querySelector('dialog.review-modal')
    expect(dialog?.hasAttribute('open')).toBe(true)
    expect(screen.getByText(/Order #ORD-592546 · Order Confirmed/i)).toBeTruthy()
    expect(screen.getByRole('heading', { name: /How was your experience with Hikma Exports/i })).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Submit Review' })).toBeTruthy()
  })

  it('persists stage-scoped dismissal when closed without submitting', () => {
    const onDismiss = vi.fn()
    render(
      <ReviewModal
        open
        order={ORDER}
        stage="confirmed"
        onDismiss={onDismiss}
      />
    )
    fireEvent.click(screen.getByRole('button', { name: 'Close review popup' }))
    expect(onDismiss).toHaveBeenCalled()
    expect(window.localStorage.getItem(reviewModalDismissedKey('ORD-592546', 'confirmed'))).toBe('1')
    expect(window.localStorage.getItem(reviewModalDismissedKey('ORD-592546', 'delivered'))).toBeNull()
  })

  it('submits review, skips setting dismissed key, and closes on Done', async () => {
    api.post.mockResolvedValue({ ok: true, status: 'pending' })
    const onDismiss = vi.fn()
    const onSubmitted = vi.fn()
    render(
      <ReviewModal
        open
        order={ORDER}
        stage="delivered"
        onDismiss={onDismiss}
        onSubmitted={onSubmitted}
      />
    )

    fireEvent.click(screen.getByRole('radio', { name: '5 stars — Excellent' }))
    fireEvent.click(screen.getByRole('button', { name: 'Submit Review' }))

    await screen.findByText(/Thank you for rating this order/)
    expect(onSubmitted).toHaveBeenCalledWith({ rating: 5, reviewText: '' })

    fireEvent.click(screen.getByRole('button', { name: 'Done' }))
    expect(onDismiss).toHaveBeenCalled()
    expect(window.localStorage.getItem(reviewModalDismissedKey('ORD-592546', 'delivered'))).toBeNull()
  })
})
