import React, { useEffect, useRef, useState } from 'react';
import { AnimeCutInInfo } from '../types';
import type { AvatarConfig } from '../data/avatars';
import { AnimePortrait } from './AnimePortrait';
import { sounds } from '../audio/soundSystem';

interface AnimeCutInProps {
  info: AnimeCutInInfo | null;
  avatarConfig?: AvatarConfig;
  onMaskLocked?: () => void;
  onComplete: () => void;
}

type CutInStage = 'charge' | 'detonate' | 'reveal' | 'mask_remove' | 'mask_equip' | 'exit';

export const AnimeCutIn: React.FC<AnimeCutInProps> = ({
  info,
  avatarConfig,
  onMaskLocked,
  onComplete
}) => {
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;
  const onMaskLockedRef = useRef(onMaskLocked);
  onMaskLockedRef.current = onMaskLocked;
  const avatarConfigRef = useRef(avatarConfig);
  avatarConfigRef.current = avatarConfig;

  const isExplosion = Boolean(info?.explosion || info?.title.includes('JOKER'));
  const hasMaskSequence = Boolean(isExplosion && info?.jokerForm);
  const durationMs =
    info?.durationMs ||
    (isExplosion
      ? 4200
      : info?.theme === 'burst'
      ? 1600
      : 1200);

  const [stage, setStage] = useState<CutInStage>(isExplosion ? 'charge' : 'reveal');
  const [maskLocked, setMaskLocked] = useState(false);

  useEffect(() => {
    if (!info) return;

    const timers: ReturnType<typeof setTimeout>[] = [];
    const schedule = (fn: () => void, ms: number) => {
      const id = setTimeout(fn, ms);
      timers.push(id);
    };

    setMaskLocked(false);

    if (!isExplosion) {
      setStage('reveal');
      sounds.playAnimeCutIn();
      const exitAt = Math.max(200, durationMs - 240);
      schedule(() => setStage('exit'), exitAt);
      schedule(() => onCompleteRef.current?.(), durationMs);
      return () => timers.forEach(clearTimeout);
    }

    if (!hasMaskSequence) {
      setStage('charge');
      schedule(() => setStage('detonate'), 600);
      schedule(() => setStage('reveal'), 2450);
      schedule(() => setStage('exit'), Math.max(2800, durationMs - 320));
      schedule(() => onCompleteRef.current?.(), durationMs);
      return () => timers.forEach(clearTimeout);
    }

    // Sequência contínua da Transformação Joker (zero piscada de fundo entre etapas):
    // 0ms: Carga -> 600ms: Detonação -> 2450ms: Olhos + Título emergem da luz
    // 3850ms: Crossfade sobreposto para o retrato (retira acessório anterior se existir)
    // +480ms (ou +200ms sem acessório): Máscara desce e sela com anel luminoso (+360ms)
    // +1250ms após início de mask_equip: Fade-out orgânico de 420ms de volta à batalha
    const acc = avatarConfigRef.current?.accessory;
    const hasOldAccessory = Boolean(acc && acc !== 'none' && acc !== 'mask');
    const maskRemoveAt = 3850;
    const maskEquipAt = maskRemoveAt + (hasOldAccessory ? 480 : 200);
    const maskLockAt = maskEquipAt + 420;
    const exitAt = maskEquipAt + 1400;
    const completeAt = exitAt + 420;

    setStage('charge');
    schedule(() => setStage('detonate'), 600);
    schedule(() => setStage('reveal'), 2450);
    schedule(() => {
      setStage('mask_remove');
      if (hasOldAccessory) sounds.playUnequip();
    }, maskRemoveAt);
    schedule(() => setStage('mask_equip'), maskEquipAt);
    schedule(() => {
      setMaskLocked(true);
      sounds.playJokerMaskSeal();
      onMaskLockedRef.current?.();
    }, maskLockAt);
    schedule(() => setStage('exit'), exitAt);
    schedule(() => onCompleteRef.current?.(), completeAt);

    return () => timers.forEach(clearTimeout);
  }, [info, durationMs, isExplosion, hasMaskSequence]);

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

  const isDetonated = isExplosion && stage !== 'charge';
  const showBanner = (!isExplosion && stage !== 'exit') || stage === 'reveal';
  const showMaskStage = hasMaskSequence && (stage === 'mask_remove' || stage === 'mask_equip' || stage === 'exit');
  const isExiting = stage === 'exit';
  const hasOldAccessory = Boolean(
    avatarConfig?.accessory && avatarConfig.accessory !== 'none' && avatarConfig.accessory !== 'mask'
  );

  return (
    <div
      className={`fixed inset-0 z-50 pointer-events-none flex items-center justify-center overflow-hidden animate-joker-overlay-in transition-all ease-in-out ${
        hasMaskSequence ? 'duration-[420ms]' : 'duration-[240ms]'
      } ${isExiting ? 'opacity-0 scale-[1.03]' : 'opacity-100 scale-100'}`}
    >
      {/* Fundo escuro contínuo durante toda a transformação */}
      <div
        className={`absolute inset-0 backdrop-blur-sm transition-colors duration-300 ${
          isExplosion ? 'bg-slate-950/90' : 'bg-slate-950/82'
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

      {/* FASE 2 & 3 (550ms+): DETONAÇÃO SINCRONIZADA DE KI + RECUPERAÇÃO CINÉTICA + ONDAS DE CHOQUE */}
      {isDetonated && (
        <div className="absolute inset-0 pointer-events-none overflow-hidden z-10 animate-joker-impact-slam">
          {/* Ondas de choque cinéticas duplas sincronizadas com a batida (sem clarão branco) */}
          <div className="absolute inset-0 flex items-center justify-center">
            <div
              className="animate-joker-kinetic-ring w-56 h-56 sm:w-80 sm:h-80 rounded-full border-4"
              style={{
                borderColor: theme.eyeColor,
                boxShadow: `0 0 32px ${theme.eyeColor}`
              }}
            />
            <div
              className="animate-joker-kinetic-ring absolute w-48 h-48 sm:w-72 sm:h-72 rounded-full border-2"
              style={{
                borderColor: theme.irisColor,
                animationDelay: '100ms',
                boxShadow: `0 0 24px ${theme.irisColor}`
              }}
            />
          </div>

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
            style={{ animationDelay: '1700ms' }}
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

      {/* Etapa contínua de Retrato & Máscara Joker (sem trocar de modal nem piscar o fundo) */}
      {showMaskStage && info.jokerForm && (
        <div className="relative z-20 animate-joker-stage-enter flex flex-col items-center gap-3 p-5 sm:p-7">
          <div
            className="flex flex-col items-center gap-3 px-6 py-5 bg-slate-950/88 border-2 relative overflow-visible transition-all duration-300"
            style={{
              borderColor: maskLocked ? theme.irisColor : theme.eyeColor,
              boxShadow: maskLocked
                ? `0 0 65px ${theme.eyeColor}, inset 0 0 32px ${theme.eyeColor}55`
                : `0 0 40px ${theme.eyeColor}88`
            }}
          >
            {/* Anel luminoso de selamento no exato instante em que a máscara trava no rosto */}
            {maskLocked && (
              <div
                aria-hidden="true"
                className="animate-joker-mask-lock-ring absolute inset-0 border-4 pointer-events-none"
                style={{
                  borderColor: theme.irisColor,
                  boxShadow: `0 0 36px ${theme.eyeColor}`
                }}
              />
            )}

            <span
              className="ui-label uppercase tracking-widest transition-opacity duration-300"
              style={{ color: theme.irisColor }}
            >
              {stage === 'mask_remove'
                ? hasOldAccessory
                  ? 'LIBERTANDO FORMA ANTERIOR...'
                  : 'CANALIZANDO ENERGIA...'
                : `SELANDO MÁSCARA: ${info.jokerForm}`}
            </span>

            <div
              className="relative p-3 bg-slate-950/90 border transition-all duration-300 overflow-visible"
              style={{
                borderColor: maskLocked ? theme.irisColor : `${theme.eyeColor}88`,
                boxShadow: maskLocked ? `inset 0 0 28px ${theme.eyeColor}66` : undefined
              }}
            >
              <AnimePortrait
                config={avatarConfig}
                size="3xl"
                formOverlay={stage === 'mask_remove' ? 'BASIC' : info.jokerForm}
                maskEquipPhase={stage === 'mask_remove' ? 'remove_old' : 'equip_mask'}
                showEnergyAura={true}
              />

              {/* Estrela de impacto localizada sobre a máscara no instante em que ela trava */}
              {maskLocked && (
                <div
                  aria-hidden="true"
                  className="animate-joker-mask-glint absolute left-[61%] top-[47%] z-30 pointer-events-none"
                >
                  <svg viewBox="0 0 64 64" className="w-16 h-16 sm:w-20 sm:h-20">
                    <polygon
                      points="32,2 37,27 62,32 37,37 32,62 27,37 2,32 27,27"
                      fill="#ffffff"
                      opacity="0.95"
                    />
                    <polygon
                      points="32,10 35,29 54,32 35,35 32,54 29,35 10,32 29,29"
                      fill={theme.irisColor}
                      opacity="0.8"
                    />
                  </svg>
                </div>
              )}
            </div>

            <span className={`ui-subtitle uppercase transition-opacity duration-300 ${theme.textGlow}`}>
              {stage === 'mask_remove'
                ? 'DESPERTAR INICIADO'
                : maskLocked
                  ? 'PODER DO JOKER DESPERTADO'
                  : 'INVOCANDO MÁSCARA...'}
            </span>
          </div>
        </div>
      )}
    </div>
  );
};
