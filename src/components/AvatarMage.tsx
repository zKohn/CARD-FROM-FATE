import React from 'react';
import { FormType, EquipmentRarity, PortraitFrameId } from '../types';
import { AvatarConfig } from '../data/avatars';
import { getPortraitFrameStyle } from '../data/cosmeticsAndEasterEggs';
import { AnimePortrait } from './AnimePortrait';
import { getAscendedFormVisuals } from '../utils/combatHelpers';

interface AvatarMageProps {
  form: FormType;
  isBurstActive: boolean;
  hasTransformed?: boolean;
  size?: 'small' | 'medium' | 'large';
  isRecoiling?: boolean;
  config?: AvatarConfig;
  grimoireRarity?: EquipmentRarity;
  showEnergyAura?: boolean;
  reactiveExpression?: AvatarConfig['expression'];
  combatAnim?: 'idle' | 'casting' | 'hit' | 'talking';
  portraitFrame?: PortraitFrameId;
}

export const AvatarMage: React.FC<AvatarMageProps> = ({
  form,
  isBurstActive,
  size = 'medium',
  isRecoiling = false,
  config,
  grimoireRarity,
  showEnergyAura,
  reactiveExpression,
  combatAnim = 'idle',
  portraitFrame = 'classic'
}) => {
  const frameStyle = getPortraitFrameStyle(portraitFrame);
  const effectiveConfig =
    config && reactiveExpression ? { ...config, expression: reactiveExpression } : config;
  // REGRA DE ENERGIA KI: Aparece com Grimório Épico+ OU sempre que o jogador estiver Ascendido em Joker
  const isEpicOrHigher =
    grimoireRarity === 'epic' ||
    grimoireRarity === 'legendary' ||
    grimoireRarity === 'unique';
  const visuals = getAscendedFormVisuals(form);
  const hasEnergy = showEnergyAura !== undefined ? showEnergyAura : isEpicOrHigher || visuals.isAscended;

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
      case 'joker_elemental':
        return 'from-emerald-400 via-teal-300 to-amber-300 shadow-[0_0_25px_rgba(16,185,129,0.85)]';
      case 'joker_shadow':
        return 'from-purple-600 via-fuchsia-500 to-indigo-600 shadow-[0_0_25px_rgba(168,85,247,0.85)]';
      case 'joker_light':
        return 'from-amber-400 via-yellow-300 to-amber-500 shadow-[0_0_25px_rgba(251,191,36,0.85)]';
      case 'joker_void':
        return 'from-indigo-600 via-blue-500 to-cyan-400 shadow-[0_0_25px_rgba(99,102,241,0.85)]';
      case 'none':
      default:
        return 'from-amber-400 via-orange-500 to-cyan-400 shadow-[0_0_20px_rgba(251,191,36,0.7)]';
    }
  };
  const getAvatarContent = () => {
    const namesByForm: Record<FormType, { name: string; badgeText: string }> = {
      BASIC: { name: 'Mago Guerreiro', badgeText: 'BÁSICO' },
      'ELEMENTAL JOKER': { name: 'Elemental Joker', badgeText: 'ELEMENTAL' },
      'SHADOW JOKER': { name: 'Sombra Monarca', badgeText: 'SOMBRAS' },
      'LIGHT JOKER': { name: 'Paladino Solar', badgeText: 'LUZ SAGRADA' },
      'VOID JOKER': { name: 'Arauto do Vazio', badgeText: 'VAZIO' }
    };
    const meta = namesByForm[form] || namesByForm.BASIC;
    return {
      name: meta.name,
      border: visuals.avatarFrameClass,
      bg: 'bg-gradient-to-b from-slate-900 to-slate-950',
      aura: visuals.avatarAuraClass,
      badgeText: meta.badgeText,
      badgeBg: visuals.badgeClass
    };
  };

  const current = getAvatarContent();

  const containerSizes = {
    small: 'w-12 h-12',
    medium: 'w-16 h-16 sm:w-20 sm:h-20',
    large: 'w-32 h-32 sm:w-40 sm:h-40'
  }[size];

  const hoverExpandClass =
    size === 'large'
      ? 'group-hover:-inset-2'
      : size === 'medium'
        ? 'group-hover:-inset-1.5'
        : 'group-hover:-inset-1';

  const auraExpandClass =
    size === 'large'
      ? 'group-hover:-inset-4'
      : size === 'medium'
        ? 'group-hover:-inset-3.5'
        : 'group-hover:-inset-3';

  return (
    <div className={`relative group shrink-0 ${containerSizes}`}>
      {/* Borda giratória especial quando o Mago está Ascendido em Joker */}
      {visuals.isAscended && (
        <div
          className={`absolute -inset-2.5 ${auraExpandClass} rounded-2xl bg-gradient-to-r ${visuals.auraGradient} animate-ascended-frame opacity-85 blur-[2px] pointer-events-none transition-[inset] duration-200 ease-out`}
        />
      )}

      {/* Energia Ki Extravagante (Grimório Épico+ ou Forma Joker Ascendida) */}
      {hasEnergy && !visuals.isAscended && (
        <div
          className={`absolute -inset-2 ${auraExpandClass} rounded-2xl bg-gradient-to-t ${getKiGlow()} animate-pulse opacity-75 blur-xs pointer-events-none transition-[inset,opacity] duration-200 ease-out`}
        />
      )}

      {/* Main Avatar Box — expande o quadrado inteiro via inset (zoom vetorial nítido, sem desfoque e sem empurrar layout) */}
      <div
        className={`absolute inset-0 ${hoverExpandClass} rounded-2xl ${current.bg} border-2 ${
          portraitFrame !== 'classic'
            ? `${frameStyle.borderClass} ${frameStyle.glowClass} ${frameStyle.animated ? 'animate-frame-shimmer' : ''}`
            : `${current.border} ${current.aura}`
        } ${
          isRecoiling ? 'animate-recoil ring-4 ring-rose-500' : ''
        } flex items-center justify-center p-0 overflow-hidden transition-[inset,box-shadow,border-color] duration-200 ease-out shadow-xl group-hover:z-20`}
      >
        {(visuals.isAscended || portraitFrame !== 'classic') && (
          <>
            <span aria-hidden="true" className={`absolute top-0 left-0 w-2.5 h-2.5 border-t-2 border-l-2 ${portraitFrame !== 'classic' ? frameStyle.cornerClass : visuals.avatarFrameClass} pointer-events-none z-20`} />
            <span aria-hidden="true" className={`absolute top-0 right-0 w-2.5 h-2.5 border-t-2 border-r-2 ${portraitFrame !== 'classic' ? frameStyle.cornerClass : visuals.avatarFrameClass} pointer-events-none z-20`} />
            {portraitFrame !== 'classic' && (
              <>
                <span aria-hidden="true" className={`absolute bottom-0 left-0 w-2.5 h-2.5 border-b-2 border-l-2 ${frameStyle.cornerClass} pointer-events-none z-20`} />
                <span aria-hidden="true" className={`absolute bottom-0 right-0 w-2.5 h-2.5 border-b-2 border-r-2 ${frameStyle.cornerClass} pointer-events-none z-20`} />
              </>
            )}
          </>
        )}
        {/* Anime Mage Portrait (zoom vetorial nítido junto ao quadrado via width/height) */}
        <div
          className={`flex items-center justify-center shrink-0 select-none ${
            size === 'large' ? 'w-[104%] h-[104%]' : 'w-[114%] h-[114%]'
          }`}
        >
          <AnimePortrait
            config={effectiveConfig}
            size="fill"
            formOverlay={form}
            isBurstActive={isBurstActive}
            grimoireRarity={grimoireRarity}
            showEnergyAura={showEnergyAura}
            combatAnim={isRecoiling ? 'hit' : combatAnim}
          />
        </div>
      </div>
    </div>
  );
};
