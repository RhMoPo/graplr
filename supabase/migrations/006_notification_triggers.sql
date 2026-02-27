-- Push notification triggers using pg_net
--
-- ALTERNATIVE: Instead of pg_net triggers, you can configure Database Webhooks
-- in the Supabase Dashboard (Settings > Database > Webhooks) to call the
-- push-notification Edge Function URL on INSERT for the matches and messages tables.
-- This avoids the pg_net dependency entirely.

-- Enable pg_net extension for HTTP calls from triggers
CREATE EXTENSION IF NOT EXISTS pg_net;

-- Function to send push notification via Edge Function on new match
CREATE OR REPLACE FUNCTION notify_new_match()
RETURNS TRIGGER AS $$
DECLARE
  edge_function_url TEXT;
BEGIN
  edge_function_url := current_setting('app.settings.supabase_url', true) || '/functions/v1/push-notification';

  PERFORM net.http_post(
    url := edge_function_url,
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'Authorization', 'Bearer ' || current_setting('app.settings.service_role_key', true)
    ),
    body := jsonb_build_object(
      'type', 'new_match',
      'record', jsonb_build_object(
        'id', NEW.id,
        'user1_id', NEW.user1_id,
        'user2_id', NEW.user2_id
      )
    )
  );

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER trg_notify_new_match
  AFTER INSERT ON matches
  FOR EACH ROW EXECUTE FUNCTION notify_new_match();

-- Function to send push notification via Edge Function on new message
CREATE OR REPLACE FUNCTION notify_new_message()
RETURNS TRIGGER AS $$
DECLARE
  edge_function_url TEXT;
BEGIN
  edge_function_url := current_setting('app.settings.supabase_url', true) || '/functions/v1/push-notification';

  PERFORM net.http_post(
    url := edge_function_url,
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'Authorization', 'Bearer ' || current_setting('app.settings.service_role_key', true)
    ),
    body := jsonb_build_object(
      'type', 'new_message',
      'record', jsonb_build_object(
        'match_id', NEW.match_id,
        'sender_id', NEW.sender_id,
        'content', NEW.content
      )
    )
  );

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER trg_notify_new_message
  AFTER INSERT ON messages
  FOR EACH ROW EXECUTE FUNCTION notify_new_message();
