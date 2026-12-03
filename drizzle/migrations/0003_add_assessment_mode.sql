ALTER TABLE public.access_codes ADD COLUMN mode text NOT NULL DEFAULT 'completo' CHECK (mode IN ('completo','ah'));
ALTER TABLE public.submissions ADD COLUMN mode text NOT NULL DEFAULT 'completo' CHECK (mode IN ('completo','ah'));
ALTER TABLE public.submissions ADD COLUMN ah_screening jsonb;