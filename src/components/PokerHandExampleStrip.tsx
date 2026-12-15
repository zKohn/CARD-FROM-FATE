import React from 'react';
import { PokerHandExampleCard } from '../data/pokerHandsGuide';
import { SUIT_DEFINITIONS } from '../utils/deck';

interface PokerHandExampleStripProps {
  cards: PokerHandExampleCard[];
  compact?: boolean;
}

export const PokerHandExampleStrip: React.FC<PokerHandExampleStripProps> = ({ cards, compact = false }) => (
  <div className={`flex items-center ${compact ? 'gap-1' : 'gap-1.5'} pt-1`}>
    {cards.map((c, idx) => {
      const def = SUIT_DEFINITIONS[c.suit] || SUIT_DEFINITIONS.W;
      return (
        <div
          key={`${c.rank}-${c.suit}-${idx}`}
          className={`${
            compact ? 'w-7 h-10 text-[10px]' : 'w-9 h-12 text-xs'
          } rounded-md border flex flex-col items-center justify-between py-0.5 px-1 select-none transition-transform ${
            c.highlighted
              ? 'bg-slate-100 border-amber-400 text-slate-900 -translate-y-1 shadow-[0_3px_10px_rgba(251,191,36,0.35)] font-black'
              : 'bg-slate-900/70 border-slate-700 text-slate-400 opacity-50'
          }`}
        >
          <span className="font-header leading-none self-start">{c.rank}</span>
          <span className={`${compact ? 'text-[11px]' : 'text-sm'} leading-none ${c.highlighted ? '' : 'grayscale'}`}>
            {def.symbol}
          </span>
        </div>
      );
    })}
  </div>
);
