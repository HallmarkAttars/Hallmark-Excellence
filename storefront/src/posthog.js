// Lazy PostHog loader: keeps the ~150-250 KB posthog-js SDK completely out of
// the initial entry bundle and off the LCP/TBT critical path (matching the
// deferred GA4 and Seorce loaders in index.html). Any events fired before the
// SDK finishes loading are queued and replayed in order once initialized.

const apiKey = import.meta.env.VITE_POSTHOG_KEY
const apiHost = import.meta.env.VITE_POSTHOG_HOST

let client = null
let loading = false
const pendingQueue = []

function loadPostHog() {
  if (client || loading || !apiKey || !apiHost || typeof window === 'undefined') return
  loading = true
  import('posthog-js')
    .then(({ default: ph }) => {
      ph.init(apiKey, {
        api_host: apiHost,
        defaults: '2026-08-30',
        logs: {
          serviceName: 'perfume-storefront',
          environment: import.meta.env.MODE,
        },
        capture_exceptions: {
          capture_unhandled_errors: true,
          capture_unhandled_rejections: true,
          capture_console_errors: false,
        },
      })
      client = ph
      if (ph.logger?.info) {
        ph.logger.info('storefront client initialized', {
          runtime: 'browser',
          environment: import.meta.env.MODE,
        })
      }
      while (pendingQueue.length > 0) {
        const [method, args] = pendingQueue.shift()
        if (typeof client[method] === 'function') {
          client[method](...args)
        }
      }
    })
    .catch(() => {
      loading = false
    })
}

if (!apiKey || !apiHost) {
  if (import.meta.env.DEV) {
    if (!apiKey) {
      console.error('VITE_POSTHOG_KEY variable required by PostHog is missing or un-configured, this causes events to be silently missed. This error stops appearing once VITE_POSTHOG_KEY is configured')
    }
    if (!apiHost) {
      console.error('VITE_POSTHOG_HOST variable required by PostHog is missing or un-configured, this causes events to be silently missed. This error stops appearing once VITE_POSTHOG_HOST is configured')
    }
  }
} else if (typeof window !== 'undefined') {
  const schedule = () => {
    if (typeof window.requestIdleCallback === 'function') {
      window.requestIdleCallback(loadPostHog, { timeout: 3000 })
    } else {
      setTimeout(loadPostHog, 1500)
    }
  }
  if (document.readyState === 'complete') schedule()
  else window.addEventListener('load', schedule, { once: true })
}

function enqueueOrCall(method, args) {
  if (client && typeof client[method] === 'function') {
    return client[method](...args)
  }
  if (apiKey && apiHost) {
    pendingQueue.push([method, args])
  }
  return undefined
}

const posthog = {
  capture: (...args) => enqueueOrCall('capture', args),
  identify: (...args) => enqueueOrCall('identify', args),
  reset: (...args) => enqueueOrCall('reset', args),
  opt_in_capturing: (...args) => enqueueOrCall('opt_in_capturing', args),
  opt_out_capturing: (...args) => enqueueOrCall('opt_out_capturing', args),
}

export default posthog
