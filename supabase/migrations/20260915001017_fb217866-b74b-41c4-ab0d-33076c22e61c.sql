ALTER TABLE public.submissions
  ADD COLUMN IF NOT EXISTS tasks jsonb NOT NULL DEFAULT '{}'::jsonb,
  ADD COLUMN IF NOT EXISTS task_summary jsonb NOT NULL DEFAULT '{}'::jsonb;