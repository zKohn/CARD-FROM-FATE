import React, { useState, useMemo } from 'react';
import { Card, CardSuit, CardRank, DeckTheme } from '../types';
import { CardView } from './CardView';
import { SUIT_DEFINITIONS, DECK_THEMES } from '../utils/deck';
import { sounds } from '../audio/soundSystem';
import { Layers, X, Eye, EyeOff, Sparkles, ArrowUpDown } from 'lucide-react';
import { useIsMobileLandscape } from '../hooks/useIsMobileLandscape';

interface DeckViewModalProps {
  isOpen: boolean;
  onClose: () => void;
  fullDeck: Card[];
  drawPile: Card[];
  hand: Card[];
  discardPile: Card[];
  deckTheme?: string;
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
  deckTheme = 'elfico'
}) => {
  const isMobileLandscape = useIsMobileLandscape();
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [suitFilter, setSuitFilter] = useState<'all' | CardSuit>('all');
  const [rankOrder, setRankOrder] = useState<RankOrder>('desc');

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

  if (!isOpen) return null;

  return (
    <div className={`fixed inset-0 z-50 flex items-center justify-center ${isMobileLandscape ? 'p-1.5' : 'p-2 sm:p-4'} bg-slate-950/85 backdrop-blur-md animate-fade-in select-none`}>
      <div className={`bg-slate-950 border-2 border-amber-400 shadow-[0_0_50px_rgba(0,0,0,0.95)] max-w-[98vw] xl:max-w-7xl w-full ${isMobileLandscape ? 'max-h-[96dvh] h-[96dvh]' : 'max-h-[94dvh]'} flex flex-col rounded-none relative overflow-hidden`}>
        {/* Borda dourada balatro arcade */}
        <div className="absolute inset-1 border border-amber-500/20 pointer-events-none" />

        {/* Modal Header */}
        <div className={`${isMobileLandscape ? 'p-2' : 'p-3 sm:p-4'} border-b-2 border-slate-800 bg-slate-900/95 flex items-center justify-between shrink-0`}>
          <div className="flex items-center gap-2">
            <div className={`${isMobileLandscape ? 'w-7 h-7' : 'w-10 h-10'} border-2 border-amber-400 bg-slate-950 flex items-center justify-center shadow`}>
              <Layers className={`${isMobileLandscape ? 'w-4 h-4' : 'w-5 h-5'} text-amber-300`} />
            </div>
            <div>
              <div className="flex items-center gap-1.5 flex-wrap">
                <h2 className={`font-header font-black text-slate-100 uppercase tracking-wide ${isMobileLandscape ? 'text-sm' : 'text-base sm:text-lg'}`}>
                  {isMobileLandscape ? 'BARALHO' : 'BARALHO DO JOGO'}
                </h2>
                <span className="font-pixel text-[10px] sm:text-[9px] px-1.5 py-0.5 bg-amber-950 border border-amber-400 text-amber-300 font-bold uppercase">
                  {deckTheme}
                </span>
                <span className="font-pixel text-[10px] px-1.5 py-0.5 bg-slate-800 border border-slate-600 text-slate-300">
                  {isMobileLandscape ? (hasJokers ? '5×13' : '4×13') : `${hasJokers ? '5 LINHAS (4 NAIPES + CORINGAS)' : '4 LINHAS (4 NAIPES)'} × 13 COLUNAS`}
                </span>
              </div>
              {!isMobileLandscape && (
                <p className="text-xs text-slate-400 font-pixel mt-0.5">
                  Organização: Linhas por Naipes e Colunas por Valor (cartas jogadas ficam apagadas)
                </p>
              )}
            </div>
          </div>

          <button
            onClick={() => {
              sounds.playClick();
              onClose();
            }}
            className={`${isMobileLandscape ? 'w-7 h-7' : 'w-8 h-8'} rounded-none border border-slate-700 bg-slate-900 hover:bg-rose-950 hover:border-rose-500 hover:text-rose-300 text-slate-400 flex items-center justify-center transition-all cursor-pointer shadow`}
            title="Fechar (Esc)"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Dashboard de Estatísticas */}
        <div className={`grid ${isMobileLandscape ? 'grid-cols-4 gap-1 p-1.5' : 'grid-cols-2 sm:grid-cols-4 gap-2 p-2.5 sm:p-3'} bg-slate-900/50 border-b border-slate-800 shrink-0 text-center`}>
          <div className={`bg-slate-950 border border-slate-800 shadow-sm ${isMobileLandscape ? 'px-1.5 py-1 flex items-center justify-between' : 'p-2'}`}>
            <span className="font-pixel text-[10px] text-slate-400 block uppercase">{isMobileLandscape ? 'TOTAL' : 'TOTAL DO BARALHO'}</span>
            <span className={`font-header font-black text-slate-100 ${isMobileLandscape ? 'text-xs' : 'text-lg'}`}>{isMobileLandscape ? totalCount : `${totalCount} Cartas`}</span>
          </div>

          <div className={`bg-slate-950 border border-blue-500/60 shadow-sm ${isMobileLandscape ? 'px-1.5 py-1 flex items-center justify-between' : 'p-2'}`}>
            <span className="font-pixel text-[10px] text-blue-400 block uppercase">{isMobileLandscape ? 'MONTE' : 'NO MONTE (COMPRA)'}</span>
            <span className={`font-header font-black text-blue-300 ${isMobileLandscape ? 'text-xs' : 'text-lg'}`}>{isMobileLandscape ? inDeckCount : `${inDeckCount} Cartas`}</span>
          </div>

          <div className={`bg-slate-950 border border-emerald-500/60 shadow-sm ${isMobileLandscape ? 'px-1.5 py-1 flex items-center justify-between' : 'p-2'}`}>
            <span className="font-pixel text-[10px] text-emerald-400 block uppercase">{isMobileLandscape ? 'MÃO' : 'NA MÃO ATUAL'}</span>
            <span className={`font-header font-black text-emerald-300 ${isMobileLandscape ? 'text-xs' : 'text-lg'}`}>{isMobileLandscape ? inHandCount : `${inHandCount} Cartas`}</span>
          </div>

          <div className={`bg-slate-950 border border-rose-500/60 shadow-sm ${isMobileLandscape ? 'px-1.5 py-1 flex items-center justify-between' : 'p-2'}`}>
            <span className="font-pixel text-[10px] text-rose-400 block uppercase">{isMobileLandscape ? 'JOGADAS' : 'JÁ JOGADAS / DESCARTE'}</span>
            <span className={`font-header font-black text-rose-300 ${isMobileLandscape ? 'text-xs' : 'text-lg'}`}>{isMobileLandscape ? playedCount : `${playedCount} Cartas`}</span>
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
                    <span>{sDef?.symbol || st}</span>
                    <span className="hidden sm:inline">{sDef?.name || st}</span>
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

        {/* TABELA / MATRIZ 4-5 LINHAS x 13 COLUNAS */}
        <div className="flex-1 overflow-auto p-3 sm:p-4 bg-slate-950/95">
          <div className="min-w-[980px] flex flex-col gap-2">
            {/* LINHA DE CABEÇALHO (13 COLUNAS DE CARTAS) */}
            <div className="sticky top-0 z-30 bg-slate-950/95 py-1 backdrop-blur border-b border-slate-800">
              {/* 13 Colunas de Valores (Ranks) */}
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(13, minmax(68px, 1fr))',
                  gap: '8px'
                }}
              >
                {currentRanks.map((rank) => {
                  const isAce = rank === 'A';
                  const isRoyal = rank === 'K' || rank === 'Q' || rank === 'J';
                  return (
                    <div
                      key={rank}
                      className={`text-center py-1 px-1 border shadow-sm ${
                        isAce
                          ? 'bg-amber-950/60 border-amber-400/80 text-amber-300'
                          : isRoyal
                          ? 'bg-slate-900/90 border-slate-700 text-slate-200'
                          : 'bg-slate-950 border-slate-800 text-slate-400'
                      }`}
                    >
                      <span className="font-pixel text-xs sm:text-sm font-black block leading-none">
                        {rank}
                      </span>
                      <span className="font-pixel text-[10px] block opacity-75 mt-0.5">
                        {rank === 'A' ? 'VAL: 11' : rank === 'K' || rank === 'Q' || rank === 'J' || rank === '10' ? 'VAL: 10' : `VAL: ${rank}`}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* LINHAS 1 A 4: NAIPES PRIMORDIAIS */}
            {displayedSuitRows.map((suit) => {
              const suitDef = SUIT_DEFINITIONS[suit];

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
                            <span className="text-[10px] text-slate-600">{rank}</span>
                            <span className="text-[9px] text-slate-700">{suitDef?.symbol}</span>
                          </div>
                        );
                      }

                      // Renderiza a carta
                      const card = cards[0];
                      const status = getCardStatus(card.id);
                      const isPlayed = status === 'played';
                      const isInHand = status === 'in_hand';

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
                          className={`relative transition-all duration-200 transform group flex justify-center ${filterOpacityClass} ${
                            isPlayed
                              ? 'opacity-25 grayscale brightness-50 contrast-75 hover:opacity-60 hover:grayscale-0'
                              : isInHand
                              ? 'ring-2 ring-emerald-400 shadow-[0_0_15px_rgba(52,211,153,0.7)] hover:-translate-y-1'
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
                              <span className="font-pixel text-[6px] bg-emerald-950 text-emerald-300 border border-emerald-500 px-1 py-0.2 uppercase font-bold shadow-lg">
                                NA MÃO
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
                    const isPlayed = status === 'played';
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
                        className={`relative transition-all duration-200 transform group flex justify-center ${filterOpacityClass} ${
                          isPlayed
                            ? 'opacity-25 grayscale brightness-50 contrast-75 hover:opacity-60 hover:grayscale-0'
                            : isInHand
                            ? 'ring-2 ring-emerald-400 shadow-[0_0_15px_rgba(52,211,153,0.7)] hover:-translate-y-1'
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
                            <span className="font-pixel text-[6px] bg-emerald-950 text-emerald-300 border border-emerald-500 px-1 py-0.2 uppercase font-bold shadow-lg">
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
      </div>
    </div>
  );
};
