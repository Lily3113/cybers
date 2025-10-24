import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { 
  User, 
  Star, 
  Award, 
  Trophy, 
  Flame, 
  Calendar, 
  Target,
  BookOpen,
  Shield,
  Edit3
} from "lucide-react";
import { AvatarUploader } from "@/components/AvatarUploader";
import { useAnimatedCounter } from "@/hooks/useAnimatedCounter";
import { AnimatedProgress } from "@/components/AnimatedProgress";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { getSessionId } from "@/utils/localUser";

type Profile = {
  id: string;
  username: string;
  avatar_url: string;
  total_points: number;
  challenges_completed: number;
  success_rate: number;
  current_streak: number;
  created_at: string;
};

type Achievement = {
  id: string;
  title: string;
  description: string;
  icon: string;
  points_required: number;
  earned_at: string;
};

const defaultAchievements = [
  {
    id: "1",
    title: "Password Guardian",
    description: "Created 5 strong passwords",
    icon: "🔐",
    points_required: 75,
    earned_at: "2024-01-20",
  },
  {
    id: "2",
    title: "Phishing Detective",
    description: "Identified 10 phishing emails",
    icon: "🕵️",
    points_required: 100,
    earned_at: "2024-01-18",
  },
  {
    id: "3",
    title: "Speed Learner",
    description: "Completed 3 modules in one day",
    icon: "⚡",
    points_required: 150,
    earned_at: "2024-01-15",
  },
];

const learningProgress = [
  {
    category: "Phishing Defense",
    progress: 85,
    level: "Advanced",
    color: "text-success",
  },
  {
    category: "Password Security",
    progress: 100,
    level: "Expert",
    color: "text-warning",
  },
  {
    category: "Social Engineering",
    progress: 60,
    level: "Intermediate",
    color: "text-accent",
  },
  {
    category: "Safe Browsing",
    progress: 40,
    level: "Beginner",
    color: "text-muted-foreground",
  },
];

export default function Profile() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [username, setUsername] = useState("");
  const [recentAchievements, setRecentAchievements] = useState<Achievement[]>([]);

  const animatedPoints = useAnimatedCounter(profile?.total_points || 0, 2000);
  const animatedChallenges = useAnimatedCounter(profile?.challenges_completed || 0, 2000);
  const animatedStreak = useAnimatedCounter(profile?.current_streak || 0, 2000);
  const animatedSuccessRate = useAnimatedCounter(Math.round(profile?.success_rate || 0), 2000);

  useEffect(() => {
    loadProfile();
    
    // Set up realtime subscription for profile updates
    const channel = supabase
      .channel('profile-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'sessions',
          filter: `session_id=eq.${getSessionId()}`
        },
        (payload) => {
          if (payload.new && typeof payload.new === 'object') {
            const updated = payload.new as any;
            setProfile({
              id: updated.id,
              username: updated.username,
              avatar_url: updated.avatar_url,
              total_points: updated.total_points,
              challenges_completed: updated.challenges_completed,
              success_rate: updated.success_rate,
              current_streak: updated.current_streak,
              created_at: updated.created_at,
            });
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const loadProfile = async () => {
    try {
      const sessionId = getSessionId();
      
      // Load profile from Supabase sessions table
      const { data: sessionData, error: sessionError } = await supabase
        .from('sessions')
        .select('*')
        .eq('session_id', sessionId)
        .single();

      if (sessionError) {
        // Create new session if doesn't exist
        const { data: newSession, error: insertError } = await supabase
          .from('sessions')
          .insert([
            {
              session_id: sessionId,
              username: 'CyberLearner',
              total_points: 0,
              challenges_completed: 0,
              success_rate: 0,
              current_streak: 0,
            }
          ])
          .select()
          .single();

        if (insertError) throw insertError;
        
        setProfile({
          id: newSession.id,
          username: newSession.username,
          avatar_url: newSession.avatar_url,
          total_points: newSession.total_points,
          challenges_completed: newSession.challenges_completed,
          success_rate: newSession.success_rate,
          current_streak: newSession.current_streak,
          created_at: newSession.created_at,
        });
        setUsername(newSession.username);
      } else {
        setProfile({
          id: sessionData.id,
          username: sessionData.username,
          avatar_url: sessionData.avatar_url,
          total_points: sessionData.total_points,
          challenges_completed: sessionData.challenges_completed,
          success_rate: sessionData.success_rate,
          current_streak: sessionData.current_streak,
          created_at: sessionData.created_at,
        });
        setUsername(sessionData.username);
      }

      // Load user badges
      const { data: badgesData } = await supabase
        .from('user_badges')
        .select(`
          id,
          earned_at,
          badges (
            id,
            title,
            description,
            icon,
            points_required
          )
        `)
        .eq('user_id', sessionId);

      if (badgesData) {
        const achievements = badgesData.map((item: any) => ({
          id: item.id,
          title: item.badges.title,
          description: item.badges.description,
          icon: item.badges.icon,
          points_required: item.badges.points_required,
          earned_at: item.earned_at,
        }));
        setRecentAchievements(achievements.slice(0, 3));
      }
    } catch (error) {
      console.error('Error loading profile:', error);
      toast.error('Failed to load profile data. Please refresh the page.');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateUsername = async () => {
    if (!profile) return;

    try {
      const sessionId = getSessionId();
      
      const { error } = await supabase
        .from('sessions')
        .update({ username })
        .eq('session_id', sessionId);

      if (error) throw error;

      setProfile({ ...profile, username });
      setIsEditing(false);
      toast.success('Username updated successfully');
    } catch (error) {
      console.error('Error updating username:', error);
      toast.error('Failed to update username. Please try again later.');
    }
  };

  if (loading || !profile) {
    return (
      <div className="container mx-auto px-4 py-8 flex justify-center items-center min-h-screen">
        <div className="animate-pulse text-accent text-xl">Loading profile...</div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 animate-fade-in">
      <div className="mb-8">
        <h1 className="font-heading text-4xl font-bold mb-4 bg-gradient-cyber bg-clip-text text-transparent">
          Your Profile
        </h1>
        <p className="text-muted-foreground text-lg">
          Track your progress and customize your learning experience
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Profile Card */}
        <Card className="cyber-card lg:col-span-1 hover:shadow-cyber transition-all duration-300">
          <CardHeader className="text-center">
            <AvatarUploader
              currentAvatar={profile.avatar_url}
              userId={profile.id}
              onAvatarUpdate={(url) => setProfile({ ...profile, avatar_url: url })}
            />
            
            <div className="space-y-2 mt-4">
              {isEditing ? (
                <div className="space-y-2">
                  <Input
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="text-center"
                    placeholder="Your username"
                  />
                  <div className="flex gap-2">
                    <Button size="sm" onClick={handleUpdateUsername} className="flex-1" variant="cyber">
                      Save
                    </Button>
                    <Button 
                      size="sm" 
                      variant="cyber" 
                      onClick={() => {
                        setUsername(profile.username);
                        setIsEditing(false);
                      }}
                      className="flex-1"
                    >
                      Cancel
                    </Button>
                  </div>
                </div>
              ) : (
                <div>
                  <div className="flex items-center justify-center gap-2">
                    <CardTitle className="font-heading text-xl">{profile.username}</CardTitle>
                    <Button
                      size="icon"
                      variant="ghost"
                      className="h-6 w-6"
                      onClick={() => setIsEditing(true)}
                    >
                      <Edit3 className="h-3 w-3" />
                    </Button>
                  </div>
                  <CardDescription className="flex items-center justify-center gap-1">
                    <Calendar className="h-4 w-4" />
                    Joined {new Date(profile.created_at).toLocaleDateString()}
                  </CardDescription>
                </div>
              )}
            </div>
          </CardHeader>

          <CardContent className="space-y-6">
            <div className="grid grid-cols-2 gap-4 text-center">
              <div className="transition-transform duration-300 hover:scale-105">
                <p className="text-2xl font-bold text-warning">{animatedPoints.toLocaleString()}</p>
                <p className="text-sm text-muted-foreground">Total Points</p>
              </div>
              <div className="transition-transform duration-300 hover:scale-105">
                <p className="text-2xl font-bold text-accent">{recentAchievements.length}</p>
                <p className="text-sm text-muted-foreground">Badges</p>
              </div>
              <div className="transition-transform duration-300 hover:scale-105">
                <p className="text-2xl font-bold text-destructive">{animatedStreak}</p>
                <p className="text-sm text-muted-foreground">Day Streak</p>
              </div>
              <div className="transition-transform duration-300 hover:scale-105">
                <p className="text-2xl font-bold text-success">{animatedSuccessRate}%</p>
                <p className="text-sm text-muted-foreground">Success Rate</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Main Content */}
        <div className="lg:col-span-2">
          <Tabs defaultValue="overview" className="w-full">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="achievements">Achievements</TabsTrigger>
              <TabsTrigger value="progress">Progress</TabsTrigger>
            </TabsList>

            <TabsContent value="overview" className="space-y-6">
              {/* Stats Cards with Animated Counters */}
              <div className="grid gap-4 md:grid-cols-3">
                <Card className="cyber-card hover:shadow-cyber transition-all duration-300 hover:-translate-y-1">
                  <CardContent className="p-6">
                    <div className="flex items-center space-x-2">
                      <BookOpen className="h-8 w-8 text-accent" />
                      <div>
                        <p className="text-2xl font-bold">{animatedChallenges}</p>
                        <p className="text-sm text-muted-foreground">Challenges Completed</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
                
                <Card className="cyber-card hover:shadow-cyber transition-all duration-300 hover:-translate-y-1">
                  <CardContent className="p-6">
                    <div className="flex items-center space-x-2">
                      <Target className="h-8 w-8 text-warning animate-pulse" />
                      <div>
                        <p className="text-2xl font-bold">{animatedPoints.toLocaleString()}</p>
                        <p className="text-sm text-muted-foreground">Total Points</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
                
                <Card className="cyber-card hover:shadow-cyber transition-all duration-300 hover:-translate-y-1">
                  <CardContent className="p-6">
                    <div className="flex items-center space-x-2">
                      <Flame className="h-8 w-8 text-destructive animate-pulse-glow" />
                      <div>
                        <p className="text-2xl font-bold">{animatedStreak}</p>
                        <p className="text-sm text-muted-foreground">Day Streak</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Recent Activity */}
              <Card className="cyber-card">
                <CardHeader>
                  <CardTitle className="font-heading">Recent Achievements</CardTitle>
                  <CardDescription>Your latest accomplishments</CardDescription>
                </CardHeader>
                <CardContent>
                  {recentAchievements.length > 0 ? (
                    <div className="space-y-4">
                      {recentAchievements.map((achievement, index) => (
                        <div 
                          key={achievement.id} 
                          className="flex items-center justify-between p-3 rounded-lg bg-muted/30 hover:bg-muted/50 transition-all duration-300 hover:scale-105"
                          style={{ animationDelay: `${index * 100}ms` }}
                        >
                          <div className="flex items-center space-x-3">
                            <span className="text-2xl">{achievement.icon}</span>
                            <div>
                              <p className="font-semibold">{achievement.title}</p>
                              <p className="text-sm text-muted-foreground">{achievement.description}</p>
                            </div>
                          </div>
                          <div className="text-right">
                            <Badge variant="outline" className="mb-1 animate-pulse">
                              {achievement.points_required} pts
                            </Badge>
                            <p className="text-xs text-muted-foreground">
                              {new Date(achievement.earned_at).toLocaleDateString()}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8 text-muted-foreground">
                      <Trophy className="h-12 w-12 mx-auto mb-2 opacity-50" />
                      <p>No achievements yet. Start learning to earn badges!</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="achievements" className="space-y-6">
              <Card className="cyber-card">
                <CardHeader>
                  <CardTitle className="font-heading">Badge Collection</CardTitle>
                  <CardDescription>All your earned achievements</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid gap-4 md:grid-cols-3">
                    {recentAchievements.map((achievement) => (
                      <div key={achievement.id} className="text-center p-4 rounded-lg bg-muted/30">
                        <div className="text-4xl mb-2">{achievement.icon}</div>
                        <h3 className="font-semibold mb-1">{achievement.title}</h3>
                        <p className="text-sm text-muted-foreground mb-2">{achievement.description}</p>
                        <Badge variant="outline">{achievement.points_required} pts</Badge>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="progress" className="space-y-6">
              <Card className="cyber-card">
                <CardHeader>
                  <CardTitle className="font-heading">Learning Progress</CardTitle>
                  <CardDescription>Your skill development across different areas</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-6">
                    {learningProgress.map((item) => (
                      <div key={item.category} className="space-y-2">
                        <div className="flex justify-between items-center">
                          <span className="font-medium">{item.category}</span>
                          <Badge variant="outline" className={item.color}>
                            {item.level}
                          </Badge>
                        </div>
                        <Progress value={item.progress} className="h-2" />
                        <div className="flex justify-between text-sm text-muted-foreground">
                          <span>{item.progress}% Complete</span>
                          <span>{item.progress}/100 points</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}