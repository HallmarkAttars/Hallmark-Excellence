import React from 'react'
import {
  AbsoluteFill,
  Img,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion'

const GOLD = '#d4af37'
const SOFT = '#ecd078'
const EMBER = '#e2703a'
const IVORY = '#f5efe4'
const MUTED = '#c3b392'
const DARK = '#0b0a08'

const MARCELLUS = 'Marcellus, Georgia, serif'
const CORMORANT = 'Cormorant Garamond, Georgia, serif'
const JOST = 'Jost, Arial, sans-serif'

const FontFaces = () => (
  <style>{`
    @font-face{font-family:'Marcellus';src:url('${staticFile('fonts/marcellus-400.woff2')}') format('woff2');font-weight:400;font-display:block}
    @font-face{font-family:'Cormorant Garamond';src:url('${staticFile('fonts/cormorant-500.woff2')}') format('woff2');font-style:normal;font-weight:500;font-display:block}
    @font-face{font-family:'Cormorant Garamond';src:url('${staticFile('fonts/cormorant-italic-500.woff2')}') format('woff2');font-style:italic;font-weight:500;font-display:block}
    @font-face{font-family:'Jost';src:url('${staticFile('fonts/jost-variable.woff2')}') format('woff2');font-weight:300 600;font-display:block}
  `}</style>
)

const baseBg = {
  background: 'radial-gradient(circle at 50% 0%, #241b10 0%, #14100a 52%, #080705 100%)',
}

const safe = {
  position: 'absolute',
  left: 72,
  right: 72,
  top: 285,
  bottom: 690,
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  textAlign: 'center',
}

const reveal = (local, at, dur = 14) =>
  interpolate(local, [at, at + dur], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })

const fadeOut = (local, total, start = total - 14) =>
  interpolate(local, [start, total], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })

const grainUri = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2'/%3E%3C/filter%3E%3Crect width='160' height='160' filter='url(%23n)'/%3E%3C/svg%3E")`

const Texture = ({ local }) => {
  const dx = Math.sin(local / 38) * 60
  const dy = Math.cos(local / 44) * 45
  return (
    <AbsoluteFill style={{ pointerEvents: 'none', overflow: 'hidden' }}>
      <div style={{ position: 'absolute', left: -260 + dx, top: -260 + dy, width: 900, height: 900, borderRadius: '50%', background: 'radial-gradient(circle,rgba(212,175,55,.17),rgba(226,112,58,.05) 55%,transparent 72%)', filter: 'blur(90px)' }} />
      <div style={{ position: 'absolute', right: -300 - dx, bottom: -300 - dy, width: 860, height: 860, borderRadius: '50%', background: 'radial-gradient(circle,rgba(226,112,58,.12),rgba(212,175,55,.04) 55%,transparent 72%)', filter: 'blur(90px)' }} />
      <div style={{ position: 'absolute', inset: 0, backgroundImage: grainUri, opacity: 0.07, mixBlendMode: 'overlay' }} />
      <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at center, transparent 42%, rgba(0,0,0,.62) 100%)' }} />
    </AbsoluteFill>
  )
}

const PhotoStack = ({ local, photos, zoom = 0.08, drift = 0.03 }) => {
  const n = photos.length
  const hold = 120 / n
  return (
    <AbsoluteFill style={{ overflow: 'hidden' }}>
      {photos.map((src, i) => {
        const start = i * hold
        const o = i === 0 ? 1 : interpolate(local, [start - 8, start + 10, start + hold + 4], [0, 1, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })
        const s = interpolate(local, [start, start + hold], [1, 1 + zoom], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })
        const x = interpolate(local, [start, start + hold], [-drift * 100, drift * 100], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })
        const tilt = i % 2 === 0 ? -0.6 : 0.7
        return (
          <Img
            key={src}
            src={staticFile(src)}
            style={{
              position: 'absolute', inset: 0,
              width: '100%', height: '100%', objectFit: 'cover',
              opacity: o,
              transform: `scale(${s}) translateX(${x}px) rotate(${tilt}deg)`,
              filter: 'sepia(.2) saturate(.82) contrast(1.1) brightness(.7)',
            }}
          />
        )
      })}
      <AbsoluteFill style={{ background: 'linear-gradient(180deg,rgba(8,7,5,.9) 0%,rgba(8,7,5,.78) 38%,rgba(8,7,5,.82) 62%,rgba(8,7,5,.95) 100%)' }} />
    </AbsoluteFill>
  )
}

const LightSweep = ({ local }) => {
  const x = interpolate(local, [0, 120], [-1000, 1500], { extrapolateRight: 'clamp' })
  return (
    <AbsoluteFill style={{ pointerEvents: 'none', overflow: 'hidden' }}>
      <div style={{ position: 'absolute', top: -200, bottom: -200, width: 620, left: x, transform: 'rotate(14deg)', background: 'linear-gradient(100deg,transparent 0%,rgba(236,208,120,.16) 50%,transparent 100%)', filter: 'blur(18px)' }} />
    </AbsoluteFill>
  )
}

const GoldDust = ({ local, count = 34 }) => {
  const dots = React.useMemo(
    () => Array.from({ length: count }, (_, i) => {
      const seed = ((i * 47) % 101) / 101
      return { seed, x: 70 + seed * 940, size: 3 + seed * 9, speed: 1.2 + seed * 2.4, offset: seed * 1700 }
    }), [count])
  return (
    <AbsoluteFill style={{ pointerEvents: 'none', overflow: 'hidden' }}>
      {dots.map((p, i) => {
        const travel = (local * p.speed + p.offset) % 1850
        return (
          <div key={i} style={{
            position: 'absolute', left: p.x, top: 1850 - travel,
            width: p.size, height: p.size, borderRadius: '50%',
            background: SOFT,
            opacity: 0.16 + 0.45 * Math.abs(Math.sin((local + p.offset) / 21)),
            boxShadow: `0 0 ${p.size * 2.2}px ${GOLD}`,
          }} />
        )
      })}
    </AbsoluteFill>
  )
}

const Chip = ({ children, opacity = 1 }) => (
  <div style={{
    opacity, fontFamily: JOST, fontWeight: 500, fontSize: 24, letterSpacing: 6,
    color: SOFT, textTransform: 'uppercase', marginBottom: 26,
  }}>{children}</div>
)

const Pill = ({ children, opacity = 1 }) => (
  <div style={{
    opacity, background: 'rgba(8,7,5,.74)', border: `1px solid ${GOLD}55`,
    borderRadius: 999, padding: '12px 26px', color: IVORY,
    fontFamily: JOST, fontWeight: 400, fontSize: 29, letterSpacing: 0.4,
  }}>{children}</div>
)

// 0–4s — frame-one hook, then brand reveal.
const Scene1 = ({ local }) => {
  const brand = reveal(local, 38, 16)
  const s = interpolate(local, [0, 16], [1.07, 1], { extrapolateRight: 'clamp' })
  return (
    <AbsoluteFill style={{ ...baseBg, opacity: fadeOut(local, 120, 106) }}>
      <PhotoStack local={local} photos={['maryam-8ml.webp', 'sandal-8ml.webp']} zoom={0.05} drift={0.02} />
      <Texture local={local} />
      <div style={safe}>
        <div style={{ fontFamily: JOST, fontWeight: 600, fontSize: 104, lineHeight: 1.02, letterSpacing: -3, color: IVORY, transform: `scale(${s})` }}>ATTAR.</div>
        <div style={{ fontFamily: JOST, fontWeight: 600, fontSize: 100, lineHeight: 1.05, letterSpacing: -3, color: SOFT }}>ALCOHOL-FREE.</div>
        <div style={{ opacity: brand, display: 'flex', flexDirection: 'column', alignItems: 'center', marginTop: 34 }}>
          <Img src={staticFile('he-white.png')} style={{ width: 190, marginBottom: 20 }} />
          <div style={{ fontFamily: MARCELLUS, fontSize: 50, color: IVORY }}>Hikma Exports</div>
          <div style={{ fontFamily: CORMORANT, fontStyle: 'italic', fontSize: 38, color: SOFT, marginTop: 8 }}>Arees Perfumes · Chennai</div>
        </div>
      </div>
      <LightSweep local={local} />
    </AbsoluteFill>
  )
}

// 4–8s — product hero, two-photo crossfade, editorial caption.
const Scene2 = ({ local }) => {
  const cap = reveal(local, 26, 14)
  return (
    <AbsoluteFill style={{ ...baseBg, opacity: fadeOut(local, 120, 106) }}>
      <PhotoStack local={local} photos={['maryam-8ml.webp', 'litchi-8ml.webp']} zoom={0.1} drift={0.05} />
      <Texture local={local} />
      <div style={safe}>
        <Chip opacity={reveal(local, 4, 10)}>01 / The collection</Chip>
        <div style={{ fontFamily: MARCELLUS, fontSize: 58, color: IVORY, lineHeight: 1.15 }}>Maryam · Litchi</div>
        <div style={{ fontFamily: CORMORANT, fontStyle: 'italic', fontSize: 42, color: SOFT, marginTop: 10 }}>8ml roll-on attars</div>
        <div style={{ opacity: cap, fontFamily: JOST, fontSize: 28, color: MUTED, marginTop: 26, lineHeight: 1.5 }}>
          Alcohol-free perfume oils · Arees house scents
        </div>
      </div>
      <LightSweep local={local} />
    </AbsoluteFill>
  )
}

// 8–12s — attar close-up, gold dust, soft texture line.
const Scene3 = ({ local }) => {
  return (
    <AbsoluteFill style={{ ...baseBg, opacity: fadeOut(local, 120, 106) }}>
      <PhotoStack local={local} photos={['sandal-8ml.webp', 'zamzam-8ml.webp']} zoom={0.12} drift={0.04} />
      <Texture local={local} />
      <GoldDust local={local} count={46} />
      <div style={safe}>
        <Chip opacity={reveal(local, 3, 10)}>02 / The craft</Chip>
        <div style={{ fontFamily: MARCELLUS, fontSize: 56, color: IVORY }}>Attar, in every detail</div>
        <div style={{ fontFamily: CORMORANT, fontStyle: 'italic', fontSize: 40, color: SOFT, marginTop: 12 }}>sandalwood · cream · warm musk</div>
        <div style={{ fontFamily: JOST, fontSize: 27, color: MUTED, marginTop: 26 }}>Alcohol-free attars, oud &amp; fragrance oils</div>
      </div>
    </AbsoluteFill>
  )
}

const Stat = ({ local, delay, big, small }) => {
  const o = reveal(local, delay, 12)
  return (
    <div style={{ opacity: o, fontFamily: JOST, fontWeight: 600, fontSize: 60, color: SOFT, lineHeight: 1 }}>
      {big}
      <div style={{ fontFamily: JOST, fontWeight: 400, fontSize: 24, color: MUTED, marginTop: 10, letterSpacing: 1.5 }}>{small}</div>
    </div>
  )
}

// 12–16s — trade proof points, irregular reveals.
const Scene4 = ({ local }) => {
  const exports = reveal(local, 58, 14)
  return (
    <AbsoluteFill style={{ ...baseBg, opacity: fadeOut(local, 120, 106) }}>
      <PhotoStack local={local} photos={['noora-bakhoor.webp', 'CAT-0099.webp', 'CAT-0094.webp']} zoom={0.07} drift={0.03} />
      <Texture local={local} />
      <div style={safe}>
        <Chip opacity={reveal(local, 2, 10)}>Built for trade</Chip>
        <div style={{ display: 'flex', justifyContent: 'center', gap: 38 }}>
          <Stat local={local} delay={10} big="100g" small="LOOSE OILS FROM" />
          <Stat local={local} delay={24} big="6 / 8ml" small="ROLL-ON PACKS" />
          <Stat local={local} delay={36} big="IEC" small="EXPORT DOCS" />
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14, marginTop: 38 }}>
          <Pill opacity={reveal(local, 42, 12)}>Alcohol-free attars, oud &amp; fragrance oils</Pill>
          <Pill opacity={reveal(local, 50, 12)}>Private label · GST invoice · written quotations</Pill>
        </div>
        <div style={{ opacity: exports, fontFamily: JOST, fontSize: 26, color: MUTED, marginTop: 26, lineHeight: 1.5 }}>
          Export: UAE · Singapore · Malaysia · Sri Lanka · Saudi Arabia · Maldives
        </div>
      </div>
    </AbsoluteFill>
  )
}

// 16–20s — closing card, website, WhatsApp and social handles inside safe zone.
const Scene5 = ({ local }) => {
  const pulse = 1 + 0.02 * Math.sin(local / 6)
  const links = reveal(local, 20, 14)
  return (
    <AbsoluteFill style={{ ...baseBg, opacity: fadeOut(local, 120, 108) }}>
      <PhotoStack local={local} photos={['maryam-8ml.webp', 'noora-bakhoor.webp']} zoom={0.05} drift={0.02} />
      <Texture local={local} />
      <div style={{ position: 'absolute', inset: 42, border: `1px solid ${GOLD}44` }} />
      <div style={safe}>
        <Img src={staticFile('he-white.png')} style={{ width: 200, marginBottom: 18 }} />
        <div style={{ fontFamily: MARCELLUS, fontSize: 62, color: SOFT, lineHeight: 1.1 }}>Hikma Exports</div>
        <div style={{ fontFamily: JOST, fontSize: 26, letterSpacing: 4, color: MUTED, marginTop: 10 }}>AREES PERFUMES · DAHAB</div>
        <div style={{ width: 180, height: 1, background: GOLD, margin: '26px 0' }} />
        <div style={{ fontFamily: JOST, fontWeight: 600, fontSize: 52, color: IVORY, transform: `scale(${pulse})` }}>areesperfumes.in</div>
        <div style={{ fontFamily: JOST, fontSize: 28, color: MUTED, marginTop: 14 }}>WhatsApp +91 98407 50467</div>
        <div style={{ opacity: links, display: 'flex', flexDirection: 'column', alignItems: 'center', marginTop: 20 }}>
          <div style={{ fontFamily: JOST, fontSize: 27, color: SOFT }}>Instagram @hikma_exports</div>
          <div style={{ fontFamily: JOST, fontSize: 25, color: MUTED, marginTop: 8 }}>LinkedIn · Reddit · Facebook · Google</div>
        </div>
        <div style={{ fontFamily: CORMORANT, fontStyle: 'italic', fontSize: 34, color: SOFT, marginTop: 20 }}>Enquire for wholesale &amp; export</div>
        <div style={{ fontFamily: JOST, fontSize: 22, color: MUTED, marginTop: 8 }}>Chennai, India · Full links in bio</div>
      </div>
      <LightSweep local={local} />
    </AbsoluteFill>
  )
}

export const AreesReelLinks = () => {
  const frame = useCurrentFrame()
  const { durationInFrames } = useVideoConfig()
  const f = Math.min(frame, durationInFrames - 1)
  const wrap = (child) => (
    <AbsoluteFill style={{ background: DARK, fontFamily: JOST }}>
      <FontFaces />
      {child}
    </AbsoluteFill>
  )
  if (f < 120) return wrap(<Scene1 local={f} />)
  if (f < 240) return wrap(<Scene2 local={f - 120} />)
  if (f < 360) return wrap(<Scene3 local={f - 240} />)
  if (f < 480) return wrap(<Scene4 local={f - 360} />)
  return wrap(<Scene5 local={f - 480} />)
}
