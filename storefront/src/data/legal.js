export const LEGAL_PAGES = {
  'privacy-policy': {
    title: 'Privacy & Data Protection Policy',
    metaTitle: 'Privacy & Data Protection Policy | Arees Perfumes',
    metaDescription:
      'How Arees Perfumes and Hikma Exports collect, store in a secured database, use, share and protect personal, order, enquiry and analytics data.',
    updated: 'December 2026',
    entity: 'Hikma Exports',
    intro:
      'Arees Perfumes is the retail fragrance identity operated by Hikma Exports from 83 & 84, Moore St, Mannadi, George Town, Chennai 600001, Tamil Nadu, India. This Privacy & Data Protection Policy explains what information we collect across this website, how it is stored in our secured database, how we protect it, and the choices you have.',
    sections: [
      {
        heading: 'Information we collect',
        paragraphs: [
          'Retail orders and guest checkout: when you place an order, we collect your full name, mobile or WhatsApp number, email address, complete delivery address (street address, landmark, city, state, PIN code, and India), product/variant/quantity selections, order total in Indian Rupees (INR), order notes, and chosen payment option (Cash On Delivery or Online Payment).',
          'Order tracking and verified reviews: our tracking lookup accepts your order number or 10-digit mobile number so you can check order status and download an invoice. If you submit an optional post-order review, we store the order number, 1–5 star rating, review comment, order-linked customer name, explicit display permission (consent), a truncated salted SHA-256 hash of your IP address (never the raw IP), and your browser user-agent for moderation and spam prevention.',
          'Contact, wholesale and export enquiries: when you submit the contact or wholesale/export enquiry form, we collect your name, email address, phone or WhatsApp number, and message. Wholesale and export enquiries may also include your company or shop name, buyer type, optional GSTIN, requested products, and destination.',
          'PIN code lookup: when you enter a 6-digit Indian PIN code at checkout, only that PIN code is sent through our backend API to India Post (api.postalpincode.in) to auto-fill city and state.',
        ],
        points: [
          'We do not collect or store credit/debit card numbers, CVV, net-banking passwords, or UPI PINs on this website.',
          'We do not create storefront customer accounts or collect customer passwords.',
          'We do not create hidden profiles about you from unrelated third-party websites.',
        ],
      },
      {
        heading: 'How we use your information',
        paragraphs: [
          'We use your details to confirm, pack, invoice, ship, and track orders; send transactional order confirmations and status updates by email (via Brevo) and optional WhatsApp notifications (via Meta WhatsApp Cloud API); respond to retail, wholesale, and export enquiries; and handle delivery, damage, return, or refund requests.',
          'Verified customer reviews are kept in moderation and are displayed publicly on the website only when both your explicit display consent is given and an administrator approves the review.',
          'We also use operational and aggregated data to prevent fraud or automated abuse, diagnose technical errors, and satisfy Indian GST, export, accounting, and legal record-keeping obligations.',
        ],
      },
      {
        heading: 'Secured database storage and technical protection',
        paragraphs: [
          'Order, delivery address, and verified review records are stored in a managed Supabase PostgreSQL database protected by Row Level Security (RLS). Public/browser roles have zero direct read or write access to customer order, address, review, or admin tables.',
          'Server-only database access: all database reads and writes pass through our dedicated backend API (api.areesperfumes.in) using a server-side service key that is never bundled into or exposed to the browser.',
          'Transport and application safeguards: the storefront and API run over HTTPS/TLS with Strict-Transport-Security (HSTS), strict CORS origin allowlisting, Content Security Policy (CSP), X-Frame-Options: DENY, and per-IP/per-email rate limiting across checkout, order tracking, review submission, PIN lookup, and admin login endpoints.',
          'Access control and data minimisation: staff access to the admin panel requires HS256-signed JWT authentication checked against live role and active-account status on every request. The public Track Order lookup returns only order status, timeline timestamps, items, and totals — never raw addresses, emails, internal database IDs, or admin notes. Review spam protection stores only a salted SHA-256 IP hash rather than raw IP addresses.',
        ],
      },
      {
        heading: 'Analytics, session insights, cookies and browser storage',
        paragraphs: [
          'Google Analytics 4: used to measure aggregated site traffic, page views, approximate location, device type, and non-personal ecommerce funnel events (view_item, add_to_cart, begin_checkout, purchase, and generate_lead).',
          'Microsoft Clarity: used to understand page engagement through heatmaps, session recordings, and scroll depth. Clarity uses first-party cookies with Balanced masking (masking sensitive text and form inputs), bot detection, and non-personal funnel tags/events; order-tracking routes (/track-order and /view-order) are excluded from Clarity route tags.',
          'PostHog (EU): used for product funnel events and unhandled browser error reporting so we can detect and fix storefront crashes.',
          'Seorce: used for technical SEO diagnostics and aggregated engagement metrics using browser signals rather than cookies. Order-tracking (/track-order, /view-order), legal, and error pages are excluded server-side, and emails and phone numbers are stripped from on-site search text.',
          'Browser local storage: your browser stores non-sensitive local keys for your shopping cart, checkout context, and review-prompt dismissal so your selections persist while browsing.',
        ],
        points: [
          'We never intentionally pass personal identifiers such as your name, email address, phone number, or street address into analytics tags.',
          'No separate cookie banner is shown; by continuing to use the site, you acknowledge this analytics and local storage disclosure.',
          'You can clear cookies and site data at any time or block analytics scripts using browser privacy settings or opt-out tools.',
        ],
      },
      {
        heading: 'Service providers and sharing your information',
        paragraphs: [
          'We share information only with service providers needed to operate the website and fulfil your orders or enquiries: Supabase (secured PostgreSQL database), Cloudflare and Render (storefront and API hosting), Formspree (contact and wholesale enquiry form delivery), Brevo (transactional order emails), Meta WhatsApp Cloud API (optional order status updates or WhatsApp chats you initiate), courier and logistics partners (order delivery), and the analytics providers listed above.',
          'We may also disclose records to legal, tax, or regulatory authorities when required by Indian law.',
        ],
        points: [
          'We never sell, rent, or trade your personal information to third parties.',
        ],
      },
      {
        heading: 'Data retention',
        paragraphs: [
          'Order, invoice, and GST/export records are retained for as long as necessary to complete delivery, resolve returns (within our 23-day return window) or disputes, and comply with Indian tax and accounting laws.',
          'Enquiry messages and verified reviews are kept while operationally needed or until you request deletion or withdraw display consent.',
          'Cart and browser storage items remain on your device until you clear your cart or browser data.',
        ],
      },
      {
        heading: 'Your rights, consent and grievance contact',
        paragraphs: [
          'In line with applicable Indian data protection principles, you may contact us to request a summary of the personal details stored for your order or enquiry, correct inaccurate delivery or contact information, request deletion of non-essential personal details (subject to lawful tax/order retention), or withdraw consent for displaying a published review.',
          'Data controller & contact: Hikma Exports (Arees Perfumes), 83 & 84, Moore St, Mannadi, George Town, Chennai 600001, Tamil Nadu, India. Email: hikmaexports@gmail.com. Phone / WhatsApp: +91 98407 50467 (Monday to Saturday, 10:00 AM to 9:00 PM IST). We aim to acknowledge and respond within 48 hours.',
        ],
      },
    ],
  },

  terms: {
    title: 'Terms of Service',
    metaTitle: 'Terms of Service | Arees Perfumes',
    metaDescription:
      'Terms for buying from Arees Perfumes online, including payment, delivery, returns, international orders and the legal entity behind the storefront.',
    updated: 'October 2026',
    intro:
      'By using this website and placing an order, you agree to these terms. If there is anything you do not agree with, please contact us before ordering so we can help.',
    entity: 'Hikma Exports',
    entityIntro:
      'Arees Perfumes is the retail fragrance identity operated by Hikma Exports. Wholesale and export services are handled separately.',
    sections: [
      {
        heading: 'Orders, prices and payment',
        paragraphs: [
          'All retail prices shown on this website are in Indian Rupees (INR). Your order is confirmed only after our team verifies the details and the required advance payment is completed, where payment instructions are provided after the order is placed.',
          'We may adjust product prices, stock availability, packaging sizes or courier-related charges to reflect the information that appears at the time of ordering. If anything material changes after your order is placed, we will contact you before proceeding.',
        ],
      },
      {
        heading: 'Product information and descriptions',
        paragraphs: [
          'We try to describe products and their fragrance character accurately. Because attars and oils are handmade and photographed in different lighting, exact colour, bottle finish, scent stage or character may vary slightly from what is shown.',
        ],
      },
      {
        heading: 'Delivery',
        paragraphs: [
          'Shipping, dispatch, delivery areas and courier-related charges are described on our Shipping & Returns page. Those terms form part of these terms of service.',
        ],
      },
      {
        heading: 'Returns and refunds',
        paragraphs: [
          'If a product arrives damaged, defective, wrong or missing, or if you are not satisfied with the order for a clear reason, you may request a return within 23 days of delivery. Opened products are eligible if you did not damage them through misuse.',
          'Return shipping must be arranged and paid by you unless we tell you otherwise. Refunds are made after the returned product reaches us and passes inspection. We use the original payment method when possible; otherwise, we use verified bank or UPI details you provide. The exact refund speed depends on the payment provider and how quickly you respond.',
        ],
      },
      {
        heading: 'International orders',
        paragraphs: [
          'For orders outside India, you arrange and pay for courier pickup from Chennai and all freight, customs duties and clearance charges. We support you with packing, documentation and handover coordination.',
        ],
      },
      {
        heading: 'Changes and governing law',
        paragraphs: [
          'We may update these terms and our related policies as our service changes. The version shown on the website at the time you order is the version that applies.',
          'Any dispute relating to this website or an order is governed by the laws of India.',
        ],
      },
      {
        heading: 'Contact us',
        paragraphs: [
          'If you have a question about these terms, an order, or how we administer returns, please call or WhatsApp us, or send an email. We aim to acknowledge and respond within 48 hours.',
        ],
      },
    ],
  },

  'shipping-returns': {
    title: 'Shipping & Returns',
    metaTitle: 'Shipping & Returns | Arees Perfumes',
    metaDescription:
      'Delivery, dispatch, international shipping, returns and refund rules for online retail orders from Arees Perfumes and Hikma Exports in Chennai.',
    updated: 'October 2026',
    intro:
      'This page explains what happens after you place a retail order: how we dispatch, when the delivery window starts, what to do if a product is not right, and how refunds work.',
    sections: [
      {
        heading: 'Where we ship',
        paragraphs: [
          'We ship retail orders across India from our Mannadi, George Town, Chennai address. During checkout, please give the complete delivery address, including any landmark, flat or pin code details that help the courier locate you.',
        ],
      },
      {
        heading: 'Dispatch and delivery windows',
        paragraphs: [
          'Order handling begins after the delivery details and payment are verified from our side. Dispatch time and delivery window depend on the products, stock, packing lead time, courier service, area and weather or local conditions. If there is an expected delay, we will contact you.',
        ],
      },
      {
        heading: 'Shipping charges',
        paragraphs: [
          'Shipping charges are shown at the time of order or communicated to you by our team before dispatch. Unless clearly specified, the customer is responsible for courier-related costs, including return shipping.',
        ],
      },
      {
        heading: 'International orders',
        paragraphs: [
          'For customers outside India, you arrange and pay for courier pickup from our Chennai address and for all freight, customs duties and clearance charges. We support you with packing, documentation and handover coordination.',
        ],
      },
      {
        heading: 'How to request a return',
        paragraphs: [
          'You can request a return within 23 days of delivery if a product arrives damaged, defective, wrong or missing, or if you are not satisfied with the order for a clear reason. Please keep the product and its packaging safe and contact us with your order details.',
          'We may ask for photos, product details or a short reason so that we can assess the issue clearly before issuing instructions.',
        ],
      },
      {
        heading: 'What is eligible',
        paragraphs: [
          'Products damaged in transit or received defective can be returned.',
          'The product is opened and still eligible if you did not damage it through misuse.',
          'You did not damage the product through misuse.',
          'Returned items must reach us in a condition that allows inspection.',
        ],
      },
      {
        heading: 'Inspection and refund',
        paragraphs: [
          'After the returned product reaches us, we inspect it and confirm the resolution. Refund is then processed using the original payment method where possible, or via bank or UPI details you provide. Refund timing depends on the payment provider and how quickly you respond to our questions.',
        ],
      },
      {
        heading: 'Need help?',
        paragraphs: [
          'Call or WhatsApp us on +91 98407 50467, or email hikmaexports@gmail.com. Retail and wholesale enquiries are handled by the same Chennai team. We aim to acknowledge and respond to support requests within 48 hours.',
        ],
      },
    ],
  },
}
