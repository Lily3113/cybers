import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { BookOpen, Lock, CheckCircle, PlayCircle, Clock, Users, Sparkles } from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AnimatedProgress } from "@/components/AnimatedProgress";
import { AnimatedCard } from "@/components/AnimatedCard";
import { ConfettiEffect } from "@/components/ConfettiEffect";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { 
  getUserSession, 
  getModuleProgress, 
  updateModuleProgress, 
  updateSession 
} from "@/utils/sessionManager";

type Module = {
  id: string;
  title: string;
  description: string;
  difficulty: string;
  total_lessons: number;
  estimated_time: string;
};

type UserModuleProgress = {
  id: string;
  module_id: string;
  completed_lessons: number;
  status: string;
  progress: number;
  created_at: string;
  updated_at: string;
  user_id: string;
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

const getStatusIcon = (status: string) => {
  switch (status) {
    case "completed":
      return <CheckCircle className="h-5 w-5 text-success" />;
    case "in-progress":
      return <PlayCircle className="h-5 w-5 text-accent" />;
    case "locked":
      return <Lock className="h-5 w-5 text-muted-foreground" />;
    default:
      return <BookOpen className="h-5 w-5" />;
  }
};

export default function Learn() {
  const navigate = useNavigate();
  const [modules, setModules] = useState<(Module & { progress: UserModuleProgress | null })[]>([]);
  const [loading, setLoading] = useState(true);
  const [showConfetti, setShowConfetti] = useState(false);

  useEffect(() => {
    loadModules();
  }, []);

  const loadModules = async () => {
    try {
      // Get modules from Supabase
      const { data: modulesData } = await supabase
        .from('modules')
        .select('*')
        .order('created_at');

      if (!modulesData) {
        toast.error('Failed to load modules');
        return;
      }

      // Get progress from session
      const progressData = await getModuleProgress();
      
      const modulesWithProgress = modulesData.map((module: Module, index: number) => {
        const userProgress = progressData.find(p => p.module_id === module.id);
        
        // Auto-unlock first module or if previous modules completed
        let status = 'locked';
        let progress = 0;
        let completedLessons = 0;
        
        if (userProgress) {
          status = userProgress.status;
          progress = userProgress.progress;
          completedLessons = userProgress.completed_lessons;
        } else if (index === 0) {
          // First module is always unlocked
          status = 'in-progress';
          updateModuleProgress(module.id, { status: 'in-progress' });
        } else {
          // Check if previous module is completed
          const prevModule = modulesData[index - 1];
          const prevProgress = progressData.find(p => p.module_id === prevModule?.id);
          if (prevProgress?.status === 'completed') {
            status = 'in-progress';
            updateModuleProgress(module.id, { status: 'in-progress' });
          }
        }

        return {
          ...module,
          progress: userProgress || {
            id: module.id,
            module_id: module.id,
            completed_lessons: completedLessons,
            status,
            progress,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
            user_id: 'session',
          },
        };
      });

      setModules(modulesWithProgress);
    } catch (error) {
      console.error('Error loading modules:', error);
      toast.error('Failed to load modules');
    } finally {
      setLoading(false);
    }
  };

  const handleStartModule = (moduleId: string) => {
    navigate(`/module/${moduleId}`);
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8 flex justify-center items-center min-h-screen">
        <div className="animate-pulse text-accent text-xl">Loading modules...</div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 animate-fade-in">
      <div className="mb-8">
        <h1 className="font-heading text-4xl font-bold mb-4 bg-gradient-cyber bg-clip-text text-transparent">
          Learning Modules
        </h1>
        <p className="text-muted-foreground text-lg">
          Master cybersecurity fundamentals through interactive lessons and quizzes
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {modules.map((module, index) => {
          const status = module.progress?.status || 'locked';
          const progress = module.progress?.progress || 0;
          const completedLessons = module.progress?.completed_lessons || 0;

          return (
            <AnimatedCard 
              key={module.id} 
              delay={index * 100}
              disabled={status === 'locked'}
              onClick={() => status !== 'locked' && handleStartModule(module.id)}
            >
              <CardHeader className="pb-4">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="transition-transform duration-300 group-hover:scale-110">
                      {getStatusIcon(status)}
                    </div>
                    <div>
                      <CardTitle className="text-xl font-heading flex items-center gap-2">
                        {module.title}
                        {status === 'completed' && (
                          <Sparkles className="h-5 w-5 text-warning animate-pulse-glow" />
                        )}
                      </CardTitle>
                      <CardDescription className="mt-1">{module.description}</CardDescription>
                    </div>
                  </div>
                  <Badge className={getDifficultyColor(module.difficulty)}>
                    {module.difficulty}
                  </Badge>
                </div>
              </CardHeader>

              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Progress</span>
                    <span className="font-semibold">{progress}%</span>
                  </div>
                  <AnimatedProgress value={progress} />
                </div>

                <div className="flex items-center justify-between text-sm text-muted-foreground">
                  <div className="flex items-center gap-1">
                    <BookOpen className="h-4 w-4" />
                    <span>{completedLessons}/{module.total_lessons} lessons</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Clock className="h-4 w-4" />
                    <span>{module.estimated_time}</span>
                  </div>
                </div>

                <div className="text-center text-sm text-muted-foreground mt-4">
                  {status === "completed" && "✨ Click to review"}
                  {status === "in-progress" && "🚀 Click to continue"}
                  {status === "locked" && "🔒 Complete previous module"}
                </div>
              </CardContent>
            </AnimatedCard>
          );
        })}
      </div>

      <ConfettiEffect trigger={showConfetti} onComplete={() => setShowConfetti(false)} />

      <div className="mt-12 text-center">
        <Card className="inline-block cyber-card">
          <CardContent className="p-6">
            <Users className="h-12 w-12 text-accent mx-auto mb-4" />
            <h3 className="font-heading text-xl font-semibold mb-2">Join the Community</h3>
            <p className="text-muted-foreground mb-4">
              Connect with other learners and share your progress
            </p>
            <Button variant="cyber">Join Discord</Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}