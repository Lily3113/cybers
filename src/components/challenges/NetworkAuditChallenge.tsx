import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Network, Shield, AlertTriangle, CheckCircle, Wifi, Router, Server } from "lucide-react";

interface NetworkAuditChallengeProps {
  onSubmit: (score: number) => void;
}

const networkIssues = [
  {
    id: 1,
    type: "Weak WiFi Encryption",
    description: "Guest WiFi network using WEP encryption",
    severity: "High",
    category: "Wireless Security",
    isVulnerability: true,
    icon: <Wifi className="h-5 w-5" />,
    fix: "Upgrade to WPA3 encryption and implement proper guest network isolation"
  },
  {
    id: 2,
    type: "Firewall Configuration",
    description: "Properly configured firewall blocking unnecessary ports",
    severity: "Good",
    category: "Network Security",
    isVulnerability: false,
    icon: <Shield className="h-5 w-5" />,
    fix: "No action needed - maintain current configuration"
  },
  {
    id: 3,
    type: "Open Admin Port",
    description: "SSH port 22 open to all internet traffic",
    severity: "Critical",
    category: "Access Control",
    isVulnerability: true,
    icon: <Server className="h-5 w-5" />,
    fix: "Restrict SSH access to specific IP ranges and implement key-based authentication"
  },
  {
    id: 4,
    type: "Network Monitoring",
    description: "Active intrusion detection system monitoring traffic",
    severity: "Good",
    category: "Monitoring",
    isVulnerability: false,
    icon: <Network className="h-5 w-5" />,
    fix: "No action needed - continue monitoring and updating signatures"
  },
  {
    id: 5,
    type: "Default Passwords",
    description: "Router using manufacturer default admin credentials",
    severity: "Critical",
    category: "Authentication",
    isVulnerability: true,
    icon: <Router className="h-5 w-5" />,
    fix: "Change default passwords immediately and enable two-factor authentication"
  },
  {
    id: 6,
    type: "Network Segmentation",
    description: "IoT devices isolated on separate VLAN",
    severity: "Good",
    category: "Network Architecture",
    isVulnerability: false,
    icon: <Network className="h-5 w-5" />,
    fix: "No action needed - good security practice implemented"
  },
  {
    id: 7,
    type: "Unencrypted Traffic",
    description: "Internal services transmitting data in plain text",
    severity: "Medium",
    category: "Data Protection",
    isVulnerability: true,
    icon: <AlertTriangle className="h-5 w-5" />,
    fix: "Implement TLS encryption for all internal communications"
  },
  {
    id: 8,
    type: "Regular Updates",
    description: "All network devices running latest firmware",
    severity: "Good",
    category: "Patch Management",
    isVulnerability: false,
    icon: <CheckCircle className="h-5 w-5" />,
    fix: "No action needed - maintain update schedule"
  }
];

const getSeverityColor = (severity: string) => {
  switch (severity) {
    case "Critical":
      return "bg-destructive text-destructive-foreground";
    case "High":
      return "bg-warning text-warning-foreground";
    case "Medium":
      return "bg-accent text-accent-foreground";
    case "Good":
      return "bg-success text-success-foreground";
    default:
      return "bg-muted text-muted-foreground";
  }
};

const getCategoryColor = (category: string) => {
  const colors = [
    "border-l-accent", "border-l-warning", "border-l-success", 
    "border-l-destructive", "border-l-secondary"
  ];
  return colors[category.length % colors.length];
};

export default function NetworkAuditChallenge({ onSubmit }: NetworkAuditChallengeProps) {
  const [selectedIssues, setSelectedIssues] = useState<Set<number>>(new Set());
  const [showResults, setShowResults] = useState(false);

  const handleIssueToggle = (issueId: number) => {
    const newSelected = new Set(selectedIssues);
    if (newSelected.has(issueId)) {
      newSelected.delete(issueId);
    } else {
      newSelected.add(issueId);
    }
    setSelectedIssues(newSelected);
  };

  const handleSubmit = () => {
    let score = 0;
    let totalPossibleScore = 0;

    networkIssues.forEach(issue => {
      const isSelected = selectedIssues.has(issue.id);
      if (issue.isVulnerability) {
        totalPossibleScore += issue.severity === "Critical" ? 25 : issue.severity === "High" ? 20 : 15;
        if (isSelected) {
          score += issue.severity === "Critical" ? 25 : issue.severity === "High" ? 20 : 15;
        }
      } else {
        totalPossibleScore += 10;
        if (!isSelected) {
          score += 10;
        }
      }
    });

    const finalScore = Math.round((score / totalPossibleScore) * 100);
    setShowResults(true);
    
    setTimeout(() => {
      onSubmit(finalScore);
    }, 5000);
  };

  if (showResults) {
    let score = 0;
    let totalPossibleScore = 0;
    const results: Array<{issue: typeof networkIssues[0], correct: boolean, points: number}> = [];

    networkIssues.forEach(issue => {
      const isSelected = selectedIssues.has(issue.id);
      let correct = false;
      let points = 0;

      if (issue.isVulnerability) {
        const issuePoints = issue.severity === "Critical" ? 25 : issue.severity === "High" ? 20 : 15;
        totalPossibleScore += issuePoints;
        if (isSelected) {
          score += issuePoints;
          correct = true;
          points = issuePoints;
        }
      } else {
        totalPossibleScore += 10;
        if (!isSelected) {
          score += 10;
          correct = true;
          points = 10;
        }
      }

      results.push({ issue, correct, points });
    });

    const finalScore = Math.round((score / totalPossibleScore) * 100);

    return (
      <Card className="cyber-card">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CheckCircle className="h-6 w-6 text-success" />
            Audit Results
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center mb-6">
            <p className="text-3xl font-bold text-accent">
              Score: {finalScore}%
            </p>
            <p className="text-muted-foreground">
              {score}/{totalPossibleScore} points earned
            </p>
          </div>
          
          <div className="grid gap-4">
            {results.map(({ issue, correct, points }) => {
              const wasSelected = selectedIssues.has(issue.id);
              
              return (
                <div 
                  key={issue.id}
                  className={`p-4 rounded-lg border-l-4 ${getCategoryColor(issue.category)} ${
                    correct ? 'border border-success bg-success/10' : 'border border-destructive bg-destructive/10'
                  }`}
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-3">
                      {issue.icon}
                      <div>
                        <h4 className="font-semibold">{issue.type}</h4>
                        <p className="text-sm text-muted-foreground">{issue.description}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {correct ? (
                        <CheckCircle className="h-5 w-5 text-success" />
                      ) : (
                        <AlertTriangle className="h-5 w-5 text-destructive" />
                      )}
                      <Badge variant="outline">+{points}pts</Badge>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                    <div>
                      <Badge className={getSeverityColor(issue.severity)} variant="outline">
                        {issue.severity}
                      </Badge>
                      <p className="text-muted-foreground mt-1">{issue.category}</p>
                    </div>
                    
                    <div>
                      <p className="font-medium">
                        Status: {issue.isVulnerability ? "Vulnerability" : "Secure"}
                      </p>
                      <p className="text-muted-foreground">
                        Your action: {wasSelected ? "Flagged" : "Ignored"}
                      </p>
                    </div>

                    <div>
                      <p className={correct ? "text-success font-medium" : "text-destructive font-medium"}>
                        {correct ? "Correct" : "Incorrect"}
                      </p>
                    </div>
                  </div>

                  <div className="mt-3 p-3 bg-muted/30 rounded text-sm">
                    <strong>Recommended action:</strong> {issue.fix}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-6 p-4 bg-muted/30 rounded-lg">
            <h4 className="font-semibold mb-2">Network Security Best Practices:</h4>
            <ul className="text-sm space-y-1 text-muted-foreground">
              <li>• Regularly audit network configurations and access controls</li>
              <li>• Implement network segmentation to limit attack spread</li>
              <li>• Use strong encryption for all data transmission</li>
              <li>• Keep all network devices updated with latest firmware</li>
              <li>• Monitor network traffic for suspicious activities</li>
              <li>• Change default passwords and enable strong authentication</li>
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
            <Network className="h-6 w-6 text-accent" />
            Network Security Audit Challenge
          </CardTitle>
          <CardDescription>
            You're conducting a security audit of the company network. Review each finding and select the items that represent security vulnerabilities or risks.
          </CardDescription>
        </CardHeader>
      </Card>

      <Card className="cyber-card">
        <CardHeader>
          <CardTitle>Audit Findings</CardTitle>
          <CardDescription>
            Select security issues that require immediate attention ({selectedIssues.size} selected)
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4">
            {networkIssues.map((issue) => {
              const isSelected = selectedIssues.has(issue.id);
              
              return (
                <div 
                  key={issue.id}
                  className={`p-4 rounded-lg border-l-4 ${getCategoryColor(issue.category)} transition-all cursor-pointer hover:bg-muted/30 ${
                    isSelected ? 'border border-destructive bg-destructive/10' : 'border border-border'
                  }`}
                  onClick={() => handleIssueToggle(issue.id)}
                >
                  <div className="flex items-start gap-4">
                    <Checkbox 
                      checked={isSelected}
                      onChange={() => handleIssueToggle(issue.id)}
                      className="mt-1"
                    />
                    
                    <div className="flex-1">
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex items-center gap-3">
                          {issue.icon}
                          <div>
                            <h4 className="font-semibold">{issue.type}</h4>
                            <p className="text-sm text-muted-foreground">{issue.description}</p>
                          </div>
                        </div>
                        
                        <div className="flex items-center gap-2">
                          <Badge className={getSeverityColor(issue.severity)} variant="outline">
                            {issue.severity}
                          </Badge>
                          {isSelected && (
                            <Badge variant="destructive" className="animate-pulse">
                              FLAGGED
                            </Badge>
                          )}
                        </div>
                      </div>
                      
                      <div className="text-sm">
                        <Badge variant="outline" className="mr-2">
                          {issue.category}
                        </Badge>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-6 p-4 bg-muted/30 rounded-lg">
            <h4 className="font-semibold mb-2 flex items-center gap-2">
              <Shield className="h-4 w-4" />
              Audit Guidelines:
            </h4>
            <ul className="text-sm space-y-1 text-muted-foreground">
              <li>• Critical and High severity issues typically require immediate action</li>
              <li>• Look for default configurations, open ports, and weak encryption</li>
              <li>• Consider whether each finding represents a security risk</li>
              <li>• Good security practices should not be flagged as issues</li>
            </ul>
          </div>

          <div className="text-center mt-6">
            <Button 
              onClick={handleSubmit}
              size="lg"
              variant="cyber"
              className="animate-pulse-glow"
            >
              Submit Audit Report ({selectedIssues.size} issues flagged)
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}