-- ============================================================
-- Migration: Fix AI Build Panel TOCTOU race condition (Bug #8)
-- ============================================================
-- The edge function used a read-then-write pattern to check if
-- a user already paid for AI Build Panel. Two concurrent requests
-- could both pass the check before either wrote, causing double charges.
--
-- Fix: The deduct_credits RPC should use INSERT ... ON CONFLICT DO NOTHING
-- for the transaction log, so the unique payment record acts as the guard.
-- We also add a partial unique index on credit_transactions for AI Build rows.
-- ============================================================

-- Step 1: Add a partial unique index on (user_id, reason) for AI Build Panel rows.
-- This prevents double-deduction at the DB level without affecting other transactions
-- that legitimately share a reason (e.g. multiple "Welcome bonus" retries — handled
-- separately via the user_credits insert guard).
--
-- Check for existing duplicates first (run manually if needed):
-- SELECT user_id, reason, COUNT(*) FROM credit_transactions
-- WHERE reason LIKE 'AI Build Panel:%'
-- GROUP BY user_id, reason HAVING COUNT(*) > 1;

CREATE UNIQUE INDEX IF NOT EXISTS credit_transactions_ai_build_uniq
  ON public.credit_transactions (user_id, reason)
  WHERE reason LIKE 'AI Build Panel:%';

-- Step 2: Partial unique index for welcome bonus too (Bug #9)
-- Prevents double-logging of the welcome bonus transaction.
CREATE UNIQUE INDEX IF NOT EXISTS credit_transactions_welcome_bonus_uniq
  ON public.credit_transactions (user_id, reason)
  WHERE reason = 'Welcome bonus';

-- ============================================================
-- NOTE: The deduct_credits and add_credits RPCs should ideally
-- use INSERT ... ON CONFLICT DO NOTHING for the transaction row.
-- If you have access to those function definitions, update them
-- to add:  ON CONFLICT DO NOTHING  to their INSERT INTO credit_transactions.
--
-- If you can't modify the RPCs, the unique indexes above will cause
-- a DB error on duplicate inserts, which the edge function already
-- catches and treats as "already purchased" (alreadyPurchased = true).
-- ============================================================
