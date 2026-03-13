
CREATE TABLE public.patient_test_results (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  appointment_id UUID REFERENCES public.appointments(id) ON DELETE CASCADE NOT NULL,
  hospital_id UUID REFERENCES public.hospitals(id) ON DELETE CASCADE NOT NULL,
  patient_id UUID NOT NULL,
  submitted_by UUID NOT NULL,
  test_type TEXT NOT NULL DEFAULT 'genotype_test',
  result_value TEXT NOT NULL,
  result_details TEXT,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.patient_test_results ENABLE ROW LEVEL SECURITY;

-- Hospital staff can insert results for their hospital's appointments
CREATE POLICY "Hospital staff can insert test results"
  ON public.patient_test_results FOR INSERT
  WITH CHECK (
    auth.uid() = submitted_by AND
    EXISTS (
      SELECT 1 FROM public.hospitals
      WHERE hospitals.id = patient_test_results.hospital_id
      AND hospitals.submitted_by = auth.uid()
    )
  );

-- Hospital staff can view their hospital's test results
CREATE POLICY "Hospital staff can view their test results"
  ON public.patient_test_results FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.hospitals
      WHERE hospitals.id = patient_test_results.hospital_id
      AND hospitals.submitted_by = auth.uid()
    )
  );

-- Hospital staff can update their hospital's test results
CREATE POLICY "Hospital staff can update their test results"
  ON public.patient_test_results FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM public.hospitals
      WHERE hospitals.id = patient_test_results.hospital_id
      AND hospitals.submitted_by = auth.uid()
    )
  );

-- Admins can view all test results
CREATE POLICY "Admins can manage all test results"
  ON public.patient_test_results FOR ALL
  USING (has_role(auth.uid(), 'admin'::app_role));

-- Patients can view their own results
CREATE POLICY "Patients can view their own test results"
  ON public.patient_test_results FOR SELECT
  USING (auth.uid() = patient_id);

-- Trigger for updated_at
CREATE TRIGGER update_patient_test_results_updated_at
  BEFORE UPDATE ON public.patient_test_results
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
