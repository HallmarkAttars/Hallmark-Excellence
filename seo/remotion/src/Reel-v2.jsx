import React from 'react'
import {
  AbsoluteFill,
  Img,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion'

const GOLD = '#e3b866'
const CREAM = '#fbf1df'
const MUTED = '#d9c6a5'
const DARK = '#0b0705'
const DISPLAY = 'Georgia, "Times New Roman", serif'
const HEAVY = '"Arial Black", Arial, sans-serif'
const SANS = 'Arial, Helvetica, sans-serif'

const baseBg = {
  background: 'radial-gradient(circle at 50% 0%, #3a2415 0%, #170f0a 58%, #0b0705 100%)',
}

// Keep all key text inside Reels safe zone: top 14%, bottom 35%, sides 6%.
const safe = {
  position: 'absolute',
  left: 70,
  right: 70,
  top: 290,
  bottom: 690,
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  textAlign: 'center',
}

const fadeOut = (local, total, start = total - 14) =>
  interpolate(local, [start, total], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })

const reveal = (local, at, dur = 12) =>
  interpolate(local, [at, at + dur], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })

const Backdrop = ({ src, local, opacity = 0.22, zoom = 0.06 }) => {
  const scale = interpolate(local, [0, 120], [1, 1 + zoom], { extrapolateRight: 'clamp' })
  return (
    <AbsoluteFill style={{ overflow: 'hidden' }}>
      <Img
        src={staticFile(src)}
        style={{ width: '100%', height: '100%', objectFit: 'cover', opacity, transform: `scale(${scale})` }}
      />
      <AbsoluteFill style={{ background: 'linear-gradient(180deg, rgba(11,7,5,.9) 0%, rgba(11,7,5,.72) 45%, rgba(11,7,5,.96) 100%)' }} />
    </AbsoluteFill>
  )
}

const LightSweep = ({ local }) => {
  const x = interpolate(local, [0, 120], [-900, 1400], { extrapolateRight: 'clamp' })
  return (
    <AbsoluteFill style={{ pointerEvents: 'none', overflow: 'hidden' }}>
      <div
        style={{
          position: 'absolute',
          top: 0,
          bottom: 0,
          width: 700,
          left: x,
          background: 'linear-gradient(100deg, transparent 0%, rgba(227,184,102,.20) 50%, transparent 100%)',
          transform: 'rotate(12deg)',
        }}
      />
    </AbsoluteFill>
  )
}

const GoldDust = ({ local, count = 42 }) => {
  const dots = React.useMemo(
    () =>
      Array.from({ length: count }, (_, i) => {
        const seed = ((i * 53) % 101) / 101
        return { seed, x: 80 + seed * 920, size: 4 + seed * 10, speed: 1.4 + seed * 2.6, offset: seed * 1600 }
      }),
    [count]
  )
  return (
    <AbsoluteFill style={{ pointerEvents: 'none', overflow: 'hidden' }}>
      {dots.map((p, i) => {
        const travel = (local * p.speed + p.offset) % 1800
        const y = 1800 - travel
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: p.x,
              top: y,
              width: p.size,
              height: p.size,
              borderRadius: '50%',
              background: GOLD,
              opacity: 0.2 + 0.55 * Math.abs(Math.sin((local + p.offset) / 20)),
              boxShadow: `0 0 ${p.size * 2.5}px ${GOLD}`,
            }}
          />
        )
      })}
    </AbsoluteFill>
  )
}

const Pill = ({ children, style }) => (
  <div
    style={{
      background: 'rgba(11,7,5,.78)',
      border: `1px solid ${GOLD}66`,
      borderRadius: 10,
      padding: '16px 28px',
      color: CREAM,
      fontFamily: SANS,
      fontSize: 32,
      ...style,
    }}
  >
    {children}
  </div>
)

// 0–4s: short on-screen hook from frame one, then brand reveal.
const Scene1 = ({ local }) => {
  const brand = reveal(local, 42, 16)
  const scale = interpolate(local, [0, 18], [1.06, 1], { extrapolateRight: 'clamp' })
  return (
    <AbsoluteFill style={{ ...baseBg, opacity: fadeOut(local, 120, 106) }}>
      <Backdrop src="maryam-8ml.webp" local={local} opacity={0.16} />
      <div style={safe}>
        <div style={{ fontFamily: HEAVY, fontSize: 104, lineHeight: 1.02, letterSpacing: -2, color: CREAM, transform: `scale(${scale})` }}>
          ATTAR.
        </div>
        <div style={{ fontFamily: HEAVY, fontSize: 104, lineHeight: 1.02, letterSpacing: -2, color: GOLD }}>
          ALCOHOL-FREE.
        </div>
        <div style={{ opacity: brand, display: 'flex', flexDirection: 'column', alignItems: 'center', marginTop: 46 }}>
          <Img src={staticFile('he-white.png')} style={{ width: 210, marginBottom: 26 }} />
          <div style={{ fontFamily: DISPLAY, fontSize: 48, color: CREAM }}>Hikma Exports</div>
          <div style={{ fontFamily: SANS, fontSize: 28, letterSpacing: 3, color: MUTED, marginTop: 12 }}>
            AREES PERFUMES · CHENNAI
          </div>
        </div>
      </div>
    </AbsoluteFill>
  )
}

// 4–8s: product hero, warm light sweep, slow push-in.
const Scene2 = ({ local }) => {
  const scale = interpolate(local, [0, 118], [1, 1.14], { extrapolateRight: 'clamp' })
  const cap = reveal(local, 16, 14)
  return (
    <AbsoluteFill style={{ ...baseBg, opacity: fadeOut(local, 120, 106) }}>
      <Backdrop src="maryam-8ml.webp" local={local} opacity={0.1} />
      <div style={safe}>
        <div style={{ fontFamily: HEAVY, fontSize: 46, letterSpacing: 4, color: GOLD, marginBottom: 26 }}>01 / THE RANGE</div>
        <div style={{ width: 720, height: 700, borderRadius: 20, overflow: 'hidden', border: `1px solid ${GOLD}55`, background: '#f6efe4' }}>
          <Img src={staticFile('maryam-8ml.webp')} style={{ width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${scale})` }} />
        </div>
        <div style={{ fontFamily: DISPLAY, fontSize: 46, color: CREAM, marginTop: 26 }}>Maryam · 8ml roll-on attar</div>
        <div style={{ opacity: cap, fontFamily: SANS, fontSize: 28, color: MUTED, marginTop: 10 }}>
          Alcohol-free perfume oil · Arees house scent
        </div>
      </div>
      <LightSweep local={local} />
    </AbsoluteFill>
  )
}

// 8–12s: attar bottle, gold particles, texture cue.
const Scene3 = ({ local }) => {
  const scale = interpolate(local, [0, 70], [0.95, 1.05], { extrapolateRight: 'clamp' })
  return (
    <AbsoluteFill style={{ ...baseBg, opacity: fadeOut(local, 120, 106) }}>
      <GoldDust local={local} />
      <div style={safe}>
        <div style={{ fontFamily: HEAVY, fontSize: 46, letterSpacing: 4, color: GOLD, marginBottom: 24 }}>02 / THE CRAFT</div>
        <div style={{ width: 660, height: 660, borderRadius: 20, overflow: 'hidden', border: `1px solid ${GOLD}55`, background: '#f6efe4' }}>
          <Img src={staticFile('sandal-8ml.webp')} style={{ width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${scale})` }} />
        </div>
        <div style={{ fontFamily: SANS, fontSize: 30, color: CREAM, marginTop: 24 }}>Sandalwood · cream · warm musk</div>
        <div style={{ fontFamily: SANS, fontSize: 26, color: MUTED, marginTop: 8 }}>Attar, in every detail</div>
      </div>
    </AbsoluteFill>
  )
}

const Stat = ({ local, delay, big, small }) => {
  const o = reveal(local, delay, 12)
  return (
    <div style={{ opacity: o, fontFamily: HEAVY, fontSize: 58, color: GOLD, lineHeight: 1 }}>
      {big}
      <div style={{ fontFamily: SANS, fontSize: 26, color: MUTED, marginTop: 8, letterSpacing: 1 }}>{small}</div>
    </div>
  )
}

// 12–16s: proof points, big numbers, no paragraph on screen.
const Scene4 = ({ local }) => {
  const exports = reveal(local, 62, 14)
  return (
    <AbsoluteFill style={{ ...baseBg, opacity: fadeOut(local, 120, 106) }}>
      <Backdrop src="noora-bakhoor.webp" local={local} opacity={0.12} />
      <div style={safe}>
        <div style={{ fontFamily: HEAVY, fontSize: 48, letterSpacing: 3, color: GOLD, marginBottom: 34 }}>BUILT FOR TRADE</div>
        <div style={{ display: 'flex', justifyContent: 'center', gap: 34 }}>
          <Stat local={local} delay={8} big="100g" small="LOOSE OILS FROM" />
          <Stat local={local} delay={20} big="6 / 8ml" small="ROLL-ON ATTARS" />
          <Stat local={local} delay={32} big="IEC" small="EXPORT DOCUMENTS" />
        </div>
        <div style={{ marginTop: 40, display: 'flex', flexDirection: 'column', gap: 16 }}>
          <Pill style={{ opacity: reveal(local, 44, 12) }}>Alcohol-free attars, oud &amp; fragrance oils</Pill>
          <Pill style={{ opacity: reveal(local, 52, 12) }}>Private label · GST invoice · written quotations</Pill>
        </div>
        <div style={{ opacity: exports, fontFamily: SANS, fontSize: 26, color: MUTED, marginTop: 28, lineHeight: 1.5 }}>
          Export: UAE · Singapore · Malaysia · Sri Lanka · Saudi Arabia · Maldives
        </div>
      </div>
    </AbsoluteFill>
  )
}

// 16–20s: logo, website, WhatsApp, clear CTA — inside safe zone.
const Scene5 = ({ local }) => {
  const pulse = 1 + 0.025 * Math.sin(local / 6)
  return (
    <AbsoluteFill style={{ ...baseBg, opacity: fadeOut(local, 120, 108) }}>
      <Backdrop src="maryam-8ml.webp" local={local} opacity={0.1} />
      <div style={{ position: 'absolute', inset: 40, border: `1px solid ${GOLD}55` }} />
      <div style={safe}>
        <Img src={staticFile('he-white.png')} style={{ width: 240, marginBottom: 24 }} />
        <div style={{ fontFamily: DISPLAY, fontSize: 68, color: GOLD, lineHeight: 1.1 }}>Hikma Exports</div>
        <div style={{ fontFamily: SANS, fontSize: 30, letterSpacing: 3, color: MUTED, marginTop: 12 }}>AREES PERFUMES · DAHAB</div>
        <div style={{ width: 180, height: 2, background: GOLD, margin: '34px 0' }} />
        <div style={{ fontFamily: HEAVY, fontSize: 56, color: CREAM, transform: `scale(${pulse})` }}>areesperfumes.in</div>
        <div style={{ fontFamily: SANS, fontSize: 30, color: MUTED, marginTop: 18 }}>WhatsApp +91 98407 50467</div>
        <div style={{ fontFamily: SANS, fontSize: 30, color: GOLD, marginTop: 30 }}>Enquire for wholesale &amp; export</div>
        <div style={{ fontFamily: SANS, fontSize: 24, color: MUTED, marginTop: 12 }}>Chennai, India</div>
      </div>
    </AbsoluteFill>
  )
}

export const AreesReel = () => {
  const frame = useCurrentFrame()
  const { durationInFrames } = useVideoConfig()
  const f = Math.min(frame, durationInFrames - 1)

  if (f < 120) return <AbsoluteFill style={{ background: DARK }}><Scene1 local={f} /></AbsoluteFill>
  if (f < 240) return <AbsoluteFill style={{ background: DARK }}><Scene2 local={f - 120} /></AbsoluteFill>
  if (f < 360) return <AbsoluteFill style={{ background: DARK }}><Scene3 local={f - 240} /></AbsoluteFill>
  if (f < 480) return <AbsoluteFill style={{ background: DARK }}><Scene4 local={f - 360} /></AbsoluteFill>
  return <AbsoluteFill style={{ background: DARK }}><Scene5 local={f - 480} /></AbsoluteFill>
}
