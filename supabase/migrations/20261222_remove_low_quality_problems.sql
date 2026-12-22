-- ============================================================
-- Content cleanup: remove low-quality approved problems
-- ============================================================
-- These user-submitted entries had incoherent/garbled copy or generic
-- template descriptions and no career-track tags. Remove them so the public
-- library only shows buildable, clearly written problems. Dependent rows in
-- relatables, problem_career_tracks, unlocked_problems, and build_plan_cache
-- cascade automatically via ON DELETE CASCADE.
-- Safe to run more than once.

delete from public.problems
where id in (
  '4f860621-88c7-4e68-864c-a0b73c45e518', -- Reduce student fear
  'f118ea2a-788d-40ea-a378-87276b819771', -- Absence of mentors
  '2df93362-1313-4c22-bb54-378623d67b15', -- Reducing Wait Times at Doctor's Clinics in Small Cities
  'c0b0bdbd-8ecf-4080-a06a-e96ea8b59460', -- Improving Internet Accessibility for Rural Students
  '790d6828-7b18-4fc0-b2d0-669a94829172'  -- Optimizing City Bus Schedules for Commuters
);
