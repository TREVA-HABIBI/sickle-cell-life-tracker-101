
-- Add is_suspended to profiles
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS is_suspended boolean NOT NULL DEFAULT false;

-- Create activity_logs table
CREATE TABLE public.activity_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  event_type text NOT NULL,
  actor_id uuid,
  target_id uuid,
  details jsonb DEFAULT '{}'::jsonb,
  created_at timestamp with time zone NOT NULL DEFAULT now()
);

ALTER TABLE public.activity_logs ENABLE ROW LEVEL SECURITY;

-- Only admins can view activity logs
CREATE POLICY "Admins can view all activity logs"
  ON public.activity_logs FOR SELECT
  USING (public.has_role(auth.uid(), 'admin'));

-- Allow inserts from authenticated users (for logging their own actions)
CREATE POLICY "Authenticated users can insert logs"
  ON public.activity_logs FOR INSERT
  WITH CHECK (auth.uid() IS NOT NULL);

-- Allow service role full access (for edge functions)
CREATE POLICY "Admins can manage all activity logs"
  ON public.activity_logs FOR ALL
  USING (public.has_role(auth.uid(), 'admin'));

-- Create triggers to log user content actions
CREATE OR REPLACE FUNCTION public.log_content_action()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    INSERT INTO public.activity_logs (event_type, actor_id, target_id, details)
    VALUES (
      TG_ARGV[0] || '_created',
      NEW.user_id,
      NEW.id,
      jsonb_build_object('table', TG_TABLE_NAME)
    );
    RETURN NEW;
  ELSIF TG_OP = 'DELETE' THEN
    INSERT INTO public.activity_logs (event_type, actor_id, target_id, details)
    VALUES (
      TG_ARGV[0] || '_deleted',
      OLD.user_id,
      OLD.id,
      jsonb_build_object('table', TG_TABLE_NAME)
    );
    RETURN OLD;
  END IF;
  RETURN NULL;
END;
$$;

-- Log community post actions
CREATE TRIGGER log_post_action
  AFTER INSERT OR DELETE ON public.community_posts
  FOR EACH ROW EXECUTE FUNCTION public.log_content_action('post');

-- Log screening results
CREATE TRIGGER log_screening_action
  AFTER INSERT ON public.screening_results
  FOR EACH ROW EXECUTE FUNCTION public.log_content_action('screening');

-- Log referral actions
CREATE TRIGGER log_referral_action
  AFTER INSERT ON public.referrals
  FOR EACH ROW EXECUTE FUNCTION public.log_content_action('referral');
