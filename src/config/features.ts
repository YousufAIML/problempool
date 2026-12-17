// ── Feature flags ─────────────────────────────────────────────
// Flip these to re-enable the paid/credit experience.
// All Razorpay + credit code stays intact behind these flags.

// Disables credit gates and paywalls across the UI so every problem
// is 100% readable without login or credits.
export const FREE_ACCESS_MODE = true

// Hides Credit Packs, Buy Credits tabs, credit history tab, credit
// balance chip and the navbar credit chip. Set to true to restore billing UI.
export const SHOW_BILLING_UI = false
