import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Link } from "react-router-dom";
import { Shield, Lock, Zap, Users, ArrowRight } from "lucide-react";
import { useEffect, useState } from "react";

const Index = () => {
  const [typedText, setTypedText] = useState("");
  const fullText = "Welcome to CyberShield Academy";
  
  useEffect(() => {
    let currentIndex = 0;
    const typingInterval = setInterval(() => {
      if (currentIndex <= fullText.length) {
        setTypedText(fullText.slice(0, currentIndex));
        currentIndex++;
      } else {
        clearInterval(typingInterval);
      }
    }, 50);
    
    return () => clearInterval(typingInterval);
  }, []);

  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* Animated Background */}
      <div className="fixed inset-0 hero-gradient opacity-95">
        {/* Floating particles */}
        <div className="absolute inset-0">
          {[...Array(10)].map((_, i) => (
            <div
              key={i}
              className="absolute w-1 h-1 bg-cyber-bright-cyan rounded-full animate-[float_20s_ease-in-out_infinite]"
              style={{
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
                animationDelay: `${Math.random() * 5}s`,
                opacity: Math.random() * 0.5 + 0.2,
              }}
            />
          ))}
        </div>

        {/* Grid pattern */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute inset-0" 
            style={{
              backgroundImage: `linear-gradient(hsl(var(--cyber-bright-cyan)) 1px, transparent 1px),
                              linear-gradient(90deg, hsl(var(--cyber-bright-cyan)) 1px, transparent 1px)`,
              backgroundSize: '50px 50px',
            }}
          />
        </div>

        {/* Floating icons */}
        {[Shield, Lock, Zap, Users].map((Icon, i) => (
          <div
            key={i}
            className="absolute opacity-10 animate-[float_8s_ease-in-out_infinite]"
            style={{
              left: `${20 + i * 20}%`,
              top: `${20 + i * 15}%`,
              animationDelay: `${i * 1.5}s`,
            }}
          >
            <Icon className="w-24 h-24 text-white" />
          </div>
        ))}
      </div>

      {/* Main Content - Centered */}
      <div className="relative z-10 min-h-screen flex items-center justify-center px-4 py-20">
        <div className="max-w-4xl mx-auto text-center">
          {/* Header */}
          <div className="mb-8 animate-fade-in">
            <h1 className="font-heading text-5xl md:text-7xl font-bold text-white mb-4">
              {typedText}
              <span className="inline-block w-1 h-12 md:h-16 bg-cyber-bright-cyan ml-2 animate-pulse align-middle" />
            </h1>
          </div>

          {/* Welcome paragraph */}
          <p className="text-lg md:text-2xl text-white/90 mb-6 leading-relaxed max-w-3xl mx-auto animate-[slide-up_0.8s_ease-out]">
            Step into the future of cybersecurity education. 
            <span className="block mt-2 text-cyber-bright-cyan font-semibold">
              Learn by doing. Master by playing. Defend with confidence.
            </span>
          </p>

          <p className="text-base md:text-lg text-white/80 mb-12 max-w-2xl mx-auto animate-[slide-up_1s_ease-out]">
            Join a community of aspiring cybersecurity professionals mastering phishing defense, 
            password security, network protection, and more through gamified challenges and 
            real-world scenarios. No boring lectures—just interactive learning that sticks.
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-16 animate-[fade-in_1.2s_ease-out]">
            <Button 
              asChild 
              size="lg"
              className="group relative overflow-hidden bg-white hover:bg-white/90 text-cyber-deep-blue font-semibold px-8 py-6 text-lg rounded-xl transition-all duration-300 hover:scale-105 hover:shadow-2xl"
            >
              <Link to="/learn" className="flex items-center gap-2">
                <Shield className="w-5 h-5" />
                Start Learning Now
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </Link>
            </Button>

            <Button 
              asChild 
              size="lg"
              variant="outline"
              className="group relative overflow-hidden bg-transparent border-2 border-white hover:bg-white/10 text-white font-semibold px-8 py-6 text-lg rounded-xl transition-all duration-300 hover:scale-105 hover:shadow-2xl"
            >
              <Link to="/challenges" className="flex items-center gap-2">
                <Zap className="w-5 h-5" />
                Explore Challenges
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </Link>
            </Button>
          </div>

          {/* Feature highlights */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto animate-[fade-in_1.4s_ease-out]">
            <Card className="bg-white/10 backdrop-blur-sm border-white/20 hover:bg-white/15 transition-all duration-300 hover:scale-105 group">
              <CardContent className="p-6 text-center">
                <div className="w-14 h-14 mx-auto mb-4 rounded-full bg-cyber-bright-cyan/20 flex items-center justify-center group-hover:bg-cyber-bright-cyan/30 transition-colors">
                  <Shield className="h-7 w-7 text-cyber-bright-cyan" />
                </div>
                <h3 className="font-heading text-lg font-semibold text-white mb-2">Interactive Lessons</h3>
                <p className="text-white/70 text-sm">
                  Hands-on learning modules that make complex security concepts simple
                </p>
              </CardContent>
            </Card>

            <Card className="bg-white/10 backdrop-blur-sm border-white/20 hover:bg-white/15 transition-all duration-300 hover:scale-105 group">
              <CardContent className="p-6 text-center">
                <div className="w-14 h-14 mx-auto mb-4 rounded-full bg-cyber-success-green/20 flex items-center justify-center group-hover:bg-cyber-success-green/30 transition-colors">
                  <Zap className="h-7 w-7 text-cyber-success-green" />
                </div>
                <h3 className="font-heading text-lg font-semibold text-white mb-2">Real Challenges</h3>
                <p className="text-white/70 text-sm">
                  Test your skills with realistic phishing scenarios and security puzzles
                </p>
              </CardContent>
            </Card>

            <Card className="bg-white/10 backdrop-blur-sm border-white/20 hover:bg-white/15 transition-all duration-300 hover:scale-105 group">
              <CardContent className="p-6 text-center">
                <div className="w-14 h-14 mx-auto mb-4 rounded-full bg-cyber-warning-orange/20 flex items-center justify-center group-hover:bg-cyber-warning-orange/30 transition-colors">
                  <Users className="h-7 w-7 text-cyber-warning-orange" />
                </div>
                <h3 className="font-heading text-lg font-semibold text-white mb-2">Earn Rewards</h3>
                <p className="text-white/70 text-sm">
                  Collect badges, build streaks, and climb the leaderboard
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* Scroll indicator */}
      <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 z-20 animate-bounce">
        <div className="w-6 h-10 border-2 border-white/30 rounded-full flex items-start justify-center p-2">
          <div className="w-1 h-2 bg-white rounded-full animate-pulse" />
        </div>
      </div>
    </div>
  );
};

export default Index;
