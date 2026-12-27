import React, { useEffect } from 'react';
import { ActiveDungeonState, MageRank, TournamentDifficulty } from '../types';
import {
  TOURNAMENT_DIFFICULTIES,
  getTournamentRosterForDifficulty
} from '../data/tournamentMages';
import { getPrestigeTierStyle, PrestigeTier } from '../utils/tierRarity';
import {
  isTournamentDifficultyUnlocked,
  isTournamentUnlocked
} from '../utils/gameModesEngine';
import { AnimePortrait } from './AnimePortrait';
import { useMobileLandscape } from '../hooks/useMobileLandscape';
import { sounds } from '../audio/soundSystem';
import { useLocale } from '../i18n/LocaleContext';
import { localizeTournamentDifficulty, t } from '../i18n/translations';
import {
  X,
  Trophy,
  Lock,
  CheckCircle2,
  Swords,
  Crown,
  LogOut,
  Heart
} from 'lucide-react';

interface TournamentModalProps {
  isOpen: boolean;
  onClose: () => void;
  playerRank: MageRank;
  clearedDungeonIds: string[];
  clearedTournamentDifficulties: TournamentDifficulty[];
  activeDungeon: ActiveDungeonState | null;
  onStartTournament: (difficulty: TournamentDifficulty) => void;
  onContinueTournament: () => void;
  onAbandonTournament: () => void;
}

export const TournamentModal: React.FC<TournamentModalProps> = ({
  isOpen,
  onClose,
  clearedDungeonIds,
  clearedTournamentDifficulties,
  activeDungeon,
  onStartTournament,
  onContinueTournament,
  onAbandonTournament
}) => {
  const { language } = useLocale();
  const isMobileLandscape = useMobileLandscape();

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

  const tournamentActive = activeDungeon?.mode === 'tournament' && activeDungeon.isDungeonActive;
  const globalUnlocked = isTournamentUnlocked(clearedDungeonIds);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="tournament-modal-title"
      className={`fixed inset-0 z-50 flex items-center justify-center bg-slate-950/90 backdrop-blur-md animate-fade-in ${
        isMobileLandscape ? 'p-1.5' : 'p-2 sm:p-5'
      }`}
    >
      <div
        className={`game-bevel w-full max-w-5xl border-2 border-amber-500/80 shadow-2xl flex flex-col overflow-hidden ${
          isMobileLandscape ? 'h-[calc(var(--app-height,100svh)*0.96)]' : 'h-[calc(var(--app-height,100svh)*0.92)] max-h-[820px]'
        }`}
      >
        {/* Cabeçalho */}
        <div
          className={`flex items-center justify-between gap-2 border-b border-slate-800 bg-slate-950 shrink-0 ${
            isMobileLandscape ? 'px-3 py-1.5' : 'px-4 py-3'
          }`}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 bg-amber-950/90 border-2 border-amber-400 flex items-center justify-center text-amber-300 shrink-0">
              <Trophy className="w-5 h-5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <h1 id="tournament-modal-title" className="ui-title text-amber-300 truncate">
                {t(language, 'tournament.title')}
              </h1>
              <p className="ui-label text-slate-400 truncate">
                {t(language, 'tournament.subtitle')}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              sounds.playClick();
              onClose();
            }}
            aria-label="Fechar Torneio de Magia"
            className="w-9 h-9 bg-slate-900 hover:bg-rose-950 border border-slate-700 hover:border-rose-400 text-slate-200 flex items-center justify-center cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Corpo com barra vertical integral */}
        <div
          className={`flex-1 min-h-0 overflow-y-auto overflow-x-hidden scrollbar-thin ${
            isMobileLandscape ? 'p-2.5 space-y-2.5' : 'p-4 space-y-4'
          }`}
        >
          {/* Banner de Torneio Ativo */}
          {tournamentActive && (
            <div className="game-plaque border-2 border-emerald-400/80 p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
              <div className="min-w-0">
                <span className="ui-label text-emerald-300 block">TORNEIO EM ANDAMENTO</span>
                <p className="ui-subtitle text-slate-100 truncate">
                  {activeDungeon.customTitle || 'Torneio de Magia'} • {activeDungeon.customFloorName || `Rodada ${activeDungeon.currentFloor}/10`}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    sounds.playClick();
                    onContinueTournament();
                  }}
                  className="arcade-btn px-3.5 py-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 border-2 border-emerald-200 ui-label font-black flex items-center gap-1.5 cursor-pointer"
                >
                  <Swords className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>CONTINUAR TORNEIO</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    sounds.playUnequip();
                    onAbandonTournament();
                  }}
                  className="px-3 py-2 bg-slate-900 hover:bg-rose-950 border border-rose-500/70 text-rose-200 ui-label flex items-center gap-1.5 cursor-pointer"
                >
                  <LogOut className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>ABANDONAR TORNEIO</span>
                </button>
              </div>
            </div>
          )}

          {/* Chaveamento Visual em 2 Fases */}
          <div className="game-well p-3 border border-slate-800 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="ui-label text-amber-300">FORMATO OFICIAL • 2 FASES (32 MAGOS)</span>
              <span className="ui-label text-emerald-300 flex items-center gap-1">
                <Heart className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>+25% HP entre duelos + Bazar</span>
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5">
              {[
                { label: 'Fase de Grupos', sub: '8 Grupos • 6 Rodadas', crown: 'none' },
                { label: 'Oitavas de Final', sub: '16 Classificados', crown: 'none' },
                { label: 'Quartas de Final', sub: '8 Restantes', crown: 'silver' },
                { label: 'Semifinal', sub: '4 Restantes', crown: 'silver' },
                { label: 'Grande Final', sub: 'Campeão', crown: 'gold' }
              ].map((step) => (
                <div
                  key={step.label}
                  className={`p-2 border text-center flex flex-col items-center justify-center gap-0.5 ${
                    step.crown === 'gold'
                      ? 'bg-amber-950/60 border-amber-400 text-amber-200'
                      : step.crown === 'silver'
                        ? 'bg-slate-900 border-slate-400/70 text-slate-100'
                        : 'bg-slate-950 border-slate-800 text-slate-300'
                  }`}
                >
                  {step.crown === 'gold' ? (
                    <Crown className="w-3.5 h-3.5 text-amber-400 fill-amber-400" aria-hidden="true" />
                  ) : step.crown === 'silver' ? (
                    <Crown className="w-3.5 h-3.5 text-slate-200 fill-slate-300" aria-hidden="true" />
                  ) : null}
                  <span className="ui-label leading-tight">{step.label}</span>
                  <span className="ui-body text-slate-400 leading-tight">{step.sub}</span>
                </div>
              ))}
            </div>
          </div>

          {!globalUnlocked && (
            <div className="p-3 bg-rose-950/40 border border-rose-500/70 flex items-center gap-2.5 text-rose-200">
              <Lock className="w-5 h-5 text-rose-400 shrink-0" aria-hidden="true" />
              <p className="ui-body">
                O Coliseu Arcano abre suas portas ao concluir qualquer expedição/missão de nível <strong>Médio</strong>.
              </p>
            </div>
          )}

          {/* Cards dos 5 Torneios (progressão sequencial obrigatória) */}
          <div className={`grid ${isMobileLandscape ? 'grid-cols-2 gap-2' : 'grid-cols-1 md:grid-cols-2 gap-3'}`}>
            {TOURNAMENT_DIFFICULTIES.map((rawDiff) => {
              const diff = localizeTournamentDifficulty(language, rawDiff);
              const status = isTournamentDifficultyUnlocked(
                diff.id,
                clearedDungeonIds,
                clearedTournamentDifficulties
              );
              const cleared = clearedTournamentDifficulties.includes(diff.id);
              const { champion } = getTournamentRosterForDifficulty(diff.id);
              const tourTier: PrestigeTier =
                diff.id === 'supremo'
                  ? 'diamante'
                  : diff.id === 'expert' || diff.id === 'dificil'
                    ? 'platina'
                    : diff.id === 'medio'
                      ? 'ouro'
                      : 'bronze';
              const tierStyle = getPrestigeTierStyle(tourTier);

              return (
                <div
                  key={diff.id}
                  className={`p-3 border-2 flex flex-col justify-between gap-3 transition-colors ${
                    cleared
                      ? `${tierStyle.bg} ${tierStyle.border} ${tierStyle.glow}`
                      : status.unlocked
                        ? `bg-slate-900/85 ${tierStyle.border}`
                        : 'bg-slate-950/70 border-slate-800 opacity-75'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    {champion && (
                      <div className={`w-16 h-16 bg-slate-950 border-2 ${tierStyle.border} overflow-hidden shrink-0 flex items-center justify-center`}>
                        <AnimePortrait config={champion.avatarConfig} size="md" />
                      </div>
                    )}

                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5 min-w-0 flex-wrap">
                          <h2 className={`ui-subtitle truncate ${tierStyle.text}`}>{diff.label}</h2>
                          <span className={`ui-label px-1.5 py-0.5 border ${tierStyle.badge}`}>
                            {tierStyle.shortLabel} • RANK {diff.rankBadge}
                          </span>
                        </div>
                        {cleared ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" aria-hidden="true" />
                        ) : !status.unlocked ? (
                          <Lock className="w-4 h-4 text-slate-500 shrink-0" aria-hidden="true" />
                        ) : null}
                      </div>

                      <p className="ui-body text-slate-300 leading-snug">
                        {diff.description}
                      </p>

                      {champion && (
                        <p className="ui-label text-slate-400 flex items-center gap-1">
                          <Crown className="w-3 h-3 text-amber-400 fill-amber-400 shrink-0" aria-hidden="true" />
                          <span className="truncate">
                            Final: {champion.name} ({champion.title})
                          </span>
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="border-t border-slate-800 pt-2 flex flex-col gap-1.5">
                    <div className="flex flex-wrap items-center justify-between gap-1.5">
                      <span className="ui-label text-amber-200">
                        Título: {diff.rewardTitle}
                      </span>
                      {diff.rewardSkinName && (
                        <span className="ui-label px-1.5 py-0.5 bg-emerald-950 border border-emerald-400 text-emerald-200">
                          Skin: {diff.rewardSkinName}
                        </span>
                      )}
                    </div>

                    {status.unlocked ? (
                      <button
                        type="button"
                        onClick={() => {
                          sounds.playClick();
                          onStartTournament(diff.id);
                        }}
                        className="arcade-btn w-full py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 border-2 border-amber-200 ui-label font-black flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <Swords className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span>{t(language, 'tournament.start')} ({diff.label})</span>
                      </button>
                    ) : (
                      <div className="w-full py-1.5 px-2 bg-slate-950 border border-slate-800 text-slate-400 ui-label text-center">
                        {status.reason}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
