
CREATE POLICY "Hospital staff can view patient profiles for their appointments"
ON public.profiles FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.appointments
    JOIN public.hospitals ON hospitals.id = appointments.hospital_id
    WHERE appointments.patient_id = profiles.user_id
    AND hospitals.submitted_by = auth.uid()
  )
);
