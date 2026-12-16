import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import SEO from '../components/seo/SEO'
import { BUSINESS } from '../data/content'
import { cloudinarySrc, cloudinarySrcSet } from '../utils/productImage'
import { buildWholesaleWhatsAppUrl, trackWhatsAppLead } from '../utils/whatsapp'
import './Catalog.css'

const BATCH_SIZE = 36

function catalogImg(url, { width, quality = 'good', sharpen = false } = {}) {
  const transformed = cloudinarySrc(url, { width, quality })
  if (!sharpen || !transformed || typeof transformed !== 'string') return transformed
  return transformed.includes('/image/upload/f_auto,')
    ? transformed.replace('/image/upload/f_auto,', '/image/upload/f_auto,e_sharpen:40,')
    : transformed
}

const PRICE_GUIDE_ROWS = [
  {
    sno: 1,
    line: 'Arees 8ml Roll-On Attar',
    size: '8ml Bottle (Alcohol-Free)',
    retail: '₹60',
    wholesale: '12+ ₹50 | 120+ ₹46 | 180+ ₹45 | 216+ ₹43 / pc',
    sectionId: 'arees-8ml',
  },
  {
    sno: 2,
    line: 'Dahab 6ml Roll-On Attar',
    size: '6ml Window Pack (Alcohol-Free)',
    retail: '₹40',
    wholesale: '120+ ₹38 | 180+ ₹37 | 216+ ₹36 / pc',
    sectionId: 'dahab',
  },
  {
    sno: 3,
    line: 'Arees Bakhoor',
    size: '50g Tin Pack',
    retail: '₹220',
    wholesale: '12+ ₹200 | 24+ ₹195 | 36+ ₹180 / pc',
    sectionId: 'arees-8ml',
  },
  {
    sno: 4,
    line: 'Arees Luxury 12ml',
    size: '12ml Luxury Roll-On',
    retail: 'Wholesale',
    wholesale: '6+ ₹190 | 12+ ₹180 | 24+ ₹160 / pc',
    sectionId: 'arees-8ml',
  },
  {
    sno: 5,
    line: 'Arees 12ml Blister',
    size: '12ml Blister Pack',
    retail: 'Wholesale',
    wholesale: '60+ ₹130 / pc (MOQ 60 pcs)',
    sectionId: 'arees-8ml',
  },
  {
    sno: 6,
    line: 'Bulk Fragrance Oils',
    size: '100g / 250g / 500g / 1 kg (290 Oils)',
    retail: 'Live Rate',
    wholesale: 'Open WEBSITE - FRAGRANCE OILS tab for all 290 oils & rates',
    sectionId: 'web-fragrance-oils',
  },
]

function isNewBadgeItem(it) {
  const sub = String(it?.sub || '').toLowerCase()
  return (
    sub.includes('new arrival') ||
    sub.includes('new fragrance') ||
    sub.includes('new on website')
  )
}

function itemKey(secId, item) {
  return `${secId}__${item.sno}__${item.code || ''}__${item.name}`
}

function internalProductPath(webUrl) {
  if (!webUrl) return ''
  try {
    const u = new URL(webUrl)
    if (u.hostname.endsWith('areesperfumes.in') && u.pathname.startsWith('/product/')) {
      return u.pathname
    }
  } catch {
    if (String(webUrl).startsWith('/product/')) return webUrl
  }
  return ''
}

function useNativeDialog(open, onClose) {
  const ref = useRef(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (open) {
      if (typeof el.showModal === 'function') {
        if (!el.open) el.showModal()
      } else {
        el.setAttribute('open', '')
      }
    } else if (typeof el.close === 'function') {
      if (el.open) el.close()
    } else {
      el.removeAttribute('open')
    }
  }, [open])

  // Progressive light-dismiss fallback when `closedby` is not supported.
  useEffect(() => {
    const el = ref.current
    if (!el || typeof HTMLDialogElement === 'undefined' || 'closedBy' in HTMLDialogElement.prototype) {
      return undefined
    }
    const isOutside = (e) => {
      const r = el.getBoundingClientRect()
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom
    }
    let pressedOutside = false
    const onDown = (e) => {
      pressedOutside = isOutside(e)
    }
    const onUp = (e) => {
      if (pressedOutside && isOutside(e)) {
        if (typeof el.close === 'function') el.close()
        else onClose?.()
      }
    }
    el.addEventListener('pointerdown', onDown)
    el.addEventListener('pointerup', onUp)
    return () => {
      el.removeEventListener('pointerdown', onDown)
      el.removeEventListener('pointerup', onUp)
    }
  }, [onClose])

  const requestClose = () => {
    const el = ref.current
    if (el && typeof el.close === 'function' && el.open) {
      el.close()
    } else {
      onClose?.()
    }
  }

  return { ref, requestClose }
}

export default function Catalog() {
  const [catalog, setCatalog] = useState(null)
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [activeTab, setActiveTab] = useState('overview')
  const [viewMode, setViewMode] = useState('table') // 'table' | 'grid'
  const [searchInput, setSearchInput] = useState('')
  const [cart, setCart] = useState([])
  const [lightboxItem, setLightboxItem] = useState(null) // { sectionTitle, item }
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [visibleLimit, setVisibleLimit] = useState(BATCH_SIZE)
  const [isPrinting, setIsPrinting] = useState(false)

  const searchRef = useRef(null)
  const heroRef = useRef(null)
  const loadMoreRef = useRef(null)
  const lightboxTitleId = useId()
  const drawerTitleId = useId()

  const loadCatalog = () => {
    setLoading(true)
    setLoadError('')
    fetch('/catalog/catalog-data.json')
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`)
        return res.json()
      })
      .then((json) => {
        setCatalog(json)
        setLoading(false)
      })
      .catch(() => {
        setLoadError('Could not load the product catalogue right now. Please try again.')
        setLoading(false)
      })
  }

  useEffect(() => {
    loadCatalog()
  }, [])

  // Keyboard shortcuts: `/` or `Ctrl+K` focuses search.
  useEffect(() => {
    const onKeyDown = (e) => {
      const tag = document.activeElement?.tagName || ''
      if ((e.key === '/' || (e.ctrlKey && e.key.toLowerCase() === 'k')) && !['INPUT', 'TEXTAREA'].includes(tag)) {
        e.preventDefault()
        searchRef.current?.focus()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  const closeLightbox = () => setLightboxItem(null)
  const closeDrawer = () => setDrawerOpen(false)
  const lightboxDlg = useNativeDialog(Boolean(lightboxItem), closeLightbox)
  const drawerDlg = useNativeDialog(drawerOpen, closeDrawer)

  const sections = useMemo(() => (Array.isArray(catalog?.sections) ? catalog.sections : []), [catalog])
  const totalProducts = catalog?.stats?.total_products ??
    sections.reduce((acc, s) => acc + s.items.filter((i) => !i.isDivider).length, 0)
  const totalPhotos = useMemo(
    () =>
      sections.reduce(
        (acc, sec) =>
          acc +
          sec.items.reduce(
            (sum, it) => sum + (!it.isDivider && Array.isArray(it.images) ? it.images.length : 0),
            0
          ),
        0
      ),
    [sections]
  )

  const query = searchInput.trim().toLowerCase()

  useEffect(() => {
    setVisibleLimit(BATCH_SIZE)
  }, [activeTab, query])

  const { visibleSections, totalMatchingProducts, hasMoreProducts } = useMemo(() => {
    if (!sections.length) return { visibleSections: [], totalMatchingProducts: 0, hasMoreProducts: false }
    const target = query
      ? sections
      : activeTab === 'all'
        ? sections
        : sections.filter((s) => s.id === activeTab)

    const matched = target
      .map((sec) => {
        if (!query) return { ...sec, matchedItems: sec.items }
        const matchedItems = []
        let pendingDivider = null
        for (const it of sec.items) {
          if (it.isDivider) {
            pendingDivider = it
            continue
          }
          const hay = `${sec.title} ${it.code || ''} ${it.name || ''} ${it.sub || ''} ${it.retail || ''} ${it.wholesale || ''}`.toLowerCase()
          if (hay.includes(query)) {
            if (pendingDivider) {
              matchedItems.push(pendingDivider)
              pendingDivider = null
            }
            matchedItems.push(it)
          }
        }
        return { ...sec, matchedItems }
      })
      .filter((sec) => !query || sec.matchedItems.some((i) => !i.isDivider))

    let totalMatching = 0
    for (const sec of matched) {
      totalMatching += sec.matchedItems.filter((i) => !i.isDivider).length
    }

    const effectiveLimit = isPrinting ? Number.POSITIVE_INFINITY : visibleLimit
    let remaining = effectiveLimit
    let renderedCount = 0
    const sliced = []
    for (const sec of matched) {
      if (remaining <= 0) break
      const filteredItems = []
      let pendingDivider = null
      for (const it of sec.matchedItems) {
        if (it.isDivider) {
          pendingDivider = it
          continue
        }
        if (remaining <= 0) break
        if (pendingDivider) {
          filteredItems.push(pendingDivider)
          pendingDivider = null
        }
        filteredItems.push({ ...it, _renderIdx: renderedCount++ })
        remaining--
      }
      if (filteredItems.some((i) => !i.isDivider)) {
        sliced.push({ ...sec, filteredItems })
      }
    }

    return {
      visibleSections: sliced,
      totalMatchingProducts: totalMatching,
      hasMoreProducts: totalMatching > effectiveLimit,
    }
  }, [sections, activeTab, query, visibleLimit, isPrinting])

  useEffect(() => {
    const onBeforePrint = () => setIsPrinting(true)
    const onAfterPrint = () => setIsPrinting(false)
    window.addEventListener('beforeprint', onBeforePrint)
    window.addEventListener('afterprint', onAfterPrint)
    return () => {
      window.removeEventListener('beforeprint', onBeforePrint)
      window.removeEventListener('afterprint', onAfterPrint)
    }
  }, [])

  const handlePrint = () => {
    setIsPrinting(true)
    if (typeof window.requestAnimationFrame === 'function') {
      window.requestAnimationFrame(() => {
        window.requestAnimationFrame(() => {
          window.print()
        })
      })
    } else {
      setTimeout(() => window.print(), 80)
    }
  }

  const activePrintLabel = useMemo(() => {
    if (query) return `Search: "${searchInput.trim()}"`
    if (activeTab === 'overview') return 'Price List & Collection Index'
    if (activeTab === 'all') return 'All Collections'
    return sections.find((s) => s.id === activeTab)?.title || 'Product Catalogue'
  }, [query, searchInput, activeTab, sections])

  const printedDate = useMemo(
    () =>
      new Intl.DateTimeFormat('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      }).format(new Date()),
    []
  )

  useEffect(() => {
    if (!hasMoreProducts) return undefined
    const el = loadMoreRef.current
    if (!el || typeof IntersectionObserver === 'undefined') return undefined
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setVisibleLimit((prev) => prev + BATCH_SIZE)
        }
      },
      { rootMargin: '500px 0px' }
    )
    io.observe(el)
    return () => io.disconnect()
  }, [hasMoreProducts])

  const cartKeySet = useMemo(() => new Set(cart.map((c) => c.key)), [cart])

  const selectTab = (id) => {
    setActiveTab(id)
    if (typeof window !== 'undefined' && typeof window.scrollTo === 'function') {
      const top = heroRef.current ? heroRef.current.offsetHeight : 0
      if (window.scrollY > top) {
        try {
          window.scrollTo({ top, behavior: 'smooth' })
        } catch {
          window.scrollTo(0, top)
        }
      }
    }
  }

  const toggleCartItem = (sec, item) => {
    const key = itemKey(sec.id, item)
    setCart((prev) => {
      if (prev.some((c) => c.key === key)) {
        return prev.filter((c) => c.key !== key)
      }
      return [
        ...prev,
        {
          key,
          sectionTitle: sec.title,
          sno: item.sno,
          code: item.code || '',
          name: item.name,
          retail: item.retail || '',
          wholesale: item.wholesale || '',
        },
      ]
    })
  }

  const removeCartKey = (key) => {
    setCart((prev) => prev.filter((c) => c.key !== key))
  }

  const whatsappEnquiryHref = useMemo(() => {
    if (cart.length === 0) {
      return buildWholesaleWhatsAppUrl(
        'Hello Hikma Exports, I would like to enquire about your product catalogue.'
      )
    }
    const lines = [
      'Hello Hikma Exports, I would like a wholesale / product enquiry for the following items from your digital catalogue:',
      '',
      ...cart.map((c, idx) => {
        const meta = [c.sectionTitle, c.code ? `Code: ${c.code}` : '', c.retail || c.wholesale]
          .filter(Boolean)
          .join(' · ')
        return `${idx + 1}. ${c.name}${meta ? ` (${meta})` : ''}`
      }),
    ]
    return buildWholesaleWhatsAppUrl(lines.join('\n'))
  }, [cart])

  const renderItemActions = (sec, item) => {
    const key = itemKey(sec.id, item)
    const added = cartKeySet.has(key)
    const productHref = internalProductPath(item.webUrl)

    return (
      <div className="catalog-act-stack">
        {productHref ? (
          <Link to={productHref} className="catalog-mini-btn catalog-mini-web">
            View Product →
          </Link>
        ) : item.webUrl ? (
          <a
            href={item.webUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="catalog-mini-btn catalog-mini-web"
          >
            View Product ↗
          </a>
        ) : null}
        <button
          type="button"
          className={`catalog-mini-btn catalog-mini-add${added ? ' is-added' : ''}`}
          onClick={() => toggleCartItem(sec, item)}
        >
          {added ? '✓ In Enquiry' : '+ Add Enquiry'}
        </button>
      </div>
    )
  }

  return (
    <div className="catalog-page">
      <SEO
        title="Product Catalogue & Price Sheet | Hikma Exports — Arees Perfumes"
        description="Interactive retail and wholesale product catalogue for Hikma Exports (Arees & Dahab) in Chennai — attars, perfume oils, bakhoor and perfumery packaging."
        canonical="/catalog"
        robots="noindex,follow"
      />

      {/* ---------- Slim Single-Band Catalogue Header ---------- */}
      <header className="catalog-hero" ref={heroRef}>
        <div className="catalog-hero-inner">
          <div className="catalog-hero-copy">
            <div className="catalog-hero-headrow">
              <span className="catalog-eyebrow">Hikma Exports · Chennai</span>
              <span className="catalog-hero-badge">GST &amp; IEC Certified</span>
            </div>
            <h1 className="catalog-title">Product Catalogue &amp; Price Sheet</h1>
            <p className="catalog-contact-line">
              <span>{totalProducts || 611} products · Retail &amp; Wholesale</span>
              <span aria-hidden="true"> · </span>
              <span>
                Trade Desk:{' '}
                <a href={`tel:${BUSINESS.phoneTel}`}>{BUSINESS.phoneDisplay}</a>
              </span>
            </p>
            <p className="catalog-print-meta">
              {activePrintLabel} · Printed: {printedDate} · {BUSINESS.email} · www.areesperfumes.in/catalog
            </p>
          </div>

          <div className="catalog-hero-actions catalog-no-print">
            <button
              type="button"
              className="catalog-btn catalog-btn-enquiry"
              onClick={() => setDrawerOpen(true)}
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2" />
                <rect x="9" y="3" width="6" height="4" rx="1" />
                <path d="M9 12h6M9 16h4" />
              </svg>
              <span>Enquiry List ({cart.length})</span>
            </button>
            <a
              href={buildWholesaleWhatsAppUrl(
                'Hello Hikma Exports, I would like to enquire about your product catalogue.'
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="catalog-btn catalog-btn-wa"
              onClick={() => trackWhatsAppLead('catalog_header')}
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
              </svg>
              <span>WhatsApp Trade Desk</span>
            </a>
            <button
              type="button"
              className="catalog-btn catalog-btn-ghost"
              onClick={handlePrint}
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <polyline points="6 9 6 2 18 2 18 9" />
                <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
                <rect x="6" y="14" width="12" height="8" />
              </svg>
              <span>Print / Save PDF</span>
            </button>
          </div>
        </div>
      </header>

      {/* ---------- Sticky Search, View Switcher & Section Tabs ---------- */}
      <div className="catalog-toolbar catalog-no-print">
        <div className="catalog-toolbar-inner">
          <div className="catalog-controls-row">
            <div className="catalog-search-wrap" role="search">
              <svg className="catalog-search-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <circle cx="11" cy="11" r="8" />
                <path d="m21 21-4.3-4.3" />
              </svg>
              <input
                ref={searchRef}
                type="search"
                className="catalog-search-input"
                aria-label="Search products in catalogue"
                placeholder={`Search ${totalProducts || 611} products by name, code, or price… (/ or Ctrl+K)`}
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
              />
              {searchInput && (
                <button
                  type="button"
                  className="catalog-search-clear"
                  onClick={() => {
                    setSearchInput('')
                    searchRef.current?.focus()
                  }}
                >
                  Clear
                </button>
              )}
            </div>

            <div className="catalog-view-group" role="group" aria-label="Catalogue layout mode">
              <button
                type="button"
                className={`catalog-view-btn${viewMode === 'table' ? ' is-active' : ''}`}
                aria-pressed={viewMode === 'table'}
                onClick={() => setViewMode('table')}
              >
                Sheet View
              </button>
              <button
                type="button"
                className={`catalog-view-btn${viewMode === 'grid' ? ' is-active' : ''}`}
                aria-pressed={viewMode === 'grid'}
                onClick={() => setViewMode('grid')}
              >
                Card Grid
              </button>
            </div>
          </div>

          {sections.length > 0 && (
            <nav className="catalog-tabs" aria-label="Catalogue collections">
              <button
                type="button"
                className={`catalog-tab${activeTab === 'overview' && !query ? ' is-active' : ''}`}
                onClick={() => {
                  setSearchInput('')
                  selectTab('overview')
                }}
              >
                Price List &amp; Index <span className="catalog-tab-cnt">{totalProducts}</span>
              </button>
              <button
                type="button"
                className={`catalog-tab${activeTab === 'all' && !query ? ' is-active' : ''}`}
                onClick={() => selectTab('all')}
              >
                All Sections
              </button>
              {sections.map((sec) => {
                const cnt = sec.items.filter((i) => !i.isDivider).length
                return (
                  <button
                    key={sec.id}
                    type="button"
                    className={`catalog-tab${activeTab === sec.id && !query ? ' is-active' : ''}`}
                    onClick={() => {
                      setSearchInput('')
                      selectTab(sec.id)
                    }}
                  >
                    {sec.title} <span className="catalog-tab-cnt">{cnt}</span>
                  </button>
                )
              })}
            </nav>
          )}
        </div>
      </div>

      {/* ---------- Edge-to-Edge Product Showing Workspace (Zero Margin) ---------- */}
      <div className="catalog-main">
        {loading && (
          <div className="catalog-status-card" role="status">
            Loading Hikma Exports product catalogue…
          </div>
        )}

        {!loading && loadError && (
          <div className="catalog-status-card" role="alert">
            <p>{loadError}</p>
            <button type="button" className="catalog-btn catalog-btn-enquiry" onClick={loadCatalog}>
              Retry
            </button>
          </div>
        )}

        {!loading && !loadError && activeTab === 'overview' && !query && (
          <div className="catalog-overview">
            <section className="catalog-sheet-card" aria-label="Brand Retail and Wholesale Price Guide">
              <div className="catalog-card-head">
                <h2>1. Brand Retail &amp; Wholesale Price Guide (Hikma Exports)</h2>
                <span>GST Registered · IEC Export Ready · Pan-India &amp; Export</span>
              </div>
              <div className="catalog-table-wrap">
                <table className="catalog-table">
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>Brand / Product Line</th>
                      <th>Pack Size</th>
                      <th>Retail MRP</th>
                      <th>Wholesale / Bulk Rates</th>
                    </tr>
                  </thead>
                  <tbody>
                    {PRICE_GUIDE_ROWS.map((row) => (
                      <tr key={row.sno}>
                        <td className="catalog-col-sno">{row.sno}</td>
                        <td className="catalog-col-name">
                          <button
                            type="button"
                            className="catalog-inline-link"
                            onClick={() => selectTab(row.sectionId)}
                          >
                            {row.line}
                          </button>
                        </td>
                        <td>{row.size}</td>
                        <td className="catalog-col-price">{row.retail}</td>
                        <td className="catalog-col-bulk">{row.wholesale}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            <section className="catalog-sheet-card" aria-label="All Product Collections">
              <div className="catalog-card-head">
                <h2>2. Browse Our Product Collections</h2>
                <span>
                  {sections.length} Collections · {totalProducts} Products · {totalPhotos} Product Photos
                </span>
              </div>
              <p className="catalog-intro-note">
                Choose a collection to browse high-resolution product photos, pack sizes, codes, and
                wholesale rates, or add items directly to your WhatsApp enquiry list.
              </p>
              <div className="catalog-index-grid">
                {sections.map((sec) => {
                  const cnt = sec.items.filter((i) => !i.isDivider).length
                  const imgCnt = sec.items.reduce(
                    (a, it) => a + (!it.isDivider && Array.isArray(it.images) ? it.images.length : 0),
                    0
                  )
                  return (
                    <button
                      type="button"
                      key={sec.id}
                      className="catalog-index-tile"
                      onClick={() => selectTab(sec.id)}
                    >
                      <div>
                        <div className="catalog-index-top">
                          <h3>{sec.title}</h3>
                          <span className="catalog-index-badge">{cnt} products</span>
                        </div>
                        <p className="catalog-index-desc">{sec.subtitle}</p>
                      </div>
                      <div className="catalog-index-foot">
                        <span>{imgCnt} photos</span>
                        <span className="catalog-index-cta">View Collection →</span>
                      </div>
                    </button>
                  )
                })}
              </div>
            </section>
          </div>
        )}

        {!loading && !loadError && (activeTab !== 'overview' || query) && (
          <div className="catalog-sections">
            {query && (
              <div className="catalog-search-banner" role="status">
                <span>
                  Showing matches for <strong>“{searchInput.trim()}”</strong> across{' '}
                  {visibleSections.length} {visibleSections.length === 1 ? 'collection' : 'collections'}
                </span>
                <button
                  type="button"
                  className="catalog-inline-link"
                  onClick={() => setSearchInput('')}
                >
                  Clear search
                </button>
              </div>
            )}

            {visibleSections.length === 0 ? (
              <div className="catalog-status-card">
                <p>No products matched “{searchInput.trim()}”.</p>
                <button
                  type="button"
                  className="catalog-btn catalog-btn-outline"
                  onClick={() => setSearchInput('')}
                >
                  Show all items
                </button>
              </div>
            ) : (
              visibleSections.map((sec) => {
                const count = sec.filteredItems.filter((i) => !i.isDivider).length
                const colCount = 4 + (sec.hasCode ? 1 : 0) + (sec.hasPrice ? 2 : 0)

                return (
                  <section key={sec.id} className="catalog-sheet-card" aria-label={sec.title}>
                    <div className="catalog-card-head">
                      <div>
                        <h2>{sec.title}</h2>
                        {sec.subtitle && <p className="catalog-sec-sub">{sec.subtitle}</p>}
                      </div>
                      <span>
                        {sec.group ? `${sec.group} · ` : ''}
                        {count} {count === 1 ? 'product' : 'products'}
                      </span>
                    </div>

                    {viewMode === 'table' ? (
                      <div className="catalog-table-wrap">
                        <table className="catalog-table">
                          <thead>
                            <tr>
                              <th>S.No</th>
                              {sec.hasCode && <th>Code / Size</th>}
                              <th>Product Name / Details</th>
                              <th>Image</th>
                              {sec.hasPrice && (
                                <>
                                  <th>Price</th>
                                  <th>Wholesale / Pack Info</th>
                                </>
                              )}
                              <th className="catalog-act-col">Links &amp; Enquiry</th>
                            </tr>
                          </thead>
                          <tbody>
                            {sec.filteredItems.map((it, idx) => {
                              if (it.isDivider) {
                                return (
                                  <tr
                                    key={`div-${idx}`}
                                    className={`catalog-divider-row${it.isWebNew ? ' is-web-new' : ''}`}
                                  >
                                    <td colSpan={colCount}>{it.label}</td>
                                  </tr>
                                )
                              }
                              const imgs = Array.isArray(it.images) ? it.images : []
                              const isNew = isNewBadgeItem(it)

                              return (
                                <tr key={`${sec.id}-${it.sno}-${idx}`}>
                                  <td className="catalog-col-sno">{it.sno}</td>
                                  {sec.hasCode && (
                                    <td className="catalog-col-code">{it.code || '—'}</td>
                                  )}
                                  <td className="catalog-col-name">
                                    <span>{it.name}</span>
                                    {isNew && <span className="catalog-new-pill">New</span>}
                                  </td>
                                  <td className="catalog-col-img">
                                    {imgs.length > 0 ? (
                                      <button
                                        type="button"
                                        className={`catalog-img-btn${imgs.length > 1 ? ' is-multi' : ''}`}
                                        aria-label={`Zoom image of ${it.name}`}
                                        onClick={() =>
                                          setLightboxItem({ sectionTitle: sec.title, item: it })
                                        }
                                      >
                                        {imgs.map((src, i) => {
                                          const eager = it._renderIdx < 6 && i === 0
                                          return (
                                            <img
                                              key={i}
                                              width={78}
                                              height={78}
                                              src={catalogImg(src, { width: 160, quality: 'good', sharpen: true })}
                                              srcSet={cloudinarySrcSet(src, [120, 160, 240], { quality: 'good' })}
                                              sizes="78px"
                                              alt={it.name}
                                              loading={isPrinting || eager ? 'eager' : 'lazy'}
                                              fetchpriority={eager ? 'high' : undefined}
                                              decoding="async"
                                            />
                                          )
                                        })}
                                      </button>
                                    ) : (
                                      <span className="catalog-img-empty">No Photo</span>
                                    )}
                                  </td>
                                  {sec.hasPrice && (
                                    <>
                                      <td className="catalog-col-price">{it.retail}</td>
                                      <td className="catalog-col-bulk">{it.wholesale}</td>
                                    </>
                                  )}
                                  <td className="catalog-col-act catalog-act-col">
                                    {renderItemActions(sec, it)}
                                  </td>
                                </tr>
                              )
                            })}
                          </tbody>
                        </table>
                      </div>
                    ) : (
                      <div className="catalog-grid-body">
                        {(() => {
                          const blocks = []
                          let cardBuffer = []
                          const flushCards = (keySuffix) => {
                            if (cardBuffer.length > 0) {
                              blocks.push(
                                <div className="catalog-cards-grid" key={`grid-${keySuffix}`}>
                                  {cardBuffer}
                                </div>
                              )
                              cardBuffer = []
                            }
                          }
                          sec.filteredItems.forEach((it, idx) => {
                            if (it.isDivider) {
                              flushCards(`before-${idx}`)
                              blocks.push(
                                <div
                                  key={`gdiv-${idx}`}
                                  className={`catalog-grid-divider${it.isWebNew ? ' is-web-new' : ''}`}
                                >
                                  {it.label}
                                </div>
                              )
                              return
                            }
                            const imgs = Array.isArray(it.images) ? it.images : []
                            const isNew = isNewBadgeItem(it)
                            cardBuffer.push(
                              <article key={`${sec.id}-card-${it.sno}-${idx}`} className="catalog-p-card">
                                <button
                                  type="button"
                                  className="catalog-p-card-img"
                                  disabled={imgs.length === 0}
                                  aria-label={imgs.length > 0 ? `Zoom image of ${it.name}` : it.name}
                                  onClick={() =>
                                    imgs.length > 0 &&
                                    setLightboxItem({ sectionTitle: sec.title, item: it })
                                  }
                                >
                                  {isNew && <span className="catalog-p-card-badge">New</span>}
                                  {imgs.length > 0 ? (
                                    imgs.map((src, i) => {
                                      const eager = it._renderIdx < 6 && i === 0
                                      return (
                                        <img
                                          key={i}
                                          width={240}
                                          height={240}
                                          src={catalogImg(src, { width: 360, quality: 'good', sharpen: true })}
                                          srcSet={cloudinarySrcSet(src, [240, 360, 480], { quality: 'good' })}
                                          sizes="(max-width: 640px) 46vw, 240px"
                                          alt={it.name}
                                          loading={isPrinting || eager ? 'eager' : 'lazy'}
                                          fetchpriority={eager ? 'high' : undefined}
                                          decoding="async"
                                        />
                                      )
                                    })
                                  ) : (
                                    <span className="catalog-img-empty">No Photo</span>
                                  )}
                                </button>
                                <div className="catalog-p-card-meta">
                                  #{it.sno}
                                  {it.code ? ` · ${it.code}` : ''}
                                </div>
                                <h3 className="catalog-p-card-title">{it.name}</h3>
                                {sec.hasPrice && (it.retail || it.wholesale) && (
                                  <div className="catalog-p-card-prices">
                                    {it.retail && <span className="catalog-price-pill">{it.retail}</span>}
                                    {it.wholesale && <p className="catalog-bulk-note">{it.wholesale}</p>}
                                  </div>
                                )}
                                <div className="catalog-p-card-actions">
                                  {renderItemActions(sec, it)}
                                </div>
                              </article>
                            )
                          })
                          flushCards('end')
                          return blocks
                        })()}
                      </div>
                    )}
                  </section>
                )
              })
            )}

            {hasMoreProducts && (
              <div className="catalog-load-more catalog-no-print" ref={loadMoreRef}>
                <button
                  type="button"
                  className="catalog-btn catalog-btn-enquiry"
                  onClick={() => setVisibleLimit((prev) => prev + BATCH_SIZE)}
                >
                  Load More Products ({totalMatchingProducts - visibleLimit} remaining)
                </button>
              </div>
            )}
          </div>
        )}

        {!loading && !loadError && (
          <footer className="catalog-print-footer">
            Prices subject to market revision. For retail, wholesale &amp; export orders — Hikma
            Exports (Chennai): {BUSINESS.phoneDisplay} · {BUSINESS.email} · {BUSINESS.wholesaleHours} ·{' '}
            https://www.areesperfumes.in/catalog
          </footer>
        )}
      </div>

      {/* ---------- Floating Quick Enquiry Pill ---------- */}
      {cart.length > 0 && (
        <button
          type="button"
          className="catalog-floating-enquiry catalog-no-print"
          onClick={() => setDrawerOpen(true)}
        >
          WhatsApp Enquiry ({cart.length})
        </button>
      )}

      {/* ---------- Product Photo Lightbox (<dialog>) ---------- */}
      <dialog
        ref={lightboxDlg.ref}
        className="catalog-lightbox"
        closedby="any"
        aria-labelledby={lightboxTitleId}
        onClose={closeLightbox}
      >
        {lightboxItem && (
          <div className="catalog-dialog-shell">
            <header className="catalog-dialog-head">
              <div>
                <p className="catalog-dialog-eyebrow">{lightboxItem.sectionTitle}</p>
                <h2 id={lightboxTitleId} className="catalog-dialog-title">
                  {lightboxItem.item.name}
                </h2>
                <p className="catalog-dialog-meta">
                  #{lightboxItem.item.sno}
                  {lightboxItem.item.code ? ` · ${lightboxItem.item.code}` : ''}
                  {lightboxItem.item.retail ? ` · ${lightboxItem.item.retail}` : ''}
                </p>
              </div>
              <button
                type="button"
                className="catalog-dialog-close"
                onClick={lightboxDlg.requestClose}
                aria-label="Close photo preview"
              >
                ×
              </button>
            </header>
            <div className="catalog-lightbox-imgs">
              {(lightboxItem.item.images || []).map((src, idx) => (
                <img
                  key={idx}
                  src={catalogImg(src, { width: 1000, quality: 'best' })}
                  alt={`${lightboxItem.item.name} photo ${idx + 1}`}
                  decoding="async"
                />
              ))}
            </div>
            {lightboxItem.item.wholesale && (
              <p className="catalog-lightbox-wholesale">
                <strong>Wholesale / Pack Info:</strong> {lightboxItem.item.wholesale}
              </p>
            )}
          </div>
        )}
      </dialog>

      {/* ---------- WhatsApp Enquiry Drawer (<dialog>) ---------- */}
      <dialog
        ref={drawerDlg.ref}
        className="catalog-drawer"
        closedby="any"
        aria-labelledby={drawerTitleId}
        onClose={closeDrawer}
      >
        <div className="catalog-dialog-shell">
          <header className="catalog-dialog-head">
            <div>
              <p className="catalog-dialog-eyebrow">Hikma Exports · Trade Desk</p>
              <h2 id={drawerTitleId} className="catalog-dialog-title">
                WhatsApp Order / Enquiry List
              </h2>
            </div>
            <button
              type="button"
              className="catalog-dialog-close"
              onClick={drawerDlg.requestClose}
              aria-label="Close enquiry list"
            >
              ×
            </button>
          </header>

          <div className="catalog-drawer-body">
            {cart.length === 0 ? (
              <p className="catalog-drawer-empty">
                No products added yet. Tap “+ Add Enquiry” on any item in the catalogue sheet to
                build a list and send it directly to our Chennai trade desk on WhatsApp.
              </p>
            ) : (
              <ul className="catalog-drawer-list">
                {cart.map((c) => (
                  <li key={c.key} className="catalog-drawer-item">
                    <div>
                      <p className="catalog-drawer-item-name">{c.name}</p>
                      <p className="catalog-drawer-item-meta">
                        {c.sectionTitle}
                        {c.code ? ` · ${c.code}` : ''}
                        {c.retail ? ` · ${c.retail}` : ''}
                      </p>
                    </div>
                    <button
                      type="button"
                      className="catalog-drawer-remove"
                      onClick={() => removeCartKey(c.key)}
                      aria-label={`Remove ${c.name} from enquiry`}
                    >
                      Remove
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <footer className="catalog-drawer-foot">
            {cart.length > 0 && (
              <button
                type="button"
                className="catalog-btn catalog-btn-outline"
                onClick={() => setCart([])}
              >
                Clear List
              </button>
            )}
            <a
              href={whatsappEnquiryHref}
              target="_blank"
              rel="noopener noreferrer"
              className="catalog-btn catalog-btn-wa"
              onClick={() => trackWhatsAppLead('catalog_enquiry_drawer')}
            >
              Send Enquiry on WhatsApp ({cart.length})
            </a>
          </footer>
        </div>
      </dialog>
    </div>
  )
}
