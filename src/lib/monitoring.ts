import type { Breadcrumb, ErrorEvent as SentryErrorEvent, EventHint } from '@sentry/react'
import { redactSensitiveData, sanitizeTelemetryText, stripUrlQuery } from './privacy'

type SentryRuntime = typeof import('./sentry-runtime')

interface ErrorContext {
  componentStack?: string | null
}

interface PendingError {
  error: unknown
  context?: ErrorContext
}

const DSN = (import.meta.env.VITE_SENTRY_DSN ?? '').trim()
const DSN_RE = /^https:\/\/[^@\s]+@[^/\s]+\/\d+\/?$/
const MAX_PENDING_ERRORS = 20

let sentry: SentryRuntime | null = null
let enabled = false
let initializing = false
const pendingErrors: PendingError[] = []

export function shouldInitErrorMonitoring(
  isProduction = import.meta.env.PROD,
  dsn = DSN,
): boolean {
  return isProduction && DSN_RE.test(dsn.trim())
}

export function sanitizeBreadcrumb(breadcrumb: Breadcrumb): Breadcrumb | null {
  // Never record form input events; values typed into fields must stay local.
  if (breadcrumb.category === 'ui.input') return null

  const next: Breadcrumb = { ...breadcrumb }
  if (next.data) {
    next.data = redactSensitiveData(next.data) as Record<string, unknown>
  }
  if (typeof next.message === 'string') {
    next.message = redactSensitiveData(next.message) as string
  }
  return next
}

export function beforeSend(event: SentryErrorEvent, _hint?: EventHint): SentryErrorEvent {
  const next: SentryErrorEvent = { ...event }
  delete next.user

  if (next.request) {
    const sanitizedRequest: NonNullable<SentryErrorEvent['request']> = {}
    if (next.request.url) sanitizedRequest.url = stripUrlQuery(next.request.url)
    if (next.request.method) sanitizedRequest.method = next.request.method
    next.request = sanitizedRequest
  }

  if (next.breadcrumbs) {
    next.breadcrumbs = next.breadcrumbs
      .map((breadcrumb) => sanitizeBreadcrumb(breadcrumb))
      .filter((breadcrumb): breadcrumb is Breadcrumb => breadcrumb !== null)
  }

  if (next.extra) {
    next.extra = redactSensitiveData(next.extra) as NonNullable<SentryErrorEvent['extra']>
  }

  if (typeof next.message === 'string') {
    next.message = sanitizeTelemetryText(next.message)
  }

  if (next.exception?.values) {
    next.exception = {
      ...next.exception,
      values: next.exception.values.map((exception) =>
        typeof exception.value === 'string'
          ? { ...exception, value: sanitizeTelemetryText(exception.value) }
          : exception,
      ),
    }
  }

  return next
}

function sendPendingError(runtime: SentryRuntime, item: PendingError): void {
  try {
    runtime.withScope((scope) => {
      if (item.context?.componentStack) {
        scope.setContext('react', { componentStack: item.context.componentStack })
      }
      runtime.captureException(item.error)
    })
  } catch {
    // Error reporting must never break the app.
  }
}

function queueError(error: unknown, context?: ErrorContext): void {
  if (!enabled) return
  if (sentry) {
    sendPendingError(sentry, { error, context })
    return
  }
  if (pendingErrors.length < MAX_PENDING_ERRORS) {
    pendingErrors.push({ error, context })
  }
}

export function initErrorMonitoring(): void {
  if (initializing || sentry || typeof window === 'undefined') return
  if (!shouldInitErrorMonitoring()) return

  enabled = true
  initializing = true

  // Capture global errors that happen while the Sentry SDK chunk is loading.
  const onWindowError = (event: ErrorEvent) => {
    if (event.error) queueError(event.error)
    else if (event.message) queueError(new Error(event.message))
  }
  const onUnhandledRejection = (event: PromiseRejectionEvent) => {
    queueError(event.reason)
  }
  window.addEventListener('error', onWindowError)
  window.addEventListener('unhandledrejection', onUnhandledRejection)

  void import('./sentry-runtime')
    .then((runtime) => {
      runtime.init({
        dsn: DSN,
        environment:
          (import.meta.env.VITE_SENTRY_ENVIRONMENT ?? '').trim() || 'production',
        release: (import.meta.env.VITE_SENTRY_RELEASE ?? '').trim() || undefined,
        // Strict data minimization: errors and stack traces only, no PII,
        // headers, cookies, request bodies, URL queries, or local variables.
        dataCollection: {
          userInfo: false,
          cookies: false,
          httpHeaders: false,
          httpBodies: [],
          urlQueryParams: false,
          graphQL: { document: false, variables: false },
          genAI: { inputs: false, outputs: false },
          mcp: { inputs: false, outputs: false },
          databaseQueryData: false,
          queues: false,
          stackFrameVariables: false,
          frameContextLines: 0,
        },
        maxBreadcrumbs: 30,
        ignoreErrors: [
          'ResizeObserver loop limit exceeded',
          'ResizeObserver loop completed with undelivered notifications.',
        ],
        denyUrls: [
          /^chrome-extension:\/\//i,
          /^moz-extension:\/\//i,
          /^safari-extension:\/\//i,
          /^safari-web-extension:\/\//i,
        ],
        integrations: (defaults) => [
          ...defaults.filter(
            (integration) =>
              integration.name !== 'Breadcrumbs' &&
              integration.name !== 'BrowserSession',
          ),
          // Keep navigation/network trail, but skip DOM click/keypress
          // breadcrumbs which could serialize visible text or attributes.
          runtime.breadcrumbsIntegration({
            dom: false,
            fetch: true,
            history: true,
            sentry: false,
            xhr: true,
          }),
        ],
        beforeBreadcrumb: (breadcrumb) => sanitizeBreadcrumb(breadcrumb),
        beforeSend: (event, hint) => beforeSend(event, hint),
      })

      window.removeEventListener('error', onWindowError)
      window.removeEventListener('unhandledrejection', onUnhandledRejection)
      sentry = runtime
      initializing = false
      for (const item of pendingErrors.splice(0)) {
        sendPendingError(runtime, item)
      }
    })
    .catch(() => {
      window.removeEventListener('error', onWindowError)
      window.removeEventListener('unhandledrejection', onUnhandledRejection)
      pendingErrors.length = 0
      enabled = false
      initializing = false
    })
}

export function captureError(error: unknown, context?: ErrorContext): void {
  queueError(error, context)
}
