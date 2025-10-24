import { useEffect, useState } from 'react';

export const CustomCursor = () => {
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isPointer, setIsPointer] = useState(false);

  useEffect(() => {
    const updatePosition = (e: MouseEvent) => {
      setPosition({ x: e.clientX, y: e.clientY });
      
      const target = e.target as HTMLElement;
      const isClickable = 
        target.tagName === 'BUTTON' ||
        target.tagName === 'A' ||
        target.getAttribute('role') === 'button' ||
        target.closest('button') ||
        target.closest('a') ||
        target.closest('[role="button"]');
      
      setIsPointer(!!isClickable);
    };

    window.addEventListener('mousemove', updatePosition);
    return () => window.removeEventListener('mousemove', updatePosition);
  }, []);

  return (
    <>
      {/* Outer crosshair ring */}
      <div
        className="fixed pointer-events-none z-[9999] transition-all duration-100 ease-out"
        style={{
          left: `${position.x}px`,
          top: `${position.y}px`,
          transform: `translate(-50%, -50%) scale(${isPointer ? 1.3 : 1})`,
        }}
      >
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          className="drop-shadow-[0_0_4px_rgba(0,194,255,0.6)]"
        >
          <circle
            cx="12"
            cy="12"
            r="9"
            stroke="hsl(var(--cyber-bright-cyan))"
            strokeWidth="1.5"
            fill="none"
            opacity="0.8"
          />
          {/* Crosshair lines */}
          <line x1="12" y1="0" x2="12" y2="5" stroke="hsl(var(--cyber-bright-cyan))" strokeWidth="1.5" opacity="0.8" />
          <line x1="12" y1="19" x2="12" y2="24" stroke="hsl(var(--cyber-bright-cyan))" strokeWidth="1.5" opacity="0.8" />
          <line x1="0" y1="12" x2="5" y2="12" stroke="hsl(var(--cyber-bright-cyan))" strokeWidth="1.5" opacity="0.8" />
          <line x1="19" y1="12" x2="24" y2="12" stroke="hsl(var(--cyber-bright-cyan))" strokeWidth="1.5" opacity="0.8" />
        </svg>
      </div>
      
      {/* Center dot */}
      <div
        className="fixed pointer-events-none z-[9999] transition-all duration-100 ease-out"
        style={{
          left: `${position.x}px`,
          top: `${position.y}px`,
          transform: 'translate(-50%, -50%)',
        }}
      >
        <div 
          className={`rounded-full transition-all duration-100 ${
            isPointer ? 'w-2 h-2 bg-[hsl(var(--cyber-bright-cyan))] shadow-[0_0_8px_rgba(0,194,255,1)]' : 'w-1.5 h-1.5 bg-[hsl(var(--cyber-bright-cyan))] shadow-[0_0_4px_rgba(0,194,255,0.8)]'
          }`} 
        />
      </div>
    </>
  );
};
