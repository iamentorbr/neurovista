DROP POLICY IF EXISTS "Admins can delete access codes" ON public.access_codes;
CREATE POLICY "Admins can delete access codes" ON public.access_codes FOR DELETE TO authenticated USING (public.has_role(auth.uid(), 'admin'));
DROP POLICY IF EXISTS "Admins can delete submissions" ON public.submissions;
CREATE POLICY "Admins can delete submissions" ON public.submissions FOR DELETE TO authenticated USING (public.has_role(auth.uid(), 'admin'));
GRANT DELETE ON public.access_codes TO authenticated;
GRANT DELETE ON public.submissions TO authenticated;