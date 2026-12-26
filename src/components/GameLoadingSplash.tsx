import React, { useCallback, useEffect, useRef, useState } from 'react';
import { CardSuit } from '../types';
import { AppLanguage } from '../i18n/translations';
import { SuitIcon } from './SuitIcon';

interface GameLoadingSplashProps {
  language: AppLanguage;
  reducedMotion?: boolean;
  onComplete: () => void;
}

const SEVEN_SUITS: readonly { suit: CardSuit; accent: string; glow: string }[] = [
  { suit: 'W', accent: 'border-sky-400/90 bg-sky-950/75', glow: 'shadow-[0_0_16px_rgba(56,189,248,0.65)]' },
  { suit: 'E', accent: 'border-emerald-400/90 bg-emerald-950/75', glow: 'shadow-[0_0_16px_rgba(52,211,153,0.65)]' },
  { suit: 'F', accent: 'border-orange-400/90 bg-orange-950/75', glow: 'shadow-[0_0_16px_rgba(251,146,60,0.65)]' },
  { suit: 'A', accent: 'border-teal-300/90 bg-teal-950/75', glow: 'shadow-[0_0_16px_rgba(45,212,191,0.65)]' },
  { suit: 'L', accent: 'border-amber-300/90 bg-amber-950/75', glow: 'shadow-[0_0_16px_rgba(251,191,36,0.75)]' },
  { suit: 'S', accent: 'border-purple-400/90 bg-purple-950/75', glow: 'shadow-[0_0_16px_rgba(192,132,252,0.7)]' },
  { suit: 'V', accent: 'border-indigo-400/90 bg-indigo-950/75', glow: 'shadow-[0_0_16px_rgba(129,140,248,0.75)]' }
];

const FAN_CARDS: readonly {
  suit: CardSuit;
  rank: string;
  angle: number;
  offsetX: number;
  offsetY: number;
  border: string;
  delayMs: number;
}[] = [
  { suit: 'F', rank: 'A', angle: -22, offsetX: -48, offsetY: 10, border: 'border-orange-400/85 from-orange-950/95 via-slate-950 to-slate-950', delayMs: 0 },
  { suit: 'W', rank: 'K', angle: -11, offsetX: -24, offsetY: 3, border: 'border-sky-400/85 from-sky-950/95 via-slate-950 to-slate-950', delayMs: 90 },
  { suit: 'L', rank: 'Q', angle: 0, offsetX: 0, offsetY: -2, border: 'border-amber-300/95 from-amber-950/95 via-slate-950 to-slate-950', delayMs: 180 },
  { suit: 'S', rank: 'J', angle: 11, offsetX: 24, offsetY: 3, border: 'border-purple-400/85 from-purple-950/95 via-slate-950 to-slate-950', delayMs: 270 },
  { suit: 'V', rank: '10', angle: 22, offsetX: 48, offsetY: 10, border: 'border-indigo-400/85 from-indigo-950/95 via-slate-950 to-slate-950', delayMs: 360 }
];

function getLoadingStageLabel(progress: number, lang: AppLanguage): string {
  if (lang === 'en-US') {
    if (progress < 30) return 'Awakening Ancient Grimoires...';
    if (progress < 62) return 'Weaving the 7 Arcane Suits...';
    if (progress < 92) return 'Tuning Orchestra & Arena...';
    return 'Opening the Arcane Colosseum!';
  }
  if (progress < 30) return 'Despertando Grimórios Ancestrais...';
  if (progress < 62) return 'Alinhando os 7 Naipes Arcanos...';
  if (progress < 92) return 'Sintonizando Orquestra e Arena...';
  return 'Abrindo o Coliseu Arcano!';
}

/**
 * Animação cinematográfica de carregamento inicial de Card From Fate.
 * Assume instantaneamente o lugar do shell HTML (#cff-boot-shell) sem flicker,
 * sincroniza prontidão real de fontes/DOM e libera entrada com transição suave.
 */
export const GameLoadingSplash: React.FC<GameLoadingSplashProps> = ({
  language,
  reducedMotion = false,
  onComplete
}) => {
  const [progress, setProgress] = useState(14);
  const [isBursting, setIsBursting] = useState(false);
  const [isExiting, setIsExiting] = useState(false);
  const [canSkip, setCanSkip] = useState(false);

  const doneRef = useRef(false);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  const finishSplash = useCallback(() => {
    if (doneRef.current) return;
    doneRef.current = true;
    setProgress(100);
    setIsBursting(true);
    const burstDelay = reducedMotion ? 110 : 260;
    const exitDuration = reducedMotion ? 160 : 420;
    window.setTimeout(() => {
      setIsExiting(true);
      window.setTimeout(() => {
        onCompleteRef.current();
      }, exitDuration);
    }, burstDelay);
  }, [reducedMotion]);

  // Remove o shell estático do index.html no primeiro frame montado (handoff sem piscar)
  useEffect(() => {
    const preShell = document.getElementById('cff-boot-shell');
    if (preShell) {
      preShell.remove();
    }
  }, []);

  // Progresso suave orientado pela prontidão real (document.readyState + document.fonts.ready)
  useEffect(() => {
    const startTs = performance.now();
    const minDurationMs = reducedMotion ? 520 : 1450;
    const hardCapMs = reducedMotion ? 950 : 2400;
    let assetsReady = false;
    let rafId = 0;

    const markReady = () => {
      assetsReady = true;
    };

    const fontsPromise =
      typeof document !== 'undefined' && document.fonts && document.fonts.ready
        ? document.fonts.ready
        : Promise.resolve();

    const docPromise =
      typeof document !== 'undefined' && document.readyState === 'complete'
        ? Promise.resolve()
        : new Promise<void>((resolve) => {
            const onLoad = () => {
              window.removeEventListener('load', onLoad);
              resolve();
            };
            window.addEventListener('load', onLoad, { once: true });
            window.setTimeout(() => {
              window.removeEventListener('load', onLoad);
              resolve();
            }, 900);
          });

    void Promise.all([fontsPromise, docPromise]).then(markReady).catch(markReady);

    const skipTimer = window.setTimeout(() => setCanSkip(true), 320);

    const tick = (now: number) => {
      if (doneRef.current) return;
      const elapsed = now - startTs;
      const timeRatio = Math.min(1, elapsed / minDurationMs);
      // Curva easeOutCubic até 92% enquanto aguarda prontidão real, então crava 100%
      const eased = 1 - Math.pow(1 - timeRatio, 3);
      const targetCap = assetsReady ? 100 : 92;
      const nextVal = Math.min(targetCap, Math.round(14 + eased * (targetCap - 14)));
      setProgress(nextVal);

      if ((assetsReady && elapsed >= minDurationMs) || elapsed >= hardCapMs) {
        finishSplash();
        return;
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafId);
      clearTimeout(skipTimer);
    };
  }, [finishSplash, reducedMotion]);

  // Permite pular com tecla após 320ms
  useEffect(() => {
    if (!canSkip) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        finishSplash();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [canSkip, finishSplash]);

  const litSuitCount = Math.min(
    SEVEN_SUITS.length,
    Math.floor((progress / 100) * SEVEN_SUITS.length) + (progress >= 98 ? 1 : 0)
  );

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={language === 'en-US' ? 'Loading Card From Fate' : 'Carregando Card From Fate'}
      onClick={() => {
        if (canSkip) finishSplash();
      }}
      className={`fixed inset-0 z-[220] flex flex-col items-center justify-center overflow-hidden select-none px-4 transition-all duration-500 ${
        isExiting ? 'opacity-0 scale-[1.03] pointer-events-none' : 'opacity-100 scale-100'
      }`}
      style={{
        background:
          'radial-gradient(circle at 50% 44%, rgba(49, 28, 92, 0.55) 0%, rgba(15, 23, 42, 0.96) 46%, #020617 100%)'
      }}
    >
      {/* Brilho orbital de fundo */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute w-[420px] h-[420px] sm:w-[560px] sm:h-[560px] rounded-full opacity-35 blur-3xl"
        style={{
          background:
            'radial-gradient(circle, rgba(251,191,36,0.34) 0%, rgba(168,85,247,0.26) 48%, transparent 72%)'
        }}
      />

      {/* Onda expansiva dourada no clímax (100%) */}
      {isBursting && !reducedMotion && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute w-48 h-48 rounded-full border-2 border-amber-300/90 animate-boot-ring-burst"
        />
      )}

      {/* Emblema Central: Círculo Mágico + Leque de 5 Cartas + Estrela Arcana */}
      <div className="relative w-56 h-56 sm:w-64 sm:h-64 flex items-center justify-center mb-3 sm:mb-4 shrink-0">
        {/* Círculo Mágico Procedural (rotação horária e anti-horária) */}
        <svg
          viewBox="0 0 240 240"
          aria-hidden="true"
          className="absolute inset-0 w-full h-full pointer-events-none"
        >
          <g className="origin-center animate-boot-orbit-cw">
            <circle
              cx="120"
              cy="120"
              r="108"
              fill="none"
              stroke="rgba(251, 191, 36, 0.48)"
              strokeWidth="1.6"
              strokeDasharray="16 8 4 8"
            />
            <circle
              cx="120"
              cy="120"
              r="96"
              fill="none"
              stroke="rgba(192, 132, 252, 0.36)"
              strokeWidth="1"
            />
            {/* Marcadores cardinais rúnicos */}
            {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
              <polygon
                key={deg}
                points="120,7 123,14 120,18 117,14"
                fill={deg % 90 === 0 ? '#fbbf24' : '#c084fc'}
                opacity={deg % 90 === 0 ? 0.9 : 0.65}
                transform={`rotate(${deg} 120 120)`}
              />
            ))}
          </g>

          <g className="origin-center animate-boot-orbit-ccw">
            <circle
              cx="120"
              cy="120"
              r="80"
              fill="none"
              stroke="rgba(251, 191, 36, 0.38)"
              strokeWidth="1.3"
              strokeDasharray="6 6"
            />
            <polygon
              points="120,44 185,157 55,157"
              fill="none"
              stroke="rgba(251, 191, 36, 0.25)"
              strokeWidth="1.2"
            />
            <polygon
              points="120,196 185,83 55,83"
              fill="none"
              stroke="rgba(168, 85, 247, 0.28)"
              strokeWidth="1.2"
            />
          </g>
        </svg>

        {/* Leque flutuante de 5 cartas elementais */}
        <div className="relative flex items-center justify-center z-10">
          {FAN_CARDS.map((card) => (
            <div
              key={card.suit}
              style={{
                transform: `translate(${card.offsetX}px, ${card.offsetY}px) rotate(${card.angle}deg)`,
                animationDelay: `${card.delayMs}ms`
              }}
              className={`absolute w-11 h-16 sm:w-12 sm:h-[4.4rem] border-2 bg-gradient-to-b shadow-[0_8px_22px_rgba(0,0,0,0.8)] flex flex-col items-center justify-between p-1 animate-boot-card-breathe ${card.border}`}
            >
              <span className="ui-num text-slate-100 leading-none self-start">{card.rank}</span>
              <SuitIcon suit={card.suit} size={18} />
              <span className="w-4 h-0.5 bg-amber-300/45" />
            </div>
          ))}

          {/* Estrela Arcana de 4 Pontas (mesmo emblema do ícone oficial do jogo) */}
          <div className="relative z-20 w-16 h-16 sm:w-[4.5rem] sm:h-[4.5rem] bg-slate-950/90 border-2 border-amber-400/90 shadow-[0_0_32px_rgba(251,191,36,0.5)] flex items-center justify-center animate-boot-star-pulse">
            <svg viewBox="0 0 64 64" className="w-11 h-11 sm:w-12 sm:h-12" aria-hidden="true">
              <defs>
                <linearGradient id="cffBootStarGrad" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#fef08a" />
                  <stop offset="50%" stopColor="#f59e0b" />
                  <stop offset="100%" stopColor="#a855f7" />
                </linearGradient>
              </defs>
              <path
                d="M32 4 L38.5 25.5 L60 32 L38.5 38.5 L32 60 L25.5 38.5 L4 32 L25.5 25.5 Z"
                fill="url(#cffBootStarGrad)"
                stroke="#fef9c3"
                strokeWidth="1.5"
              />
              <circle cx="32" cy="32" r="4.5" fill="#ffffff" />
            </svg>
          </div>
        </div>
      </div>

      {/* Título Principal com Brilho Metálico */}
      <div className="relative z-10 text-center mb-3 sm:mb-4">
        <h1 className="font-pixel text-2xl sm:text-4xl md:text-5xl tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-amber-400 to-rose-400 animate-boot-title-shimmer drop-shadow-[0_4px_20px_rgba(251,191,36,0.35)]">
          CARD FROM FATE
        </h1>
        <p className="ui-label text-slate-300/90 tracking-[0.22em] mt-1.5">
          {language === 'en-US'
            ? 'ARCANE POKER DECKBUILDER ROGUELIKE'
            : 'RPG ROGUELIKE DE CARTAS & FEITIÇOS'}
        </p>
      </div>

      {/* 7 Naipes Arcanos que acendem conforme o carregamento avança */}
      <div className="relative z-10 flex items-center justify-center gap-2 sm:gap-2.5 mb-4">
        {SEVEN_SUITS.map((item, idx) => {
          const isLit = idx < litSuitCount;
          return (
            <div
              key={item.suit}
              className={`w-8 h-8 sm:w-9 sm:h-9 border-2 flex items-center justify-center transition-all duration-300 ${
                isLit
                  ? `${item.accent} ${item.glow} scale-110 opacity-100`
                  : 'border-slate-800 bg-slate-950/75 opacity-35 scale-95'
              }`}
            >
              <SuitIcon suit={item.suit} size={18} />
            </div>
          );
        })}
      </div>

      {/* Barra de Progresso Arcana */}
      <div className="relative z-10 w-full max-w-sm sm:max-w-md space-y-1.5">
        <div className="flex items-center justify-between gap-2">
          <span className="ui-body text-amber-200/95 truncate">
            {getLoadingStageLabel(progress, language)}
          </span>
          <span className="ui-num text-amber-300 shrink-0 tabular-nums">{progress}%</span>
        </div>

        <div className="w-full h-3 bg-slate-950/95 border-2 border-amber-500/70 p-0.5 overflow-hidden shadow-[0_0_20px_rgba(245,158,11,0.25)]">
          <div
            className="h-full bg-gradient-to-r from-amber-500 via-yellow-300 to-purple-500 transition-[width] duration-150 ease-out relative overflow-hidden"
            style={{ width: `${progress}%` }}
          >
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-r from-transparent via-white/55 to-transparent animate-boot-bar-glint"
            />
          </div>
        </div>

        <div className="h-5 flex items-center justify-center pt-0.5">
          {canSkip && !isExiting && (
            <span className="ui-label text-slate-400 animate-fade-in">
              {language === 'en-US' ? 'Tap or press Enter to skip' : 'Toque ou pressione Enter para pular'}
            </span>
          )}
        </div>
      </div>
    </div>
  );
};
