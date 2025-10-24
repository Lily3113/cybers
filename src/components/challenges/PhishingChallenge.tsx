import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Mail, AlertTriangle, CheckCircle, X } from "lucide-react";

interface PhishingChallengeProps {
  onSubmit: (score: number) => void;
}

const phishingEmails = [
  {
    id: 1,
    sender: "security@paypal-verification.net",
    subject: "Urgent: Verify Your Account Now",
    content: "Your PayPal account has been temporarily limited. Click here to verify your identity immediately to avoid permanent suspension.",
    isPhishing: true,
    indicators: ["Suspicious domain", "Urgency tactics", "Generic greeting"]
  },
  {
    id: 2,
    sender: "notifications@amazon.com",
    subject: "Your Order #123-456-789 Has Shipped",
    content: "Your recent order has been shipped and will arrive in 2-3 business days. Track your package using the link below.",
    isPhishing: false,
    indicators: ["Legitimate domain", "Specific order details", "Professional formatting"]
  },
  {
    id: 3,
    sender: "support@microsft-security.com",
    subject: "Security Alert: Suspicious Login Detected",
    content: "We detected a suspicious login to your Microsoft account from an unknown device. If this wasn't you, click here to secure your account.",
    isPhishing: true,
    indicators: ["Misspelled domain", "Fear tactics", "Impersonation"]
  },
  {
    id: 4,
    sender: "no-reply@bankofamerica.com",
    subject: "Monthly Statement Available",
    content: "Your monthly bank statement is now available for download in your online banking portal.",
    isPhishing: false,
    indicators: ["Official domain", "Standard banking communication", "No urgent action required"]
  },
  {
    id: 5,
    sender: "winner@lottery-international.biz",
    subject: "CONGRATULATIONS! You've Won $1,000,000!",
    content: "You have been selected as the winner of our international lottery! Claim your prize by providing your personal information.",
    isPhishing: true,
    indicators: ["Too good to be true", "Unsolicited prize", "Requests personal info"]
  }
];

export default function PhishingChallenge({ onSubmit }: PhishingChallengeProps) {
  const [currentEmail, setCurrentEmail] = useState(0);
  const [answers, setAnswers] = useState<{ [key: number]: string }>({});
  const [showResults, setShowResults] = useState(false);

  const handleAnswer = (emailId: number, answer: string) => {
    setAnswers(prev => ({ ...prev, [emailId]: answer }));
  };

  const handleSubmit = () => {
    const correctAnswers = phishingEmails.reduce((count, email) => {
      const userAnswer = answers[email.id];
      const correctAnswer = email.isPhishing ? "phishing" : "legitimate";
      return userAnswer === correctAnswer ? count + 1 : count;
    }, 0);

    const score = Math.round((correctAnswers / phishingEmails.length) * 100);
    setShowResults(true);
    
    setTimeout(() => {
      onSubmit(score);
    }, 3000);
  };

  const allAnswered = phishingEmails.every(email => answers[email.id]);

  if (showResults) {
    const correctAnswers = phishingEmails.reduce((count, email) => {
      const userAnswer = answers[email.id];
      const correctAnswer = email.isPhishing ? "phishing" : "legitimate";
      return userAnswer === correctAnswer ? count + 1 : count;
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
              {correctAnswers}/{phishingEmails.length} Correct
            </p>
            <p className="text-muted-foreground">
              Score: {Math.round((correctAnswers / phishingEmails.length) * 100)}%
            </p>
          </div>
          
          <div className="space-y-4">
            {phishingEmails.map((email) => {
              const userAnswer = answers[email.id];
              const correctAnswer = email.isPhishing ? "phishing" : "legitimate";
              const isCorrect = userAnswer === correctAnswer;
              
              return (
                <div 
                  key={email.id}
                  className={`p-4 rounded-lg border ${
                    isCorrect ? 'border-success bg-success/10' : 'border-destructive bg-destructive/10'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-semibold">{email.subject}</h4>
                    {isCorrect ? (
                      <CheckCircle className="h-5 w-5 text-success" />
                    ) : (
                      <X className="h-5 w-5 text-destructive" />
                    )}
                  </div>
                  <p className="text-sm text-muted-foreground mb-2">
                    From: {email.sender}
                  </p>
                  <div className="flex gap-2">
                    <Badge variant={email.isPhishing ? "destructive" : "secondary"}>
                      {email.isPhishing ? "Phishing" : "Legitimate"}
                    </Badge>
                    <Badge variant="outline">
                      Your answer: {userAnswer}
                    </Badge>
                  </div>
                </div>
              );
            })}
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
            <Mail className="h-6 w-6 text-accent" />
            Phishing Detection Challenge
          </CardTitle>
          <CardDescription>
            Examine each email carefully and determine if it's legitimate or a phishing attempt.
            Look for suspicious domains, urgent language, and other red flags.
          </CardDescription>
        </CardHeader>
      </Card>

      {/* Email Navigation */}
      <div className="flex gap-2 justify-center flex-wrap">
        {phishingEmails.map((_, index) => (
          <Button
            key={index}
            variant={currentEmail === index ? "cyber" : "outline"}
            size="sm"
            onClick={() => setCurrentEmail(index)}
            className="relative"
          >
            Email {index + 1}
            {answers[phishingEmails[index].id] && (
              <div className="absolute -top-1 -right-1 w-3 h-3 bg-success rounded-full" />
            )}
          </Button>
        ))}
      </div>

      {/* Current Email */}
      <Card className="cyber-card">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Email {currentEmail + 1}</CardTitle>
            <Badge variant="outline">
              {currentEmail + 1} of {phishingEmails.length}
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="bg-muted/30 p-4 rounded-lg">
              <div className="space-y-2">
                <div>
                  <span className="font-semibold">From:</span> {phishingEmails[currentEmail].sender}
                </div>
                <div>
                  <span className="font-semibold">Subject:</span> {phishingEmails[currentEmail].subject}
                </div>
              </div>
            </div>
            
            <div className="bg-background border rounded-lg p-4">
              <p>{phishingEmails[currentEmail].content}</p>
            </div>

            <div className="space-y-3">
              <h4 className="font-semibold">Is this email legitimate or phishing?</h4>
              <RadioGroup 
                value={answers[phishingEmails[currentEmail].id] || ""} 
                onValueChange={(value) => handleAnswer(phishingEmails[currentEmail].id, value)}
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="legitimate" id="legitimate" />
                  <Label htmlFor="legitimate" className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-success" />
                    Legitimate
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="phishing" id="phishing" />
                  <Label htmlFor="phishing" className="flex items-center gap-2">
                    <AlertTriangle className="h-4 w-4 text-destructive" />
                    Phishing
                  </Label>
                </div>
              </RadioGroup>
            </div>

            <div className="flex gap-2 justify-between">
              <Button 
                variant="outline" 
                onClick={() => setCurrentEmail(Math.max(0, currentEmail - 1))}
                disabled={currentEmail === 0}
              >
                Previous
              </Button>
              <Button 
                variant="outline" 
                onClick={() => setCurrentEmail(Math.min(phishingEmails.length - 1, currentEmail + 1))}
                disabled={currentEmail === phishingEmails.length - 1}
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
          Submit Challenge ({Object.keys(answers).length}/{phishingEmails.length} answered)
        </Button>
      </div>
    </div>
  );
}