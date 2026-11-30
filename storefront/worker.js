// Cloudflare Workers entry for the storefront.
//
// Static assets are served asset-first (no Worker invocation) except for `/`,
// which is forced through the Worker so the home page keeps its SSR metadata.
// Every non-asset path goes through the shared SEO/API handlers.

import { onRequest } from './functions/_handler.js'

const ADMIN_ASSET_PREFIX = '/admin-assets/'
const ADMIN_HOSTS = new Set([
  'admin3210.areesperfumes.in',
  'admin.areesperfumes.in',
])
const ASSET_PREFIXES = ['/assets/', '/fonts/', ADMIN_ASSET_PREFIX]
const ASSET_EXTENSIONS = /\.(?:webp|png|jpe?g|svg|ico|css|js|map|html|webmanifest)$/i

export function isStaticAsset(pathname) {
  if (!pathname || pathname === '/') return false
  if (pathname === '/BingSiteAuth.xml') return true
  if (ASSET_PREFIXES.some((prefix) => pathname.startsWith(prefix))) return true
  return ASSET_EXTENSIONS.test(pathname)
}

function isAdminPath(pathname) {
  return pathname === '/admin' || pathname.startsWith('/admin/')
}

function isAdminHostRequest(url) {
  if (!ADMIN_HOSTS.has(url.hostname)) return false
  return url.pathname !== '/api' && !url.pathname.startsWith('/api/')
}

function serveAdmin(request, env) {
  const url = new URL(request.url)
  const indexUrl = new URL(`${ADMIN_ASSET_PREFIX}index.html`, url.origin)
  return env.ASSETS.fetch(new Request(indexUrl, { headers: request.headers }))
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url)
    if (isStaticAsset(url.pathname)) {
      return env.ASSETS.fetch(request)
    }
    if (isAdminPath(url.pathname) || isAdminHostRequest(url)) {
      return serveAdmin(request, env)
    }
    return onRequest({ request, env, ctx })
  },

  async scheduled(_event, env, ctx) {
    const request = new Request('https://internal/api/wa-cron', {
      headers: { 'x-wa-cron-auth': env.WA_CRON_SECRET || '' },
    })
    const response = await onRequest({ request, env, ctx })
    if (!response.ok) {
      console.error('[cron] wa-cron failed', response.status, await response.text())
    }
  },
}
