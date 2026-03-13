
CREATE OR REPLACE FUNCTION public.generate_referral_code()
RETURNS TEXT
LANGUAGE plpgsql
SET search_path = public
AS $$
DECLARE
  code TEXT;
BEGIN
  code := 'SCLT-' || upper(substr(md5(random()::text), 1, 2)) || '-' || lpad(floor(random() * 100000)::text, 5, '0');
  RETURN code;
END;
$$;
