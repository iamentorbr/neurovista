CREATE TABLE public.patient_codes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code text NOT NULL UNIQUE,
  patient_name text NOT NULL,
  note text,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.patient_codes TO authenticated;
GRANT ALL ON public.patient_codes TO service_role;
ALTER TABLE public.patient_codes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "admins manage patient codes" ON public.patient_codes FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
ALTER TABLE public.submissions ADD COLUMN patient_code text;
CREATE INDEX submissions_patient_code_idx ON public.submissions(patient_code);