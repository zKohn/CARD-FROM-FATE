import React, { useState } from 'react';
import { Card, CardSkinId, CardSuit } from '../types';
import { sounds } from '../audio/soundSystem';
import { SUIT_DEFINITIONS } from '../utils/deck';
import { getCardSkinStyle } from '../utils/equipmentStyle';
import { SuitIcon, SuitCardFrame } from './SuitIcon';

interface CardViewProps {
  card: Card;
  isSelected: boolean;
  selectionOrder: number | null;
  onClick?: () => void;
  disabled?: boolean;
  isScoring?: boolean;
  disableTooltip?: boolean;
  compact?: boolean;
  isSilenced?: boolean;
  isFaceDown?: boolean;
  isForced?: boolean;
  cardSkin?: CardSkinId;
}

export const CardView: React.FC<CardViewProps> = ({
  card,
  isSelected,
  selectionOrder,
  onClick,
  disabled = false,
  isScoring = true,
  disableTooltip = false,
  compact = false,
  isSilenced = false,
  isFaceDown = false,
  isForced = false,
  cardSkin = 'classic'
}) => {
  const [isHovered, setIsHovered] = useState(false);
  const skin = getCardSkinStyle(cardSkin);

  const handleMouseLeave = () => {
    setIsHovered(false);
  };

  const handleMouseEnter = () => {
    setIsHovered(true);
    sounds.playCardHover();
  };

  const suitData = SUIT_DEFINITIONS[card.suit] || {
    name: 'Água',
    code: 'W',
    symbol: '💧',
    color: 'text-cyan-400',
    bgGradient: 'from-cyan-900 to-blue-950',
    description: 'Elemento'
  };

  // Cores fortes e contrastantes para fundo de carta branco com escrita do naipe
  const SUIT_CARD_THEMES: Record<
    CardSuit,
    { colorClass: string; glowClass: string }
  > = {
    W: {
      colorClass: 'text-sky-700',
      glowClass: 'border-sky-500 ring-4 ring-sky-400/80 shadow-[0_0_25px_rgba(2,132,199,0.7)]'
    },
    E: {
      colorClass: 'text-[#3d1a04]',
      glowClass: 'border-[#3d1a04] ring-4 ring-[#78350f]/80 shadow-[0_0_25px_rgba(61,26,4,0.7)]'
    },
    F: {
      colorClass: 'text-red-700',
      glowClass: 'border-[#ff1a1a] ring-4 ring-red-500/90 shadow-[0_0_25px_rgba(255,26,26,0.8)]'
    },
    A: {
      colorClass: 'text-teal-700',
      glowClass: 'border-teal-500 ring-4 ring-teal-400/80 shadow-[0_0_25px_rgba(13,148,136,0.7)]'
    },
    L: {
      colorClass: 'text-amber-800',
      glowClass: 'border-yellow-500 ring-4 ring-yellow-400/80 shadow-[0_0_25px_rgba(202,138,4,0.7)]'
    },
    S: {
      colorClass: 'text-purple-800',
      glowClass: 'border-purple-600 ring-4 ring-purple-500/80 shadow-[0_0_25px_rgba(126,34,206,0.7)]'
    },
    V: {
      colorClass: 'text-indigo-700',
      glowClass: 'border-indigo-600 ring-4 ring-indigo-500/80 shadow-[0_0_25px_rgba(67,56,202,0.7)]'
    },
    JOKER: {
      colorClass: 'text-fuchsia-700',
      glowClass: 'border-fuchsia-600 ring-4 ring-fuchsia-500/80 shadow-[0_0_25px_rgba(192,38,211,0.7)]'
    }
  };

  const suitTheme = SUIT_CARD_THEMES[card.suit] || SUIT_CARD_THEMES.W;

  // Micro-badging para edições especiais de cartas
  const getEditionBadge = () => {
    if (card.edition === 'foil') {
      return (
        <span className="text-[10px] font-pixel font-black px-1 py-0.5 rounded bg-amber-400 text-slate-950 shadow animate-pulse">
          DAMAGE +50
        </span>
      );
    }
    if (card.edition === 'holo') {
      return (
        <span className="text-[10px] font-pixel font-black px-1 py-0.5 rounded bg-cyan-400 text-slate-950 shadow animate-pulse">
          BURST +10
        </span>
      );
    }
    if (card.edition === 'poly') {
      return (
        <span className="text-[10px] font-pixel font-black px-1 py-0.5 rounded bg-fuchsia-400 text-slate-950 shadow animate-pulse">
          POLY x1.5
        </span>
      );
    }
    return null;
  };

  if (isFaceDown) {
    return (
      <div
        role={onClick ? 'button' : undefined}
        tabIndex={onClick && !disabled ? 0 : undefined}
        aria-pressed={onClick ? isSelected : undefined}
        aria-disabled={onClick ? disabled : undefined}
        aria-label={`Carta Oculta — Regra do Chefe${isSelected ? ', selecionada' : ''}`}
        onClick={() => {
          if (!disabled && onClick) {
            sounds.playCardSelect();
            onClick();
          }
        }}
        onKeyDown={(e) => {
          if (
            !disabled &&
            onClick &&
            e.currentTarget.matches(':focus-visible') &&
            (e.key === 'Enter' || e.key === ' ')
          ) {
            e.preventDefault();
            sounds.playCardSelect();
            onClick();
          }
        }}
        onFocus={(e) => {
          if (e.currentTarget.matches(':focus-visible')) handleMouseEnter();
        }}
        onBlur={handleMouseLeave}
        onMouseLeave={handleMouseLeave}
        onMouseEnter={handleMouseEnter}
        style={{
          transform: isSelected
            ? compact
              ? 'translateY(-14px) scale(1.04)'
              : 'translateY(-24px) scale(1.06)'
            : 'none'
        }}
        className={`relative ${
          compact ? 'w-[5.2rem] h-[7.4rem] p-1' : 'w-20 sm:w-24 h-28 sm:h-34 p-2'
        } rounded-none select-none cursor-pointer transition-transform duration-200 ease-out flex items-center justify-center border-2 overflow-visible ${skin.deckBackClass} ${
          isForced
            ? 'border-amber-400 ring-4 ring-violet-400/80 shadow-[0_0_24px_rgba(251,191,36,0.75)] z-30'
            : isSelected
              ? 'border-indigo-400 ring-4 ring-indigo-400/80 shadow-[0_0_24px_rgba(129,140,248,0.65)] z-30'
              : `${skin.deckBorderClass} shadow-lg`
        }`}
      >
        {isForced && (
          <div
            aria-hidden="true"
            className="absolute -top-2 -right-2 z-30 w-5 h-5 bg-amber-950 border border-amber-400 flex items-center justify-center shadow-md"
          >
            <svg viewBox="0 0 16 16" className="w-3 h-3 text-amber-300" fill="none" stroke="currentColor" strokeWidth="1.8">
              <rect x="3" y="7" width="10" height="7" rx="1" />
              <path d="M5 7V5a3 3 0 0 1 6 0v2" />
            </svg>
          </div>
        )}
        {isHovered && !disableTooltip && (
          <div className="absolute -top-11 left-1/2 -translate-x-1/2 z-50 pointer-events-none flex flex-col items-center">
            <div className="bg-slate-950/98 border border-indigo-400/80 px-2.5 py-1 shadow-2xl text-center">
              <span className="ui-label text-indigo-200 whitespace-nowrap block">
                Carta Oculta — Regra do Chefe
              </span>
            </div>
            <div className="w-1.5 h-1.5 bg-slate-950 border-r border-b border-indigo-400/80 transform rotate-45 -mt-0.5" />
          </div>
        )}
        <svg viewBox="0 0 80 112" className="w-full h-full opacity-55 pointer-events-none" aria-hidden="true">
          <rect x="4" y="4" width="72" height="104" fill="none" stroke={skin.faceDownStroke} strokeWidth="1.5" />
          <polygon points="40,14 68,56 40,98 12,56" fill="none" stroke={skin.faceDownStroke} strokeWidth="1.5" />
          <circle cx="40" cy="56" r="16" fill="none" stroke={skin.faceDownStroke} strokeWidth="1.2" strokeDasharray="3 3" />
        </svg>
        <span className="absolute ui-title text-indigo-200/90 pointer-events-none">?</span>
      </div>
    );
  }

  const cardAccessibleName = card.isJokerCard
    ? `Curinga Arcano, valor ${card.value + (card.bonusDamage || 0)}${isSelected ? ', selecionada' : ''}`
    : `${card.rank === 'A' ? 'Ás' : card.rank === 'K' ? 'Rei' : card.rank === 'Q' ? 'Dama' : card.rank === 'J' ? 'Valete' : card.rank} de ${suitData.name}, valor ${card.value + (card.bonusDamage || 0)}${isSilenced ? ', silenciada pelo chefe' : ''}${isForced ? ', presa pelo chefe' : ''}${isSelected ? ', selecionada' : ''}`;

  return (
    <div
      role={onClick ? 'button' : undefined}
      tabIndex={onClick && !disabled ? 0 : undefined}
      aria-pressed={onClick ? isSelected : undefined}
      aria-disabled={onClick ? disabled : undefined}
      aria-label={cardAccessibleName}
      onClick={() => {
        if (!disabled && onClick) {
          sounds.playCardSelect();
          onClick();
        }
      }}
      onKeyDown={(e) => {
        if (
          !disabled &&
          onClick &&
          e.currentTarget.matches(':focus-visible') &&
          (e.key === 'Enter' || e.key === ' ')
        ) {
          e.preventDefault();
          sounds.playCardSelect();
          onClick();
        }
      }}
      onFocus={(e) => {
        if (e.currentTarget.matches(':focus-visible')) handleMouseEnter();
      }}
      onBlur={handleMouseLeave}
      onMouseLeave={handleMouseLeave}
      onMouseEnter={handleMouseEnter}
      style={{
        transform: isSelected
          ? compact
            ? 'translateY(-14px) scale(1.04)'
            : 'translateY(-24px) scale(1.06)'
          : 'none'
      }}
      className={`relative ${
        compact ? 'w-[5.2rem] h-[7.4rem] p-1' : 'w-20 sm:w-24 h-28 sm:h-34 p-2'
      } rounded-none select-none cursor-pointer transition-transform duration-200 ease-out flex flex-col justify-between border-2 overflow-visible ${
        isSilenced ? 'bg-slate-200 opacity-75 saturate-50' : skin.surfaceClass
      } ${
        disabled ? 'cursor-default' : 'hover:shadow-2xl'
      } ${
        isForced
          ? 'border-amber-400 ring-4 ring-violet-400/80 shadow-[0_0_24px_rgba(251,191,36,0.75)] z-30'
          : isSelected
            ? `${suitTheme.glowClass} z-30`
            : `${skin.borderClass} shadow-md`
      }`}
    >
      {/* Lock badge when forced-selected by boss modifier */}
      {isForced && (
        <div
          aria-hidden="true"
          className="absolute -top-2 -right-2 z-30 w-5 h-5 bg-amber-950 border border-amber-400 flex items-center justify-center shadow-md pointer-events-none"
        >
          <svg viewBox="0 0 16 16" className="w-3 h-3 text-amber-300" fill="none" stroke="currentColor" strokeWidth="1.8">
            <rect x="3" y="7" width="10" height="7" rx="1" />
            <path d="M5 7V5a3 3 0 0 1 6 0v2" />
          </svg>
        </div>
      )}

      {/* Diagonal chain & lock seal when silenced by boss modifier */}
      {isSilenced && (
        <div className="absolute inset-0 pointer-events-none flex items-center justify-center z-20 overflow-hidden">
          <svg viewBox="0 0 100 140" preserveAspectRatio="none" className="absolute inset-0 w-full h-full opacity-75">
            <line x1="0" y1="20" x2="100" y2="120" stroke="#f43f5e" strokeWidth="4" strokeDasharray="7 5" />
            <line x1="100" y1="20" x2="0" y2="120" stroke="#f43f5e" strokeWidth="4" strokeDasharray="7 5" />
          </svg>
          <span className="ui-label bg-rose-950/95 text-rose-100 border border-rose-400 px-1.5 py-0.5 rotate-[-12deg] shadow-lg">
            SELADA
          </span>
        </div>
      )}

      {/* Hover Damage Tooltip */}
      {isHovered && !disableTooltip && (
        <div className="absolute -top-12 left-1/2 -translate-x-1/2 z-50 pointer-events-none animate-fade-in flex flex-col items-center">
          <div className="bg-slate-950/98 border border-slate-700 px-2.5 py-1 rounded-none shadow-2xl text-center">
            <span className="text-[10px] font-header font-bold text-slate-200 block whitespace-nowrap">
              {card.isJokerCard ? 'Curinga Arcano' : `${card.rank === 'A' ? 'Ás' : card.rank === 'K' ? 'Rei' : card.rank === 'Q' ? 'Dama' : card.rank === 'J' ? 'Valete' : card.rank} de ${suitData.name}`}
            </span>
            <span className={`text-[9px] font-pixel font-bold block whitespace-nowrap ${isSilenced ? 'text-rose-400' : 'text-cyan-400'}`}>
              {isSilenced
                ? 'SILENCIADA (0 Dano pelo Chefe)'
                : `+${card.value + (card.bonusDamage || 0)} ${card.edition === 'foil' ? '+50 (Damage) ' : ''}Dano${card.bonusDamage ? ` (+${card.bonusDamage} rúnico)` : ''}`}
            </span>
          </div>
          <div className="w-1.5 h-1.5 bg-slate-950 border-r border-b border-slate-700 transform rotate-45 -mt-0.5" />
        </div>
      )}

      {/* Moldura vetorial perimetral do naipe (mantém o centro da carta limpo) */}
      <SuitCardFrame suit={card.suit} compact={compact} />

      {/* Acabamento metálico sutil de borda para cartas Nobres (J, Q, K, A) */}
      {card.order >= 11 && !isSilenced && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-[2px] border border-amber-400/50 bg-gradient-to-b from-amber-300/12 via-transparent to-amber-500/10 z-[1]"
        />
      )}

      {/* Reflexos holográficos/foil via gradientes CSS (mix-blend-overlay / color-dodge) */}
      <div
        className={`absolute inset-0 rounded-none pointer-events-none transition-opacity duration-150 ${
          card.edition === 'foil'
            ? 'opacity-70 bg-gradient-to-tr from-amber-400/40 via-white/50 to-amber-200/30 mix-blend-overlay'
            : card.edition === 'holo'
            ? 'opacity-75 bg-gradient-to-r from-red-500/25 via-green-500/25 to-blue-500/25 mix-blend-color-dodge'
            : card.edition === 'poly'
            ? 'opacity-85 bg-gradient-to-tr from-fuchsia-500/40 via-cyan-400/40 to-rose-400/40 mix-blend-overlay animate-pulse'
            : isHovered
            ? 'opacity-30 bg-gradient-to-tr from-white/20 via-transparent to-white/10 mix-blend-overlay'
            : 'opacity-0'
        }`}
      />

      {/* Top Header: Rank + Ícone Vetorial do Naipe */}
      <div className="flex items-center justify-between z-10 leading-none">
        <div className="flex items-center gap-0.5">
          <span className={`${compact ? 'text-xs sm:text-sm' : 'text-base sm:text-lg'} font-black font-pixel leading-none ${suitTheme.colorClass}`}>
            {card.rank}
          </span>
          <SuitIcon suit={card.suit} size={compact ? 11 : 13} />
        </div>
        {getEditionBadge()}
      </div>

      {/* Center: Arte central estilizada com emblema do naipe */}
      <div className="flex flex-col items-center justify-center my-auto z-10">
        <div className={`${compact ? 'text-sm sm:text-base' : 'text-2xl sm:text-3xl'} font-black font-pixel drop-shadow-sm leading-tight ${suitTheme.colorClass}`}>
          {card.rank}
        </div>
        {!compact && (
          <>
            <div className={`text-[9px] sm:text-[10px] font-bold uppercase tracking-wider ${suitTheme.colorClass}`}>
              {suitData.name} ({card.suit})
            </div>
            <div className={`text-[10px] font-pixel font-bold ${suitTheme.colorClass}`}>
              Val: {card.value + (card.bonusDamage || 0)}{card.bonusDamage ? ` (+${card.bonusDamage})` : ''}
            </div>
          </>
        )}
      </div>

      {/* Bottom Footer: Nobre/Ordem e ícone vetorial */}
      {!compact ? (
        <div className="flex items-center justify-between z-10 pt-0.5 border-t border-slate-200">
          <span className={`text-[10px] font-pixel font-bold ${suitTheme.colorClass}`}>
            {card.order >= 11 ? 'NOBRE' : `R${card.order}`}
          </span>
          <div className="flex items-center gap-0.5">
            <SuitIcon suit={card.suit} size={11} />
            <span className={`text-[10px] font-bold ${suitTheme.colorClass}`}>{card.suit}</span>
          </div>
        </div>
      ) : (
        <div className="flex items-center justify-end z-10 leading-none">
          <SuitIcon suit={card.suit} size={10} />
        </div>
      )}
    </div>
  );
};
