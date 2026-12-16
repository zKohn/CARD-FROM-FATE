import React from 'react';
import { PokerHandExampleCard } from '../data/pokerHandsGuide';
import { SuitIcon, SuitCardFrame } from './SuitIcon';

interface PokerHandExampleStripProps {
  cards: PokerHandExampleCard[];
  compact?: boolean;
}

export const PokerHandExampleStrip: React.FC<PokerHandExampleStripProps> = ({ cards, compact = false }) => (
  <div className={`flex items-center ${compact ? 'gap-1' : 'gap-1.5'} pt-1`}>
    {cards.map((c, idx) => (
      <div
        key={`${c.rank}-${c.suit}-${idx}`}
        className={`relative overflow-hidden ${
          compact ? 'w-7 h-10 text-[10px]' : 'w-9 h-12 text-xs'
        } rounded-md border flex flex-col items-center justify-between py-0.5 px-1 select-none transition-transform ${
          c.highlighted
            ? 'bg-slate-100 border-amber-400 text-slate-900 -translate-y-1 shadow-[0_3px_10px_rgba(251,191,36,0.35)] font-black'
            : 'bg-slate-900/70 border-slate-700 text-slate-400 opacity-50'
        }`}
      >
        <SuitCardFrame suit={c.suit} compact={true} />
        <span className="font-header leading-none self-start z-10">{c.rank}</span>
        <span className={`z-10 leading-none ${c.highlighted ? '' : 'grayscale opacity-75'}`}>
          <SuitIcon suit={c.suit} size={compact ? 11 : 14} />
        </span>
      </div>
    ))}
  </div>
);
