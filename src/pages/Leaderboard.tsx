import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Trophy, Star, Flame, Award, TrendingUp, Calendar, Crown } from "lucide-react";

const topLearners = [
  {
    id: 1,
    username: "CyberNinja",
    avatar: "/api/placeholder/40/40",
    totalPoints: 2850,
    badges: 15,
    streak: 42,
    completedModules: 8,
    rank: 1,
    change: 0,
  },
  {
    id: 2,
    username: "SecureShield",
    avatar: "/api/placeholder/40/40",
    totalPoints: 2720,
    badges: 12,
    streak: 28,
    completedModules: 7,
    rank: 2,
    change: 1,
  },
  {
    id: 3,
    username: "PhishHunter",
    avatar: "/api/placeholder/40/40",
    totalPoints: 2650,
    badges: 14,
    streak: 35,
    completedModules: 6,
    rank: 3,
    change: -1,
  },
  {
    id: 4,
    username: "PasswordGuard",
    avatar: "/api/placeholder/40/40",
    totalPoints: 2480,
    badges: 11,
    streak: 15,
    completedModules: 6,
    rank: 4,
    change: 2,
  },
  {
    id: 5,
    username: "ThreatHunter",
    avatar: "/api/placeholder/40/40",
    totalPoints: 2350,
    badges: 10,
    streak: 22,
    completedModules: 5,
    rank: 5,
    change: 0,
  },
];

const weeklyLeaders = [
  {
    id: 1,
    username: "CyberNinja",
    avatar: "/api/placeholder/40/40",
    weeklyPoints: 450,
    modulesCompleted: 2,
    challengesWon: 5,
  },
  {
    id: 2,
    username: "NewDefender",
    avatar: "/api/placeholder/40/40",
    weeklyPoints: 380,
    modulesCompleted: 1,
    challengesWon: 4,
  },
  {
    id: 3,
    username: "SecureShield",
    avatar: "/api/placeholder/40/40",
    weeklyPoints: 340,
    modulesCompleted: 1,
    challengesWon: 3,
  },
];

const getRankIcon = (rank: number) => {
  switch (rank) {
    case 1:
      return <Crown className="h-6 w-6 text-warning" />;
    case 2:
      return <Award className="h-6 w-6 text-muted-foreground" />;
    case 3:
      return <Award className="h-6 w-6 text-cyber-warning-orange" />;
    default:
      return <span className="text-lg font-bold text-muted-foreground">#{rank}</span>;
  }
};

const getChangeIndicator = (change: number) => {
  if (change > 0) {
    return <TrendingUp className="h-4 w-4 text-success" />;
  } else if (change < 0) {
    return <TrendingUp className="h-4 w-4 text-destructive rotate-180" />;
  }
  return <span className="text-muted-foreground">-</span>;
};

export default function Leaderboard() {
  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="font-heading text-4xl font-bold mb-4 bg-gradient-cyber bg-clip-text text-transparent">
          Leaderboard
        </h1>
        <p className="text-muted-foreground text-lg">
          See how you stack up against other cybersecurity learners
        </p>
      </div>

      {/* Current User Stats */}
      <Card className="cyber-card mb-8 hover:shadow-glow">
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Avatar className="h-16 w-16">
                <AvatarImage src="/api/placeholder/64/64" alt="Your Avatar" />
                <AvatarFallback>YU</AvatarFallback>
              </Avatar>
              <div>
                <h3 className="font-heading text-xl font-semibold">Your Progress</h3>
                <p className="text-muted-foreground">Keep climbing the ranks!</p>
              </div>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
              <div>
                <p className="text-2xl font-bold text-accent">8</p>
                <p className="text-sm text-muted-foreground">Rank</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-warning">2,150</p>
                <p className="text-sm text-muted-foreground">Points</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-success">9</p>
                <p className="text-sm text-muted-foreground">Badges</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-cyber-bright-cyan">18</p>
                <p className="text-sm text-muted-foreground">Day Streak</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="all-time" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="all-time">All Time</TabsTrigger>
          <TabsTrigger value="weekly">This Week</TabsTrigger>
        </TabsList>

        <TabsContent value="all-time" className="mt-6">
          <div className="space-y-4">
            {topLearners.map((learner, index) => (
              <Card key={learner.id} className={`cyber-card hover:shadow-cyber ${index < 3 ? 'border-accent/50' : ''}`}>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <div className="flex items-center space-x-2">
                        {getRankIcon(learner.rank)}
                        {getChangeIndicator(learner.change)}
                      </div>
                      <Avatar className="h-12 w-12">
                        <AvatarImage src={learner.avatar} alt={learner.username} />
                        <AvatarFallback>{learner.username.slice(0, 2).toUpperCase()}</AvatarFallback>
                      </Avatar>
                      <div>
                        <h3 className="font-heading font-semibold">{learner.username}</h3>
                        <p className="text-sm text-muted-foreground">
                          {learner.completedModules} modules completed
                        </p>
                      </div>
                    </div>

                     <div className="grid grid-cols-3 gap-6 text-center">
                      <div>
                        <div className="flex items-center justify-center space-x-1 mb-1">
                          <Star className="h-4 w-4 text-warning" />
                          <span className="font-bold text-warning">{learner.totalPoints.toLocaleString()}</span>
                        </div>
                        <p className="text-xs text-muted-foreground">Points</p>
                        <div className="w-full bg-muted rounded-full h-1.5 mt-2">
                          <div 
                            className="bg-warning h-1.5 rounded-full transition-all duration-500" 
                            style={{ width: `${Math.min((learner.totalPoints / 3000) * 100, 100)}%` }}
                          />
                        </div>
                      </div>
                      
                      <div>
                        <div className="flex items-center justify-center space-x-1 mb-1">
                          <Award className="h-4 w-4 text-accent" />
                          <span className="font-bold text-accent">{learner.badges}</span>
                        </div>
                        <p className="text-xs text-muted-foreground">Badges</p>
                        <div className="w-full bg-muted rounded-full h-1.5 mt-2">
                          <div 
                            className="bg-accent h-1.5 rounded-full transition-all duration-500" 
                            style={{ width: `${Math.min((learner.badges / 20) * 100, 100)}%` }}
                          />
                        </div>
                      </div>
                      
                      <div>
                        <div className="flex items-center justify-center space-x-1 mb-1">
                          <Flame className="h-4 w-4 text-destructive" />
                          <span className="font-bold text-destructive">{learner.streak}</span>
                        </div>
                        <p className="text-xs text-muted-foreground">Streak</p>
                        <div className="w-full bg-muted rounded-full h-1.5 mt-2">
                          <div 
                            className="bg-destructive h-1.5 rounded-full transition-all duration-500" 
                            style={{ width: `${Math.min((learner.streak / 50) * 100, 100)}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="weekly" className="mt-6">
          <div className="space-y-4">
            {weeklyLeaders.map((learner, index) => (
              <Card key={learner.id} className={`cyber-card hover:shadow-cyber ${index < 3 ? 'border-accent/50' : ''}`}>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <div className="flex items-center space-x-2">
                        {getRankIcon(index + 1)}
                      </div>
                      <Avatar className="h-12 w-12">
                        <AvatarImage src={learner.avatar} alt={learner.username} />
                        <AvatarFallback>{learner.username.slice(0, 2).toUpperCase()}</AvatarFallback>
                      </Avatar>
                      <div>
                        <h3 className="font-heading font-semibold">{learner.username}</h3>
                        <p className="text-sm text-muted-foreground">
                          {learner.modulesCompleted} modules this week
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-6 text-center">
                      <div>
                        <div className="flex items-center justify-center space-x-1 mb-1">
                          <Star className="h-4 w-4 text-warning" />
                          <span className="font-bold text-warning">{learner.weeklyPoints}</span>
                        </div>
                        <p className="text-xs text-muted-foreground">Weekly Points</p>
                      </div>
                      
                      <div>
                        <div className="flex items-center justify-center space-x-1 mb-1">
                          <Trophy className="h-4 w-4 text-accent" />
                          <span className="font-bold text-accent">{learner.challengesWon}</span>
                        </div>
                        <p className="text-xs text-muted-foreground">Challenges Won</p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>

      <div className="mt-12 text-center">
        <Card className="inline-block cyber-card">
          <CardContent className="p-6">
            <Calendar className="h-12 w-12 text-accent mx-auto mb-4" />
            <h3 className="font-heading text-xl font-semibold mb-2">Monthly Tournament</h3>
            <p className="text-muted-foreground mb-4">
              Compete in special challenges for exclusive prizes
            </p>
            <Badge variant="outline" className="bg-warning text-warning-foreground">
              Starting Soon
            </Badge>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}