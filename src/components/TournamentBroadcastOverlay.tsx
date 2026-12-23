import React, { useEffect, useState } from 'react';
import {
  Enemy,
  TournamentBracketState,
  TournamentGroupLetter,
  TournamentKnockoutMatch,
  TournamentParticipant
} from '../types';
import {
  TOURNAMENT_ROUND_NAMES,
  getTournamentDifficultyInfo
} from '../data/tournamentMages';
import {
  LuckDuckDialogueEntry,
  LuckDuckExpression
} from '../data/tournamentNarration';
import { getSortedGroupStandings } from '../utils/tournamentBracketEngine';
import { AnimePortrait } from './AnimePortrait';
import { useMobileLandscape } from '../hooks/useMobileLandscape';
import { sounds } from '../audio/soundSystem';
import {
  ArrowRight,
  Coins,
  Crown,
  Flame,
  LogOut,
  Megaphone,
  Mic,
  MicOff,
  Sparkles,
  Swords,
  Trophy,
  Volume2
} from 'lucide-react';

interface LuckDuckPortraitProps {
  expression: LuckDuckExpression;
  talking?: boolean;
  className?: string;
}

/**
 * Retrato SVG original do repórter e comentarista Luck Duck.
 */
export const LuckDuckPortrait: React.FC<LuckDuckPortraitProps> = ({
  expression,
  talking = false,
  className = 'w-full h-full'
}) => {
  const isShocked = expression === 'shocked';
  const isExcited = expression === 'excited' || expression === 'victory';
  const isCatLove = expression === 'cat_love';
  const isBookNerd = expression === 'book_nerd';
  const isSweat = expression === 'sweat';
  const isSmug = expression === 'smug';

  return (
    <svg viewBox="0 0 120 120" className={className} role="img" aria-label="Luck Duck">
      <defs>
        <radialGradient id="ld-bg" cx="50%" cy="35%" r="65%">
          <stop offset="0%" stopColor="#1e293b" />
          <stop offset="100%" stopColor="#090d16" />
        </radialGradient>
        <linearGradient id="ld-feathers" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fef08a" />
          <stop offset="100%" stopColor="#eab308" />
        </linearGradient>
        <linearGradient id="ld-beak" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#fb923c" />
          <stop offset="100%" stopColor="#ea580c" />
        </linearGradient>
      </defs>

      <rect width="120" height="120" fill="url(#ld-bg)" />

      {(isShocked || isExcited) && (
        <g stroke={isShocked ? '#f43f5e' : '#fbbf24'} strokeWidth="2.5" opacity="0.65">
          <line x1="12" y1="22" x2="26" y2="32" />
          <line x1="108" y1="22" x2="94" y2="32" />
          <line x1="10" y1="54" x2="24" y2="54" />
          <line x1="110" y1="54" x2="96" y2="54" />
        </g>
      )}

      <path d="M22,120 Q28,88 60,84 Q92,88 98,120 Z" fill="#1e3a8a" stroke="#60a5fa" strokeWidth="1.5" />
      <polygon points="48,88 60,112 72,88" fill="#f8fafc" />
      <polygon points="50,92 60,97 50,102" fill="#e11d48" />
      <polygon points="70,92 60,97 70,102" fill="#e11d48" />
      <circle cx="60" cy="97" r="3.2" fill="#be123c" />

      <ellipse cx="60" cy="64" rx="26" ry="27" fill="url(#ld-feathers)" stroke="#ca8a04" strokeWidth="2" />
      <path d="M52,38 Q60,29 68,38" fill="#fef08a" stroke="#ca8a04" strokeWidth="1.5" />

      <path d="M24,42 Q60,31 96,42 Q60,47 24,42 Z" fill="#451a03" stroke="#d97706" strokeWidth="1.5" />
      <path d="M35,40 Q38,16 60,18 Q82,16 85,40 Z" fill="#78350f" stroke="#d97706" strokeWidth="1.8" />
      <rect x="35" y="34" width="50" height="6" fill="#dc2626" />
      <rect x="46" y="25" width="28" height="10" rx="1.5" fill="#f8fafc" stroke="#94a3b8" strokeWidth="1" />
      <text x="60" y="32.5" textAnchor="middle" fontSize="6.5" fontWeight="900" fill="#0f172a" fontFamily="sans-serif">
        PRESS
      </text>

      {isCatLove ? (
        <g fill="#f43f5e">
          <path d="M44,58 C44,53 50,53 50,57 C50,53 56,53 56,58 C56,63 50,66 50,66 C50,66 44,63 44,58 Z" />
          <path d="M64,58 C64,53 70,53 70,57 C70,53 76,53 76,58 C76,63 70,66 70,66 C70,66 64,63 64,58 Z" />
        </g>
      ) : (
        <g>
          <ellipse cx="49" cy="58" rx="6.5" ry={isShocked ? 8.2 : isSmug ? 4.8 : 6.8} fill="#ffffff" stroke="#0f172a" strokeWidth="1.6" />
          <ellipse cx="71" cy="58" rx="6.5" ry={isShocked ? 8.2 : isSmug ? 5.8 : 6.8} fill="#ffffff" stroke="#0f172a" strokeWidth="1.6" />
          <circle cx={isSmug ? 51 : 49} cy={isShocked ? 58 : 59} r={isShocked ? 2.2 : 3.2} fill="#0f172a" />
          <circle cx={isSmug ? 73 : 71} cy={isShocked ? 58 : 59} r={isShocked ? 2.2 : 3.2} fill="#0f172a" />
          <circle cx="50.2" cy="57" r="1" fill="#ffffff" />
          <circle cx="72.2" cy="57" r="1" fill="#ffffff" />
          {(isBookNerd || isSmug || expression === 'excited') && (
            <g fill="none" stroke="#1e293b" strokeWidth="1.8">
              <circle cx="49" cy="58" r="9" />
              <circle cx="71" cy="58" r="9" />
              <line x1="58" y1="58" x2="62" y2="58" />
            </g>
          )}
        </g>
      )}

      <g stroke="#78350f" strokeWidth="2.4" strokeLinecap="round">
        {isShocked ? (
          <>
            <line x1="41" y1="45" x2="54" y2="43" />
            <line x1="66" y1="43" x2="79" y2="45" />
          </>
        ) : isSmug ? (
          <>
            <line x1="42" y1="50" x2="55" y2="48" />
            <line x1="66" y1="47" x2="79" y2="49" />
          </>
        ) : (
          <>
            <line x1="42" y1="48" x2="55" y2="47" />
            <line x1="65" y1="47" x2="78" y2="48" />
          </>
        )}
      </g>

      <g className={talking ? 'animate-portrait-talk' : ''}>
        <path
          d={isShocked || isExcited || talking ? 'M44,71 Q60,64 76,71 Q60,81 44,71 Z' : 'M44,70 Q60,64 76,70 Q60,77 44,70 Z'}
          fill="url(#ld-beak)"
          stroke="#9a3412"
          strokeWidth="1.6"
        />
        {(isShocked || isExcited || talking) && (
          <path d="M49,73 Q60,83 71,73 Q60,76 49,73 Z" fill="#991b1b" />
        )}
      </g>

      <g transform="translate(86, 76) rotate(-18)">
        <rect x="-3" y="8" width="6" height="22" rx="2" fill="#334155" stroke="#0f172a" strokeWidth="1" />
        <ellipse cx="0" cy="4" rx="7.5" ry="9" fill="#0f172a" stroke="#fbbf24" strokeWidth="1.6" />
        <line x1="-5" y1="2" x2="5" y2="2" stroke="#64748b" strokeWidth="1" />
        <line x1="-5" y1="6" x2="5" y2="6" stroke="#64748b" strokeWidth="1" />
      </g>

      {isSweat && (
        <path d="M88,46 Q92,53 88,57 Q84,53 88,46 Z" fill="#38bdf8" stroke="#0284c7" strokeWidth="1" />
      )}
      {isBookNerd && (
        <g transform="translate(12, 74) rotate(-10)">
          <rect x="0" y="0" width="18" height="22" rx="2" fill="#7c2d12" stroke="#fbbf24" strokeWidth="1.4" />
          <line x1="4" y1="2" x2="4" y2="20" stroke="#fbbf24" strokeWidth="1.2" />
          <line x1="8" y1="8" x2="15" y2="8" stroke="#fef3c7" strokeWidth="1.2" />
          <line x1="8" y1="12" x2="15" y2="12" stroke="#fef3c7" strokeWidth="1.2" />
        </g>
      )}
      {isCatLove && (
        <g transform="translate(11, 70)">
          <polygon points="4,12 7,2 11,10" fill="#fb923c" stroke="#9a3412" strokeWidth="1" />
          <polygon points="15,10 19,2 22,12" fill="#fb923c" stroke="#9a3412" strokeWidth="1" />
          <ellipse cx="13" cy="14" rx="9" ry="7" fill="#fdba74" stroke="#9a3412" strokeWidth="1.2" />
          <circle cx="10" cy="13" r="1.3" fill="#0f172a" />
          <circle cx="16" cy="13" r="1.3" fill="#0f172a" />
          <circle cx="13" cy="15.5" r="1.2" fill="#f43f5e" />
        </g>
      )}
      {expression === 'victory' && (
        <g fill="#fde047">
          <polygon points="18,24 20,30 26,30 21,34 23,40 18,36 13,40 15,34 10,30 16,30" />
          <polygon points="102,22 103.5,26.5 108,26.5 104.5,29.5 106,34 102,31 98,34 99.5,29.5 96,26.5 100.5,26.5" />
        </g>
      )}
    </svg>
  );
};

interface TournamentBracketModalProps {
  isOpen: boolean;
  bracketState: TournamentBracketState | null;
  opponent: Enemy | null;
  headline: string;
  onResolveTiebreaker: () => void;
  onEnterArena: () => void;
  onExitEliminated: () => void;
}

const LEFT_GROUPS: TournamentGroupLetter[] = ['A', 'B', 'C', 'D'];
const RIGHT_GROUPS: TournamentGroupLetter[] = ['E', 'F', 'G', 'H'];

export const TournamentBracketModal: React.FC<TournamentBracketModalProps> = ({
  isOpen,
  bracketState,
  opponent,
  headline,
  onResolveTiebreaker,
  onEnterArena,
  onExitEliminated
}) => {
  const isMobileLandscape = useMobileLandscape();
  // 'holding' (1s esperando com placar antigo) -> 'animating' (0.5s contando) -> 'done'
  const [tallyPhase, setTallyPhase] = useState<'holding' | 'animating' | 'done'>('done');
  const [coinActive, setCoinActive] = useState(false);

  const pendingTb = bracketState?.pendingTiebreaker && !bracketState.pendingTiebreaker.resolved
    ? bracketState.pendingTiebreaker
    : null;

  useEffect(() => {
    if (!isOpen || !bracketState) return;

    if (bracketState.justUpdatedRound) {
      setTallyPhase('holding');
      sounds.playCrowdAmbientCheer();
      const t1 = window.setTimeout(() => {
        setTallyPhase('animating');
        sounds.playBracketAdvance();
      }, 1000);
      const t2 = window.setTimeout(() => {
        setTallyPhase('done');
      }, 1500);
      return () => {
        window.clearTimeout(t1);
        window.clearTimeout(t2);
      };
    }

    setTallyPhase('done');
    sounds.playBracketAdvance();
    sounds.playCrowdAmbientCheer();
  }, [isOpen, bracketState?.currentRoundNumber, bracketState?.phase, bracketState?.justUpdatedRound]);

  // Sorteio de moeda de 3s para desempate entre 2º e 3º colocados do Grupo A
  useEffect(() => {
    if (!isOpen || !pendingTb || tallyPhase !== 'done') {
      setCoinActive(false);
      return;
    }
    setCoinActive(true);
    sounds.playCoinFlip3s();
    const timer = window.setTimeout(() => {
      setCoinActive(false);
      onResolveTiebreaker();
    }, 3000);
    return () => window.clearTimeout(timer);
  }, [isOpen, pendingTb, tallyPhase, onResolveTiebreaker]);

  useEffect(() => {
    if (!isOpen || !bracketState || coinActive || pendingTb) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        if (bracketState.phase === 'eliminated') onExitEliminated();
        else onEnterArena();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, bracketState, coinActive, pendingTb, onEnterArena, onExitEliminated]);

  if (!isOpen || !bracketState) return null;

  const info = getTournamentDifficultyInfo(bracketState.difficulty);
  const roundIdx = Math.max(0, Math.min(TOURNAMENT_ROUND_NAMES.length - 1, bracketState.currentRoundNumber - 1));
  const roundTitle =
    bracketState.phase === 'eliminated'
      ? 'ELIMINADO DO TORNEIO'
      : bracketState.phase === 'completed'
        ? 'CAMPEÃO DO COLISEU!'
        : TOURNAMENT_ROUND_NAMES[roundIdx];

  const showNewValues = tallyPhase !== 'holding';
  const isAnimatingTally = tallyPhase === 'animating';
  const getDisplayWins = (p: TournamentParticipant) => (showNewValues ? p.wins : p.prevWins);
  const getDisplayLosses = (p: TournamentParticipant) => (showNewValues ? p.losses : p.prevLosses);

  const renderMiniPortrait = (p: TournamentParticipant | undefined, sizeCls = 'w-6 h-6') => {
    if (!p) {
      return <div className={`${sizeCls} bg-slate-950 border border-slate-800 shrink-0`} />;
    }
    return (
      <div
        className={`${sizeCls} border shrink-0 overflow-hidden bg-slate-950 ${
          p.eliminated
            ? 'grayscale saturate-0 opacity-45 border-slate-700'
            : p.isPlayer
              ? 'border-emerald-400'
              : 'border-amber-500/60'
        }`}
      >
        <AnimePortrait config={p.avatarConfig} size="sm" showEnergyAura={false} />
      </div>
    );
  };

  const renderGroupBox = (letter: TournamentGroupLetter) => {
    const standings = getSortedGroupStandings(bracketState, letter);
    return (
      <div
        key={letter}
        className="border border-amber-500/45 bg-slate-950/85 overflow-hidden"
      >
        <div className="flex items-center justify-between px-1.5 py-0.5 bg-purple-950/70 border-b border-amber-500/35">
          <span className="ui-label text-amber-300 font-black">GRUPO {letter}</span>
          <div className="flex items-center gap-2 ui-label text-slate-300">
            <span className="w-4 text-center text-emerald-300">V</span>
            <span className="w-4 text-center text-rose-300">D</span>
          </div>
        </div>
        <div className="divide-y divide-slate-800/80">
          {standings.map((p, idx) => {
            const w = getDisplayWins(p);
            const l = getDisplayLosses(p);
            const wChanged = isAnimatingTally && p.wins !== p.prevWins;
            const lChanged = isAnimatingTally && p.losses !== p.prevLosses;
            const isQual = p.qualifiedRank === 1 || p.qualifiedRank === 2 || (!p.eliminated && bracketState.phase === 'groups' && idx < 2);
            return (
              <div
                key={p.id}
                className={`flex items-center justify-between gap-1 px-1.5 py-0.5 ${
                  p.eliminated
                    ? 'bg-slate-950/60 text-slate-500'
                    : p.isPlayer
                      ? 'bg-emerald-950/55 text-emerald-100'
                      : isQual
                        ? 'bg-slate-900/80 text-slate-100'
                        : 'bg-slate-950/80 text-slate-300'
                }`}
              >
                <div className="flex items-center gap-1 min-w-0 flex-1">
                  {renderMiniPortrait(p, 'w-5 h-5')}
                  <span
                    className={`ui-label truncate ${
                      p.eliminated ? 'line-through text-slate-500' : p.isPlayer ? 'text-emerald-300 font-black' : ''
                    }`}
                  >
                    {p.shortName}
                  </span>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className={`ui-num w-4 text-center ${p.eliminated ? 'text-slate-600' : 'text-emerald-300'} ${wChanged ? 'animate-wl-pop' : ''}`}>
                    {w}
                  </span>
                  <span className={`ui-num w-4 text-center ${p.eliminated ? 'text-slate-600' : 'text-rose-300'} ${lChanged ? 'animate-wl-pop' : ''}`}>
                    {l}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  const renderKoMatchBox = (match: TournamentKnockoutMatch | undefined, placeholder: string) => {
    if (!match) return null;
    const pA = match.participantAId ? bracketState.participants[match.participantAId] : undefined;
    const pB = match.participantBId ? bracketState.participants[match.participantBId] : undefined;
    const isFinal = match.round === 'final';
    const isActivePlayerMatch =
      !match.winnerId &&
      match.round === bracketState.phase &&
      (match.participantAId === 'player' || match.participantBId === 'player');

    const renderRow = (p: TournamentParticipant | undefined, fallback: string) => {
      const lost = Boolean(match.winnerId && p && match.winnerId !== p.id) || Boolean(p?.eliminated);
      const won = Boolean(match.winnerId && p && match.winnerId === p.id);
      return (
        <div
          className={`flex items-center gap-1 px-1 py-0.5 ${
            lost ? 'opacity-45 grayscale saturate-0' : won ? 'bg-emerald-950/45' : ''
          }`}
        >
          {renderMiniPortrait(p, 'w-5 h-5')}
          <span
            className={`ui-label truncate flex-1 ${
              !p
                ? 'text-slate-600'
                : lost
                  ? 'line-through text-slate-500'
                  : p.isPlayer
                    ? 'text-emerald-300 font-black'
                    : won
                      ? 'text-amber-200'
                      : 'text-slate-200'
            }`}
          >
            {p ? p.shortName : fallback}
          </span>
          {won && <Crown className="w-3 h-3 text-amber-400 fill-amber-400 shrink-0" aria-hidden="true" />}
        </div>
      );
    };

    return (
      <div
        className={`border bg-slate-950/90 overflow-hidden ${
          isActivePlayerMatch
            ? 'border-amber-300 animate-bracket-pulse'
            : isFinal
              ? 'border-amber-400'
              : 'border-slate-700/90'
        }`}
      >
        <div className="divide-y divide-slate-800/80">
          {renderRow(pA, placeholder)}
          {renderRow(pB, placeholder)}
        </div>
      </div>
    );
  };

  const ko = (id: string) => bracketState.knockoutMatches.find((m) => m.id === id);

  const tbA = pendingTb ? bracketState.participants[pendingTb.contenderAId] : null;
  const tbB = pendingTb ? bracketState.participants[pendingTb.contenderBId] : null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="tournament-bracket-title"
      className="fixed inset-0 z-[68] flex items-center justify-center bg-slate-950/94 backdrop-blur-md p-1.5 sm:p-3 animate-fade-in select-none overflow-hidden"
    >
      <div
        className={`game-bevel w-full max-w-[1380px] max-h-[calc(var(--app-height,100svh)*0.96)] overflow-y-auto overflow-x-hidden scrollbar-thin border-2 border-amber-400 shadow-[0_0_50px_rgba(245,158,11,0.28)] flex flex-col ${
          isMobileLandscape ? 'p-2 gap-1.5' : 'p-3 sm:p-4 gap-2.5'
        }`}
      >
        {/* Cabeçalho */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-amber-500/40 pb-1.5 shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-8 h-8 bg-amber-950 border-2 border-amber-400 flex items-center justify-center text-amber-300 shrink-0">
              <Trophy className="w-4 h-4" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <span className="ui-label text-amber-400 block truncate">
                TORNEIO {info.label.toUpperCase()} (RANK {info.rankBadge}) • {bracketState.phase === 'groups' ? `FASE DE GRUPOS (${bracketState.currentRoundNumber}/6)` : 'MATA-MATA'}
              </span>
              <h1 id="tournament-bracket-title" className="ui-title text-slate-100 leading-tight truncate">
                {roundTitle.toUpperCase()}
              </h1>
            </div>
          </div>

          <span className="ui-label px-2 py-0.5 bg-rose-950 border border-rose-400 text-rose-200 flex items-center gap-1 shrink-0">
            <span className="w-2 h-2 rounded-full bg-rose-400 animate-pulse" aria-hidden="true" />
            <span>{tallyPhase === 'holding' ? 'AGUARDE...' : tallyPhase === 'animating' ? 'COMPUTANDO!' : 'AO VIVO'}</span>
          </span>
        </div>

        {/* Grade Unificada estilo Copa: A-D | Oitavas → Quartas → Semi → FINAL ← Semi ← Quartas ← Oitavas | E-H */}
        <div className="grid grid-cols-1 xl:grid-cols-[155px_1fr_155px] gap-2 items-stretch">
          {/* Grupos A–D (Esquerda) */}
          <div className="grid grid-cols-2 md:grid-cols-4 xl:grid-cols-1 gap-1.5">
            {LEFT_GROUPS.map(renderGroupBox)}
          </div>

          {/* Mata-Mata Simétrico (Centro) */}
          <div className="game-well p-2 border border-purple-500/35 grid grid-cols-1 md:grid-cols-[1fr_0.95fr_0.9fr_1fr_0.9fr_0.95fr_1fr] gap-1.5 items-center min-w-0">
            {/* Oitavas Esquerda */}
            <div className="space-y-1.5">
              <span className="ui-label text-amber-300 block text-center">OITAVAS</span>
              {renderKoMatchBox(ko('r16-L1'), '1ºA / 2ºB')}
              {renderKoMatchBox(ko('r16-L2'), '1ºC / 2ºD')}
              {renderKoMatchBox(ko('r16-L3'), '1ºE / 2ºF')}
              {renderKoMatchBox(ko('r16-L4'), '1ºG / 2ºH')}
            </div>

            {/* Quartas Esquerda */}
            <div className="space-y-6">
              <span className="ui-label text-slate-300 block text-center">QUARTAS</span>
              {renderKoMatchBox(ko('qf-L1'), 'V.O1 / V.O2')}
              {renderKoMatchBox(ko('qf-L2'), 'V.O3 / V.O4')}
            </div>

            {/* Semifinal Esquerda */}
            <div className="space-y-2">
              <span className="ui-label text-slate-300 block text-center">SEMI</span>
              {renderKoMatchBox(ko('sf-L1'), 'V.Q1 / V.Q2')}
            </div>

            {/* FINAL & Troféu (Centro) */}
            <div className="flex flex-col items-center justify-center gap-2 py-1">
              <div className="w-full space-y-1">
                <span className="ui-label text-amber-300 flex items-center justify-center gap-1 font-black">
                  <Crown className="w-3.5 h-3.5 text-amber-400 fill-amber-400" aria-hidden="true" />
                  <span>FINAL</span>
                </span>
                {renderKoMatchBox(ko('final'), 'Finalista')}
              </div>
              <div className="w-14 h-14 bg-amber-950/50 border-2 border-amber-400/70 flex items-center justify-center shadow-[0_0_25px_rgba(251,191,36,0.3)]">
                <Trophy className="w-8 h-8 text-amber-300" aria-hidden="true" />
              </div>
              <span className="ui-label text-slate-400 text-center">
                COLISEU ARCANO
              </span>
            </div>

            {/* Semifinal Direita */}
            <div className="space-y-2">
              <span className="ui-label text-slate-300 block text-center">SEMI</span>
              {renderKoMatchBox(ko('sf-R1'), 'V.Q3 / V.Q4')}
            </div>

            {/* Quartas Direita */}
            <div className="space-y-6">
              <span className="ui-label text-slate-300 block text-center">QUARTAS</span>
              {renderKoMatchBox(ko('qf-R1'), 'V.O5 / V.O6')}
              {renderKoMatchBox(ko('qf-R2'), 'V.O7 / V.O8')}
            </div>

            {/* Oitavas Direita */}
            <div className="space-y-1.5">
              <span className="ui-label text-amber-300 block text-center">OITAVAS</span>
              {renderKoMatchBox(ko('r16-R1'), '1ºB / 2ºA')}
              {renderKoMatchBox(ko('r16-R2'), '1ºD / 2ºC')}
              {renderKoMatchBox(ko('r16-R3'), '1ºF / 2ºE')}
              {renderKoMatchBox(ko('r16-R4'), '1ºH / 2ºG')}
            </div>
          </div>

          {/* Grupos E–H (Direita) */}
          <div className="grid grid-cols-2 md:grid-cols-4 xl:grid-cols-1 gap-1.5">
            {RIGHT_GROUPS.map(renderGroupBox)}
          </div>
        </div>

        {/* Rodapé: Manchete Luck Duck + Próximo Duelo + Ação */}
        <div className="p-2 bg-sky-950/45 border border-sky-400/55 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2 min-w-0 flex-1">
            <div className="w-10 h-10 shrink-0 border-2 border-amber-400/80 overflow-hidden bg-slate-950">
              <LuckDuckPortrait expression={bracketState.phase === 'eliminated' ? 'sweat' : 'excited'} talking />
            </div>
            <div className="min-w-0 flex-1">
              <span className="ui-label text-amber-300 flex items-center gap-1">
                <Mic className="w-3 h-3 shrink-0" aria-hidden="true" />
                <span>
                  LUCK DUCK{opponent ? ` • PRÓXIMO: VS ${opponent.name.toUpperCase()}` : ''}
                </span>
              </span>
              <p className="ui-body text-slate-100 leading-snug break-words">“{headline}”</p>
            </div>
          </div>

          {bracketState.phase === 'eliminated' ? (
            <button
              type="button"
              disabled={coinActive || Boolean(pendingTb)}
              onClick={() => {
                sounds.playClick();
                onExitEliminated();
              }}
              className="arcade-btn px-4 py-2 bg-rose-900 hover:bg-rose-800 text-rose-100 border-2 border-rose-400 ui-label font-black flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
            >
              <LogOut className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>ELIMINADO — SAIR</span>
            </button>
          ) : (
            <button
              type="button"
              disabled={coinActive || Boolean(pendingTb)}
              onClick={() => {
                sounds.playClick();
                onEnterArena();
              }}
              className="arcade-btn px-5 py-2 bg-amber-500 hover:bg-amber-400 disabled:opacity-45 text-slate-950 border-2 border-amber-200 ui-subtitle font-black flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
            >
              <Swords className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>ENTRAR NA ARENA</span>
              <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
            </button>
          )}
        </div>

        {/* Overlay de Desempate por Moeda (3 segundos) */}
        {pendingTb && tbA && tbB && coinActive && (
          <div className="fixed inset-0 z-[72] flex items-center justify-center bg-slate-950/88 backdrop-blur-sm p-4">
            <div className="game-bevel border-2 border-amber-400 p-5 max-w-md w-full text-center space-y-4 shadow-[0_0_55px_rgba(251,191,36,0.45)]">
              <div className="space-y-1">
                <span className="ui-label text-amber-300 flex items-center justify-center gap-1.5">
                  <Coins className="w-4 h-4" aria-hidden="true" />
                  <span>DESEMPATE • GRUPO {pendingTb.group} (2º × 3º)</span>
                </span>
                <h2 className="ui-title text-slate-100">SORTEIO DA MOEDA ARCANO!</h2>
              </div>

              <div className="flex items-center justify-around gap-3">
                <div className="flex flex-col items-center gap-1 min-w-0">
                  {renderMiniPortrait(tbA, 'w-14 h-14')}
                  <span className="ui-label text-amber-200 truncate">{tbA.shortName}</span>
                </div>

                <div className="w-20 h-20 rounded-full bg-gradient-to-tr from-amber-600 via-yellow-300 to-amber-500 border-4 border-yellow-100 flex items-center justify-center shadow-[0_0_30px_rgba(251,191,36,0.85)] animate-coin-flip-3s shrink-0">
                  <Crown className="w-9 h-9 text-amber-950 fill-amber-900" aria-hidden="true" />
                </div>

                <div className="flex flex-col items-center gap-1 min-w-0">
                  {renderMiniPortrait(tbB, 'w-14 h-14')}
                  <span className="ui-label text-sky-200 truncate">{tbB.shortName}</span>
                </div>
              </div>

              <p className="ui-body text-slate-300">
                A moeda decide quem avança às Oitavas de Final... (3s)
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

interface LuckDuckNarrationCardProps {
  entry: LuckDuckDialogueEntry | null;
  narrationEnabled: boolean;
  onToggleNarration: () => void;
  onClose: () => void;
}

const CROWD_BADGE_MAP = {
  ambient: { label: 'PLATEIA ATENTA', cls: 'bg-sky-950 border-sky-400/70 text-sky-200', icon: Volume2 },
  applause: { label: 'PALMAS!', cls: 'bg-emerald-950 border-emerald-400/70 text-emerald-200', icon: Sparkles },
  cheer: { label: 'TORCIDA ACESA!', cls: 'bg-amber-950 border-amber-400/80 text-amber-200', icon: Megaphone },
  wild: { label: 'PLATEIA EM DELÍRIO!', cls: 'bg-rose-950 border-rose-400 text-rose-200 animate-pulse', icon: Flame }
} as const;

export const LuckDuckNarrationCard: React.FC<LuckDuckNarrationCardProps> = ({
  entry,
  narrationEnabled,
  onToggleNarration,
  onClose
}) => {
  const isMobileLandscape = useMobileLandscape();
  const [lineIndex, setLineIndex] = useState(0);
  const [visibleChars, setVisibleChars] = useState(0);

  const lines = entry?.lines || [];
  const current = lines[lineIndex];
  const currentText = current?.text || '';
  const isTyping = visibleChars < currentText.length;
  const isLastLine = lineIndex >= lines.length - 1;

  useEffect(() => {
    setLineIndex(0);
    setVisibleChars(0);
  }, [entry]);

  useEffect(() => {
    if (!entry || !currentText) return;
    setVisibleChars(0);
    const timer = window.setInterval(() => {
      setVisibleChars((prev) => {
        if (prev >= currentText.length) {
          window.clearInterval(timer);
          return prev;
        }
        return prev + 3;
      });
    }, 18);
    return () => window.clearInterval(timer);
  }, [entry, currentText]);

  const handleAdvance = () => {
    if (!entry) return;
    if (isTyping) {
      setVisibleChars(currentText.length);
      return;
    }
    if (!isLastLine) {
      sounds.playCardSelect();
      setLineIndex((prev) => prev + 1);
      return;
    }
    sounds.playClick();
    onClose();
  };

  useEffect(() => {
    if (!entry) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        handleAdvance();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  if (!entry || !current) return null;

  const badge = CROWD_BADGE_MAP[entry.crowdLevel];
  const BadgeIcon = badge.icon;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Narração de Luck Duck"
      onClick={handleAdvance}
      className="fixed inset-0 z-[66] flex items-end justify-center bg-slate-950/55 backdrop-blur-[1px] p-2 sm:p-5 cursor-pointer select-none animate-fade-in"
    >
      <div
        onClick={(e) => {
          e.stopPropagation();
          handleAdvance();
        }}
        className={`game-bevel w-full max-w-3xl border-2 border-amber-400/90 bg-slate-950/96 shadow-[0_0_45px_rgba(0,0,0,0.92)] flex flex-col sm:flex-row items-stretch sm:items-end max-h-[calc(var(--app-height,100svh)*0.86)] overflow-y-auto overflow-x-hidden scrollbar-thin ${
          isMobileLandscape ? 'p-2.5 gap-2.5' : 'p-3 sm:p-4 gap-3'
        }`}
      >
        <div
          className={`${
            isMobileLandscape ? 'w-16 h-16' : 'w-20 h-20 sm:w-24 sm:h-24'
          } bg-slate-900 border-2 border-amber-400/80 shrink-0 overflow-hidden self-start sm:self-end`}
        >
          <LuckDuckPortrait expression={current.expression} talking={isTyping} />
        </div>

        <div className="flex-1 min-w-0 flex flex-col gap-1.5">
          <div className="flex flex-wrap items-center justify-between gap-1.5 border-b border-slate-800 pb-1">
            <div className="flex items-center gap-2 min-w-0">
              <span className="ui-subtitle text-amber-300 truncate">Luck Duck</span>
              <span className={`ui-label px-1.5 py-0.5 border flex items-center gap-1 shrink-0 ${badge.cls}`}>
                <BadgeIcon className="w-3 h-3 shrink-0" aria-hidden="true" />
                <span>{badge.label}</span>
              </span>
            </div>
            <span className="ui-num text-slate-400 shrink-0">
              {lineIndex + 1}/{lines.length}
            </span>
          </div>

          <p className="ui-body text-slate-100 leading-relaxed min-h-[2.75rem]">
            “{currentText.slice(0, visibleChars)}”
          </p>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onToggleNarration();
              }}
              className="px-2 py-1 bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 ui-label flex items-center gap-1 cursor-pointer"
              title="Alternar narração automática do Luck Duck neste torneio"
            >
              {narrationEnabled ? <Mic className="w-3 h-3 text-amber-300" /> : <MicOff className="w-3 h-3 text-slate-500" />}
              <span>{narrationEnabled ? 'SILENCIAR NARRAÇÃO' : 'REATIVAR NARRAÇÃO'}</span>
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  sounds.playClick();
                  onClose();
                }}
                className="px-3 py-1 bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 ui-label cursor-pointer"
              >
                PULAR
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleAdvance();
                }}
                className="arcade-btn px-3.5 py-1 bg-amber-500 hover:bg-amber-400 text-slate-950 border-2 border-amber-200 ui-label font-black flex items-center gap-1 cursor-pointer"
              >
                <span>{isTyping ? 'COMPLETAR' : isLastLine ? 'SEGUIR' : 'CONTINUAR'}</span>
                <ArrowRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
