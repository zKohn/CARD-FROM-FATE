import React, { useMemo } from 'react';
import { AvatarConfig, DEFAULT_MAGE_AVATAR } from '../data/avatars';
import {
  CosmeticPreviewSpec,
  getPortraitFrameStyle
} from '../data/cosmeticsAndEasterEggs';
import { getCardSkinStyle } from '../utils/equipmentStyle';
import { PixelAvatar } from './PixelAvatar';
import { PortraitFrameOverlay } from './PortraitFrameOverlay';
import { CardSkinOverlay } from './CardSkinOverlay';
import { CastCircleSvg } from './CastCircleSvg';
import { SuitIcon } from './SuitIcon';

interface CosmeticPreviewThumbnailProps {
  preview: CosmeticPreviewSpec;
  baseAvatar?: AvatarConfig;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const BOX_SIZE_CLASS: Record<'sm' | 'md' | 'lg', string> = {
  sm: 'w-9 h-9',
  md: 'w-12 h-12',
  lg: 'w-16 h-16'
};

const SHOWCASE_BG =
  'bg-[radial-gradient(circle_at_50%_42%,rgba(168,85,247,0.24),rgba(9,13,26,0.98)_74%)]';

const ACCESSORY_PREVIEW_COLOR: Partial<Record<AvatarConfig['accessory'], string>> = {
  phoenix_crest: '#fbbf24',
  colosseum_laurel: '#fde047',
  void_crown: '#c084fc',
  astral_veil: '#7dd3fc',
  thorn_diadem: '#4ade80',
  bandit_bandana: '#f87171',
  goblin_trophy_crown: '#a3e635',
  siren_comb: '#38bdf8',
  tidal_tiara: '#67e8f9',
  basalt_horned_band: '#fb923c',
  draconic_crest: '#f97316',
  elven_leaf_circlet: '#fde047',
  alban_broken_halo: '#fb7185',
  eclipse_hood_mask: '#f59e0b'
};

const ROBE_PREVIEW_PALETTE: Partial<Record<AvatarConfig['robeStyle'], { color: string; trim: string }>> = {
  void_sovereign: { color: '#1e1b4b', trim: '#c084fc' },
  colosseum_champion: { color: '#065f46', trim: '#fbbf24' },
  phoenix_mantle: { color: '#9a3412', trim: '#fde047' },
  astral_oracle: { color: '#0c4a6e', trim: '#7dd3fc' },
  briar_cloak: { color: '#14532d', trim: '#86efac' },
  coast_admiral_coat: { color: '#1e3a8a', trim: '#38bdf8' },
  volcano_mantle: { color: '#7f1d1d', trim: '#fb923c' },
  shadow_order_garb: { color: '#0f172a', trim: '#a855f7' },
  sensen_alchemist_robe: { color: '#3b0764', trim: '#e879f9' },
  divine_assembly_vestment: { color: '#fef9c3', trim: '#f59e0b' }
};

export const CosmeticPreviewThumbnail: React.FC<CosmeticPreviewThumbnailProps> = ({
  preview,
  baseAvatar,
  size = 'md',
  className = ''
}) => {
  const boxCls = BOX_SIZE_CLASS[size];

  const isolatedConfig = useMemo<AvatarConfig>(() => {
    const base: AvatarConfig = {
      ...(baseAvatar || DEFAULT_MAGE_AVATAR),
      creatureForm: 'humanoid',
      elementAura: 'none'
    };

    switch (preview.kind) {
      case 'hairStyle':
        return {
          ...base,
          hairStyle: preview.id,
          // Tom dourado-âmbar de estúdio garante contraste nítido do corte sobre o fundo escuro
          hairColor: '#e5a93c',
          hairHighlight: '#fef08a',
          accessory: 'none'
        };
      case 'expression':
        return {
          ...base,
          skinColor: '#f8d9bd',
          skinShadow: '#d8a47f',
          hairColor: '#1e293b',
          hairHighlight: '#475569',
          eyeColor: '#38bdf8',
          eyeSparkle: true,
          expression: preview.id,
          accessory: 'none'
        };
      case 'robeStyle': {
        const pal = ROBE_PREVIEW_PALETTE[preview.id];
        return {
          ...base,
          robeStyle: preview.id,
          robeColor: pal?.color || '#312e81',
          robeTrimColor: pal?.trim || '#fbbf24',
          accessory: 'none'
        };
      }
      case 'accessory':
        return {
          ...base,
          hairStyle: 'bald_runes',
          skinColor: '#f8d9bd',
          skinShadow: '#d8a47f',
          robeTrimColor: '#fde047',
          accessory: preview.id,
          accessoryColor: ACCESSORY_PREVIEW_COLOR[preview.id] || '#fbbf24'
        };
      default:
        return base;
    }
  }, [preview, baseAvatar]);

  // 1. COR DO CABELO — Gema/Gota de Pigmento Bicolor (sem personagem)
  if (preview.kind === 'hairColor') {
    const gradId = `hc-${preview.color.replace(/[^a-zA-Z0-9]/g, '')}-${preview.highlight.replace(/[^a-zA-Z0-9]/g, '')}`;
    return (
      <div
        className={`${boxCls} shrink-0 relative overflow-hidden border border-fuchsia-400/70 ${SHOWCASE_BG} flex items-center justify-center shadow-inner ${className}`}
      >
        <svg viewBox="0 0 48 48" className="w-full h-full" aria-hidden="true">
          <defs>
            <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={preview.highlight} />
              <stop offset="48%" stopColor={preview.color} />
              <stop offset="100%" stopColor={preview.color} />
            </linearGradient>
          </defs>
          {/* Gota/mecha de pigmento cristalino */}
          <path
            d="M24 6 C32 16 38 23 38 30 A14 14 0 1 1 10 30 C10 23 16 16 24 6 Z"
            fill={`url(#${gradId})`}
            stroke="#e2e8f0"
            strokeOpacity="0.55"
            strokeWidth="1.5"
          />
          {/* Faixa diagonal de destaque */}
          <path
            d="M16 28 C16 21 20 15 24 10 C22 17 20 23 22 30 Z"
            fill={preview.highlight}
            opacity="0.72"
          />
          <circle cx="19" cy="23" r="2.2" fill="#ffffff" opacity="0.85" />
          <circle cx="31" cy="34" r="3.2" fill={preview.highlight} stroke="#0f172a" strokeWidth="1" />
        </svg>
      </div>
    );
  }

  // 2. COR DO TRAJE — Emblema de Tecido & Friso Metálico (sem personagem)
  if (preview.kind === 'robeColor') {
    return (
      <div
        className={`${boxCls} shrink-0 relative overflow-hidden border border-fuchsia-400/70 ${SHOWCASE_BG} flex items-center justify-center shadow-inner ${className}`}
      >
        <svg viewBox="0 0 48 48" className="w-full h-full" aria-hidden="true">
          {/* Escudo/Losango de tecido principal + friso */}
          <polygon
            points="24,6 41,24 24,42 7,24"
            fill={preview.color}
            stroke={preview.trim}
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
          {/* Faixa interna de acabamento */}
          <polygon
            points="24,13 34,24 24,35 14,24"
            fill="none"
            stroke={preview.trim}
            strokeWidth="1.2"
            opacity="0.75"
          />
          <polygon points="24,18 29,24 24,30 19,24" fill={preview.trim} />
          <circle cx="23" cy="22.5" r="1.4" fill="#ffffff" opacity="0.9" />
        </svg>
      </div>
    );
  }

  // 3. COR DOS OLHOS — Close do Olho (sem personagem)
  if (preview.kind === 'eyeColor') {
    return (
      <div
        className={`${boxCls} shrink-0 relative overflow-hidden border border-fuchsia-400/70 ${SHOWCASE_BG} flex items-center justify-center shadow-inner ${className}`}
      >
        <svg viewBox="0 0 48 48" className="w-full h-full" aria-hidden="true">
          <path
            d="M5 24 Q24 9 43 24 Q24 39 5 24 Z"
            fill="#f8fafc"
            stroke="#1e293b"
            strokeWidth="2.4"
          />
          <circle cx="24" cy="24" r="10.5" fill={preview.color} />
          <circle cx="24" cy="24" r="6.2" fill="#09090b" opacity="0.55" />
          <circle cx="24" cy="24" r="4.2" fill="#020617" />
          <circle cx="20.5" cy="20.2" r="2.7" fill="#ffffff" />
          <circle cx="27.8" cy="27.4" r="1.3" fill="#ffffff" opacity="0.85" />
          <path d="M4 23 Q24 7 44 23" fill="none" stroke="#0f172a" strokeWidth="3" strokeLinecap="round" />
        </svg>
      </div>
    );
  }

  // 4. MOLDURA DE RETRATO — Moldura vetorial ornamentada por raridade sobre núcleo arcano escuro
  if (preview.kind === 'portraitFrame') {
    const frame = getPortraitFrameStyle(preview.id);
    return (
      <div
        className={`${boxCls} shrink-0 relative rounded-xl ${frame.glowClass} ${SHOWCASE_BG} flex items-center justify-center ${className}`}
      >
        <svg viewBox="0 0 48 48" className="w-full h-full opacity-55" aria-hidden="true">
          <polygon
            points="24,15 31,24 24,33 17,24"
            fill="none"
            stroke="#e2e8f0"
            strokeWidth="1.2"
          />
          <circle cx="24" cy="24" r="2" fill={frame.accentColor} />
        </svg>
        <PortraitFrameOverlay frameId={preview.id} compact={size === 'sm'} />
      </div>
    );
  }

  // 5. ESTILO DE CONJURAÇÃO — Círculo vetorial progressivo real (Básico -> Único)
  if (preview.kind === 'castStyle') {
    return (
      <div
        className={`${boxCls} shrink-0 relative overflow-hidden border border-fuchsia-400/70 ${SHOWCASE_BG} flex items-center justify-center shadow-inner p-0.5 ${className}`}
      >
        <CastCircleSvg
          castStyle={preview.id}
          isPreview
          animated={size !== 'sm'}
          className="w-full h-full"
        />
      </div>
    );
  }

  // 6. SKIN DE CARTA — Miniatura Frente + Verso com ornamentos reais por raridade
  if (preview.kind === 'cardSkin') {
    const skin = getCardSkinStyle(preview.id);
    return (
      <div
        className={`${boxCls} shrink-0 relative overflow-hidden border border-fuchsia-400/70 ${SHOWCASE_BG} flex items-center justify-center shadow-inner ${className}`}
      >
        <div
          className={`absolute left-1.5 bottom-1 w-[56%] h-[76%] ${skin.deckBackClass} border ${skin.deckBorderClass} flex items-center justify-center -rotate-6 shadow overflow-hidden`}
        >
          <CardSkinOverlay skinId={preview.id} variant="back" compact />
          <span className="ui-label leading-none text-amber-300 relative z-10">✦</span>
        </div>
        <div
          className={`absolute right-1.5 top-1 w-[56%] h-[76%] ${skin.surfaceClass} border ${skin.borderClass} flex flex-col items-center justify-center rotate-6 shadow overflow-hidden`}
        >
          <CardSkinOverlay skinId={preview.id} variant="front" compact />
          <span className="font-header font-black text-xs leading-none text-slate-900 relative z-10">A</span>
          <span className="relative z-10">
            <SuitIcon suit="F" size={9} />
          </span>
        </div>
      </div>
    );
  }

  // 7-10. CAMADAS ISOLADAS COM ZOOM DE VITRINE: acessório, traje, cabelo (silhueta neutra) e expressão (rosto neutro)
  const isolateLayer =
    preview.kind === 'accessory'
      ? 'accessory'
      : preview.kind === 'robeStyle'
        ? 'robe'
        : preview.kind === 'hairStyle'
          ? 'hair'
          : 'expression';

  return (
    <div
      className={`${boxCls} shrink-0 relative overflow-hidden border border-fuchsia-400/70 ${SHOWCASE_BG} flex items-center justify-center shadow-inner p-0.5 ${className}`}
    >
      <PixelAvatar
        config={isolatedConfig}
        size="fill"
        showEnergyAura={false}
        isolateLayer={isolateLayer}
        className="w-full h-full"
      />
    </div>
  );
};
