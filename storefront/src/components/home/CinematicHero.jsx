import { useState, useEffect, useRef, useMemo } from 'react'
import { Link } from 'react-router-dom'
import { HERO } from '../../data/content'
import { IMAGES } from '../../config/assets'
import { buildHomeHeroImages } from '../../utils/homeHeroImages'
import './Hero.css'
import './CinematicHero.css'

const DEFAULT_DISPLAY_DURATION = 6000 // ~6s display before crossfade starts
const DEFAULT_FADE_DURATION = 1800 // 1.8s smooth crossfade
const MOTION_VARIANTS_COUNT = 6
const MOBILE_MEDIA = '(max-width: 767px)'

const fallbackAlt = 'Arees Perfumes — signature luxury perfume and attar collection'

/**
 * CinematicHero — Luxury perfume cinematic slideshow with Ken Burns camera
 * movement and continuous seamless brand image transitions.
 *
 * Two slide layouts are supported:
 * - photo: the classic full-bleed image
 * - showcase: a framed, uncropped artwork over a blurred copy of the same
 *   image, used for catalogue graphics that contain their own logo and text.
 *
 * @param {Object} props
 * @param {Array<string|Object>} [props.images] - Dynamic image collection
 * @param {number} [props.displayDuration=5500] - Default display duration per slide
 * @param {number} [props.fadeDuration=1800] - Crossfade transition duration
 */
export default function CinematicHero({
  images,
  displayDuration = DEFAULT_DISPLAY_DURATION,
  fadeDuration = DEFAULT_FADE_DURATION,
}) {
  // Normalize images: supports raw URL strings, objects, or the curated fallback
  const slideList = useMemo(() => {
    if (Array.isArray(images) && images.length > 0) {
      return images
        .map((item, index) => {
          if (!item) return null
          if (typeof item === 'string') {
            const isWebp = item.endsWith('.webp')
            return {
              layout: 'photo',
              src: item,
              webp: isWebp ? item : null,
              mobileWebp: null,
              blur: null,
              alt:
                index === 0
                  ? fallbackAlt
                  : `Luxury Perfume & Attar Collection ${index + 1}`,
              brandName: null,
              focus: null,
              mobileFocus: null,
              brightness: 1,
              fit: 'cover',
              mobileFit: 'cover',
              duration: null,
            }
          }
          const fit = item.fit || 'cover'
          return {
            layout: item.layout === 'showcase' ? 'showcase' : 'photo',
            src: item.src || item.url || item.image || item.cover_image_url || '',
            webp:
              item.webp ||
              (typeof item.src === 'string' && item.src.endsWith('.webp') ? item.src : null),
            mobileWebp: item.mobileWebp || null,
            blur: item.blur || null,
            alt:
              item.alt ||
              (index === 0 ? fallbackAlt : 'Luxury Perfume & Attar Collection'),
            brandName: item.brandName || item.name || null,
            shortLabel: item.shortLabel || null,
            kicker: item.kicker || null,
            href: item.href || null,
            focus: item.focus || null,
            mobileFocus: item.mobileFocus || null,
            brightness: item.brightness ?? 1,
            fit,
            mobileFit: item.mobileFit || fit,
            duration: Number.isFinite(item.duration) ? item.duration : null,
          }
        })
        .filter((img) => Boolean(img?.src))
    }

    // Defensive fallback: the same curated product rotation the homepage uses.
    return buildHomeHeroImages()
  }, [images])

  // Fallback safe slide
  const validSlides = slideList.length > 0 ? slideList : [
    {
      layout: 'showcase',
      src: IMAGES.heroBackground,
      webp: IMAGES.heroBackgroundWebp,
      mobileWebp: IMAGES.heroBackgroundMobile,
      blur: '/hero/hero-signature-blur.webp',
      alt: fallbackAlt,
      brandName: 'Arees Perfumes',
      focus: '85% 40%',
      mobileFocus: '50% 42%',
      brightness: 1,
      fit: 'cover',
      mobileFit: 'cover',
      duration: null,
    },
  ]

  const totalSlides = validSlides.length

  // Slide state:
  // - activeSlide: currently visible slide (or newly incoming slide during transition)
  // - outgoingSlide: previous slide fading out underneath (during 1.8s crossfade)
  // - isTransitioning: true while crossfade is active
  const [activeSlide, setActiveSlide] = useState({
    index: 0,
    variant: 0,
    key: 'slide-0-0',
  })
  const [outgoingSlide, setOutgoingSlide] = useState(null)
  const [isTransitioning, setIsTransitioning] = useState(false)
  const [slideDirection, setSlideDirection] = useState('next')
  // Paused while the user hovers or focuses the hero, so the slide they are
  // reading never advances underneath them.
  const [isPaused, setIsPaused] = useState(false)
  const touchStartXRef = useRef(null)
  const [isMobileViewport, setIsMobileViewport] = useState(
    () =>
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia(MOBILE_MEDIA).matches
  )

  // Track mobile viewport so crossfade length + preload behaviour can be
  // tuned cheaply on small screens (no CSS reflow, just timer math).
  useEffect(() => {
    if (typeof window.matchMedia !== 'function') return
    const mq = window.matchMedia(MOBILE_MEDIA)
    const handler = (e) => setIsMobileViewport(Boolean(e.matches))
    mq?.addEventListener?.('change', handler)
    return () => mq?.removeEventListener?.('change', handler)
  }, [])

  // Shorter crossfade on mobile: the fade-in animation is capped to 1000ms so
  // large full-bleed layers spend less time composited mid-transition.
  const effectiveFadeDuration = isMobileViewport
    ? Math.min(fadeDuration, 1000)
    : fadeDuration

  const stepCounterRef = useRef(0)
  const activeLayout = validSlides[activeSlide.index]?.layout || 'photo'
  const activeDuration =
    validSlides[activeSlide.index]?.duration ?? displayDuration

  // Preload upcoming images in the background after initial render settles.
  // On mobile only the immediate next slide is preloaded and only well after
  // first paint — the 76–117KB hero assets never compete with LCP bandwidth.
  useEffect(() => {
    if (totalSlides <= 1) return
    const nextIdx = (activeSlide.index + 1) % totalSlides
    const nextNextIdx = (activeSlide.index + 2) % totalSlides

    const preload = (slide) => {
      if (!slide) return
      const targetSrc =
        (isMobileViewport && slide.mobileWebp) || slide.webp || slide.src
      if (targetSrc && typeof window !== 'undefined' && typeof Image !== 'undefined') {
        const img = new Image()
        img.fetchPriority = 'low'
        img.src = targetSrc
      }
      if (!isMobileViewport && slide.blur && typeof window !== 'undefined' && typeof Image !== 'undefined') {
        const img = new Image()
        img.fetchPriority = 'low'
        img.src = slide.blur
      }
    }

    const timer = setTimeout(
      () => {
        preload(validSlides[nextIdx])
        if (!isMobileViewport && totalSlides > 2) {
          preload(validSlides[nextNextIdx])
        }
      },
      isMobileViewport ? 5000 : 2500
    )

    return () => clearTimeout(timer)
  }, [activeSlide.index, totalSlides, validSlides, isMobileViewport])

  // Clean up outgoing slide after crossfade completes (effectiveFadeDuration)
  useEffect(() => {
    if (!outgoingSlide) return
    const timer = setTimeout(() => {
      setOutgoingSlide(null)
      setIsTransitioning(false)
    }, effectiveFadeDuration)

    return () => clearTimeout(timer)
  }, [outgoingSlide, effectiveFadeDuration])

  // Schedule next slide transition after this slide's display duration
  useEffect(() => {
    if (totalSlides <= 1 || isPaused) return

    const timer = setTimeout(() => {
      stepCounterRef.current += 1
      const nextIndex = (activeSlide.index + 1) % totalSlides
      const nextVariant = (activeSlide.variant + 1) % MOTION_VARIANTS_COUNT
      const nextKey = `slide-${nextIndex}-${stepCounterRef.current}`

      setSlideDirection('next')
      setOutgoingSlide(activeSlide)
      setIsTransitioning(true)
      setActiveSlide({
        index: nextIndex,
        variant: nextVariant,
        key: nextKey,
      })
    }, activeDuration)

    return () => clearTimeout(timer)
  }, [activeSlide, activeDuration, totalSlides, isPaused])

  // Manual navigation from the arrows / dots / swipe. Computes slide direction
  // so moving forward glides from right-to-left and moving backward reverses.
  const goTo = (index, forcedDirection = null) => {
    if (totalSlides <= 1) return
    const target = ((index % totalSlides) + totalSlides) % totalSlides
    if (target === activeSlide.index) return
    const direction =
      forcedDirection ||
      (index < activeSlide.index ? 'prev' : 'next')
    stepCounterRef.current += 1
    setSlideDirection(direction)
    setOutgoingSlide(activeSlide)
    setIsTransitioning(true)
    setActiveSlide({
      index: target,
      variant: (activeSlide.variant + 1) % MOTION_VARIANTS_COUNT,
      key: `slide-${target}-${stepCounterRef.current}`,
    })
  }

  const handleTouchStart = (e) => {
    touchStartXRef.current = e.touches?.[0]?.clientX ?? null
  }

  const handleTouchEnd = (e) => {
    const startX = touchStartXRef.current
    touchStartXRef.current = null
    if (startX == null || totalSlides <= 1) return
    const endX = e.changedTouches?.[0]?.clientX
    if (endX == null) return
    const delta = endX - startX
    if (Math.abs(delta) < 45) return
    if (delta < 0) goTo(activeSlide.index + 1, 'next')
    else goTo(activeSlide.index - 1, 'prev')
  }

  const activeSlideData = validSlides[activeSlide.index] || validSlides[0]
  const activeHref = activeSlideData?.href || null
  const activeLinkLabel = activeSlideData?.brandName
    ? `Shop ${activeSlideData.brandName}`
    : 'Shop this collection'

  const motionClassFor = (slideIndex, variant) => {
    const slide = validSlides[slideIndex]
    if (slide?.layout === 'showcase') return 'cinematic-motion-static'
    return totalSlides > 1
      ? `cinematic-motion-${variant}`
      : 'cinematic-motion-single'
  }

  // Render individual slide media
  const renderSlideMedia = (slideIndex, isFirst = false) => {
    const slide = validSlides[slideIndex] || validSlides[0]
    const imageStyle = {
      '--hero-focus': slide.focus || 'center',
      '--hero-mobile-focus': slide.mobileFocus || slide.focus || 'center 38%',
      '--hero-image-brightness': slide.brightness ?? 1,
      '--hero-art-fit': slide.fit || 'contain',
      '--hero-mobile-art-fit': slide.mobileFit || slide.fit || 'contain',
    }

    if (slide.layout === 'showcase') {
      return (
        <div className="cinematic-showcase">
          <img
            className="cinematic-showcase-backdrop"
            fetchpriority="low"
            src={slide.blur || slide.src}
            alt=""
            aria-hidden="true"
            decoding="async"
          />
          <div className="cinematic-showcase-panel">
            <picture className="cinematic-showcase-picture">
              {slide.mobileWebp && (
                <source media={MOBILE_MEDIA} type="image/webp" srcSet={slide.mobileWebp} />
              )}
              {slide.webp && <source type="image/webp" srcSet={slide.webp} />}
              <img
                src={slide.src}
                alt={slide.alt || fallbackAlt}
                className={`cinematic-showcase-art cinematic-showcase-art--${
                  slide.fit === 'cover' ? 'cover' : 'contain'
                } cinematic-showcase-art--mobile-${
                  slide.mobileFit === 'cover' ? 'cover' : 'contain'
                }`}
                style={imageStyle}
                fetchpriority={isFirst ? 'high' : undefined}
                decoding="async"
              />
            </picture>
          </div>
        </div>
      )
    }

    return (
      <picture className="hero-picture cinematic-hero-picture">
        {slide.mobileWebp && (
          <source media={MOBILE_MEDIA} type="image/webp" srcSet={slide.mobileWebp} />
        )}
        {slide.webp && <source type="image/webp" srcSet={slide.webp} />}
        <img
          src={slide.src}
          alt={slide.alt || fallbackAlt}
          width={1600}
          height={900}
          className="hero-img hero-bg cinematic-hero-img"
          style={imageStyle}
          fetchpriority={isFirst ? 'high' : 'low'}
          decoding="async"
        />
      </picture>
    )
  }

  return (
    <section
      className={`hero hero--${activeLayout}${isPaused ? ' hero--paused' : ''}`}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocus={() => setIsPaused(true)}
      onBlur={() => setIsPaused(false)}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* Background image layer: contains the continuous cinematic slideshow */}
      <div className="hero-background-layer">
        {/* Outgoing slide: glides out softly underneath during directional transition */}
        {outgoingSlide && (
          <div
            key={outgoingSlide.key}
            className={`cinematic-hero-slide cinematic-hero-slide--outgoing cinematic-hero-slide--outgoing-${slideDirection}`}
            style={{ '--fade-duration': `${effectiveFadeDuration}ms` }}
          >
            <div
              className={`cinematic-hero-media ${motionClassFor(
                outgoingSlide.index,
                outgoingSlide.variant
              )}`}
            >
              {renderSlideMedia(outgoingSlide.index)}
            </div>
          </div>
        )}

        {/* Active / incoming slide */}
        <div
          key={activeSlide.key}
          className={`cinematic-hero-slide cinematic-hero-slide--active ${
            isTransitioning
              ? `cinematic-hero-slide--incoming cinematic-hero-slide--incoming-${slideDirection}`
              : ''
          }`}
          style={{ '--fade-duration': `${effectiveFadeDuration}ms` }}
        >
          <div
            className={`cinematic-hero-media ${motionClassFor(
              activeSlide.index,
              activeSlide.variant
            )}`}
          >
            {renderSlideMedia(
              activeSlide.index,
              activeSlide.index === 0 && !outgoingSlide
            )}
          </div>
        </div>
      </div>

      {/* Dark cinematic overlay: above images, below text/buttons */}
      <div className="hero-overlay" aria-hidden="true" />

      {/* Fixed hero content */}
      <div className="hero-content">
        {HERO.eyebrow && (
          <p className="hero-eyebrow hero-reveal hero-reveal-0" aria-hidden="true">
            {HERO.eyebrow}
          </p>
        )}
        <h1 className="hero-title hero-reveal hero-reveal-1">
          {HERO.title.map((line, i) => (
            <span key={`${line}-${i}`}>
              {line}
              {i < HERO.title.length - 1 && <br />}
            </span>
          ))}
        </h1>
        <p className="hero-tagline hero-reveal hero-reveal-2">{HERO.subtitle}</p>
        {activeSlideData?.kicker && (
          <p
            key={`kicker-${activeSlide.index}`}
            className="hero-slide-kicker"
            aria-live="polite"
          >
            <span className="hero-slide-counter">
              {String(activeSlide.index + 1).padStart(2, '0')} / {String(totalSlides).padStart(2, '0')}
            </span>
            <span className="hero-slide-kicker-text">{activeSlideData.kicker}</span>
          </p>
        )}
        <div className="hero-actions hero-reveal hero-reveal-3">
          <Link to={HERO.primaryCta.to} className="btn hero-btn hero-btn-primary">
            {HERO.primaryCta.label}
            <span className="hero-btn-arrow" aria-hidden="true">→</span>
          </Link>
          <Link to={HERO.secondaryCta.to} className="btn hero-btn hero-btn-secondary">
            {HERO.secondaryCta.label}
            <span className="hero-btn-arrow" aria-hidden="true">→</span>
          </Link>
        </div>
      </div>

      {/* Whole-slide link (Ajmal-style): the artwork itself is clickable.
          Sits above the image but below the copy/controls; the copy column
          ignores pointer events except its own buttons (see Hero.css). Placed
          after the copy so keyboard focus reaches the CTAs first. */}
      {activeHref && (
        <Link
          to={activeHref}
          className="hero-slide-link"
          aria-label={activeLinkLabel}
        />
      )}

      {/* Slide controls — architectural bottom dock (desktop) & slim bar below image (mobile) */}
      {totalSlides > 1 && (
        <nav className="hero-nav" aria-label="Hero slides">
          <div className="hero-nav-inner">
            <div className="hero-dots">
              {validSlides.map((slide, i) => {
                const isActive = i === activeSlide.index
                return (
                  <button
                    key={`dot-${slide.src || i}`}
                    type="button"
                    className={`hero-dot${slide.shortLabel ? ' hero-dot--labeled' : ''} ${isActive ? 'is-active' : ''}`}
                    aria-label={`Go to slide ${i + 1}`}
                    aria-current={isActive ? 'true' : undefined}
                    onClick={() => goTo(i)}
                    style={isActive ? { '--slide-duration': `${activeDuration}ms` } : undefined}
                  >
                    <span className="hero-dot-track" aria-hidden="true">
                      {isActive && (
                        <span
                          key={`prog-${activeSlide.key}`}
                          className="hero-dot-progress"
                        />
                      )}
                    </span>
                    {slide.shortLabel && (
                      <span className="hero-dot-label">
                        <span className="hero-dot-num">{String(i + 1).padStart(2, '0')}</span>
                        <span className="hero-dot-name">{slide.shortLabel}</span>
                      </span>
                    )}
                  </button>
                )
              })}
            </div>
            <div className="hero-nav-controls">
              <span className="hero-nav-status" aria-hidden="true">
                <span className="hero-nav-badge">
                  {String(activeSlide.index + 1).padStart(2, '0')}
                  <span className="hero-nav-status-sep">/</span>
                  {String(totalSlides).padStart(2, '0')}
                </span>
                {activeSlideData?.shortLabel && (
                  <span key={`mob-name-${activeSlide.index}`} className="hero-nav-active-name">
                    {activeSlideData.shortLabel}
                  </span>
                )}
              </span>
              <div className="hero-nav-arrows">
                <button
                  type="button"
                  className="hero-arrow hero-arrow--prev"
                  aria-label="Previous slide"
                  onClick={() => goTo(activeSlide.index - 1, 'prev')}
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="m15 18-6-6 6-6" />
                  </svg>
                </button>
                <button
                  type="button"
                  className="hero-arrow hero-arrow--next"
                  aria-label="Next slide"
                  onClick={() => goTo(activeSlide.index + 1, 'next')}
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="m9 18 6-6-6-6" />
                  </svg>
                </button>
              </div>
            </div>
          </div>
        </nav>
      )}
    </section>
  )
}
