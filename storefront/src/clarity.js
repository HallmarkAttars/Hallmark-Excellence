// Lazy Microsoft Clarity loader: keeps @microsoft/clarity off the initial
// LCP/TBT critical path (matching posthog.js). Calls made before load are
// queued and replayed once Clarity.init(projectId) runs.

const projectId = import.meta.env.VITE_CLARITY_PROJECT_ID

let client = null
let loading = false
const pendingQueue = []

export function loadClarity(id = projectId) {
  if (client || loading || !id || typeof window === 'undefined') return
  loading = true
  import('@microsoft/clarity')
    .then(({ default: Clarity }) => {
      Clarity.init(id)
      client = Clarity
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

if (!projectId) {
  if (import.meta.env.DEV) {
    console.warn('VITE_CLARITY_PROJECT_ID is not set; Microsoft Clarity is disabled.')
  }
} else if (typeof window !== 'undefined') {
  const schedule = () => {
    if (typeof window.requestIdleCallback === 'function') {
      window.requestIdleCallback(() => loadClarity(projectId), { timeout: 3000 })
    } else {
      setTimeout(() => loadClarity(projectId), 1500)
    }
  }
  if (document.readyState === 'complete') schedule()
  else window.addEventListener('load', schedule, { once: true })
}

function enqueueOrCall(method, args) {
  if (client && typeof client[method] === 'function') {
    return client[method](...args)
  }
  if (projectId) {
    pendingQueue.push([method, args])
  }
  return undefined
}

const clarity = {
  identify: (...args) => enqueueOrCall('identify', args),
  setTag: (...args) => enqueueOrCall('setTag', args),
  event: (...args) => enqueueOrCall('event', args),
  consent: (...args) => enqueueOrCall('consent', args),
  consentV2: (...args) => enqueueOrCall('consentV2', args),
  upgrade: (...args) => enqueueOrCall('upgrade', args),
}

export default clarity
