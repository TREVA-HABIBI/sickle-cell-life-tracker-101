
-- Create counseling_messages table for in-app chat
CREATE TABLE public.counseling_messages (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  appointment_id UUID REFERENCES public.appointments(id) ON DELETE CASCADE NOT NULL,
  sender_id UUID NOT NULL,
  content TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.counseling_messages ENABLE ROW LEVEL SECURITY;

-- Patients can view messages for their appointments
CREATE POLICY "Patients can view their messages"
ON public.counseling_messages FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.appointments
    WHERE appointments.id = counseling_messages.appointment_id
    AND appointments.patient_id = auth.uid()
  )
);

-- Patients can send messages for their appointments
CREATE POLICY "Patients can send messages"
ON public.counseling_messages FOR INSERT
WITH CHECK (
  auth.uid() = sender_id
  AND EXISTS (
    SELECT 1 FROM public.appointments
    WHERE appointments.id = counseling_messages.appointment_id
    AND appointments.patient_id = auth.uid()
  )
);

-- Hospital staff can view messages for their appointments
CREATE POLICY "Hospital staff can view their messages"
ON public.counseling_messages FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.appointments
    JOIN public.hospitals ON hospitals.id = appointments.hospital_id
    WHERE appointments.id = counseling_messages.appointment_id
    AND hospitals.submitted_by = auth.uid()
  )
);

-- Hospital staff can send messages for their appointments
CREATE POLICY "Hospital staff can send messages"
ON public.counseling_messages FOR INSERT
WITH CHECK (
  auth.uid() = sender_id
  AND EXISTS (
    SELECT 1 FROM public.appointments
    JOIN public.hospitals ON hospitals.id = appointments.hospital_id
    WHERE appointments.id = counseling_messages.appointment_id
    AND hospitals.submitted_by = auth.uid()
  )
);

-- Admins can manage all messages
CREATE POLICY "Admins can manage all messages"
ON public.counseling_messages FOR ALL
USING (has_role(auth.uid(), 'admin'::app_role));

-- Enable realtime for chat
ALTER PUBLICATION supabase_realtime ADD TABLE public.counseling_messages;
