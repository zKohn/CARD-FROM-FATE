import React, { useEffect, useMemo, useState } from 'react';
import { Card, CardRank, CardSuit, PokerHandCategory } from '../types';
import { GRIMOIRES } from '../data/equipment';
import { ANCIENT_MAGE_AVATARS } from '../data/avatars';
import { POKER_HAND_EXAMPLES } from '../data/pokerHandsGuide';
import { findSpellForCards } from '../utils/deck';
import { sounds } from '../audio/soundSystem';
import { useMobileLandscape } from '../hooks/useMobileLandscape';
import { AnimePortrait } from './AnimePortrait';
import { CardView } from './CardView';
import { PokerHandExampleStrip } from './PokerHandExampleStrip';
import { X, Sparkles, Swords, RefreshCw, Lightbulb, Trophy, Castle, Check } from 'lucide-react';

interface TutorialModalProps {
  isOpen: boolean;
  onClose: () => void;
  onGoToDungeons: () => void;
}

interface TutorialStepDef {
  id: string;
  targetCategory: PokerHandCategory;
  title: string;
  instruction: string;
  requiresDiscardFirst?: boolean;
  discardInstruction?: string;
  hand: Card[];
  hintIds: string[];
  discardIds?: string[];
  replacementCard?: Card;
}

const mkCard = (id: string, rank: CardRank, suit: CardSuit): Card => {
  const orderMap: Record<string, number> = { J: 11, Q: 12, K: 13, A: 14 };
  const valMap: Record<string, number> = { J: 10, Q: 10, K: 10, A: 11 };
  const num = Number(rank);
  return {
    id,
    rank,
    suit,
    order: Number.isNaN(num) ? (orderMap[rank] ?? 10) : num,
    value: Number.isNaN(num) ? (valMap[rank] ?? 10) : num,
    edition: 'standard'
  };
};

const TUTORIAL_STEPS: TutorialStepDef[] = [
  {
    id: 'step-pair',
    targetCategory: 'Par',
    title: '1/5 — O Básico: Par & Dano × Burst',
    instruction:
      'Clique em 2 cartas de mesmo número (os dois 7) e depois em JOGAR MÃO. Todo ataque multiplica Dano × Burst!',
    hand: [
      mkCard('t1-1', '7', 'W'),
      mkCard('t1-2', '7', 'F'),
      mkCard('t1-3', 'K', 'E'),
      mkCard('t1-4', '4', 'A'),
      mkCard('t1-5', '9', 'W'),
      mkCard('t1-6', '2', 'E'),
      mkCard('t1-7', 'J', 'F')
    ],
    hintIds: ['t1-1', 't1-2']
  },
  {
    id: 'step-three',
    targetCategory: 'Trinca',
    title: '2/5 — Mãos Maiores: Trinca',
    instruction:
      'Junte 3 cartas do mesmo valor (os três Reis K) para conjurar uma Trinca. Mãos mais raras dão muito mais Dano e Burst!',
    hand: [
      mkCard('t2-1', 'K', 'W'),
      mkCard('t2-2', 'K', 'E'),
      mkCard('t2-3', 'K', 'F'),
      mkCard('t2-4', '8', 'A'),
      mkCard('t2-5', '5', 'W'),
      mkCard('t2-6', '3', 'E'),
      mkCard('t2-7', '2', 'A')
    ],
    hintIds: ['t2-1', 't2-2', 't2-3']
  },
  {
    id: 'step-straight',
    targetCategory: 'Sequência',
    title: '3/5 — Ordem Numérica: Sequência',
    instruction:
      'Selecione 5 cartas em ordem seguida (4, 5, 6, 7 e 8). Na Sequência, os elementos/naipes podem ser diferentes!',
    hand: [
      mkCard('t3-1', '4', 'W'),
      mkCard('t3-2', '5', 'E'),
      mkCard('t3-3', '6', 'F'),
      mkCard('t3-4', '7', 'A'),
      mkCard('t3-5', '8', 'W'),
      mkCard('t3-6', 'Q', 'E'),
      mkCard('t3-7', '2', 'F')
    ],
    hintIds: ['t3-1', 't3-2', 't3-3', 't3-4', 't3-5']
  },
  {
    id: 'step-flush',
    targetCategory: 'Flush',
    title: '4/5 — Descarte Tático & Flush',
    instruction:
      'Agora forme um Flush (5 cartas de Água 💧)! Você já tem 5 de Água depois de trocar uma carta inútil.',
    requiresDiscardFirst: true,
    discardInstruction:
      'Primeiro, selecione 1 ou mais cartas que NÃO são de Água (🪨/🔥/🌪️) e clique em DESCARTAR para puxar a 5ª carta de Água!',
    hand: [
      mkCard('t4-1', '2', 'W'),
      mkCard('t4-2', '6', 'W'),
      mkCard('t4-3', '9', 'W'),
      mkCard('t4-4', 'A', 'W'),
      mkCard('t4-5', '5', 'E'),
      mkCard('t4-6', '8', 'F'),
      mkCard('t4-7', 'J', 'A')
    ],
    discardIds: ['t4-5', 't4-6'],
    replacementCard: mkCard('t4-draw', 'K', 'W'),
    hintIds: ['t4-1', 't4-2', 't4-3', 't4-4', 't4-draw']
  },
  {
    id: 'step-fullhouse',
    targetCategory: 'Full House',
    title: '5/5 — Golpe Final: Full House!',
    instruction:
      'Una uma Trinca + um Par (três Damas Q + dois 9) para lançar um Full House — o golpe máximo do Grimório Élfico Comum!',
    hand: [
      mkCard('t5-1', 'Q', 'F'),
      mkCard('t5-2', 'Q', 'E'),
      mkCard('t5-3', 'Q', 'A'),
      mkCard('t5-4', '9', 'W'),
      mkCard('t5-5', '9', 'E'),
      mkCard('t5-6', '4', 'W'),
      mkCard('t5-7', '6', 'A')
    ],
    hintIds: ['t5-1', 't5-2', 't5-3', 't5-4', 't5-5']
  }
];

export const TutorialModal: React.FC<TutorialModalProps> = ({ isOpen, onClose, onGoToDungeons }) => {
  const isMobileLandscape = useMobileLandscape();
  const elvenGrimoire = GRIMOIRES[0];

  const [stepIdx, setStepIdx] = useState(0);
  const [hand, setHand] = useState<Card[]>(TUTORIAL_STEPS[0].hand);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [hasDiscardedStep, setHasDiscardedStep] = useState(false);
  const [dummyHp, setDummyHp] = useState(300);
  const [combatLog, setCombatLog] = useState('Espantalho Rúnico aguarda seu primeiro feitiço!');
  const [showCardSpotlight, setShowCardSpotlight] = useState(false);
  const [finished, setFinished] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setStepIdx(0);
    setHand(TUTORIAL_STEPS[0].hand);
    setSelectedIds([]);
    setHasDiscardedStep(false);
    setDummyHp(300);
    setCombatLog('Espantalho Rúnico aguarda seu primeiro feitiço!');
    setShowCardSpotlight(false);
    setFinished(false);
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const currentStep = TUTORIAL_STEPS[stepIdx] || TUTORIAL_STEPS[0];
  const exampleDef = useMemo(
    () => POKER_HAND_EXAMPLES.find((e) => e.category === currentStep.targetCategory),
    [currentStep.targetCategory]
  );

  const selectedCards = useMemo(
    () => hand.filter((c) => selectedIds.includes(c.id)),
    [hand, selectedIds]
  );

  const spellPreview = useMemo(
    () => findSpellForCards(selectedCards, elvenGrimoire, [], 'elfico'),
    [selectedCards, elvenGrimoire]
  );

  if (!isOpen) return null;

  const needsDiscard = Boolean(currentStep.requiresDiscardFirst && !hasDiscardedStep);
  const canPlayStep =
    !needsDiscard &&
    spellPreview.handCategory === currentStep.targetCategory &&
    Boolean(spellPreview.spell);

  const handleToggleCard = (cardId: string) => {
    setSelectedIds((prev) => {
      if (prev.includes(cardId)) {
        sounds.playCardSelect(0, false);
        return prev.filter((id) => id !== cardId);
      }
      if (prev.length >= 5) return prev;
      sounds.playCardSelect(prev.length, true);
      return [...prev, cardId];
    });
  };

  const handleDiscard = () => {
    if (!needsDiscard || selectedIds.length === 0) return;
    const hasWaterSelected = selectedCards.some((c) => c.suit === 'W');
    if (hasWaterSelected) {
      setCombatLog('⚠️ Mantenha suas 4 cartas de Água (💧)! Descarte apenas cartas de outros elementos.');
      sounds.playUnequip();
      return;
    }

    sounds.playDiscard();
    const remaining = hand.filter((c) => !selectedIds.includes(c.id));
    const drawn = currentStep.replacementCard ? [currentStep.replacementCard] : [];
    setHand([...remaining, ...drawn]);
    setSelectedIds([]);
    setHasDiscardedStep(true);
    setShowCardSpotlight(false);
    setCombatLog('💧 Carta de Água comprada! Agora selecione as 5 cartas de Água para lançar o Flush!');
  };

  const handlePlayHand = () => {
    if (!canPlayStep || !spellPreview.spell) return;

    const cardSum = spellPreview.cardsSum;
    const totalDmg = spellPreview.spell.damage + cardSum;
    const totalBurst = spellPreview.spell.burst;
    const hitScore = Math.round(totalDmg * totalBurst);

    sounds.playDamageAdd(1.2);
    sounds.playBurstAdd(1.3);

    const nextStep = stepIdx + 1;
    const isLast = nextStep >= TUTORIAL_STEPS.length;
    const nextHp = isLast ? 0 : Math.max(40, dummyHp - Math.min(hitScore, 70));
    setDummyHp(nextHp);
    setCombatLog(
      `✨ ${spellPreview.spell.name} (${currentStep.targetCategory})! (${totalDmg} Dano × ${totalBurst} Burst = ${hitScore} de poder!)`
    );

    if (isLast) {
      sounds.playVictory();
      setFinished(true);
    } else {
      setStepIdx(nextStep);
      setHand(TUTORIAL_STEPS[nextStep].hand);
      setSelectedIds([]);
      setHasDiscardedStep(false);
      setShowCardSpotlight(false);
    }
  };

  const handleShowHint = () => {
    sounds.playCardSelect(1, true);
    if (!showCardSpotlight) {
      setShowCardSpotlight(true);
      return;
    }
    if (needsDiscard && currentStep.discardIds) {
      setSelectedIds(currentStep.discardIds);
    } else {
      setSelectedIds(currentStep.hintIds);
    }
  };

  const guideAvatar = ANCIENT_MAGE_AVATARS['alice-voltia'];
  const spotlightIds = needsDiscard ? (currentStep.discardIds || []) : currentStep.hintIds;
  const hasWaterInDiscard = needsDiscard && selectedCards.some((c) => c.suit === 'W');
  const readyToDiscard = needsDiscard && selectedIds.length > 0 && !hasWaterInDiscard;

  const speechStatus: 'ready' | 'warn' | 'guide' = canPlayStep || readyToDiscard
    ? 'ready'
    : hasWaterInDiscard || (selectedIds.length > 0 && !canPlayStep && !needsDiscard)
      ? 'warn'
      : 'guide';

  const speechText = (() => {
    if (hasWaterInDiscard) {
      return 'Ops! Guarde suas 4 cartas de Água (💧)! Desmarque a Água e selecione apenas cartas de outros elementos para descartar.';
    }
    if (readyToDiscard) {
      return 'Isso mesmo! Agora clique no botão DESCARTAR piscando lá embaixo para puxar a 5ª carta de Água!';
    }
    if (canPlayStep) {
      return `Perfeito! Você montou ${currentStep.targetCategory}! Agora clique no botão JOGAR MÃO abaixo para lançar o feitiço!`;
    }
    if (!needsDiscard && selectedIds.length > 0) {
      return `Você selecionou "${spellPreview.handCategory || 'cartas'}", mas o objetivo agora é ${currentStep.targetCategory}. Continue escolhendo ou clique em "Me ajude!"`;
    }
    return needsDiscard ? currentStep.discardInstruction || currentStep.instruction : currentStep.instruction;
  })();

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="tutorial-modal-title"
      className={`fixed inset-0 z-50 flex items-center justify-center bg-slate-950/92 backdrop-blur-md animate-fade-in select-none ${
        isMobileLandscape ? 'p-1.5' : 'p-2 sm:p-4'
      }`}
    >
      <div
        className={`w-full max-w-5xl bg-gradient-to-b from-slate-900 via-slate-950 to-slate-950 border-2 border-emerald-500/80 flex flex-col shadow-[0_0_50px_rgba(16,185,129,0.25)] relative overflow-hidden ${
          isMobileLandscape ? 'h-[98dvh] p-2 rounded-xl' : 'h-[92dvh] max-h-[820px] p-3 sm:p-5 rounded-2xl'
        }`}
      >
        {/* Header (no mobile landscape, integra os 5 passos na mesma barra para economizar altura) */}
        <div className={`flex items-center justify-between gap-2 border-b border-slate-800 shrink-0 ${isMobileLandscape ? 'pb-1' : 'pb-2.5'}`}>
          <div className="flex items-center gap-2 min-w-0">
            <span className={isMobileLandscape ? 'text-base' : 'text-xl sm:text-2xl'}>🎓</span>
            <div className="min-w-0">
              <h1 id="tutorial-modal-title" className="ui-subtitle text-emerald-300 truncate">
                {isMobileLandscape ? 'TUTORIAL' : 'TUTORIAL DE BATALHA • BARALHO ÉLFICO COMUM'}
              </h1>
              {!isMobileLandscape && (
                <p className="ui-body text-slate-400">
                  Aprenda na prática as mãos de poker, descartes e feitiços elementais (sem alterar seu progresso).
                </p>
              )}
            </div>
          </div>

          {isMobileLandscape && !finished && (
            <div className="flex items-center gap-1 shrink-0">
              {TUTORIAL_STEPS.map((st, idx) => {
                const isDone = idx < stepIdx;
                const isCurrent = idx === stepIdx;
                return (
                  <div
                    key={st.id}
                    className={`px-1.5 py-0.5 rounded-full ui-label border flex items-center gap-0.5 ${
                      isDone
                        ? 'bg-emerald-950 border-emerald-500 text-emerald-300'
                        : isCurrent
                          ? 'bg-amber-950 border-amber-400 text-amber-200'
                          : 'bg-slate-900/70 border-slate-800 text-slate-500'
                    }`}
                  >
                    {isDone && <Check className="w-2.5 h-2.5 text-emerald-400" />}
                    <span>{isCurrent ? `${idx + 1}. ${st.targetCategory}` : idx + 1}</span>
                  </div>
                );
              })}
            </div>
          )}

          <button
            type="button"
            aria-label="Fechar tutorial"
            onClick={onClose}
            className={`${isMobileLandscape ? 'w-7 h-7' : 'w-9 h-9'} rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 hover:text-white flex items-center justify-center cursor-pointer shrink-0`}
          >
            <X className={isMobileLandscape ? 'w-4 h-4' : 'w-5 h-5'} aria-hidden="true" />
          </button>
        </div>

        {finished ? (
          <div className="flex-1 flex flex-col items-center justify-center text-center p-4 gap-3 overflow-y-auto overflow-x-hidden scrollbar-thin animate-fade-in">
            <div className="w-16 h-16 rounded-2xl bg-emerald-500/20 border-2 border-emerald-400 flex items-center justify-center text-emerald-300 shadow-lg">
              <Trophy className="w-8 h-8" />
            </div>
            <h2 className="ui-title text-amber-300">
              TREINAMENTO CONCLUÍDO!
            </h2>
            <p className="ui-body text-slate-200 max-w-xl">
              Você dominou as mãos principais com o <strong>Baralho Élfico Comum</strong>! Agora sua jornada pelas Masmorras Arcanas começa de verdade:
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 max-w-3xl w-full text-left">
              <div className="p-3 rounded-xl bg-slate-900/90 border border-indigo-500/50">
                <div className="ui-label text-indigo-300 mb-1">FADAS & CONTRATOS</div>
                <p className="ui-body text-slate-300">
                  Compre Fadas no Bazar entre as fases para multiplicar seu Dano e Burst em cada carta jogada.
                </p>
              </div>
              <div className="p-3 rounded-xl bg-slate-900/90 border border-amber-500/50">
                <div className="ui-label text-amber-300 mb-1">NOVOS GRIMÓRIOS</div>
                <p className="ui-body text-slate-300">
                  Conquiste grimórios Raros, Épicos e Lendários para liberar Quadra, Straight Flush, Royal Flush e novos baralhos!
                </p>
              </div>
              <div className="p-3 rounded-xl bg-slate-900/90 border border-purple-500/50">
                <div className="ui-label text-purple-300 mb-1">DESPERTAR JOKER</div>
                <p className="ui-body text-slate-300">
                  Jogue 4 Cartas Joker + 1 Carta Elemental em combate para ascender às formas lendárias de John Quartz!
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <button
                onClick={() => {
                  onClose();
                  onGoToDungeons();
                }}
                className="arcade-btn px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 text-slate-950 ui-subtitle border-2 border-amber-300 flex items-center gap-2 cursor-pointer"
              >
                <Castle className="w-4 h-4" />
                <span>EXPLORAR MASMORRAS</span>
              </button>
              <button
                onClick={onClose}
                className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 ui-subtitle border border-slate-600 cursor-pointer"
              >
                VOLTAR AO MENU
              </button>
            </div>
          </div>
        ) : (
          <div className={`flex-1 min-h-0 flex flex-col justify-between overflow-hidden ${isMobileLandscape ? 'gap-1 pt-1' : 'gap-2.5 pt-2.5'}`}>
            {/* Barra de Progresso dos 5 Combos (desktop/tablet) */}
            {!isMobileLandscape && (
              <div className="flex items-center justify-center gap-1.5 flex-wrap shrink-0">
                {TUTORIAL_STEPS.map((st, idx) => {
                  const isDone = idx < stepIdx;
                  const isCurrent = idx === stepIdx;
                  return (
                    <div
                      key={st.id}
                      className={`px-2 py-0.5 rounded-full ui-label border flex items-center gap-1 transition-all ${
                        isDone
                          ? 'bg-emerald-950 border-emerald-500 text-emerald-300'
                          : isCurrent
                            ? 'bg-amber-950 border-amber-400 text-amber-200 shadow-[0_0_10px_rgba(251,191,36,0.3)]'
                            : 'bg-slate-900/70 border-slate-800 text-slate-500'
                      }`}
                    >
                      {isDone && <Check className="w-3 h-3 text-emerald-400" />}
                      <span>{idx + 1}. {st.targetCategory}</span>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Top Row: Personagem Guia + Balão de Fala Reativo + Espantalho Rúnico */}
            <div className={`grid ${isMobileLandscape ? 'grid-cols-12 gap-1.5' : 'grid-cols-1 md:grid-cols-12 gap-3'} shrink-0`}>
              {/* Guia Alice Voltia + Balão de Fala */}
              <div className={`${isMobileLandscape ? 'col-span-8 gap-2' : 'md:col-span-8 gap-2.5'} flex items-start`}>
                {/* Avatar clicável da Mestra Guia */}
                <button
                  type="button"
                  onClick={handleShowHint}
                  title="Clique na Mestra Alice Voltia para destacar as cartas do combo"
                  className="shrink-0 flex flex-col items-center gap-0.5 group cursor-pointer"
                >
                  <div className={`${isMobileLandscape ? 'w-10 h-10' : 'w-14 h-14 sm:w-16 sm:h-16'} rounded-xl bg-slate-950 border-2 border-amber-400/80 shadow-[0_0_14px_rgba(251,191,36,0.3)] flex items-center justify-center overflow-visible group-hover:scale-105 transition-transform`}>
                    <AnimePortrait config={guideAvatar} size={isMobileLandscape ? 'sm' : 'md'} showEnergyAura={true} className="w-full h-full" />
                  </div>
                  {!isMobileLandscape && (
                    <span className="ui-label text-amber-300 bg-amber-950/90 border border-amber-500/60 px-1.5 py-0.5 rounded">
                      ALICE VOLTIA
                    </span>
                  )}
                </button>

                {/* Balão de Fala com rabicho apontando para a personagem */}
                <div
                  className={`relative flex-1 min-w-0 rounded-xl border-2 ${isMobileLandscape ? 'p-1.5' : 'p-2.5 sm:p-3'} shadow-xl transition-colors ${
                    speechStatus === 'ready'
                      ? 'bg-emerald-950/85 border-emerald-400 shadow-[0_0_20px_rgba(16,185,129,0.25)]'
                      : speechStatus === 'warn'
                        ? 'bg-rose-950/85 border-rose-400'
                        : 'bg-slate-900/95 border-amber-400/80'
                  }`}
                >
                  <div
                    aria-hidden="true"
                    className={`absolute -left-1.5 top-3 w-3 h-3 rotate-45 border-l-2 border-b-2 ${
                      speechStatus === 'ready'
                        ? 'bg-emerald-950 border-emerald-400'
                        : speechStatus === 'warn'
                          ? 'bg-rose-950 border-rose-400'
                          : 'bg-slate-900 border-amber-400/80'
                    }`}
                  />

                  <div className="flex items-center justify-between gap-1.5 mb-0.5">
                    <span className="ui-label text-amber-300 truncate">
                      {currentStep.title}
                    </span>
                    <button
                      type="button"
                      onClick={handleShowHint}
                      className="px-2 py-0.5 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/80 text-amber-200 ui-label flex items-center gap-1 cursor-pointer transition-colors shrink-0"
                    >
                      <Lightbulb className="w-3 h-3 text-amber-300" />
                      <span>ME AJUDE!</span>
                    </button>
                  </div>

                  <p className={`ui-body text-slate-100 leading-snug ${isMobileLandscape ? 'line-clamp-2' : ''}`}>
                    {speechText}
                  </p>

                  {!isMobileLandscape && exampleDef && (
                    <div className="flex items-center gap-2.5 flex-wrap pt-1.5 mt-1.5 border-t border-slate-800/80">
                      <span className="ui-label text-cyan-300">MODELO ({exampleDef.category.toUpperCase()}):</span>
                      <PokerHandExampleStrip cards={exampleDef.cards} compact={true} />
                    </div>
                  )}
                </div>
              </div>

              {/* Training Dummy Card */}
              <div className={`${isMobileLandscape ? 'col-span-4 p-1.5' : 'md:col-span-4 p-3'} rounded-xl bg-slate-900/90 border border-rose-500/50 flex flex-col justify-between`}>
                <div className="flex items-center justify-between gap-1">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span className={isMobileLandscape ? 'text-base' : 'text-xl sm:text-2xl'}>🎯</span>
                    <div className="min-w-0">
                      <div className="ui-subtitle text-rose-300 truncate">Espantalho</div>
                      {!isMobileLandscape && (
                        <div className="ui-label text-slate-400">ALVO DE TREINO</div>
                      )}
                    </div>
                  </div>
                  <span className="ui-num text-rose-300 shrink-0">{dummyHp}/300</span>
                </div>
                <div className="w-full h-2 bg-slate-950 rounded-full overflow-hidden border border-slate-800 my-0.5">
                  <div
                    className="h-full bg-gradient-to-r from-rose-600 to-amber-500 transition-all duration-300"
                    style={{ width: `${(dummyHp / 300) * 100}%` }}
                  />
                </div>
                <div className="ui-label text-cyan-300 truncate" title={combatLog}>
                  {combatLog}
                </div>
              </div>
            </div>

            {/* Bottom: Cartas em 1 linha + Preview & Botões sempre visíveis sem rolagem */}
            <div className={`flex flex-col items-center justify-end shrink-0 ${isMobileLandscape ? 'gap-1.5' : 'gap-2.5 pb-1'}`}>
              <div className={`flex items-center justify-center flex-nowrap ${isMobileLandscape ? 'gap-1' : 'gap-2 sm:gap-2.5'}`}>
                {hand.map((card) => {
                  const selIdx = selectedIds.indexOf(card.id);
                  const isTargetSpotlight = showCardSpotlight && spotlightIds.includes(card.id) && selIdx === -1;
                  return (
                    <div key={card.id} className="relative">
                      {isTargetSpotlight && (
                        <span className="absolute -top-4 left-1/2 -translate-x-1/2 z-30 px-1.5 py-0.5 rounded bg-amber-400 text-slate-950 ui-label font-black whitespace-nowrap animate-bounce shadow">
                          CLIQUE
                        </span>
                      )}
                      <div className={isTargetSpotlight ? 'ring-2 ring-amber-400 rounded-lg animate-pulse' : ''}>
                        <CardView
                          card={card}
                          isSelected={selIdx !== -1}
                          selectionOrder={selIdx !== -1 ? selIdx + 1 : null}
                          onClick={() => handleToggleCard(card.id)}
                          compact={isMobileLandscape}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Barra inferior: Preview da Mão + Botões de Jogar/Descartar */}
              <div className={`w-full flex items-center justify-between gap-2 flex-wrap ${isMobileLandscape ? 'pt-0.5' : 'pt-1'}`}>
                <div className="px-2.5 py-1 rounded-lg bg-slate-950 border border-slate-700 flex items-center gap-2 min-w-0">
                  <span className="ui-label text-slate-400 hidden sm:inline">MÃO:</span>
                  <span className="ui-subtitle text-amber-300 truncate">
                    {spellPreview.handCategory || 'Nenhuma Carta'}
                  </span>
                  {spellPreview.spell && (
                    <span className="ui-num text-cyan-300 flex items-center gap-1 shrink-0">
                      <Sparkles className="w-3 h-3 text-amber-400" />
                      {spellPreview.spell.damage + spellPreview.cardsSum}×{spellPreview.spell.burst}
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2 shrink-0 ml-auto">
                  <button
                    type="button"
                    onClick={handlePlayHand}
                    disabled={!canPlayStep}
                    className={`arcade-btn ${isMobileLandscape ? 'px-3.5 py-1.5' : 'px-5 py-2.5'} ui-subtitle rounded-xl uppercase flex items-center gap-1.5 border-2 transition-all ${
                      canPlayStep
                        ? 'bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 border-emerald-300 cursor-pointer shadow-[0_0_20px_rgba(16,185,129,0.65)] animate-pulse hover:brightness-110'
                        : 'bg-slate-800 text-slate-500 border-slate-700 cursor-not-allowed'
                    }`}
                  >
                    <Swords className="w-4 h-4" />
                    <span>JOGAR MÃO ({currentStep.targetCategory.toUpperCase()})</span>
                  </button>

                  {needsDiscard && (
                    <button
                      type="button"
                      onClick={handleDiscard}
                      disabled={selectedIds.length === 0}
                      className={`arcade-btn ${isMobileLandscape ? 'px-3 py-1.5' : 'px-5 py-2.5'} ui-subtitle rounded-xl uppercase flex items-center gap-1.5 border-2 transition-all ${
                        selectedIds.length > 0
                          ? 'bg-gradient-to-r from-rose-500 to-amber-500 text-slate-950 border-rose-300 cursor-pointer shadow-[0_0_20px_rgba(244,63,94,0.5)] animate-pulse hover:brightness-110'
                          : 'bg-slate-800 text-slate-500 border-slate-700 cursor-not-allowed'
                      }`}
                    >
                      <RefreshCw className="w-4 h-4" />
                      <span>DESCARTAR ({selectedIds.length})</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
