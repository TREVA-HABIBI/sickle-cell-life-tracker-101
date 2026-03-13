
CREATE OR REPLACE FUNCTION public.log_content_action()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  actor uuid;
BEGIN
  IF TG_TABLE_NAME = 'referrals' THEN
    IF TG_OP = 'INSERT' THEN actor := NEW.patient_id; ELSE actor := OLD.patient_id; END IF;
  ELSIF TG_TABLE_NAME = 'counseling_messages' THEN
    IF TG_OP = 'INSERT' THEN actor := NEW.sender_id; ELSE actor := OLD.sender_id; END IF;
  ELSE
    IF TG_OP = 'INSERT' THEN actor := NEW.user_id; ELSE actor := OLD.user_id; END IF;
  END IF;

  IF TG_OP = 'INSERT' THEN
    INSERT INTO public.activity_logs (event_type, actor_id, target_id, details)
    VALUES (TG_ARGV[0] || '_created', actor, NEW.id, jsonb_build_object('table', TG_TABLE_NAME));
    RETURN NEW;
  ELSIF TG_OP = 'DELETE' THEN
    INSERT INTO public.activity_logs (event_type, actor_id, target_id, details)
    VALUES (TG_ARGV[0] || '_deleted', actor, OLD.id, jsonb_build_object('table', TG_TABLE_NAME));
    RETURN OLD;
  END IF;
  RETURN NULL;
END;
$function$;
