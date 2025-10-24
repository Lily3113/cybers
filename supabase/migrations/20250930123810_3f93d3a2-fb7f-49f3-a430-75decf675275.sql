-- Drop the overly permissive policy that allows anyone to view all profiles
DROP POLICY IF EXISTS "Users can view all profiles" ON public.profiles;

-- Create a new policy that only allows users to view their own profile
CREATE POLICY "Users can view own profile" 
ON public.profiles 
FOR SELECT 
TO authenticated
USING (auth.uid() = id);

-- Optionally, allow public viewing of specific non-sensitive profile fields
-- Uncomment the following if you want to allow viewing of just usernames/avatars
-- CREATE POLICY "Public can view basic profile info" 
-- ON public.profiles 
-- FOR SELECT 
-- TO public
-- USING (true);