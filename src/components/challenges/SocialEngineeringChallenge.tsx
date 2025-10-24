import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Users, Phone, Mail, AlertTriangle, CheckCircle } from "lucide-react";

interface SocialEngineeringChallengeProps {
  onSubmit: (score: number) => void;
}

const scenarios = [
  {
    id: 1,
    title: "The Urgent IT Request",
    scenario: "You receive a call from someone claiming to be from IT support. They say there's a security breach and they need your password immediately to 'secure your account'. They know your name and department.",
    options: [
      { id: "a", text: "Give them your password since they're from IT", isCorrect: false },
      { id: "b", text: "Ask for their employee ID and call IT back using the official number", isCorrect: true },
      { id: "c", text: "Hang up immediately without saying anything", isCorrect: false },
      { id: "d", text: "Give them a fake password to test if they're legitimate", isCorrect: false }
    ],
    explanation: "Always verify identity through official channels. Real IT will never ask for passwords over the phone."
  },
  {
    id: 2,
    title: "The Helpful Stranger",
    scenario: "At a coffee shop, a friendly person offers to help you connect to the 'Free_WiFi_Secure' network they set up for everyone. They say it's faster than the coffee shop's official WiFi.",
    options: [
      { id: "a", text: "Accept their help and connect to their network", isCorrect: false },
      { id: "b", text: "Politely decline and use the official coffee shop WiFi", isCorrect: true },
      { id: "c", text: "Ask to see their credentials first", isCorrect: false },
      { id: "d", text: "Connect but don't do any important work", isCorrect: false }
    ],
    explanation: "Unknown WiFi networks can be honeypots. Always use official networks and avoid unsecured connections."
  },
  {
    id: 3,
    title: "The Executive Email",
    scenario: "You receive an email appearing to be from the CEO asking you to urgently purchase gift cards for a client meeting and send the codes. The email address looks correct but the tone seems unusual.",
    options: [
      { id: "a", text: "Buy the gift cards immediately since it's from the CEO", isCorrect: false },
      { id: "b", text: "Call the CEO directly to verify the request", isCorrect: true },
      { id: "c", text: "Forward the email to your manager for approval", isCorrect: false },
      { id: "d", text: "Reply asking for more details about the meeting", isCorrect: false }
    ],
    explanation: "CEO fraud is common. Always verify unusual requests through a separate communication channel."
  },
  {
    id: 4,
    title: "The Maintenance Worker",
    scenario: "Someone in maintenance uniform approaches your desk saying they need to 'quickly check something on your computer' while you're away. They don't have an ID badge visible.",
    options: [
      { id: "a", text: "Let them use your computer since they're maintenance", isCorrect: false },
      { id: "b", text: "Ask for ID and contact security to verify their visit", isCorrect: true },
      { id: "c", text: "Tell them to come back when you're available to supervise", isCorrect: false },
      { id: "d", text: "Log out and let them work on the hardware only", isCorrect: false }
    ],
    explanation: "Physical security is crucial. Anyone accessing your workspace should be properly identified and verified."
  }
];

export default function SocialEngineeringChallenge({ onSubmit }: SocialEngineeringChallengeProps) {
  const [currentScenario, setCurrentScenario] = useState(0);
  const [answers, setAnswers] = useState<{ [key: number]: string }>({});
  const [showResults, setShowResults] = useState(false);

  const handleAnswer = (scenarioId: number, answer: string) => {
    setAnswers(prev => ({ ...prev, [scenarioId]: answer }));
  };

  const handleSubmit = () => {
    const correctAnswers = scenarios.reduce((count, scenario) => {
      const userAnswer = answers[scenario.id];
      const correctOption = scenario.options.find(opt => opt.isCorrect);
      return userAnswer === correctOption?.id ? count + 1 : count;
    }, 0);

    const score = Math.round((correctAnswers / scenarios.length) * 100);
    setShowResults(true);
    
    setTimeout(() => {
      onSubmit(score);
    }, 4000);
  };

  const allAnswered = scenarios.every(scenario => answers[scenario.id]);

  if (showResults) {
    const correctAnswers = scenarios.reduce((count, scenario) => {
      const userAnswer = answers[scenario.id];
      const correctOption = scenario.options.find(opt => opt.isCorrect);
      return userAnswer === correctOption?.id ? count + 1 : count;
    }, 0);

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
              {correctAnswers}/{scenarios.length} Correct
            </p>
            <p className="text-muted-foreground">
              Score: {Math.round((correctAnswers / scenarios.length) * 100)}%
            </p>
          </div>
          
          <div className="space-y-6">
            {scenarios.map((scenario) => {
              const userAnswer = answers[scenario.id];
              const correctOption = scenario.options.find(opt => opt.isCorrect);
              const userOption = scenario.options.find(opt => opt.id === userAnswer);
              const isCorrect = userAnswer === correctOption?.id;
              
              return (
                <div 
                  key={scenario.id}
                  className={`p-4 rounded-lg border ${
                    isCorrect ? 'border-success bg-success/10' : 'border-destructive bg-destructive/10'
                  }`}
                >
                  <div className="flex items-start justify-between mb-3">
                    <h4 className="font-semibold">{scenario.title}</h4>
                    {isCorrect ? (
                      <CheckCircle className="h-5 w-5 text-success mt-1" />
                    ) : (
                      <AlertTriangle className="h-5 w-5 text-destructive mt-1" />
                    )}
                  </div>
                  
                  <p className="text-sm text-muted-foreground mb-3">
                    {scenario.scenario}
                  </p>
                  
                  <div className="space-y-2">
                    <div className="text-sm">
                      <span className="font-medium">Your answer: </span>
                      <span className={isCorrect ? "text-success" : "text-destructive"}>
                        {userOption?.text}
                      </span>
                    </div>
                    
                    {!isCorrect && (
                      <div className="text-sm">
                        <span className="font-medium">Correct answer: </span>
                        <span className="text-success">{correctOption?.text}</span>
                      </div>
                    )}
                    
                    <div className="text-sm text-muted-foreground italic">
                      💡 {scenario.explanation}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-6 p-4 bg-muted/30 rounded-lg">
            <h4 className="font-semibold mb-2">Social Engineering Defense Tips:</h4>
            <ul className="text-sm space-y-1 text-muted-foreground">
              <li>• Always verify identity through official channels</li>
              <li>• Be suspicious of urgent or high-pressure requests</li>
              <li>• Never share passwords or sensitive information over phone/email</li>
              <li>• Trust your instincts - if something feels wrong, it probably is</li>
              <li>• Report suspicious activities to security team</li>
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
            <Users className="h-6 w-6 text-accent" />
            Social Engineering Defense Challenge
          </CardTitle>
          <CardDescription>
            Navigate through realistic social engineering scenarios. Choose the best response to protect yourself and your organization.
          </CardDescription>
        </CardHeader>
      </Card>

      {/* Scenario Navigation */}
      <div className="flex gap-2 justify-center flex-wrap">
        {scenarios.map((_, index) => (
          <Button
            key={index}
            variant={currentScenario === index ? "cyber" : "outline"}
            size="sm"
            onClick={() => setCurrentScenario(index)}
            className="relative"
          >
            Scenario {index + 1}
            {answers[scenarios[index].id] && (
              <div className="absolute -top-1 -right-1 w-3 h-3 bg-success rounded-full" />
            )}
          </Button>
        ))}
      </div>

      {/* Current Scenario */}
      <Card className="cyber-card">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-warning" />
              {scenarios[currentScenario].title}
            </CardTitle>
            <Badge variant="outline">
              {currentScenario + 1} of {scenarios.length}
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            <div className="bg-muted/30 p-4 rounded-lg">
              <p className="text-sm leading-relaxed">
                {scenarios[currentScenario].scenario}
              </p>
            </div>

            <div className="space-y-4">
              <h4 className="font-semibold">How would you respond?</h4>
              <RadioGroup 
                value={answers[scenarios[currentScenario].id] || ""} 
                onValueChange={(value) => handleAnswer(scenarios[currentScenario].id, value)}
              >
                {scenarios[currentScenario].options.map((option) => (
                  <div key={option.id} className="flex items-start space-x-3 p-3 rounded-lg hover:bg-muted/30 transition-colors">
                    <RadioGroupItem value={option.id} id={option.id} className="mt-1" />
                    <Label htmlFor={option.id} className="text-sm leading-relaxed cursor-pointer flex-1">
                      {option.text}
                    </Label>
                  </div>
                ))}
              </RadioGroup>
            </div>

            <div className="flex gap-2 justify-between">
              <Button 
                variant="outline" 
                onClick={() => setCurrentScenario(Math.max(0, currentScenario - 1))}
                disabled={currentScenario === 0}
              >
                Previous
              </Button>
              <Button 
                variant="outline" 
                onClick={() => setCurrentScenario(Math.min(scenarios.length - 1, currentScenario + 1))}
                disabled={currentScenario === scenarios.length - 1}
              >
                Next
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Submit Button */}
      <div className="text-center">
        <Button 
          onClick={handleSubmit}
          disabled={!allAnswered}
          size="lg"
          variant="cyber"
          className="animate-pulse-glow"
        >
          Submit Challenge ({Object.keys(answers).length}/{scenarios.length} answered)
        </Button>
      </div>
    </div>
  );
}