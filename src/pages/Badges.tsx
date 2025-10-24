import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { Award, Star, Shield, Target, Lock, Calendar, Trophy, Zap } from "lucide-react";
import { useEffect, useState } from "react";
import { getBadgeProgress } from "@/utils/localUser";
import { mockBadges } from "@/data/mockData";

export default function Badges() {
  const [earnedBadges, setEarnedBadges] = useState<any[]>([]);
  const [availableBadges, setAvailableBadges] = useState<any[]>([]);

  useEffect(() => {
    loadBadges();
  }, []);

  const loadBadges = () => {
    const badgeProgress = getBadgeProgress();
    
    // Mock earned badges
    const earned = mockBadges.slice(0, 4).map((badge, index) => ({
      id: badge.id,
      name: badge.title,
      description: badge.description,
      icon: badge.icon,
      category: badge.category,
      earnedDate: new Date(Date.now() - (index + 1) * 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      rarity: badge.rarity,
      points: badge.points_required,
    }));
    
    // Mock available badges with progress
    const available = mockBadges.slice(4).map((badge, index) => ({
      id: badge.id,
      name: badge.title,
      description: badge.description,
      icon: badge.icon,
      category: badge.category,
      progress: [65, 30, 0][index] || 0,
      target: [20, 15, 10][index] || 10,
      current: [13, 4, 0][index] || 0,
      rarity: badge.rarity,
      points: badge.points_required,
    }));
    
    setEarnedBadges(earned);
    setAvailableBadges(available);
  };

const getRarityColor = (rarity: string) => {
  switch (rarity) {
    case "Common":
      return "bg-muted text-muted-foreground";
    case "Rare":
      return "bg-accent text-accent-foreground";
    case "Epic":
      return "bg-warning text-warning-foreground";
    case "Legendary":
      return "bg-destructive text-destructive-foreground";
    default:
      return "bg-muted text-muted-foreground";
  }
};

const getCategoryIcon = (category: string) => {
  switch (category) {
    case "Phishing":
      return <Target className="h-4 w-4" />;
    case "Password Security":
      return <Shield className="h-4 w-4" />;
    case "Social Engineering":
      return <Award className="h-4 w-4" />;
    case "Achievement":
      return <Trophy className="h-4 w-4" />;
    case "Malware":
      return <Zap className="h-4 w-4" />;
    default:
      return <Star className="h-4 w-4" />;
  }
};

  const totalPoints = earnedBadges.reduce((sum, badge) => sum + badge.points, 0);

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="font-heading text-4xl font-bold mb-4 bg-gradient-cyber bg-clip-text text-transparent">
          Achievement Badges
        </h1>
        <p className="text-muted-foreground text-lg">
          Unlock badges by completing lessons, challenges, and reaching milestones
        </p>
      </div>

      {/* Stats Overview */}
      <div className="grid gap-4 md:grid-cols-4 mb-8">
        <Card className="cyber-card">
          <CardContent className="p-6">
            <div className="flex items-center space-x-2">
              <Award className="h-8 w-8 text-warning" />
              <div>
                <p className="text-2xl font-bold">{earnedBadges.length}</p>
                <p className="text-sm text-muted-foreground">Badges Earned</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card className="cyber-card">
          <CardContent className="p-6">
            <div className="flex items-center space-x-2">
              <Star className="h-8 w-8 text-accent" />
              <div>
                <p className="text-2xl font-bold">{totalPoints}</p>
                <p className="text-sm text-muted-foreground">Badge Points</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card className="cyber-card">
          <CardContent className="p-6">
            <div className="flex items-center space-x-2">
              <Trophy className="h-8 w-8 text-success" />
              <div>
                <p className="text-2xl font-bold">1</p>
                <p className="text-sm text-muted-foreground">Epic Badges</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card className="cyber-card">
          <CardContent className="p-6">
            <div className="flex items-center space-x-2">
              <Shield className="h-8 w-8 text-primary" />
              <div>
                <p className="text-2xl font-bold">75%</p>
                <p className="text-sm text-muted-foreground">Completion Rate</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="earned" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="earned">Earned Badges</TabsTrigger>
          <TabsTrigger value="available">Available Badges</TabsTrigger>
        </TabsList>

        <TabsContent value="earned" className="mt-6">
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {earnedBadges.map((badge) => (
              <Card key={badge.id} className="cyber-card group hover:shadow-glow">
                <CardHeader className="pb-4">
                  <div className="flex items-center justify-between">
                    <div className="text-4xl">{badge.icon}</div>
                    <Badge className={getRarityColor(badge.rarity)}>{badge.rarity}</Badge>
                  </div>
                  <div>
                    <CardTitle className="text-lg font-heading flex items-center gap-2">
                      {badge.name}
                      {getCategoryIcon(badge.category)}
                    </CardTitle>
                    <CardDescription className="mt-1">{badge.description}</CardDescription>
                  </div>
                </CardHeader>

                <CardContent className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Category</span>
                    <span>{badge.category}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Points</span>
                    <span className="font-semibold text-warning">{badge.points}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Earned</span>
                    <span className="flex items-center gap-1">
                      <Calendar className="h-3 w-3" />
                      {new Date(badge.earnedDate).toLocaleDateString()}
                    </span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="available" className="mt-6">
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {availableBadges.map((badge) => (
              <Card key={badge.id} className="cyber-card group hover:shadow-cyber opacity-80">
                <CardHeader className="pb-4">
                  <div className="flex items-center justify-between">
                    <div className="text-4xl grayscale">{badge.icon}</div>
                    <Badge className={getRarityColor(badge.rarity)}>{badge.rarity}</Badge>
                  </div>
                  <div>
                    <CardTitle className="text-lg font-heading flex items-center gap-2">
                      {badge.name}
                      <Lock className="h-4 w-4 text-muted-foreground" />
                    </CardTitle>
                    <CardDescription className="mt-1">{badge.description}</CardDescription>
                  </div>
                </CardHeader>

                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Progress</span>
                      <span>{badge.current}/{badge.target}</span>
                    </div>
                    <Progress value={badge.progress} className="h-2" />
                  </div>

                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Points</span>
                    <span className="font-semibold text-warning">{badge.points}</span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}