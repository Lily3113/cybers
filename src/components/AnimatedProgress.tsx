import { useEffect, useState } from 'react';
import { Progress } from '@/components/ui/progress';

interface AnimatedProgressProps {
  value: number;
  className?: string;
}

export const AnimatedProgress = ({ value, className }: AnimatedProgressProps) => {
  const [animatedValue, setAnimatedValue] = useState(0);

  useEffect(() => {
    const timer = setTimeout(() => {
      setAnimatedValue(value);
    }, 100);

    return () => clearTimeout(timer);
  }, [value]);

  return (
    <Progress 
      value={animatedValue} 
      className={`h-2 transition-all duration-1000 ease-out ${className}`}
    />
  );
};
