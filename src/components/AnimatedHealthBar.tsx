import React, { useState, useEffect, useRef } from 'react';
import { formatGameNumber } from '../utils/numberFormat';

interface AnimatedHealthBarProps {
  currentHp: number;
  maxHp: number;
  barColor?: string;
  heightClass?: string;
  isInfinite?: boolean;
}

export const AnimatedHealthBar: React.FC<AnimatedHealthBarProps> = ({
  currentHp,
  maxHp,
  barColor = 'from-emerald-500 to-teal-400',
  heightClass = 'h-3.5',
  isInfinite = false
}) => {
  const safeMax = Math.max(1, maxHp);
  const [displayedHp, setDisplayedHp] = useState(currentHp);
  const [ghostHpPct, setGhostHpPct] = useState((currentHp / safeMax) * 100);
  const prevHpRef = useRef(currentHp);
  const displayedHpRef = useRef(currentHp);

  useEffect(() => {
    const prev = prevHpRef.current;
    if (prev === currentHp) return;

    const startVal = displayedHpRef.current;
    const endVal = currentHp;
    const duration = 400;
    const startTime = performance.now();
    let rafId = 0;

    const animateNumber = (now: number) => {
      const progress = Math.min(1, (now - startTime) / duration);
      const ease = 1 - Math.pow(1 - progress, 3);
      const currentVal = Math.round(startVal + (endVal - startVal) * ease);
      displayedHpRef.current = currentVal;
      setDisplayedHp(currentVal);

      if (progress < 1) {
        rafId = requestAnimationFrame(animateNumber);
      } else {
        displayedHpRef.current = endVal;
        setDisplayedHp(endVal);
      }
    };

    rafId = requestAnimationFrame(animateNumber);
    prevHpRef.current = currentHp;

    const nextPct = Math.max(0, Math.min(100, (currentHp / safeMax) * 100));
    if (currentHp < prev) {
      const timer = setTimeout(() => setGhostHpPct(nextPct), 350);
      return () => {
        cancelAnimationFrame(rafId);
        clearTimeout(timer);
      };
    }

    setGhostHpPct(nextPct);
    return () => cancelAnimationFrame(rafId);
  }, [currentHp, safeMax]);

  const currentHpPct = Math.max(0, Math.min(100, (currentHp / safeMax) * 100));

  return (
    <div className="w-full">
      <div className="flex justify-between items-center text-[10px] font-pixel mb-1 text-slate-300 tabular-nums">
        <span className="font-bold tracking-wider">
          {isInfinite ? (
            <>INF <span className="text-slate-400">/</span> INF</>
          ) : (
            <>{formatGameNumber(displayedHp)} <span className="text-slate-400">/</span> {formatGameNumber(safeMax)}</>
          )}
        </span>
        <span className="text-[9px] font-mono text-slate-400">
          {isInfinite ? '100%' : `${Math.round((displayedHp / safeMax) * 100)}%`}
        </span>
      </div>

      <div className={`w-full ${heightClass} bg-slate-950 rounded-full overflow-hidden border border-slate-700 p-0.5 shadow-inner relative`}>
        <div
          className="absolute top-0.5 bottom-0.5 left-0.5 bg-rose-500/60 rounded-full transition-all duration-500 ease-out"
          style={{ width: `${ghostHpPct}%` }}
        />

        <div
          className={`h-full bg-gradient-to-r ${barColor} rounded-full transition-all duration-200 ease-out shadow-sm relative z-10`}
          style={{ width: `${currentHpPct}%` }}
        >
          <div className="absolute inset-0 bg-white/20 rounded-full pointer-events-none" />
        </div>
      </div>
    </div>
  );
};
