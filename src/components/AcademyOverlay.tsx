import React, { useState } from 'react';
import { ACADEMY_STAGES, AcademyDialogueLine, AcademyStageId, isAcademyStageUnlocked } from '../data/academyTutorial';
import { ACADEMY_PUZZLES, AcademyPuzzleDef, PUZZLE_MASTER_TITLE } from '../data/academyPuzzles';
import { ANCIENT_MAGE_AVATARS } from '../data/avatars';
import { AnimePortrait } from './AnimePortrait';
import { sounds } from '../audio/soundSystem';
import { ArrowRight, CheckCircle2, GraduationCap, Lightbulb, Lock, LogOut, Play, Puzzle, RotateCcw, Trophy, X } from 'lucide-react';
import { useLocale } from '../i18n/LocaleContext';
import { localizePuzzle, localizeTitle } from '../i18n/localize';
import { translateDifficulty } from '../i18n/translations';
import type { DungeonDifficulty } from '../types';

const PUZZLE_DIFF_TO_DUNGEON: Record<AcademyPuzzleDef['difficulty'], DungeonDifficulty> = {
  'Básico': 'iniciante',
  'Intermediário': 'medio',
  'Avançado': 'dificil',
  'Mestre': 'expert'
};

interface AcademyPickerModalProps {
  isOpen: boolean;
  completedStages: number[];
  completedPuzzleIds?: string[];
  onStartStage: (stageId: AcademyStageId) => void;
  onStartPuzzle?: (puzzle: AcademyPuzzleDef) => void;
  onClose: () => void;
}

export const AcademyPickerModal: React.FC<AcademyPickerModalProps> = ({
  isOpen,
  completedStages,
  completedPuzzleIds = [],
  onStartStage,
  onStartPuzzle,
  onClose
}) => {
  const { language } = useLocale();
  const [tab, setTab] = useState<'lessons' | 'puzzles'>('lessons');
  if (!isOpen) return null;
  const aliceBase = ANCIENT_MAGE_AVATARS['alice-voltia'];
  const allDone = ACADEMY_STAGES.every((s) => completedStages.includes(s.id));
  const allPuzzlesDone = ACADEMY_PUZZLES.every((p) => completedPuzzleIds.includes(p.id));
  const nextStage = ACADEMY_STAGES.find((s) => !completedStages.includes(s.id)) || ACADEMY_STAGES[0];

  const diffBadgeClass = (diff: AcademyPuzzleDef['difficulty']) => {
    if (diff === 'Básico') return 'bg-emerald-950 border-emerald-500/70 text-emerald-300';
    if (diff === 'Intermediário') return 'bg-sky-950 border-sky-500/70 text-sky-300';
    if (diff === 'Avançado') return 'bg-amber-950 border-amber-500/70 text-amber-300';
    return 'bg-purple-950 border-purple-500/70 text-purple-300';
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="academy-picker-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/90 backdrop-blur-md p-2 sm:p-4 animate-fade-in overflow-hidden select-none"
    >
      <div className="game-bevel w-full max-w-4xl max-h-[calc(var(--app-height,100svh)*0.92)] overflow-y-auto overflow-x-hidden scrollbar-thin border-2 border-emerald-400/80 p-3 sm:p-5 flex flex-col gap-3">
        <div className="flex items-center justify-between gap-2 border-b border-slate-800 pb-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-12 h-12 shrink-0 bg-slate-900 border-2 border-emerald-400/70 overflow-hidden flex items-center justify-center">
              <AnimePortrait
                config={{ ...aliceBase, expression: allDone ? 'cordial' : 'wink_smirk' }}
                size="md"
                showEnergyAura={false}
              />
            </div>
            <div className="min-w-0">
              <h1 id="academy-picker-title" className="ui-title text-emerald-300 leading-tight">
                ACADEMIA DE BATALHA DO LESTE
              </h1>
              <p className="ui-body text-slate-300 truncate">
                Professora Alice Voltia ({completedStages.length}/4 fases concluídas)
              </p>
            </div>
          </div>

          <button
            type="button"
            aria-label="Fechar Academia de Batalha do Leste"
            onClick={() => {
              sounds.playClick();
              onClose();
            }}
            className="w-9 h-9 bg-slate-900 hover:bg-rose-950 border-2 border-slate-700 hover:border-rose-500 text-slate-300 hover:text-white flex items-center justify-center cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Abas: Lições Guiadas vs Desafios Táticos de 1 Turno */}
        {onStartPuzzle && (
          <div className="flex items-center gap-2 border-b border-slate-800 pb-2">
            <button
              type="button"
              onClick={() => {
                sounds.playClick();
                setTab('lessons');
              }}
              className={`px-3 py-1.5 border-2 ui-label flex items-center gap-1.5 cursor-pointer transition-colors ${
                tab === 'lessons'
                  ? 'bg-emerald-950/80 border-emerald-400 text-emerald-200'
                  : 'bg-slate-900 border-slate-700 text-slate-400 hover:text-slate-200'
              }`}
            >
              <GraduationCap className="w-4 h-4" />
              <span>LIÇÕES ({completedStages.length}/4)</span>
            </button>
            <button
              type="button"
              onClick={() => {
                sounds.playClick();
                setTab('puzzles');
              }}
              className={`px-3 py-1.5 border-2 ui-label flex items-center gap-1.5 cursor-pointer transition-colors ${
                tab === 'puzzles'
                  ? 'bg-amber-950/80 border-amber-400 text-amber-200'
                  : 'bg-slate-900 border-slate-700 text-slate-400 hover:text-slate-200'
              }`}
            >
              <Puzzle className="w-4 h-4" />
              <span>DESAFIOS TÁTICOS ({completedPuzzleIds.length}/{ACADEMY_PUZZLES.length})</span>
            </button>
          </div>
        )}

        {tab === 'puzzles' && onStartPuzzle ? (
          <>
            <div className="p-2.5 bg-amber-950/30 border border-amber-500/50 flex flex-wrap items-center justify-between gap-2">
              <span className="ui-body text-amber-100 flex items-center gap-2 min-w-0 flex-1">
                <Trophy className="w-4 h-4 text-amber-300 shrink-0" />
                <span>
                  Quebra-cabeças de 1 turno: vença o chefe usando ordem das fadas, copiadoras, descartes cirúrgicos e contratos! Resolva todos os 8 para o título <strong className="text-amber-300">{localizeTitle(language, PUZZLE_MASTER_TITLE).label}</strong>.
                </span>
              </span>
              {allPuzzlesDone && (
                <span className="ui-label px-2 py-0.5 bg-amber-400 text-slate-950 font-black shrink-0">
                  MESTRE TÁTICO ✓
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {ACADEMY_PUZZLES.map((pz) => {
                const done = completedPuzzleIds.includes(pz.id);
                const locPz = localizePuzzle(language, pz);
                return (
                  <div
                    key={pz.id}
                    className={`p-3 border-2 flex flex-col justify-between gap-2.5 ${
                      done
                        ? 'bg-emerald-950/25 border-emerald-500/70'
                        : 'bg-slate-950/85 border-slate-700 hover:border-amber-400/70'
                    }`}
                  >
                    <div className="space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="ui-subtitle text-amber-200 truncate">
                          #{pz.number} — {locPz.title}
                        </span>
                        <div className="flex items-center gap-1 shrink-0">
                          <span className={`ui-label px-1.5 py-0.5 border ${diffBadgeClass(pz.difficulty)}`}>
                            {translateDifficulty(language, PUZZLE_DIFF_TO_DUNGEON[pz.difficulty])}
                          </span>
                          {done && <CheckCircle2 className="w-4 h-4 text-emerald-400" aria-label="Resolvido" />}
                        </div>
                      </div>
                      <p className="ui-body text-slate-300 leading-snug">{locPz.objective}</p>
                      <div className="flex items-center gap-3 ui-label text-slate-400 pt-0.5">
                        <span>HP Alvo: <strong className="text-rose-300">{pz.enemyHp.toLocaleString('pt-BR')}</strong></span>
                        <span>,</span>
                        <span>{pz.spellsLeft} Mão / {pz.discardsLeft} Desc.</span>
                        <span>,</span>
                        <span className="text-amber-300">+{pz.rewardXp} XP</span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        sounds.playClick();
                        onStartPuzzle(pz);
                      }}
                      className={`w-full py-2 px-3 ui-label font-black uppercase border-2 flex items-center justify-center gap-1.5 cursor-pointer ${
                        done
                          ? 'arcade-btn bg-slate-900 hover:bg-emerald-900 border-emerald-500/70 text-emerald-200'
                          : 'arcade-btn bg-amber-500 hover:bg-amber-400 border-amber-200 text-slate-950'
                      }`}
                    >
                      <Play className="w-3.5 h-3.5 fill-current" />
                      <span>{done ? 'REJOGAR DESAFIO' : 'INICIAR DESAFIO'}</span>
                    </button>
                  </div>
                );
              })}
            </div>
          </>
        ) : (
        <>
        <div className="p-2.5 bg-emerald-950/35 border border-emerald-500/50 flex flex-wrap items-center justify-between gap-2">
          <span className="ui-body text-emerald-100 flex items-center gap-2 min-w-0 flex-1">
            <GraduationCap className="w-4 h-4 text-emerald-300 shrink-0" />
            <span>
              Tutorial do jogo: Complete as lições da academia de batalha para aprender a usar suas magias e feitiços.
            </span>
          </span>
          {allDone ? (
            <span className="ui-label px-2 py-0.5 bg-emerald-500 text-slate-950 font-black shrink-0">
              CONCLUÍDA ✓
            </span>
          ) : (
            <button
              type="button"
              onClick={() => {
                sounds.playClick();
                onStartStage(nextStage.id);
              }}
              className="arcade-btn px-3 py-1.5 bg-emerald-500 hover:bg-emerald-400 border-2 border-emerald-200 text-slate-950 ui-label font-black flex items-center gap-1.5 cursor-pointer shrink-0"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>{completedStages.length === 0 ? 'INICIAR FASE 1' : `CONTINUAR — FASE ${nextStage.id}`}</span>
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {ACADEMY_STAGES.map((stage) => {
            const done = completedStages.includes(stage.id);
            const unlocked = isAcademyStageUnlocked(stage.id, completedStages);
            return (
              <div
                key={stage.id}
                className={`p-3 border-2 flex flex-col justify-between gap-2.5 ${
                  done
                    ? 'bg-emerald-950/25 border-emerald-500/70'
                    : unlocked
                      ? 'bg-slate-950/85 border-slate-700 hover:border-emerald-400/60'
                      : 'bg-slate-950/60 border-slate-800 opacity-65'
                }`}
              >
                <div className="space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className={`ui-subtitle ${unlocked ? 'text-amber-200' : 'text-slate-400'}`}>{stage.title}</span>
                    {done ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" aria-label="Concluída" />
                    ) : !unlocked ? (
                      <Lock className="w-4 h-4 text-slate-500 shrink-0" aria-label="Bloqueada" />
                    ) : null}
                  </div>
                  <p className="ui-body text-slate-300 leading-snug">{stage.summary}</p>
                </div>

                <button
                  type="button"
                  disabled={!unlocked}
                  onClick={() => {
                    if (!unlocked) return;
                    sounds.playClick();
                    onStartStage(stage.id);
                  }}
                  className={`w-full py-2 px-3 ui-label font-black uppercase border-2 flex items-center justify-center gap-1.5 ${
                    !unlocked
                      ? 'bg-slate-900 border-slate-800 text-slate-500 cursor-not-allowed'
                      : done
                        ? 'arcade-btn bg-slate-900 hover:bg-emerald-900 border-emerald-500/70 text-emerald-200 cursor-pointer'
                        : 'arcade-btn bg-emerald-500 hover:bg-emerald-400 border-emerald-200 text-slate-950 cursor-pointer'
                  }`}
                >
                  {!unlocked ? (
                    <>
                      <Lock className="w-3.5 h-3.5" />
                      <span>CONCLUA A FASE {stage.id - 1} PRIMEIRO</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-3.5 h-3.5 fill-current" />
                      <span>{done ? 'REJOGAR FASE' : 'INICIAR FASE'}</span>
                    </>
                  )}
                </button>
              </div>
            );
          })}
        </div>
        </>
        )}
      </div>
    </div>
  );
};

interface AcademyDialogueCardProps {
  line: AcademyDialogueLine;
  stepIndex: number;
  totalLines: number;
  stageTitle: string;
  onAdvance: () => void;
  onExit: () => void;
}

export const AcademyDialogueCard: React.FC<AcademyDialogueCardProps> = ({
  line,
  stepIndex,
  totalLines,
  stageTitle,
  onAdvance,
  onExit
}) => {
  const aliceBase = ANCIENT_MAGE_AVATARS['alice-voltia'];
  const isLast = stepIndex >= totalLines - 1;

  return (
    <div
      role="dialog"
      aria-modal="true"
      onClick={onAdvance}
      className="fixed inset-0 z-[70] flex items-end justify-center bg-slate-950/60 backdrop-blur-[1px] p-2 sm:p-5 cursor-pointer select-none animate-fade-in"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="game-bevel w-full max-w-3xl border-2 border-emerald-400/90 bg-slate-950/96 p-3 sm:p-4 flex flex-col sm:flex-row items-stretch sm:items-end gap-3 shadow-[0_0_45px_rgba(0,0,0,0.92)]"
      >
        <div className="w-20 h-20 sm:w-24 sm:h-24 bg-slate-900 border-2 border-emerald-400/80 shrink-0 overflow-hidden flex items-center justify-center self-start sm:self-end">
          <AnimePortrait
            config={{ ...aliceBase, expression: line.expression }}
            size="lg"
            showEnergyAura={false}
            combatAnim="talking"
          />
        </div>

        <div className="flex-1 min-w-0 space-y-2">
          <div className="flex items-center justify-between gap-2 border-b border-slate-800 pb-1">
            <div className="min-w-0">
              <span className="ui-subtitle text-emerald-300 block truncate">
                Professora Alice Voltia
              </span>
              <span className="ui-label text-slate-400 block truncate">{stageTitle}</span>
            </div>
            <span className="ui-num text-slate-400 shrink-0">
              {stepIndex + 1}/{totalLines}
            </span>
          </div>

          <p className="ui-body text-slate-100 leading-relaxed min-h-[2.75rem]">
            “{line.text}”
          </p>

          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => {
                sounds.playClick();
                onExit();
              }}
              className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 ui-label cursor-pointer"
            >
              SAIR
            </button>
            <button
              type="button"
              onClick={() => {
                sounds.playCardSelect();
                onAdvance();
              }}
              className="arcade-btn px-4 py-1.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 border-2 border-emerald-200 ui-label font-black flex items-center gap-1.5 cursor-pointer"
            >
              <span>{isLast ? 'VAMOS LÁ!' : 'CONTINUAR'}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

interface AcademyActionRibbonProps {
  goalLabel: string;
  instruction: string;
  expression?: AcademyDialogueLine['expression'];
  onHint: () => void;
  onExit: () => void;
}

export const AcademyActionRibbon: React.FC<AcademyActionRibbonProps> = ({
  goalLabel,
  instruction,
  expression = 'focused',
  onHint,
  onExit
}) => {
  const aliceBase = ANCIENT_MAGE_AVATARS['alice-voltia'];

  return (
    <div className="fixed top-2 left-1/2 -translate-x-1/2 z-[45] max-w-xl w-[calc(100vw-1rem)] pointer-events-none">
      <div className="pointer-events-auto game-bevel bg-slate-950/94 border-2 border-emerald-400/80 px-2.5 py-1.5 flex items-center gap-2 shadow-xl">
        <div className="w-9 h-9 shrink-0 bg-slate-900 border border-emerald-400/70 overflow-hidden flex items-center justify-center">
          <AnimePortrait
            config={{ ...aliceBase, expression }}
            size="sm"
            showEnergyAura={false}
          />
        </div>
        <div className="min-w-0 flex-1">
          <span className="ui-label text-emerald-300 block truncate uppercase">{goalLabel}</span>
          <span className="ui-body text-slate-200 block truncate">{instruction}</span>
        </div>
        <button
          type="button"
          onClick={() => {
            sounds.playCardSelect();
            onHint();
          }}
          className="px-2 py-1 bg-amber-950 hover:bg-amber-900 border border-amber-400 text-amber-200 ui-label flex items-center gap-1 cursor-pointer shrink-0"
          title="Destacar cartas da lição"
        >
          <Lightbulb className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">DICA</span>
        </button>
        <button
          type="button"
          onClick={() => {
            sounds.playClick();
            onExit();
          }}
          className="px-2 py-1 bg-slate-900 hover:bg-rose-950 border border-slate-700 hover:border-rose-500 text-slate-300 ui-label flex items-center gap-1 cursor-pointer shrink-0"
          title="Sair da Academia de Batalha (progresso salvo)"
        >
          <LogOut className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};

interface AcademyPuzzleBannerProps {
  puzzle: AcademyPuzzleDef;
  showHint: boolean;
  onToggleHint: () => void;
  onRetry: () => void;
  onExit: () => void;
  compact?: boolean;
}

export const AcademyPuzzleBanner: React.FC<AcademyPuzzleBannerProps> = ({
  puzzle,
  showHint,
  onToggleHint,
  onRetry,
  onExit,
  compact = false
}) => {
  const { language } = useLocale();
  const locPz = localizePuzzle(language, puzzle);
  return (
    <div
      data-ambient-ignore="true"
      className={`relative w-full z-30 shrink-0 pointer-events-auto ${compact ? 'mb-1 px-0.5' : 'mb-2 px-1'}`}
    >
      <div
        className={`game-bevel bg-slate-950/92 border-2 border-amber-400/85 flex items-center gap-1.5 sm:gap-2 shadow-lg ${
          compact ? 'px-2 py-1' : 'px-2.5 py-1.5 sm:px-3 sm:py-2'
        }`}
      >
        <Puzzle className={`${compact ? 'w-3.5 h-3.5' : 'w-4 h-4'} text-amber-300 shrink-0`} aria-hidden="true" />
        <div className="min-w-0 flex-1">
          <span className="ui-label text-amber-300 block truncate uppercase">
            #{puzzle.number}, {locPz.title} ({translateDifficulty(language, PUZZLE_DIFF_TO_DUNGEON[puzzle.difficulty])})
          </span>
          {!compact && (
            <span className="ui-body text-slate-200 hidden sm:block truncate">{locPz.objective}</span>
          )}
        </div>
        <button
          type="button"
          onClick={() => {
            sounds.playCardSelect();
            onToggleHint();
          }}
          className={`${compact ? 'px-2 py-0.5' : 'px-2 py-1 sm:px-2.5'} bg-amber-950 hover:bg-amber-900 border border-amber-400 text-amber-200 ui-label flex items-center gap-1 cursor-pointer shrink-0`}
          title={showHint ? 'Ocultar dica do desafio' : 'Mostrar dica do desafio'}
        >
          <Lightbulb className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>{showHint ? (compact ? 'OCULTAR' : 'OCULTAR DICA') : (compact ? 'DICA' : 'VER DICA')}</span>
        </button>
        <button
          type="button"
          onClick={() => {
            sounds.playClick();
            onRetry();
          }}
          className={`${compact ? 'p-1' : 'px-2 py-1'} bg-sky-950 hover:bg-sky-900 border border-sky-400 text-sky-200 ui-label flex items-center gap-1 cursor-pointer shrink-0`}
          title="Reiniciar Desafio"
          aria-label="Reiniciar Desafio"
        >
          <RotateCcw className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          {!compact && <span className="hidden md:inline">REINICIAR</span>}
        </button>
        <button
          type="button"
          onClick={() => {
            sounds.playClick();
            onExit();
          }}
          className={`${compact ? 'p-1' : 'px-2 py-1'} bg-slate-900 hover:bg-rose-950 border border-slate-700 hover:border-rose-500 text-slate-300 ui-label flex items-center gap-1 cursor-pointer shrink-0`}
          title="Sair do Desafio"
          aria-label="Sair do Desafio"
        >
          <LogOut className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        </button>
      </div>

      {showHint && (
        <div
          className={`absolute top-full left-1 right-1 mt-1 z-40 game-bevel bg-slate-950/96 border-2 border-amber-500/80 shadow-2xl overflow-y-auto overflow-x-hidden scrollbar-thin ${
            compact ? 'px-2.5 py-1.5 max-h-28' : 'px-3 py-2 max-h-40'
          }`}
        >
          <p className="ui-body text-slate-300 leading-snug mb-1 sm:hidden">{locPz.objective}</p>
          <p className="ui-body text-amber-100 leading-snug">{locPz.hint}</p>
        </div>
      )}
    </div>
  );
};
