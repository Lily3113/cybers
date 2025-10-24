import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Lock, Key, CheckCircle, AlertTriangle, Eye, EyeOff } from "lucide-react";

interface CryptoChallengeProps {
  onSubmit: (score: number) => void;
}

const challenges = [
  {
    id: 1,
    type: "Caesar Cipher",
    description: "Decrypt this message shifted by 3 positions: 'FDHVDU FLSKHU'",
    answer: "CAESAR CIPHER",
    hint: "Each letter is shifted forward by 3 positions in the alphabet",
    points: 20
  },
  {
    id: 2,
    type: "Base64 Decode",
    description: "Decode this Base64 string: 'U0VDVVJJVFk='",
    answer: "SECURITY",
    hint: "This is a common encoding format used in web applications",
    points: 15
  },
  {
    id: 3,
    type: "ROT13",
    description: "Decrypt this ROT13 message: 'PELCGBTENCUL'",
    answer: "CRYPTOGRAPHY",
    hint: "ROT13 rotates each letter by 13 positions",
    points: 15
  },
  {
    id: 4,
    type: "Substitution",
    description: "Decrypt with A=1, B=2, etc: '8 1 3 11 5 18'",
    answer: "HACKER",
    hint: "Convert numbers back to letters (1=A, 2=B, 3=C...)",
    points: 25
  }
];

const securityQuestions = [
  {
    id: 1,
    question: "Which encryption standard is currently recommended for securing WiFi networks?",
    options: ["WEP", "WPA", "WPA2", "WPA3"],
    correct: 3,
    explanation: "WPA3 is the latest and most secure WiFi encryption standard",
    points: 10
  },
  {
    id: 2,
    question: "What is the main advantage of asymmetric encryption over symmetric encryption?",
    options: [
      "It's faster",
      "It uses shorter keys", 
      "It doesn't require sharing secret keys",
      "It's easier to implement"
    ],
    correct: 2,
    explanation: "Asymmetric encryption uses public/private key pairs, eliminating the need to share secret keys",
    points: 15
  },
  {
    id: 3,
    question: "What does 'hashing' provide in cybersecurity?",
    options: [
      "Data encryption",
      "Data compression",
      "Data integrity verification",
      "Data transmission"
    ],
    correct: 2,
    explanation: "Hashing creates a fixed-size output that can verify if data has been tampered with",
    points: 10
  }
];

export default function CryptoChallenge({ onSubmit }: CryptoChallengeProps) {
  const [answers, setAnswers] = useState<{ [key: string]: string }>({});
  const [showHints, setShowHints] = useState<{ [key: number]: boolean }>({});
  const [currentSection, setCurrentSection] = useState<"decryption" | "questions">("decryption");
  const [showResults, setShowResults] = useState(false);

  const toggleHint = (challengeId: number) => {
    setShowHints(prev => ({ ...prev, [challengeId]: !prev[challengeId] }));
  };

  const handleAnswerChange = (key: string, value: string) => {
    setAnswers(prev => ({ ...prev, [key]: value.toUpperCase() }));
  };

  const handleSubmit = () => {
    let score = 0;
    let maxScore = 0;

    // Score decryption challenges
    challenges.forEach(challenge => {
      maxScore += challenge.points;
      const userAnswer = answers[`decrypt_${challenge.id}`];
      if (userAnswer && userAnswer.trim() === challenge.answer) {
        score += challenge.points;
      }
    });

    // Score security questions
    securityQuestions.forEach(question => {
      maxScore += question.points;
      const userAnswer = answers[`question_${question.id}`];
      if (userAnswer && parseInt(userAnswer) === question.correct) {
        score += question.points;
      }
    });

    const finalScore = Math.round((score / maxScore) * 100);
    setShowResults(true);
    
    setTimeout(() => {
      onSubmit(finalScore);
    }, 4000);
  };

  const allDecryptionAnswered = challenges.every(c => answers[`decrypt_${c.id}`]);
  const allQuestionsAnswered = securityQuestions.every(q => answers[`question_${q.id}`]);
  const allAnswered = allDecryptionAnswered && allQuestionsAnswered;

  if (showResults) {
    let score = 0;
    let maxScore = 0;
    const results: Array<{type: string, question: string, correct: boolean, points: number, explanation?: string}> = [];

    // Calculate decryption results
    challenges.forEach(challenge => {
      maxScore += challenge.points;
      const userAnswer = answers[`decrypt_${challenge.id}`];
      const correct = userAnswer && userAnswer.trim() === challenge.answer;
      if (correct) score += challenge.points;
      
      results.push({
        type: "Decryption",
        question: `${challenge.type}: ${challenge.description}`,
        correct: !!correct,
        points: correct ? challenge.points : 0,
        explanation: `Correct answer: ${challenge.answer}`
      });
    });

    // Calculate question results
    securityQuestions.forEach(question => {
      maxScore += question.points;
      const userAnswer = answers[`question_${question.id}`];
      const correct = userAnswer && parseInt(userAnswer) === question.correct;
      if (correct) score += question.points;
      
      results.push({
        type: "Knowledge",
        question: question.question,
        correct: !!correct,
        points: correct ? question.points : 0,
        explanation: question.explanation
      });
    });

    const finalScore = Math.round((score / maxScore) * 100);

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
              Score: {finalScore}%
            </p>
            <p className="text-muted-foreground">
              {score}/{maxScore} points earned
            </p>
          </div>
          
          <div className="space-y-4">
            {results.map((result, index) => (
              <div 
                key={index}
                className={`p-4 rounded-lg border ${
                  result.correct ? 'border-success bg-success/10' : 'border-destructive bg-destructive/10'
                }`}
              >
                <div className="flex items-start justify-between mb-2">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <Badge variant="outline">{result.type}</Badge>
                      {result.correct ? (
                        <CheckCircle className="h-4 w-4 text-success" />
                      ) : (
                        <AlertTriangle className="h-4 w-4 text-destructive" />
                      )}
                    </div>
                    <p className="font-medium">{result.question}</p>
                  </div>
                  <Badge variant="outline">+{result.points}pts</Badge>
                </div>
                
                <p className="text-sm text-muted-foreground italic">
                  💡 {result.explanation}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-6 p-4 bg-muted/30 rounded-lg">
            <h4 className="font-semibold mb-2">Cryptography in Cybersecurity:</h4>
            <ul className="text-sm space-y-1 text-muted-foreground">
              <li>• Encryption protects data confidentiality</li>
              <li>• Hashing ensures data integrity</li>
              <li>• Digital signatures provide authentication</li>
              <li>• Always use current encryption standards</li>
              <li>• Keep cryptographic keys secure</li>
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
            <Lock className="h-6 w-6 text-accent" />
            Cryptography & Security Challenge
          </CardTitle>
          <CardDescription>
            Test your knowledge of encryption, decryption, and security concepts. Complete both sections to finish the challenge.
          </CardDescription>
        </CardHeader>
      </Card>

      {/* Section Navigation */}
      <div className="flex gap-2 justify-center">
        <Button
          variant={currentSection === "decryption" ? "cyber" : "outline"}
          onClick={() => setCurrentSection("decryption")}
        >
          Decryption Puzzles
          {allDecryptionAnswered && <CheckCircle className="ml-2 h-4 w-4 text-success" />}
        </Button>
        <Button
          variant={currentSection === "questions" ? "cyber" : "outline"}
          onClick={() => setCurrentSection("questions")}
        >
          Security Knowledge
          {allQuestionsAnswered && <CheckCircle className="ml-2 h-4 w-4 text-success" />}
        </Button>
      </div>

      {currentSection === "decryption" && (
        <div className="space-y-6">
          <Card className="cyber-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Key className="h-5 w-5" />
                Decryption Challenges
              </CardTitle>
              <CardDescription>
                Solve these cryptographic puzzles. Use hints if you need help!
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {challenges.map((challenge) => (
                  <div key={challenge.id} className="p-4 border rounded-lg">
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="font-semibold">{challenge.type}</h4>
                      <div className="flex items-center gap-2">
                        <Badge variant="outline">{challenge.points}pts</Badge>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => toggleHint(challenge.id)}
                        >
                          {showHints[challenge.id] ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                          Hint
                        </Button>
                      </div>
                    </div>
                    
                    <p className="text-sm text-muted-foreground mb-3">
                      {challenge.description}
                    </p>

                    {showHints[challenge.id] && (
                      <div className="mb-3 p-2 bg-muted/30 rounded text-sm text-warning">
                        💡 {challenge.hint}
                      </div>
                    )}
                    
                    <div className="space-y-2">
                      <Label htmlFor={`decrypt_${challenge.id}`}>Your Answer:</Label>
                      <Input
                        id={`decrypt_${challenge.id}`}
                        value={answers[`decrypt_${challenge.id}`] || ""}
                        onChange={(e) => handleAnswerChange(`decrypt_${challenge.id}`, e.target.value)}
                        placeholder="Enter decrypted message..."
                        className="font-mono"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {currentSection === "questions" && (
        <div className="space-y-6">
          <Card className="cyber-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Lock className="h-5 w-5" />
                Security Knowledge Questions
              </CardTitle>
              <CardDescription>
                Answer these questions about cryptography and security concepts.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {securityQuestions.map((question) => (
                  <div key={question.id} className="p-4 border rounded-lg">
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="font-semibold">Question {question.id}</h4>
                      <Badge variant="outline">{question.points}pts</Badge>
                    </div>
                    
                    <p className="mb-4">{question.question}</p>
                    
                    <RadioGroup
                      value={answers[`question_${question.id}`] || ""}
                      onValueChange={(value) => handleAnswerChange(`question_${question.id}`, value)}
                    >
                      {question.options.map((option, index) => (
                        <div key={index} className="flex items-center space-x-2">
                          <RadioGroupItem value={index.toString()} id={`q${question.id}_${index}`} />
                          <Label htmlFor={`q${question.id}_${index}`} className="cursor-pointer">
                            {option}
                          </Label>
                        </div>
                      ))}
                    </RadioGroup>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Submit Button */}
      <div className="text-center">
        <Button 
          onClick={handleSubmit}
          disabled={!allAnswered}
          size="lg"
          variant="cyber"
          className="animate-pulse-glow"
        >
          Submit Challenge 
          {allDecryptionAnswered && allQuestionsAnswered && " Ready"}
        </Button>
        <p className="text-sm text-muted-foreground mt-2">
          Complete both sections before submitting
        </p>
      </div>
    </div>
  );
}