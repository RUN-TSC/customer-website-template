-- Voice agent lead / message capture support

-- Allow leads without an email (voice callers may only give a name and phone).
alter table __CUSTOMER_SCHEMA__.leads
  alter column email drop not null;

-- Track which conversation a lead came from and support voice-specific sources.
alter table __CUSTOMER_SCHEMA__.leads
  add column if not exists conversation_id text;

-- Ensure source column can distinguish voice leads (it already exists with default 'website').
-- This migration leaves source untouched; callers will set 'voice' when appropriate.

notify pgrst, 'reload schema';
