import React, { useState, useMemo, useEffect } from 'react';
import { Card, CardSuit, CardRank, DeckTheme, AdventureRunState, PokerHandCategory } from '../types';
import { CardView } from './CardView';
import { SuitIcon } from './SuitIcon';
import { SUIT_DEFINITIONS, DECK_THEMES } from '../utils/deck';
import { getContractById } from '../data/equipment';
import { formatPositionalDescription } from '../utils/positionalSuits';
import { sounds } from '../audio/soundSystem';
import { formatGameNumber } from '../utils/numberFormat';
import { X, Eye, EyeOff, Sparkles, Hand, Trash2, Shuffle, Check } from 'lucide-react';
import { useMobileLandscape } from '../hooks/useMobileLandscape';
import { useLocale } from '../i18n/LocaleContext';
import { localizeContract } from '../i18n/localize';
import { t, translateHandCategory, translateSuitName } from '../i18n/translations';

export interface TrainingHandEditorConfig {
  maxHandSize: number;
  onToggleCardInHand: (cardId: string) => void;
  onCycleCardEdition: (cardId: string) => void;
  onClearHand: () => void;
  onFillHandRandom: () => void;
}

interface DeckViewModalProps {
  isOpen: boolean;
  onClose: () => void;
  fullDeck: Card[];
  drawPile: Card[];
  hand: Card[];
  discardPile: Card[];
  deckTheme?: string;
  adventureState?: AdventureRunState;
  initialTab?: 'deck' | 'summary' | 'contracts';
  trainingHandEditor?: TrainingHandEditorConfig;
}

type StatusFilter = 'all' | 'available' | 'played';
type RankOrder = 'desc' | 'asc';

const RANKS_DESC: CardRank[] = ['A', 'K', 'Q', 'J', '10', '9', '8', '7', '6', '5', '4', '3', '2'];
const RANKS_ASC: CardRank[] = ['2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A'];

export const DeckViewModal: React.FC<DeckViewModalProps> = ({
  isOpen,
  onClose,
  fullDeck,
  drawPile,
  hand,
  discardPile,
  deckTheme = 'elfico',
  adventureState,
  initialTab = 'deck',
  trainingHandEditor
}) => {
  const isMobileLandscape = useMobileLandscape();
  const { language } = useLocale();
  const normalizeTab = (t: 'deck' | 'summary' | 'contracts'): 'deck' | 'contracts' =>
    t === 'deck' ? 'deck' : 'contracts';
  const [activeDeckTab, setActiveDeckTab] = useState<'deck' | 'contracts'>(() => normalizeTab(initialTab));
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [suitFilter, setSuitFilter] = useState<'all' | CardSuit>('all');
  const [rankOrder, setRankOrder] = useState<RankOrder>('desc');
  const [trainingClickMode, setTrainingClickMode] = useState<'pick_hand' | 'cycle_edition'>('pick_hand');

  useEffect(() => {
    if (isOpen) {
      setActiveDeckTab(normalizeTab(initialTab));
      setTrainingClickMode('pick_hand');
    }
  }, [isOpen, initialTab]);

  // Combinação de todas as cartas únicas do baralho (monte + mão + descarte)
  const allCards = useMemo(() => {
    const map = new Map<string, Card>();
    fullDeck.forEach((c) => map.set(c.id, c));
    drawPile.forEach((c) => map.set(c.id, c));
    hand.forEach((c) => map.set(c.id, c));
    discardPile.forEach((c) => map.set(c.id, c));
    return Array.from(map.values());
  }, [fullDeck, drawPile, hand, discardPile]);

  // Sets de IDs para verificação rápida de estado
  const discardSet = useMemo(() => new Set(discardPile.map((c) => c.id)), [discardPile]);
  const handSet = useMemo(() => new Set(hand.map((c) => c.id)), [hand]);
  const drawSet = useMemo(() => new Set(drawPile.map((c) => c.id)), [drawPile]);

  const getCardStatus = (cardId: string): 'played' | 'in_hand' | 'in_deck' => {
    if (discardSet.has(cardId)) return 'played';
    if (handSet.has(cardId)) return 'in_hand';
    return 'in_deck';
  };

  // Separação entre cartas convencionais e Coringas
  const regularCards = useMemo(() => {
    return allCards.filter((c) => !c.isJokerCard && c.suit !== 'JOKER' && c.rank !== 'JOKER');
  }, [allCards]);

  const jokerCards = useMemo(() => {
    return allCards.filter((c) => c.isJokerCard || c.suit === 'JOKER' || c.rank === 'JOKER');
  }, [allCards]);

  const hasJokers = jokerCards.length > 0;

  // Determina os 4 Naipes principais (linhas de naipes)
  const suitRows: CardSuit[] = useMemo(() => {
    const theme = DECK_THEMES[deckTheme as DeckTheme];
    const themeSuits: CardSuit[] = theme ? [...theme.suits] : (['W', 'E', 'F', 'A'] as CardSuit[]);

    const present = new Set<CardSuit>();
    regularCards.forEach((c) => present.add(c.suit));

    const rows: CardSuit[] = [];
    themeSuits.forEach((s) => {
      if (present.has(s) && !rows.includes(s)) rows.push(s);
    });
    present.forEach((s) => {
      if (!rows.includes(s)) rows.push(s);
    });

    if (rows.length === 0) return themeSuits;
    return rows;
  }, [regularCards, deckTheme]);

  // Naipes ativos para exibição (filtrados pelo suitFilter, se ativo)
  const displayedSuitRows = useMemo(() => {
    if (suitFilter === 'all') return suitRows;
    return suitRows.filter((s) => s === suitFilter);
  }, [suitRows, suitFilter]);

  // 13 Colunas de cartas atuais
  const currentRanks = rankOrder === 'desc' ? RANKS_DESC : RANKS_ASC;

  // Mapa de Cartas por [Suit_Rank] para preenchimento exato da matriz
  const cardsMatrixMap = useMemo(() => {
    const map = new Map<string, Card[]>();
    regularCards.forEach((c) => {
      const key = `${c.suit}_${c.rank}`;
      if (!map.has(key)) map.set(key, []);
      map.get(key)!.push(c);
    });
    return map;
  }, [regularCards]);

  // Contadores globais
  const playedCount = discardPile.length;
  const inHandCount = hand.length;
  const inDeckCount = drawPile.length;
  const totalCount = allCards.length;

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        sounds.playClick();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="deck-view-modal-title"
      className={`fixed inset-0 z-50 flex items-center justify-center ${isMobileLandscape ? 'p-1.5' : 'p-2 sm:p-4'} bg-slate-950/85 backdrop-blur-md animate-fade-in select-none`}
    >
      <div className={`bg-slate-950 border-2 border-amber-400 shadow-[0_0_50px_rgba(0,0,0,0.95)] max-w-[98vw] xl:max-w-7xl w-full ${isMobileLandscape ? 'max-h-[calc(var(--app-height,100svh)*0.96)] h-[calc(var(--app-height,100svh)*0.96)]' : 'max-h-[calc(var(--app-height,100svh)*0.94)]'} flex flex-col rounded-none relative overflow-hidden`}>
        {/* Borda dourada Arcano arcade */}
        <div className="absolute inset-1 border border-amber-500/20 pointer-events-none" />

        {/* Modal Header */}
        <div className={`${isMobileLandscape ? 'p-2' : 'p-3 sm:p-4'} border-b-2 border-slate-800 bg-slate-900/95 flex items-center justify-between shrink-0`}>
          <h2 id="deck-view-modal-title" className={`font-header font-black text-amber-300 uppercase tracking-wide ${isMobileLandscape ? 'text-sm' : 'text-base sm:text-lg'}`}>
            {t(language, 'deck.title')}
          </h2>

          <button
            type="button"
            aria-label="Fechar visualização do baralho"
            onClick={() => {
              sounds.playClick();
              onClose();
            }}
            className={`${isMobileLandscape ? 'w-7 h-7' : 'w-8 h-8'} rounded-none border border-slate-700 bg-slate-900 hover:bg-rose-950 hover:border-rose-500 hover:text-rose-300 text-slate-300 flex items-center justify-center transition-all cursor-pointer shadow`}
            title="Fechar (Esc)"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {/* Abas Principais: Cartas vs Contratos */}
        {adventureState && (
          <div className={`flex items-center gap-1.5 border-b border-slate-800 bg-slate-950/90 shrink-0 ${isMobileLandscape ? 'px-2 py-1' : 'px-3 sm:px-4 py-2'}`}>
            <button
              type="button"
              onClick={() => {
                sounds.playCardHover();
                setActiveDeckTab('deck');
              }}
              className={`ui-label ${isMobileLandscape ? 'px-2.5 py-1' : 'px-3.5 py-1.5'} border transition-all cursor-pointer ${
                activeDeckTab === 'deck'
                  ? 'bg-amber-400 text-slate-950 border-amber-300 font-black'
                  : 'bg-slate-900 text-slate-300 border-slate-700 hover:border-slate-500'
              }`}
            >
              CARTAS ({totalCount})
            </button>
            <button
              type="button"
              onClick={() => {
                sounds.playCardHover();
                setActiveDeckTab('contracts');
              }}
              className={`ui-label ${isMobileLandscape ? 'px-2.5 py-1' : 'px-3.5 py-1.5'} border transition-all cursor-pointer ${
                activeDeckTab === 'contracts'
                  ? 'bg-purple-500 text-white border-purple-300 font-black'
                  : 'bg-slate-900 text-purple-200 border-purple-700/60 hover:border-purple-400'
              }`}
            >
              CONTRATOS ({adventureState.contractsSigned?.length || 0})
            </button>
          </div>
        )}

        {/* Dashboard de Estatísticas e Filtros (apenas na aba Cartas) */}
        {activeDeckTab === 'deck' && (
          <>
            {trainingHandEditor && (
              <div className={`flex flex-wrap items-center justify-between gap-2 bg-cyan-950/55 border-b border-cyan-500/50 shrink-0 ${isMobileLandscape ? 'px-2 py-1' : 'px-3 sm:px-4 py-2'}`}>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="ui-label text-cyan-200 font-black flex items-center gap-1">
                    <Hand className="w-3.5 h-3.5 text-cyan-300" aria-hidden="true" />
                    MÃO DE TREINO: <strong className="text-amber-300">{inHandCount}/{trainingHandEditor.maxHandSize}</strong>
                  </span>
                  <span className="ui-label text-slate-300 hidden md:inline">
                    {trainingClickMode === 'pick_hand'
                      ? 'Clique nas cartas abaixo para colocar ou remover da sua mão.'
                      : 'Clique em qualquer carta para alternar edição (Padrão → Foil → Holo → Poly).'}
                  </span>
                </div>
                <div className="flex items-center gap-1.5 flex-wrap">
                  <div className="flex items-center border border-cyan-500/60 bg-slate-950">
                    <button
                      type="button"
                      onClick={() => {
                        sounds.playClick();
                        setTrainingClickMode('pick_hand');
                      }}
                      className={`ui-label px-2 py-1 cursor-pointer transition-colors ${
                        trainingClickMode === 'pick_hand'
                          ? 'bg-cyan-400 text-slate-950 font-black'
                          : 'text-cyan-200 hover:bg-slate-900'
                      }`}
                    >
                      ESCOLHER MÃO
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        sounds.playClick();
                        setTrainingClickMode('cycle_edition');
                      }}
                      className={`ui-label px-2 py-1 cursor-pointer flex items-center gap-1 transition-colors ${
                        trainingClickMode === 'cycle_edition'
                          ? 'bg-fuchsia-400 text-slate-950 font-black'
                          : 'text-fuchsia-200 hover:bg-slate-900'
                      }`}
                    >
                      <Sparkles className="w-3 h-3" aria-hidden="true" />
                      EDIÇÃO
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      sounds.playClick();
                      trainingHandEditor.onClearHand();
                    }}
                    className="ui-label px-2 py-1 bg-slate-900 hover:bg-rose-950 border border-slate-600 hover:border-rose-400 text-slate-200 cursor-pointer flex items-center gap-1"
                    title="Devolver todas as cartas da mão para o monte"
                  >
                    <Trash2 className="w-3 h-3" aria-hidden="true" />
                    LIMPAR
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      sounds.playClick();
                      trainingHandEditor.onFillHandRandom();
                    }}
                    className="ui-label px-2 py-1 bg-slate-900 hover:bg-slate-800 border border-slate-600 text-slate-200 cursor-pointer flex items-center gap-1"
                    title="Completar os espaços vagos da mão aleatoriamente"
                  >
                    <Shuffle className="w-3 h-3" aria-hidden="true" />
                    COMPLETAR
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      sounds.playClick();
                      onClose();
                    }}
                    className="ui-label px-2.5 py-1 bg-emerald-500 hover:bg-emerald-400 border border-emerald-300 text-slate-950 font-black cursor-pointer flex items-center gap-1"
                  >
                    <Check className="w-3 h-3" aria-hidden="true" />
                    PRONTO
                  </button>
                </div>
              </div>
            )}
            <div className={`grid grid-cols-2 ${isMobileLandscape ? 'gap-1 p-1.5' : 'gap-2 p-2.5 sm:p-3'} bg-slate-900/50 border-b border-slate-800 shrink-0 text-center`}>
              <div className={`bg-slate-950 border border-slate-800 shadow-sm ${isMobileLandscape ? 'px-1.5 py-1 flex items-center justify-between' : 'p-2'}`}>
                <span className="font-pixel text-[10px] text-slate-400 block uppercase">{isMobileLandscape ? 'TOTAL' : 'TOTAL DO BARALHO'}</span>
                <span className={`font-header font-black text-slate-100 ${isMobileLandscape ? 'text-xs' : 'text-lg'}`}>{isMobileLandscape ? totalCount : `${totalCount} Cartas`}</span>
              </div>

              <div className={`bg-slate-950 border border-blue-500/60 shadow-sm ${isMobileLandscape ? 'px-1.5 py-1 flex items-center justify-between' : 'p-2'}`}>
                <span className="font-pixel text-[10px] text-blue-400 block uppercase">{isMobileLandscape ? 'MONTE' : 'NO MONTE (COMPRA)'}</span>
                <span className={`font-header font-black text-blue-300 ${isMobileLandscape ? 'text-xs' : 'text-lg'}`}>{isMobileLandscape ? inDeckCount : `${inDeckCount} Cartas`}</span>
              </div>
            </div>

            {/* Barra de Filtros e Ordenação */}
            <div className={`${isMobileLandscape ? 'p-1.5 gap-1' : 'p-2 sm:p-3 gap-2.5'} bg-slate-950 border-b border-slate-800 flex flex-wrap items-center justify-between shrink-0`}>
              {/* Filtros de Status */}
              <div className="flex items-center gap-1 flex-wrap">
                <button
                  onClick={() => {
                    sounds.playCardHover();
                    setStatusFilter('all');
                  }}
                  className={`font-pixel ${isMobileLandscape ? 'text-[10px] px-2 py-1' : 'text-[9px] px-3 py-1.5'} border transition-all cursor-pointer ${
                    statusFilter === 'all'
                      ? 'bg-amber-400 text-slate-950 border-amber-300 font-bold shadow-[0_0_15px_rgba(251,191,36,0.5)]'
                      : 'bg-slate-900 text-slate-300 border-slate-700 hover:border-slate-500'
                  }`}
                >
                  TODAS ({totalCount})
                </button>

            <button
              onClick={() => {
                sounds.playCardHover();
                setStatusFilter('available');
              }}
              className={`font-pixel ${isMobileLandscape ? 'text-[10px] px-2 py-1' : 'text-[9px] px-3 py-1.5'} border transition-all cursor-pointer flex items-center gap-1 ${
                statusFilter === 'available'
                  ? 'bg-blue-600 text-white border-blue-400 font-bold shadow-[0_0_15px_rgba(59,130,246,0.6)]'
                  : 'bg-slate-900 text-slate-300 border-slate-700 hover:border-slate-500'
              }`}
            >
              <Eye className="w-3 h-3" />
              {isMobileLandscape ? `DISP. (${inDeckCount + inHandCount})` : `DISPONÍVEIS (${inDeckCount + inHandCount})`}
            </button>

            <button
              onClick={() => {
                sounds.playCardHover();
                setStatusFilter('played');
              }}
              className={`font-pixel ${isMobileLandscape ? 'text-[10px] px-2 py-1' : 'text-[9px] px-3 py-1.5'} border transition-all cursor-pointer flex items-center gap-1 ${
                statusFilter === 'played'
                  ? 'bg-rose-900 text-rose-100 border-rose-500 font-bold shadow-[0_0_15px_rgba(244,63,94,0.6)]'
                  : 'bg-slate-900 text-slate-300 border-slate-700 hover:border-slate-500'
              }`}
            >
              <EyeOff className="w-3 h-3" />
              {isMobileLandscape ? `JOG. (${playedCount})` : `JÁ JOGADAS (${playedCount})`}
            </button>
          </div>

          {/* Filtro por Naipe e Alternador de Ordem das Colunas */}
          <div className="flex items-center gap-1.5 flex-wrap">
            {/* Filtro de Naipes */}
            <div className="flex items-center gap-1">
              <button
                onClick={() => {
                  sounds.playCardHover();
                  setSuitFilter('all');
                }}
                className={`font-pixel text-[10px] ${isMobileLandscape ? 'px-1.5 py-1' : 'px-2 py-1'} border transition-all cursor-pointer ${
                  suitFilter === 'all'
                    ? 'bg-slate-200 text-slate-950 border-white font-bold'
                    : 'bg-slate-900 text-slate-400 border-slate-800 hover:border-slate-600'
                }`}
              >
                {isMobileLandscape ? 'TODOS' : 'TODOS NAIPES'}
              </button>

              {suitRows.map((st) => {
                const sDef = SUIT_DEFINITIONS[st];
                const active = suitFilter === st;
                return (
                  <button
                    key={st}
                    onClick={() => {
                      sounds.playCardHover();
                      setSuitFilter(active ? 'all' : st);
                    }}
                    className={`font-pixel text-[10px] px-2 py-1 border transition-all cursor-pointer flex items-center gap-1 ${
                      active
                        ? 'bg-slate-900 border-amber-400 text-amber-300 shadow'
                        : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-600'
                    }`}
                  >
                    <SuitIcon suit={st} size={13} />
                    <span className="hidden sm:inline">{translateSuitName(language, st) || sDef?.name || st}</span>
                  </button>
                );
              })}
            </div>

            {/* Alternar Ordem das Colunas (A -> 2 ou 2 -> A) */}
            <div className="flex items-center border border-slate-800 bg-slate-900">
              <button
                onClick={() => {
                  sounds.playCardHover();
                  setRankOrder('desc');
                }}
                className={`font-pixel text-[10px] px-2.5 py-1 cursor-pointer flex items-center gap-1 ${
                  rankOrder === 'desc'
                    ? 'bg-amber-400 text-slate-950 font-bold'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
                title="Valores decrescentes: A, K, Q, J, 10... 2"
              >
                <span>A → 2</span>
              </button>
              <button
                onClick={() => {
                  sounds.playCardHover();
                  setRankOrder('asc');
                }}
                className={`font-pixel text-[10px] px-2.5 py-1 cursor-pointer flex items-center gap-1 ${
                  rankOrder === 'asc'
                    ? 'bg-amber-400 text-slate-950 font-bold'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
                title="Valores crescentes: 2, 3, 4... K, A"
              >
                <span>2 → A</span>
              </button>
            </div>
          </div>
        </div>
          </>
        )}

        {/* TABELA / MATRIZ OU ABA CONTRATOS */}
        {activeDeckTab === 'contracts' && adventureState ? (
          <div className="flex-1 overflow-y-auto overflow-x-hidden scrollbar-thin p-4 bg-slate-950/95 space-y-4">
            <div className="grid grid-cols-2 sm:grid-cols-6 gap-2">
              <div className="game-well p-2.5 text-center">
                <span className="ui-label text-slate-400 block">DANO PERM.</span>
                <span className="ui-num text-cyan-300">+{formatGameNumber(adventureState.permanentRunDmg || 0)}</span>
              </div>
              <div className="game-well p-2.5 text-center">
                <span className="ui-label text-slate-400 block">BURST PERM.</span>
                <span className="ui-num text-rose-300">+{formatGameNumber(adventureState.permanentRunBurst || 0)}</span>
              </div>
              <div className="game-well p-2.5 text-center">
                <span className="ui-label text-slate-400 block">ESCUDO INICIAL</span>
                <span className="ui-num text-sky-300">+{adventureState.initialShieldBonus || 0}</span>
              </div>
              <div className="game-well p-2.5 text-center">
                <span className="ui-label text-slate-400 block">1ª MÃO DANO</span>
                <span className="ui-num text-amber-300">+{adventureState.firstHandDmgBonus || 0}</span>
              </div>
              <div className="game-well p-2.5 text-center">
                <span className="ui-label text-slate-400 block">MÃOS EXTRAS</span>
                <span className="ui-num text-emerald-300">+{adventureState.extraHandsBonus || 0}</span>
              </div>
              <div className="game-well p-2.5 text-center">
                <span className="ui-label text-slate-400 block">DESCARTES EXTRAS</span>
                <span className="ui-num text-rose-300">+{adventureState.bonusDiscards || 0}</span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="game-bevel p-3 space-y-2">
                <h3 className="ui-subtitle text-amber-300 border-b border-slate-800 pb-1.5">
                  CONTRATOS ASSINADOS ({adventureState.contractsSigned?.length || 0})
                </h3>
                {(adventureState.contractsSigned?.length || 0) === 0 ? (
                  <p className="ui-body text-slate-400">Nenhum contrato assinado nesta expedição.</p>
                ) : (
                  <div className="space-y-1.5">
                    {adventureState.contractsSigned.map((cId, i) => {
                      const c = getContractById(cId);
                      const locC = c ? localizeContract(language, c) : null;
                      const resolvedTheme = (['elfico', 'sombrio', 'iluminado', 'vazio'].includes(deckTheme)
                        ? deckTheme
                        : 'elfico') as DeckTheme;
                      return (
                        <div key={`${cId}-${i}`} className="p-2 bg-slate-950 border border-slate-800">
                          <span className="ui-subtitle text-purple-200 block">{locC?.name || cId}</span>
                          {locC?.description && (
                            <span className="ui-body text-slate-400 block">
                              {formatPositionalDescription(locC.description, resolvedTheme, language)}
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="game-bevel p-3 space-y-2">
                <h3 className="ui-subtitle text-amber-300 border-b border-slate-800 pb-1.5">
                  MÃOS DE POKER CONJURADAS
                </h3>
                {Object.keys(adventureState.handsPlayedByCategory || {}).length === 0 ? (
                  <p className="ui-body text-slate-400">Nenhuma mão conjurada ainda nesta expedição.</p>
                ) : (
                  <div className="space-y-1.5">
                    {Object.entries(adventureState.handsPlayedByCategory || {})
                      .sort((a, b) => b[1] - a[1])
                      .map(([cat, count]) => (
                        <div key={cat} className="p-2 bg-slate-950 border border-slate-800 flex items-center justify-between">
                          <span className="ui-body text-slate-200">{translateHandCategory(language, cat as PokerHandCategory)}</span>
                          <span className="ui-num text-amber-300">{count}×</span>
                        </div>
                      ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        ) : (
        <div className="flex-1 overflow-auto p-3 sm:p-4 bg-slate-950/95">
          <div className="min-w-[980px] flex flex-col gap-2">
            {/* LINHAS 1 A 4: NAIPES PRIMORDIAIS */}
            {displayedSuitRows.map((suit) => {
              return (
                <div
                  key={suit}
                  className="p-1.5 rounded-none bg-slate-900/40 border border-slate-800/80 hover:border-slate-700/80 transition-colors"
                >
                  {/* 13 Colunas de Cartas deste Naipe */}
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(13, minmax(68px, 1fr))',
                      gap: '8px'
                    }}
                  >
                    {currentRanks.map((rank) => {
                      const key = `${suit}_${rank}`;
                      const cards = cardsMatrixMap.get(key) || [];

                      if (cards.length === 0) {
                        // Slot vazio caso a carta não exista no baralho
                        return (
                          <div
                            key={key}
                            className="w-full h-[104px] border border-dashed border-slate-800/80 rounded bg-slate-950/30 flex flex-col items-center justify-center opacity-30 text-slate-500 font-pixel"
                          >
                            <span className="ui-label text-slate-600">{rank}</span>
                            <SuitIcon suit={suit} size={12} />
                          </div>
                        );
                      }

                      // Renderiza a carta (no modo treino, prioriza cópia ainda fora da mão ao clicar, ou em mão se todas já estiverem na mão)
                      const card = trainingHandEditor
                        ? cards.find((c) => handSet.has(c.id)) || cards[0]
                        : cards[0];
                      const actionTargetCard = trainingHandEditor
                        ? trainingClickMode === 'pick_hand'
                          ? cards.find((c) => !handSet.has(c.id)) || cards.find((c) => handSet.has(c.id)) || cards[0]
                          : card
                        : card;
                      const status = getCardStatus(card.id);
                      const isPlayed = !trainingHandEditor && status === 'played';
                      const isInHand = cards.some((c) => handSet.has(c.id));
                      const copiesInHand = cards.filter((c) => handSet.has(c.id)).length;

                      // Ajuste de visibilidade baseado no filtro ativo
                      let filterOpacityClass = '';
                      if (statusFilter === 'available' && isPlayed) {
                        filterOpacityClass = 'opacity-10 pointer-events-none';
                      } else if (statusFilter === 'played' && !isPlayed) {
                        filterOpacityClass = 'opacity-15 pointer-events-none';
                      }

                      return (
                        <div
                          key={card.id}
                          role={trainingHandEditor ? 'button' : undefined}
                          tabIndex={trainingHandEditor ? 0 : undefined}
                          onClick={
                            trainingHandEditor
                              ? () => {
                                  if (trainingClickMode === 'cycle_edition') {
                                    sounds.playEquip();
                                    trainingHandEditor.onCycleCardEdition(card.id);
                                  } else {
                                    const targetId =
                                      cards.length > 1 && copiesInHand > 0 && copiesInHand < cards.length
                                        ? actionTargetCard.id
                                        : isInHand
                                          ? (cards.find((c) => handSet.has(c.id)) || card).id
                                          : actionTargetCard.id;
                                    sounds.playCardSelect(isInHand ? 0 : 1);
                                    trainingHandEditor.onToggleCardInHand(targetId);
                                  }
                                }
                              : undefined
                          }
                          onKeyDown={
                            trainingHandEditor
                              ? (e) => {
                                  if (e.key === 'Enter' || e.key === ' ') {
                                    e.preventDefault();
                                    if (trainingClickMode === 'cycle_edition') {
                                      sounds.playEquip();
                                      trainingHandEditor.onCycleCardEdition(card.id);
                                    } else {
                                      const targetId = isInHand
                                        ? (cards.find((c) => handSet.has(c.id)) || card).id
                                        : actionTargetCard.id;
                                      sounds.playCardSelect(isInHand ? 0 : 1);
                                      trainingHandEditor.onToggleCardInHand(targetId);
                                    }
                                  }
                                }
                              : undefined
                          }
                          title={
                            trainingHandEditor
                              ? trainingClickMode === 'cycle_edition'
                                ? 'Clique para alternar edição (Padrão / Foil / Holo / Poly)'
                                : isInHand
                                  ? 'Clique para remover esta carta da mão'
                                  : 'Clique para colocar esta carta na mão'
                              : undefined
                          }
                          className={`relative transition-all duration-200 transform group flex justify-center ${filterOpacityClass} ${
                            trainingHandEditor ? 'cursor-pointer' : ''
                          } ${
                            isPlayed
                              ? 'opacity-25 grayscale brightness-50 contrast-75 hover:opacity-60 hover:grayscale-0'
                              : isInHand
                              ? 'ring-2 ring-emerald-400 shadow-[0_0_15px_rgba(52,211,153,0.7)] hover:-translate-y-1'
                              : trainingHandEditor
                                ? 'opacity-90 hover:opacity-100 hover:-translate-y-1 hover:ring-2 hover:ring-cyan-400/80'
                                : 'opacity-100 hover:-translate-y-1 hover:shadow-lg'
                          }`}
                        >
                          <div className="pointer-events-none">
                            <CardView
                              card={card}
                              isSelected={false}
                              selectionOrder={null}
                              disabled={false}
                              disableTooltip={false}
                              compact={true}
                            />
                          </div>

                          {/* Faixa de Carta Já Jogada */}
                          {isPlayed && (
                            <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/50 pointer-events-none p-1 text-center">
                              <span className="font-pixel text-[10px] bg-rose-950/95 text-rose-300 border border-rose-500 px-1 py-0.5 uppercase font-bold tracking-tight shadow">
                                JÁ JOGADA
                              </span>
                            </div>
                          )}

                          {/* Badge de Carta na Mão */}
                          {isInHand && (
                            <div className="absolute -top-1.5 -right-1 pointer-events-none z-20">
                              <span className="ui-label bg-emerald-950 text-emerald-300 border border-emerald-400 px-1 uppercase font-bold shadow-lg">
                                {copiesInHand > 1 ? `MÃO ×${copiesInHand}` : 'NA MÃO'}
                              </span>
                            </div>
                          )}

                          {/* Se houver mais de uma cópia da mesma carta */}
                          {cards.length > 1 && (
                            <div className="absolute -bottom-1 -left-1 pointer-events-none z-20">
                              <span className="font-pixel text-[10px] bg-amber-400 text-slate-950 px-1 py-0.2 font-bold shadow">
                                x{cards.length}
                              </span>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}

            {/* LINHA 5: CORINGAS / JOKERS (Dedica a 5ª linha caso o baralho possua coringas) */}
            {hasJokers && (
              <div className="p-1.5 rounded-none bg-fuchsia-950/20 border border-fuchsia-800/60 transition-colors">
                {/* Colunas preenchidas com as cartas Coringa */}
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(13, minmax(68px, 1fr))',
                    gap: '8px'
                  }}
                >
                  {/* Slots para os Coringas presentes */}
                  {jokerCards.map((joker) => {
                    const status = getCardStatus(joker.id);
                    const isPlayed = !trainingHandEditor && status === 'played';
                    const isInHand = status === 'in_hand';

                    let filterOpacityClass = '';
                    if (statusFilter === 'available' && isPlayed) {
                      filterOpacityClass = 'opacity-10 pointer-events-none';
                    } else if (statusFilter === 'played' && !isPlayed) {
                      filterOpacityClass = 'opacity-15 pointer-events-none';
                    }

                    return (
                      <div
                        key={joker.id}
                        role={trainingHandEditor ? 'button' : undefined}
                        tabIndex={trainingHandEditor ? 0 : undefined}
                        onClick={
                          trainingHandEditor
                            ? () => {
                                if (trainingClickMode === 'cycle_edition') {
                                  sounds.playEquip();
                                  trainingHandEditor.onCycleCardEdition(joker.id);
                                } else {
                                  sounds.playCardSelect(isInHand ? 0 : 1);
                                  trainingHandEditor.onToggleCardInHand(joker.id);
                                }
                              }
                            : undefined
                        }
                        onKeyDown={
                          trainingHandEditor
                            ? (e) => {
                                if (e.key === 'Enter' || e.key === ' ') {
                                  e.preventDefault();
                                  if (trainingClickMode === 'cycle_edition') {
                                    sounds.playEquip();
                                    trainingHandEditor.onCycleCardEdition(joker.id);
                                  } else {
                                    sounds.playCardSelect(isInHand ? 0 : 1);
                                    trainingHandEditor.onToggleCardInHand(joker.id);
                                  }
                                }
                              }
                            : undefined
                        }
                        title={
                          trainingHandEditor
                            ? trainingClickMode === 'cycle_edition'
                              ? 'Clique para alternar edição do Coringa'
                              : isInHand
                                ? 'Clique para remover este Coringa da mão'
                                : 'Clique para colocar este Coringa na mão'
                            : undefined
                        }
                        className={`relative transition-all duration-200 transform group flex justify-center ${filterOpacityClass} ${
                          trainingHandEditor ? 'cursor-pointer' : ''
                        } ${
                          isPlayed
                            ? 'opacity-25 grayscale brightness-50 contrast-75 hover:opacity-60 hover:grayscale-0'
                            : isInHand
                            ? 'ring-2 ring-emerald-400 shadow-[0_0_15px_rgba(52,211,153,0.7)] hover:-translate-y-1'
                            : trainingHandEditor
                              ? 'opacity-90 hover:opacity-100 hover:-translate-y-1 hover:ring-2 hover:ring-cyan-400/80'
                              : 'opacity-100 hover:-translate-y-1 hover:shadow-lg'
                        }`}
                      >
                        <div className="pointer-events-none">
                          <CardView
                            card={joker}
                            isSelected={false}
                            selectionOrder={null}
                            disabled={false}
                            disableTooltip={false}
                            compact={true}
                          />
                        </div>

                        {isPlayed && (
                          <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/50 pointer-events-none p-1 text-center">
                            <span className="font-pixel text-[10px] bg-rose-950/95 text-rose-300 border border-rose-500 px-1 py-0.5 uppercase font-bold tracking-tight shadow">
                              JÁ JOGADA
                            </span>
                          </div>
                        )}

                        {isInHand && (
                          <div className="absolute -top-1.5 -right-1 pointer-events-none z-20">
                            <span className="ui-label bg-emerald-950 text-emerald-300 border border-emerald-400 px-1 uppercase font-bold shadow-lg">
                              NA MÃO
                            </span>
                          </div>
                        )}
                      </div>
                    );
                  })}

                  {/* Preenchimento das colunas restantes com slots vazios de coringa para manter o alinhamento */}
                  {Array.from({ length: Math.max(0, 13 - jokerCards.length) }).map((_, idx) => (
                    <div
                      key={`empty-joker-${idx}`}
                      className="w-full h-[104px] border border-dashed border-purple-900/40 rounded bg-purple-950/10 flex flex-col items-center justify-center opacity-25 text-purple-400 font-pixel"
                    >
                      <span className="text-xs opacity-50">🃏</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
        )}
      </div>
    </div>
  );
};
