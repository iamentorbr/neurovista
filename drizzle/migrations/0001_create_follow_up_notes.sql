CREATE TABLE public.follow_up_notes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  participant_key text NOT NULL,
  participant_name text NOT NULL,
  submission_id uuid REFERENCES public.submissions(id) ON DELETE SET NULL,
  note text NOT NULL,
  author_id uuid,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX follow_up_notes_participant_key_idx ON public.follow_up_notes (participant_key, created_at DESC);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.follow_up_notes TO authenticated;
GRANT ALL ON public.follow_up_notes TO service_role;

ALTER TABLE public.follow_up_notes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "admins manage follow up notes"
  ON public.follow_up_notes
  FOR ALL
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'::app_role))
  WITH CHECK (public.has_role(auth.uid(), 'admin'::app_role));