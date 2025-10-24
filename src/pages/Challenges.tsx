import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Target, Star, Clock, Trophy, Zap, Shield, AlertTriangle, Eye } from "lucide-react";
import { useEffect, useState } from "react";
import { useAnimatedCounter } from "@/hooks/useAnimatedCounter";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { getChallengeProgress, updateChallengeProgress, getUserSession, updateSession } from "@/utils/sessionManager";
import { useNavigate } from "react-router-dom";

type Challenge = {
  id: string;
  title: string;
  description: string;
  type: string;
  difficulty: string;
  points: number;
  time_limit: string;
  max_attempts: number;
  rating: number;
  participants: number;
};

type UserChallengeProgress = {
  id: string;
  challenge_id: string;
  completed: boolean;
  attempts_remaining: number;
  best_score: number;
};

const getDifficultyColor = (difficulty: string) => {
  switch (difficulty) {
    case "Beginner":
      return "bg-success text-success-foreground";
    case "Intermediate":
      return "bg-warning text-warning-foreground";
    case "Advanced":
      return "bg-destructive text-destructive-foreground";
    default:
      return "bg-muted text-muted-foreground";
  }
};

const getTypeIcon = (type: string) => {
  switch (type) {
    case "simulation":
      return <Eye className="h-5 w-5" />;
    case "interactive":
      return <Zap className="h-5 w-5" />;
    case "scenario":
      return <AlertTriangle className="h-5 w-5" />;
    default:
      return <Target className="h-5 w-5" />;
  }
};

export default function Challenges() {
  const navigate = useNavigate();
  const [challenges, setChallenges] = useState<(Challenge & { userProgress: UserChallengeProgress | null })[]>([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ totalPoints: 0, challengesCompleted: 0, successRate: 0 });

  const animatedPoints = useAnimatedCounter(stats.totalPoints, 2000);
  const animatedCompleted = useAnimatedCounter(stats.challengesCompleted, 2000);
  const animatedSuccessRate = useAnimatedCounter(stats.successRate, 2000);

  useEffect(() => {
    loadChallenges();
  }, []);

  const loadChallenges = async () => {
    try {
      // Get challenges from Supabase
      const { data: challengesData } = await supabase
        .from('challenges')
        .select('*')
        .order('created_at');

      if (!challengesData) return;

      // Get progress and session stats
      const localProgress = await getChallengeProgress();
      const session = await getUserSession();
      
      setStats({
        totalPoints: session?.total_points || 0,
        challengesCompleted: session?.challenges_completed || 0,
        successRate: Math.round(session?.success_rate || 0),
      });
      
      const challengesWithProgress = challengesData.map((challenge: Challenge) => {
        const progressData = localProgress.find(p => p.challenge_id === challenge.id);
        
        return {
          ...challenge,
          userProgress: progressData ? {
            id: challenge.id,
            challenge_id: challenge.id,
            best_score: progressData.best_score,
            attempts_remaining: progressData.attempts_remaining,
            completed: progressData.completed,
          } : null,
        };
      });

      setChallenges(challengesWithProgress);
    } catch (error) {
      console.error('Error loading challenges:', error);
      toast.error('Failed to load challenges');
    } finally {
      setLoading(false);
    }
  };

  const handleStartChallenge = (challengeId: string) => {
    navigate(`/challenge/${challengeId}`);
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8 flex justify-center items-center min-h-screen">
        <div className="animate-pulse text-accent text-xl">Loading challenges...</div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 animate-fade-in">
      <div className="mb-8">
        <h1 className="font-heading text-4xl font-bold mb-4 bg-gradient-cyber bg-clip-text text-transparent">
          Cybersecurity Challenges
        </h1>
        <p className="text-muted-foreground text-lg">
          Test your skills with realistic scenarios and interactive simulations
        </p>
      </div>

      {/* Stats Cards with Animated Counters */}
      <div className="grid gap-4 md:grid-cols-3 mb-8">
        <Card className="cyber-card hover:shadow-cyber transition-all duration-300 hover:-translate-y-1">
          <CardContent className="p-6">
            <div className="flex items-center space-x-2">
              <Trophy className="h-8 w-8 text-warning animate-pulse-glow" />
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
              <Target className="h-8 w-8 text-accent" />
              <div>
                <p className="text-2xl font-bold">{animatedCompleted}</p>
                <p className="text-sm text-muted-foreground">Challenges Completed</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card className="cyber-card hover:shadow-cyber transition-all duration-300 hover:-translate-y-1">
          <CardContent className="p-6">
            <div className="flex items-center space-x-2">
              <Shield className="h-8 w-8 text-success" />
              <div>
                <p className="text-2xl font-bold">{animatedSuccessRate}%</p>
                <p className="text-sm text-muted-foreground">Success Rate</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Challenge Cards with Enhanced Animations */}
      <div className="grid gap-6 md:grid-cols-2">
        {challenges.map((challenge, index) => {
          const completed = challenge.userProgress?.completed || false;
          const attemptsRemaining = challenge.userProgress?.attempts_remaining ?? challenge.max_attempts;

          return (
            <Card 
              key={challenge.id} 
              className="cyber-card group hover:shadow-cyber transition-all duration-300 hover:-translate-y-1 hover:rotate-1"
              style={{ animationDelay: `${index * 100}ms` }}
            >
              <CardHeader className="pb-4">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="transition-transform duration-300 group-hover:scale-110 group-hover:rotate-12">
                      {getTypeIcon(challenge.type)}
                    </div>
                    <div>
                      <CardTitle className="text-xl font-heading flex items-center gap-2">
                        {challenge.title}
                        {completed && (
                          <Badge variant="outline" className="bg-success text-success-foreground animate-pulse">
                            Completed
                          </Badge>
                        )}
                      </CardTitle>
                      <CardDescription className="mt-1">{challenge.description}</CardDescription>
                    </div>
                  </div>
                  <Badge className={getDifficultyColor(challenge.difficulty)}>
                    {challenge.difficulty}
                  </Badge>
                </div>
              </CardHeader>

              <CardContent className="space-y-4">
                <div className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-4">
                    <div className="flex items-center gap-1">
                      <Star className="h-4 w-4 text-warning fill-warning animate-pulse" />
                      <span className="font-semibold">{challenge.points} pts</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Clock className="h-4 w-4 text-muted-foreground" />
                      <span>{challenge.time_limit}</span>
                    </div>
                  </div>
                  <div className="text-muted-foreground text-xs">
                    {challenge.participants.toLocaleString()} participants
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1 text-sm">
                    <Star className="h-4 w-4 text-warning fill-warning" />
                    <span className="font-semibold">{challenge.rating}</span>
                    <span className="text-muted-foreground">rating</span>
                  </div>
                  <div className="text-sm text-muted-foreground">
                    {attemptsRemaining} {attemptsRemaining === 1 ? 'attempt' : 'attempts'} remaining
                  </div>
                </div>

                <Button 
                  className="w-full mt-4 transition-all duration-300 hover:scale-105" 
                  variant={completed ? "success" : "cyber"}
                  onClick={() => handleStartChallenge(challenge.id)}
                  disabled={attemptsRemaining === 0 && !completed}
                >
                  {completed ? "🏆 Try Again" : attemptsRemaining === 0 ? "No Attempts Left" : "🎯 Start Challenge"}
                </Button>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <div className="mt-12 text-center">
        <Card className="inline-block cyber-card">
          <CardContent className="p-6">
            <Target className="h-12 w-12 text-accent mx-auto mb-4" />
            <h3 className="font-heading text-xl font-semibold mb-2">Custom Challenges</h3>
            <p className="text-muted-foreground mb-4">
              Create your own scenarios or suggest new challenge ideas
            </p>
            <Button variant="cyber">Submit Idea</Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}