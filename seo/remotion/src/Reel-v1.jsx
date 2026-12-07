import React from 'react'
import {
  AbsoluteFill,
  Img,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion'

const GOLD = '#d9ad5c'
const CREAM = '#f7ecd9'
const DARK = '#0b0705'

const bg = {
  background: 'radial-gradient(circle at 50% 0%, #3a2415 0%, #170f0a 55%, #0b0705 100%)',
}

const center = {
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  textAlign: 'center',
}

const fade = (local, total, inEnd = 12, outStart = total - 12) => {
  const a = interpolate(local, [0, inEnd], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })
  const b = interpolate(local, [outStart, total], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })
  return Math.min(a, b)
}

const GoldParticles = ({ local }) => {
  const particles = React.useMemo(
    () =>
      Array.from({ length: 34 }, (_, i) => {
        const seed = ((i * 37) % 101) / 101
        return {
          seed,
          x: 90 + seed * 900,
          size: 4 + seed * 9,
          speed: 1.6 + seed * 2.4,
          offset: seed * 1500,
        }
      }),
    []
  )
  return (
    <AbsoluteFill style={{ pointerEvents: 'none', overflow: 'hidden' }}>
      {particles.map((p, i) => {
        const travel = (local * p.speed + p.offset) % 1750
        const y = 1750 - travel
        const opacity = 0.18 + 0.55 * Math.abs(Math.sin((local + p.offset) / 22))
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
              opacity,
              boxShadow: `0 0 ${p.size * 2}px ${GOLD}`,
            }}
          />
        )
      })}
    </AbsoluteFill>
  )
}

const Scene1 = ({ local }) => {
  const opacity = fade(local, 120, 14, 108)
  const scale = interpolate(local, [0, 40], [0.9, 1], { extrapolateRight: 'clamp' })
  return (
    <AbsoluteFill style={{ ...bg, ...center, color: CREAM, opacity }}>
      <div style={{ position: 'absolute', inset: 38, border: `1px solid ${GOLD}55` }} />
      <Img src={staticFile('he-white.png')} style={{ width: 300, opacity: 0.95, marginBottom: 60 }} />
      <div style={{ fontFamily: 'Georgia, serif', fontSize: 86, letterSpacing: 5, color: GOLD, transform: `scale(${scale})` }}>
        HIKMA EXPORTS
      </div>
      <div style={{ fontFamily: 'Georgia, serif', fontSize: 58, marginTop: 18, color: CREAM }}>
        Arees Perfumes
      </div>
      <div style={{ fontFamily: 'Arial, sans-serif', fontSize: 30, letterSpacing: 4, marginTop: 40, color: '#d9c6a5' }}>
        WHOLESALE &amp; EXPORT · CHENNAI, INDIA
      </div>
      <div style={{ width: 180, height: 2, background: GOLD, marginTop: 50 }} />
    </AbsoluteFill>
  )
}

const Scene2 = ({ local }) => {
  const opacity = fade(local, 120, 12, 108)
  const scale = interpolate(local, [0, 118], [1, 1.16], { extrapolateRight: 'clamp' })
  const y = interpolate(local, [0, 118], [26, -26], { extrapolateRight: 'clamp' })
  return (
    <AbsoluteFill style={{ ...bg, ...center, color: CREAM, opacity }}>
      <div style={{ fontFamily: 'Georgia, serif', fontSize: 46, color: GOLD, marginBottom: 34 }}>
        The collection
      </div>
      <div style={{ width: 760, height: 980, overflow: 'hidden', borderRadius: 18, border: `1px solid ${GOLD}66`, background: '#f6efe4' }}>
        <Img
          src={staticFile('maryam-8ml.webp')}
          style={{ width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${scale}) translateY(${y}px)` }}
        />
      </div>
      <div style={{ fontFamily: 'Georgia, serif', fontSize: 54, marginTop: 38 }}>Maryam · 8ml roll-on attar</div>
      <div style={{ fontFamily: 'Arial, sans-serif', fontSize: 30, marginTop: 14, color: '#d9c6a5' }}>
        Alcohol-free perfume oil · Arees house scent
      </div>
    </AbsoluteFill>
  )
}

const Scene3 = ({ local }) => {
  const opacity = fade(local, 120, 12, 108)
  const scale = interpolate(local, [0, 60], [0.94, 1.04], { extrapolateRight: 'clamp' })
  return (
    <AbsoluteFill style={{ ...bg, ...center, color: CREAM, opacity }}>
      <GoldParticles local={local} />
      <div style={{ fontFamily: 'Georgia, serif', fontSize: 46, color: GOLD, marginBottom: 30, zIndex: 2 }}>
        Attar, in every detail
      </div>
      <div style={{ width: 700, height: 900, overflow: 'hidden', borderRadius: 18, border: `1px solid ${GOLD}66`, background: '#f6efe4', zIndex: 2 }}>
        <Img src={staticFile('sandal-8ml.webp')} style={{ width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${scale})` }} />
      </div>
      <div style={{ fontFamily: 'Arial, sans-serif', fontSize: 32, marginTop: 36, zIndex: 2, color: CREAM }}>
        Alcohol-free attars, oud &amp; fragrance oils
      </div>
    </AbsoluteFill>
  )
}

const Benefit = ({ local, delay, children }) => {
  const opacity = interpolate(local, [delay, delay + 12], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })
  const y = interpolate(local, [delay, delay + 12], [24, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })
  return (
    <div style={{ opacity, transform: `translateY(${y}px)`, fontFamily: 'Arial, sans-serif', fontSize: 34, lineHeight: 1.45, marginTop: 22, color: CREAM }}>
      {children}
    </div>
  )
}

const Scene4 = ({ local }) => {
  const opacity = fade(local, 120, 12, 108)
  return (
    <AbsoluteFill style={{ ...bg, color: CREAM, opacity, padding: '110px 90px' }}>
      <div style={{ position: 'absolute', inset: 0, display: 'flex', opacity: 0.1 }}>
        <Img src={staticFile('maryam-8ml.webp')} style={{ width: '25%', height: '100%', objectFit: 'cover' }} />
        <Img src={staticFile('sandal-8ml.webp')} style={{ width: '25%', height: '100%', objectFit: 'cover' }} />
        <Img src={staticFile('zamzam-8ml.webp')} style={{ width: '25%', height: '100%', objectFit: 'cover' }} />
        <Img src={staticFile('noora-bakhoor.webp')} style={{ width: '25%', height: '100%', objectFit: 'cover' }} />
      </div>
      <div style={{ position: 'relative', zIndex: 2 }}>
        <div style={{ fontFamily: 'Georgia, serif', fontSize: 52, color: GOLD, marginBottom: 30 }}>
          Built for retail &amp; trade
        </div>
        <Benefit local={local} delay={10}>Alcohol-free attars, oud &amp; fragrance oils</Benefit>
        <Benefit local={local} delay={24}>6ml &amp; 8ml roll-on attars</Benefit>
        <Benefit local={local} delay={38}>Loose oils from 100 g</Benefit>
        <Benefit local={local} delay={52}>Private label · GST invoice &amp; IEC</Benefit>
        <Benefit local={local} delay={66}>Export: UAE · Singapore · Malaysia · Sri Lanka · Saudi Arabia · Maldives</Benefit>
        <div style={{ fontFamily: 'Georgia, serif', fontSize: 40, marginTop: 54, color: GOLD }}>
          Arees Perfumes by Hikma Exports
        </div>
        <div style={{ fontFamily: 'Arial, sans-serif', fontSize: 28, marginTop: 14, color: '#d9c6a5' }}>
          Retail · Wholesale · Export from Chennai
        </div>
      </div>
    </AbsoluteFill>
  )
}

const Scene5 = ({ local }) => {
  const opacity = fade(local, 120, 14, 108)
  const pulse = 1 + 0.03 * Math.sin(local / 7)
  return (
    <AbsoluteFill style={{ ...bg, ...center, color: CREAM, opacity }}>
      <div style={{ position: 'absolute', inset: 38, border: `1px solid ${GOLD}55` }} />
      <Img src={staticFile('he-white.png')} style={{ width: 300, marginBottom: 46 }} />
      <div style={{ fontFamily: 'Georgia, serif', fontSize: 78, letterSpacing: 4, color: GOLD }}>HIKMA EXPORTS</div>
      <div style={{ fontFamily: 'Georgia, serif', fontSize: 46, marginTop: 12 }}>Arees Perfumes · Dahab</div>
      <div style={{ width: 200, height: 2, background: GOLD, marginTop: 44, marginBottom: 44 }} />
      <div style={{ fontFamily: 'Arial, sans-serif', fontSize: 46, transform: `scale(${pulse})` }}>areesperfumes.in</div>
      <div style={{ fontFamily: 'Arial, sans-serif', fontSize: 34, marginTop: 22, color: '#d9c6a5' }}>
        WhatsApp +91 98407 50467
      </div>
      <div style={{ fontFamily: 'Arial, sans-serif', fontSize: 32, marginTop: 40, color: GOLD }}>
        Enquire now for wholesale &amp; export
      </div>
      <div style={{ fontFamily: 'Arial, sans-serif', fontSize: 26, marginTop: 20, color: '#d9c6a5' }}>
        Chennai, India
      </div>
    </AbsoluteFill>
  )
}

export const AreesReel = () => {
  const frame = useCurrentFrame()
  const { durationInFrames } = useVideoConfig()
  const f = Math.min(frame, durationInFrames - 1)

  let scene = null
  if (f < 120) scene = <Scene1 local={f} />
  else if (f < 240) scene = <Scene2 local={f - 120} />
  else if (f < 360) scene = <Scene3 local={f - 240} />
  else if (f < 480) scene = <Scene4 local={f - 360} />
  else scene = <Scene5 local={f - 480} />

  return (
    <AbsoluteFill style={{ backgroundColor: DARK, fontFamily: 'Arial, sans-serif' }}>
      {scene}
    </AbsoluteFill>
  )
}
