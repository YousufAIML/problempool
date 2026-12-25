// Named-export wrapper so the lazily loaded Sentry chunk stays tree-shaken.
// Importing the whole `@sentry/react` namespace dynamically would pull in
// replay, feedback, and profiling code that this app never uses.
import { breadcrumbsIntegration, captureException, init, withScope } from '@sentry/react'

export { breadcrumbsIntegration, captureException, init, withScope }
