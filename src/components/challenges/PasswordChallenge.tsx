import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Shield, Eye, EyeOff, CheckCircle, X, AlertTriangle } from "lucide-react";

interface PasswordChallengeProps {
  onSubmit: (score: number) => void;
}

const passwordCriteria = [
  { id: "length", label: "At least 12 characters", weight: 20 },
  { id: "uppercase", label: "Contains uppercase letters", weight: 15 },
  { id: "lowercase", label: "Contains lowercase letters", weight: 15 },
  { id: "numbers", label: "Contains numbers", weight: 15 },
  { id: "symbols", label: "Contains special characters", weight: 15 },
  { id: "common", label: "Not a common password", weight: 20 }
];

const commonPasswords = [
  "password", "123456", "password123", "admin", "qwerty", "letmein", 
  "welcome", "monkey", "dragon", "shadow", "master", "football"
];

const weakPatterns = [
  /^(.)\1+$/, // All same character
  /^(123|abc|qwe)/i, // Sequential patterns
  /^(password|admin|user)/i // Common words
];

export default function PasswordChallenge({ onSubmit }: PasswordChallengeProps) {
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [attempts, setAttempts] = useState<Array<{password: string, score: number, feedback: string[]}>>([]);
  const [showResults, setShowResults] = useState(false);

  const evaluatePassword = (pwd: string) => {
    const results = {
      length: pwd.length >= 12,
      uppercase: /[A-Z]/.test(pwd),
      lowercase: /[a-z]/.test(pwd),
      numbers: /[0-9]/.test(pwd),
      symbols: /[^A-Za-z0-9]/.test(pwd),
      common: !commonPasswords.some(common => pwd.toLowerCase().includes(common.toLowerCase()))
    };

    // Check for weak patterns
    const hasWeakPattern = weakPatterns.some(pattern => pattern.test(pwd));
    if (hasWeakPattern) {
      results.common = false;
    }

    const score = passwordCriteria.reduce((total, criterion) => {
      return total + (results[criterion.id as keyof typeof results] ? criterion.weight : 0);
    }, 0);

    const feedback = passwordCriteria
      .filter(criterion => !results[criterion.id as keyof typeof results])
      .map(criterion => criterion.label);

    return { score, feedback, results };
  };

  const currentEvaluation = evaluatePassword(password);

  const handleSubmitPassword = () => {
    if (password.trim() === "") return;

    const evaluation = evaluatePassword(password);
    setAttempts(prev => [...prev, {
      password: password,
      score: evaluation.score,
      feedback: evaluation.feedback
    }]);

    if (attempts.length >= 2 || evaluation.score >= 85) {
      setShowResults(true);
      const finalScore = Math.max(evaluation.score, ...attempts.map(a => a.score));
      setTimeout(() => {
        onSubmit(finalScore);
      }, 3000);
    } else {
      setPassword("");
    }
  };

  const getStrengthLabel = (score: number) => {
    if (score >= 85) return { label: "Very Strong", color: "text-success" };
    if (score >= 70) return { label: "Strong", color: "text-warning" };
    if (score >= 50) return { label: "Moderate", color: "text-warning" };
    return { label: "Weak", color: "text-destructive" };
  };

  const getStrengthColor = (score: number) => {
    if (score >= 85) return "bg-success";
    if (score >= 70) return "bg-warning";
    if (score >= 50) return "bg-warning";
    return "bg-destructive";
  };

  if (showResults) {
    const bestAttempt = attempts.reduce((best, current) => 
      current.score > best.score ? current : best, attempts[0]);

    return (
      <Card className="cyber-card">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CheckCircle className="h-6 w-6 text-success" />
            Challenge Results
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center mb-6">
            <p className="text-3xl font-bold text-accent">
              Best Score: {bestAttempt.score}%
            </p>
            <Badge className={getStrengthLabel(bestAttempt.score).color}>
              {getStrengthLabel(bestAttempt.score).label}
            </Badge>
          </div>
          
          <div className="space-y-4">
            <h4 className="font-semibold">Your Attempts:</h4>
            {attempts.map((attempt, index) => (
              <div key={index} className="p-4 border rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-mono text-sm">
                    {"*".repeat(attempt.password.length)}
                  </span>
                  <Badge variant="outline">{attempt.score}%</Badge>
                </div>
                {attempt.feedback.length > 0 && (
                  <div className="text-sm text-muted-foreground">
                    Missing: {attempt.feedback.join(", ")}
                  </div>
                )}
              </div>
            ))}
          </div>

          <div className="mt-6 p-4 bg-muted/30 rounded-lg">
            <h4 className="font-semibold mb-2">Password Security Tips:</h4>
            <ul className="text-sm space-y-1 text-muted-foreground">
              <li>• Use a unique password for each account</li>
              <li>• Consider using a password manager</li>
              <li>• Enable two-factor authentication when possible</li>
              <li>• Avoid personal information in passwords</li>
            </ul>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <Card className="cyber-card">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-6 w-6 text-accent" />
            Password Strength Challenge
          </CardTitle>
          <CardDescription>
            Create strong passwords that meet security criteria. You have 3 attempts to create the strongest password possible.
          </CardDescription>
        </CardHeader>
      </Card>

      {/* Password Input */}
      <Card className="cyber-card">
        <CardHeader>
          <CardTitle>Create Your Password</CardTitle>
          <CardDescription>
            Attempt {attempts.length + 1} of 3
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="relative">
              <Label htmlFor="password">Password</Label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password..."
                  className="pr-10"
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="absolute right-2 top-1/2 -translate-y-1/2"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </Button>
              </div>
            </div>

            {/* Real-time Strength Indicator */}
            {password && (
              <div className="space-y-3">
                <div>
                  <div className="flex justify-between mb-1">
                    <span className="text-sm font-medium">Password Strength</span>
                    <span className={`text-sm font-medium ${getStrengthLabel(currentEvaluation.score).color}`}>
                      {getStrengthLabel(currentEvaluation.score).label} ({currentEvaluation.score}%)
                    </span>
                  </div>
                  <Progress 
                    value={currentEvaluation.score} 
                    className="h-3"
                  />
                </div>

                {/* Criteria Checklist */}
                <div className="space-y-2">
                  <h4 className="text-sm font-semibold">Security Criteria:</h4>
                  {passwordCriteria.map((criterion) => {
                    const isMet = currentEvaluation.results[criterion.id as keyof typeof currentEvaluation.results];
                    return (
                      <div key={criterion.id} className="flex items-center gap-2 text-sm">
                        {isMet ? (
                          <CheckCircle className="h-4 w-4 text-success" />
                        ) : (
                          <X className="h-4 w-4 text-muted-foreground" />
                        )}
                        <span className={isMet ? "text-success" : "text-muted-foreground"}>
                          {criterion.label}
                        </span>
                        <Badge variant="outline" className="text-xs">
                          {criterion.weight}pts
                        </Badge>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            <Button 
              onClick={handleSubmitPassword}
              disabled={password.trim() === ""}
              size="lg"
              variant="cyber"
              className="w-full"
            >
              Submit Password
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Previous Attempts */}
      {attempts.length > 0 && (
        <Card className="cyber-card">
          <CardHeader>
            <CardTitle>Previous Attempts</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {attempts.map((attempt, index) => (
                <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                  <div>
                    <span className="font-mono text-sm">
                      Attempt {index + 1}: {"*".repeat(attempt.password.length)}
                    </span>
                    {attempt.feedback.length > 0 && (
                      <p className="text-xs text-muted-foreground mt-1">
                        Missing: {attempt.feedback.slice(0, 2).join(", ")}
                        {attempt.feedback.length > 2 && "..."}
                      </p>
                    )}
                  </div>
                  <Badge variant="outline">{attempt.score}%</Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}