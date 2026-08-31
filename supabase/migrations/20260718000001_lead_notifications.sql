-- Ensure James / the configured Flowstate manager gets a notification
-- every time a lead is captured through the __BUSINESS_NAME__ website or voice agent.

CREATE OR REPLACE FUNCTION __CUSTOMER_SCHEMA__.notify_new_lead()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO '__CUSTOMER_SCHEMA__', 'public'
AS $$
DECLARE
  manager_id uuid;
BEGIN
  -- Look up the configured manager id once per insert.
  SELECT value::uuid INTO manager_id
  FROM __CUSTOMER_SCHEMA__.settings
  WHERE key = 'flowstate_manager_id';

  IF manager_id IS NOT NULL THEN
    BEGIN
      INSERT INTO public.notifications (
        user_id,
        actor_id,
        type,
        entity_type,
        entity_id,
        message_preview,
        data,
        needs_multi_channel
      ) VALUES (
        manager_id,
        manager_id,
        '__CUSTOMER_SCHEMA___new_lead',
        'lead',
        NEW.id,
        'New __BUSINESS_NAME__ lead: ' || COALESCE(NEW.name, 'Unknown'),
        jsonb_build_object(
          'name', NEW.name,
          'email', NEW.email,
          'phone', NEW.phone,
          'interest', NEW.interest,
          'message', NEW.message,
          'source', NEW.source,
          'conversation_id', NEW.conversation_id
        ),
        true
      );
    EXCEPTION WHEN OTHERS THEN
      -- Never block the lead insert if notification fails.
      RAISE WARNING 'Failed to create lead notification: %', SQLERRM;
    END;
  END IF;

  RETURN NEW;
END;
$$;

-- Drop the trigger if it exists so the migration is idempotent.
DROP TRIGGER IF EXISTS trg___CUSTOMER_SCHEMA___lead_notification ON __CUSTOMER_SCHEMA__.leads;

CREATE TRIGGER trg___CUSTOMER_SCHEMA___lead_notification
AFTER INSERT ON __CUSTOMER_SCHEMA__.leads
FOR EACH ROW
EXECUTE FUNCTION __CUSTOMER_SCHEMA__.notify_new_lead();

notify pgrst, 'reload schema';
