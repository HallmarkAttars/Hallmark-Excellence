// Generate optimized responsive desktop (16:9, 1600x900) and mobile (16:10, 960x600)
// WebP hero images from the 4 brand-authentic masters in storefront/assets/hero-generated/.
//
// Desktop (1600x900): ensures the product trio sits cleanly in the right 55%
// with generous breathing room on both the left (typography zone) and far right.
// Mobile (960x600, 16:10): frames all 3 featured products edge-to-edge without
// clipping any bottle or box.
//
// Run:  node scripts/optimize-hero-generated.mjs
// Requires: sharp (devDependency).

import sharp from 'sharp'
import { stat, writeFile, mkdir } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..')
const SRC_DIR = path.join(ROOT, 'assets', 'hero-generated')
const OUT_DIR = path.join(ROOT, 'public', 'hero')
// Increment whenever hero images change so browsers & Cloudflare edge POPs
// (which cache /*.webp for 30 days) fetch the updated artwork immediately.
const ASSET_VERSION = 'v2'

const JOBS = [
  {
    name: 'hero-attars',
    file: 'hero-attars.jpg',
    // Shift the studio trio cleanly into the right ~60% with a 32px right
    // breathing margin on 1600x900, while giving mobile an edge-to-edge 16:10 crop.
    desktopStage: { srcLeftFrac: 0.21, destLeft: 530, destWidth: 1038, bgHex: '#110E0B' },
    mobileCrop: { leftFrac: 0.22, widthFrac: 0.78, topFrac: 0.08, heightFrac: 0.90 },
  },
  { name: 'hero-bakhoor', file: 'hero-bakhoor.jpg', centerX: 0.66, widthFrac: 0.72 },
  { name: 'hero-luxury-oud', file: 'hero-luxury-oud.jpg', centerX: 0.67, widthFrac: 0.72 },
  { name: 'hero-wholesale', file: 'hero-wholesale.jpg', centerX: 0.68, widthFrac: 0.72 },
]

const DESKTOP_W = 1600
const DESKTOP_H = 900
const MOBILE_W = 960
const MOBILE_H = 600
const MOBILE_AR = MOBILE_W / MOBILE_H

const clamp = (v, min, max) => Math.min(Math.max(v, min), max)
const kb = (bytes) => `${(bytes / 1024).toFixed(1)} KB`

async function buildDesktop(srcPath, meta, job) {
  if (!job.desktopStage) {
    return sharp(srcPath)
      .resize(DESKTOP_W, DESKTOP_H, { fit: 'cover', position: 'centre' })
      .webp({ quality: 78, effort: 6 })
      .toBuffer()
  }

  const { srcLeftFrac, destLeft, destWidth, bgHex } = job.desktopStage
  const extractLeft = Math.round(meta.width * srcLeftFrac)
  const extractWidth = meta.width - extractLeft
  const scaledHeight = Math.min(
    DESKTOP_H,
    Math.round((destWidth / extractWidth) * meta.height)
  )
  // Ground pedestals cleanly at the bottom edge of the 16:9 frame (no floating seam)
  const topOffset = DESKTOP_H - scaledHeight

  const subjectPng = await sharp(srcPath)
    .extract({ left: extractLeft, top: 0, width: extractWidth, height: meta.height })
    .resize(destWidth, scaledHeight, { fit: 'fill' })
    .png()
    .toBuffer()

  // Smooth horizontal left & subtle right feather + subtle top feather into #110E0B
  const leftMask = Buffer.from(
    `<svg width="${destWidth}" height="${scaledHeight}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="h" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="white" stop-opacity="0"/>
          <stop offset="14%" stop-color="white" stop-opacity="1"/>
          <stop offset="96%" stop-color="white" stop-opacity="1"/>
          <stop offset="100%" stop-color="white" stop-opacity="0"/>
        </linearGradient>
      </defs>
      <rect width="${destWidth}" height="${scaledHeight}" fill="url(#h)"/>
    </svg>`
  )
  const topMask = Buffer.from(
    `<svg width="${destWidth}" height="${scaledHeight}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="v" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="white" stop-opacity="0"/>
          <stop offset="12%" stop-color="white" stop-opacity="1"/>
          <stop offset="100%" stop-color="white" stop-opacity="1"/>
        </linearGradient>
      </defs>
      <rect width="${destWidth}" height="${scaledHeight}" fill="url(#v)"/>
    </svg>`
  )

  const featheredSubject = await sharp(subjectPng)
    .composite([{ input: leftMask, blend: 'dest-in' }])
    .png()
    .toBuffer()
  const fullyFeathered = await sharp(featheredSubject)
    .composite([{ input: topMask, blend: 'dest-in' }])
    .png()
    .toBuffer()

  const canvasSvg = Buffer.from(
    `<svg width="${DESKTOP_W}" height="${DESKTOP_H}" xmlns="http://www.w3.org/2000/svg">
      <rect width="${DESKTOP_W}" height="${DESKTOP_H}" fill="${bgHex}"/>
    </svg>`
  )

  return sharp(canvasSvg)
    .composite([{ input: fullyFeathered, left: destLeft, top: topOffset }])
    .webp({ quality: 79, effort: 6 })
    .toBuffer()
}

async function buildMobile(srcPath, meta, job) {
  const { width, height } = meta
  if (job.mobileCrop) {
    const left = Math.round(width * job.mobileCrop.leftFrac)
    const cropW = Math.min(width - left, Math.round(width * job.mobileCrop.widthFrac))
    const cropH = Math.min(height, Math.round(cropW / MOBILE_AR))
    const top = clamp(Math.round(height * job.mobileCrop.topFrac), 0, height - cropH)
    return sharp(srcPath)
      .extract({ left, top, width: cropW, height: cropH })
      .resize(MOBILE_W, MOBILE_H, { fit: 'fill' })
      .webp({ quality: 78, effort: 6 })
      .toBuffer()
  }

  let cropW = Math.round(width * (job.widthFrac || 0.72))
  let cropH = Math.round(cropW / MOBILE_AR)
  if (cropH > height) {
    cropH = height
    cropW = Math.round(cropH * MOBILE_AR)
  }
  const left = clamp(Math.round(width * job.centerX - cropW / 2), 0, width - cropW)
  const top = clamp(Math.round((height - cropH) / 2), 0, height - cropH)

  return sharp(srcPath)
    .extract({ left, top, width: cropW, height: cropH })
    .resize(MOBILE_W, MOBILE_H, { fit: 'fill' })
    .webp({ quality: 76, effort: 6 })
    .toBuffer()
}

async function run() {
  await mkdir(OUT_DIR, { recursive: true })

  for (const job of JOBS) {
    const srcPath = path.join(SRC_DIR, job.file)
    const desktopOut = path.join(OUT_DIR, `${job.name}-${ASSET_VERSION}.webp`)
    const mobileOut = path.join(OUT_DIR, `${job.name}-${ASSET_VERSION}-mobile.webp`)
    // Keep unversioned legacy filenames updated too so briefly-cached HTML never 404s.
    const legacyDesktopOut = path.join(OUT_DIR, `${job.name}.webp`)
    const legacyMobileOut = path.join(OUT_DIR, `${job.name}-mobile.webp`)

    const meta = await sharp(srcPath).metadata()
    const desktopBuf = await buildDesktop(srcPath, meta, job)
    const mobileBuf = await buildMobile(srcPath, meta, job)

    await writeFile(desktopOut, desktopBuf)
    await writeFile(mobileOut, mobileBuf)
    await writeFile(legacyDesktopOut, desktopBuf)
    await writeFile(legacyMobileOut, mobileBuf)

    const srcBytes = (await stat(srcPath)).size
    console.log(
      `${job.name}-${ASSET_VERSION}: master ${kb(srcBytes)} -> desktop ${kb(desktopBuf.length)}, mobile ${kb(mobileBuf.length)}`
    )
  }
}

run().catch((err) => {
  console.error(err)
  process.exitCode = 1
})
