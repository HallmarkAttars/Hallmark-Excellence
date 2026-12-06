// Generate optimized responsive desktop (16:9, 1600x900) and mobile (4:5, 800x1000)
// WebP hero images from the 4 brand-authentic masters in storefront/assets/hero-generated/.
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

// centerX focuses the portrait mobile crop on the right-weighted product cluster.
const JOBS = [
  { name: 'hero-attars', file: 'hero-attars.jpg', centerX: 0.67 },
  { name: 'hero-bakhoor', file: 'hero-bakhoor.jpg', centerX: 0.67 },
  { name: 'hero-luxury-oud', file: 'hero-luxury-oud.jpg', centerX: 0.67 },
  { name: 'hero-wholesale', file: 'hero-wholesale.jpg', centerX: 0.68 },
]

const DESKTOP_W = 1600
const DESKTOP_H = 900
const MOBILE_W = 800
const MOBILE_H = 1000
const MOBILE_AR = MOBILE_W / MOBILE_H

const clamp = (v, min, max) => Math.min(Math.max(v, min), max)
const kb = (bytes) => `${(bytes / 1024).toFixed(1)} KB`

async function run() {
  await mkdir(OUT_DIR, { recursive: true })

  for (const job of JOBS) {
    const srcPath = path.join(SRC_DIR, job.file)
    const desktopOut = path.join(OUT_DIR, `${job.name}.webp`)
    const mobileOut = path.join(OUT_DIR, `${job.name}-mobile.webp`)

    const meta = await sharp(srcPath).metadata()
    const { width, height } = meta

    // 1. Desktop 16:9 WebP (1600x900, sharp + lightweight for LCP)
    const desktopBuf = await sharp(srcPath)
      .resize(DESKTOP_W, DESKTOP_H, { fit: 'cover', position: 'centre' })
      .webp({ quality: 78, effort: 6 })
      .toBuffer()
    await writeFile(desktopOut, desktopBuf)

    // 2. Mobile 4:5 WebP (800x1000, cropped squarely around the product cluster)
    let cropW = Math.round(height * MOBILE_AR)
    let cropH = height
    if (cropW > width) {
      cropW = width
      cropH = Math.round(width / MOBILE_AR)
    }
    const left = clamp(Math.round(width * job.centerX - cropW / 2), 0, width - cropW)
    const top = clamp(Math.round((height - cropH) / 2), 0, height - cropH)

    const mobileBuf = await sharp(srcPath)
      .extract({ left, top, width: cropW, height: cropH })
      .resize(MOBILE_W, MOBILE_H, { fit: 'fill' })
      .webp({ quality: 75, effort: 6 })
      .toBuffer()
    await writeFile(mobileOut, mobileBuf)

    const srcBytes = (await stat(srcPath)).size
    console.log(
      `${job.name}: master ${kb(srcBytes)} -> desktop ${kb(desktopBuf.length)}, mobile ${kb(mobileBuf.length)}`
    )
  }
}

run().catch((err) => {
  console.error(err)
  process.exitCode = 1
})
