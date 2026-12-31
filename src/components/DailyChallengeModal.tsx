import React, { useState } from 'react';
import { DailyChallengeRecord } from '../types';
import {
  DailyChallengeSpec,
  buildDailyShareText
} from '../data/dailyChallenge';
import { getRiskSealById } from '../data/riskSeals';
import {
  AppLanguage,
  localizeDungeon,
  localizeFairy,
  localizeGrimoire,
  localizeRiskSeal,
  t,
  translateDeckTheme,
  translateDifficulty
} from '../i18n/translations';
import { ArcaneIcon } from './ArcaneIcon';
import { SuitIcon } from './SuitIcon';
import { sounds } from '../audio/soundSystem';
import { formatGameNumber } from '../utils/numberFormat';
import {
  Calendar,
  Check,
  Copy,
  Lock,
  Play,
  Sparkles,
  Trophy,
  X
} from 'lucide-react';

interface DailyChallengeModalProps {
  isOpen: boolean;
  isUnlocked?: boolean;
  ownedGrimoiresCount?: number;
  totalGrimoiresCount?: number;
  spec: DailyChallengeSpec;
  todayRecord: DailyChallengeRecord | null;
  totalDailyVictories: number;
  language: AppLanguage;
  onStartDaily: (spec: DailyChallengeSpec) => void;
  onClose: () => void;
}

export const DailyChallengeModal: React.FC<DailyChallengeModalProps> = ({
  isOpen,
  isUnlocked = true,
  ownedGrimoiresCount = 0,
  totalGrimoiresCount = 17,
  spec,
  todayRecord,
  totalDailyVictories,
  language,
  onStartDaily,
  onClose
}) => {
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const isEn = language !== 'pt-BR';
  const locGrimoire = localizeGrimoire(language, spec.grimoire);
  const locFairy = localizeFairy(language, spec.startingFairy);
  const locDungeon = localizeDungeon(language, spec.dungeon);
  const handleCopyShare = async () => {
    if (!todayRecord) return;
    const text = buildDailyShareText(spec, todayRecord, language);
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
      }
      sounds.playCardSelect();
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="daily-challenge-title"
      onClick={() => {
        sounds.playClick();
        onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/90 backdrop-blur-md p-2 sm:p-4 animate-fade-in select-none"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="game-bevel w-full max-w-2xl max-h-[calc(var(--app-height,100svh)*0.92)] overflow-y-auto overflow-x-hidden scrollbar-thin border-2 border-amber-400/90 p-4 sm:p-5 flex flex-col gap-3.5"
      >
        {/* Cabeçalho */}
        <div className="flex items-center justify-between gap-2 border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-10 h-10 bg-amber-950/80 border-2 border-amber-400 flex items-center justify-center shrink-0">
              <Calendar className="w-5 h-5 text-amber-300" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h1 id="daily-challenge-title" className="ui-title text-amber-300">
                  {t(language, 'title.dailyChallenge')}
                </h1>
                <span className="ui-num px-2 py-0.5 bg-slate-900 border border-amber-500/60 text-amber-200">
                  {spec.dateKey}
                </span>
                {spec.isWeekendSpecial && (
                  <span className="ui-label px-2 py-0.5 bg-purple-950 border border-purple-400 text-purple-200">
                    {isEn ? 'WEEKEND SPECIAL' : 'ESPECIAL FIM DE SEMANA'}
                  </span>
                )}
              </div>
              <p className="ui-body text-slate-300 mt-0.5">
                {isEn
                  ? 'Same fixed seed, grimoire, deck order, and dungeon for every mage today.'
                  : 'Mesma seed fixa, grimório, ordem do baralho e expedição para todos os magos hoje.'}
              </p>
            </div>
          </div>
          <button
            type="button"
            aria-label={isEn ? 'Close daily challenge' : 'Fechar desafio diário'}
            onClick={() => {
              sounds.playClick();
              onClose();
            }}
            className="w-9 h-9 bg-slate-900 hover:bg-rose-950 border-2 border-slate-700 hover:border-rose-500 text-slate-300 hover:text-white flex items-center justify-center cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Kit Fixo do Dia */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {/* Grimório do Dia */}
          <div className="game-well p-3 border border-amber-500/45 flex items-center gap-3">
            <div className="w-12 h-12 bg-slate-950 border border-amber-400/70 flex items-center justify-center shrink-0">
              <ArcaneIcon id={spec.grimoire.id} type="grimoire" size="md" />
            </div>
            <div className="min-w-0">
              <span className="ui-label text-amber-400 block">
                {isEn ? 'DAILY GRIMOIRE' : 'GRIMÓRIO DO DIA'}
              </span>
              <div className="ui-subtitle text-slate-100 truncate">{locGrimoire.name}</div>
              <div className="ui-body text-slate-400 flex items-center gap-1">
                <SuitIcon suit={spec.grimoire.elementSuit} size={13} />
                <span>{translateDeckTheme(language, spec.grimoire.deckTheme)}</span>
              </div>
            </div>
          </div>

          {/* Fada Inicial do Dia */}
          <div className="game-well p-3 border border-cyan-500/45 flex items-center gap-3">
            <div className="w-12 h-12 bg-slate-950 border border-cyan-400/70 flex items-center justify-center shrink-0">
              <ArcaneIcon id={spec.startingFairy.id} type="fairy" size="md" />
            </div>
            <div className="min-w-0">
              <span className="ui-label text-cyan-300 block">
                {isEn ? 'STARTING FAIRY' : 'FADA INICIAL'}
              </span>
              <div className="ui-subtitle text-slate-100 truncate">{locFairy.name}</div>
              <p className="ui-body text-slate-300 line-clamp-2 leading-snug">
                {locFairy.description}
              </p>
            </div>
          </div>
        </div>

        {/* Expedição & Selos de Risco Ativos */}
        <div className="game-well p-3 border border-slate-700/90 space-y-2">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div>
              <span className="ui-label text-slate-400 block">
                {isEn ? 'EXPEDITION & SEED' : 'EXPEDIÇÃO & SEED'}
              </span>
              <div className="ui-subtitle text-slate-100">
                {locDungeon.name}, {translateDifficulty(language, spec.dungeon.difficulty).toUpperCase()} ({t(language, 'dungeon.floors', { count: spec.dungeon.totalFloors })})
              </div>
            </div>
            <span className="ui-num px-2 py-0.5 bg-slate-950 border border-slate-700 text-cyan-300">
              SEED #{spec.seedNumber.toString(16).toUpperCase().slice(0, 8)}
            </span>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-1.5 pt-1 border-t border-slate-800/80">
            <span className="ui-label px-2 py-0.5 bg-amber-950/70 border border-amber-500/60 text-amber-200">
              +${spec.startingCoins} {isEn ? 'START GOLD' : 'OURO INICIAL'}
            </span>
          </div>
        </div>

        {/* Recorde do Dia + Histórico */}
        <div className="p-3 bg-slate-950/85 border border-amber-500/40 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <Trophy className="w-5 h-5 text-amber-400 shrink-0" aria-hidden="true" />
            <div className="min-w-0">
              <div className="ui-label text-amber-300">
                {todayRecord
                  ? isEn
                    ? "TODAY'S PERSONAL BEST"
                    : 'SEU RECORDE DE HOJE'
                  : isEn
                    ? 'NOT ATTEMPTED TODAY'
                    : 'AINDA NÃO JOGADO HOJE'}
              </div>
              {todayRecord ? (
                <div className="ui-body text-slate-200">
                  <strong className="ui-num text-amber-300">
                    {todayRecord.bestScore.toLocaleString(isEn ? 'en-US' : 'pt-BR')} pts
                  </strong>{' '}
                  , {todayRecord.victory ? (isEn ? 'Victory' : 'Vitória') : `${isEn ? 'Floor' : 'Andar'} ${todayRecord.floorsCleared}/${spec.dungeon.totalFloors}`}{' '}
                  , {isEn ? 'Max Hit' : 'Maior Golpe'}: <strong className="ui-num text-cyan-300">{formatGameNumber(todayRecord.maxHit)}</strong>
                </div>
              ) : (
                <div className="ui-body text-slate-400">
                  {isEn
                    ? `Total daily victories on this profile: ${totalDailyVictories}`
                    : `Total de vitórias diárias neste perfil: ${totalDailyVictories}`}
                </div>
              )}
            </div>
          </div>

          {todayRecord && (
            <button
              type="button"
              onClick={() => {
                void handleCopyShare();
              }}
              className="px-3 py-1.5 border-2 border-cyan-400/80 bg-cyan-950/80 hover:bg-cyan-900 text-cyan-200 ui-label flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
            >
              {copied ? <Check className="w-4 h-4 text-emerald-300" /> : <Copy className="w-4 h-4" />}
              <span>{copied ? (isEn ? 'COPIED!' : 'COPIADO!') : isEn ? 'SHARE SCORE' : 'COPIAR RESULTADO'}</span>
            </button>
          )}
        </div>

        {/* Aviso de bloqueio caso o jogador ainda não possua todos os grimórios */}
        {!isUnlocked && (
          <div className="p-3 bg-rose-950/50 border-2 border-rose-500/70 flex items-center gap-3">
            <Lock className="w-5 h-5 text-rose-300 shrink-0" aria-hidden="true" />
            <div className="min-w-0 flex-1 space-y-1">
              <div className="flex items-center justify-between gap-2">
                <span className="ui-label text-rose-200 uppercase">
                  {isEn ? 'DAILY CHALLENGE LOCKED' : 'DESAFIO DIÁRIO BLOQUEADO'}
                </span>
                <span className="ui-num text-amber-300">
                  {ownedGrimoiresCount} / {totalGrimoiresCount}
                </span>
              </div>
              <p className="ui-body text-slate-200 leading-snug">
                {isEn
                  ? 'Collect all grimoires in Missions to unlock the Daily Challenge.'
                  : 'Conquiste todos os grimórios do jogo em Missões para liberar o Desafio Diário.'}
              </p>
            </div>
          </div>
        )}

        {/* Botão de Ação Principal */}
        <div className="flex items-center justify-end gap-2 pt-1">
          <button
            type="button"
            disabled={!isUnlocked}
            onClick={() => {
              if (!isUnlocked) {
                sounds.playUnequip();
                return;
              }
              sounds.playClick();
              onStartDaily(spec);
            }}
            className={`arcade-btn w-full sm:w-auto px-5 py-3 border-2 ui-subtitle font-black flex items-center justify-center gap-2 ${
              isUnlocked
                ? 'bg-gradient-to-r from-amber-500 via-orange-500 to-amber-400 hover:brightness-110 text-slate-950 border-amber-200 cursor-pointer shadow-[0_0_24px_rgba(245,158,11,0.45)]'
                : 'bg-slate-900 text-slate-500 border-slate-700 cursor-not-allowed'
            }`}
          >
            {isUnlocked ? (
              <Play className="w-4 h-4 fill-slate-950" aria-hidden="true" />
            ) : (
              <Lock className="w-4 h-4" aria-hidden="true" />
            )}
            <span>
              {!isUnlocked
                ? isEn
                  ? `LOCKED (${ownedGrimoiresCount}/${totalGrimoiresCount} GRIMOIRES)`
                  : `BLOQUEADO (${ownedGrimoiresCount}/${totalGrimoiresCount} GRIMÓRIOS)`
                : todayRecord
                  ? isEn
                    ? 'RETRY DAILY RUN'
                    : 'JOGAR NOVAMENTE O DIÁRIO'
                  : isEn
                    ? 'START DAILY RUN'
                    : 'INICIAR DESAFIO DIÁRIO'}
            </span>
            {isUnlocked && <Sparkles className="w-4 h-4" aria-hidden="true" />}
          </button>
        </div>
      </div>
    </div>
  );
};
