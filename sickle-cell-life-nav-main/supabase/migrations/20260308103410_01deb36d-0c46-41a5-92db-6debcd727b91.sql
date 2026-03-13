
CREATE OR REPLACE FUNCTION public.log_content_action()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  actor uuid;
BEGIN
  IF TG_OP = 'INSERT' THEN
    actor := CASE
      WHEN TG_TABLE_NAME = 'referrals' THEN NEW.patient_id
      WHEN TG_TABLE_NAME = 'counseling_messages' THEN NEW.sender_id
      ELSE NEW.user_id
    END;
    INSERT INTO public.activity_logs (event_type, actor_id, target_id, details)
    VALUES (
      TG_ARGV[0] || '_created',
      actor,
      NEW.id,
      jsonb_build_object('table', TG_TABLE_NAME)
    );
    RETURN NEW;
  ELSIF TG_OP = 'DELETE' THEN
    actor := CASE
      WHEN TG_TABLE_NAME = 'referrals' THEN OLD.patient_id
      WHEN TG_TABLE_NAME = 'counseling_messages' THEN OLD.sender_id
      ELSE OLD.user_id
    END;
    INSERT INTO public.activity_logs (event_type, actor_id, target_id, details)
    VALUES (
      TG_ARGV[0] || '_deleted',
      actor,
      OLD.id,
      jsonb_build_object('table', TG_TABLE_NAME)
    );
    RETURN OLD;
  END IF;
  RETURN NULL;
END;
$function$;
