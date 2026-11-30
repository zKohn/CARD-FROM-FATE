import React, { useEffect, useRef } from 'react';
import { AnimeCutInInfo } from '../types';
import { sounds } from '../audio/soundSystem';

interface AnimeCutInProps {
  info: AnimeCutInInfo | null;
  onComplete: () => void;
}

export const AnimeCutIn: React.FC<AnimeCutInProps> = ({ info, onComplete }) => {
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  // Duration between 0.8s and 2.0s based on detail level:
  // - Joker Transformations (441, 442, 443, 444): 1800ms (1.8s)
  // - Shonen Burst Awakening: 1600ms (1.6s)
  // - Legendary Attack Combos: 1200ms (1.2s)
  // - Default: 1000ms (1.0s)
  const durationMs =
    info?.durationMs ||
    (info?.theme === 'burst'
      ? 1600
      : info?.title.includes('JOKER')
      ? 1800
      : 1200);

  useEffect(() => {
    if (!info) return;

    sounds.playAnimeCutIn();
    const timer = setTimeout(() => {
      onCompleteRef.current?.();
    }, durationMs);
    return () => clearTimeout(timer);
  }, [info, durationMs]);

  if (!info) return null;

  const getThemeColors = () => {
    switch (info.theme) {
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
      case 'wild':
        return {
          bannerBg: 'from-rose-900 via-red-950 to-slate-950',
          border: 'border-rose-500',
          textGlow: 'text-rose-300 drop-shadow-[0_0_20px_rgba(244,63,94,0.9)]',
          eyeColor: '#f43f5e',
          irisColor: '#fb7185',
          sclera: '#4c0519',
          ribbonColor: 'bg-rose-500/40',
          jokerTitle: 'CHAOTIC JOKER - OLHAR DO CAOS'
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

  return (
    <div className="fixed inset-0 z-50 pointer-events-none flex items-center justify-center overflow-hidden">
      {/* Background Dimmer (snappy fade) */}
      <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm transition-opacity duration-200" />

      {/* Shonen Speedlines */}
      <div
        className="absolute inset-0 opacity-40 animate-speedlines pointer-events-none"
        style={{
          backgroundImage: `repeating-linear-gradient(90deg, transparent, transparent 35px, rgba(255,255,255,0.15) 35px, rgba(255,255,255,0.15) 40px)`,
          backgroundSize: '400px 100%'
        }}
      />

      {/* Speed Energy Ribbons */}
      <div className="absolute top-[24%] left-0 right-0 h-3 overflow-hidden pointer-events-none">
        <div className={`h-full w-full ${theme.ribbonColor} blur-[1px] transform -skew-x-12 animate-pulse`} />
      </div>
      <div className="absolute bottom-[24%] left-0 right-0 h-3 overflow-hidden pointer-events-none">
        <div className={`h-full w-full ${theme.ribbonColor} blur-[1px] transform skew-x-12 animate-pulse`} />
      </div>

      {/* Snappy Anime Slash Banner: enters instantly, holds in center, exits in 0.25s */}
      <div
        style={{ animationDuration: `${durationMs}ms` }}
        className="w-full relative py-6 sm:py-8 overflow-hidden z-20 animate-slash-snappy"
      >
        <div
          className={`w-full bg-gradient-to-r ${theme.bannerBg} border-y-4 ${theme.border} py-4 sm:py-5 px-4 sm:px-12 flex items-center justify-between relative shadow-[0_0_80px_rgba(0,0,0,0.95)]`}
        >
          {/* Laser Cut Edge Highlights */}
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-white to-transparent shadow-[0_0_15px_#fff]" />
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-white to-transparent shadow-[0_0_15px_#fff]" />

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
    </div>
  );
};
