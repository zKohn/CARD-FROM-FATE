import React, { useState } from 'react';
import { spells, Spell } from '../data/combos';
import { Card, CardSuit, GrimoireItem, PokerHandCategory } from '../types';
import { SUIT_DEFINITIONS, SUIT_NAME_MAP, DECK_THEMES, isHandAllowedByGrimoire } from '../utils/deck';
import { sounds } from '../audio/soundSystem';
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
  queuedCardIds?: string[];
  onSelectComboCards: (cardIds: string[]) => void;
  equippedGrimoire?: GrimoireItem;
}

export const GrimoireModal: React.FC<GrimoireModalProps> = ({
  isOpen,
  onClose,
  hand,
  queuedCardIds = [],
  equippedGrimoire
}) => {
  const [activeSuitTab, setActiveSuitTab] = useState<'all' | CardSuit>('all');
  const [searchQuery, setSearchQuery] = useState('');

  if (!isOpen) return null;

  // Naipes permitidos pelo tema do baralho do grimório equipado
  const themeSuits: CardSuit[] = equippedGrimoire
    ? DECK_THEMES[equippedGrimoire.deckTheme]?.suits || ['W', 'E', 'F', 'A']
    : (['W', 'E', 'F', 'A', 'L', 'S', 'V', 'C'] as CardSuit[]);

  const allowedSuitNames = themeSuits.map(
    (code) => SUIT_NAME_MAP[code] || SUIT_DEFINITIONS[code]?.name
  );

  // 1. Filtrar APENAS os feitiços permitidos pelo Grimório ativo (Naipe pertencente ao Baralho + Mão permitida pela raridade)
  const allowedSpells = spells.filter((s) => {
    const parts = s.cards.split(' - ').map((p) => p.trim());
    if (parts.length < 2) return true;
    const [handPart, suitPart] = parts;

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
    activeSuitTab !== 'all' && !themeSuits.includes(activeSuitTab) ? 'all' : activeSuitTab;

  // 2. Filtro visual por aba de naipe e busca
  const displayedSpells = allowedSpells.filter((s) => {
    // Naipe: Compara estritamente a parte do naipe ("Mão - Naipe") para evitar falsos positivos
    if (currentSuitTab !== 'all') {
      const targetSuitName = SUIT_DEFINITIONS[currentSuitTab]?.name || SUIT_NAME_MAP[currentSuitTab];
      if (targetSuitName) {
        const parts = s.cards.split(' - ').map((p) => p.trim());
        const spellSuit = parts.length >= 2 ? parts[1] : '';
        if (spellSuit.toLowerCase() !== targetSuitName.toLowerCase()) {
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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-950/85 backdrop-blur-md animate-fade-in select-none">
      <div className="w-full max-w-5xl h-[92dvh] max-h-[850px] bg-gradient-to-b from-slate-900 via-slate-950 to-slate-950 border-2 border-indigo-500/70 rounded-none p-3 sm:p-6 flex flex-col shadow-2xl relative overflow-hidden">
        {/* Glow Top Bar */}
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-indigo-400 to-transparent" />

        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-none bg-indigo-950/60 border-2 border-indigo-500/80 flex items-center justify-center text-xl shadow-lg">
              📖
            </div>
            <div>
              <h1 className="font-header font-black text-lg sm:text-xl text-amber-300 tracking-wide">
                {equippedGrimoire ? equippedGrimoire.name : 'Grimório Élfico Comum'}
              </h1>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-9 h-9 rounded-none bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-400 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Controls: Search + Suit Filter Tabs */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2 py-3 border-b border-slate-800/60">
          {/* Suit Tabs */}
          <div className="flex items-center gap-1 overflow-x-auto pb-1 sm:pb-0 scrollbar-thin">
            <button
              onClick={() => setActiveSuitTab('all')}
              className={`px-3 py-1.5 rounded-none font-pixel text-xs font-bold transition-all cursor-pointer ${
                currentSuitTab === 'all'
                  ? 'bg-amber-400 text-amber-950 shadow-md'
                  : 'bg-slate-900 hover:bg-slate-800 text-slate-400 border border-slate-800'
              }`}
            >
              TODOS ({allowedSpells.length})
            </button>
            {themeSuits.map((suitKey) => {
              const def = SUIT_DEFINITIONS[suitKey];
              if (!def) return null;
              const isSelected = currentSuitTab === suitKey;
              return (
                <button
                  key={suitKey}
                  onClick={() => setActiveSuitTab(suitKey)}
                  className={`px-2.5 py-1.5 rounded-none font-pixel text-xs font-bold flex items-center gap-1 transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-indigo-600 text-white shadow-md border border-indigo-400'
                      : 'bg-slate-900 hover:bg-slate-800 text-slate-400 border border-slate-800'
                  }`}
                >
                  <span>{def.symbol}</span>
                  <span>{def.name}</span>
                </button>
              );
            })}
          </div>

          {/* Search Box */}
          <div className="relative min-w-[200px]">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
            <input
              type="text"
              placeholder="Buscar feitiço ou mão..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 bg-slate-900 border border-slate-700 rounded-none text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-400"
            />
          </div>
        </div>

        {/* Spell Cards Grid */}
        <div className="flex-1 overflow-y-auto pr-1 py-3 grid grid-cols-1 md:grid-cols-2 gap-3 scrollbar-thin">
          {displayedSpells.map((s) => (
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
                  🃏 Mão: <span className="text-white font-extrabold">{s.cards}</span>
                </div>
              </div>

              {/* Matriz 2x2 de Atributos: Dano, Burst, Vida, Escudo */}
              <div className="grid grid-cols-2 gap-x-4 gap-y-1 pl-3 mt-1.5 pt-2 border-t border-slate-800/80">
                {/* 1. Dano */}
                <div className="flex items-center min-h-[22px] text-xs font-pixel">
                  {s.damage > 0 ? (
                    <span className="text-amber-400 flex items-center gap-1.5 font-bold">
                      <Swords className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                      <span>Dano: +{s.damage}</span>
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
                      <span>Burst: x{s.burst}</span>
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
                      <span>Vida: {s.lifeImprove > 0 ? `+${s.lifeImprove}` : s.lifeImprove}</span>
                    </span>
                  ) : null}
                </div>

                {/* 4. Escudo */}
                <div className="flex items-center min-h-[22px] text-xs font-pixel">
                  {s.shield > 0 ? (
                    <span className="text-cyan-400 flex items-center gap-1.5 font-bold">
                      <Shield className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                      <span>Escudo: +{s.shield}</span>
                    </span>
                  ) : null}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
