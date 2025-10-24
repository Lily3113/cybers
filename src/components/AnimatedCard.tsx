import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { ReactNode } from "react";

interface AnimatedCardProps {
  children: ReactNode;
  className?: string;
  onClick?: () => void;
  disabled?: boolean;
  delay?: number;
}

export const AnimatedCard = ({ 
  children, 
  className, 
  onClick, 
  disabled = false,
  delay = 0 
}: AnimatedCardProps) => {
  return (
    <Card
      className={cn(
        "cyber-card transition-all duration-300 hover:scale-105 hover:shadow-cyber cursor-pointer animate-fade-in",
        disabled && "opacity-60 cursor-not-allowed hover:scale-100",
        className
      )}
      style={{ animationDelay: `${delay}ms` }}
      onClick={disabled ? undefined : onClick}
    >
      {children}
    </Card>
  );
};