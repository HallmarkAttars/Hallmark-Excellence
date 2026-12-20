// @vitest-environment jsdom
import { describe, it, expect, vi, afterEach } from 'vitest'
import { render, screen, cleanup, fireEvent } from '@testing-library/react'
import WhatsAppOrderModal from './WhatsAppOrderModal'

vi.mock('../../utils/analytics', () => ({
  trackEvent: vi.fn(),
  CURRENCY: 'INR',
}))

afterEach(() => {
  cleanup()
  sessionStorage.clear()
})

describe('WhatsAppOrderModal', () => {
  const baseProps = {
    open: true,
    orderNumber: 'AP-2048',
    customerName: 'Rahman',
    items: [
      { name: 'Sandal Mysore', variantLabel: '100 g', quantity: 1, totalPrice: 270 },
      { name: 'Noora Bakhoor', variantLabel: '3 pcs', quantity: 1, totalPrice: 540 },
    ],
    orderTotal: 810,
    itemCount: 2,
    paymentMethod: 'Advance Payment',
    orderStatus: 'Pending',
    onClose: vi.fn(),
  }

  it('updates the WhatsApp link when the customer selects another option', () => {
    render(<WhatsAppOrderModal {...baseProps} onClose={vi.fn()} />)

    const cta = screen.getByRole('link', { name: /send on whatsapp/i })
    let text = decodeURIComponent(new URL(cta.getAttribute('href')).searchParams.get('text'))
    expect(text).toContain('Order ID: #AP-2048')
    expect(text).toContain('Customer: Rahman')
    expect(text).toContain('Confirm Order & Get UPI Payment Details')
    expect(text).toContain('Rs.810')

    fireEvent.click(screen.getByLabelText(/ask delivery \/ transport charges/i))
    text = decodeURIComponent(new URL(cta.getAttribute('href')).searchParams.get('text'))
    expect(text).toContain('Option: Ask Delivery / Transport Charges')
  })

  it('closes and persists seen flag when skipped or sent', () => {
    const onClose = vi.fn()
    render(<WhatsAppOrderModal {...baseProps} onClose={onClose} />)

    fireEvent.click(screen.getByRole('button', { name: /skip & view order/i }))
    expect(onClose).toHaveBeenCalledTimes(1)
    expect(sessionStorage.getItem('arees:wa-order-modal-seen:AP-2048')).toBe('1')
  })
})
