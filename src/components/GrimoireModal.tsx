import React, { useState, useEffect } from 'react';
import { spells, Spell } from '../data/combos';
import { Card, CardSuit, GrimoireItem, PokerHandCategory } from '../types';
import { SUIT_DEFINITIONS, SUIT_NAME_MAP, DECK_THEMES, isHandAllowedByGrimoire } from '../utils/deck';
import { getItemFullTypeLabel, getRarityStyle } from '../utils/equipmentStyle';
import { sounds } from '../audio/soundSystem';
import { useMobileLandscape } from '../hooks/useMobileLandscape';
import { POKER_HAND_EXAMPLES } from '../data/pokerHandsGuide';
import { PokerHandExampleStrip } from './PokerHandExampleStrip';
import { SuitIcon } from './SuitIcon';
import { useLocale } from '../i18n/LocaleContext';
import {
  localizeGrimoire,
  localizeSpell,
  t,
  translateDeckTheme,
  translateHandCategory,
  translateRarity,
  translateSuitName
} from '../i18n/translations';
import {
  BookOpen,
  X,
  Search,
  Sparkles,
  Swords,
  Heart,
  Shield,
  Gauge,
  HelpCircle,
  Zap,
  Flame,
  Check
} from 'lucide-react';

interface GrimoireModalProps {
  isOpen: boolean;
  onClose: () => void;
  hand: Card[];
  onSelectComboCards: (cardIds: string[]) => void;
  equippedGrimoire?: GrimoireItem;
}

export const GrimoireModal: React.FC<GrimoireModalProps> = ({
  isOpen,
  onClose,
  hand,
  equippedGrimoire
}) => {
  const { language } = useLocale();
  const isMobileLandscape = useMobileLandscape();
  const [activeSuitTab, setActiveSuitTab] = useState<'all' | 'poker_hands' | CardSuit>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const localizedGrimoire = equippedGrimoire ? localizeGrimoire(language, equippedGrimoire) : null;

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  // Naipes permitidos pelo tema do baralho do grimório equipado
  const themeSuits: CardSuit[] = equippedGrimoire
    ? DECK_THEMES[equippedGrimoire.deckTheme]?.suits || ['W', 'E', 'F', 'A']
    : (['W', 'E', 'F', 'A', 'L', 'S', 'V'] as CardSuit[]);

  const allowedSuitNames = themeSuits.map(
    (code) => SUIT_NAME_MAP[code] || SUIT_DEFINITIONS[code]?.name
  );

  // 1. Filtrar APENAS os feitiços permitidos pelo Grimório ativo (Naipe pertencente ao Baralho + Mão permitida pela raridade)
  const allowedSpells = spells.filter((s) => {
    const parts = s.cards.split(' - ').map((p) => p.trim());
    if (parts.length < 2) return true;
    const [handPart, suitPart] = parts;

    // Transformações Joker são catalogadas entre os feitiços e aparecem para baralhos compatíveis
    if (s.isTransform) {
      if (!equippedGrimoire) return true;
      const spellSuits = suitPart.split('/').map((item) => item.trim());
      return spellSuits.some((sn) => allowedSuitNames.includes(sn));
    }

    // Naipe permitido pelo tema
    if (equippedGrimoire && !allowedSuitNames.includes(suitPart)) {
      return false;
    }

    // Mão permitida pela graduação do grimório
    if (
      equippedGrimoire &&
      !isHandAllowedByGrimoire(handPart as PokerHandCategory, equippedGrimoire)
    ) {
      return false;
    }

    return true;
  });

  // Ajusta aba de naipe caso o naipe ativo não faça parte dos permitidos
  const currentSuitTab =
    activeSuitTab !== 'all' && activeSuitTab !== 'poker_hands' && !themeSuits.includes(activeSuitTab)
      ? 'all'
      : activeSuitTab;

  const allowedPokerHands = POKER_HAND_EXAMPLES.filter(
    (item) => !equippedGrimoire || isHandAllowedByGrimoire(item.category, equippedGrimoire)
  );

  const filteredPokerHands = allowedPokerHands.filter((item) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      item.category.toLowerCase().includes(q) ||
      item.summary.toLowerCase().includes(q) ||
      item.tip.toLowerCase().includes(q)
    );
  });

  // 2. Filtro visual por aba de naipe e busca
  const displayedSpells = allowedSpells.filter((s) => {
    // Naipe: Compara estritamente a parte do naipe ("Mão - Naipe") ou lista "/" de transformações Joker
    if (currentSuitTab !== 'all' && currentSuitTab !== 'poker_hands') {
      const targetSuitName = SUIT_DEFINITIONS[currentSuitTab]?.name || SUIT_NAME_MAP[currentSuitTab];
      if (targetSuitName) {
        const parts = s.cards.split(' - ').map((p) => p.trim());
        const spellSuit = parts.length >= 2 ? parts[1] : '';
        const matchesSuit = s.isTransform
          ? spellSuit
              .split('/')
              .map((item) => item.trim().toLowerCase())
              .includes(targetSuitName.toLowerCase())
          : spellSuit.toLowerCase() === targetSuitName.toLowerCase();
        if (!matchesSuit) {
          return false;
        }
      }
    }

    // Busca
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchName = s.name.toLowerCase().includes(q);
      const matchCards = s.cards.toLowerCase().includes(q);
      return matchName || matchCards;
    }

    return true;
  });

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="grimoire-modal-title"
      className={`fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 backdrop-blur-md animate-fade-in select-none ${
        isMobileLandscape ? 'p-1.5' : 'p-2 sm:p-4'
      }`}
    >
      <div
        className={`w-full max-w-5xl bg-gradient-to-b from-slate-900 via-slate-950 to-slate-950 border-2 border-indigo-500/70 rounded-none flex flex-col shadow-2xl relative overflow-hidden ${
          isMobileLandscape ? 'h-[calc(var(--app-height,100svh)*0.96)] p-2.5' : 'h-[calc(var(--app-height,100svh)*0.92)] max-h-[850px] p-3 sm:p-6'
        }`}
      >
        {/* Glow Top Bar */}
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-indigo-400 to-transparent" />

        {/* Header */}
        <div className={`flex items-center justify-between border-b border-slate-800 shrink-0 ${isMobileLandscape ? 'pb-1.5' : 'pb-3'}`}>
          <div className="flex items-center gap-3">
            <div
              className={`${
                isMobileLandscape ? 'w-8 h-8' : 'w-10 h-10'
              } rounded-none bg-indigo-950/60 border-2 border-indigo-500/80 flex items-center justify-center shadow-lg text-indigo-300 shrink-0`}
            >
              <BookOpen className={isMobileLandscape ? 'w-4 h-4' : 'w-5 h-5'} aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <h1
                id="grimoire-modal-title"
                className="ui-title text-amber-300 tracking-wide truncate"
              >
                {localizedGrimoire ? localizedGrimoire.name : t(language, 'grimoire.title')}
              </h1>
              {(() => {
                const grRarity = equippedGrimoire?.rarity || 'common';
                const grTheme = equippedGrimoire?.deckTheme || 'elfico';
                const rStyle = getRarityStyle(grRarity);
                return (
                  <p className={`ui-label ${rStyle.text} truncate`}>
                    {translateRarity(language, grRarity)} • {translateDeckTheme(language, grTheme)}
                  </p>
                );
              })()}
            </div>
          </div>

          <button
            type="button"
            aria-label="Fechar grimório de feitiços"
            onClick={onClose}
            className={`${
              isMobileLandscape ? 'w-7 h-7' : 'w-9 h-9'
            } rounded-none bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 hover:text-white flex items-center justify-center transition-colors cursor-pointer`}
          >
            <X className={isMobileLandscape ? 'w-4 h-4' : 'w-5 h-5'} aria-hidden="true" />
          </button>
        </div>

        {/* Controls: Search + Suit Filter Tabs */}
        <div
          className={`flex justify-between gap-2 border-b border-slate-800/60 shrink-0 ${
            isMobileLandscape
              ? 'flex-row items-center py-1.5'
              : 'flex-col sm:flex-row items-stretch sm:items-center py-2.5'
          }`}
        >
          {/* Suit Tabs */}
          <div className="flex flex-wrap items-center gap-1 min-w-0 flex-1">
            <button
              type="button"
              onClick={() => setActiveSuitTab('all')}
              className={`px-2 py-1 rounded-none ui-label whitespace-nowrap transition-all cursor-pointer shrink-0 ${
                currentSuitTab === 'all'
                  ? 'bg-amber-400 text-amber-950 shadow-md'
                  : 'bg-slate-900 hover:bg-slate-800 text-slate-400 border border-slate-800'
              }`}
            >
              TODOS ({allowedSpells.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveSuitTab('poker_hands')}
              className={`px-2 py-1 rounded-none ui-label whitespace-nowrap flex items-center gap-1 transition-all cursor-pointer shrink-0 ${
                currentSuitTab === 'poker_hands'
                  ? 'bg-emerald-500 text-slate-950 shadow-md border border-emerald-300'
                  : 'bg-slate-900 hover:bg-slate-800 text-emerald-300 border border-emerald-700/60'
              }`}
            >
              <Sparkles className="w-3 h-3 shrink-0" aria-hidden="true" />
              <span>MÃOS ({allowedPokerHands.length})</span>
            </button>
            {themeSuits.map((suitKey) => {
              const def = SUIT_DEFINITIONS[suitKey];
              if (!def) return null;
              const isSelected = currentSuitTab === suitKey;
              return (
                <button
                  key={suitKey}
                  type="button"
                  onClick={() => setActiveSuitTab(suitKey)}
                  className={`px-2 py-1 rounded-none ui-label whitespace-nowrap flex items-center gap-1 transition-all cursor-pointer shrink-0 ${
                    isSelected
                      ? 'bg-indigo-600 text-white shadow-md border border-indigo-400'
                      : 'bg-slate-900 hover:bg-slate-800 text-slate-400 border border-slate-800'
                  }`}
                >
                  <SuitIcon suit={suitKey} size={12} />
                  <span>{translateSuitName(language, suitKey)}</span>
                </button>
              );
            })}
          </div>

          {/* Search Box */}
          <div className="relative w-full sm:w-44 shrink-0" style={isMobileLandscape ? { width: '9rem' } : undefined}>
            <Search className="w-3.5 h-3.5 absolute left-2 top-1/2 -translate-y-1/2 text-slate-400" aria-hidden="true" />
            <input
              type="text"
              aria-label="Buscar feitiço ou mão"
              placeholder={isMobileLandscape ? 'Buscar...' : 'Buscar feitiço...'}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-7 pr-2 py-1 bg-slate-900 border border-slate-700 rounded-none ui-label text-white placeholder-slate-400 focus:outline-none focus:border-amber-400"
            />
          </div>
        </div>

        {/* Spell Cards Grid / Poker Hands Visual Guide */}
        <div
          className={`flex-1 overflow-y-auto pr-1 grid scrollbar-thin ${
            isMobileLandscape ? 'py-2 grid-cols-2 gap-2' : 'py-3 grid-cols-1 md:grid-cols-2 gap-3'
          }`}
        >
          {currentSuitTab === 'poker_hands'
            ? filteredPokerHands.map((item, idx) => (
                <div
                  key={item.category}
                  className="bg-slate-900/85 border border-emerald-600/50 rounded-none p-3 shadow-md flex flex-col justify-between gap-2"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-pixel text-[10px] text-emerald-400 font-bold">#{idx + 1}</span>
                        <h3 className="font-header font-black text-base text-amber-300">
                          {translateHandCategory(language, item.category)}
                        </h3>
                      </div>
                      <p className="text-xs text-slate-200 font-body mt-1 leading-snug">{item.summary}</p>
                    </div>
                  </div>

                  <PokerHandExampleStrip cards={item.cards} compact={isMobileLandscape} />

                  <p className="text-[11px] text-cyan-300/90 font-body border-t border-slate-800/80 pt-1.5">
                    💡 {item.tip}
                  </p>
                </div>
              ))
            : displayedSpells.map((rawSpell) => {
            const s = localizeSpell(language, rawSpell);
            return (
            <div
              key={s.id}
              className="bg-slate-900/80 border border-slate-800 hover:border-indigo-500/60 rounded-none p-3 shadow-md transition-all flex flex-col justify-between gap-1.5"
            >
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-pixel text-[11px] text-indigo-400 font-bold">
                    #{s.id}
                  </span>
                  <h3 className="font-header font-bold text-base text-amber-300">
                    {s.name}
                  </h3>
                </div>
                {/* Linha da mão aumentada */}
                <div className="text-sm font-bold text-cyan-300 mt-1">
                  🃏 {t(language, 'battle.handPrefix')} <span className="text-white font-extrabold">{s.cards}</span>
                </div>
              </div>

              {/* Matriz 2x2 de Atributos: Dano, Burst, Vida, Escudo */}
              <div className="grid grid-cols-2 gap-x-4 gap-y-1 pl-3 mt-1.5 pt-2 border-t border-slate-800/80">
                {/* 1. Dano */}
                <div className="flex items-center min-h-[22px] text-xs font-pixel">
                  {s.damage > 0 ? (
                    <span className="text-amber-400 flex items-center gap-1.5 font-bold">
                      <Swords className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                      <span>{t(language, 'battle.damage')}: +{s.damage}</span>
                      {s.damageImprove > 0 && (
                        <span className="text-[10px] text-amber-300/80 font-normal">
                          (+{s.damageImprove} perm)
                        </span>
                      )}
                    </span>
                  ) : null}
                </div>

                {/* 2. Burst */}
                <div className="flex items-center min-h-[22px] text-xs font-pixel">
                  {s.burst > 0 ? (
                    <span className="text-orange-400 flex items-center gap-1.5 font-bold">
                      <Zap className="w-3.5 h-3.5 text-orange-400 shrink-0" />
                      <span>{t(language, 'hud.burst')}: x{s.burst}</span>
                    </span>
                  ) : null}
                </div>

                {/* 3. Vida */}
                <div className="flex items-center min-h-[22px] text-xs font-pixel">
                  {s.lifeImprove !== 0 ? (
                    <span
                      className={`flex items-center gap-1.5 font-bold ${
                        s.lifeImprove > 0 ? 'text-emerald-400' : 'text-rose-400'
                      }`}
                    >
                      <Heart className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                      <span>{t(language, 'battle.heal')}: {s.lifeImprove > 0 ? `+${s.lifeImprove}` : s.lifeImprove}</span>
                    </span>
                  ) : null}
                </div>

                {/* 4. Escudo */}
                <div className="flex items-center min-h-[22px] text-xs font-pixel">
                  {s.shield > 0 ? (
                    <span className="text-cyan-400 flex items-center gap-1.5 font-bold">
                      <Shield className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                      <span>{t(language, 'battle.shield')}: +{s.shield}</span>
                    </span>
                  ) : null}
                </div>
              </div>
            </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
