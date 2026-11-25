-- ============================================================
-- Migration: Wire up pending_orders + processed_payments
-- ============================================================
-- Your DB already has both tables (confirmed from schema dump).
-- This migration adds missing columns that the edge functions need,
-- and tightens RLS so only service_role can write.
--
-- Run this BEFORE deploying the updated edge functions.
-- Safe to run multiple times (uses IF NOT EXISTS / IF NOT EXISTS).
-- ============================================================

-- ── pending_orders ────────────────────────────────────────────
-- Stores order metadata written by razorpay-create-order.
-- Deleted after payment is confirmed by verify-payment / webhook.

ALTER TABLE public.pending_orders
  ADD COLUMN IF NOT EXISTS pack_id    TEXT NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ NOT NULL DEFAULT now();

-- Remove the empty-string default now that the column exists
ALTER TABLE public.pending_orders
  ALTER COLUMN pack_id DROP DEFAULT;

CREATE INDEX IF NOT EXISTS pending_orders_user_idx ON public.pending_orders(user_id);

ALTER TABLE public.pending_orders ENABLE ROW LEVEL SECURITY;
-- Drop any existing open policies before replacing
DROP POLICY IF EXISTS "Service role only" ON public.pending_orders;
CREATE POLICY "Service role only" ON public.pending_orders
  USING (false);  -- blocks anon + authenticated; service_role bypasses RLS

-- ── processed_payments ────────────────────────────────────────
-- Idempotency table: payment_id PRIMARY KEY blocks replay attacks.

ALTER TABLE public.processed_payments
  ADD COLUMN IF NOT EXISTS order_id   TEXT NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS pack_id    TEXT NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ NOT NULL DEFAULT now();

ALTER TABLE public.processed_payments
  ALTER COLUMN order_id DROP DEFAULT,
  ALTER COLUMN pack_id  DROP DEFAULT;

CREATE INDEX IF NOT EXISTS processed_payments_user_idx ON public.processed_payments(user_id);

ALTER TABLE public.processed_payments ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Service role only" ON public.processed_payments;
CREATE POLICY "Service role only" ON public.processed_payments
  USING (false);
