import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Menu, Shield, BookOpen, Target, Award, Trophy, User, MessageSquare } from "lucide-react";

const navItems = [
  { href: "/learn", label: "Learn" },
  { href: "/challenges", label: "Challenges" },
  { href: "/badges", label: "Badges" },
  { href: "/leaderboard", label: "Leaderboard" },
  { href: "/profile", label: "Profile" },
  { href: "/feedback", label: "Feedback" },
];

export function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();

  const isActive = (path: string) => location.pathname === path;

  return (
    <nav className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto px-4">
        <div className="flex h-16 items-center justify-between">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2 flex-shrink-0">
            <Shield className="h-7 w-7 md:h-8 md:w-8 text-accent" />
            <span className="font-heading text-lg md:text-xl font-bold bg-gradient-cyber bg-clip-text text-transparent">
              CyberShield
            </span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-1 lg:space-x-2">
            {navItems.map(({ href, label }) => (
              <Link
                key={href}
                to={href}
                className={`px-3 py-2 text-sm font-medium rounded-md transition-all ${
                  isActive(href) 
                    ? "text-accent bg-accent/10" 
                    : "text-foreground/70 hover:text-accent hover:bg-accent/5"
                }`}
              >
                {label}
              </Link>
            ))}
          </nav>

          {/* Mobile Menu Button */}
          <Sheet open={isOpen} onOpenChange={setIsOpen}>
            <SheetTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="md:hidden hover:bg-accent/10"
              >
                <Menu className="h-6 w-6 text-foreground" />
                <span className="sr-only">Toggle Menu</span>
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-[280px] sm:w-[320px]">
              <div className="flex flex-col h-full">
                <Link 
                  to="/" 
                  className="flex items-center space-x-2 pb-6 border-b" 
                  onClick={() => setIsOpen(false)}
                >
                  <Shield className="h-6 w-6 text-accent" />
                  <span className="font-heading font-bold text-lg">CyberShield Academy</span>
                </Link>
                
                <nav className="flex flex-col space-y-1 mt-6">
                  {navItems.map(({ href, label }) => (
                    <Link
                      key={href}
                      to={href}
                      onClick={() => setIsOpen(false)}
                      className={`px-4 py-3 text-base font-medium rounded-lg transition-all ${
                        isActive(href)
                          ? "text-accent bg-accent/10 font-semibold"
                          : "text-foreground/70 hover:text-accent hover:bg-accent/5"
                      }`}
                    >
                      {label}
                    </Link>
                  ))}
                </nav>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </nav>
  );
}