import React, { useEffect, useRef, useState } from 'react';
import { AnimeCutInInfo } from '../types';
import { sounds } from '../audio/soundSystem';

interface AnimeCutInProps {
  info: AnimeCutInInfo | null;
  onComplete: () => void;
}

type CutInStage = 'charge' | 'detonate' | 'reveal';

export const AnimeCutIn: React.FC<AnimeCutInProps> = ({ info, onComplete }) => {
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  const isExplosion = Boolean(info?.explosion || info?.title.includes('JOKER'));
  const durationMs =
    info?.durationMs ||
    (isExplosion
      ? 4200
      : info?.theme === 'burst'
      ? 1600
      : 1200);

  const [stage, setStage] = useState<CutInStage>(isExplosion ? 'charge' : 'reveal');

  useEffect(() => {
    if (!info) return;

    if (!isExplosion) {
      setStage('reveal');
      sounds.playAnimeCutIn();
      const timer = setTimeout(() => {
        onCompleteRef.current?.();
      }, durationMs);
      return () => clearTimeout(timer);
    }

    // Sequência cronometrada com parte central de luz >= 2s (600ms -> 2650ms = 2.05s):
    // 0ms: Carga de Ki -> 600ms: Detonação + Luz Central -> 2650ms: Luz se desdobra na revelação -> 4200ms: Fim
    setStage('charge');
    const detonateTimer = setTimeout(() => setStage('detonate'), 600);
    const revealTimer = setTimeout(() => setStage('reveal'), 2650);
    const completeTimer = setTimeout(() => {
      onCompleteRef.current?.();
    }, durationMs);

    return () => {
      clearTimeout(detonateTimer);
      clearTimeout(revealTimer);
      clearTimeout(completeTimer);
    };
  }, [info, durationMs, isExplosion]);

  if (!info) return null;

  const getThemeColors = () => {
    switch (info.theme) {
      case 'elemental':
        return {
          bannerBg: 'from-emerald-800 via-cyan-950 to-slate-950',
          border: 'border-emerald-400',
          textGlow: 'text-emerald-200 drop-shadow-[0_0_20px_rgba(16,185,129,0.95)]',
          eyeColor: '#10b981',
          irisColor: '#38bdf8',
          sclera: '#022c22',
          ribbonColor: 'bg-emerald-400/40',
          jokerTitle: 'ELEMENTAL JOKER - OLHAR PRIMORDIAL'
        };
      case 'shadow':
        return {
          bannerBg: 'from-purple-900 via-indigo-950 to-slate-950',
          border: 'border-purple-500',
          textGlow: 'text-purple-300 drop-shadow-[0_0_20px_rgba(168,85,247,0.9)]',
          eyeColor: '#a855f7',
          irisColor: '#c084fc',
          sclera: '#1e1b4b',
          ribbonColor: 'bg-purple-500/40',
          jokerTitle: 'SHADOW JOKER - OLHAR DAS SOMBRAS'
        };
      case 'light':
        return {
          bannerBg: 'from-amber-600 via-yellow-950 to-slate-950',
          border: 'border-amber-400',
          textGlow: 'text-amber-200 drop-shadow-[0_0_20px_rgba(251,191,36,0.9)]',
          eyeColor: '#f59e0b',
          irisColor: '#fde047',
          sclera: '#451a03',
          ribbonColor: 'bg-amber-400/40',
          jokerTitle: 'LIGHT JOKER - OLHAR DIVINO'
        };
      case 'void':
        return {
          bannerBg: 'from-indigo-900 via-blue-950 to-slate-950',
          border: 'border-indigo-400',
          textGlow: 'text-indigo-300 drop-shadow-[0_0_20px_rgba(99,102,241,0.9)]',
          eyeColor: '#6366f1',
          irisColor: '#38bdf8',
          sclera: '#0f172a',
          ribbonColor: 'bg-indigo-500/40',
          jokerTitle: 'VOID JOKER - OLHAR DO VAZIO'
        };
      case 'burst':
        return {
          bannerBg: 'from-cyan-900 via-blue-950 to-slate-950',
          border: 'border-cyan-400',
          textGlow: 'text-cyan-200 drop-shadow-[0_0_25px_rgba(6,182,212,0.95)]',
          eyeColor: '#06b6d4',
          irisColor: '#67e8f9',
          sclera: '#082f49',
          ribbonColor: 'bg-cyan-400/40',
          jokerTitle: 'DESPERTAR SHONEN'
        };
      default:
        return {
          bannerBg: 'from-emerald-900 via-slate-900 to-slate-950',
          border: 'border-emerald-400',
          textGlow: 'text-emerald-200 drop-shadow-[0_0_20px_rgba(16,185,129,0.9)]',
          eyeColor: '#10b981',
          irisColor: '#34d399',
          sclera: '#022c22',
          ribbonColor: 'bg-emerald-500/40',
          jokerTitle: 'MAGO GUERREIRO'
        };
    }
  };

  const theme = getThemeColors();

  const sparkAngles = [0, 22.5, 45, 67.5, 90, 112.5, 135, 157.5, 180, 202.5, 225, 247.5, 270, 292.5, 315, 337.5];

  const isDetonated = isExplosion && (stage === 'detonate' || stage === 'reveal');
  const showBanner = !isExplosion || stage === 'reveal';

  return (
    <div className="fixed inset-0 z-50 pointer-events-none flex items-center justify-center overflow-hidden">
      {/* Fundo escuro contrastante para destacar luz e aura */}
      <div
        className={`absolute inset-0 backdrop-blur-sm transition-colors duration-200 ${
          isExplosion ? 'bg-slate-950/88' : 'bg-slate-950/82'
        }`}
      />

      {/* FASE 1 (0ms - 550ms): CONCENTRAÇÃO & IMPLOSÃO DE KI NO CENTRO */}
      {isExplosion && stage === 'charge' && (
        <div className="absolute inset-0 pointer-events-none flex items-center justify-center z-10">
          {/* Halo de sucção */}
          <div
            className="animate-ki-ring-shrink w-64 h-64 sm:w-80 sm:h-80 rounded-full border-4 flex items-center justify-center"
            style={{
              borderColor: theme.irisColor,
              boxShadow: `0 0 40px ${theme.eyeColor}, inset 0 0 35px ${theme.irisColor}`
            }}
          />

          {/* Raios convergindo PARA O CENTRO durante a carga */}
          <div className="absolute inset-0 flex items-center justify-center">
            {sparkAngles.map((deg, idx) => (
              <div
                key={`in-${deg}`}
                style={
                  {
                    '--spark-angle': `${deg}deg`,
                    animationDelay: `${(idx % 4) * 45}ms`,
                    background: `linear-gradient(to bottom, transparent, ${idx % 2 === 0 ? '#ffffff' : theme.irisColor})`
                  } as React.CSSProperties
                }
                className="animate-ki-inward opacity-0 absolute w-1 sm:w-1.5 h-16 sm:h-24 rounded-full"
              />
            ))}
          </div>

          {/* Esfera de energia comprimindo até o ponto crítico (550ms) */}
          <div
            className="animate-ki-charge-implode absolute w-32 h-32 sm:w-44 sm:h-44 rounded-full blur-[1px]"
            style={{
              background: `radial-gradient(circle, #ffffff 20%, ${theme.irisColor} 55%, ${theme.eyeColor} 85%, transparent 100%)`,
              boxShadow: `0 0 65px 20px ${theme.irisColor}`
            }}
          />
        </div>
      )}

      {/* FASE 2 & 3 (550ms+): DETONAÇÃO SINCRONIZADA DE KI + RAIOS + ONDAS DE CHOQUE */}
      {isDetonated && (
        <div className="absolute inset-0 pointer-events-none overflow-hidden z-10">
          {/* Clarão instantâneo de impacto (0ms relativo a 550ms) */}
          <div
            className="animate-joker-flash absolute inset-0"
            style={{
              background: `radial-gradient(circle at center, #ffffff 0%, ${theme.irisColor} 40%, transparent 78%)`
            }}
          />

          {/* Pilar vertical de Ki centralizado (estilo Dragon Ball) */}
          <div className="absolute inset-0 flex items-center justify-center">
            <div
              className="animate-ki-pillar w-56 sm:w-96 h-full blur-[3px]"
              style={{
                background: `linear-gradient(to top, transparent 0%, ${theme.eyeColor} 20%, ${theme.irisColor} 50%, ${theme.eyeColor} 80%, transparent 100%)`,
                boxShadow: `0 0 90px 30px ${theme.eyeColor}`
              }}
            />
            <div
              className="animate-ki-pillar absolute w-20 sm:w-36 h-full"
              style={{
                background: `linear-gradient(to top, transparent 0%, #ffffff 35%, #ffffff 65%, transparent 100%)`
              }}
            />
          </div>

          {/* Supernova radial perfeitamente centralizada */}
          <div className="absolute inset-0 flex items-center justify-center">
            <div
              className="animate-ki-core-burst w-44 h-44 sm:w-64 sm:h-64 rounded-full blur-[2px]"
              style={{
                background: `radial-gradient(circle, #ffffff 15%, ${theme.irisColor} 45%, ${theme.eyeColor} 78%, transparent 100%)`
              }}
            />
          </div>

          {/* Estrela de impacto anamórfica (4 pontas estilo anime) */}
          <div className="absolute inset-0 flex items-center justify-center">
            <svg viewBox="0 0 200 200" className="animate-ki-star-flare w-72 h-72 sm:w-96 sm:h-96">
              <polygon
                points="100,4 114,86 196,100 114,114 100,196 86,114 4,100 86,86"
                fill="#ffffff"
                opacity="0.95"
              />
              <polygon
                points="100,24 109,91 176,100 109,109 100,176 91,109 24,100 91,91"
                fill={theme.irisColor}
                opacity="0.7"
              />
            </svg>
          </div>

          {/* 4 Anéis de Choque perfeitamente centralizados ao longo dos 2.15s centrais */}
          {[0, 320, 720, 1200].map((delayMs, idx) => (
            <div key={delayMs} className="absolute inset-0 flex items-center justify-center">
              <div
                style={{
                  animationDelay: `${delayMs}ms`,
                  borderColor: idx === 0 ? '#ffffff' : theme.irisColor,
                  boxShadow: `0 0 35px ${theme.eyeColor}, inset 0 0 25px ${theme.irisColor}`
                }}
                className="animate-ki-shock-ring opacity-0 w-44 h-44 sm:w-64 sm:h-64 rounded-full border-[5px]"
              />
            </div>
          ))}

          {/* 16 Raios de energia em duas ondas sincronizadas nos primeiros 1.2s da detonação */}
          {[0, 520, 1080].map((waveDelay) => (
            <div key={waveDelay} className="absolute inset-0 flex items-center justify-center">
              {sparkAngles.map((deg, idx) => (
                <div
                  key={`out-${waveDelay}-${deg}`}
                  style={
                    {
                      '--spark-angle': `${deg}deg`,
                      animationDelay: `${waveDelay + (idx % 2 === 0 ? 0 : 65)}ms`,
                      background: `linear-gradient(to top, transparent, ${idx % 2 === 0 ? '#ffffff' : theme.irisColor}, ${theme.eyeColor})`,
                      boxShadow: `0 0 12px ${theme.irisColor}`
                    } as React.CSSProperties
                  }
                  className="animate-ki-spark-ray opacity-0 absolute w-1.5 sm:w-2 h-20 sm:h-28 rounded-full"
                />
              ))}
            </div>
          ))}

          {/* Halo horizontal de transição (ao fim dos 2s centrais, a luz vertical se abre em horizonte luminoso) */}
          <div
            style={{ animationDelay: '1850ms' }}
            className="animate-ki-horizon-bloom opacity-0 absolute inset-0 flex items-center justify-center pointer-events-none"
          >
            <div
              className="w-full h-44 sm:h-56 blur-2xl"
              style={{
                background: `radial-gradient(ellipse at center, #ffffff 0%, ${theme.irisColor} 40%, ${theme.eyeColor} 68%, transparent 90%)`
              }}
            />
          </div>

          {/* Descargas elétricas Super Saiyajin (raios SVG ao redor da coluna de energia) */}
          <svg
            viewBox="0 0 400 300"
            className="absolute inset-0 w-full h-full opacity-90 animate-pulse"
            preserveAspectRatio="xMidYMid slice"
          >
            <polyline
              points="155,10 135,65 160,95 125,165 150,205 130,285"
              fill="none"
              stroke="#ffffff"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <polyline
              points="245,15 268,70 238,115 272,175 245,225 265,290"
              fill="none"
              stroke={theme.irisColor}
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      )}

      {/* Shonen Speedlines (suaves já na detonação para fluir sem corte abrupto até o final) */}
      {(isDetonated || !isExplosion) && (
        <div
          className="absolute inset-0 opacity-35 animate-speedlines pointer-events-none animate-fade-in"
          style={{
            backgroundImage: `repeating-linear-gradient(90deg, transparent, transparent 35px, rgba(255,255,255,0.14) 35px, rgba(255,255,255,0.14) 40px)`,
            backgroundSize: '400px 100%'
          }}
        />
      )}

      {/* Energy Ribbons apenas nos cortes rápidos normais (sem "bandagem" na transformação Joker) */}
      {!isExplosion && (
        <>
          <div className="absolute top-[24%] left-0 right-0 h-3 overflow-hidden pointer-events-none">
            <div className={`h-full w-full ${theme.ribbonColor} blur-[1px] transform -skew-x-12 animate-pulse`} />
          </div>
          <div className="absolute bottom-[24%] left-0 right-0 h-3 overflow-hidden pointer-events-none">
            <div className={`h-full w-full ${theme.ribbonColor} blur-[1px] transform skew-x-12 animate-pulse`} />
          </div>
        </>
      )}

      {/* Revelação: na Transformação Joker emerge de dentro da própria luz (sem bandagem opaca deslizando) */}
      {showBanner && (
        <div
          style={isExplosion ? undefined : { animationDuration: `${durationMs}ms` }}
          className={`w-full relative z-20 ${
            isExplosion
              ? 'animate-joker-light-emerge flex items-center justify-center px-4'
              : 'py-6 sm:py-8 overflow-hidden animate-slash-snappy'
          }`}
        >
        <div
          className={
            isExplosion
              ? 'w-full max-w-4xl py-5 sm:py-6 px-6 sm:px-10 rounded-full flex flex-col sm:flex-row items-center justify-center sm:justify-between gap-4 sm:gap-8 relative'
              : `w-full bg-gradient-to-r ${theme.bannerBg} border-y-4 ${theme.border} py-4 sm:py-5 px-4 sm:px-12 flex items-center justify-between relative shadow-[0_0_80px_rgba(0,0,0,0.95)]`
          }
          style={
            isExplosion
              ? {
                  background: `radial-gradient(ellipse at center, rgba(2,6,23,0.72) 0%, rgba(2,6,23,0.42) 60%, transparent 92%)`
                }
              : undefined
          }
        >
          {/* Laser Cut Edge Highlights apenas no banner slash normal */}
          {!isExplosion && (
            <>
              <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-white to-transparent shadow-[0_0_15px_#fff]" />
              <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-white to-transparent shadow-[0_0_15px_#fff]" />
            </>
          )}

          {/* Left: JOKER EYES WITH PHYSICAL EYELID BLINKING */}
          <div className="flex items-center gap-4 sm:gap-8 z-10">
            <div className="relative w-28 sm:w-40 h-18 sm:h-22 flex items-center justify-center shrink-0">
              {/* Eye Glow aura */}
              <div
                className="absolute inset-0 rounded-full blur-md opacity-70 animate-pulse"
                style={{ backgroundColor: theme.irisColor }}
              />

              {/* High-Fidelity SVG Anime Eyes with True Mechanical Eyelid Blinking */}
              <svg viewBox="0 0 140 50" className="w-full h-full drop-shadow-[0_0_15px_currentColor]">
                <defs>
                  {/* Clip path for Left Eye */}
                  <clipPath id="leftEyeClip">
                    <path d="M 5,25 Q 35,5 65,25 Q 35,42 5,25 Z" />
                  </clipPath>
                  {/* Clip path for Right Eye */}
                  <clipPath id="rightEyeClip">
                    <path d="M 75,25 Q 105,5 135,25 Q 105,42 75,25 Z" />
                  </clipPath>
                </defs>

                {/* --- LEFT JOKER EYE --- */}
                <g>
                  {/* Sclera / Background */}
                  <path
                    d="M 5,25 Q 35,5 65,25 Q 35,42 5,25 Z"
                    fill={theme.sclera}
                    stroke="#ffffff"
                    strokeWidth="2"
                  />

                  {/* Iris & Pupil (Clipped inside eye) */}
                  <g clipPath="url(#leftEyeClip)">
                    <ellipse cx="40" cy="25" rx="10" ry="12" fill={theme.irisColor} />
                    <circle cx="40" cy="25" r="5" fill="#020617" />
                    {/* Shonen Gleam Highlights */}
                    <circle cx="37" cy="21" r="2.5" fill="#ffffff" />
                    <circle cx="43" cy="28" r="1.5" fill="#ffffff" />

                    {/* PHYSICAL UPPER EYELID BLINKING DOWN */}
                    <rect
                      x="0"
                      y="0"
                      width="70"
                      height="26"
                      fill="#020617"
                      className="animate-eyelid-blink-top"
                    />
                    {/* PHYSICAL LOWER EYELID BLINKING UP */}
                    <rect
                      x="0"
                      y="24"
                      width="70"
                      height="26"
                      fill="#020617"
                      className="animate-eyelid-blink-bottom"
                    />
                  </g>

                  {/* Top Sharp Anime Eyebrow / Eyelash */}
                  <path
                    d="M 3,25 Q 33,2 67,23"
                    fill="none"
                    stroke="#ffffff"
                    strokeWidth="4"
                    strokeLinecap="round"
                  />
                  {/* Joker Eye Slit Accent */}
                  <path
                    d="M 64,22 L 70,18"
                    fill="none"
                    stroke={theme.irisColor}
                    strokeWidth="2.5"
                  />
                </g>

                {/* --- RIGHT JOKER EYE --- */}
                <g>
                  {/* Sclera / Background */}
                  <path
                    d="M 75,25 Q 105,5 135,25 Q 105,42 75,25 Z"
                    fill={theme.sclera}
                    stroke="#ffffff"
                    strokeWidth="2"
                  />

                  {/* Iris & Pupil (Clipped inside eye) */}
                  <g clipPath="url(#rightEyeClip)">
                    <ellipse cx="100" cy="25" rx="10" ry="12" fill={theme.irisColor} />
                    <circle cx="100" cy="25" r="5" fill="#020617" />
                    {/* Shonen Gleam Highlights */}
                    <circle cx="97" cy="21" r="2.5" fill="#ffffff" />
                    <circle cx="103" cy="28" r="1.5" fill="#ffffff" />

                    {/* PHYSICAL UPPER EYELID BLINKING DOWN */}
                    <rect
                      x="70"
                      y="0"
                      width="70"
                      height="26"
                      fill="#020617"
                      className="animate-eyelid-blink-top"
                    />
                    {/* PHYSICAL LOWER EYELID BLINKING UP */}
                    <rect
                      x="70"
                      y="24"
                      width="70"
                      height="26"
                      fill="#020617"
                      className="animate-eyelid-blink-bottom"
                    />
                  </g>

                  {/* Top Sharp Anime Eyebrow / Eyelash */}
                  <path
                    d="M 73,23 Q 107,2 137,25"
                    fill="none"
                    stroke="#ffffff"
                    strokeWidth="4"
                    strokeLinecap="round"
                  />
                  {/* Joker Eye Slit Accent */}
                  <path
                    d="M 76,22 L 70,18"
                    fill="none"
                    stroke={theme.irisColor}
                    strokeWidth="2.5"
                  />
                </g>
              </svg>
            </div>

            {/* Kanji & Attack / Joker Name */}
            <div className="flex flex-col">
              <span className="font-header font-black text-2xl sm:text-4xl tracking-widest text-white drop-shadow-[0_0_15px_rgba(255,255,255,0.8)]">
                {info.kanji}
              </span>
              <span className={`font-header font-black text-xl sm:text-3xl uppercase tracking-wider ${theme.textGlow}`}>
                {info.title}
              </span>
              <span className="font-body text-xs sm:text-sm text-slate-300 font-bold uppercase tracking-widest mt-0.5">
                {info.subtitle}
              </span>
            </div>
          </div>

          {/* Action Callout Stamp */}
          <div className="hidden md:flex flex-col items-end z-10">
            <div className="border-2 border-white/80 bg-slate-950/90 px-4 py-1.5 rounded-xl transform rotate-2 shadow-xl">
              <span className="font-pixel text-xs sm:text-sm text-amber-400 font-black tracking-wider animate-pulse">
                ★ {theme.jokerTitle} ★
              </span>
            </div>
          </div>
        </div>
        </div>
      )}
    </div>
  );
};
