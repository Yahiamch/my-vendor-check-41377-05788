-- Fix notifications security issue
-- Remove the insecure policy that allows anyone to create notifications
DROP POLICY IF EXISTS "System can create notifications" ON public.notifications;

-- Block direct client inserts to notifications table
-- Only database triggers and secure backend functions should create notifications
CREATE POLICY "Block direct notification inserts"
ON public.notifications
FOR INSERT
WITH CHECK (false);

-- Add a comment explaining the security model
COMMENT ON POLICY "Block direct notification inserts" ON public.notifications IS 
'Notifications can only be created by database triggers (like notify_on_vote) or secure edge functions. Direct client inserts are blocked to prevent notification spam and impersonation attacks.';