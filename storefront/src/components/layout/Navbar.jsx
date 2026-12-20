import { Fragment, useEffect, useMemo, useRef, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { useCart } from '../../context/CartContext'
import { NAV_LINKS } from '../../data/content'
import { IMAGES } from '../../config/assets'
import { sortBrandsByDisplayOrder } from '../../utils/brandOrder'
import { brandPublicSlug } from '../../utils/brandSlug'
import SearchOverlay from './SearchOverlay'
import { WHATSAPP_URL, trackWhatsAppLead } from '../../utils/whatsapp'
import './Navbar.css'

function SearchIcon() {
  return (
    <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
      <circle cx="11" cy="11" r="7" />
      <path d="m20.5 20.5-4-4" />
    </svg>
  )
}

function CartIcon() {
  return (
    <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 8h14l-1.2 11a2 2 0 0 1-2 1.8H8.2a2 2 0 0 1-2-1.8L5 8Z" />
      <path d="M8.5 10V6.5a3.5 3.5 0 0 1 7 0V10" />
    </svg>
  )
}

function WhatsAppIcon() {
  return (
    <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M21 11.5a8.5 8.5 0 0 1-12.4 7.6L3 20l1-5.3A8.5 8.5 0 1 1 21 11.5Z" />
      <path d="M8.8 7.6c.2-.5.4-.5.7-.5h.5c.2 0 .4 0 .6.5s.7 1.7.7 1.8c0 .1 0 .2-.1.4l-.3.5c-.1.2-.3.3-.1.6.4.7 1 1.4 1.8 1.9.5.3.7.3 1-.1l.4-.5c.2-.2.4-.1.6 0l1.5.8c.2.1.4.2.4.3 0 .8-.4 1.5-1.1 1.9-1.7.9-4-.5-5.6-2-1.2-1.2-2.2-2.9-2-4.4 0-.4.1-.8.3-1.2Z" />
    </svg>
  )
}

function ChevronIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="m6 9 6 6 6-6" />
    </svg>
  )
}

function MenuIcon({ open }) {
  return open ? (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
      <path d="M5 5l14 14M19 5 5 19" />
    </svg>
  ) : (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
      <path d="M3.5 6.5h17M3.5 12h17M3.5 17.5h17" />
    </svg>
  )
}

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [dropOpen, setDropOpen] = useState(false)
  const [mobileBrandsOpen, setMobileBrandsOpen] = useState(false)
  const dropRef = useRef(null)
  // The live brand list comes from the shared CartContext fetch of
  // /api/brands (active brands, admin-controlled position) — the same state
  // that drives the footer, cart and bulk pricing, so an Admin rename shows
  // up everywhere and no brand name is ever hard-coded in the header.
  const { itemCount, brands, brandsLoaded } = useCart()
  const sortedBrands = useMemo(() => sortBrandsByDisplayOrder(brands), [brands])
  const location = useLocation()

  // Any brand page highlights the "Brands" dropdown trigger.
  const isBrandActive = location.pathname.startsWith('/brand/')

  // The Brands dropdown / drawer group is anchored right after the Categories
  // link in both the desktop nav and the mobile drawer.
  const BRANDS_AFTER = '/categories'

  // One subtle cart-badge pop whenever the count increases (an item was
  // added). Keying the badge re-runs the CSS pop; decreases and quantity
  // edits don't. The cart itself is untouched — animation only. The ref
  // starts at the mount-time count so a persisted cart never pops on load.
  const prevCount = useRef(itemCount)
  const [badgePop, setBadgePop] = useState(0)
  useEffect(() => {
    if (itemCount > prevCount.current) setBadgePop((k) => k + 1)
    prevCount.current = itemCount
  }, [itemCount])

  // Close the mobile menu and the desktop dropdown whenever the route changes.
  useEffect(() => {
    setMenuOpen(false)
    setDropOpen(false)
    setMobileBrandsOpen(false)
  }, [location.pathname])

  // Close the desktop dropdown on outside click or Escape while it's open.
  useEffect(() => {
    if (!dropOpen) return
    const onDown = (e) => {
      if (dropRef.current && !dropRef.current.contains(e.target)) setDropOpen(false)
    }
    const onKey = (e) => {
      if (e.key === 'Escape') setDropOpen(false)
    }
    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [dropOpen])

  // Lock body scroll while an overlay is open.
  useEffect(() => {
    const lock = menuOpen || searchOpen
    document.body.style.overflow = lock ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [menuOpen, searchOpen])

  // Close the menu with Escape.
  useEffect(() => {
    if (!menuOpen) return
    const onKey = (e) => {
      if (e.key === 'Escape') setMenuOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [menuOpen])

  return (
    <>
      <header className="navbar">
        <div className="container navbar-inner">
          <Link to="/" className="navbar-logo" aria-label="Arees and Dahab — home">
            <img src={IMAGES.logoNav} alt="Arees & Dahab" className="navbar-logo-img" width="200" height="134" decoding="async" fetchpriority="high" />
          </Link>

          <nav className="navbar-nav" aria-label="Main navigation">
            {NAV_LINKS.map((link) => (
              <Fragment key={link.to}>
                <NavLink
                  to={link.to}
                  end={link.end}
                  className={({ isActive }) => `navbar-link ${isActive ? 'is-active' : ''}`}
                >
                  {link.label}
                </NavLink>
                {link.to === BRANDS_AFTER && (
                  <div
                    className={`navbar-drop ${dropOpen ? 'is-open' : ''}`}
                    ref={dropRef}
                    onMouseEnter={() => setDropOpen(true)}
                    onMouseLeave={() => setDropOpen(false)}
                  >
                    <button
                      type="button"
                      className={`navbar-link navbar-drop-trigger ${isBrandActive ? 'is-active' : ''}`}
                      aria-haspopup="true"
                      aria-expanded={dropOpen}
                      onClick={() => setDropOpen((o) => !o)}
                    >
                      Brands
                      <span className="navbar-drop-caret"><ChevronIcon /></span>
                    </button>
                    <div className={`navbar-drop-menu ${dropOpen ? 'is-open' : ''}`}>
                      {sortedBrands.map((brand) => (
                        <NavLink
                          key={brand.slug}
                          to={`/brand/${brandPublicSlug(brand.slug)}`}
                          className={({ isActive }) => `navbar-drop-link ${isActive ? 'is-active' : ''}`}
                          onClick={() => setDropOpen(false)}
                        >
                          {brand.name}
                        </NavLink>
                      ))}
                      {!brandsLoaded && sortedBrands.length === 0 && (
                        <span className="navbar-drop-empty">Loading brands…</span>
                      )}
                      {brandsLoaded && sortedBrands.length === 0 && (
                        <span className="navbar-drop-empty">No brands found</span>
                      )}
                    </div>
                  </div>
                )}
              </Fragment>
            ))}
          </nav>

          <div className="navbar-actions">
            <button
              type="button"
              className="navbar-icon-btn"
              onClick={() => setSearchOpen(true)}
              aria-label="Search products"
              aria-expanded={searchOpen}
            >
              <SearchIcon />
            </button>

            <a
              href={WHATSAPP_URL}
              className="navbar-icon-btn navbar-whatsapp"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Chat with us on WhatsApp"
              onClick={() => trackWhatsAppLead('navbar')}
            >
              <WhatsAppIcon />
            </a>

            <Link to="/cart" className="navbar-icon-btn navbar-cart" aria-label={`Cart, ${itemCount} items`}>
              <CartIcon />
              <span className="navbar-cart-badge-wrap" aria-live="polite">
                {itemCount > 0 && <span key={badgePop} className="navbar-cart-badge cart-badge-pop">{itemCount}</span>}
              </span>
            </Link>

            <button
              type="button"
              className="navbar-icon-btn navbar-toggle"
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((o) => !o)}
            >
              <MenuIcon open={menuOpen} />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile slide-in drawer — mounted only when open to avoid duplicate nav DOM */}
      {menuOpen && (
        <>
          <div
            className="navbar-backdrop is-visible"
            onClick={() => setMenuOpen(false)}
            aria-hidden="true"
          />
          <nav
            className="navbar-drawer is-open"
            aria-label="Mobile navigation"
          >
            <div className="navbar-drawer-head">
              <span className="navbar-drawer-title">Menu</span>
              <button
                type="button"
                className="navbar-icon-btn navbar-drawer-close"
                onClick={() => setMenuOpen(false)}
                aria-label="Close menu"
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
                  <path d="M5 5l14 14M19 5 5 19" />
                </svg>
              </button>
            </div>

            <div className="navbar-drawer-links">
              {NAV_LINKS.map((link) => (
                <Fragment key={link.to}>
                  <NavLink
                    to={link.to}
                    end={link.end}
                    className={({ isActive }) => `navbar-drawer-link ${isActive ? 'is-active' : ''}`}
                    onClick={() => setMenuOpen(false)}
                  >
                    {link.label}
                  </NavLink>
                  {link.to === BRANDS_AFTER && (
                    <div className="navbar-drawer-group">
                      <button
                        type="button"
                        className={`navbar-drawer-trigger ${mobileBrandsOpen ? 'is-open' : ''}`}
                        aria-expanded={mobileBrandsOpen}
                        onClick={() => setMobileBrandsOpen((o) => !o)}
                      >
                        <span>Brands</span>
                        <span className="navbar-drawer-caret"><ChevronIcon /></span>
                      </button>
                      <div className={`navbar-drawer-sublinks ${mobileBrandsOpen ? 'is-open' : ''}`}>
                        {sortedBrands.map((brand) => (
                          <NavLink
                            key={brand.slug}
                            to={`/brand/${brandPublicSlug(brand.slug)}`}
                            className={({ isActive }) => `navbar-drawer-sublink ${isActive ? 'is-active' : ''}`}
                            onClick={() => setMenuOpen(false)}
                          >
                            {brand.name}
                          </NavLink>
                        ))}
                        {!brandsLoaded && sortedBrands.length === 0 && (
                          <span className="navbar-drawer-sublink navbar-drawer-empty">Loading brands…</span>
                        )}
                        {brandsLoaded && sortedBrands.length === 0 && (
                          <span className="navbar-drawer-sublink navbar-drawer-empty">No brands found</span>
                        )}
                      </div>
                    </div>
                  )}
                </Fragment>
              ))}
            </div>
          </nav>
        </>
      )}

      {searchOpen && (
        <SearchOverlay open={searchOpen} onClose={() => setSearchOpen(false)} />
      )}
    </>
  )
}
