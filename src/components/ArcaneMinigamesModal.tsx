import React, { useState, useEffect, useRef, useCallback } from 'react';
import { CardSuit } from '../types';
import { SuitIcon } from './SuitIcon';
import { sounds } from '../audio/soundSystem';
import { useMobileLandscape } from '../hooks/useMobileLandscape';
import { Gamepad2, X, RotateCcw, Trophy, Sparkles, Zap, Brain, Flame, CheckCircle2 } from 'lucide-react';

export interface ArcaneMinigamesModalProps {
  isOpen: boolean;
  onClose: () => void;
  discoveredEasterEggs: string[];
  onDiscoverEasterEgg: (eggId: string) => void;
}

type MinigameTab = 'memory' | 'runes' | 'reflex';

interface MinigameRecords {
  memoryBestMoves: number | null;
  runesBestRound: number;
  reflexBestStreak: number;
}

const RECORDS_STORAGE_KEY = 'card_from_fate_minigame_records_v1';

function loadRecords(): MinigameRecords {
  try {
    const raw = localStorage.getItem(RECORDS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<MinigameRecords>;
      return {
        memoryBestMoves: typeof parsed.memoryBestMoves === 'number' ? parsed.memoryBestMoves : null,
        runesBestRound: typeof parsed.runesBestRound === 'number' ? parsed.runesBestRound : 0,
        reflexBestStreak: typeof parsed.reflexBestStreak === 'number' ? parsed.reflexBestStreak : 0
      };
    }
  } catch {
    // ignore storage errors
  }
  return { memoryBestMoves: null, runesBestRound: 0, reflexBestStreak: 0 };
}

function saveRecords(next: MinigameRecords): void {
  try {
    localStorage.setItem(RECORDS_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // ignore storage errors
  }
}

// ============================================================================
// 1. MEMÓRIA DOS NAIPES (8 Pares Elementais com SuitIcon)
// ============================================================================
const MEMORY_SUITS: readonly { suit: CardSuit; label: string; border: string; glow: string }[] = [
  { suit: 'W', label: 'Água', border: 'border-sky-400', glow: 'bg-sky-950/80' },
  { suit: 'E', label: 'Terra', border: 'border-amber-600', glow: 'bg-amber-950/80' },
  { suit: 'F', label: 'Fogo', border: 'border-rose-500', glow: 'bg-rose-950/80' },
  { suit: 'A', label: 'Ar', border: 'border-teal-400', glow: 'bg-teal-950/80' },
  { suit: 'S', label: 'Sombra', border: 'border-purple-400', glow: 'bg-purple-950/80' },
  { suit: 'L', label: 'Luz', border: 'border-yellow-300', glow: 'bg-amber-950/80' },
  { suit: 'V', label: 'Vazio', border: 'border-indigo-400', glow: 'bg-indigo-950/80' },
  { suit: 'JOKER', label: 'Coringa', border: 'border-fuchsia-400', glow: 'bg-fuchsia-950/80' }
];

interface MemoryCardItem {
  uid: number;
  suit: CardSuit;
  flipped: boolean;
  matched: boolean;
}

function createShuffledMemoryDeck(): MemoryCardItem[] {
  const pairs: CardSuit[] = [];
  MEMORY_SUITS.forEach((s) => {
    pairs.push(s.suit, s.suit);
  });
  for (let i = pairs.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = pairs[i];
    pairs[i] = pairs[j];
    pairs[j] = tmp;
  }
  return pairs.map((suit, idx) => ({
    uid: idx,
    suit,
    flipped: false,
    matched: false
  }));
}

// ============================================================================
// 2. ECO DAS RUNAS (Ritual Elemental estilo Simon)
// ============================================================================
const RUNE_PADS: readonly {
  id: number;
  suit: CardSuit;
  name: string;
  idleClass: string;
  litClass: string;
  pitch: number;
}[] = [
  {
    id: 0,
    suit: 'W',
    name: 'Água',
    idleClass: 'bg-sky-950/70 border-sky-600/70 text-sky-200 hover:border-sky-400',
    litClass: 'bg-sky-500/45 border-sky-200 text-white shadow-[0_0_28px_rgba(56,189,248,0.85)] scale-[1.03]',
    pitch: 1.0
  },
  {
    id: 1,
    suit: 'E',
    name: 'Terra',
    idleClass: 'bg-amber-950/70 border-amber-700/70 text-amber-200 hover:border-amber-400',
    litClass: 'bg-amber-600/50 border-amber-200 text-white shadow-[0_0_28px_rgba(245,158,11,0.85)] scale-[1.03]',
    pitch: 1.2
  },
  {
    id: 2,
    suit: 'F',
    name: 'Fogo',
    idleClass: 'bg-rose-950/70 border-rose-600/70 text-rose-200 hover:border-rose-400',
    litClass: 'bg-rose-500/50 border-rose-200 text-white shadow-[0_0_28px_rgba(244,63,94,0.85)] scale-[1.03]',
    pitch: 1.4
  },
  {
    id: 3,
    suit: 'A',
    name: 'Ar',
    idleClass: 'bg-teal-950/70 border-teal-600/70 text-teal-200 hover:border-teal-400',
    litClass: 'bg-teal-500/50 border-teal-200 text-white shadow-[0_0_28px_rgba(45,212,191,0.85)] scale-[1.03]',
    pitch: 1.65
  }
];

export const ArcaneMinigamesModal: React.FC<ArcaneMinigamesModalProps> = ({
  isOpen,
  onClose,
  discoveredEasterEggs,
  onDiscoverEasterEgg
}) => {
  const isMobileLandscape = useMobileLandscape();
  const [activeTab, setActiveTab] = useState<MinigameTab>('memory');
  const [records, setRecords] = useState<MinigameRecords>(() => loadRecords());

  // --- Estado: Memória dos Naipes ---
  const [memoryCards, setMemoryCards] = useState<MemoryCardItem[]>(() => createShuffledMemoryDeck());
  const [selectedUids, setSelectedUids] = useState<number[]>([]);
  const [memoryMoves, setMemoryMoves] = useState(0);
  const [memoryCombo, setMemoryCombo] = useState(0);
  const [memoryLocked, setMemoryLocked] = useState(false);
  const [memoryWon, setMemoryWon] = useState(false);
  const memoryTimerRef = useRef<number | null>(null);

  // --- Estado: Eco das Runas ---
  const [runeSequence, setRuneSequence] = useState<number[]>([]);
  const [runeInputIdx, setRuneInputIdx] = useState(0);
  const [runePhase, setRunePhase] = useState<'idle' | 'showing' | 'input' | 'gameover'>('idle');
  const [litPad, setLitPad] = useState<number | null>(null);
  const [runeRound, setRuneRound] = useState(0);
  const runeTimersRef = useRef<number[]>([]);

  // --- Estado: Reflexo do Destino ---
  const [reflexActive, setReflexActive] = useState(false);
  const [reflexStreak, setReflexStreak] = useState(0);
  const [reflexPos, setReflexPos] = useState(50);
  const [reflexTargetCenter, setReflexTargetCenter] = useState(50);
  const [reflexTargetWidth, setReflexTargetWidth] = useState(24);
  const [reflexFeedback, setReflexFeedback] = useState<{ text: string; tone: 'good' | 'bad' } | null>(null);
  const reflexRafRef = useRef<number | null>(null);
  const reflexStateRef = useRef({ pos: 15, dir: 1, lastTime: 0, speed: 68 });

  const updateRecords = useCallback((updater: (prev: MinigameRecords) => MinigameRecords) => {
    setRecords((prev) => {
      const next = updater(prev);
      saveRecords(next);
      return next;
    });
  }, []);

  // Limpa timers e RAF ao fechar ou trocar aba
  const clearRuneTimers = useCallback(() => {
    runeTimersRef.current.forEach((id) => window.clearTimeout(id));
    runeTimersRef.current = [];
  }, []);

  useEffect(() => {
    if (!isOpen) {
      if (memoryTimerRef.current) window.clearTimeout(memoryTimerRef.current);
      clearRuneTimers();
      if (reflexRafRef.current) cancelAnimationFrame(reflexRafRef.current);
      reflexRafRef.current = null;
      setReflexActive(false);
      setLitPad(null);
      if (runePhase === 'showing') setRunePhase('idle');
    }
  }, [isOpen, clearRuneTimers, runePhase]);

  useEffect(() => {
    return () => {
      if (memoryTimerRef.current) window.clearTimeout(memoryTimerRef.current);
      clearRuneTimers();
      if (reflexRafRef.current) cancelAnimationFrame(reflexRafRef.current);
    };
  }, [clearRuneTimers]);

  // Fechar no Escape
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        sounds.playClick();
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  // ============================================================================
  // LÓGICA 1: MEMÓRIA DOS NAIPES
  // ============================================================================
  const resetMemoryGame = () => {
    if (memoryTimerRef.current) window.clearTimeout(memoryTimerRef.current);
    sounds.playCardSelect();
    setMemoryCards(createShuffledMemoryDeck());
    setSelectedUids([]);
    setMemoryMoves(0);
    setMemoryCombo(0);
    setMemoryLocked(false);
    setMemoryWon(false);
  };

  const handleFlipMemoryCard = (uid: number) => {
    if (memoryLocked || memoryWon) return;
    const card = memoryCards.find((c) => c.uid === uid);
    if (!card || card.flipped || card.matched) return;

    sounds.playCardSelect();
    const nextCards = memoryCards.map((c) => (c.uid === uid ? { ...c, flipped: true } : c));
    const nextSelected = [...selectedUids, uid];
    setMemoryCards(nextCards);
    setSelectedUids(nextSelected);

    if (nextSelected.length === 2) {
      const nextMoves = memoryMoves + 1;
      setMemoryMoves(nextMoves);
      setMemoryLocked(true);

      const first = nextCards.find((c) => c.uid === nextSelected[0]);
      const second = nextCards.find((c) => c.uid === nextSelected[1]);

      if (first && second && first.suit === second.suit) {
        const nextCombo = memoryCombo + 1;
        setMemoryCombo(nextCombo);
        sounds.playBurstAdd(1 + Math.min(0.6, nextCombo * 0.12));

        const matchedDeck = nextCards.map((c) =>
          c.uid === first.uid || c.uid === second.uid ? { ...c, matched: true } : c
        );
        setMemoryCards(matchedDeck);
        setSelectedUids([]);
        setMemoryLocked(false);

        if (matchedDeck.every((c) => c.matched)) {
          setMemoryWon(true);
          sounds.playEquip();
          updateRecords((prev) => ({
            ...prev,
            memoryBestMoves:
              prev.memoryBestMoves === null ? nextMoves : Math.min(prev.memoryBestMoves, nextMoves)
          }));
          if (nextMoves <= 14) {
            onDiscoverEasterEgg('egg-minigame-memory');
          }
        }
      } else {
        setMemoryCombo(0);
        memoryTimerRef.current = window.setTimeout(() => {
          setMemoryCards((prev) =>
            prev.map((c) =>
              c.uid === nextSelected[0] || c.uid === nextSelected[1] ? { ...c, flipped: false } : c
            )
          );
          setSelectedUids([]);
          setMemoryLocked(false);
          memoryTimerRef.current = null;
        }, 620);
      }
    }
  };

  // ============================================================================
  // LÓGICA 2: ECO DAS RUNAS
  // ============================================================================
  const playRuneSequence = useCallback(
    (seq: number[]) => {
      clearRuneTimers();
      setRunePhase('showing');
      setRuneInputIdx(0);
      setLitPad(null);

      const stepMs = Math.max(360, 620 - seq.length * 24);
      seq.forEach((padId, idx) => {
        const startAt = 320 + idx * stepMs;
        const t1 = window.setTimeout(() => {
          setLitPad(padId);
          sounds.playDamageAdd(RUNE_PADS[padId]?.pitch || 1);
        }, startAt);
        const t2 = window.setTimeout(() => {
          setLitPad(null);
        }, startAt + Math.round(stepMs * 0.62));
        runeTimersRef.current.push(t1, t2);
      });

      const doneAt = 320 + seq.length * stepMs + 80;
      const tDone = window.setTimeout(() => {
        setLitPad(null);
        setRunePhase('input');
      }, doneAt);
      runeTimersRef.current.push(tDone);
    },
    [clearRuneTimers]
  );

  const startRuneGame = () => {
    const first = Math.floor(Math.random() * 4);
    const nextSeq = [first];
    setRuneSequence(nextSeq);
    setRuneRound(1);
    playRuneSequence(nextSeq);
  };

  const handlePressRunePad = (padId: number) => {
    if (runePhase !== 'input') return;
    setLitPad(padId);
    sounds.playDamageAdd(RUNE_PADS[padId]?.pitch || 1);
    const tOff = window.setTimeout(() => setLitPad(null), 190);
    runeTimersRef.current.push(tOff);

    const expected = runeSequence[runeInputIdx];
    if (padId !== expected) {
      sounds.playUnequip();
      setRunePhase('gameover');
      return;
    }

    const nextIdx = runeInputIdx + 1;
    if (nextIdx >= runeSequence.length) {
      const completedRound = runeSequence.length;
      updateRecords((prev) => ({
        ...prev,
        runesBestRound: Math.max(prev.runesBestRound, completedRound)
      }));
      if (completedRound >= 6) {
        onDiscoverEasterEgg('egg-minigame-runes');
      }
      const nextStep = Math.floor(Math.random() * 4);
      const nextSeq = [...runeSequence, nextStep];
      setRuneSequence(nextSeq);
      setRuneRound(nextSeq.length);
      setRunePhase('showing');
      const tNext = window.setTimeout(() => playRuneSequence(nextSeq), 520);
      runeTimersRef.current.push(tNext);
    } else {
      setRuneInputIdx(nextIdx);
    }
  };

  // ============================================================================
  // LÓGICA 3: REFLEXO DO DESTINO
  // ============================================================================
  const stopReflexLoop = useCallback(() => {
    if (reflexRafRef.current !== null) {
      cancelAnimationFrame(reflexRafRef.current);
      reflexRafRef.current = null;
    }
  }, []);

  const startReflexGame = () => {
    sounds.playCardSelect();
    setReflexStreak(0);
    setReflexTargetCenter(50);
    setReflexTargetWidth(24);
    setReflexFeedback(null);
    reflexStateRef.current = { pos: 12, dir: 1, lastTime: performance.now(), speed: 68 };
    setReflexPos(12);
    setReflexActive(true);
  };

  useEffect(() => {
    if (!isOpen || activeTab !== 'reflex' || !reflexActive) {
      stopReflexLoop();
      return;
    }

    const tick = (now: number) => {
      const st = reflexStateRef.current;
      const dt = Math.min(0.05, Math.max(0.001, (now - st.lastTime) / 1000));
      st.lastTime = now;
      st.pos += st.dir * st.speed * dt;
      if (st.pos >= 98) {
        st.pos = 98;
        st.dir = -1;
      } else if (st.pos <= 2) {
        st.pos = 2;
        st.dir = 1;
      }
      setReflexPos(st.pos);
      reflexRafRef.current = requestAnimationFrame(tick);
    };

    reflexStateRef.current.lastTime = performance.now();
    reflexRafRef.current = requestAnimationFrame(tick);
    return () => stopReflexLoop();
  }, [isOpen, activeTab, reflexActive, stopReflexLoop]);

  const handleReflexStrike = useCallback(() => {
    if (!reflexActive) return;
    const pos = reflexStateRef.current.pos;
    const halfW = reflexTargetWidth / 2;
    const hit = pos >= reflexTargetCenter - halfW && pos <= reflexTargetCenter + halfW;

    if (hit) {
      const nextStreak = reflexStreak + 1;
      setReflexStreak(nextStreak);
      sounds.playBurstAdd(1 + Math.min(0.8, nextStreak * 0.1));
      setReflexFeedback({ text: `CRÍTICO x${nextStreak}!`, tone: 'good' });
      updateRecords((prev) => ({
        ...prev,
        reflexBestStreak: Math.max(prev.reflexBestStreak, nextStreak)
      }));
      if (nextStreak >= 7) {
        onDiscoverEasterEgg('egg-minigame-reflex');
      }
      const nextWidth = Math.max(11, 24 - nextStreak * 1.6);
      const margin = nextWidth / 2 + 12;
      const nextCenter = margin + Math.random() * (100 - margin * 2);
      setReflexTargetWidth(nextWidth);
      setReflexTargetCenter(nextCenter);
      reflexStateRef.current.speed = Math.min(185, 68 + nextStreak * 15);
      reflexStateRef.current.dir = reflexStateRef.current.dir * -1;
    } else {
      sounds.playUnequip();
      setReflexFeedback({ text: `ERROU! SEQUÊNCIA FINAL: ${reflexStreak}`, tone: 'bad' });
      setReflexActive(false);
      stopReflexLoop();
    }
  }, [reflexActive, reflexTargetCenter, reflexTargetWidth, reflexStreak, updateRecords, onDiscoverEasterEgg, stopReflexLoop]);

  useEffect(() => {
    if (!isOpen || activeTab !== 'reflex' || !reflexActive) return;
    const onSpace = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        e.preventDefault();
        handleReflexStrike();
      }
    };
    window.addEventListener('keydown', onSpace);
    return () => window.removeEventListener('keydown', onSpace);
  }, [isOpen, activeTab, reflexActive, handleReflexStrike]);

  if (!isOpen) return null;

  const memorySecretUnlocked = discoveredEasterEggs.includes('egg-minigame-memory');
  const runesSecretUnlocked = discoveredEasterEggs.includes('egg-minigame-runes');
  const reflexSecretUnlocked = discoveredEasterEggs.includes('egg-minigame-reflex');

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="arcane-minigames-title"
      className="fixed inset-0 z-[120] flex items-center justify-center bg-slate-950/90 backdrop-blur-md p-2 sm:p-4 animate-fade-in select-none"
      onClick={() => {
        sounds.playClick();
        onClose();
      }}
    >
      <div
        className={`game-bevel w-full max-w-3xl max-h-[calc(var(--app-height,100svh)*0.94)] overflow-y-auto overflow-x-hidden scrollbar-thin bg-slate-950 border-2 border-amber-400/85 shadow-[0_0_50px_rgba(245,158,11,0.22)] flex flex-col ${
          isMobileLandscape ? 'p-3 gap-2.5' : 'p-4 sm:p-5 gap-4'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Cabeçalho */}
        <div className="flex items-center justify-between gap-2 border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-10 h-10 bg-amber-950/90 border-2 border-amber-400 flex items-center justify-center text-amber-300 shrink-0">
              <Gamepad2 className="w-5 h-5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <h2 id="arcane-minigames-title" className="ui-title text-amber-300 truncate">
                SALÃO DE MINIGAMES ARCANOS
              </h2>
              <p className="ui-body text-slate-300 leading-snug">
                Desafios rápidos para passar o tempo e desbloquear segredos e títulos ocultos.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              sounds.playClick();
              onClose();
            }}
            aria-label="Fechar Salão de Minigames"
            className="w-9 h-9 bg-slate-900 hover:bg-rose-950 border-2 border-slate-700 hover:border-rose-400 text-slate-300 hover:text-white flex items-center justify-center cursor-pointer shrink-0 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Abas dos 3 Minigames */}
        <div className="grid grid-cols-3 gap-2">
          <button
            type="button"
            onClick={() => {
              sounds.playCardSelect();
              setReflexActive(false);
              setActiveTab('memory');
            }}
            className={`px-3 py-2 border-2 ui-label flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
              activeTab === 'memory'
                ? 'bg-sky-500 border-sky-200 text-slate-950 font-black'
                : 'bg-slate-900 border-slate-700 text-slate-200 hover:border-sky-400'
            }`}
          >
            <Brain className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span className="truncate">Memória</span>
            {memorySecretUnlocked && <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />}
          </button>

          <button
            type="button"
            onClick={() => {
              sounds.playCardSelect();
              setReflexActive(false);
              setActiveTab('runes');
            }}
            className={`px-3 py-2 border-2 ui-label flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
              activeTab === 'runes'
                ? 'bg-purple-500 border-purple-200 text-slate-950 font-black'
                : 'bg-slate-900 border-slate-700 text-slate-200 hover:border-purple-400'
            }`}
          >
            <Flame className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span className="truncate">Eco das Runas</span>
            {runesSecretUnlocked && <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />}
          </button>

          <button
            type="button"
            onClick={() => {
              sounds.playCardSelect();
              clearRuneTimers();
              setRunePhase('idle');
              setActiveTab('reflex');
            }}
            className={`px-3 py-2 border-2 ui-label flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
              activeTab === 'reflex'
                ? 'bg-amber-400 border-amber-200 text-slate-950 font-black'
                : 'bg-slate-900 border-slate-700 text-slate-200 hover:border-amber-400'
            }`}
          >
            <Zap className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span className="truncate">Reflexo</span>
            {reflexSecretUnlocked && <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />}
          </button>
        </div>

        {/* MINIGAME 1: MEMÓRIA DOS NAIPES */}
        {activeTab === 'memory' && (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 p-2.5 bg-slate-900/80 border border-slate-800">
              <div className="flex items-center gap-4 flex-wrap">
                <span className="ui-label text-slate-300">
                  JOGADAS: <strong className="ui-num text-sky-300">{memoryMoves}</strong>
                </span>
                <span className="ui-label text-slate-300">
                  COMBO: <strong className="ui-num text-amber-300">x{memoryCombo}</strong>
                </span>
                <span className="ui-label text-slate-300">
                  RECORDE:{' '}
                  <strong className="ui-num text-emerald-300">
                    {records.memoryBestMoves !== null ? `${records.memoryBestMoves} jogadas` : '—'}
                  </strong>
                </span>
              </div>
              <button
                type="button"
                onClick={resetMemoryGame}
                className="px-3 py-1 bg-slate-950 hover:bg-slate-800 border border-slate-600 hover:border-sky-400 text-slate-200 ui-label flex items-center gap-1.5 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>EMBARALHAR</span>
              </button>
            </div>

            <div className="grid grid-cols-4 gap-2 sm:gap-2.5 max-w-md mx-auto">
              {memoryCards.map((card) => {
                const suitMeta = MEMORY_SUITS.find((s) => s.suit === card.suit) || MEMORY_SUITS[0];
                const revealed = card.flipped || card.matched;
                return (
                  <button
                    key={card.uid}
                    type="button"
                    onClick={() => handleFlipMemoryCard(card.uid)}
                    disabled={revealed || memoryLocked}
                    aria-label={revealed ? suitMeta.label : 'Carta virada para baixo'}
                    className={`aspect-square border-2 flex flex-col items-center justify-center gap-1 transition-all duration-150 ${
                      card.matched
                        ? `${suitMeta.glow} ${suitMeta.border} opacity-85 shadow-[0_0_12px_rgba(255,255,255,0.12)]`
                        : revealed
                          ? `${suitMeta.glow} ${suitMeta.border} scale-[1.03] shadow-lg`
                          : 'bg-slate-900 hover:bg-slate-800 border-slate-700 hover:border-amber-400 cursor-pointer'
                    }`}
                  >
                    {revealed ? (
                      <>
                        <SuitIcon suit={card.suit} size={28} />
                        <span className="ui-label text-slate-100">{suitMeta.label}</span>
                      </>
                    ) : (
                      <Sparkles className="w-5 h-5 text-slate-500" aria-hidden="true" />
                    )}
                  </button>
                );
              })}
            </div>

            {memoryWon && (
              <div className="p-3 bg-emerald-950/60 border-2 border-emerald-400 text-center space-y-1">
                <div className="ui-subtitle text-emerald-300 flex items-center justify-center gap-1.5">
                  <Trophy className="w-4 h-4" aria-hidden="true" />
                  <span>PARES CONCLUÍDOS EM {memoryMoves} JOGADAS!</span>
                </div>
                <p className="ui-body text-slate-200">
                  {memoryMoves <= 14
                    ? 'Maestria atingida! Título secreto "Memória de Grão-Mestre" desbloqueado.'
                    : 'Dica de segredo: conclua em até 14 jogadas para despertar um título oculto!'}
                </p>
              </div>
            )}

            <p className="ui-body text-slate-400 text-center">
              Segredo oculto:{' '}
              {memorySecretUnlocked ? (
                <span className="text-emerald-300 font-bold">Descoberto — Memória de Grão-Mestre</span>
              ) : (
                'Complete todos os 8 pares em até 14 jogadas.'
              )}
            </p>
          </div>
        )}

        {/* MINIGAME 2: ECO DAS RUNAS */}
        {activeTab === 'runes' && (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 p-2.5 bg-slate-900/80 border border-slate-800">
              <div className="flex items-center gap-4 flex-wrap">
                <span className="ui-label text-slate-300">
                  RODADA: <strong className="ui-num text-purple-300">{runeRound}</strong>
                </span>
                <span className="ui-label text-slate-300">
                  RECORDE: <strong className="ui-num text-emerald-300">{records.runesBestRound}</strong>
                </span>
              </div>
              <span className="ui-label text-amber-300">
                {runePhase === 'showing'
                  ? 'OBSERVE A SEQUÊNCIA...'
                  : runePhase === 'input'
                    ? `SUA VEZ (${runeInputIdx}/${runeSequence.length})`
                    : runePhase === 'gameover'
                      ? 'RITUAL INTERROMPIDO!'
                      : 'PRONTO PARA INICIAR'}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3 max-w-sm mx-auto">
              {RUNE_PADS.map((pad) => {
                const isLit = litPad === pad.id;
                return (
                  <button
                    key={pad.id}
                    type="button"
                    disabled={runePhase !== 'input'}
                    onClick={() => handlePressRunePad(pad.id)}
                    className={`h-28 sm:h-32 border-2 flex flex-col items-center justify-center gap-2 transition-all duration-150 ${
                      isLit ? pad.litClass : pad.idleClass
                    } ${runePhase === 'input' ? 'cursor-pointer' : 'cursor-default'}`}
                  >
                    <SuitIcon suit={pad.suit} size={34} />
                    <span className="ui-subtitle">{pad.name}</span>
                  </button>
                );
              })}
            </div>

            <div className="flex justify-center">
              <button
                type="button"
                onClick={startRuneGame}
                className="arcade-btn px-5 py-2 bg-purple-500 hover:bg-purple-400 text-slate-950 border-2 border-purple-200 ui-subtitle font-black cursor-pointer"
              >
                {runePhase === 'idle' ? 'INICIAR RITUAL' : 'REINICIAR RITUAL'}
              </button>
            </div>

            <p className="ui-body text-slate-400 text-center">
              Segredo oculto:{' '}
              {runesSecretUnlocked ? (
                <span className="text-emerald-300 font-bold">Descoberto — Maestrino das Runas</span>
              ) : (
                'Memorize e complete a Rodada 6 da sequência rúnica.'
              )}
            </p>
          </div>
        )}

        {/* MINIGAME 3: REFLEXO DO DESTINO */}
        {activeTab === 'reflex' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 p-2.5 bg-slate-900/80 border border-slate-800">
              <span className="ui-label text-slate-300">
                SEQUÊNCIA CRÍTICA: <strong className="ui-num text-amber-300">{reflexStreak}</strong>
              </span>
              <span className="ui-label text-slate-300">
                RECORDE: <strong className="ui-num text-emerald-300">{records.reflexBestStreak}</strong>
              </span>
            </div>

            {/* Barra de sincronia crítica */}
            <div className="p-4 bg-slate-900/90 border-2 border-slate-700 space-y-3">
              <div className="relative w-full h-12 bg-slate-950 border-2 border-slate-700 overflow-hidden">
                {/* Zona Dourada de Crítico */}
                <div
                  className="absolute top-0 bottom-0 bg-gradient-to-r from-amber-500/35 via-amber-300/80 to-amber-500/35 border-x-2 border-amber-200 transition-[left,width] duration-150"
                  style={{
                    left: `${Math.max(0, reflexTargetCenter - reflexTargetWidth / 2)}%`,
                    width: `${reflexTargetWidth}%`
                  }}
                />
                {/* Cursor de Energia */}
                <div
                  className="absolute top-0 bottom-0 w-2 -ml-1 bg-white shadow-[0_0_16px_rgba(255,255,255,0.95)]"
                  style={{ left: `${reflexPos}%` }}
                />
              </div>

              <div className="flex flex-col sm:flex-row items-center justify-center gap-2.5">
                {reflexActive ? (
                  <button
                    type="button"
                    onClick={handleReflexStrike}
                    className="arcade-btn w-full sm:w-auto px-8 py-3 bg-amber-400 hover:bg-amber-300 text-slate-950 border-2 border-amber-100 ui-title font-black cursor-pointer"
                  >
                    ACERTAR! (ESPAÇO)
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={startReflexGame}
                    className="arcade-btn w-full sm:w-auto px-8 py-3 bg-emerald-500 hover:bg-emerald-400 text-slate-950 border-2 border-emerald-200 ui-title font-black cursor-pointer"
                  >
                    {reflexFeedback ? 'TENTAR NOVAMENTE' : 'COMEÇAR DESAFIO'}
                  </button>
                )}
              </div>

              {reflexFeedback && (
                <p
                  className={`ui-subtitle text-center ${
                    reflexFeedback.tone === 'good' ? 'text-amber-300' : 'text-rose-400'
                  }`}
                >
                  {reflexFeedback.text}
                </p>
              )}
            </div>

            <p className="ui-body text-slate-400 text-center">
              Segredo oculto:{' '}
              {reflexSecretUnlocked ? (
                <span className="text-emerald-300 font-bold">Descoberto — Lâmina do Instante</span>
              ) : (
                'Acerte 7 críticos seguidos na zona dourada (clique ou barra de espaço).'
              )}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
