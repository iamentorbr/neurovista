alter table public.submissions
  add column if not exists intake jsonb,
  add column if not exists warmup jsonb,
  add column if not exists validity jsonb;