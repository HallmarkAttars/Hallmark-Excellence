const supabase = require('../config/supabase')
const { parseOrderNotes } = require('../utils/orderStatusHistory')

// ---------------------------------------------------------------------------
// POST /api/track-order
// Public. The single customer tracking endpoint used by the storefront.
// Supports tracking by EITHER the public order number OR the checkout mobile
// number — one function on the frontend, one endpoint here.
//
// Request:
//   { "type": "phone",   "value": "9876543210" }  -> every order for that phone
//   { "type": "orderId", "value": "ORD-592546" }  -> the single matching order
//
// Response: { "orders": [ safeOrder, ... ] } sorted newest -> oldest.
// 200 is always returned for a completed lookup (an empty array means "no
// matching orders"), so callers can distinguish "nothing found" from a real
// failure (400/500).
//
// Only tracking-safe fields are returned — never the internal UUID, raw
// notes, address, email, payment secrets or admin data.
// ---------------------------------------------------------------------------

// Public order id normalization: "ORD-592546" or "#ORD-592546" -> "ORD-592546".
function normalizeOrderId(raw) {
  return String(raw || '').replace(/^#/, '').trim().toUpperCase()
}

// Strict Indian mobile normalization (mirrors the storefront helper):
//  1. removes spaces, hyphens and brackets
//  2. drops a leading +91 / 91 prefix
//  3. keeps the final 10-digit national number
//  4. returns '' unless the result is EXACTLY 10 digits
// 9876543210 / +919876543210 / +91 98765 43210 / 91-9876543210 all normalize
// to "9876543210". Anything else (e.g. "123", "98765432101") returns ''.
function normalizeIndianPhone(raw) {
  if (raw == null) return ''
  let s = String(raw).replace(/[\s\-()]/g, '')
  if (s.startsWith('+91')) s = s.slice(3)
  else if (s.startsWith('91') && s.length > 10) s = s.slice(2)
  s = s.replace(/\D/g, '')
  return /^[0-9]{10}$/.test(s) ? s : ''
}

// Comparison helper for STORED phone values. Checkout writes E.164
// (+919876543210) today; historical orders may hold the bare 10-digit
// national number. Only those two Indian formats are accepted — a stored
// foreign-format number (e.g. +449876543210) can never match a +91 search.
// The last 10 digits are compared so both historical formats match the
// normalized search value without altering any historical data.
function normalizeStoredPhone(raw) {
  const digits = String(raw || '').replace(/\D/g, '')
  const indianFormat = digits.length === 10 || (digits.length === 12 && digits.startsWith('91'))
  return indianFormat ? digits.slice(-10) : ''
}

// Minimal customer-safe projection of one order row.
// (Notes parsing — including the double-encoded legacy rows — lives in the
// shared util orderStatusHistory.parseOrderNotes.)
function toSafeTrackingOrder(row) {
  const notesInfo = parseOrderNotes(row)
  const items = (row.items || notesInfo.items || []).map((it) => ({
    product_name: it.product_name || it.name || 'Product',
    image: it.image || null,
    quantity: Number(it.quantity ?? it.qty ?? 1),
    unit_price: Number(it.unit_price ?? it.price ?? 0),
    subtotal: Number(
      it.subtotal ??
        Number(it.unit_price ?? it.price ?? 0) * Number(it.quantity ?? it.qty ?? 1)
    ),
    ...(it.variant_label ? { variant_label: it.variant_label } : {}),
    ...(it.quantity_value != null && it.quantity_unit
      ? { quantity_value: it.quantity_value, quantity_unit: it.quantity_unit }
      : {}),
    // Per-piece pricing snapshot — preserved so the customer's invoice can
    // show the applied RATE/pcs. (bulk or normal per-piece price) and the
    // exact piece count from the SAVED order, never a live recalculation.
    ...(it.pieces != null ? { pieces: Number(it.pieces) } : {}),
    ...(it.unit_pieces != null ? { unit_pieces: Number(it.unit_pieces) } : {}),
    ...(it.bulk_per_unit != null ? { bulk_per_unit: Number(it.bulk_per_unit) } : {}),
    ...(it.variant_price_per_unit != null ? { variant_price_per_unit: Number(it.variant_price_per_unit) } : {}),
    ...(it.normal_per_piece != null ? { normal_per_piece: Number(it.normal_per_piece) } : {}),
    // Pack purchase metadata — preserved for the customer's own invoice.
    ...(it.pack_id ? { pack_id: it.pack_id, pack_name: it.pack_name } : {}),
    ...(it.pack_size != null
      ? { pack_size: Number(it.pack_size), number_of_packs: Number(it.number_of_packs ?? 1), actual_piece_quantity: Number(it.actual_piece_quantity ?? it.quantity) }
      : {}),
    ...(it.pack_price != null ? { pack_price: Number(it.pack_price) } : {}),
  }))

  return {
    orderId: row.order_number,
    createdAt: row.created_at,
    status: row.order_status || 'Pending',
    // Per-status transition timestamps recorded by updateOrderStatus — the
    // storefront stepTimestamp() reads these to date each timeline step.
    status_history: notesInfo.status_history || null,
    total: Number(row.total ?? row.total_amount ?? notesInfo.total_amount ?? 0),
    payment_method: row.payment_method || 'Cash On Delivery',
    payment_status: row.payment_status || 'Pending',
    items,
    // Mask customer name and omit sensitive PII (phone, email, street address,
    // locality, pincode) on single-factor public tracking lookups so an
    // unauthenticated caller cannot harvest customer contact/address details.
    customer_name: notesInfo.customer_name
      ? String(notesInfo.customer_name).trim().split(/\s+/)[0]
      : '',
    city: notesInfo.city || '',
    state: notesInfo.state || '',
  }
}

async function attachReviewFlags(orders) {
  if (!Array.isArray(orders) || orders.length === 0) return []
  const orderNumbers = orders.map((o) => o.orderId).filter(Boolean)
  const reviewedSet = new Set()
  if (orderNumbers.length > 0) {
    try {
      const { data: revRows, error } = await supabase
        .from('order_reviews')
        .select('order_number')
        .in('order_number', orderNumbers)
      if (!error && Array.isArray(revRows)) {
        for (const r of revRows) {
          if (r?.order_number) reviewedSet.add(r.order_number)
        }
      }
    } catch {
      // Best-effort flag — never let review lookup break order tracking.
    }
  }
  return orders.map((o) => ({ ...o, has_review: reviewedSet.has(o.orderId) }))
}

async function trackOrders(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'METHOD_NOT_ALLOWED' })
  }

  try {
    const { type, value } = req.body || {}

    if (!type || value === undefined || value === null || String(value).trim() === '') {
      return res.status(400).json({ error: 'INVALID_REQUEST' })
    }

    // --- Track by checkout mobile number ------------------------------------
    if (type === 'phone') {
      const digits = normalizeIndianPhone(value)
      if (!digits) {
        return res.status(400).json({ error: 'INVALID_PHONE' })
      }

      // Phone lives inside the orders.notes JSONB (no phone column on the
      // live table). Historical rows store the notes JSON as a JSON *string*
      // inside the jsonb column (double-encoded), so a JSON-path extraction
      // like `notes->>phone` returns NULL and silently matches nothing — the
      // deployed failure this fix addresses. PostgREST also rejects casts
      // inside filters. So the query matches on the digits' TEXT presence
      // instead:
      //   - notes->>0      → the jsonb string's text content (legacy rows)
      //   - notes->>phone  → the phone value (properly-encoded rows)
      // with a CONTAINS pattern (%digits%) — the digits sit mid-string. The
      // exact 10-digit match is then verified in JS below, so a number that
      // merely appears inside an address/message can never produce a hit,
      // and a stored 11+ digit number can never match either. Trade-off: a
      // leading % makes this a sequential scan (no index) — fine at the
      // current order volume; a GIN index on notes would help if it grows.
      const { data, error } = await supabase
        .from('orders')
        .select('*')
        .or(`notes->>0.ilike.%${digits}%,notes->>phone.ilike.%${digits}%`)
        .order('created_at', { ascending: false })

      if (error) {
        console.error('trackOrders (phone) error:', error)
        return res.status(500).json({ error: 'TRACKING_FAILED' })
      }

      const orders = await attachReviewFlags(
        (data || [])
          .filter((row) => normalizeStoredPhone(row.phone || parseOrderNotes(row).phone || '') === digits)
          .map(toSafeTrackingOrder)
      )

      return res.json({ orders })
    }

    // --- Track by public order id -------------------------------------------
    if (type === 'orderId') {
      const orderNumber = normalizeOrderId(value)
      if (!orderNumber) {
        return res.status(400).json({ error: 'INVALID_ORDER_ID' })
      }

      const { data, error } = await supabase
        .from('orders')
        .select('*')
        .eq('order_number', orderNumber)
        .maybeSingle()

      if (error) {
        console.error('trackOrders (orderId) error:', error)
        return res.status(500).json({ error: 'TRACKING_FAILED' })
      }

      const orders = data ? await attachReviewFlags([toSafeTrackingOrder(data)]) : []
      return res.json({ orders })
    }

    return res.status(400).json({ error: 'INVALID_TYPE' })
  } catch (err) {
    console.error('trackOrders error:', err)
    return res.status(500).json({ error: 'TRACKING_FAILED' })
  }
}

module.exports = { trackOrders }
