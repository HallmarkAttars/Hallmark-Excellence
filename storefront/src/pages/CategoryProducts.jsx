import { useEffect, useMemo, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import ProductGrid from '../components/product/ProductGrid'
import FilterSortControl from '../components/filter/FilterSortControl'
import Pagination from '../components/ui/Pagination'
import usePagination from '../hooks/usePagination'
import useResponsivePageSize from '../hooks/useResponsivePageSize'
import { getCategoryBySlug, getProductsByCategory } from '../services/mockApi'
import SEO from '../components/seo/SEO'
import { buildCategorySeo } from '../utils/seo'
import { normalizeCategorySlug } from '../utils/categorySlug'
import { getCategoryContent } from '../data/categoryContent'
import { cloudinarySrc, cloudinarySrcSet } from '../utils/productImage'
import './CategoryProducts.css'

export default function CategoryProducts() {
  const { slug } = useParams()
  const canonicalSlug = normalizeCategorySlug(slug)
  const [searchParams, setSearchParams] = useSearchParams()
  const [category, setCategory] = useState(null)
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [reloadKey, setReloadKey] = useState(0)
  // Brand filter within this category (products carry brand_id/brand_name)
  // + client-side sort — same state shape as the Shop/Brand pages.
  const [brandFilter, setBrandFilter] = useState('all')
  const [sort, setSort] = useState('default')

  useEffect(() => {
    setLoading(true)
    setError(null)
    setBrandFilter('all')
    setSort('default')
    Promise.all([getCategoryBySlug(slug), getProductsByCategory(slug)])
      .then(([cat, prods]) => {
        setCategory(cat)
        setProducts(prods)
        setLoading(false)
      })
      .catch((err) => {
        setError(err.message || 'Failed to load products.')
        setLoading(false)
      })
  }, [slug, reloadKey])

  // Unique brands already present in the loaded products (no extra query).
  const brands = useMemo(() => {
    const seen = new Map()
    products.forEach((p) => {
      if (p.brand_id && p.brand_name && !seen.has(p.brand_id)) {
        seen.set(p.brand_id, { id: p.brand_id, name: p.brand_name })
      }
    })
    return Array.from(seen.values())
  }, [products])

  // Client-side filter + sort over the loaded array (same logic as Shop).
  // 'default' (Featured) keeps the existing product order untouched.
  const visibleProducts = useMemo(() => {
    let list = [...products]
    if (brandFilter !== 'all') list = list.filter((p) => p.brand_id === brandFilter)
    if (sort === 'newest') list.sort((a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0))
    if (sort === 'price-asc') list.sort((a, b) => a.price - b.price)
    if (sort === 'price-desc') list.sort((a, b) => b.price - a.price)
    if (sort === 'name-asc') list.sort((a, b) => a.name.localeCompare(b.name))
    if (sort === 'name-desc') list.sort((a, b) => b.name.localeCompare(a.name))
    return list
  }, [products, brandFilter, sort])

  // Client-side pagination over the filtered results: FILTER → SORT →
  // PAGINATE → render (only the current page's products are rendered).
  // Phones use a smaller page size so they render fewer cards and load fewer
  // images. The page lives in the URL (?page=N) and the category slug stays in
  // the path, so /categories/attar?page=2 always shows Attar page 2. Changing
  // the brand filter or sort resets to page 1.
  const pageSize = useResponsivePageSize()
  const {
    items: pageProducts,
    totalPages,
    currentPage,
    goToPage,
    resetToFirstPage,
  } = usePagination(searchParams, setSearchParams, visibleProducts, {
    scrollAnchorId: 'category-product-grid',
    loading,
    error,
    pageSize,
  })

  // Active-state badge on the combined control — purely presentational.
  const activeCount = (brandFilter !== 'all' ? 1 : 0) + (sort !== 'default' ? 1 : 0)

  const { title: seoTitle, description: seoDesc, introDesc, schema } = buildCategorySeo(category, slug, { products })
  const editorial = category ? getCategoryContent(category) : null
  const categoryImage = category?.image || null
  const categoryHeroSrc = categoryImage ? cloudinarySrc(categoryImage, { width: 520 }) : null
  const categoryHeroSrcSet = categoryImage ? cloudinarySrcSet(categoryImage, [300, 500, 800]) : undefined

  return (
    <div className="category-page">
      <SEO
        title={seoTitle}
        description={seoDesc}
        canonical={`/categories/${canonicalSlug}`}
        robots={error || (!loading && products.length === 0) ? 'noindex,follow' : 'index,follow'}
        schema={schema}
      />
      {/* Premium category header — back link + large serif title */}
      <header className={`category-hero${categoryImage ? ' category-hero--with-image' : ''}`}>
        <div className="category-hero-inner">
          <div className="category-hero-head">
            <Link to="/categories" className="category-hero-back">
              <span className="category-hero-back-arrow" aria-hidden="true">←</span> All Categories
            </Link>
            <h1>{category ? category.name : 'Category'}</h1>
          </div>
          {categoryImage && (
            <div className="category-hero-media" aria-hidden="true">
              <img
                className="category-hero-media-fill"
                src={categoryHeroSrc}
                alt=""
                aria-hidden="true"
                decoding="async"
              />
              <img
                className="category-hero-media-img"
                src={categoryHeroSrc}
                srcSet={categoryHeroSrcSet}
                sizes="(max-width: 767px) 104px, (max-width: 1023px) 200px, 260px"
                alt=""
                loading="eager"
                fetchPriority="high"
                decoding="async"
              />
            </div>
          )}
          <div className="category-hero-body">
            {introDesc && <p className="category-hero-desc">{introDesc}</p>}
            {(slug === '1' || slug === '10') && (
              <p className="category-wholesale-link">
                Buying in bulk? <Link to="/wholesale">Request wholesale pricing</Link> or{' '}
                <Link to="/hikma-exports">explore export support</Link>.
              </p>
            )}
            <span className="category-hero-rule" aria-hidden="true" />
          </div>
        </div>
      </header>

      <div className="container category-body">
        {/* Combined FILTER & SORT control — same premium component as the
            Brand pages. LEFT-aligned with the product grid (alignment is
            fixed inside the shared component). The brand-filter and sort
            state above are the only source of truth; this component only
            presents them (mobile bottom sheet / desktop popover). */}
        <div className="category-toolbar">
          <FilterSortControl
            key={slug}
            filterLabel="Brand"
            allLabel="All Brands"
            filterOptions={brands}
            filterValue={brandFilter}
            onFilterChange={(id) => {
              setBrandFilter((cur) => (cur === id ? 'all' : id))
              // A changed filter means a new result set — reset to page 1.
              resetToFirstPage()
            }}
            sortValue={sort}
            onSortChange={(value) => {
              setSort(value)
              // A changed sort reorders the results — reset to page 1.
              resetToFirstPage()
            }}
            activeCount={activeCount}
            resultCount={loading ? undefined : visibleProducts.length}
          />
        </div>

        <div id="category-product-grid" className="category-grid-anchor">
          <ProductGrid
            products={pageProducts}
            loading={loading}
            error={error}
            onRetry={() => setReloadKey((k) => k + 1)}
            emptyMessage="No products in this category yet."
          />
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={goToPage}
          />
        </div>

        {/* Editorial deep-dive below the grid. Mirrors the crawlable block
            rendered by api/meta.js buildCategoryBodyHtml so crawlers and
            users read the same copy. Additive: unknown categories render
            nothing. */}
        {editorial && (
          <section className="category-editorial" aria-label={`More about ${category.name}`}>
            {(editorial.sections || []).map((section) => (
              <article key={section.heading} className="category-editorial-block">
                <h2>{section.heading}</h2>
                {section.paragraphs.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </article>
            ))}
            {(editorial.relatedGuides || []).length > 0 && (
              <p className="category-editorial-links">
                {editorial.relatedGuides.map((link) => (
                  <Link key={link.to} to={link.to}>
                    {link.label}
                  </Link>
                ))}
              </p>
            )}
          </section>
        )}
      </div>
    </div>
  )
}
