-- Create sessions table for anonymous users
CREATE TABLE IF NOT EXISTS public.sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id TEXT UNIQUE NOT NULL,
  username TEXT DEFAULT 'Anonymous Learner',
  avatar_url TEXT DEFAULT 'https://api.dicebear.com/7.x/avataaars/svg?seed=default',
  total_points INTEGER DEFAULT 0,
  challenges_completed INTEGER DEFAULT 0,
  success_rate DECIMAL(5,2) DEFAULT 0,
  current_streak INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS on sessions table
ALTER TABLE public.sessions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can view sessions" ON public.sessions FOR SELECT USING (true);
CREATE POLICY "Anyone can insert sessions" ON public.sessions FOR INSERT WITH CHECK (true);
CREATE POLICY "Anyone can update sessions" ON public.sessions FOR UPDATE USING (true);

-- Add feedback table for storing user feedback
CREATE TABLE IF NOT EXISTS public.feedback (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id TEXT,
  feedback_type TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  email TEXT,
  rating INTEGER,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS on feedback table
ALTER TABLE public.feedback ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can view feedback" ON public.feedback FOR SELECT USING (true);
CREATE POLICY "Anyone can insert feedback" ON public.feedback FOR INSERT WITH CHECK (true);

-- Create trigger for updating sessions updated_at
CREATE TRIGGER set_updated_at_sessions
  BEFORE UPDATE ON public.sessions
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();

-- Update the user_id columns to reference sessions table instead of profiles
-- First, remove foreign key constraints
ALTER TABLE public.user_module_progress 
DROP CONSTRAINT IF EXISTS user_module_progress_user_id_fkey;

ALTER TABLE public.user_challenge_progress 
DROP CONSTRAINT IF EXISTS user_challenge_progress_user_id_fkey;

ALTER TABLE public.user_badges 
DROP CONSTRAINT IF EXISTS user_badges_user_id_fkey;

-- Add new foreign key constraints referencing sessions
ALTER TABLE public.user_module_progress 
ADD CONSTRAINT user_module_progress_user_id_fkey 
FOREIGN KEY (user_id) REFERENCES public.sessions(id) ON DELETE CASCADE;

ALTER TABLE public.user_challenge_progress 
ADD CONSTRAINT user_challenge_progress_user_id_fkey 
FOREIGN KEY (user_id) REFERENCES public.sessions(id) ON DELETE CASCADE;

ALTER TABLE public.user_badges 
ADD CONSTRAINT user_badges_user_id_fkey 
FOREIGN KEY (user_id) REFERENCES public.sessions(id) ON DELETE CASCADE;