import { supabase } from "@/integrations/supabase/client";

// Generate a unique session ID for anonymous users
export const getSessionId = (): string => {
  let sessionId = localStorage.getItem('cybershield_session_id');
  if (!sessionId) {
    sessionId = 'session_' + Math.random().toString(36).substr(2, 9) + Date.now().toString(36);
    localStorage.setItem('cybershield_session_id', sessionId);
  }
  return sessionId;
};

// Get or create user session
export const getUserSession = async () => {
  const sessionId = getSessionId();
  
  // Check if session exists
  const { data: existingSession } = await supabase
    .from('sessions')
    .select('*')
    .eq('session_id', sessionId)
    .single();

  if (existingSession) {
    return existingSession;
  }

  // Create new session
  const { data: newSession } = await supabase
    .from('sessions')
    .insert([{ session_id: sessionId }])
    .select()
    .single();

  return newSession;
};

// Update session data
export const updateSession = async (updates: Partial<{
  username: string;
  avatar_url: string;
  total_points: number;
  challenges_completed: number;
  success_rate: number;
  current_streak: number;
}>) => {
  const sessionId = getSessionId();
  
  const { data } = await supabase
    .from('sessions')
    .update(updates)
    .eq('session_id', sessionId)
    .select()
    .single();

  return data;
};

// Get module progress for current session
export const getModuleProgress = async () => {
  const session = await getUserSession();
  if (!session) return [];

  const { data } = await supabase
    .from('user_module_progress')
    .select('*')
    .eq('user_id', session.id);

  return data || [];
};

// Update module progress
export const updateModuleProgress = async (moduleId: string, updates: {
  completed_lessons?: number;
  status?: string;
  progress?: number;
}) => {
  const session = await getUserSession();
  if (!session) return;

  const { data: existing } = await supabase
    .from('user_module_progress')
    .select('*')
    .eq('user_id', session.id)
    .eq('module_id', moduleId)
    .single();

  if (existing) {
    return await supabase
      .from('user_module_progress')
      .update(updates)
      .eq('user_id', session.id)
      .eq('module_id', moduleId);
  } else {
    return await supabase
      .from('user_module_progress')
      .insert([{
        user_id: session.id,
        module_id: moduleId,
        ...updates
      }]);
  }
};

// Get challenge progress for current session
export const getChallengeProgress = async () => {
  const session = await getUserSession();
  if (!session) return [];

  const { data } = await supabase
    .from('user_challenge_progress')
    .select('*')
    .eq('user_id', session.id);

  return data || [];
};

// Update challenge progress
export const updateChallengeProgress = async (challengeId: string, updates: {
  completed?: boolean;
  attempts_remaining?: number;
  best_score?: number;
}) => {
  const session = await getUserSession();
  if (!session) return;

  const { data: existing } = await supabase
    .from('user_challenge_progress')
    .select('*')
    .eq('user_id', session.id)
    .eq('challenge_id', challengeId)
    .single();

  if (existing) {
    return await supabase
      .from('user_challenge_progress')
      .update(updates)
      .eq('user_id', session.id)
      .eq('challenge_id', challengeId);
  } else {
    // Get challenge details for attempts_remaining
    const { data: challenge } = await supabase
      .from('challenges')
      .select('max_attempts')
      .eq('id', challengeId)
      .single();

    return await supabase
      .from('user_challenge_progress')
      .insert([{
        user_id: session.id,
        challenge_id: challengeId,
        attempts_remaining: challenge?.max_attempts || 3,
        ...updates
      }]);
  }
};

// Get earned badges for current session
export const getUserBadges = async () => {
  const session = await getUserSession();
  if (!session) return [];

  const { data } = await supabase
    .from('user_badges')
    .select(`
      *,
      badges (*)
    `)
    .eq('user_id', session.id);

  return data || [];
};

// Award badge to current session
export const awardBadge = async (badgeId: string) => {
  const session = await getUserSession();
  if (!session) return;

  const { data: existing } = await supabase
    .from('user_badges')
    .select('*')
    .eq('user_id', session.id)
    .eq('badge_id', badgeId)
    .single();

  if (!existing) {
    return await supabase
      .from('user_badges')
      .insert([{
        user_id: session.id,
        badge_id: badgeId
      }]);
  }
};

// Create leaderboard data (for demo purposes)
export const getLeaderboardData = async () => {
  // Get real session data
  const { data: sessions } = await supabase
    .from('sessions')
    .select('*')
    .order('total_points', { ascending: false })
    .limit(10);

  // Add some demo data if we don't have enough real users
  const demoUsers = [
    { username: 'CyberMaster', total_points: 2850, challenges_completed: 18, success_rate: 94.5, avatar_url: 'https://api.dicebear.com/7.x/avataaars/svg?seed=cyber1' },
    { username: 'SecurityPro', total_points: 2720, challenges_completed: 16, success_rate: 91.2, avatar_url: 'https://api.dicebear.com/7.x/avataaars/svg?seed=cyber2' },
    { username: 'HackHunter', total_points: 2650, challenges_completed: 15, success_rate: 89.8, avatar_url: 'https://api.dicebear.com/7.x/avataaars/svg?seed=cyber3' },
    { username: 'PhishDetector', total_points: 2540, challenges_completed: 14, success_rate: 88.1, avatar_url: 'https://api.dicebear.com/7.x/avataaars/svg?seed=cyber4' },
    { username: 'CryptoGuard', total_points: 2480, challenges_completed: 13, success_rate: 86.9, avatar_url: 'https://api.dicebear.com/7.x/avataaars/svg?seed=crypto5' },
  ];

  const combinedData = [...(sessions || []), ...demoUsers];
  return combinedData
    .sort((a, b) => b.total_points - a.total_points)
    .slice(0, 10);
};