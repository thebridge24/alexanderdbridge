-- Only widens an existing CHECK so notification_events accepts type "message". No new tables.
ALTER TABLE public.notification_events DROP CONSTRAINT IF EXISTS notification_events_type_check;
ALTER TABLE public.notification_events ADD CONSTRAINT notification_events_type_check
  CHECK (type IN ('like', 'reply', 'comment', 'mention', 'follow', 'reminder', 'streak', 'milestone', 'admin', 'message'));

