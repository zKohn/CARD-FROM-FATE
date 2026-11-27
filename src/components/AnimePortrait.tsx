import React, { useEffect, useRef, useState } from 'react';
import { AvatarConfig, MONSTER_AVATAR_PRESETS } from '../data/avatars';
import { FormType, EquipmentRarity } from '../types';
import { drawTintedLayer, loadPortraitImage } from '../utils/portraitTint';
import { KiAuraCanvas } from './KiAuraCanvas';
import { PixelAvatar } from './PixelAvatar';

export interface AnimePortraitProps {
  config?: AvatarConfig;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl';
  className?: string;
  isBurstActive?: boolean;
  formOverlay?: FormType;
  isRecoiling?: boolean;
  grimoireRarity?: EquipmentRarity;
  showEnergyAura?: boolean;
}

const SIZE_CLASSES: Record<NonNullable<AnimePortraitProps['size']>, string> = {
  xs: 'w-6 h-6',
  sm: 'w-8 h-8',
  md: 'w-12 h-12 sm:w-14 sm:h-14',
  lg: 'w-16 h-16 sm:w-20 sm:h-20',
  xl: 'w-24 h-24 sm:w-28 sm:h-28',
  '2xl': 'w-32 h-32 sm:w-40 sm:h-40'
};

const AVAILABLE_BOSS_PORTRAITS = new Set(['m-goblin-grak', 'm-tritao-thalassor']);
const AVAILABLE_HAIR_WITH_FRONT = new Set(['classic_short', 'short_neat', 'spiky']);
const AVAILABLE_HAIR_BASE = new Set(['classic_short', 'short_neat', 'spiky', 'wizard_beard']);
const AVAILABLE_ROBE_BASES = new Set(['apprentice', 'archmage', 'armored']);
const AVAILABLE_ACCESSORIES = new Set(['circlet', 'pointed_hat']);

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

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [hasAssets, setHasAssets] = useState<boolean>(false);

  const isEpicOrHigher =
    grimoireRarity === 'epic' ||
    grimoireRarity === 'legendary' ||
    grimoireRarity === 'unique';
  const hasEnergy = showEnergyAura !== undefined ? showEnergyAura : isEpicOrHigher;
  const showKi = Boolean(hasEnergy && config && config.elementAura !== 'none');

  useEffect(() => {
    if (!config) {
      setHasAssets(false);
      return;
    }

    let cancelled = false;

    const renderPortrait = async () => {
      const canvas = canvasRef.current;
      if (!canvas) return;

      const W = 512;
      const H = 512;
      canvas.width = W;
      canvas.height = H;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const portraitUrl = (subpath: string) => `${import.meta.env.BASE_URL}assets/portraits/${subpath}`;

      // 1. Checa se é um Chefe / Monstro canônico com retrato ilustrado disponível
      const isBossPreset = Boolean(MONSTER_AVATAR_PRESETS[config.id]) || config.race === 'Monstro';
      if (isBossPreset && AVAILABLE_BOSS_PORTRAITS.has(config.id)) {
        const bossImg = await loadPortraitImage(portraitUrl(`bosses/${config.id}.webp`));
        if (cancelled) return;
        if (bossImg) {
          ctx.clearRect(0, 0, W, H);
          ctx.drawImage(bossImg, 0, 0, W, H);
          setHasAssets(true);
          return;
        }
      }

      // 2. Modo Paper-Doll Modular para Jogador (apenas para camadas existentes no bundle)
      const raceKey = config.race === 'Elfo' ? 'elfo' : 'humano';
      const bodyImg = await loadPortraitImage(portraitUrl(`base/body_${raceKey}.png`));
      if (cancelled) return;

      if (!bodyImg) {
        setHasAssets(false);
        return;
      }

      const [
        hairBack,
        robeBase,
        hairFront,
        accessoryImg
      ] = await Promise.all([
        AVAILABLE_HAIR_BASE.has(config.hairStyle)
          ? loadPortraitImage(portraitUrl(`hair/${config.hairStyle}.png`))
          : Promise.resolve(null),
        AVAILABLE_ROBE_BASES.has(config.robeStyle)
          ? loadPortraitImage(portraitUrl(`robes/${config.robeStyle}_base.png`))
          : Promise.resolve(null),
        AVAILABLE_HAIR_WITH_FRONT.has(config.hairStyle)
          ? loadPortraitImage(portraitUrl(`hair/${config.hairStyle}_front.png`))
          : Promise.resolve(null),
        config.accessory !== 'none' && AVAILABLE_ACCESSORIES.has(config.accessory)
          ? loadPortraitImage(portraitUrl(`accessories/${config.accessory}.png`))
          : Promise.resolve(null)
      ]);
      const robeTrim = null;
      const eyeSclera = null;
      const eyeIris = null;
      const eyeSparkle = null;
      const expressionImg = null;

      if (cancelled) return;

      ctx.clearRect(0, 0, W, H);

      // Ordem canônica de camadas (Z-Index)
      if (hairBack) drawTintedLayer(ctx, hairBack, config.hairColor, W, H);
      drawTintedLayer(ctx, bodyImg, config.skinColor, W, H);
      if (robeBase) drawTintedLayer(ctx, robeBase, config.robeColor, W, H);
      if (robeTrim) drawTintedLayer(ctx, robeTrim, config.robeTrimColor, W, H);
      if (eyeSclera) ctx.drawImage(eyeSclera, 0, 0, W, H);
      if (eyeIris) drawTintedLayer(ctx, eyeIris, config.eyeColor, W, H);
      if (eyeSparkle && config.eyeSparkle !== false) ctx.drawImage(eyeSparkle, 0, 0, W, H);
      if (expressionImg) ctx.drawImage(expressionImg, 0, 0, W, H);
      if (hairFront) drawTintedLayer(ctx, hairFront, config.hairColor, W, H);
      if (accessoryImg) {
        drawTintedLayer(ctx, accessoryImg, config.accessoryColor || config.robeTrimColor, W, H);
      }

      setHasAssets(true);
    };

    renderPortrait();

    return () => {
      cancelled = true;
    };
  }, [config]);

  // Se não encontrar os PNGs modulares, renderiza o PixelAvatar como base central,
  // mas AINDA ASSIM envolve com os efeitos procedurais da KiAuraCanvas (aura 60fps traseira e frontal)
  if (!hasAssets) {
    return (
      <div
        className={`relative inline-block select-none ${SIZE_CLASSES[size]} ${className} ${
          isRecoiling ? 'animate-recoil ring-2 ring-rose-500' : ''
        }`}
      >
        {/* Aura Ki Traseira (Grimório Épico+ ou Modo Prévia) */}
        {showKi && config && (
          <KiAuraCanvas
            elementAura={config.elementAura}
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
          <PixelAvatar {...props} className="w-full h-full" />
        </div>

        {/* Aura Ki Frontal (Faíscas & Descargas Elétricas) */}
        {showKi && config && (
          <KiAuraCanvas
            elementAura={config.elementAura}
            formOverlay={formOverlay}
            layer="front"
          />
        )}
      </div>
    );
  }

  return (
    <div
      className={`relative inline-block select-none ${SIZE_CLASSES[size]} ${className} ${
        isRecoiling ? 'animate-recoil ring-2 ring-rose-500' : ''
      }`}
    >
      {/* Aura Ki Traseira (Grimório Épico+) */}
      {showKi && config && (
        <KiAuraCanvas
          elementAura={config.elementAura}
          formOverlay={formOverlay}
          layer="back"
        />
      )}

      {/* Overdrive de Burst */}
      {isBurstActive && (
        <div className="absolute -inset-2 rounded-2xl bg-gradient-to-r from-amber-400 via-rose-500 to-cyan-400 animate-spin opacity-80 blur-sm pointer-events-none" />
      )}

      {/* Canvas Composto 512x512 */}
      <canvas
        ref={canvasRef}
        className={`relative z-10 w-full h-full object-contain ${
          showKi ? 'drop-shadow-[0_0_8px_rgba(255,255,255,0.45)]' : ''
        }`}
      />

      {/* Aura Ki Frontal (Faíscas & Descargas Elétricas) */}
      {showKi && config && (
        <KiAuraCanvas
          elementAura={config.elementAura}
          formOverlay={formOverlay}
          layer="front"
        />
      )}
    </div>
  );
};
