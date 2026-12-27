import React, { useEffect, useState } from 'react';
import { ArenaWeatherRule, getArenaWeatherDisplay } from '../data/arenaWeather';
import { AppLanguage } from '../i18n/translations';
import { SuitIcon } from './SuitIcon';

export interface FloorTransitionBannerInfo {
  id: string;
  floorLabel: string;
  environmentName: string;
  dungeonName: string;
  weather: ArenaWeatherRule;
}

interface FloorTransitionBannerProps {
  banner: FloorTransitionBannerInfo | null;
  language: AppLanguage;
  reducedMotion?: boolean;
  onDone: () => void;
}

/**
 * Vinheta cinematográfica curta (~1.3s) exibida ao avançar de andar nas expedições,
 * Torre Infinita ou Desafio Diário. Não bloqueia o jogo e aceita clique para dispensar.
 */
export const FloorTransitionBanner: React.FC<FloorTransitionBannerProps> = ({
  banner,
  language,
  reducedMotion = false,
  onDone
}) => {
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    if (!banner) return;
    setExiting(false);
    const showMs = reducedMotion ? 650 : 1200;
    const fadeMs = reducedMotion ? 160 : 320;
    const t1 = window.setTimeout(() => setExiting(true), showMs);
    const t2 = window.setTimeout(() => onDone(), showMs + fadeMs);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [banner, reducedMotion, onDone]);

  if (!banner) return null;

  const weatherDisplay = getArenaWeatherDisplay(banner.weather, language);

  return (
    <div
      role="status"
      aria-live="polite"
      onClick={onDone}
      className={`fixed inset-x-0 top-1/2 -translate-y-1/2 z-[120] flex items-center justify-center pointer-events-auto cursor-pointer px-4 transition-all duration-300 ${
        exiting ? 'opacity-0 scale-95 pointer-events-none' : 'opacity-100 scale-100'
      }`}
    >
      <div className="relative w-full max-w-2xl bg-slate-950/92 border-y-2 border-amber-400/90 shadow-[0_0_50px_rgba(0,0,0,0.92)] px-6 py-4 text-center overflow-hidden">
        {/* Linha luminosa decorativa */}
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r from-transparent via-amber-300 to-transparent"
        />
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-0.5 bg-gradient-to-r from-transparent via-purple-400 to-transparent"
        />

        <div className="ui-label text-amber-400 tracking-[0.22em] uppercase">
          {banner.dungeonName} • {banner.floorLabel}
        </div>
        <h2 className="font-pixel text-lg sm:text-2xl text-slate-100 mt-1.5 drop-shadow-[0_2px_10px_rgba(251,191,36,0.35)]">
          {banner.environmentName}
        </h2>

        <div className="mt-2.5 inline-flex items-center gap-2 px-3 py-1 border bg-slate-900/90 border-slate-700/90">
          <SuitIcon suit={banner.weather.accentSuit} size={15} />
          <span className="ui-label text-amber-200">{weatherDisplay.name}:</span>
          <span className="ui-body text-slate-200">{weatherDisplay.shortRule}</span>
        </div>
      </div>
    </div>
  );
};
