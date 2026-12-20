// Guards the two WhatsApp contact links. Retail and wholesale share one public
// number, while their prefilled messages stay distinct. Both messages are
// ASCII-safe so no client mangles the pre-filled text.
import { describe, it, expect } from 'vitest'
import {
  WHATSAPP_URL,
  WHOLESALE_WHATSAPP_URL,
  ORDER_WHATSAPP_OPTIONS,
  buildOrderWhatsAppMessage,
  buildWhatsAppUrl,
} from './whatsapp'

describe('WHATSAPP_URL', () => {
  it('targets the shop WhatsApp number with an encoded message', () => {
    expect(WHATSAPP_URL).toContain('wa.me/919840750467?text=')
    const text = decodeURIComponent(new URL(WHATSAPP_URL).searchParams.get('text'))
    expect(text).toContain('Arees Perfumes')
    expect(text).not.toContain('Hikma Exports')
    expect(text.length).toBeGreaterThan(10)
  })

  it('is ASCII-safe so no client mangles the pre-filled text', () => {
    const text = decodeURIComponent(new URL(WHATSAPP_URL).searchParams.get('text'))
    expect(/^[\x20-\x7E]+$/.test(text)).toBe(true)
  })
})

describe('WHOLESALE_WHATSAPP_URL', () => {
  it('targets the Hikma Exports wholesale desk with buying intent', () => {
    expect(WHOLESALE_WHATSAPP_URL).toContain('wa.me/919840750467?text=')
    const text = decodeURIComponent(
      new URL(WHOLESALE_WHATSAPP_URL).searchParams.get('text')
    )
    expect(text).toContain('wholesale')
    expect(text).toContain('Hikma Exports')
    expect(text).toContain('price list')
    expect(text).toContain('MOQ')
  })

  it('is ASCII-safe so no client mangles the pre-filled text', () => {
    const text = decodeURIComponent(
      new URL(WHOLESALE_WHATSAPP_URL).searchParams.get('text')
    )
    expect(/^[\x20-\x7E]+$/.test(text)).toBe(true)
  })
})

describe('buildOrderWhatsAppMessage', () => {
  it('links order details and customer name cleanly without leaking PII', () => {
    const msg = buildOrderWhatsAppMessage({
      optionLabel: ORDER_WHATSAPP_OPTIONS[0].label,
      orderNumber: 'AP-2048',
      customerName: 'Rahman',
      items: [
        { name: 'Sandal Mysore', variantLabel: '100 g', quantity: 1, totalPrice: 270 },
        { name: 'Noora Bakhoor', variantLabel: '3 pcs', quantity: 2, totalPrice: 1080 },
      ],
      orderTotal: 1350,
      paymentMethod: 'Advance Payment',
      orderStatus: 'Pending',
      email: 'secret@example.com',
      phone: '9999999999',
      address: '123 Secret Street',
    })

    expect(msg).toContain('Order ID: #AP-2048')
    expect(msg).toContain('Customer: Rahman')
    expect(msg).toContain('Sandal Mysore (100 g) x 1 - Rs.270')
    expect(msg).toContain('Subtotal: Rs.1,350')
    expect(msg).not.toContain('secret@example.com')
    expect(msg).not.toContain('9999999999')
    expect(msg).not.toContain('Secret Street')
    expect(/^[\x20-\x7E\n]+$/.test(msg)).toBe(true)

    const url = buildWhatsAppUrl(msg)
    expect(url).toContain('wa.me/919840750467?text=')
  })

  it('caps item lines at 12 so mobile wa.me URLs stay compact', () => {
    const items = Array.from({ length: 15 }, (_, i) => ({
      name: `Attar ${i + 1}`,
      quantity: 1,
      price: 100,
    }))
    const msg = buildOrderWhatsAppMessage({ orderNumber: 'AP-99', customerName: 'Buyer', items, orderTotal: 1500 })
    expect(msg).toContain('Attar 12')
    expect(msg).not.toContain('Attar 13')
    expect(msg).toContain('+3 more item(s)')
  })
})
