import { Suspense, lazy, useEffect } from 'react'
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom'
import { CartProvider } from './context/CartContext'
import { ToastProvider } from './context/ToastContext'
import Navbar from './components/layout/Navbar'
import AnnouncementBar from './components/layout/AnnouncementBar'
import Footer from './components/layout/Footer'
import StickyWhatsApp from './components/ui/StickyWhatsApp'
import BackToTop from './components/ui/BackToTop'
import MobileBottomNav from './components/layout/MobileBottomNav'
import ErrorBoundary from './components/ui/ErrorBoundary'
import CatalogOutageNotice from './components/ui/CatalogOutageNotice'

// Route-level code splitting: each page ships as its own chunk and is only
// downloaded when its route is visited. The first visit to a route shows the
// minimal Suspense fallback for a few ms while the chunk loads (cached
// afterwards), so the initial bundle stays lean — only the app shell + the
// current page's code are ever fetched.
import Home from './pages/Home'
const Shop = lazy(() => import('./pages/Shop'))
const Categories = lazy(() => import('./pages/Categories'))
const CategoryProducts = lazy(() => import('./pages/CategoryProducts'))
const Brands = lazy(() => import('./pages/Brands'))
const BrandProducts = lazy(() => import('./pages/BrandProducts'))
const ProductDetail = lazy(() => import('./pages/ProductDetail'))
const About = lazy(() => import('./pages/About'))
const Contact = lazy(() => import('./pages/Contact'))
const Cart = lazy(() => import('./pages/Cart'))
const TrackOrder = lazy(() => import('./pages/TrackOrder'))
const ViewOrder = lazy(() => import('./pages/ViewOrder'))
const Wholesale = lazy(() => import('./pages/Wholesale'))
const HikmaExports = lazy(() => import('./pages/HikmaExports'))
const Catalog = lazy(() => import('./pages/Catalog'))
const Retail = lazy(() => import('./pages/Retail'))
const SouthIndia = lazy(() => import('./pages/SouthIndia'))
const Guides = lazy(() => import('./pages/Guides'))
const GuideArticle = lazy(() => import('./pages/GuideArticle'))
const LegalPage = lazy(() => import('./pages/LegalPage'))
const NotFound = lazy(() => import('./pages/NotFound'))

// Scroll the window back to the top on every route change — the single scroll
// handler for the app. Checkout must always open at the top, never inheriting
// the previous page's scroll position or a stale hash.
function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    if (typeof window !== 'undefined' && typeof window.scrollTo === 'function') {
      try {
        window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
      } catch {
        window.scrollTo(0, 0)
      }
    }
  }, [pathname])
  return null
}

// Minimal fallback while a lazy route chunk loads on first visit. Just a
// centered line of text — the page-fade transition + skeletons take over as
// soon as the page mounts.
function RouteFallback() {
  return (
    <div className="route-loading" role="status" aria-live="polite">
      Loading…
    </div>
  )
}

// Smooth next-page transition on every route change:
//   1. A subtle brushed-gold top progress bar sweeps across the viewport on
//      navigation for immediate tactile feedback.
//   2. `.page-fade` runs an entrance fade + gentle upward glide using
//      `animation-fill-mode: backwards` (NOT `both`/`forwards`), so once the
//      320ms transition completes NO `transform` remains on the wrapper —
//      preserving `position: fixed` descendants like the sticky mobile Add-to-
//      Cart bar, drawers and Quick View. Reduced-motion users get instant swap.
function PageContent() {
  const { pathname } = useLocation()
  return (
    <main id="main-content">
      <div key={`bar-${pathname}`} className="route-transition-bar" aria-hidden="true" />
      <div key={pathname} className="page-fade">
        <Suspense fallback={<RouteFallback />}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/shop" element={<Shop />} />
            <Route path="/categories" element={<Categories />} />
            <Route path="/categories/:slug" element={<CategoryProducts />} />
            <Route path="/brands" element={<Brands />} />
            <Route path="/brand/:slug" element={<BrandProducts />} />
            <Route path="/product/:id" element={<ProductDetail />} />
            <Route path="/about" element={<About />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/checkout" element={<Contact />} />
            <Route path="/wholesale" element={<Wholesale />} />
            <Route path="/wholesale-attars" element={<Wholesale />} />
            <Route path="/hikma-exports" element={<HikmaExports />} />
            <Route path="/catalog" element={<Catalog />} />
            <Route path="/retail" element={<Retail />} />
            <Route path="/retail-attars" element={<Retail />} />
            <Route path="/attar-perfume-shop-south-india" element={<SouthIndia />} />
            <Route path="/south-india" element={<SouthIndia />} />
            <Route path="/guides" element={<Guides />} />
            <Route path="/guides/:slug" element={<GuideArticle />} />
            <Route path="/privacy-policy" element={<LegalPage slug="privacy-policy" />} />
            <Route path="/terms" element={<LegalPage slug="terms" />} />
            <Route path="/shipping-returns" element={<LegalPage slug="shipping-returns" />} />
            <Route path="/cart" element={<Cart />} />
            <Route path="/track-order" element={<TrackOrder />} />
            <Route path="/view-order" element={<ViewOrder />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </div>
    </main>
  )
}

export default function App() {
  return (
    <ErrorBoundary>
      <CartProvider>
        <ToastProvider>
          <BrowserRouter>
            <ScrollToTop />
            <a href="#main-content" className="skip-link">Skip to main content</a>
            <AnnouncementBar />
            <Navbar />
            <CatalogOutageNotice />
            <PageContent />
            <Footer />
            {/* Floating WhatsApp contact — rendered once at the storefront
                root so it appears on every customer-facing page. The admin app
                is a separate build, so it never appears there. */}
            <StickyWhatsApp />
            {/* Floating back-to-top — root-level like the WhatsApp button;
                only appears after scrolling, so short pages never show it. */}
            <BackToTop />
            {/* Mobile Fixed Bottom Navigation — rendered once at the storefront
                root, displays on mobile/tablet breakpoints (<1025px) */}
            <MobileBottomNav />
          </BrowserRouter>
        </ToastProvider>
      </CartProvider>
    </ErrorBoundary>
  )
}
