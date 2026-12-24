import React from 'react';
import { AvatarConfig } from '../data/avatars';
import { FormType, EquipmentRarity } from '../types';
import { KiAuraCanvas } from './KiAuraCanvas';
import { PixelAvatar } from './PixelAvatar';

export interface AnimePortraitProps {
  config?: AvatarConfig;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl' | '3xl' | 'fill';
  className?: string;
  isBurstActive?: boolean;
  formOverlay?: FormType;
  isRecoiling?: boolean;
  grimoireRarity?: EquipmentRarity;
  showEnergyAura?: boolean;
  overrideAccessory?: AvatarConfig['accessory'];
  maskEquipPhase?: 'remove_old' | 'equip_mask';
  combatAnim?: 'idle' | 'casting' | 'hit' | 'talking';
}

const SIZE_CLASSES: Record<NonNullable<AnimePortraitProps['size']>, string> = {
  xs: 'w-6 h-6',
  sm: 'w-8 h-8',
  md: 'w-12 h-12 sm:w-14 sm:h-14',
  lg: 'w-16 h-16 sm:w-20 sm:h-20',
  xl: 'w-24 h-24 sm:w-28 sm:h-28',
  '2xl': 'w-32 h-32 sm:w-40 sm:h-40',
  '3xl': 'w-44 h-44 sm:w-52 sm:h-52',
  fill: 'w-full h-full'
};

export const AnimePortrait: React.FC<AnimePortraitProps> = (props) => {
  const {
    config,
    size = 'md',
    className = '',
    isBurstActive = false,
    formOverlay,
    isRecoiling = false,
    grimoireRarity,
    showEnergyAura
  } = props;

  const isEpicOrHigher =
    grimoireRarity === 'epic' ||
    grimoireRarity === 'legendary' ||
    grimoireRarity === 'unique';
  const hasEnergy = showEnergyAura !== undefined ? showEnergyAura : isEpicOrHigher;
  const isJokerForm = Boolean(formOverlay && formOverlay !== 'BASIC');
  const showKi = Boolean(hasEnergy && (isJokerForm || (config && config.elementAura !== 'none')));

  return (
    <div
      className={`relative inline-block select-none ${SIZE_CLASSES[size]} ${className} ${
        isRecoiling ? 'animate-recoil ring-2 ring-rose-500' : ''
      }`}
    >
      {/* Aura Ki Traseira (Grimório Épico+ ou Modo Prévia) */}
      {showKi && (
        <KiAuraCanvas
          elementAura={config?.elementAura ?? 'none'}
          formOverlay={formOverlay}
          layer="back"
        />
      )}

      {/* Overdrive de Burst */}
      {isBurstActive && (
        <div className="absolute -inset-2 rounded-2xl bg-gradient-to-r from-amber-400 via-rose-500 to-cyan-400 animate-spin opacity-80 blur-sm pointer-events-none" />
      )}

      {/* Base Visual PixelAvatar */}
      <div className="relative z-10 w-full h-full">
        <PixelAvatar {...props} size="fill" className="w-full h-full" />
      </div>

      {/* Aura Ki Frontal (Faíscas & Descargas Elétricas) */}
      {showKi && (
        <KiAuraCanvas
          elementAura={config?.elementAura ?? 'none'}
          formOverlay={formOverlay}
          layer="front"
        />
      )}
    </div>
  );
};
