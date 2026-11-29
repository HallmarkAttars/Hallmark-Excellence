import posthog, { posthogLogsEnabled } from './posthog'

export const storefrontLogger = {
  info(message, attributes) {
    if (!posthogLogsEnabled) return
    try {
      posthog.logger.info(message, attributes)
    } catch {
      // Analytics must never break an application flow.
    }
  },
  warn(message, attributes) {
    if (!posthogLogsEnabled) return
    try {
      posthog.logger.warn(message, attributes)
    } catch {
      // Analytics must never break an application flow.
    }
  },
}
