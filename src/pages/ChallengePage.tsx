import { useParams, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { ArrowLeft, Clock, Target, Star, Trophy, AlertTriangle } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { 
  getUserSession, 
  getChallengeProgress, 
  updateChallengeProgress, 
  updateSession 
} from "@/utils/sessionManager";
import { ConfettiEffect } from "@/components/ConfettiEffect";

// Challenge components
import PhishingChallenge from "@/components/challenges/PhishingChallenge";
import PasswordChallenge from "@/components/challenges/PasswordChallenge";
import SocialEngineeringChallenge from "@/components/challenges/SocialEngineeringChallenge";
import MalwareChallenge from "@/components/challenges/MalwareChallenge";
import NetworkAuditChallenge from "@/components/challenges/NetworkAuditChallenge";
import CryptoChallenge from "@/components/challenges/CryptoChallenge";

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

const getChallengeComponent = (challengeType: string) => {
  switch (challengeType) {
    case 'Phishing':
      return PhishingChallenge;
    case 'Password Security':
      return PasswordChallenge;
    case 'Social Engineering':
      return SocialEngineeringChallenge;
    case 'Malware':
      return MalwareChallenge;
    case 'Network Security':
      return NetworkAuditChallenge;
    case 'Cryptography':
      return CryptoChallenge;
    default:
      return null;
  }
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

export default function ChallengePage() {
  const { challengeId } = useParams<{ challengeId: string }>();
  const navigate = useNavigate();
  const [challenge, setChallenge] = useState<Challenge | null>(null);
  const [userProgress, setUserProgress] = useState<UserChallengeProgress | null>(null);
  const [loading, setLoading] = useState(true);
  const [timeRemaining, setTimeRemaining] = useState<number | null>(null);
  const [showConfetti, setShowConfetti] = useState(false);
  const [challengeStarted, setChallengeStarted] = useState(false);

  useEffect(() => {
    if (challengeId) {
      loadChallenge();
    }
  }, [challengeId]);

  const loadChallenge = async () => {
    if (!challengeId) return;

    try {
      const { data: challengeData } = await supabase
        .from('challenges')
        .select('*')
        .eq('id', challengeId)
        .single();

      if (!challengeData) {
        toast.error('Challenge not found');
        navigate('/challenges');
        return;
      }

      setChallenge(challengeData);

      const progressData = await getChallengeProgress();
      const userChallengeProgress = progressData.find(p => p.challenge_id === challengeId);
      
      setUserProgress(userChallengeProgress || null);
    } catch (error) {
      console.error('Error loading challenge:', error);
      toast.error('Failed to load challenge');
      navigate('/challenges');
    } finally {
      setLoading(false);
    }
  };

  const startChallenge = () => {
    if (!challenge || !userProgress || userProgress.attempts_remaining <= 0) {
      if (userProgress?.attempts_remaining === 0) {
        toast.error('No attempts remaining for this challenge');
        return;
      }
    }

    setChallengeStarted(true);
    
    // Set timer based on challenge time limit
    const timeInMinutes = parseInt(challenge!.time_limit);
    setTimeRemaining(timeInMinutes * 60); // Convert to seconds
  };

  const submitChallenge = async (score: number) => {
    if (!challenge || !challengeId) return;

    const isCompleted = score >= 75;
    const currentAttempts = userProgress?.attempts_remaining ?? challenge.max_attempts;
    const newAttemptsRemaining = Math.max(0, currentAttempts - 1);
    const newBestScore = Math.max(userProgress?.best_score || 0, score);

    await updateChallengeProgress(challengeId, {
      best_score: newBestScore,
      attempts_remaining: newAttemptsRemaining,
      completed: userProgress?.completed || isCompleted,
    });

    if (isCompleted && !userProgress?.completed) {
      // Update session stats for first completion
      const session = await getUserSession();
      if (session) {
        await updateSession({
          total_points: session.total_points + challenge.points,
          challenges_completed: session.challenges_completed + 1,
          success_rate: ((session.success_rate * session.challenges_completed + 100) / (session.challenges_completed + 1)),
          current_streak: session.current_streak + 1,
        });
      }

      setShowConfetti(true);
      toast.success(`Challenge completed! You scored ${score}%! ${challenge.points} points earned!`);
    } else {
      toast.success(`Challenge attempt complete! Your score: ${score}%`);
    }

    setChallengeStarted(false);
    loadChallenge();
  };

  // Timer effect
  useEffect(() => {
    if (timeRemaining === null || timeRemaining <= 0) return;

    const timer = setInterval(() => {
      setTimeRemaining(prev => {
        if (prev === null || prev <= 1) {
          toast.error('Time is up!');
          setChallengeStarted(false);
          submitChallenge(0); // Submit with 0 score when time runs out
          return null;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [timeRemaining]);

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8 flex justify-center items-center min-h-screen">
        <div className="animate-pulse text-accent text-xl">Loading challenge...</div>
      </div>
    );
  }

  if (!challenge) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center">
          <AlertTriangle className="h-16 w-16 text-warning mx-auto mb-4" />
          <h1 className="text-2xl font-bold mb-4">Challenge Not Found</h1>
          <Button variant="cyber" onClick={() => navigate('/challenges')}>
            Back to Challenges
          </Button>
        </div>
      </div>
    );
  }

  const ChallengeComponent = getChallengeComponent(challenge.type);
  const attemptsRemaining = userProgress?.attempts_remaining ?? challenge.max_attempts;
  const isCompleted = userProgress?.completed || false;

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-6">
        <Button 
          variant="cyber" 
          onClick={() => navigate('/challenges')}
          className="mb-4"
        >
          Back to Challenges
        </Button>

        <div className="flex items-center justify-between mb-4">
          <h1 className="font-heading text-4xl font-bold bg-gradient-cyber bg-clip-text text-transparent">
            {challenge.title}
          </h1>
          <Badge className={getDifficultyColor(challenge.difficulty)}>
            {challenge.difficulty}
          </Badge>
        </div>

        <p className="text-muted-foreground text-lg mb-6">
          {challenge.description}
        </p>

        {/* Challenge Info */}
        <div className="grid gap-4 md:grid-cols-4 mb-6">
          <Card className="cyber-card">
            <CardContent className="p-4 text-center">
              <Star className="h-6 w-6 text-warning mx-auto mb-2" />
              <p className="text-lg font-bold">{challenge.points}</p>
              <p className="text-sm text-muted-foreground">Points</p>
            </CardContent>
          </Card>

          <Card className="cyber-card">
            <CardContent className="p-4 text-center">
              <Clock className="h-6 w-6 text-accent mx-auto mb-2" />
              <p className="text-lg font-bold">{challenge.time_limit}</p>
              <p className="text-sm text-muted-foreground">Time Limit</p>
            </CardContent>
          </Card>

          <Card className="cyber-card">
            <CardContent className="p-4 text-center">
              <Target className="h-6 w-6 text-success mx-auto mb-2" />
              <p className="text-lg font-bold">{attemptsRemaining}</p>
              <p className="text-sm text-muted-foreground">Attempts Left</p>
            </CardContent>
          </Card>

          <Card className="cyber-card">
            <CardContent className="p-4 text-center">
              <Trophy className="h-6 w-6 text-warning mx-auto mb-2" />
              <p className="text-lg font-bold">{userProgress?.best_score || 0}%</p>
              <p className="text-sm text-muted-foreground">Best Score</p>
            </CardContent>
          </Card>
        </div>

        {/* Timer during challenge */}
        {challengeStarted && timeRemaining !== null && (
          <Card className="cyber-card mb-6 border-warning">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Clock className="h-5 w-5 text-warning" />
                  <span className="font-semibold">Time Remaining:</span>
                </div>
                <span className="text-2xl font-bold text-warning">
                  {formatTime(timeRemaining)}
                </span>
              </div>
              <Progress 
                value={(timeRemaining / (parseInt(challenge.time_limit) * 60)) * 100} 
                className="mt-2"
              />
            </CardContent>
          </Card>
        )}

        {/* Challenge Content */}
        {!challengeStarted ? (
          <Card className="cyber-card">
            <CardContent className="p-8 text-center">
              <h3 className="font-heading text-2xl font-bold mb-4">Ready to Start?</h3>
              <p className="text-muted-foreground mb-6">
                You have {attemptsRemaining} attempts remaining. Once you start, the timer will begin immediately.
              </p>
              {isCompleted && (
                <Badge variant="outline" className="bg-success text-success-foreground mb-4">
                  Previously Completed with {userProgress?.best_score}%
                </Badge>
              )}
              <Button 
                onClick={startChallenge}
                disabled={attemptsRemaining === 0}
                size="lg"
                variant="cyber"
                className="animate-pulse-glow"
              >
                {attemptsRemaining === 0 ? 'No Attempts Left' : 'Start Challenge'}
              </Button>
            </CardContent>
          </Card>
        ) : ChallengeComponent ? (
          <ChallengeComponent onSubmit={submitChallenge} />
        ) : (
          <Card className="cyber-card">
            <CardContent className="p-8 text-center">
              <p className="text-muted-foreground">Challenge content coming soon...</p>
              <Button onClick={() => submitChallenge(85)} className="mt-4">
                Complete Demo Challenge (85% score)
              </Button>
            </CardContent>
          </Card>
        )}

        <ConfettiEffect trigger={showConfetti} onComplete={() => setShowConfetti(false)} />
      </div>
    </div>
  );
}