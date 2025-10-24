// Local user management for CyberShield Academy
export interface LocalUser {
  id: string;
  username: string;
  avatar_url: string;
  total_points: number;
  challenges_completed: number;
  success_rate: number;
  current_streak: number;
  created_at: string;
}

export interface LocalModuleProgress {
  module_id: string;
  completed_lessons: number;
  progress: number;
  status: 'locked' | 'in-progress' | 'completed';
}

export interface LocalChallengeProgress {
  challenge_id: string;
  best_score: number;
  attempts_remaining: number;
  completed: boolean;
}

export interface LocalBadgeProgress {
  badge_id: string;
  progress: number;
  earned_at?: string;
}

const LOCAL_USER_KEY = 'cybershield_user';
const LOCAL_MODULE_PROGRESS_KEY = 'cybershield_module_progress';
const LOCAL_CHALLENGE_PROGRESS_KEY = 'cybershield_challenge_progress';
const LOCAL_BADGE_PROGRESS_KEY = 'cybershield_badge_progress';
const SESSION_ID_KEY = 'cybershield_session_id';

// Get or create session ID
export const getSessionId = (): string => {
  let sessionId = localStorage.getItem(SESSION_ID_KEY);
  if (!sessionId) {
    sessionId = 'session_' + Date.now() + '_' + Math.random().toString(36).substring(2, 9);
    localStorage.setItem(SESSION_ID_KEY, sessionId);
  }
  return sessionId;
};

// Default user data
const createDefaultUser = (): LocalUser => ({
  id: 'local_user_' + Date.now(),
  username: 'CyberLearner',
  avatar_url: 'https://api.dicebear.com/7.x/avataaars/svg?seed=default',
  total_points: 425,
  challenges_completed: 8,
  success_rate: 85.5,
  current_streak: 5,
  created_at: new Date().toISOString(),
});

// User management
export const getLocalUser = (): LocalUser => {
  const stored = localStorage.getItem(LOCAL_USER_KEY);
  if (stored) {
    return JSON.parse(stored);
  }
  const defaultUser = createDefaultUser();
  localStorage.setItem(LOCAL_USER_KEY, JSON.stringify(defaultUser));
  return defaultUser;
};

export const updateLocalUser = (updates: Partial<LocalUser>): LocalUser => {
  const current = getLocalUser();
  const updated = { ...current, ...updates };
  localStorage.setItem(LOCAL_USER_KEY, JSON.stringify(updated));
  return updated;
};

// Module progress management
export const getModuleProgress = (): LocalModuleProgress[] => {
  const stored = localStorage.getItem(LOCAL_MODULE_PROGRESS_KEY);
  return stored ? JSON.parse(stored) : [];
};

export const updateModuleProgress = (moduleId: string, updates: Partial<LocalModuleProgress>): void => {
  const allProgress = getModuleProgress();
  const existingIndex = allProgress.findIndex(p => p.module_id === moduleId);
  
  if (existingIndex >= 0) {
    allProgress[existingIndex] = { ...allProgress[existingIndex], ...updates };
  } else {
    allProgress.push({ module_id: moduleId, completed_lessons: 0, progress: 0, status: 'locked', ...updates });
  }
  
  localStorage.setItem(LOCAL_MODULE_PROGRESS_KEY, JSON.stringify(allProgress));
};

// Challenge progress management
export const getChallengeProgress = (): LocalChallengeProgress[] => {
  const stored = localStorage.getItem(LOCAL_CHALLENGE_PROGRESS_KEY);
  return stored ? JSON.parse(stored) : [];
};

export const updateChallengeProgress = (challengeId: string, updates: Partial<LocalChallengeProgress>): void => {
  const allProgress = getChallengeProgress();
  const existingIndex = allProgress.findIndex(p => p.challenge_id === challengeId);
  
  if (existingIndex >= 0) {
    allProgress[existingIndex] = { ...allProgress[existingIndex], ...updates };
  } else {
    allProgress.push({ challenge_id: challengeId, best_score: 0, attempts_remaining: 3, completed: false, ...updates });
  }
  
  localStorage.setItem(LOCAL_CHALLENGE_PROGRESS_KEY, JSON.stringify(allProgress));
};

// Badge progress management
export const getBadgeProgress = (): LocalBadgeProgress[] => {
  const stored = localStorage.getItem(LOCAL_BADGE_PROGRESS_KEY);
  return stored ? JSON.parse(stored) : [];
};

export const updateBadgeProgress = (badgeId: string, progress: number, earned?: boolean): void => {
  const allProgress = getBadgeProgress();
  const existingIndex = allProgress.findIndex(p => p.badge_id === badgeId);
  
  if (existingIndex >= 0) {
    allProgress[existingIndex].progress = progress;
    if (earned) {
      allProgress[existingIndex].earned_at = new Date().toISOString();
    }
  } else {
    allProgress.push({ 
      badge_id: badgeId, 
      progress, 
      ...(earned && { earned_at: new Date().toISOString() })
    });
  }
  
  localStorage.setItem(LOCAL_BADGE_PROGRESS_KEY, JSON.stringify(allProgress));
};