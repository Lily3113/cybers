-- Drop the publicly readable policy that exposes email addresses
DROP POLICY IF EXISTS "Anyone can view feedback" ON public.feedback;

-- Keep the insert policy so users can still submit feedback
-- (The "Anyone can insert feedback" policy remains unchanged)

-- Optional: Add a policy for admins to view feedback (uncomment if needed)
-- First create an app_role enum and user_roles table if you want admin access
-- CREATE POLICY "Admins can view all feedback"
-- ON public.feedback
-- FOR SELECT
-- TO authenticated
-- USING (public.has_role(auth.uid(), 'admin'));