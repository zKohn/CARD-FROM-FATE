import React from 'react';
import { FormType, EquipmentRarity } from '../types';
import { AvatarConfig } from '../data/avatars';
import { AnimePortrait } from './AnimePortrait';

interface AvatarMageProps {
  form: FormType;
  isBurstActive: boolean;
  hasTransformed?: boolean;
  size?: 'small' | 'medium' | 'large';
  isRecoiling?: boolean;
  config?: AvatarConfig;
  grimoireRarity?: EquipmentRarity;
  showEnergyAura?: boolean;
}

export const AvatarMage: React.FC<AvatarMageProps> = ({
  form,
  isBurstActive,
  size = 'medium',
  isRecoiling = false,
  config,
  grimoireRarity,
  showEnergyAura
}) => {
  // REGRA DE ENERGIA KI: Só aparece com Grimório Épico, Lendário ou Superior
  const isEpicOrHigher =
    grimoireRarity === 'epic' ||
    grimoireRarity === 'legendary' ||
    grimoireRarity === 'unique';
  const hasEnergy = showEnergyAura !== undefined ? showEnergyAura : isEpicOrHigher;

  const getKiGlow = () => {
    switch (config?.elementAura) {
      case 'fire':
        return 'from-red-600 via-orange-500 to-amber-400 shadow-[0_0_25px_rgba(239,68,68,0.85)]';
      case 'water':
        return 'from-cyan-500 via-sky-400 to-blue-600 shadow-[0_0_25px_rgba(2,132,199,0.85)]';
      case 'earth':
        return 'from-emerald-500 via-green-400 to-teal-600 shadow-[0_0_25px_rgba(22,163,74,0.85)]';
      case 'air':
        return 'from-teal-500 via-emerald-400 to-cyan-500 shadow-[0_0_25px_rgba(13,148,136,0.85)]';
      case 'light':
        return 'from-amber-400 via-yellow-300 to-amber-500 shadow-[0_0_25px_rgba(234,179,8,0.85)]';
      case 'shadow':
        return 'from-purple-600 via-violet-500 to-fuchsia-600 shadow-[0_0_25px_rgba(124,58,237,0.85)]';
      case 'void':
        return 'from-indigo-600 via-blue-500 to-cyan-400 shadow-[0_0_25px_rgba(79,70,229,0.85)]';
      case 'chaos':
        return 'from-rose-600 via-pink-500 to-amber-500 shadow-[0_0_25px_rgba(225,29,72,0.85)]';
      case 'none':
      default:
        return 'from-amber-400 via-orange-500 to-cyan-400 shadow-[0_0_20px_rgba(251,191,36,0.7)]';
    }
  };
  const getAvatarContent = () => {
    switch (form) {
      case 'SHADOW JOKER':
        return {
          name: 'Sombra Monarca',
          border: 'border-purple-500 shadow-[0_0_20px_rgba(168,85,247,0.7)]',
          bg: 'bg-gradient-to-b from-slate-900 to-slate-950',
          aura: 'ring-2 ring-purple-400',
          badgeText: 'SOMBRAS',
          badgeBg: 'bg-purple-950 text-purple-300 border-purple-800'
        };
      case 'LIGHT JOKER':
        return {
          name: 'Paladino Solar',
          border: 'border-amber-400 shadow-[0_0_20px_rgba(251,191,36,0.7)]',
          bg: 'bg-gradient-to-b from-slate-900 to-slate-950',
          aura: 'ring-2 ring-amber-300',
          badgeText: 'LUZ SAGRADA',
          badgeBg: 'bg-amber-950 text-amber-300 border-amber-800'
        };
      case 'VOID JOKER':
        return {
          name: 'Arauto do Vazio',
          border: 'border-indigo-400 shadow-[0_0_20px_rgba(99,102,241,0.7)]',
          bg: 'bg-gradient-to-b from-slate-900 to-slate-950',
          aura: 'ring-2 ring-cyan-400',
          badgeText: 'VAZIO',
          badgeBg: 'bg-indigo-950 text-cyan-300 border-indigo-800'
        };
      case 'WILD JOKER':
        return {
          name: 'Coringa do Caos',
          border: 'border-rose-500 shadow-[0_0_25px_rgba(244,63,94,0.8)] animate-pulse',
          bg: 'bg-gradient-to-b from-slate-900 to-slate-950',
          aura: 'ring-2 ring-rose-500',
          badgeText: 'CAOS SELVAGEM',
          badgeBg: 'bg-rose-950 text-rose-300 border-rose-800'
        };
      case 'BASIC':
      default:
        return {
          name: 'Mago Guerreiro',
          border: 'border-emerald-500 shadow-[0_0_15px_rgba(16,185,129,0.5)]',
          bg: 'bg-gradient-to-b from-slate-900 to-slate-950',
          aura: 'ring-1 ring-emerald-400',
          badgeText: 'BÁSICO',
          badgeBg: 'bg-slate-950 text-emerald-400 border-slate-800'
        };
    }
  };

  const current = getAvatarContent();

  const containerSizes = {
    small: 'w-12 h-12',
    medium: 'w-16 h-16 sm:w-20 sm:h-20',
    large: 'w-24 h-24 sm:w-28 sm:h-28'
  }[size];

  const pixelSizeMap: Record<'small' | 'medium' | 'large', 'sm' | 'md' | 'xl'> = {
    small: 'sm',
    medium: 'md',
    large: 'xl'
  };

  return (
    <div className="relative group">
      {/* Energia Ki Extravagante Estilo Dragon Ball (Desbloqueado com Grimório Épico+) */}
      {hasEnergy && (
        <div
          className={`absolute -inset-2 rounded-2xl bg-gradient-to-t ${getKiGlow()} animate-pulse opacity-75 blur-xs pointer-events-none transition-all duration-500`}
        />
      )}

      {/* Burst Flaming Aura */}
      {isBurstActive && (
        <div className="absolute -inset-2.5 rounded-3xl bg-gradient-to-r from-amber-400 via-rose-500 to-cyan-400 animate-spin opacity-90 blur-sm pointer-events-none" />
      )}

      {/* Main Avatar Box with Pixel Art */}
      <div
        className={`${containerSizes} rounded-2xl ${current.bg} border-2 ${current.border} ${current.aura} ${
          isRecoiling ? 'animate-recoil ring-4 ring-rose-500' : ''
        } flex flex-col items-center justify-between p-1 relative overflow-hidden transition-all duration-300 shadow-xl`}
      >
        {/* Pixel Art Mage Avatar */}
        <div className="flex-1 flex items-center justify-center filter drop-shadow select-none transform group-hover:scale-105 transition-transform">
          <AnimePortrait
            config={config}
            size={pixelSizeMap[size]}
            formOverlay={form}
            isBurstActive={isBurstActive}
            grimoireRarity={grimoireRarity}
            showEnergyAura={showEnergyAura}
          />
        </div>

        {/* Form Mini Badge at Bottom */}
        <div className={`w-full ${current.badgeBg} py-0.5 text-center rounded border-t shrink-0 shadow-sm`}>
          <span className="text-[8px] font-pixel font-bold block truncate px-1">
            {current.badgeText}
          </span>
        </div>
      </div>
    </div>
  );
};
