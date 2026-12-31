import React from 'react';
import { CardSkinId, DeckTheme } from '../types';
import { getCardSkinStyle } from '../utils/equipmentStyle';
import { CardSkinOverlay } from './CardSkinOverlay';

interface DeckPileProps {
  deckRef: React.RefObject<HTMLDivElement>;
  deckCount: number;
  totalDeckSize?: number;
  deckTheme?: DeckTheme;
  cardSkin?: CardSkinId;
  shufflePulseKey?: number;
  onClick?: () => void;
  disabled?: boolean;
  compact?: boolean;
  trainingPickerHint?: boolean;
}

export const DeckPile: React.FC<DeckPileProps> = ({
  deckRef,
  deckCount,
  totalDeckSize = 52,
  deckTheme: _deckTheme = 'elfico',
  cardSkin = 'classic',
  shufflePulseKey = 0,
  onClick,
  disabled = false,
  compact = false,
  trainingPickerHint = false
}) => {
  const skin = getCardSkinStyle(cardSkin);
  return (
    <div
      ref={deckRef}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick && !disabled ? 0 : undefined}
      aria-disabled={onClick ? disabled : undefined}
      aria-label={`Inspecionar baralho: ${deckCount} de ${totalDeckSize} cartas restantes`}
      onClick={!disabled ? onClick : undefined}
      onKeyDown={(e) => {
        if (!disabled && onClick && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault();
          onClick();
        }
      }}
      className={`relative shrink-0 select-none cursor-pointer transition-all duration-300 transform group ${
        disabled ? 'opacity-60 cursor-not-allowed' : 'hover:-translate-y-2 hover:scale-105 active:scale-95'
      } ${trainingPickerHint ? 'ring-2 ring-cyan-400/80 shadow-[0_0_16px_rgba(34,211,238,0.45)]' : ''}`}
      title={
        trainingPickerHint
          ? 'Modo Treino: clique no baralho para escolher as cartas da sua mão'
          : 'Baralho: clique para inspecionar as cartas restantes'
      }
      style={{
        width: compact ? '4.8rem' : '5.5rem',
        height: compact ? '7rem' : '8rem'
      }}
    >
      {/* 3D Stack Underlayers: Cartas empilhadas embaixo dando profundidade realista (Arcano style) */}
      <div className="absolute inset-0 translate-x-2.5 translate-y-2.5 bg-slate-950 border-2 border-slate-800 rounded-none pointer-events-none shadow-2xl" />
      <div className="absolute inset-0 translate-x-1.5 translate-y-1.5 bg-slate-900 border-2 border-slate-700/80 rounded-none pointer-events-none" />
      <div className="absolute inset-0 translate-x-0.5 translate-y-0.5 bg-slate-800 border-2 border-slate-600/80 rounded-none pointer-events-none" />

      {/* Top Card Back Face */}
      <div
        key={shufflePulseKey}
        className={`relative w-full h-full ${skin.deckBackClass} border-2 ${skin.deckBorderClass} ${shufflePulseKey > 0 ? 'animate-deck-riffle' : ''} ${compact ? 'p-1' : 'p-1.5'} flex flex-col justify-end items-center rounded-none shadow-[0_0_20px_rgba(0,0,0,0.8)] overflow-hidden group-hover:brightness-110 group-hover:shadow-[0_0_25px_rgba(251,191,36,0.5)]`}
      >
        {/* Arte vetorial progressiva da Skin do Baralho (filigranas, runas e brilho por raridade) */}
        <CardSkinOverlay skinId={cardSkin} variant="back" compact={compact} />

        {/* Center: Arcane Card Back Emblem */}
        <div className="z-10 my-auto flex flex-col items-center justify-center">
          <div className={`${compact ? 'w-6 h-6' : 'w-8 h-8'} rounded-none border bg-slate-950/85 flex items-center justify-center shadow-inner relative group-hover:rotate-45 transition-transform duration-500 ${skin.deckEmblemClass}`}>
            <span className={`${compact ? 'text-xs' : 'text-sm'} filter drop-shadow-[0_0_6px_rgba(251,191,36,0.8)]`}>
              ✦
            </span>
          </div>
        </div>

        {/* Bottom: Deck Count Badge */}
        <div className="z-10 w-full pb-0.5">
          <div className={`bg-slate-950/90 border px-1 py-0.5 text-center shadow-md ${trainingPickerHint ? 'border-cyan-400/80' : 'border-amber-400/70'}`}>
            <span className={`font-header font-black text-xs block leading-tight ${trainingPickerHint ? 'text-cyan-300' : 'text-amber-300'}`}>
              {deckCount}
              <span className="text-[9px] text-slate-400 font-normal">/{totalDeckSize}</span>
            </span>
          </div>
        </div>

        {/* Subtle Shine Reflection */}
        <div className="absolute -top-12 -left-12 w-24 h-24 bg-gradient-to-br from-white/10 to-transparent rotate-45 pointer-events-none" />
      </div>
    </div>
  );
};
