import { useEffect, useState } from 'react';

interface ConfettiPiece {
  id: number;
  x: number;
  y: number;
  color: string;
  delay: number;
}

interface ConfettiEffectProps {
  trigger: boolean;
  onComplete?: () => void;
}

export const ConfettiEffect = ({ trigger, onComplete }: ConfettiEffectProps) => {
  const [pieces, setPieces] = useState<ConfettiPiece[]>([]);

  useEffect(() => {
    if (trigger) {
      const colors = ['#00C2FF', '#2ECC71', '#F39C12', '#E74C3C', '#9B59B6'];
      const newPieces: ConfettiPiece[] = [];

      for (let i = 0; i < 20; i++) {
        newPieces.push({
          id: i,
          x: Math.random() * window.innerWidth,
          y: window.innerHeight + 100,
          color: colors[Math.floor(Math.random() * colors.length)],
          delay: Math.random() * 500,
        });
      }

      setPieces(newPieces);

      // Clear confetti after animation
      const timer = setTimeout(() => {
        setPieces([]);
        onComplete?.();
      }, 2000);

      return () => clearTimeout(timer);
    }
  }, [trigger, onComplete]);

  if (!pieces.length) return null;

  return (
    <div className="fixed inset-0 pointer-events-none z-50 overflow-hidden">
      {pieces.map((piece) => (
        <div
          key={piece.id}
          className="absolute w-3 h-3 animate-confetti"
          style={{
            left: `${piece.x}px`,
            top: `${piece.y}px`,
            backgroundColor: piece.color,
            animationDelay: `${piece.delay}ms`,
            transform: 'rotate(45deg)',
          }}
        />
      ))}
    </div>
  );
};