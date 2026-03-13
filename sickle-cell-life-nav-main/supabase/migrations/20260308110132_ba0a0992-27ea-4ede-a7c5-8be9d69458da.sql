-- Create admin invitations table
CREATE TABLE public.admin_invitations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code text UNIQUE NOT NULL,
  created_by uuid NOT NULL,
  used_by uuid,
  expires_at timestamp with time zone NOT NULL,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  used_at timestamp with time zone
);

-- Enable RLS
ALTER TABLE public.admin_invitations ENABLE ROW LEVEL SECURITY;

-- Function to generate secure admin invite code
CREATE OR REPLACE FUNCTION public.generate_admin_invite_code()
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = 'public'
AS $$
DECLARE
  code TEXT;
BEGIN
  code := 'ADM-' || upper(substr(md5(random()::text || clock_timestamp()::text), 1, 4)) || '-' || upper(substr(md5(random()::text), 1, 4));
  RETURN code;
END;
$$;

-- RLS Policies

-- Admins can create invitations
CREATE POLICY "Admins can create invitations"
ON public.admin_invitations
FOR INSERT
TO authenticated
WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

-- Admins can view all invitations
CREATE POLICY "Admins can view all invitations"
ON public.admin_invitations
FOR SELECT
TO authenticated
USING (has_role(auth.uid(), 'admin'::app_role));

-- Anyone authenticated can validate a code (for signup)
CREATE POLICY "Anyone can validate invite codes"
ON public.admin_invitations
FOR SELECT
TO authenticated
USING (code = code AND used_by IS NULL AND expires_at > now());

-- Function to redeem admin invitation (called after signup)
CREATE OR REPLACE FUNCTION public.redeem_admin_invitation(invite_code text)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = 'public'
AS $$
DECLARE
  invitation_id uuid;
BEGIN
  -- Find valid unused invitation
  SELECT id INTO invitation_id
  FROM public.admin_invitations
  WHERE code = invite_code
    AND used_by IS NULL
    AND expires_at > now();
  
  IF invitation_id IS NULL THEN
    RETURN false;
  END IF;
  
  -- Mark invitation as used
  UPDATE public.admin_invitations
  SET used_by = auth.uid(), used_at = now()
  WHERE id = invitation_id;
  
  -- Add admin role to user
  INSERT INTO public.user_roles (user_id, role)
  VALUES (auth.uid(), 'admin')
  ON CONFLICT DO NOTHING;
  
  RETURN true;
END;
$$;