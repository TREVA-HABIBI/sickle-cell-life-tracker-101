
-- Counseling subscriptions: tracks patient lifetime access (10,000 UGX one-time)
CREATE TABLE public.counseling_subscriptions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  amount integer NOT NULL DEFAULT 10000,
  currency text NOT NULL DEFAULT 'UGX',
  payment_method text,
  payment_reference text,
  status text NOT NULL DEFAULT 'pending',
  created_at timestamptz NOT NULL DEFAULT now(),
  activated_at timestamptz
);

-- Hospital commissions: tracks per-referral billing for hospitals
CREATE TABLE public.hospital_commissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  hospital_id uuid NOT NULL REFERENCES public.hospitals(id) ON DELETE CASCADE,
  referral_id uuid NOT NULL REFERENCES public.referrals(id) ON DELETE CASCADE,
  commission_amount integer NOT NULL DEFAULT 5000,
  currency text NOT NULL DEFAULT 'UGX',
  status text NOT NULL DEFAULT 'pending',
  created_at timestamptz NOT NULL DEFAULT now(),
  paid_at timestamptz
);

-- RLS for counseling_subscriptions
ALTER TABLE public.counseling_subscriptions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own subscriptions"
  ON public.counseling_subscriptions FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own subscriptions"
  ON public.counseling_subscriptions FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Admins can manage all subscriptions"
  ON public.counseling_subscriptions FOR ALL
  TO authenticated
  USING (has_role(auth.uid(), 'admin'::app_role));

-- RLS for hospital_commissions
ALTER TABLE public.hospital_commissions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can manage all commissions"
  ON public.hospital_commissions FOR ALL
  TO authenticated
  USING (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Hospital staff can view their commissions"
  ON public.hospital_commissions FOR SELECT
  TO authenticated
  USING (EXISTS (
    SELECT 1 FROM hospitals WHERE hospitals.id = hospital_commissions.hospital_id AND hospitals.submitted_by = auth.uid()
  ));

-- Auto-create commission when referral status changes to 'accepted'
CREATE OR REPLACE FUNCTION public.create_commission_on_referral_accept()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  IF NEW.status = 'accepted' AND (OLD.status IS NULL OR OLD.status != 'accepted') AND NEW.hospital_id IS NOT NULL THEN
    INSERT INTO public.hospital_commissions (hospital_id, referral_id)
    VALUES (NEW.hospital_id, NEW.id)
    ON CONFLICT DO NOTHING;
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER trigger_commission_on_referral_accept
  AFTER UPDATE ON public.referrals
  FOR EACH ROW
  EXECUTE FUNCTION public.create_commission_on_referral_accept();
