import posthog from 'posthog-js'

const posthogKey = import.meta.env.VITE_POSTHOG_PROJECT_TOKEN
const posthogHost = import.meta.env.VITE_POSTHOG_HOST || 'https://eu.i.posthog.com'

export const posthogLogsEnabled = Boolean(posthogKey)
export { posthog }

function reportMissingConfiguration(variableName) {
  if (import.meta.env.DEV) {
    console.error(
      new Error(
        `${variableName} variable required by PostHog is missing or un-configured, this causes events to be silently missed. This error stops appearing once ${variableName} is configured`,
      ),
    )
  }
}

if (!posthogKey) {
  reportMissingConfiguration('VITE_POSTHOG_PROJECT_TOKEN')
} else {
  posthog.init(posthogKey, {
    api_host: posthogHost,
    defaults: '2026-08-30',
    autocapture: false,
    capture_pageview: false,
    disable_session_recording: true,
    person_profiles: 'never',
    respect_dnt: true,
    logs: {
      serviceName: 'perfume-storefront',
      environment: import.meta.env.MODE,
    },
  })
}

const posthogClient = {
  capture(...args) {
    if (!posthogLogsEnabled) return
    try {
      posthog.capture(...args)
    } catch {
      // Analytics must never break an application flow.
    }
  },
  logger: posthog.logger,
}

export default posthogClient
