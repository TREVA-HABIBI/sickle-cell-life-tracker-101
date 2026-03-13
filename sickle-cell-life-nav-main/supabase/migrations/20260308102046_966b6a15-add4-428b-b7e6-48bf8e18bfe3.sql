
-- Drop all restrictive SELECT policies on appointments and recreate as permissive
DROP POLICY IF EXISTS "Patients can view their own appointments" ON public.appointments;
DROP POLICY IF EXISTS "Hospital staff can view their appointments" ON public.appointments;
DROP POLICY IF EXISTS "Admins can manage all appointments" ON public.appointments;
DROP POLICY IF EXISTS "Patients can create appointments" ON public.appointments;
DROP POLICY IF EXISTS "Hospital staff can update their appointments" ON public.appointments;

-- Recreate as PERMISSIVE policies
CREATE POLICY "Patients can view their own appointments"
  ON public.appointments FOR SELECT TO authenticated
  USING (auth.uid() = patient_id);

CREATE POLICY "Hospital staff can view their appointments"
  ON public.appointments FOR SELECT TO authenticated
  USING (EXISTS (
    SELECT 1 FROM hospitals
    WHERE hospitals.id = appointments.hospital_id
    AND hospitals.submitted_by = auth.uid()
  ));

CREATE POLICY "Admins can manage all appointments"
  ON public.appointments FOR ALL TO authenticated
  USING (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Patients can create appointments"
  ON public.appointments FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = patient_id);

CREATE POLICY "Hospital staff can update their appointments"
  ON public.appointments FOR UPDATE TO authenticated
  USING (EXISTS (
    SELECT 1 FROM hospitals
    WHERE hospitals.id = appointments.hospital_id
    AND hospitals.submitted_by = auth.uid()
  ));
