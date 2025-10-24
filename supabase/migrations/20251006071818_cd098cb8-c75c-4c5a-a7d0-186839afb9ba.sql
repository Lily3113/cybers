-- Fix database functions to include fixed search_path for security
-- This prevents search_path manipulation attacks

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
BEGIN
  INSERT INTO public.profiles (id, username, avatar_url)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'username', split_part(NEW.email, '@', 1)),
    NEW.raw_user_meta_data->>'avatar_url'
  );
  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public, pg_temp
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

-- Add explicit SELECT denial policy to feedback table to protect email addresses
CREATE POLICY "Deny public read on feedback" ON public.feedback
  FOR SELECT USING (false);

-- Add constraints to feedback table for input validation at database level
-- Use reasonable limits that work with existing data
ALTER TABLE public.feedback
  ADD CONSTRAINT title_length CHECK (length(title) > 0 AND length(title) <= 200),
  ADD CONSTRAINT description_length CHECK (length(description) > 0 AND length(description) <= 2000),
  ADD CONSTRAINT email_length CHECK (email IS NULL OR length(email) <= 255);