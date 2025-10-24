import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { getSessionId } from "@/utils/localUser";
import { z } from "zod";

const feedbackSchema = z.object({
  title: z.string().trim().min(1, "Title is required").max(200, "Title must be less than 200 characters"),
  description: z.string().trim().min(1, "Description is required").max(2000, "Description must be less than 2000 characters"),
  email: z.string().trim().email("Invalid email address").max(255, "Email must be less than 255 characters").optional().or(z.literal('')),
  rating: z.number().int().min(1).max(5).optional().nullable(),
  feedback_type: z.enum(['bug', 'feature', 'improvement', 'general'])
});
import { 
  MessageSquare, 
  Star, 
  Heart,
  Lightbulb, 
  Bug, 
  ThumbsUp,
  Send,
  CheckCircle,
  Loader2
} from "lucide-react";

const feedbackTypes = [
  { value: "bug", label: "Bug Report", icon: Bug, color: "text-destructive" },
  { value: "feature", label: "Feature Request", icon: Lightbulb, color: "text-warning" },
  { value: "improvement", label: "Improvement", icon: ThumbsUp, color: "text-accent" },
  { value: "general", label: "General Feedback", icon: MessageSquare, color: "text-muted-foreground" },
];

const recentFeedback = [
  {
    id: 1,
    type: "feature",
    title: "Dark mode toggle",
    status: "In Progress",
    date: "2024-01-20",
    upvotes: 45,
  },
  {
    id: 2,
    type: "improvement",
    title: "Better mobile navigation",
    status: "Completed",
    date: "2024-01-18",
    upvotes: 32,
  },
  {
    id: 3,
    type: "bug",
    title: "Quiz timer not working",
    status: "Fixed",
    date: "2024-01-15",
    upvotes: 28,
  },
];

const getStatusColor = (status: string) => {
  switch (status) {
    case "Completed":
    case "Fixed":
      return "bg-success text-success-foreground";
    case "In Progress":
      return "bg-warning text-warning-foreground";
    case "Under Review":
      return "bg-accent text-accent-foreground";
    default:
      return "bg-muted text-muted-foreground";
  }
};

export default function Feedback() {
  const [feedbackType, setFeedbackType] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [email, setEmail] = useState("");
  const [rating, setRating] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    setIsSubmitting(true);

    try {
      const formData = {
        title,
        description,
        email: email || '',
        rating: rating || null,
        feedback_type: feedbackType as 'bug' | 'feature' | 'improvement' | 'general',
      };

      const result = feedbackSchema.safeParse(formData);
      
      if (!result.success) {
        const firstError = result.error.errors[0];
        toast({
          title: "Validation Error",
          description: firstError.message,
          variant: "destructive",
        });
        return;
      }

      // Fake processing animation
      await new Promise(resolve => setTimeout(resolve, 1500));

      const sessionId = getSessionId();
      
      const { error } = await supabase
        .from('feedback')
        .insert([
          {
            session_id: sessionId,
            feedback_type: result.data.feedback_type,
            title: result.data.title,
            description: result.data.description,
            email: result.data.email || null,
            rating: result.data.rating,
          }
        ]);

      if (error) throw error;

      toast({
        title: "Feedback Submitted",
        description: "Thank you for your feedback. We'll review it soon and get back to you.",
      });

      // Reset form
      setFeedbackType("");
      setTitle("");
      setDescription("");
      setEmail("");
      setRating(0);
    } catch (error) {
      console.error('Error submitting feedback:', error);
      toast({
        title: "Submission Failed",
        description: "There was an error submitting your feedback. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="font-heading text-4xl font-bold mb-4 bg-gradient-cyber bg-clip-text text-transparent">
          Feedback & Support
        </h1>
        <p className="text-muted-foreground text-lg">
          Help us improve CyberShield Academy with your suggestions and reports
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Feedback Form */}
        <div className="lg:col-span-2">
          <Card className="cyber-card">
            <CardHeader>
              <CardTitle className="font-heading flex items-center gap-2">
                <MessageSquare className="h-6 w-6 text-accent" />
                Submit Feedback
              </CardTitle>
              <CardDescription>
                Share your thoughts, report bugs, or suggest new features
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="type">Feedback Type *</Label>
                  <Select value={feedbackType} onValueChange={setFeedbackType}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select feedback type" />
                    </SelectTrigger>
                    <SelectContent>
                      {feedbackTypes.map((type) => (
                        <SelectItem key={type.value} value={type.value}>
                          <div className="flex items-center gap-2">
                            <type.icon className={`h-4 w-4 ${type.color}`} />
                            {type.label}
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="title">Title *</Label>
                  <Input
                    id="title"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Brief description of your feedback"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description">Description *</Label>
                  <Textarea
                    id="description"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Provide detailed information about your feedback"
                    rows={6}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="email">Email (Optional)</Label>
                  <Input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="your.email@example.com"
                  />
                  <p className="text-sm text-muted-foreground">
                    We'll only use this to follow up on your feedback if needed
                  </p>
                </div>

                <div className="space-y-2">
                  <Label>Overall Rating (Optional)</Label>
                  <div className="flex gap-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setRating(star)}
                        className="p-1 hover:scale-110 transition-transform"
                      >
                        <Star
                          className={`h-6 w-6 ${
                            star <= rating 
                              ? "text-warning fill-warning" 
                              : "text-muted-foreground"
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                </div>

                <Button type="submit" className="w-full" variant="cyber" disabled={isSubmitting}>
                  {isSubmitting ? "Processing..." : "Submit Feedback"}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Quick Actions */}
          <Card className="cyber-card">
            <CardHeader>
              <CardTitle className="font-heading text-lg">Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button 
                variant="cyber" 
                className="w-full"
                onClick={() => {
                  setFeedbackType("bug");
                  setTitle("");
                  setDescription("");
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              >
                Report a Bug
              </Button>
              <Button 
                variant="cyber" 
                className="w-full"
                onClick={() => {
                  setFeedbackType("feature");
                  setTitle("");
                  setDescription("");
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              >
                Suggest Feature
              </Button>
              <Button 
                variant="cyber" 
                className="w-full"
                onClick={() => {
                  setFeedbackType("general");
                  setTitle("");
                  setDescription("");
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              >
                Share Love
              </Button>
            </CardContent>
          </Card>

          {/* Community Feedback */}
          <Card className="cyber-card">
            <CardHeader>
              <CardTitle className="font-heading text-lg">Recent Community Feedback</CardTitle>
              <CardDescription>Popular requests from other users</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {recentFeedback.map((item) => (
                <div key={item.id} className="p-3 rounded-lg bg-muted/30 space-y-2">
                  <div className="flex items-start justify-between">
                    <h4 className="font-medium text-sm">{item.title}</h4>
                    <Badge className={getStatusColor(item.status)} variant="outline">
                      {item.status}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span>{new Date(item.date).toLocaleDateString()}</span>
                    <div className="flex items-center gap-1">
                      <ThumbsUp className="h-3 w-3" />
                      <span>{item.upvotes}</span>
                    </div>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Custom Challenges */}
          <Card className="cyber-card">
            <CardHeader>
              <CardTitle className="font-heading text-lg">Custom Challenges</CardTitle>
              <CardDescription>Create your own scenarios or suggest new challenge ideas</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Textarea
                placeholder="Describe your custom challenge idea here..."
                rows={4}
                value={feedbackType === "feature" && title === "Custom Challenge Idea" ? description : ""}
                onChange={(e) => {
                  setFeedbackType("feature");
                  setTitle("Custom Challenge Idea");
                  setDescription(e.target.value);
                }}
              />
              <Button 
                variant="cyber" 
                className="w-full"
                onClick={async () => {
                  setIsSubmitting(true);
                  
                  try {
                    const formData = {
                      title: "Custom Challenge Idea",
                      description: description,
                      email: '',
                      rating: null,
                      feedback_type: "feature" as const,
                    };

                    const result = feedbackSchema.safeParse(formData);
                    
                    if (!result.success) {
                      const firstError = result.error.errors[0];
                      toast({
                        title: "Validation Error",
                        description: firstError.message,
                        variant: "destructive",
                      });
                      return;
                    }

                    await new Promise(resolve => setTimeout(resolve, 1500));
                    
                    const sessionId = getSessionId();
                    const { error } = await supabase
                      .from('feedback')
                      .insert([
                        {
                          session_id: sessionId,
                          feedback_type: result.data.feedback_type,
                          title: result.data.title,
                          description: result.data.description,
                          email: null,
                          rating: null,
                        }
                      ]);

                    if (error) throw error;

                    toast({
                      title: "Challenge Idea Submitted",
                      description: "Thank you for your creative idea. We'll review it soon.",
                    });

                    setDescription("");
                  } catch (error) {
                    console.error('Error submitting challenge idea:', error);
                    toast({
                      title: "Submission Failed",
                      description: "Please try again.",
                      variant: "destructive",
                    });
                  } finally {
                    setIsSubmitting(false);
                  }
                }}
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <div className="flex items-center gap-2">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Processing...
                  </div>
                ) : (
                  "Submit Idea"
                )}
              </Button>
            </CardContent>
          </Card>

          {/* Contact Info */}
          <Card className="cyber-card">
            <CardHeader>
              <CardTitle className="font-heading text-lg">Need Help?</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <p className="text-sm text-muted-foreground">
                For urgent issues or direct support, reach out to us:
              </p>
              <div className="space-y-2 text-sm">
                <p><strong>Email:</strong> support@cybershield.academy</p>
                <p><strong>Discord:</strong> Join our community</p>
                <p><strong>Response Time:</strong> Usually within 24 hours</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}