import React from 'react';
import { AvatarConfig } from '../data/avatars';
import { FormType, EquipmentRarity } from '../types';
import { adjustColor, CreaturePortraitLayers } from './CreaturePortraitLayers';

export type PixelAvatarIsolateLayer = 'hair' | 'robe' | 'accessory' | 'expression';

function getIsolatedViewBox(
  isolateLayer: PixelAvatarIsolateLayer,
  accessory?: AvatarConfig['accessory']
): string {
  switch (isolateLayer) {
    case 'robe':
      return '0 46 128 128';
    case 'hair':
      return '4 -8 120 120';
    case 'expression':
      return '16 6 108 108';
    case 'accessory':
      switch (accessory) {
        case 'siren_comb':
          return '68 10 38 38';
        case 'arcane_monocle':
          return '58 46 48 48';
        case 'mask':
          return '46 34 64 64';
        case 'pointed_hat':
          return '-2 -42 132 132';
        case 'hood':
          return '-2 -4 132 132';
        case 'botanical_crown':
        case 'observer_eyes':
          return '4 0 120 120';
        case 'halo':
        case 'alban_broken_halo':
          return '28 -22 72 72';
        case 'circlet':
          return '32 8 64 64';
        case 'goggles':
          return '28 12 72 72';
        case 'arcane_visor':
        case 'round_glasses':
          return '26 26 76 76';
        case 'eyepatch':
        case 'crystal_crown':
          return '26 22 76 76';
        case 'eclipse_hood_mask':
          return '22 20 84 84';
        case 'bandit_bandana':
          return '26 8 88 88';
        case 'elf_ears':
          return '4 -4 120 120';
        default:
          return '18 -18 92 92';
      }
  }
}

export interface PixelAvatarProps {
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
  isolateLayer?: PixelAvatarIsolateLayer;
}

export const PixelAvatar: React.FC<PixelAvatarProps> = ({
  config,
  size = 'md',
  className = '',
  isBurstActive = false,
  formOverlay,
  isRecoiling = false,
  grimoireRarity,
  showEnergyAura,
  overrideAccessory,
  maskEquipPhase,
  combatAnim = 'idle',
  isolateLayer
}) => {
  // Config padrão com fallback completo
  const cfg: AvatarConfig = config || {
    id: 'default-mage',
    name: 'Mago',
    race: 'Elfo',
    skinColor: '#fed7aa',
    skinShadow: '#ea580c',
    hairStyle: 'spiky',
    hairColor: '#ef4444',
    hairHighlight: '#fca5a5',
    eyeColor: '#f59e0b',
    eyeSparkle: true,
    expression: 'heroic',
    robeStyle: 'archmage',
    robeColor: '#b91c1c',
    robeTrimColor: '#fde047',
    accessory: 'elf_ears',
    elementAura: 'fire'
  };

  const expression = cfg.expression || 'heroic';
  const eyeShiftX =
    expression === 'glance_left'
      ? -2.4
      : expression === 'glance_right' || expression === 'thinking'
        ? 2.4
        : expression === 'wink_smirk'
          ? 1.6
          : 0;
  const eyeShiftY =
    expression === 'glance_left' || expression === 'glance_right'
      ? -0.6
      : expression === 'thinking'
        ? -1.8
        : 0;

  // REGRA DE ENERGIA KI: Só aparece se o grimório equipado for Épico, Lendário ou Superior
  const isEpicOrHigher =
    grimoireRarity === 'epic' ||
    grimoireRarity === 'legendary' ||
    grimoireRarity === 'unique';
  const hasEnergy = showEnergyAura !== undefined ? showEnergyAura : isEpicOrHigher;

  // Ajustes de tamanho de exibição CSS (mantém proporção e escala nítida)
  const sizeClasses = {
    xs: 'w-6 h-6',
    sm: 'w-8 h-8',
    md: 'w-12 h-12 sm:w-14 sm:h-14',
    lg: 'w-16 h-16 sm:w-20 sm:h-20',
    xl: 'w-24 h-24 sm:w-28 sm:h-28',
    '2xl': 'w-32 h-32 sm:w-40 sm:h-40',
    '3xl': 'w-44 h-44 sm:w-52 sm:h-52',
    fill: 'w-full h-full'
  }[size];

  const effectiveAccessory: AvatarConfig['accessory'] =
    overrideAccessory !== undefined
      ? overrideAccessory
      : maskEquipPhase === 'remove_old'
        ? cfg.accessory
        : maskEquipPhase === 'equip_mask'
          ? 'mask'
          : formOverlay && formOverlay !== 'BASIC'
            ? 'mask'
            : cfg.accessory;

  const jokerMaskAccent =
    formOverlay === 'ELEMENTAL JOKER'
      ? '#10b981'
      : formOverlay === 'SHADOW JOKER'
        ? '#9333ea'
        : formOverlay === 'LIGHT JOKER'
          ? '#f59e0b'
          : formOverlay === 'VOID JOKER'
            ? '#6366f1'
            : '#dc2626';

  // =========================================================================
  // SISTEMA DE PALETA COESA E CEL-SHADING ANIME (2 A 3 TONS POR MATERIAL)
  // Grid 128x128 de Alta Fidelidade: mechas fluidas curvas, zero caixotes
  // =========================================================================

  // 1. PELE
  const skinBase = cfg.skinColor;
  const skinShadow = cfg.skinShadow || adjustColor(skinBase, -24);
  const skinOutline = adjustColor(skinShadow, -36);
  const skinBlush = adjustColor(skinBase, 14);

  // 2. CABELO
  const hairBase = cfg.hairColor;
  const hairHighlight = cfg.hairHighlight || adjustColor(hairBase, 28);
  const hairSheen = adjustColor(hairHighlight, 24);
  const hairShadow = adjustColor(hairBase, -28);
  const hairDeepShadow = adjustColor(hairBase, -42);
  const hairOutline = adjustColor(hairBase, -50);

  // 3. VESTES / MANTO
  const robeBase = cfg.robeColor;
  const robeHighlight = adjustColor(robeBase, 22);
  const robeShadow = adjustColor(robeBase, -28);
  const robeOutline = adjustColor(robeBase, -50);
  const robeTrim = cfg.robeTrimColor;
  const trimLight = adjustColor(robeTrim, 25);
  const trimShadow = adjustColor(robeTrim, -30);

  // 4. OLHOS
  const eyeBase = cfg.eyeColor;
  const eyeHighlight = adjustColor(eyeBase, 32);
  const eyeShadow = adjustColor(eyeBase, -34);
  const eyeLash = '#090d16'; // Delineador superior anime escuro
  const eyePupil = '#020408';

  // 5. ACESSÓRIOS
  const accBase = cfg.accessoryColor || robeTrim;
  const accLight = adjustColor(accBase, 25);
  const accShadow = adjustColor(accBase, -30);
  const accOutline = adjustColor(accBase, -50);

  // =========================================================================
  // ENERGIA EXTRAVAGANTE ESTILO DRAGON BALL (KI AO REDOR DO CORPO)
  // =========================================================================
  const getEnergyKiPalette = () => {
    if (formOverlay === 'ELEMENTAL JOKER' || cfg.elementAura === 'joker_elemental') {
      return {
        core: '#ecfdf5',
        inner: '#5eead4',
        flame: '#10b981',
        outer: '#065f46',
        sparks: '#fde047',
        gradient: 'from-emerald-500 via-cyan-400 to-amber-400'
      };
    }
    if (formOverlay === 'SHADOW JOKER' || cfg.elementAura === 'joker_shadow') {
      return {
        core: '#f3e8ff',
        inner: '#c084fc',
        flame: '#9333ea',
        outer: '#581c87',
        sparks: '#f3e8ff',
        gradient: 'from-purple-600 via-fuchsia-500 to-indigo-600'
      };
    }
    if (formOverlay === 'LIGHT JOKER' || cfg.elementAura === 'joker_light') {
      return {
        core: '#ffffff',
        inner: '#fef08a',
        flame: '#f59e0b',
        outer: '#b45309',
        sparks: '#fde047',
        gradient: 'from-amber-400 via-yellow-300 to-amber-600'
      };
    }
    if (formOverlay === 'VOID JOKER' || cfg.elementAura === 'joker_void') {
      return {
        core: '#a5f3fc',
        inner: '#818cf8',
        flame: '#4f46e5',
        outer: '#1e1b4b',
        sparks: '#67e8f9',
        gradient: 'from-indigo-600 via-blue-500 to-cyan-400'
      };
    }
    switch (cfg.elementAura) {
      case 'fire':
        return {
          core: '#fef08a',
          inner: '#f97316',
          flame: '#dc2626',
          outer: '#7f1d1d',
          sparks: '#fde047',
          gradient: 'from-red-600 via-orange-500 to-amber-400'
        };
      case 'water':
        return {
          core: '#f0f9ff',
          inner: '#38bdf8',
          flame: '#0284c7',
          outer: '#0c4a6e',
          sparks: '#7dd3fc',
          gradient: 'from-cyan-500 via-sky-400 to-blue-600'
        };
      case 'earth':
        return {
          core: '#f0fdf4',
          inner: '#86efac',
          flame: '#16a34a',
          outer: '#14532d',
          sparks: '#4ade80',
          gradient: 'from-emerald-500 via-green-400 to-teal-600'
        };
      case 'air':
        return {
          core: '#f0fdfa',
          inner: '#5eead4',
          flame: '#0d9488',
          outer: '#134e4a',
          sparks: '#2dd4bf',
          gradient: 'from-teal-500 via-emerald-400 to-cyan-500'
        };
      case 'light':
        return {
          core: '#ffffff',
          inner: '#fef08a',
          flame: '#eab308',
          outer: '#854d0e',
          sparks: '#facc15',
          gradient: 'from-amber-400 via-yellow-300 to-amber-500'
        };
      case 'shadow':
        return {
          core: '#faf5ff',
          inner: '#c084fc',
          flame: '#7c3aed',
          outer: '#3b0764',
          sparks: '#a855f7',
          gradient: 'from-purple-600 via-violet-500 to-fuchsia-600'
        };
      case 'void':
        return {
          core: '#e0e7ff',
          inner: '#818cf8',
          flame: '#4338ca',
          outer: '#1e1b4b',
          sparks: '#6366f1',
          gradient: 'from-indigo-600 via-blue-500 to-cyan-400'
        };
      case 'none':
      default:
        return null;
    }
  };

  const kiPalette = getEnergyKiPalette();
  const showKi = hasEnergy && kiPalette !== null;

  return (
    <div
      className={`relative inline-block select-none ${sizeClasses} ${className} ${
        isRecoiling || combatAnim === 'hit'
          ? 'animate-portrait-hit ring-2 ring-rose-500'
          : combatAnim === 'casting'
            ? 'animate-portrait-cast'
            : combatAnim === 'talking'
              ? 'animate-portrait-talk'
              : ''
      }`}
    >
      {/* Halo de Ki Extravagante Dragon Ball ao redor da caixa (apenas Épico+) */}
      {showKi && (
        <div
          className={`absolute -inset-2.5 rounded-2xl bg-gradient-to-t ${kiPalette.gradient} animate-pulse opacity-80 blur-xs pointer-events-none`}
        />
      )}

      {/* Burst Energy Overdrive */}
      {isBurstActive && (
        <div className="absolute -inset-3 rounded-3xl bg-gradient-to-r from-amber-400 via-rose-500 to-cyan-400 animate-spin opacity-90 blur-sm pointer-events-none" />
      )}

      {/* SVG Modular de Alta Fidelidade (Grid 128x128 com padding interno uniforme contra cortes) */}
      <svg
        viewBox={isolateLayer ? getIsolatedViewBox(isolateLayer, effectiveAccessory) : '-12 -14 152 152'}
        role="img"
        aria-label={`Retrato de ${cfg.name || cfg.race || 'Mago'}`}
        className="w-full h-full relative z-10"
        shapeRendering="geometricPrecision"
      >
        <title>{`Retrato de ${cfg.name || cfg.race || 'Mago'}`}</title>
        <defs>
          {/* Sombra dramática profunda que cobre testa e olhos no capuz obscuro */}
          <linearGradient id="hoodDeepFaceShadow" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#020409" stopOpacity="0.96" />
            <stop offset="35%" stopColor="#050814" stopOpacity="0.88" />
            <stop offset="65%" stopColor="#090d1a" stopOpacity="0.68" />
            <stop offset="85%" stopColor="#0f172a" stopOpacity="0.38" />
            <stop offset="100%" stopColor="#0f172a" stopOpacity="0.08" />
          </linearGradient>
        </defs>

        {/* ============================================================== */}
        {/* CAMADA 0: ENERGIA KI PULSANTE ESTILO DRAGON BALL (PLASMA TONGUES) */}
        {/* ============================================================== */}
        {showKi && !isolateLayer && (
          <g id="layer-aura-ki" className="animate-pulse">
            {/* Labaredas de Plasma Esquerda */}
            <path
              d="M 12,112 C 4,96 6,76 14,60 C 18,50 24,42 28,32 C 22,46 16,66 22,86 C 24,96 18,104 12,112 Z"
              fill={kiPalette.outer}
              opacity={0.5}
            />
            <path
              d="M 18,106 C 12,88 16,70 24,54 C 28,46 32,36 34,26 C 30,40 26,58 30,76 C 32,86 26,96 18,106 Z"
              fill={kiPalette.flame}
              opacity={0.65}
            />
            <path
              d="M 24,98 C 20,82 24,66 32,52 C 34,44 38,36 40,28 C 36,40 34,54 36,70 C 38,80 32,90 24,98 Z"
              fill={kiPalette.inner}
              opacity={0.8}
            />

            {/* Labaredas de Plasma Direita */}
            <path
              d="M 116,112 C 124,96 122,76 114,60 C 110,50 104,42 100,32 C 106,46 112,66 106,86 C 104,96 110,104 116,112 Z"
              fill={kiPalette.outer}
              opacity={0.5}
            />
            <path
              d="M 110,106 C 116,88 112,70 104,54 C 100,46 96,36 94,26 C 98,40 102,58 98,76 C 96,86 102,96 110,106 Z"
              fill={kiPalette.flame}
              opacity={0.65}
            />
            <path
              d="M 104,98 C 108,82 104,66 96,52 C 94,44 90,36 88,28 C 92,40 94,54 92,70 C 90,80 96,90 104,98 Z"
              fill={kiPalette.inner}
              opacity={0.8}
            />

            {/* Chamas no Topo / Coroa */}
            <path
              d="M 50,18 C 54,8 60,4 64,2 C 68,4 74,8 78,18 C 72,12 68,8 64,6 C 60,8 56,12 50,18 Z"
              fill={kiPalette.core}
              opacity={0.9}
            />

            {/* Faíscas de Ki Flutuantes (para Água, apenas bolhas animadas no KiAuraCanvas) */}
            {!((!formOverlay || formOverlay === 'BASIC') && cfg.elementAura === 'water') && (
              <>
                <circle cx="28" cy="22" r="1.5" fill={kiPalette.sparks} />
                <circle cx="100" cy="22" r="1.5" fill={kiPalette.sparks} />
                <circle cx="16" cy="74" r="1.8" fill={kiPalette.sparks} />
                <circle cx="112" cy="74" r="1.8" fill={kiPalette.sparks} />
                <circle cx="48" cy="8" r="1.2" fill={kiPalette.sparks} />
                <circle cx="80" cy="8" r="1.2" fill={kiPalette.sparks} />
              </>
            )}
          </g>
        )}

        {/* ============================================================== */}
        {/* FORMA DEDICADA DE CRIATURA/VILÃO (plantas, feras, monstros...) */}
        {/* ============================================================== */}
        {cfg.creatureForm && cfg.creatureForm !== 'humanoid' ? (
          <CreaturePortraitLayers cfg={cfg} />
        ) : (
          <>
        {/* ============================================================== */}
        {/* CAMADA 1: CABELO TRASEIRO (Back Hair / Desce Atrás dos Ombros) */}
        {/* ============================================================== */}
        {(!isolateLayer || isolateLayer === 'hair' || (isolateLayer === 'accessory' && effectiveAccessory === 'hood')) && (
        <g id="layer-back-hair">
          {/* Cabelo Espetado Traseiro Shonen (Profundidade atrás do pescoço e têmporas) */}
          {cfg.hairStyle === 'spiky' && (
            <g id="back-spiky">
              <path
                d="M 28,52 C 14,58 4,70 0,84 C 10,82 20,76 26,68 Z"
                fill={hairDeepShadow}
                stroke={hairOutline}
                strokeWidth="1.5"
                strokeLinejoin="round"
              />
              <path
                d="M 100,52 C 114,58 124,70 128,84 C 118,82 108,76 102,68 Z"
                fill={hairDeepShadow}
                stroke={hairOutline}
                strokeWidth="1.5"
                strokeLinejoin="round"
              />
              <path
                d="M 44,82 C 40,96 44,108 50,116 C 54,106 54,94 52,84 Z"
                fill={hairDeepShadow}
                stroke={hairOutline}
                strokeWidth="1.5"
                strokeLinejoin="round"
              />
              <path
                d="M 84,82 C 88,96 84,108 78,116 C 74,106 74,94 76,84 Z"
                fill={hairDeepShadow}
                stroke={hairOutline}
                strokeWidth="1.5"
                strokeLinejoin="round"
              />
            </g>
          )}

          {/* Cabelo Élfico Longo Cascata Fluida */}
          {cfg.hairStyle === 'flowing_elf' && (
            <>
              {/* Mechas traseiras esquerdas */}
              <path
                d="M 32,46 C 14,64 12,92 18,124 C 28,124 32,96 38,70 Z"
                fill={hairShadow}
                stroke={hairOutline}
                strokeWidth="1.5"
              />
              <path
                d="M 22,66 C 18,84 20,104 24,122 C 30,122 34,98 38,78 Z"
                fill={hairBase}
              />
              {/* Mechas traseiras direitas */}
              <path
                d="M 96,46 C 114,64 116,92 110,124 C 100,124 96,96 90,70 Z"
                fill={hairDeepShadow}
                stroke={hairOutline}
                strokeWidth="1.5"
              />
              <path
                d="M 106,66 C 110,84 108,104 104,122 C 98,122 94,98 90,78 Z"
                fill={hairShadow}
              />
            </>
          )}

          {/* Rabo de Cavalo Superior Traseiro (Curva dinâmica alta) */}
          {cfg.hairStyle === 'ponytail' && (
            <g id="back-ponytail">
              <path
                d="M 88,22 C 104,10 118,16 116,40 C 114,66 104,88 108,106 C 102,102 100,76 104,50 C 106,34 100,26 88,22 Z"
                fill={hairShadow}
                stroke={hairOutline}
                strokeWidth="1.5"
              />
              <path
                d="M 94,26 C 106,18 114,24 112,44 C 110,64 104,82 106,98 C 102,86 102,68 104,48 C 106,34 102,28 94,26 Z"
                fill={hairBase}
              />
              <path
                d="M 98,28 C 106,22 110,30 108,46 C 106,62 104,74 105,86 C 102,76 103,60 104,44 Z"
                fill={hairHighlight}
              />
            </g>
          )}

          {/* Juba Selvagem Traseira */}
          {cfg.hairStyle === 'wild_mane' && (
            <>
              <path
                d="M 28,40 C 8,50 4,74 8,106 C 18,102 24,84 32,68 Z"
                fill={hairShadow}
                stroke={hairOutline}
                strokeWidth="1.5"
              />
              <path
                d="M 100,40 C 120,50 124,74 120,106 C 110,102 104,84 96,68 Z"
                fill={hairDeepShadow}
                stroke={hairOutline}
                strokeWidth="1.5"
              />
            </>
          )}

          {/* Maria-Chiquinha Traseira (Twin Tails) */}
          {cfg.hairStyle === 'twin_tails' && (
            <>
              {/* Cauda Esquerda */}
              <path
                d="M 28,32 C 10,36 4,54 8,82 C 12,98 18,110 24,116 C 22,106 18,92 18,74 C 18,56 22,44 32,38 Z"
                fill={hairShadow}
                stroke={hairOutline}
                strokeWidth="1.5"
              />
              <path
                d="M 26,38 C 14,44 10,58 12,80 C 14,94 18,104 22,110 C 20,98 18,84 18,68 C 18,52 22,44 26,38 Z"
                fill={hairBase}
              />
              {/* Cauda Direita */}
              <path
                d="M 100,32 C 118,36 124,54 120,82 C 116,98 110,110 104,116 C 106,106 110,92 110,74 C 110,56 106,44 96,38 Z"
                fill={hairDeepShadow}
                stroke={hairOutline}
                strokeWidth="1.5"
              />
              <path
                d="M 102,38 C 114,44 118,58 116,80 C 114,94 110,104 106,110 C 108,98 110,84 110,68 C 110,52 106,44 102,38 Z"
                fill={hairShadow}
              />
            </>
          )}

          {/* Longo Ondulado Traseiro */}
          {cfg.hairStyle === 'long_wavy' && (
            <>
              <path
                d="M 32,48 C 16,68 18,94 14,120 C 24,118 28,96 36,72 Z"
                fill={hairShadow}
                stroke={hairOutline}
                strokeWidth="1.5"
              />
              <path
                d="M 96,48 C 112,68 110,94 114,120 C 104,118 100,96 92,72 Z"
                fill={hairDeepShadow}
                stroke={hairOutline}
                strokeWidth="1.5"
              />
            </>
          )}

          {/* Cachos Completos Definidos Traseiros (Cascata de Molas e Caracóis) */}
          {cfg.hairStyle === 'messy_curls' && (
            <g id="back-messy-curls">
              {/* Lado Esquerdo - Cascata de Cachos Espiralados Traseiros */}
              <g id="back-curls-left">
                {/* Cacho 1 Superior Esquerdo */}
                <path
                  d="M 32,44 C 18,48 10,60 12,74 C 14,84 24,86 28,78 C 30,70 28,58 34,48 Z"
                  fill={hairDeepShadow}
                  stroke={hairOutline}
                  strokeWidth="1.5"
                  strokeLinejoin="round"
                />
                <path d="M 16,60 C 14,70 18,78 24,76" stroke={hairOutline} strokeWidth="1.3" fill="none" strokeLinecap="round" />

                {/* Cacho 2 Médio Esquerdo */}
                <path
                  d="M 24,72 C 10,76 6,90 8,102 C 10,112 20,114 26,106 C 30,98 28,86 34,76 Z"
                  fill={hairShadow}
                  stroke={hairOutline}
                  strokeWidth="1.5"
                  strokeLinejoin="round"
                />
                <path d="M 12,88 C 10,98 16,106 22,102" stroke={hairOutline} strokeWidth="1.3" fill="none" strokeLinecap="round" />

                {/* Cacho 3 Inferior Esquerdo (Tombando sobre o ombro em mola) */}
                <path
                  d="M 22,100 C 12,106 10,118 14,126 C 20,130 28,126 30,118 C 32,110 28,102 26,100 Z"
                  fill={hairBase}
                  stroke={hairOutline}
                  strokeWidth="1.4"
                  strokeLinejoin="round"
                />
                <path d="M 16,112 C 16,120 22,124 26,120" stroke={hairOutline} strokeWidth="1.2" fill="none" strokeLinecap="round" />
              </g>

              {/* Lado Direito - Cascata de Cachos Espiralados Traseiros */}
              <g id="back-curls-right">
                {/* Cacho 1 Superior Direito */}
                <path
                  d="M 96,44 C 110,48 118,60 116,74 C 114,84 104,86 100,78 C 98,70 100,58 94,48 Z"
                  fill={hairDeepShadow}
                  stroke={hairOutline}
                  strokeWidth="1.5"
                  strokeLinejoin="round"
                />
                <path d="M 112,60 C 114,70 110,78 104,76" stroke={hairOutline} strokeWidth="1.3" fill="none" strokeLinecap="round" />

                {/* Cacho 2 Médio Direito */}
                <path
                  d="M 104,72 C 118,76 122,90 120,102 C 118,112 108,114 102,106 C 98,98 100,86 94,76 Z"
                  fill={hairShadow}
                  stroke={hairOutline}
                  strokeWidth="1.5"
                  strokeLinejoin="round"
                />
                <path d="M 116,88 C 118,98 112,106 106,102" stroke={hairOutline} strokeWidth="1.3" fill="none" strokeLinecap="round" />

                {/* Cacho 3 Inferior Direito (Tombando sobre o ombro em mola) */}
                <path
                  d="M 106,100 C 116,106 118,118 114,126 C 108,130 100,126 98,118 C 96,110 100,102 102,100 Z"
                  fill={hairBase}
                  stroke={hairOutline}
                  strokeWidth="1.4"
                  strokeLinejoin="round"
                />
                <path d="M 112,112 C 112,120 106,124 102,120" stroke={hairOutline} strokeWidth="1.2" fill="none" strokeLinecap="round" />
              </g>
            </g>
          )}

          {/* Black Power Traseiro (Volume Cacheado Coeso) */}
          {cfg.hairStyle === 'afro_cloud' && (
            <g id="back-afro-cloud">
              <circle cx="27" cy="45" r="8.5" fill={hairBase} stroke={hairOutline} strokeWidth="1.5" />
              <circle cx="101" cy="45" r="8.5" fill={hairShadow} stroke={hairOutline} strokeWidth="1.5" />
              <circle cx="25" cy="32" r="9.5" fill={hairBase} stroke={hairOutline} strokeWidth="1.5" />
              <circle cx="103" cy="32" r="9.5" fill={hairShadow} stroke={hairOutline} strokeWidth="1.5" />
              <circle cx="33" cy="19" r="10" fill={hairBase} stroke={hairOutline} strokeWidth="1.5" />
              <circle cx="95" cy="19" r="10" fill={hairShadow} stroke={hairOutline} strokeWidth="1.5" />
              <circle cx="48" cy="12" r="10" fill={hairBase} stroke={hairOutline} strokeWidth="1.5" />
              <circle cx="80" cy="12" r="10" fill={hairShadow} stroke={hairOutline} strokeWidth="1.5" />
              <circle cx="64" cy="10" r="11" fill={hairBase} stroke={hairOutline} strokeWidth="1.5" />
            </g>
          )}

          {/* Capuz Obscuro (Camada Traseira: Cúpula e Capa atrás dos ombros) */}
          {(cfg.hairStyle === 'hooded_shadow' || effectiveAccessory === 'hood') && (
            <g id="back-cowl-hood">
              {/* Cúpula Traseira e Capa Descendo por Trás do Corpo */}
              <path
                d="M 64,2 C 40,2 24,14 14,32 C 6,48 4,76 2,128 L 126,128 C 124,76 122,48 114,32 C 104,14 88,2 64,2 Z"
                fill="#080c16"
                stroke="#1e293b"
                strokeWidth="1.8"
                strokeLinejoin="round"
              />
              {/* Dobras Verticais da Capa Caída Atrás dos Ombros */}
              <path d="M 18,52 C 12,74 8,102 6,128" stroke="#1e293b" strokeWidth="1.4" fill="none" />
              <path d="M 30,70 C 24,90 20,110 18,128" stroke="#1e293b" strokeWidth="1.2" fill="none" />
              <path d="M 110,52 C 116,74 120,102 122,128" stroke="#1e293b" strokeWidth="1.4" fill="none" />
              <path d="M 98,70 C 104,90 108,110 110,128" stroke="#1e293b" strokeWidth="1.2" fill="none" />
              {/* Sombra de Profundidade no Manto Traseiro */}
              <path
                d="M 64,2 C 84,2 100,12 112,30 C 120,46 124,74 126,128 L 94,128 C 96,90 92,54 84,34 L 64,2 Z"
                fill="#04060b"
                opacity={0.45}
              />
            </g>
          )}
        </g>
        )}

        {/* Silhueta neutra para prévia isolada de cabelo / expressão / orelhas élficas */}
        {isolateLayer === 'hair' && (
          <g id="layer-mannequin-head">
            <path
              d="M 54,88 L 52,104 L 76,104 L 74,88 Z"
              fill="#1e293b"
              stroke="#475569"
              strokeWidth="1.2"
              opacity="0.82"
            />
            <path
              d="M 64,22 C 44,22 36,36 36,56 C 36,70 42,78 52,88 L 64,96 L 76,88 C 86,78 92,70 92,56 C 92,36 84,22 64,22 Z"
              fill="#1e293b"
              stroke="#64748b"
              strokeWidth="1.4"
              opacity="0.88"
            />
          </g>
        )}
        {isolateLayer === 'expression' && (
          <g id="layer-expression-head">
            <path
              d="M 64,22 C 44,22 36,36 36,56 C 36,70 42,78 52,88 L 64,96 L 76,88 C 86,78 92,70 92,56 C 92,36 84,22 64,22 Z"
              fill={skinBase}
              stroke={skinOutline}
              strokeWidth="1.5"
            />
            <ellipse cx="44" cy="72" rx="5" ry="2.5" fill={skinBlush} opacity={0.65} />
            <ellipse cx="84" cy="72" rx="5" ry="2.5" fill={skinBlush} opacity={0.65} />
          </g>
        )}
        {isolateLayer === 'accessory' && effectiveAccessory === 'elf_ears' && (
          <g id="layer-isolated-elf-ears">
            <path
              d="M 37,58 C 24,54 14,46 10,40 C 14,48 24,60 37,70 Z"
              fill={skinBase}
              stroke={skinOutline}
              strokeWidth="1.6"
            />
            <path
              d="M 35,60 C 26,56 18,50 14,44 C 18,50 26,58 35,66 Z"
              fill={skinShadow}
            />
            <path
              d="M 91,58 C 104,54 114,46 118,40 C 114,48 104,60 91,70 Z"
              fill={skinBase}
              stroke={skinOutline}
              strokeWidth="1.6"
            />
            <path
              d="M 93,60 C 102,56 110,50 114,44 C 110,50 102,58 93,66 Z"
              fill={skinShadow}
            />
          </g>
        )}

        {/* ============================================================== */}
        {/* CAMADA 2: BASE ANATÔMICA ANIME (Pescoço, Mandíbula, Crânio)    */}
        {/* Proporções clássicas anime: queixo afilado, bochechas suaves  */}
        {/* ============================================================== */}
        {!isolateLayer && (
        <g id="layer-base-body">
          {/* --- PESCOÇO (X: 52..76, Y: 84..106) --- */}
          <path
            d="M 52,86 L 50,106 L 78,106 L 76,86 Z"
            fill={skinBase}
            stroke={skinOutline}
            strokeWidth="1.5"
          />
          {/* Sombra de cel-shading projetada sob o queixo no pescoço */}
          <path
            d="M 52,86 C 58,96 70,96 76,86 L 74,94 C 68,99 60,99 54,94 Z"
            fill={skinShadow}
          />

          {/* --- CRÂNIO & ROSTO ANIME COMPLETO --- */}
          {/* Silhueta contínua anatômica: topo do crânio, têmporas, bochechas e queixo afunilado */}
          <path
            d="M 64,22 C 44,22 36,36 36,56 C 36,70 42,78 52,88 L 64,96 L 76,88 C 86,78 92,70 92,56 C 92,36 84,22 64,22 Z"
            fill={skinBase}
            stroke={skinOutline}
            strokeWidth="1.5"
          />

          {/* Sombra suave de cel-shading nas têmporas e linha da mandíbula direita */}
          <path
            d="M 64,22 C 78,22 88,32 90,48 C 84,36 74,28 64,28 Z"
            fill={skinShadow}
            opacity={0.4}
          />
          <path
            d="M 76,88 L 64,96 L 68,96 L 78,88 Z"
            fill={skinShadow}
          />

          {/* --- ORELHAS (HUMANO VS ELFO COM LINEART COESO) --- */}
          {cfg.race === 'Elfo' || effectiveAccessory === 'elf_ears' ? (
            <g id="ears-elf">
              {/* Orelha Esquerda Longa e Elegante (Aponta para cima e fora) */}
              <path
                d="M 37,58 C 24,54 14,46 10,40 C 14,48 24,60 37,70 Z"
                fill={skinBase}
                stroke={skinOutline}
                strokeWidth="1.5"
              />
              <path
                d="M 35,60 C 26,56 18,50 14,44 C 18,50 26,58 35,66 Z"
                fill={skinShadow}
              />

              {/* Orelha Direita Longa e Elegante */}
              <path
                d="M 91,58 C 104,54 114,46 118,40 C 114,48 104,60 91,70 Z"
                fill={skinBase}
                stroke={skinOutline}
                strokeWidth="1.5"
              />
              <path
                d="M 93,60 C 102,56 110,50 114,44 C 110,50 102,58 93,66 Z"
                fill={skinShadow}
              />
            </g>
          ) : (
            <g id="ears-human">
              {/* Orelha Humana Esquerda: curva anatômica anime integrada à linha do rosto (sem costura vertical) */}
              <path
                d="M 36.8,57.5 C 32,56.2 29.4,60.2 30.2,66 C 30.8,70.6 33.2,74.6 36.4,74.8 C 37.8,74.9 38.8,73.6 39.5,71.8 L 38.5,58 Z"
                fill={skinBase}
              />
              <path
                d="M 36.2,60.8 C 33.4,60.4 32,63.2 32.6,66.8 C 33.1,69.5 34.8,71.4 36.6,71.2 C 37.2,68.6 37,64.2 36.2,60.8 Z"
                fill={skinShadow}
                opacity={0.58}
              />
              <path
                d="M 36.6,57.6 C 32,56.3 29.4,60.2 30.2,66 C 30.8,70.6 33.2,74.6 36.4,74.8 C 37.6,74.8 38.6,73.8 39.2,72.2"
                fill="none"
                stroke={skinOutline}
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M 35.8,61.2 C 33.2,60.8 32,63.4 32.8,66.6 C 33.3,68.6 34.7,69.6 35.8,69"
                fill="none"
                stroke={skinOutline}
                strokeWidth="1.05"
                strokeLinecap="round"
                opacity={0.78}
              />
              <path
                d="M 35.2,65.2 Q 33.9,66.6 35.1,68.2"
                fill="none"
                stroke={skinOutline}
                strokeWidth="1"
                strokeLinecap="round"
                opacity={0.72}
              />

              {/* Orelha Humana Direita: espelho exato integrado à mandíbula */}
              <path
                d="M 91.2,57.5 C 96,56.2 98.6,60.2 97.8,66 C 97.2,70.6 94.8,74.6 91.6,74.8 C 90.2,74.9 89.2,73.6 88.5,71.8 L 89.5,58 Z"
                fill={skinBase}
              />
              <path
                d="M 91.8,60.8 C 94.6,60.4 96,63.2 95.4,66.8 C 94.9,69.5 93.2,71.4 91.4,71.2 C 90.8,68.6 91,64.2 91.8,60.8 Z"
                fill={skinShadow}
                opacity={0.58}
              />
              <path
                d="M 91.4,57.6 C 96,56.3 98.6,60.2 97.8,66 C 97.2,70.6 94.8,74.6 91.6,74.8 C 90.4,74.8 89.4,73.8 88.8,72.2"
                fill="none"
                stroke={skinOutline}
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M 92.2,61.2 C 94.8,60.8 96,63.4 95.2,66.6 C 94.7,68.6 93.3,69.6 92.2,69"
                fill="none"
                stroke={skinOutline}
                strokeWidth="1.05"
                strokeLinecap="round"
                opacity={0.78}
              />
              <path
                d="M 92.8,65.2 Q 94.1,66.6 92.9,68.2"
                fill="none"
                stroke={skinOutline}
                strokeWidth="1"
                strokeLinecap="round"
                opacity={0.72}
              />
            </g>
          )}

          {/* Blush anime suave nas maçãs do rosto */}
          <ellipse cx="44" cy="72" rx="5" ry="2.5" fill={skinBlush} opacity={0.65} />
          <ellipse cx="84" cy="72" rx="5" ry="2.5" fill={skinBlush} opacity={0.65} />
        </g>
        )}

        {/* ============================================================== */}
        {/* CAMADA 3: OLHOS EXPRESSIVOS E DETALHES FACIAIS ANIME          */}
        {/* ============================================================== */}
        {(!isolateLayer || isolateLayer === 'expression') && (
        <g id="layer-facial-features">
          {/* SOBRANCELHAS EXPRESSIVAS */}
          {expression === 'heroic' && (
            <>
              {/* Sobrancelha Esquerda (heroica, arqueada confiante) */}
              <path
                d="M 40,54 C 44,51 50,51 54,53"
                stroke={hairOutline}
                strokeWidth="2.2"
                strokeLinecap="round"
                fill="none"
              />
              {/* Sobrancelha Direita */}
              <path
                d="M 74,53 C 78,51 84,51 88,54"
                stroke={hairOutline}
                strokeWidth="2.2"
                strokeLinecap="round"
                fill="none"
              />
            </>
          )}

          {expression === 'focused' && (
            <>
              <path
                d="M 40,54 L 54,56"
                stroke={hairOutline}
                strokeWidth="2.2"
                strokeLinecap="round"
                fill="none"
              />
              <path
                d="M 74,56 L 88,54"
                stroke={hairOutline}
                strokeWidth="2.2"
                strokeLinecap="round"
                fill="none"
              />
            </>
          )}

          {expression === 'smiling' && (
            <>
              <path
                d="M 40,53 C 44,50 50,50 54,53"
                stroke={hairOutline}
                strokeWidth="2.2"
                strokeLinecap="round"
                fill="none"
              />
              <path
                d="M 74,53 C 78,50 84,50 88,53"
                stroke={hairOutline}
                strokeWidth="2.2"
                strokeLinecap="round"
                fill="none"
              />
            </>
          )}

          {expression === 'fierce' && (
            <>
              <path
                d="M 39,52 L 54,57"
                stroke={hairOutline}
                strokeWidth="2.5"
                strokeLinecap="round"
                fill="none"
              />
              <path
                d="M 74,57 L 89,52"
                stroke={hairOutline}
                strokeWidth="2.5"
                strokeLinecap="round"
                fill="none"
              />
            </>
          )}

          {expression === 'mysterious' && (
            <>
              <path
                d="M 40,53 C 44,51 50,52 54,54"
                stroke={hairOutline}
                strokeWidth="2.2"
                strokeLinecap="round"
                fill="none"
              />
              <path
                d="M 74,53 C 78,50 84,51 88,54"
                stroke={hairOutline}
                strokeWidth="2.2"
                strokeLinecap="round"
                fill="none"
              />
            </>
          )}

          {expression === 'calm' && (
            <>
              <path
                d="M 40,53 C 44,52 50,52 54,54"
                stroke={hairOutline}
                strokeWidth="2"
                strokeLinecap="round"
                fill="none"
              />
              <path
                d="M 74,54 C 78,52 84,52 88,53"
                stroke={hairOutline}
                strokeWidth="2"
                strokeLinecap="round"
                fill="none"
              />
            </>
          )}

          {expression === 'glance_left' && (
            <>
              <path d="M 39,51 C 43,48 49,49 54,52" stroke={hairOutline} strokeWidth="2.1" strokeLinecap="round" fill="none" />
              <path d="M 74,53 C 79,51 84,51 89,53" stroke={hairOutline} strokeWidth="2.1" strokeLinecap="round" fill="none" />
            </>
          )}

          {expression === 'glance_right' && (
            <>
              <path d="M 39,53 C 44,51 49,51 54,53" stroke={hairOutline} strokeWidth="2.1" strokeLinecap="round" fill="none" />
              <path d="M 74,52 C 79,49 85,48 89,51" stroke={hairOutline} strokeWidth="2.1" strokeLinecap="round" fill="none" />
            </>
          )}

          {expression === 'wink_smirk' && (
            <>
              <path d="M 39,53 C 44,49 50,50 54,53" stroke={hairOutline} strokeWidth="2.1" strokeLinecap="round" fill="none" />
              <path d="M 74,52 C 79,49 85,49 89,52" stroke={hairOutline} strokeWidth="2.1" strokeLinecap="round" fill="none" />
            </>
          )}

          {expression === 'cheeky_tongue' && (
            <>
              <path d="M 39,52 C 44,49 50,50 54,54" stroke={hairOutline} strokeWidth="2.1" strokeLinecap="round" fill="none" />
              <path d="M 74,52 C 79,48 85,49 89,53" stroke={hairOutline} strokeWidth="2.1" strokeLinecap="round" fill="none" />
            </>
          )}

          {expression === 'surprised' && (
            <>
              <path d="M 39,46 C 43,41 50,41 54,46" stroke={hairOutline} strokeWidth="2.2" strokeLinecap="round" fill="none" />
              <path d="M 74,46 C 78,41 85,41 89,46" stroke={hairOutline} strokeWidth="2.2" strokeLinecap="round" fill="none" />
            </>
          )}

          {expression === 'kawaii_cute' && (
            <>
              <path d="M 40,51 C 44,49 50,49 54,52" stroke={hairOutline} strokeWidth="1.8" strokeLinecap="round" fill="none" />
              <path d="M 74,52 C 78,49 84,49 88,51" stroke={hairOutline} strokeWidth="1.8" strokeLinecap="round" fill="none" />
              {/* Bochechas Kawaii Rosadas */}
              <ellipse cx="40" cy="73" rx="4.5" ry="2.4" fill="#fb7185" opacity={0.45} />
              <ellipse cx="88" cy="73" rx="4.5" ry="2.4" fill="#fb7185" opacity={0.45} />
            </>
          )}

          {expression === 'annoyed' && (
            <>
              <path d="M 38,51 L 55,56" stroke={hairOutline} strokeWidth="2.4" strokeLinecap="round" fill="none" />
              <path d="M 73,56 L 90,51" stroke={hairOutline} strokeWidth="2.4" strokeLinecap="round" fill="none" />
            </>
          )}

          {expression === 'sleepy' && (
            <>
              <path d="M 40,55 C 44,54 50,55 54,56" stroke={hairOutline} strokeWidth="1.8" strokeLinecap="round" fill="none" />
              <path d="M 74,56 C 78,55 84,54 88,55" stroke={hairOutline} strokeWidth="1.8" strokeLinecap="round" fill="none" />
            </>
          )}

          {expression === 'cordial' && (
            <>
              <path d="M 40,51 C 44,48 50,48 54,51" stroke={hairOutline} strokeWidth="1.8" strokeLinecap="round" fill="none" />
              <path d="M 74,51 C 78,48 84,48 88,51" stroke={hairOutline} strokeWidth="1.8" strokeLinecap="round" fill="none" />
              <ellipse cx="39" cy="73" rx="4.5" ry="2.2" fill="#fda4af" opacity={0.55} />
              <ellipse cx="89" cy="73" rx="4.5" ry="2.2" fill="#fda4af" opacity={0.55} />
            </>
          )}

          {expression === 'knocked_out' && (
            <>
              <path d="M 40,54 L 53,51" stroke={hairOutline} strokeWidth="1.8" strokeLinecap="round" fill="none" />
              <path d="M 75,51 L 88,54" stroke={hairOutline} strokeWidth="1.8" strokeLinecap="round" fill="none" />
            </>
          )}

          {expression === 'thinking' && (
            <>
              <path d="M 40,53 L 54,52" stroke={hairOutline} strokeWidth="1.9" strokeLinecap="round" fill="none" />
              <path d="M 74,49 Q 81,46 88,50" stroke={hairOutline} strokeWidth="1.9" strokeLinecap="round" fill="none" />
            </>
          )}

          {expression === 'eureka' && (
            <>
              <path d="M 39,49 Q 47,45 55,49" stroke={hairOutline} strokeWidth="1.9" strokeLinecap="round" fill="none" />
              <path d="M 73,49 Q 81,45 89,49" stroke={hairOutline} strokeWidth="1.9" strokeLinecap="round" fill="none" />
            </>
          )}

          {/* OLHOS ANIME EXPRESSIVOS (Com esclera branca pura, íris cel-shading e duplo brilho especular) */}
          {expression === 'cordial' ? (
            <>
              {/* Olhos felizes ^.^ */}
              <path d="M 39,66 C 43,57 51,57 55,66" stroke={eyeLash} strokeWidth="2.6" strokeLinecap="round" fill="none" />
              <path d="M 73,66 C 77,57 85,57 89,66" stroke={eyeLash} strokeWidth="2.6" strokeLinecap="round" fill="none" />
            </>
          ) : expression === 'sleepy' ? (
            <>
              {/* Olhos sonolentos semicerrados */}
              <path d="M 40,63 C 44,67 50,67 54,63" stroke={eyeLash} strokeWidth="2.4" strokeLinecap="round" fill="none" />
              <path d="M 40,63 L 54,63" stroke={skinShadow} strokeWidth="1.2" opacity="0.6" />
              <path d="M 74,63 C 78,67 84,67 88,63" stroke={eyeLash} strokeWidth="2.4" strokeLinecap="round" fill="none" />
              <path d="M 74,63 L 88,63" stroke={skinShadow} strokeWidth="1.2" opacity="0.6" />
            </>
          ) : expression === 'knocked_out' ? (
            <>
              {/* Olhos x.x */}
              <path d="M 41,59 L 53,69 M 53,59 L 41,69" stroke={eyeLash} strokeWidth="2.5" strokeLinecap="round" />
              <path d="M 75,59 L 87,69 M 87,59 L 75,69" stroke={eyeLash} strokeWidth="2.5" strokeLinecap="round" />
            </>
          ) : expression !== 'calm' ? (
            <>
              {/* --- OLHO ESQUERDO (X: 40..54, Y: 58..70) --- */}
              {expression === 'wink_smirk' || expression === 'cheeky_tongue' ? (
                <path
                  d={expression === 'cheeky_tongue' ? 'M 40,61 L 52,64 L 40,67' : 'M 40,65 C 44,60 50,60 54,65'}
                  stroke={eyeLash}
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  fill="none"
                />
              ) : (
                <>
                  {/* Esclera Branca Limpa */}
                  <ellipse
                    cx="47"
                    cy="64"
                    rx={expression === 'surprised' ? 7.8 : expression === 'kawaii_cute' ? 7.6 : 7}
                    ry={expression === 'surprised' ? 7.2 : expression === 'kawaii_cute' ? 6.4 : 5}
                    fill="#ffffff"
                  />
                  {/* Sombra sutil da pálpebra superior */}
                  {expression !== 'surprised' && (
                    <path d="M 40,61 C 44,63 50,63 54,61 L 54,63 C 50,65 44,65 40,63 Z" fill="#cbd5e1" />
                  )}

                  {/* Íris Colorida Vibrante com Cel-Shading */}
                  <g transform={`translate(${eyeShiftX}, ${eyeShiftY})`}>
                    <ellipse
                      cx="47"
                      cy="64"
                      rx={expression === 'surprised' ? 2.8 : expression === 'kawaii_cute' ? 5.2 : 4.2}
                      ry={expression === 'surprised' ? 2.8 : expression === 'kawaii_cute' ? 5.4 : 4.2}
                      fill={eyeBase}
                    />
                    <path d="M 43,62 C 45,60 49,60 51,62 L 51,64 C 49,63 45,63 43,64 Z" fill={eyeShadow} />
                    <ellipse cx="47" cy="65.5" rx="2.8" ry="1.4" fill={eyeHighlight} />

                    {/* Pupila Central Escura */}
                    <circle
                      cx="47"
                      cy="64"
                      r={expression === 'surprised' ? 1.3 : expression === 'kawaii_cute' ? 2.5 : 2.1}
                      fill={eyePupil}
                    />

                    {/* BRILHOS ESPECULARES ANIME (Duplo destaque branco vivo) */}
                    <circle cx="44.8" cy="61.5" r={expression === 'kawaii_cute' ? 2 : 1.4} fill="#ffffff" />
                    {(cfg.eyeSparkle || expression === 'kawaii_cute') && (
                      <circle cx="49.5" cy="66.2" r={expression === 'kawaii_cute' ? 1.2 : 0.8} fill="#ffffff" />
                    )}
                  </g>

                  {/* Delineador / Cílios Superiores Elegantes Estilo Anime */}
                  <path
                    d={expression === 'surprised' ? 'M 39,62 C 41,54 47,53 55,58' : 'M 39,63 C 41,59 47,58 55,60'}
                    stroke={eyeLash}
                    strokeWidth="2.4"
                    strokeLinecap="round"
                    fill="none"
                  />
                  {/* Linha Inferior Delicada */}
                  <path
                    d="M 43,69 C 46,70 50,70 53,69"
                    stroke={eyeLash}
                    strokeWidth="1.2"
                    strokeLinecap="round"
                    fill="none"
                  />
                </>
              )}

              {/* --- OLHO DIREITO (X: 74..88, Y: 58..70) --- */}
              {/* Esclera Branca Limpa */}
              <ellipse
                cx="81"
                cy="64"
                rx={expression === 'surprised' ? 7.8 : expression === 'kawaii_cute' ? 7.6 : 7}
                ry={expression === 'surprised' ? 7.2 : expression === 'kawaii_cute' ? 6.4 : 5}
                fill="#ffffff"
              />
              {expression !== 'surprised' && (
                <path d="M 74,61 C 78,63 84,63 88,61 L 88,63 C 84,65 78,65 74,63 Z" fill="#cbd5e1" />
              )}

              {/* Íris Colorida */}
              <g transform={`translate(${eyeShiftX}, ${eyeShiftY})`}>
                <ellipse
                  cx="81"
                  cy="64"
                  rx={expression === 'surprised' ? 2.8 : expression === 'kawaii_cute' ? 5.2 : 4.2}
                  ry={expression === 'surprised' ? 2.8 : expression === 'kawaii_cute' ? 5.4 : 4.2}
                  fill={eyeBase}
                />
                <path d="M 77,62 C 79,60 83,60 85,62 L 85,64 C 83,63 79,63 77,64 Z" fill={eyeShadow} />
                <ellipse cx="81" cy="65.5" rx="2.8" ry="1.4" fill={eyeHighlight} />

                {/* Pupila */}
                <circle
                  cx="81"
                  cy="64"
                  r={expression === 'surprised' ? 1.3 : expression === 'kawaii_cute' ? 2.5 : 2.1}
                  fill={eyePupil}
                />
                {expression === 'kawaii_cute' && (
                  <>
                    <circle cx="78.8" cy="61.5" r="2" fill="#ffffff" />
                    <circle cx="83.5" cy="66.2" r="1.2" fill="#ffffff" />
                  </>
                )}
              </g>

              {/* Delineador Superior Direito */}
              <path
                d={expression === 'surprised' ? 'M 73,58 C 81,53 87,54 89,62' : 'M 73,60 C 81,58 87,59 89,63'}
                stroke={eyeLash}
                strokeWidth="2.4"
                strokeLinecap="round"
                fill="none"
              />
              {/* Linha Inferior */}
              <path
                d="M 75,69 C 78,70 82,70 85,69"
                stroke={eyeLash}
                strokeWidth="1.2"
                strokeLinecap="round"
                fill="none"
              />

              {/* Brilhos Especulares */}
              <circle cx="79" cy="62" r="1.5" fill="#ffffff" />
              {cfg.eyeSparkle && <circle cx="83" cy="66" r="0.8" fill="#ffffff" />}
            </>
          ) : (
            <>
              {/* Olhos Fechados Serenos / Sorriso Zen Anime (^ ^) */}
              <path
                d="M 40,65 C 44,61 50,61 54,65"
                stroke={eyeLash}
                strokeWidth="2.2"
                strokeLinecap="round"
                fill="none"
              />
              <path
                d="M 74,65 C 78,61 84,61 88,65"
                stroke={eyeLash}
                strokeWidth="2.2"
                strokeLinecap="round"
                fill="none"
              />
            </>
          )}

          {/* NARIZ ANIME SUTIL (Ponto delicado em cel-shading, sem ruído) */}
          <path d="M 63,75 L 65,77 L 63,78" stroke={skinOutline} strokeWidth="1.2" fill="none" strokeLinecap="round" />

          {/* BOCA ANIME LIMPA E EXPRESSIVA */}
          {expression === 'heroic' && (
            <path
              d="M 58,84 C 62,86 66,86 70,84"
              stroke={skinOutline}
              strokeWidth="1.8"
              strokeLinecap="round"
              fill="none"
            />
          )}

          {expression === 'focused' && (
            <path
              d="M 59,84 L 69,84"
              stroke={skinOutline}
              strokeWidth="1.8"
              strokeLinecap="round"
              fill="none"
            />
          )}

          {expression === 'smiling' && (
            <path
              d="M 57,83 C 62,87 66,87 71,83"
              stroke={skinOutline}
              strokeWidth="2"
              strokeLinecap="round"
              fill="none"
            />
          )}

          {expression === 'fierce' && (
            <path
              d="M 56,83 C 60,86 68,86 72,83 L 70,86 C 66,88 62,88 58,86 Z"
              fill="#ffffff"
              stroke={skinOutline}
              strokeWidth="1.5"
            />
          )}

          {expression === 'mysterious' && (
            <path
              d="M 58,84 C 62,84 66,84 69,82"
              stroke={skinOutline}
              strokeWidth="1.8"
              strokeLinecap="round"
              fill="none"
            />
          )}

          {expression === 'calm' && (
            <path
              d="M 60,84 C 62,85 66,85 68,84"
              stroke={skinOutline}
              strokeWidth="1.6"
              strokeLinecap="round"
              fill="none"
            />
          )}

          {expression === 'glance_left' && (
            <path
              d="M 57,84 C 61,85 66,84 70,82"
              stroke={skinOutline}
              strokeWidth="1.8"
              strokeLinecap="round"
              fill="none"
            />
          )}

          {expression === 'glance_right' && (
            <path
              d="M 58,82 C 62,84 67,85 71,84"
              stroke={skinOutline}
              strokeWidth="1.8"
              strokeLinecap="round"
              fill="none"
            />
          )}

          {expression === 'wink_smirk' && (
            <path
              d="M 57,82 C 62,86 68,86 72,81"
              stroke={skinOutline}
              strokeWidth="2"
              strokeLinecap="round"
              fill="none"
            />
          )}

          {expression === 'cheeky_tongue' && (
            <g id="mouth-cheeky-tongue">
              <path d="M 56,82 C 61,85 67,85 72,81" stroke={skinOutline} strokeWidth="2" strokeLinecap="round" fill="none" />
              <path d="M 62,83 C 62,90 69,91 69,83 Z" fill="#fb7185" stroke="#be123c" strokeWidth="1.2" strokeLinejoin="round" />
              <line x1="65.5" y1="84" x2="65.5" y2="88" stroke="#be123c" strokeWidth="0.9" strokeLinecap="round" />
            </g>
          )}

          {expression === 'surprised' && (
            <ellipse cx="64" cy="85" rx="2.5" ry="3" fill="#450a0a" stroke={skinOutline} strokeWidth="1.5" />
          )}

          {expression === 'kawaii_cute' && (
            <path
              d="M 57,83 C 59,86 62,86 64,83 C 66,86 69,86 71,83"
              stroke={skinOutline}
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            />
          )}

          {expression === 'annoyed' && (
            <path
              d="M 52,84 Q 58,82 65,86"
              stroke={skinOutline}
              strokeWidth="2"
              strokeLinecap="round"
              fill="none"
            />
          )}

          {expression === 'sleepy' && (
            <ellipse cx="64" cy="86" rx="3.2" ry="3.6" fill="#450a0a" stroke={skinOutline} strokeWidth="1.4" />
          )}

          {expression === 'cordial' && (
            <path
              d="M 54,81 Q 64,92 74,81 Z"
              fill="#ffffff"
              stroke={skinOutline}
              strokeWidth="1.7"
              strokeLinejoin="round"
            />
          )}

          {expression === 'knocked_out' && (
            <path
              d="M 55,85 Q 59,81 64,85 Q 69,89 73,85"
              stroke={skinOutline}
              strokeWidth="1.9"
              strokeLinecap="round"
              fill="none"
            />
          )}

          {expression === 'thinking' && (
            <path
              d="M 60,84 Q 64,82 68,85"
              stroke={skinOutline}
              strokeWidth="1.8"
              strokeLinecap="round"
              fill="none"
            />
          )}

          {expression === 'eureka' && (
            <path
              d="M 56,82 Q 64,91 72,82 Z"
              fill="#fb7185"
              stroke={skinOutline}
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
          )}
        </g>
        )}

        {/* ============================================================== */}
        {/* CAMADA 4: VESTIMENTAS E PEITORAL (ROUPAS DETALHADAS & ÚNICAS)  */}
        {/* ============================================================== */}
        {(!isolateLayer || isolateLayer === 'robe') && (
        <g id="layer-garments">
          {isolateLayer === 'robe' && (
            <ellipse cx="64" cy="100" rx="18" ry="6" fill="#020617" opacity="0.85" />
          )}
          {/* 1. MANTO DE ARQUIMAGO (Estola bordada, medalhão e manto principal) */}
          {cfg.robeStyle === 'archmage' && (
            <g id="garment-archmage">
              {/* Ombros e Manto Principal */}
              <path
                d="M 8,128 C 12,110 24,102 46,100 L 54,104 L 74,104 L 82,100 C 104,102 116,110 120,128 Z"
                fill={robeBase}
                stroke={robeOutline}
                strokeWidth="1.8"
              />
              {/* Sombra lateral do manto */}
              <path
                d="M 74,104 L 82,100 C 104,102 116,110 120,128 L 92,128 C 88,118 80,108 74,104 Z"
                fill={robeShadow}
              />

              {/* Estola Sagrada Bordada em Ouro Descendo pelo Peito */}
              <path
                d="M 50,102 L 48,128 L 58,128 L 56,104 Z"
                fill={robeTrim}
                stroke={trimShadow}
                strokeWidth="1"
              />
              <path
                d="M 70,104 L 72,128 L 80,128 L 78,102 Z"
                fill={robeTrim}
                stroke={trimShadow}
                strokeWidth="1"
              />
              {/* Bordados Rúnicos na Estola */}
              <circle cx="53" cy="112" r="1.5" fill="#ffffff" />
              <circle cx="53" cy="120" r="1.5" fill="#ffffff" />
              <circle cx="75" cy="112" r="1.5" fill="#ffffff" />
              <circle cx="75" cy="120" r="1.5" fill="#ffffff" />

              {/* Medalhão / Broche de Grande Mestre com Cristal e Corrente */}
              <path d="M 54,104 C 58,110 70,110 74,104" stroke="#fbbf24" strokeWidth="1.5" fill="none" />
              <polygon points="64,108 70,114 64,120 58,114" fill="#fbbf24" stroke="#b45309" strokeWidth="1.2" />
              <circle cx="64" cy="114" r="3" fill={eyeBase} />
              <circle cx="63" cy="113" r="1" fill="#ffffff" />
            </g>
          )}

          {/* 2. TÚNICA DE APRENDIZ (Aventureiro com cadarços cruzados em X e cinto) */}
          {cfg.robeStyle === 'apprentice' && (
            <g id="garment-apprentice">
              {/* Ombros e Tecido da Túnica */}
              <path
                d="M 8,128 C 12,112 24,104 46,102 L 54,106 L 74,106 L 82,102 C 104,104 116,112 120,128 Z"
                fill={robeBase}
                stroke={robeOutline}
                strokeWidth="1.8"
              />
              {/* Sombra dos ombros */}
              <path
                d="M 74,106 L 82,102 C 104,104 116,112 120,128 L 86,128 C 82,118 78,110 74,106 Z"
                fill={robeShadow}
              />

              {/* Gola Dobrada de Algodão / Linho */}
              <path
                d="M 48,102 L 56,112 L 64,106 L 56,102 Z"
                fill={robeTrim}
                stroke={trimShadow}
                strokeWidth="1.2"
              />
              <path
                d="M 80,102 L 72,112 L 64,106 L 72,102 Z"
                fill={robeTrim}
                stroke={trimShadow}
                strokeWidth="1.2"
              />

              {/* Cadarços Cruzados em X no Peito */}
              <line x1="58" y1="110" x2="70" y2="118" stroke="#fde047" strokeWidth="1.8" strokeLinecap="round" />
              <line x1="70" y1="110" x2="58" y2="118" stroke="#fde047" strokeWidth="1.8" strokeLinecap="round" />
              <line x1="60" y1="120" x2="68" y2="126" stroke="#fde047" strokeWidth="1.8" strokeLinecap="round" />
              <line x1="68" y1="120" x2="60" y2="126" stroke="#fde047" strokeWidth="1.8" strokeLinecap="round" />

              {/* Cinta Transversal de Couro com Fivela de Cobre */}
              <path d="M 28,128 L 86,102" stroke="#78350f" strokeWidth="4" />
              <path d="M 28,128 L 86,102" stroke="#b45309" strokeWidth="1.5" />
              <rect x="54" y="112" width="6" height="6" rx="1" fill="#f59e0b" stroke="#78350f" strokeWidth="1" />
            </g>
          )}

          {/* 3. PEITORAL DE BATALHA (Armadura de Aço Segmentada / Paladino) */}
          {cfg.robeStyle === 'armored' && (
            <g id="garment-armored">
              {/* Gorjal de Aço Protegendo o Pescoço */}
              <path
                d="M 46,98 C 54,104 74,104 82,98 L 86,106 L 42,106 Z"
                fill="#94a3b8"
                stroke="#334155"
                strokeWidth="1.5"
              />
              <path d="M 48,102 L 80,102" stroke="#f1f5f9" strokeWidth="1.2" />

              {/* Peitoral de Aço Polido */}
              <path
                d="M 12,128 C 16,112 28,104 46,104 L 64,108 L 82,104 C 100,104 112,112 116,128 Z"
                fill="#cbd5e1"
                stroke="#334155"
                strokeWidth="1.8"
              />
              {/* Sombra da Couraça (Lado Direito) */}
              <path
                d="M 64,108 L 82,104 C 100,104 112,112 116,128 L 74,128 C 72,120 68,114 64,108 Z"
                fill="#64748b"
              />
              {/* Aresta Central de Reforço do Peito */}
              <line x1="64" y1="108" x2="64" y2="128" stroke="#f8fafc" strokeWidth="2" />
              <line x1="65" y1="108" x2="65" y2="128" stroke="#334155" strokeWidth="1" />

              {/* Ombreiras Pesadas Segmentadas de Aço com Rebites de Ouro */}
              {/* Ombreira Esquerda */}
              <path
                d="M 6,128 C 8,112 18,102 36,100 L 38,116 L 12,128 Z"
                fill="#94a3b8"
                stroke="#1e293b"
                strokeWidth="1.6"
              />
              <circle cx="20" cy="110" r="1.5" fill="#fbbf24" stroke="#b45309" strokeWidth="0.8" />
              <circle cx="30" cy="106" r="1.5" fill="#fbbf24" stroke="#b45309" strokeWidth="0.8" />

              {/* Ombreira Direita */}
              <path
                d="M 122,128 C 120,112 110,102 92,100 L 90,116 L 116,128 Z"
                fill="#475569"
                stroke="#0f172a"
                strokeWidth="1.6"
              />
              <circle cx="108" cy="110" r="1.5" fill="#fbbf24" stroke="#b45309" strokeWidth="0.8" />
              <circle cx="98" cy="106" r="1.5" fill="#fbbf24" stroke="#b45309" strokeWidth="0.8" />
            </g>
          )}

          {/* 4. ARMADURA VULCÂNICA / DRACÔNICA (Escamas Pontiagudas e Núcleo Magmático) */}
          {cfg.robeStyle === 'draconic' && (
            <g id="garment-draconic">
              {/* Placas de Escamas Vulcânicas Carmesins */}
              <path
                d="M 8,128 C 12,112 24,102 46,100 L 64,106 L 82,100 C 104,102 116,112 120,128 Z"
                fill="#450a0a"
                stroke="#1c1917"
                strokeWidth="1.8"
              />
              {/* Fissuras de Magma Incandescente */}
              <path d="M 46,104 L 54,116 L 64,120 L 74,116 L 82,104" stroke="#f97316" strokeWidth="2.5" fill="none" strokeLinejoin="round" />
              <path d="M 46,104 L 54,116 L 64,120 L 74,116 L 82,104" stroke="#fef08a" strokeWidth="1" fill="none" strokeLinejoin="round" />

              {/* Núcleo do Olho do Dragão / Coração Magmático no Centro */}
              <polygon points="64,112 72,120 64,128 56,120" fill="#dc2626" stroke="#f97316" strokeWidth="1.5" />
              <ellipse cx="64" cy="120" rx="2" ry="5" fill="#fef08a" />
              <circle cx="64" cy="120" r="1.5" fill="#7f1d1d" />

              {/* Espigões de Chifre de Dragão nas Ombreiras */}
              <path
                d="M 6,128 C 8,110 16,98 28,92 C 26,104 32,112 38,116 L 14,128 Z"
                fill="#7f1d1d"
                stroke="#450a0a"
                strokeWidth="1.6"
              />
              <path d="M 28,92 C 22,96 16,106 14,120" stroke="#f97316" strokeWidth="1.5" fill="none" />

              <path
                d="M 122,128 C 120,110 112,98 100,92 C 102,104 96,112 90,116 L 114,128 Z"
                fill="#450a0a"
                stroke="#1c1917"
                strokeWidth="1.6"
              />
              <path d="M 100,92 C 106,96 112,106 114,120" stroke="#ea580c" strokeWidth="1.5" fill="none" />
            </g>
          )}

          {/* 5. VESTES ETÉREAS (Manto Astral Translúcido com Constelações) */}
          {cfg.robeStyle === 'ethereal' && (
            <g id="garment-ethereal">
              {/* Tecido Astral Fluido */}
              <path
                d="M 8,128 C 12,110 24,102 46,100 L 54,104 L 74,104 L 82,100 C 104,102 116,110 120,128 Z"
                fill={robeBase}
                stroke={robeOutline}
                strokeWidth="1.8"
              />
              {/* Véus Translúcidos com Degradê Etéreo */}
              <path
                d="M 12,128 C 18,106 32,98 48,98 L 64,110 L 80,98 C 96,98 110,106 116,128 Z"
                fill={robeHighlight}
                opacity={0.45}
              />
              {/* Fitas Cósmicas Cruzadas com Brilho Estelar */}
              <path d="M 36,102 C 48,116 64,124 72,128" stroke={trimLight} strokeWidth="2" strokeLinecap="round" fill="none" />
              <path d="M 92,102 C 80,116 64,124 56,128" stroke={trimLight} strokeWidth="2" strokeLinecap="round" fill="none" />

              {/* Estrelas da Constelação Gravadas */}
              <circle cx="64" cy="106" r="3" fill="#ffffff" />
              <circle cx="64" cy="106" r="5" fill={robeTrim} opacity={0.45} />
              <circle cx="48" cy="116" r="1.5" fill={trimLight} />
              <circle cx="80" cy="116" r="1.5" fill={trimLight} />
            </g>
          )}

          {/* 6. TRAJE DAS SOMBRAS (Cowl de Couro com Correias, Fivelas e Bandoleira) */}
          {cfg.robeStyle === 'shadow_cowl' && (
            <g id="garment-shadow-cowl">
              {/* Colarinho Alto e Fivelas */}
              <path
                d="M 44,94 L 84,94 L 88,106 L 40,106 Z"
                fill={robeShadow}
                stroke={robeOutline}
                strokeWidth="1.5"
              />
              {/* Dupla Correia com Fivelas Metálicas */}
              <line x1="42" y1="98" x2="86" y2="98" stroke={robeOutline} strokeWidth="2" />
              <rect x="62" y="96" width="4" height="4" fill={trimLight} stroke={trimShadow} strokeWidth="0.8" />
              <line x1="42" y1="103" x2="86" y2="103" stroke={robeOutline} strokeWidth="2" />
              <rect x="62" y="101" width="4" height="4" fill={trimLight} stroke={trimShadow} strokeWidth="0.8" />

              {/* Colete Tático Furtivo */}
              <path
                d="M 8,128 C 12,112 24,104 46,104 L 64,108 L 82,104 C 104,104 116,112 120,128 Z"
                fill={robeBase}
                stroke={robeOutline}
                strokeWidth="1.8"
              />
              <path
                d="M 64,108 L 82,104 C 104,104 116,112 120,128 L 86,128 Z"
                fill={robeShadow}
              />

              {/* Bandoleira Transversal com Adagas Arcanas */}
              <path d="M 22,128 L 96,102" stroke={robeOutline} strokeWidth="4.5" />
              <path d="M 22,128 L 96,102" stroke={robeTrim} strokeWidth="1.2" />
              {/* Empunhaduras de Adagas no Coldre */}
              <rect x="42" y="114" width="4" height="7" rx="1" fill={trimLight} stroke={trimShadow} strokeWidth="0.8" transform="rotate(-20 42 114)" />
              <rect x="58" y="108" width="4" height="7" rx="1" fill={trimLight} stroke={trimShadow} strokeWidth="0.8" transform="rotate(-20 58 108)" />
            </g>
          )}

          {/* 7. MANTO REAL IMPERIAL */}
          {cfg.robeStyle === 'royal_cloak' && (
            <g id="garment-royal-cloak">
              {/* Gola Real Alta */}
              <path d="M 38,94 L 54,104 L 74,104 L 90,94 L 86,108 L 42,108 Z" fill={robeTrim} stroke={trimShadow} strokeWidth="1.4" />
              {/* Manto Principal */}
              <path d="M 8,128 C 12,108 26,102 48,102 L 64,112 L 80,102 C 102,102 116,108 120,128 Z" fill={robeBase} stroke={robeOutline} strokeWidth="1.8" />
              <path d="M 46,106 L 64,128 L 82,106 L 72,128 L 56,128 Z" fill={robeHighlight} opacity={0.45} />
              {/* Ombreiras Reais com Franjas */}
              <ellipse cx="32" cy="110" rx="10" ry="5" fill={robeTrim} stroke={trimShadow} strokeWidth="1.2" />
              <ellipse cx="96" cy="110" rx="10" ry="5" fill={robeTrim} stroke={trimShadow} strokeWidth="1.2" />
              {/* Broche Imperial Central */}
              <polygon points="64,106 70,113 64,120 58,113" fill={trimLight} stroke={trimShadow} strokeWidth="1.2" />
              <circle cx="64" cy="113" r="2.2" fill="#ffffff" />
            </g>
          )}

          {/* 8. VESTES CELESTIAIS ALADAS */}
          {cfg.robeStyle === 'celestial_wings' && (
            <g id="garment-celestial-wings">
              {/* Asas Estilizadas nos Ombros */}
              <path d="M 6,122 C 10,98 28,94 44,106 L 34,124 Z" fill="#f8fafc" stroke={robeTrim} strokeWidth="1.5" />
              <path d="M 122,122 C 118,98 100,94 84,106 L 94,124 Z" fill="#f8fafc" stroke={robeTrim} strokeWidth="1.5" />
              <path d="M 12,116 C 18,104 30,102 40,108" stroke={trimLight} strokeWidth="1.2" fill="none" />
              <path d="M 116,116 C 110,104 98,102 88,108" stroke={trimLight} strokeWidth="1.2" fill="none" />
              {/* Túnica Celestial Clara */}
              <path d="M 16,128 C 20,108 32,102 50,102 L 64,110 L 78,102 C 96,102 108,108 112,128 Z" fill={robeBase} stroke={robeOutline} strokeWidth="1.6" />
              {/* Estola Dourada Cruzada */}
              <path d="M 48,102 L 64,118 L 80,102" stroke={robeTrim} strokeWidth="3.5" fill="none" strokeLinecap="round" />
              <circle cx="64" cy="118" r="4" fill={trimLight} stroke={trimShadow} strokeWidth="1" />
            </g>
          )}

          {/* 9. SOBRETUDO DA ACADEMIA */}
          {cfg.robeStyle === 'scholar_coat' && (
            <g id="garment-scholar-coat">
              {/* Camisa Interna + Lenço */}
              <path d="M 48,100 L 80,100 L 74,128 L 54,128 Z" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.2" />
              <polygon points="64,104 70,114 64,124 58,114" fill={robeTrim} stroke={trimShadow} strokeWidth="1" />
              {/* Sobretudo Longo com Lapelas */}
              <path d="M 10,128 C 14,108 28,102 48,100 L 56,128 L 10,128 Z" fill={robeBase} stroke={robeOutline} strokeWidth="1.6" />
              <path d="M 118,128 C 114,108 100,102 80,100 L 72,128 L 118,128 Z" fill={robeBase} stroke={robeOutline} strokeWidth="1.6" />
              <path d="M 48,100 L 42,114 L 54,122" fill={robeHighlight} stroke={robeOutline} strokeWidth="1" />
              <path d="M 80,100 L 86,114 L 74,122" fill={robeHighlight} stroke={robeOutline} strokeWidth="1" />
              {/* Botões Rúnicos */}
              <circle cx="46" cy="120" r="1.8" fill={robeTrim} />
              <circle cx="82" cy="120" r="1.8" fill={robeTrim} />
            </g>
          )}

          {/* 10. COLETE DE ANDARILHO */}
          {cfg.robeStyle === 'nomad_vest' && (
            <g id="garment-nomad-vest">
              {/* Mangas Leves */}
              <path d="M 10,128 C 14,110 26,104 44,104 L 84,104 C 102,104 114,110 118,128 Z" fill={robeHighlight} stroke={robeOutline} strokeWidth="1.5" />
              {/* Colete Central */}
              <path d="M 32,128 L 38,102 L 56,108 L 72,108 L 90,102 L 96,128 Z" fill={robeBase} stroke={robeOutline} strokeWidth="1.6" />
              {/* Cinto Transversal com Fivela */}
              <path d="M 34,124 L 88,104" stroke={robeTrim} strokeWidth="3.2" />
              <rect x="58" y="111" width="6" height="6" rx="1" fill={trimLight} stroke={trimShadow} strokeWidth="1" />
            </g>
          )}

          {/* 11. SOBERANO DO VAZIO (DESBLOQUEÁVEL) */}
          {cfg.robeStyle === 'void_sovereign' && (
            <g id="garment-void-sovereign">
              <path d="M 4,128 C 10,106 24,96 42,96 L 86,96 C 104,96 118,106 124,128 Z" fill={robeShadow} stroke={robeTrim} strokeWidth="1.7" />
              <path d="M 22,100 L 42,92 L 50,108 L 30,118 Z" fill={robeHighlight} stroke={trimLight} strokeWidth="1.2" />
              <path d="M 106,100 L 86,92 L 78,108 L 98,118 Z" fill={robeHighlight} stroke={trimLight} strokeWidth="1.2" />
              <path d="M 44,102 L 64,116 L 84,102 L 88,128 L 40,128 Z" fill={robeBase} stroke={robeTrim} strokeWidth="1.3" />
              <circle cx="64" cy="117" r="4.5" fill={robeOutline} stroke={trimLight} strokeWidth="1.5" />
              <circle cx="64" cy="117" r="2" fill={robeTrim} />
              <path d="M 52,124 L 64,120 L 76,124" fill="none" stroke={trimLight} strokeWidth="1.2" strokeLinecap="round" />
            </g>
          )}

          {/* 12. CAMPEÃO DO COLISEU (DESBLOQUEÁVEL) */}
          {cfg.robeStyle === 'colosseum_champion' && (
            <g id="garment-colosseum-champion">
              <path d="M 8,128 C 12,108 26,99 44,99 L 84,99 C 102,99 116,108 120,128 Z" fill={robeShadow} stroke={robeOutline} strokeWidth="1.6" />
              <path d="M 22,102 C 30,96 42,96 46,108 C 36,112 24,110 22,102 Z" fill={robeTrim} stroke={trimShadow} strokeWidth="1.3" />
              <path d="M 106,102 C 98,96 86,96 82,108 C 92,112 104,110 106,102 Z" fill={robeTrim} stroke={trimShadow} strokeWidth="1.3" />
              <path d="M 38,104 L 90,104 L 84,128 L 44,128 Z" fill={robeBase} stroke={robeTrim} strokeWidth="1.6" />
              <path d="M 46,104 L 64,128 L 82,104" fill="none" stroke={trimLight} strokeWidth="2.4" />
              <polygon points="64,108 69,116 64,123 59,116" fill={trimLight} stroke={trimShadow} strokeWidth="1.1" />
            </g>
          )}

          {/* 13. MANTO DA FÊNIX (DESBLOQUEÁVEL) */}
          {cfg.robeStyle === 'phoenix_mantle' && (
            <g id="garment-phoenix-mantle">
              <path d="M 4,128 C 8,104 20,96 36,100 L 92,100 C 108,96 120,104 124,128 Z" fill={robeShadow} stroke={robeOutline} strokeWidth="1.6" />
              <path d="M 16,106 L 34,98 L 40,114 L 18,124 Z" fill={robeHighlight} stroke={trimLight} strokeWidth="1.1" />
              <path d="M 112,106 L 94,98 L 88,114 L 110,124 Z" fill={robeHighlight} stroke={trimLight} strokeWidth="1.1" />
              <path d="M 40,102 L 64,118 L 88,102 L 94,128 L 34,128 Z" fill={robeBase} stroke={robeTrim} strokeWidth="1.4" />
              <path d="M 52,106 L 64,122 L 76,106" fill={trimLight} stroke={trimShadow} strokeWidth="1.2" />
              <circle cx="64" cy="116" r="3.4" fill="#fff7ed" stroke={robeTrim} strokeWidth="1.3" />
            </g>
          )}

          {/* 14. ORÁCULO ASTRAL (DESBLOQUEÁVEL) */}
          {cfg.robeStyle === 'astral_oracle' && (
            <g id="garment-astral-oracle">
              <path d="M 6,128 C 12,106 26,98 44,98 L 84,98 C 102,98 116,106 122,128 Z" fill={robeShadow} stroke={robeTrim} strokeWidth="1.6" />
              <path d="M 38,98 Q 64,116 90,98 L 96,128 L 32,128 Z" fill={robeBase} stroke={trimLight} strokeWidth="1.4" />
              <circle cx="64" cy="112" r="5" fill={trimLight} stroke={trimShadow} strokeWidth="1.2" />
              <path d="M 48,122 Q 64,114 80,122" fill="none" stroke={robeTrim} strokeWidth="1.3" />
              <circle cx="30" cy="112" r="1.5" fill={trimLight} />
              <circle cx="98" cy="112" r="1.5" fill={trimLight} />
              <circle cx="44" cy="122" r="1.3" fill={trimLight} />
              <circle cx="84" cy="122" r="1.3" fill={trimLight} />
            </g>
          )}

          {/* 15. CAPA DOS ESPINHOS DE ELDORIA (EXPEDIÇÃO) */}
          {cfg.robeStyle === 'briar_cloak' && (
            <g id="garment-briar-cloak">
              <path d="M 6,128 C 10,108 24,98 44,98 L 84,98 C 104,98 118,108 122,128 Z" fill={robeBase} stroke={robeOutline} strokeWidth="1.6" />
              <path d="M 16,108 L 32,100 L 42,118 L 20,126 Z" fill={robeShadow} stroke={trimShadow} strokeWidth="1.2" />
              <path d="M 112,108 L 96,100 L 86,118 L 108,126 Z" fill={robeShadow} stroke={trimShadow} strokeWidth="1.2" />
              <path d="M 42,102 Q 64,114 86,102" fill="none" stroke={robeTrim} strokeWidth="2.4" strokeLinecap="round" />
              <path d="M 46,112 L 54,106 L 52,118 Z" fill={trimLight} />
              <path d="M 82,112 L 74,106 L 76,118 Z" fill={trimLight} />
              <circle cx="64" cy="110" r="3" fill={trimLight} stroke={trimShadow} strokeWidth="1" />
            </g>
          )}

          {/* 16. CASACO DA ALIANÇA DA COSTA (EXPEDIÇÃO) */}
          {cfg.robeStyle === 'coast_admiral_coat' && (
            <g id="garment-coast-admiral-coat">
              <path d="M 8,128 C 12,108 26,99 44,99 L 84,99 C 102,99 116,108 120,128 Z" fill={robeBase} stroke={robeOutline} strokeWidth="1.6" />
              <path d="M 38,99 L 52,128 L 76,128 L 90,99" fill={robeHighlight} opacity="0.35" />
              <rect x="20" y="99" width="16" height="6" rx="1.5" fill={robeTrim} stroke={trimShadow} strokeWidth="1" />
              <rect x="92" y="99" width="16" height="6" rx="1.5" fill={robeTrim} stroke={trimShadow} strokeWidth="1" />
              <path d="M 44,102 L 64,120 L 84,102" fill="none" stroke={trimLight} strokeWidth="2" />
              <circle cx="52" cy="120" r="2" fill={robeTrim} />
              <circle cx="76" cy="120" r="2" fill={robeTrim} />
            </g>
          )}

          {/* 17. MANTO DA FORJA VULCANO (EXPEDIÇÃO) */}
          {cfg.robeStyle === 'volcano_mantle' && (
            <g id="garment-volcano-mantle">
              <path d="M 4,128 C 10,104 22,96 42,96 L 86,96 C 106,96 118,104 124,128 Z" fill={robeShadow} stroke={robeOutline} strokeWidth="1.7" />
              <path d="M 36,98 L 64,124 L 92,98 L 96,128 L 32,128 Z" fill={robeBase} stroke={robeTrim} strokeWidth="1.4" />
              <path d="M 46,102 L 64,118 L 82,102" fill="none" stroke={robeTrim} strokeWidth="2.4" strokeLinecap="round" />
              <polygon points="64,112 70,120 64,126 58,120" fill={trimLight} stroke={trimShadow} strokeWidth="1.1" />
            </g>
          )}

          {/* 18. TRAJE DA ORDEM DAS SOMBRAS (EXPEDIÇÃO) */}
          {cfg.robeStyle === 'shadow_order_garb' && (
            <g id="garment-shadow-order-garb">
              <path d="M 6,128 C 12,108 26,96 46,96 L 82,96 C 102,96 116,108 122,128 Z" fill={robeBase} stroke={robeOutline} strokeWidth="1.6" />
              <path d="M 40,96 L 64,114 L 88,96 L 84,128 L 44,128 Z" fill={robeShadow} stroke={robeTrim} strokeWidth="1.2" />
              <path d="M 28,126 L 64,104 L 100,126" fill="none" stroke={robeTrim} strokeWidth="1.8" strokeDasharray="4 2" />
              <circle cx="64" cy="116" r="4" fill={robeOutline} stroke={trimLight} strokeWidth="1.2" />
              <circle cx="64" cy="116" r="1.4" fill={trimLight} />
            </g>
          )}

          {/* 19. SOBRETUDO DA LINHAGEM SENSEN (EXPEDIÇÃO) */}
          {cfg.robeStyle === 'sensen_alchemist_robe' && (
            <g id="garment-sensen-alchemist-robe">
              <path d="M 8,128 C 12,108 26,100 44,100 L 84,100 C 102,100 116,108 120,128 Z" fill={robeBase} stroke={robeOutline} strokeWidth="1.6" />
              <path d="M 46,100 L 64,118 L 82,100 L 76,128 L 52,128 Z" fill="#f8fafc" stroke={trimShadow} strokeWidth="1.1" />
              <path d="M 22,126 L 44,102 L 50,126" fill={robeHighlight} stroke={robeOutline} strokeWidth="1" />
              <path d="M 106,126 L 84,102 L 78,126" fill={robeHighlight} stroke={robeOutline} strokeWidth="1" />
              <line x1="64" y1="106" x2="64" y2="128" stroke={robeTrim} strokeWidth="2.2" />
              <circle cx="64" cy="115" r="3" fill={trimLight} stroke={trimShadow} strokeWidth="1" />
            </g>
          )}

          {/* 20. PARAMENTO DA ASSEMBLEIA DIVINA (EXPEDIÇÃO) */}
          {cfg.robeStyle === 'divine_assembly_vestment' && (
            <g id="garment-divine-assembly-vestment">
              <path d="M 6,128 C 12,106 26,98 44,98 L 84,98 C 102,98 116,106 122,128 Z" fill={robeBase} stroke={robeTrim} strokeWidth="1.7" />
              <path d="M 18,104 L 40,96 L 46,120 L 22,128 Z" fill={robeHighlight} stroke={trimLight} strokeWidth="1.2" />
              <path d="M 110,104 L 88,96 L 82,120 L 106,128 Z" fill={robeHighlight} stroke={trimLight} strokeWidth="1.2" />
              <path d="M 48,100 L 64,126 L 80,100" fill="none" stroke={trimLight} strokeWidth="3" strokeLinecap="round" />
              <polygon points="64,104 69,112 64,120 59,112" fill="#ffffff" stroke={robeTrim} strokeWidth="1.3" />
            </g>
          )}
        </g>
        )}

        {/* ============================================================== */}
        {/* CAMADA 5: CABELO FRONTAL ANIME (FRANJAS ELEVADAS - OLHOS 100% VISÍVEIS) */}
        {/* Silhueta contínua, zero tijela, franjas acima das sobrancelhas/olhos */}
        {/* ============================================================== */}
        {(!isolateLayer || isolateLayer === 'hair') && (
        <g id="layer-front-hair">
          {/* ESTILO 1: SPIKY (Espetado Shonen Anime com Mechas Orgânicas Fluidas) */}
          {cfg.hairStyle === 'spiky' && (
            <g id="hair-spiky">
              {/* Silhueta Contínua Fluida das Mechas e Espetos */}
              <path
                d="M 28,78 C 28,64 32,54 36,44 C 42,46 48,46 52,42 C 54,48 58,48 62,40 C 66,48 72,48 76,42 C 80,46 86,46 92,44 C 96,54 100,64 100,78 C 102,68 104,54 100,44 C 108,48 118,40 122,30 C 114,32 106,32 102,28 C 110,24 118,14 116,4 C 106,12 98,18 92,18 C 96,10 96,2 90,-2 C 84,4 80,10 76,14 C 72,6 68,-4 64,-6 C 60,-4 56,6 52,14 C 48,10 44,4 38,-2 C 32,2 32,10 36,18 C 30,18 22,12 12,4 C 10,14 18,24 26,28 C 22,32 14,32 6,30 C 10,40 20,48 28,44 C 24,54 26,68 28,78 Z"
                fill={hairBase}
                stroke={hairOutline}
                strokeWidth="1.6"
                strokeLinejoin="round"
                strokeLinecap="round"
              />

              {/* Sombra Cel-Shading nos Flancos Direitos das Mechas */}
              <path
                d="M 64,-6 C 68,-4 72,6 76,14 C 80,10 84,4 90,-2 C 96,2 96,10 92,18 C 98,18 106,12 116,4 C 118,14 110,24 102,28 C 106,32 114,32 122,30 C 118,40 108,48 100,44 C 104,54 102,68 100,78 C 96,66 94,56 90,46 L 64,-6 Z"
                fill={hairShadow}
                opacity={0.35}
              />

              {/* Linhas Internas Orgânicas de Fluxo Anime */}
              <path d="M 64,-4 C 62,14 60,28 58,40" stroke={hairOutline} strokeWidth="1.2" strokeLinecap="round" fill="none" />
              <path d="M 64,-4 C 66,14 68,28 72,40" stroke={hairOutline} strokeWidth="1.2" strokeLinecap="round" fill="none" />
              <path d="M 40,12 C 42,24 46,34 50,42" stroke={hairOutline} strokeWidth="1.2" strokeLinecap="round" fill="none" />
              <path d="M 88,12 C 86,24 82,34 78,42" stroke={hairOutline} strokeWidth="1.2" strokeLinecap="round" fill="none" />
              <path d="M 32,34 C 34,46 32,60 28,74" stroke={hairOutline} strokeWidth="1.2" strokeLinecap="round" fill="none" />
              <path d="M 96,34 C 94,46 96,60 100,74" stroke={hairOutline} strokeWidth="1.2" strokeLinecap="round" fill="none" />

              {/* Auréola de Brilho Anime (Angel Ring) */}
              <path d="M 36,18 C 48,12 80,12 92,18 C 82,14 46,14 36,18 Z" fill={hairSheen} opacity={0.7} />
            </g>
          )}

          {/* ESTILO 2: CLASSIC SHORT (Corte Simples Tradicional / Anime Protagonist) */}
          {cfg.hairStyle === 'classic_short' && (
            <g id="hair-classic-short">
              <path
                d="M 30,74 C 32,64 34,56 38,48 C 42,50 46,50 50,50 C 52,46 56,46 60,48 C 64,46 68,46 72,48 C 76,46 80,48 84,50 C 86,50 90,50 94,48 C 96,56 98,64 100,74 C 102,66 102,50 100,38 C 96,18 82,10 64,10 C 46,10 32,18 28,38 C 26,50 26,66 30,74 Z"
                fill={hairBase}
                stroke={hairOutline}
                strokeWidth="1.6"
                strokeLinejoin="round"
                strokeLinecap="round"
              />
              <path
                d="M 64,10 C 82,10 96,18 100,38 C 102,50 102,66 100,74 C 98,64 96,56 94,48 L 64,10 Z"
                fill={hairShadow}
                opacity={0.3}
              />
              <path d="M 44,18 C 46,30 46,42 46,48" stroke={hairOutline} strokeWidth="1.2" strokeLinecap="round" fill="none" />
              <path d="M 80,18 C 78,30 78,42 78,48" stroke={hairOutline} strokeWidth="1.2" strokeLinecap="round" fill="none" />
              <path d="M 60,12 C 62,26 62,38 62,46" stroke={hairOutline} strokeWidth="1.2" strokeLinecap="round" fill="none" />
              <path d="M 40,20 C 52,15 76,15 88,20 C 76,17 52,17 40,20 Z" fill={hairSheen} opacity={0.7} />
            </g>
          )}

          {/* ESTILO 3: MOHAWK (Moicano Punk Guerreiro) */}
          {cfg.hairStyle === 'mohawk' && (
            <g id="hair-mohawk">
              {/* Crista Central Alta e Espetada */}
              <path
                d="M 48,48 C 50,38 52,26 48,16 C 50,14 54,6 56,2 C 60,6 62,12 64,18 C 66,10 70,2 74,-2 C 76,6 78,14 80,20 C 82,14 86,8 88,6 C 84,18 82,30 80,48 C 76,46 72,48 68,50 C 64,48 60,48 56,50 C 52,48 50,46 48,48 Z"
                fill={hairBase}
                stroke={hairOutline}
                strokeWidth="1.6"
                strokeLinejoin="round"
                strokeLinecap="round"
              />
              {/* Sombra da Crista */}
              <path
                d="M 64,18 C 66,10 70,2 74,-2 C 76,6 78,14 80,20 C 82,14 86,8 88,6 C 84,18 82,30 80,48 L 64,18 Z"
                fill={hairShadow}
                opacity={0.35}
              />
              <path d="M 58,16 L 58,46" stroke={hairOutline} strokeWidth="1.2" strokeLinecap="round" fill="none" />
              <path d="M 70,16 L 70,46" stroke={hairOutline} strokeWidth="1.2" strokeLinecap="round" fill="none" />
            </g>
          )}

          {/* ESTILO 4: UNDERCUT FADE (Undercut Moderno com Laterais Degradê e Topo Penteado) */}
          {cfg.hairStyle === 'undercut_fade' && (
            <g id="hair-undercut">
              {/* Laterais Raspadas / Degradê (Fade) Rente às Têmporas */}
              <path d="M 32,52 L 34,36 L 38,36 L 36,52 Z" fill={hairShadow} opacity={0.65} />
              <path d="M 96,52 L 94,36 L 90,36 L 92,52 Z" fill={hairShadow} opacity={0.65} />
              {/* Volume Superior Esculpido Ajustado à Cabeça (Deixa Sobrancelhas Visíveis) */}
              <path
                d="M 35,42 C 33,30 36,14 58,12 C 78,10 94,18 93,34 C 93,39 90,42 86,41 C 80,38 72,38 64,40 C 56,37 46,38 35,42 Z"
                fill={hairBase}
                stroke={hairOutline}
                strokeWidth="1.6"
                strokeLinejoin="round"
                strokeLinecap="round"
              />
              {/* Sombra Lateral Direita */}
              <path
                d="M 64,12 C 80,12 94,20 93,34 C 93,39 90,42 86,41 C 80,38 72,38 64,40 Z"
                fill={hairShadow}
                opacity={0.28}
              />
              {/* Linhas de Fluxo Texturizado e Divisão Lateral */}
              <path d="M 38,28 C 52,20 72,22 86,32" stroke={hairOutline} strokeWidth="1.2" strokeLinecap="round" fill="none" />
              <path d="M 44,20 C 58,15 76,18 89,28" stroke={hairOutline} strokeWidth="1.2" strokeLinecap="round" fill="none" />
              <path d="M 36,36 C 48,30 62,31 74,36" stroke={hairOutline} strokeWidth="1.1" strokeLinecap="round" fill="none" />
              <path d="M 42,18 C 56,14 70,15 80,20" stroke={hairSheen} strokeWidth="1.6" strokeLinecap="round" fill="none" opacity={0.75} />
            </g>
          )}

          {/* ESTILO 5: FLOWING ELF (Longo Élfico com Fitas Fluidas e Partição Central) */}
          {cfg.hairStyle === 'flowing_elf' && (
            <g id="hair-flowing-elf">
              <path
                d="M 26,114 C 22,86 24,60 26,44 C 30,16 46,8 64,8 C 82,8 98,16 102,44 C 104,60 106,86 102,114 C 96,104 94,80 92,62 C 86,48 76,42 66,38 C 64,34 64,34 64,34 C 64,34 64,34 62,38 C 52,42 42,48 36,62 C 34,80 32,104 26,114 Z"
                fill={hairBase}
                stroke={hairOutline}
                strokeWidth="1.6"
                strokeLinejoin="round"
                strokeLinecap="round"
              />
              <path
                d="M 64,8 C 82,8 98,16 102,44 C 104,60 106,86 102,114 C 96,104 94,80 92,62 C 86,48 76,42 66,38 L 64,8 Z"
                fill={hairShadow}
                opacity={0.3}
              />
              {/* Mechas menores da franja central elevadas */}
              <path
                d="M 64,34 C 60,42 56,48 56,50 C 58,46 62,42 64,40 C 66,42 70,46 72,50 C 72,48 68,42 64,34 Z"
                fill={hairBase}
                stroke={hairOutline}
                strokeWidth="1.2"
                strokeLinejoin="round"
              />
              <path d="M 28,48 C 26,72 28,94 28,110" stroke={hairOutline} strokeWidth="1.2" strokeLinecap="round" fill="none" />
              <path d="M 100,48 C 102,72 100,94 100,110" stroke={hairOutline} strokeWidth="1.2" strokeLinecap="round" fill="none" />
              <path d="M 64,10 L 64,34" stroke={hairOutline} strokeWidth="1.2" strokeLinecap="round" fill="none" />
              <path d="M 40,20 C 52,15 76,15 88,20 C 76,17 52,17 40,20 Z" fill={hairSheen} opacity={0.75} />
            </g>
          )}

          {/* ESTILO 6: WIZARD BEARD (Cabelo Sábio + Barba Majestosa de Arquimago) */}
          {cfg.hairStyle === 'wizard_beard' && (
            <g id="hair-wizard-beard">
              {/* Cabelo Superior Sábio com Caimento Suave */}
              <path
                d="M 30,96 C 26,72 26,50 28,42 C 32,16 46,10 64,10 C 82,10 96,16 100,42 C 102,50 102,72 98,96 C 94,84 92,66 90,56 C 84,46 76,40 66,36 C 64,32 64,32 64,32 C 64,32 64,32 62,36 C 52,40 44,46 38,56 C 36,66 34,84 30,96 Z"
                fill={hairBase}
                stroke={hairOutline}
                strokeWidth="1.6"
                strokeLinejoin="round"
                strokeLinecap="round"
              />
              <path d="M 36,36 C 34,56 34,76 32,92" stroke={hairOutline} strokeWidth="1.2" strokeLinecap="round" fill="none" />
              <path d="M 92,36 C 94,56 94,76 96,92" stroke={hairOutline} strokeWidth="1.2" strokeLinecap="round" fill="none" />
              <path d="M 64,12 L 64,32" stroke={hairOutline} strokeWidth="1.2" strokeLinecap="round" fill="none" />

              {/* Barba Majestosa de Sábio Rúnico (Silhueta Única Integrada - Colada ao Rosto nas Laterais) */}
              <g id="beard-sage-runic">
                {/* 1. Silhueta Mestre Unificada (Contorno justo à mandíbula, sem vácuos laterais, boca vazada em fillRule="evenodd") */}
                <path
                  d="M 64,79 C 58,79 52,80 47,83 C 48,87 51,92 53,96 C 54,104 57,112 60,118 C 62,120 63,121 64,121 C 65,121 66,120 68,118 C 71,112 74,104 75,96 C 77,92 80,87 81,83 C 76,80 70,79 64,79 Z M 64,81 C 68,81 72,82 75,84 C 76,86 74,88 71,89 C 68,89.5 64,89.5 64,89.5 C 64,89.5 60,89.5 57,89 C 54,88 52,86 53,84 C 56,82 60,81 64,81 Z"
                  fillRule="evenodd"
                  fill={hairBase}
                  stroke={hairOutline}
                  strokeWidth="1.6"
                  strokeLinejoin="round"
                  strokeLinecap="round"
                />

                {/* 2. Sombra Cel-Shading de Volume Unificado no Lado Direito */}
                <path
                  d="M 64,79 C 70,79 76,80 81,83 C 80,87 77,92 75,96 C 74,104 71,112 68,118 C 66,120 65,121 64,121 L 64,89.5 C 68,89.5 71,89 71,89 C 74,88 76,86 75,84 C 72,82 68,81 64,81 L 64,79 Z"
                  fill={hairShadow}
                  opacity={0.35}
                />

                {/* 3. Linhas Abertas de Fluxo Orgânico das Mechas (Flow Strokes) */}
                {/* Mechas do Bigode contornando os cantos dos lábios */}
                <path d="M 62,80 C 57,81 52,83 49,86" stroke={hairOutline} strokeWidth="1.1" strokeLinecap="round" fill="none" />
                <path d="M 66,80 C 71,81 76,83 79,86" stroke={hairOutline} strokeWidth="1.1" strokeLinecap="round" fill="none" />

                {/* Mechas da Mandíbula ajustadas rente ao queixo */}
                <path d="M 50,88 C 52,96 55,106 58,114" stroke={hairOutline} strokeWidth="1.1" strokeLinecap="round" fill="none" />
                <path d="M 78,88 C 76,96 73,106 70,114" stroke={hairOutline} strokeWidth="1.1" strokeLinecap="round" fill="none" />

                {/* Mecha Central sob o lábio inferior */}
                <path d="M 64,90 L 64,114" stroke={hairOutline} strokeWidth="1.1" strokeLinecap="round" fill="none" />

                {/* Realce Iluminado nas Mechas Esquerdas */}
                <path d="M 52,90 C 54,98 56,108 58,114" stroke={hairHighlight} strokeWidth="1" strokeLinecap="round" fill="none" opacity={0.65} />

                {/* 4. Anel / Braçadeira Rúnica Dourada que Prende a Barba */}
                <rect x="57" y="114" width="14" height="6" rx="2" fill="#fbbf24" stroke="#b45309" strokeWidth="1.2" />
                <rect x="59" y="115.5" width="10" height="3" rx="1" fill="#d97706" />
                <circle cx="64" cy="117" r="1.2" fill="#fde047" stroke="#78350f" strokeWidth="0.6" />
                <circle cx="63.3" cy="116.3" r="0.5" fill="#ffffff" />

                {/* 5. Ponta Tufada da Barba Saindo Abaixo do Anel */}
                <path
                  d="M 59,120 C 58,124 61,127 64,128 C 67,127 70,124 69,120 Z"
                  fill={hairBase}
                  stroke={hairOutline}
                  strokeWidth="1.3"
                  strokeLinejoin="round"
                />
                <path d="M 64,120 L 64,127" stroke={hairOutline} strokeWidth="1" strokeLinecap="round" fill="none" />
                <path d="M 64,128 C 66,127 68,124 67,120 L 64,120 Z" fill={hairShadow} opacity={0.35} />
              </g>
            </g>
          )}

          {/* ESTILO 7: SHORT NEAT (Curto Protagonista Anime com Franja Elevada) */}
          {cfg.hairStyle === 'short_neat' && (
            <g id="hair-short-neat">
              <path
                d="M 30,76 C 32,66 36,58 38,48 C 40,50 44,52 46,52 C 48,48 50,46 52,44 C 54,48 58,52 60,52 C 62,48 66,46 68,44 C 70,48 74,52 76,52 C 78,48 82,46 84,44 C 86,48 88,52 90,52 C 92,48 94,46 96,48 C 96,58 98,68 100,76 C 102,68 102,52 100,40 C 98,22 84,10 64,10 C 44,10 30,22 28,40 C 26,52 26,68 30,76 Z"
                fill={hairBase}
                stroke={hairOutline}
                strokeWidth="1.6"
                strokeLinejoin="round"
                strokeLinecap="round"
              />
              <path d="M 64,10 C 84,10 98,22 100,40 C 102,52 102,68 100,76 C 98,68 96,60 96,48 L 64,10 Z" fill={hairShadow} opacity={0.3} />
              <path d="M 60,14 C 60,28 58,40 60,50" stroke={hairOutline} strokeWidth="1.2" strokeLinecap="round" fill="none" />
              <path d="M 44,20 C 46,32 46,42 46,50" stroke={hairOutline} strokeWidth="1.2" strokeLinecap="round" fill="none" />
              <path d="M 80,20 C 78,32 78,42 76,50" stroke={hairOutline} strokeWidth="1.2" strokeLinecap="round" fill="none" />
              <path d="M 40,22 C 52,16 76,16 88,22 C 76,18 52,18 40,22 Z" fill={hairSheen} opacity={0.7} />
            </g>
          )}

          {/* ESTILO 8: PONYTAIL (Rabo de Cavalo Alto Anime) */}
          {cfg.hairStyle === 'ponytail' && (
            <g id="hair-ponytail-front">
              <path
                d="M 30,76 C 32,64 36,54 40,48 C 44,52 48,52 52,50 C 54,46 56,44 60,42 C 64,46 70,52 74,52 C 76,46 80,44 84,42 C 88,46 92,52 94,52 C 96,48 98,46 98,48 C 100,60 100,70 100,76 C 102,66 102,48 100,38 C 96,18 82,12 64,12 C 46,12 32,18 28,38 C 26,48 26,66 30,76 Z"
                fill={hairBase}
                stroke={hairOutline}
                strokeWidth="1.6"
                strokeLinejoin="round"
                strokeLinecap="round"
              />
              <path d="M 34,44 C 48,32 68,26 84,22" stroke={hairOutline} strokeWidth="1.2" strokeLinecap="round" fill="none" />
              <ellipse cx="88" cy="20" rx="6" ry="4" fill={accBase} stroke={accOutline} strokeWidth="1.2" />
              <ellipse cx="88" cy="20" rx="3" ry="2" fill={accLight} />
            </g>
          )}

          {/* ESTILO 9: WILD MANE (Juba Selvagem - Franja Elevada) */}
          {cfg.hairStyle === 'wild_mane' && (
            <g id="hair-wild-mane-front">
              <path
                d="M 24,84 C 26,72 30,62 34,50 C 36,54 40,54 44,52 C 46,46 48,44 52,42 C 54,48 58,52 62,52 C 64,48 68,44 72,42 C 74,48 80,52 84,52 C 86,46 88,44 92,48 C 96,60 100,72 104,84 C 110,68 114,52 110,38 C 118,34 124,24 122,14 C 112,18 104,24 98,24 C 102,14 100,4 92,0 C 86,6 80,14 76,18 C 72,8 64,2 58,2 C 54,8 50,14 48,20 C 42,12 34,6 26,2 C 24,12 28,22 32,26 C 24,24 14,24 6,28 C 12,38 20,48 22,54 C 16,62 18,74 24,84 Z"
                fill={hairBase}
                stroke={hairOutline}
                strokeWidth="1.6"
                strokeLinejoin="round"
                strokeLinecap="round"
              />
              <path d="M 60,6 C 60,24 60,40 62,50" stroke={hairOutline} strokeWidth="1.2" strokeLinecap="round" fill="none" />
              <path d="M 44,24 C 44,36 42,44 44,50" stroke={hairOutline} strokeWidth="1.2" strokeLinecap="round" fill="none" />
              <path d="M 82,24 C 82,36 84,44 84,50" stroke={hairOutline} strokeWidth="1.2" strokeLinecap="round" fill="none" />
            </g>
          )}

          {/* ESTILO 10: BRAIDS (Tranças Rúnicas) */}
          {cfg.hairStyle === 'braids' && (
            <g id="hair-braids">
              <path
                d="M 24,120 C 20,96 22,70 24,52 C 28,20 44,10 64,10 C 84,10 100,20 104,52 C 106,70 108,96 104,120 C 98,114 96,92 94,70 C 88,54 80,48 72,44 C 70,48 66,50 64,50 C 62,50 58,48 56,44 C 48,48 40,54 34,70 C 32,92 30,114 24,120 Z"
                fill={hairBase}
                stroke={hairOutline}
                strokeWidth="1.6"
                strokeLinejoin="round"
                strokeLinecap="round"
              />
              <rect x="22" y="78" width="10" height="4" rx="2" fill="#fbbf24" stroke="#b45309" strokeWidth="0.8" />
              <rect x="23" y="100" width="9" height="4" rx="2" fill="#fbbf24" stroke="#b45309" strokeWidth="0.8" />
              <rect x="96" y="78" width="10" height="4" rx="2" fill="#fbbf24" stroke="#b45309" strokeWidth="0.8" />
              <rect x="96" y="100" width="9" height="4" rx="2" fill="#fbbf24" stroke="#b45309" strokeWidth="0.8" />
            </g>
          )}

          {/* ESTILO 11: BALD RUNES (Monge Rúnico da Terra) */}
          {cfg.hairStyle === 'bald_runes' && (
            <g id="bald-runes-inscriptions">
              <path d="M 64,28 L 68,36 L 64,44 L 60,36 Z" fill="#fbbf24" stroke="#f59e0b" strokeWidth="1.2" />
              <circle cx="64" cy="36" r="1.5" fill="#fef08a" />
              <path d="M 64,24 L 64,28" stroke="#fbbf24" strokeWidth="1.5" strokeLinecap="round" />
              <path d="M 58,36 L 54,36" stroke="#fbbf24" strokeWidth="1.5" strokeLinecap="round" />
              <path d="M 70,36 L 74,36" stroke="#fbbf24" strokeWidth="1.5" strokeLinecap="round" />
              <path d="M 46,38 C 48,42 50,44 48,48" stroke="#fbbf24" strokeWidth="1.8" strokeLinecap="round" fill="none" />
              <circle cx="47" cy="40" r="1.2" fill="#fef08a" />
              <path d="M 82,38 C 80,42 78,44 80,48" stroke="#fbbf24" strokeWidth="1.8" strokeLinecap="round" fill="none" />
              <circle cx="81" cy="40" r="1.2" fill="#fef08a" />
              <circle cx="64" cy="50" r="2" fill="#fef08a" stroke="#fbbf24" strokeWidth="1" />
            </g>
          )}

          {/* ESTILO 12: HORNS CREST (Chifres e Crista) */}
          {cfg.hairStyle === 'horns_crest' && (
            <g id="hair-horns-crest">
              <path d="M 38,36 C 24,18 16,8 8,2 C 16,14 26,26 36,44 Z" fill={accLight} stroke={accOutline} strokeWidth="1.6" strokeLinejoin="round" />
              <path d="M 90,36 C 104,18 112,8 120,2 C 112,14 102,26 92,44 Z" fill={accBase} stroke={accOutline} strokeWidth="1.6" strokeLinejoin="round" />
              <path d="M 46,44 C 44,22 52,8 64,6 C 76,8 84,22 82,44 C 76,38 72,42 68,38 C 64,36 60,38 56,38 C 52,42 48,38 46,44 Z" fill={hairBase} stroke={hairOutline} strokeWidth="1.6" strokeLinejoin="round" />
            </g>
          )}

          {/* 13. HOODED SHADOW (Capuz Obscuro - Vértice Peaked, Laterais Abertas e Rosto Desobstruído) */}
          {cfg.hairStyle === 'hooded_shadow' && (
            <g id="hair-hooded-shadow">
              {/* 1. Manto e Borda Externa do Capuz com Furo Central Vazado (fillRule="evenodd") */}
              <path
                d="M 64,2 C 40,2 24,14 14,34 C 8,50 6,80 4,128 L 124,128 C 122,80 120,50 114,34 C 104,14 88,2 64,2 Z M 64,32 C 52,34 38,38 32,50 C 26,62 26,78 32,92 C 38,106 50,114 64,115 C 78,114 90,106 96,92 C 102,78 102,62 96,50 C 90,38 76,34 64,32 Z"
                fillRule="evenodd"
                fill="#080c16"
                stroke="#1e293b"
                strokeWidth="1.8"
                strokeLinejoin="round"
              />

              {/* Sombra de Caimento nas Dobras Externas */}
              <path
                d="M 64,2 C 88,2 104,14 114,34 C 120,50 122,80 124,128 L 96,128 C 98,90 96,54 88,36 L 64,2 Z"
                fill="#04060b"
                opacity={0.4}
              />

              {/* Dobras de Tecido nos Ombros */}
              <path d="M 14,56 C 8,76 6,104 4,128" stroke="#1e293b" strokeWidth="1.6" fill="none" />
              <path d="M 26,72 C 20,92 16,110 14,128" stroke="#1e293b" strokeWidth="1.4" fill="none" />
              <path d="M 114,56 C 120,76 122,104 124,128" stroke="#1e293b" strokeWidth="1.6" fill="none" />
              <path d="M 102,72 C 108,92 112,110 114,128" stroke="#1e293b" strokeWidth="1.4" fill="none" />

              {/* 2. Sombra Suave na Testa (Projetada apenas na parte alta da testa, olhos e sobrancelhas 100% livres) */}
              <path
                d="M 64,32 L 48,40 C 56,46 64,47 72,46 L 80,40 Z"
                fill="#020409"
                opacity={0.35}
              />

              {/* 3. Borda com Acabamento Refinado de Tecido */}
              <path
                d="M 52,112 C 40,104 32,88 32,68 C 32,50 44,40 64,32 C 84,40 96,50 96,68 C 96,88 88,104 76,112"
                stroke="#1e293b"
                strokeWidth="1.4"
                strokeLinecap="round"
                strokeLinejoin="round"
                fill="none"
              />

              {/* 4. Broche Místico (Gema Ametista no Centro da Gola / Peito) */}
              <polygon points="64,98 71,106 64,114 57,106" fill="#fbbf24" stroke="#b45309" strokeWidth="1.2" />
              <polygon points="64,100 69,106 64,112 59,106" fill="#a855f7" stroke="#7e22ce" strokeWidth="0.8" />
              <circle cx="63" cy="104" r="1.2" fill="#ffffff" />
            </g>
          )}

          {/* ESTILO 14: TWIN TAILS (Maria-Chiquinha Mágica Anime) */}
          {cfg.hairStyle === 'twin_tails' && (
            <g id="hair-twin-tails-front">
              <path
                d="M 30,76 C 32,64 36,54 40,48 C 44,50 48,52 52,50 C 54,46 58,44 64,42 C 70,44 74,46 76,50 C 80,52 84,50 88,48 C 92,54 96,64 98,76 C 100,66 100,48 98,38 C 94,18 82,12 64,12 C 46,12 34,18 30,38 C 28,48 28,66 30,76 Z"
                fill={hairBase}
                stroke={hairOutline}
                strokeWidth="1.6"
                strokeLinejoin="round"
                strokeLinecap="round"
              />
              <circle cx="28" cy="30" r="5" fill={accBase} stroke={accOutline} strokeWidth="1.2" />
              <circle cx="28" cy="30" r="2.5" fill={accLight} />
              <circle cx="100" cy="30" r="5" fill={accBase} stroke={accOutline} strokeWidth="1.2" />
              <circle cx="100" cy="30" r="2.5" fill={accLight} />
              <path d="M 40,22 C 52,16 76,16 88,22 C 76,18 52,18 40,22 Z" fill={hairSheen} opacity={0.7} />
            </g>
          )}

          {/* ESTILO 15: BOB BANGS (Chanel Hime Elegante) */}
          {cfg.hairStyle === 'bob_bangs' && (
            <g id="hair-bob-bangs">
              <path
                d="M 32,84 C 36,78 36,66 38,54 C 44,52 54,50 64,50 C 74,50 84,52 90,54 C 92,66 92,78 96,84 C 100,74 100,56 98,40 C 96,20 82,12 64,12 C 46,12 32,20 30,40 C 28,56 28,74 32,84 Z"
                fill={hairBase}
                stroke={hairOutline}
                strokeWidth="1.6"
                strokeLinejoin="round"
                strokeLinecap="round"
              />
              <path d="M 42,48 L 86,48" stroke={hairSheen} strokeWidth="1.5" strokeLinecap="round" opacity={0.7} />
              <path d="M 32,46 C 30,64 32,76 34,82" stroke={hairOutline} strokeWidth="1.2" strokeLinecap="round" fill="none" />
              <path d="M 96,46 C 98,64 96,76 94,82" stroke={hairOutline} strokeWidth="1.2" strokeLinecap="round" fill="none" />
            </g>
          )}

          {/* ESTILO 16: LONG WAVY (Longo Ondulado Majestoso) */}
          {cfg.hairStyle === 'long_wavy' && (
            <g id="hair-long-wavy">
              <path
                d="M 28,116 C 24,96 32,74 28,56 C 32,20 46,10 64,10 C 82,10 96,20 100,56 C 96,74 104,96 100,116 C 94,108 92,86 92,64 C 86,50 78,44 68,40 C 64,36 64,36 64,36 C 64,36 64,36 60,40 C 50,44 42,50 36,64 C 36,86 34,108 28,116 Z"
                fill={hairBase}
                stroke={hairOutline}
                strokeWidth="1.6"
                strokeLinejoin="round"
                strokeLinecap="round"
              />
              <path d="M 28,62 C 34,76 26,92 30,110" stroke={hairOutline} strokeWidth="1.2" strokeLinecap="round" fill="none" />
              <path d="M 100,62 C 94,76 102,92 98,110" stroke={hairOutline} strokeWidth="1.2" strokeLinecap="round" fill="none" />
              <path d="M 40,22 C 52,16 76,16 88,22 C 76,18 52,18 40,22 Z" fill={hairSheen} opacity={0.7} />
            </g>
          )}

          {/* ESTILO 17: SAGE TOPKNOT (Coque Místico de Samurai / Ronin) */}
          {cfg.hairStyle === 'sage_topknot' && (
            <g id="hair-sage-topknot">
              <ellipse cx="64" cy="8" rx="10" ry="7" fill={hairBase} stroke={hairOutline} strokeWidth="1.6" />
              <ellipse cx="64" cy="6" rx="6" ry="3" fill={hairHighlight} />
              <path d="M 46,8 L 82,8" stroke="#fbbf24" strokeWidth="2.5" strokeLinecap="round" />
              <circle cx="46" cy="8" r="2.5" fill="#fde047" stroke="#b45309" strokeWidth="0.8" />
              <path
                d="M 30,76 C 32,64 36,54 40,48 C 46,50 52,52 56,50 C 58,46 60,44 64,42 C 68,44 70,46 72,50 C 76,52 82,50 88,48 C 92,54 96,64 98,76 C 100,66 100,48 98,36 C 94,18 82,12 64,12 C 46,12 34,18 30,36 C 28,48 28,66 30,76 Z"
                fill={hairBase}
                stroke={hairOutline}
                strokeWidth="1.6"
                strokeLinejoin="round"
                strokeLinecap="round"
              />
              <path d="M 40,32 C 50,22 60,18 64,14" stroke={hairOutline} strokeWidth="1.2" strokeLinecap="round" fill="none" />
              <path d="M 88,32 C 78,22 68,18 64,14" stroke={hairOutline} strokeWidth="1.2" strokeLinecap="round" fill="none" />
            </g>
          )}

          {/* ESTILO 18: MESSY CURLS (Cachos Completos: Espirais, Caracóis e Molas Definidas) */}
          {cfg.hairStyle === 'messy_curls' && (
            <g id="hair-messy-curls">
              {/* Volume Superior da Cabeça em Gomos de Cachos (Scalloped Curls Silhouette) */}
              <path
                d="M 28,76 C 22,64 20,48 24,34 C 20,24 28,14 38,10 C 44,4 56,2 64,4 C 72,2 84,4 90,10 C 100,14 108,24 104,34 C 108,48 106,64 100,76 C 96,62 94,54 88,48 C 84,44 78,44 74,48 C 70,42 64,40 58,44 C 54,42 48,44 44,48 C 38,44 32,54 28,76 Z"
                fill={hairBase}
                stroke={hairOutline}
                strokeWidth="1.6"
                strokeLinejoin="round"
                strokeLinecap="round"
              />

              {/* Sombra de Cel-Shading nos Gomos Superiores */}
              <path
                d="M 64,4 C 72,2 84,4 90,10 C 100,14 108,24 104,34 C 108,48 106,64 100,76 C 96,64 92,54 86,46 L 64,4 Z"
                fill={hairShadow}
                opacity={0.35}
              />

              {/* Linhas Circulares de Definição dos Gomos Superiores (Bouncy Loops) */}
              <path d="M 32,24 C 40,20 46,26 44,34" stroke={hairOutline} strokeWidth="1.3" strokeLinecap="round" fill="none" />
              <path d="M 46,16 C 56,12 62,18 60,26" stroke={hairOutline} strokeWidth="1.3" strokeLinecap="round" fill="none" />
              <path d="M 68,14 C 78,12 84,18 80,26" stroke={hairOutline} strokeWidth="1.3" strokeLinecap="round" fill="none" />
              <path d="M 84,24 C 92,20 98,26 94,34" stroke={hairOutline} strokeWidth="1.3" strokeLinecap="round" fill="none" />

              {/* --- FRANJA EM CACHOS ESPIRALADOS COMPLETOS (Molas acima dos olhos Y: 44..48) --- */}
              {/* Cacho 1 (Têmpora Esquerda - Espiral Completa) */}
              <path
                d="M 34,42 C 32,50 36,54 42,50 C 44,48 42,42 38,42 Z"
                fill={hairBase}
                stroke={hairOutline}
                strokeWidth="1.3"
                strokeLinejoin="round"
              />
              <path d="M 34,42 C 32,50 36,54 42,50 C 46,46 44,38 38,40" stroke={hairOutline} strokeWidth="1.4" strokeLinecap="round" fill="none" />
              <path d="M 36,44 C 38,42 42,44 42,48" stroke={hairHighlight} strokeWidth="1" strokeLinecap="round" fill="none" />

              {/* Cacho 2 (Centro-Esquerda - Mola Tubular Espiral) */}
              <path
                d="M 44,36 C 42,46 46,52 52,48 C 54,46 52,40 48,40 Z"
                fill={hairBase}
                stroke={hairOutline}
                strokeWidth="1.3"
                strokeLinejoin="round"
              />
              <path d="M 44,36 C 42,46 46,52 52,48 C 56,44 54,36 48,38" stroke={hairOutline} strokeWidth="1.4" strokeLinecap="round" fill="none" />
              <path d="M 46,38 C 48,36 52,38 52,44" stroke={hairHighlight} strokeWidth="1" strokeLinecap="round" fill="none" />

              {/* Cacho 3 (Centro - Caracol Espiral Central) */}
              <path
                d="M 58,34 C 56,44 60,50 66,46 C 68,44 66,38 62,38 Z"
                fill={hairBase}
                stroke={hairOutline}
                strokeWidth="1.3"
                strokeLinejoin="round"
              />
              <path d="M 58,34 C 56,44 60,50 66,46 C 70,42 68,36 62,38" stroke={hairOutline} strokeWidth="1.4" strokeLinecap="round" fill="none" />
              <path d="M 60,36 C 62,34 66,36 66,42" stroke={hairHighlight} strokeWidth="1" strokeLinecap="round" fill="none" />

              {/* Cacho 4 (Centro-Direita - Mola Tubular Espiral) */}
              <path
                d="M 70,36 C 68,46 72,52 78,48 C 80,46 78,40 74,40 Z"
                fill={hairBase}
                stroke={hairOutline}
                strokeWidth="1.3"
                strokeLinejoin="round"
              />
              <path d="M 70,36 C 68,46 72,52 78,48 C 82,44 80,36 74,38" stroke={hairOutline} strokeWidth="1.4" strokeLinecap="round" fill="none" />
              <path d="M 72,38 C 74,36 78,38 78,44" stroke={hairHighlight} strokeWidth="1" strokeLinecap="round" fill="none" />

              {/* Cacho 5 (Têmpora Direita - Espiral Completa) */}
              <path
                d="M 84,42 C 82,50 86,54 92,50 C 94,48 92,42 88,42 Z"
                fill={hairBase}
                stroke={hairOutline}
                strokeWidth="1.3"
                strokeLinejoin="round"
              />
              <path d="M 84,42 C 82,50 86,54 92,50 C 96,46 94,38 88,40" stroke={hairOutline} strokeWidth="1.4" strokeLinecap="round" fill="none" />
              <path d="M 86,44 C 88,42 92,44 92,48" stroke={hairHighlight} strokeWidth="1" strokeLinecap="round" fill="none" />

              {/* --- MECHAS LATERAIS EM CARACÓIS ESPIRALADOS DESCENDO PELAS BOCHECHAS --- */}
              {/* Mecha Lateral Esquerda (Corkscrew Cachos sobre o rosto) */}
              <g id="front-corkscrew-left">
                {/* Caracol 1 Superior */}
                <path
                  d="M 30,52 C 24,58 24,70 32,72 C 36,72 38,64 34,60 Z"
                  fill={hairBase}
                  stroke={hairOutline}
                  strokeWidth="1.3"
                  strokeLinejoin="round"
                />
                <path d="M 30,52 C 24,58 24,70 32,72 C 38,72 40,64 34,60" stroke={hairOutline} strokeWidth="1.4" strokeLinecap="round" fill="none" />
                <path d="M 28,58 C 26,64 30,70 34,68" stroke={hairHighlight} strokeWidth="1.2" fill="none" strokeLinecap="round" />

                {/* Caracol 2 Inferior */}
                <path
                  d="M 32,70 C 26,76 26,88 34,90 C 38,90 40,82 36,78 Z"
                  fill={hairBase}
                  stroke={hairOutline}
                  strokeWidth="1.3"
                  strokeLinejoin="round"
                />
                <path d="M 32,70 C 26,76 26,88 34,90 C 40,90 42,82 36,78" stroke={hairOutline} strokeWidth="1.4" strokeLinecap="round" fill="none" />
                <path d="M 30,76 C 28,82 32,88 36,86" stroke={hairHighlight} strokeWidth="1.2" fill="none" strokeLinecap="round" />
              </g>

              {/* Mecha Lateral Direita (Corkscrew Cachos sobre o rosto) */}
              <g id="front-corkscrew-right">
                {/* Caracol 1 Superior */}
                <path
                  d="M 98,52 C 104,58 104,70 96,72 C 92,72 90,64 94,60 Z"
                  fill={hairBase}
                  stroke={hairOutline}
                  strokeWidth="1.3"
                  strokeLinejoin="round"
                />
                <path d="M 98,52 C 104,58 104,70 96,72 C 90,72 88,64 94,60" stroke={hairOutline} strokeWidth="1.4" strokeLinecap="round" fill="none" />
                <path d="M 100,58 C 102,64 98,70 94,68" stroke={hairHighlight} strokeWidth="1.2" fill="none" strokeLinecap="round" />

                {/* Caracol 2 Inferior */}
                <path
                  d="M 96,70 C 102,76 102,88 94,90 C 90,90 88,82 92,78 Z"
                  fill={hairBase}
                  stroke={hairOutline}
                  strokeWidth="1.3"
                  strokeLinejoin="round"
                />
                <path d="M 96,70 C 102,76 102,88 94,90 C 88,90 86,82 92,78" stroke={hairOutline} strokeWidth="1.4" strokeLinecap="round" fill="none" />
                <path d="M 98,76 C 100,82 96,88 92,86" stroke={hairHighlight} strokeWidth="1.2" fill="none" strokeLinecap="round" />
              </g>

              {/* Auréola de Brilho dos Cachos */}
              <path d="M 36,22 C 44,18 52,22 56,20" stroke={hairHighlight} strokeWidth="1.4" strokeLinecap="round" fill="none" opacity={0.7} />
              <path d="M 72,20 C 76,22 84,18 92,22" stroke={hairHighlight} strokeWidth="1.4" strokeLinecap="round" fill="none" opacity={0.7} />
            </g>
          )}

          {/* ESTILO 19: SIDE SWEPT (Franja Lateral Assimétrica) */}
          {cfg.hairStyle === 'side_swept' && (
            <g id="hair-side-swept">
              <path
                d="M 28,74 C 28,44 36,16 64,14 C 92,16 100,44 100,74 C 96,58 90,46 82,42 C 66,44 48,54 34,64 C 30,68 28,72 28,74 Z"
                fill={hairBase}
                stroke={hairOutline}
                strokeWidth="1.6"
                strokeLinejoin="round"
              />
              <path d="M 42,24 C 58,20 76,24 88,36" stroke={hairHighlight} strokeWidth="1.8" strokeLinecap="round" fill="none" opacity={0.75} />
              <path d="M 34,56 C 48,46 66,40 82,42" stroke={hairOutline} strokeWidth="1.2" fill="none" />
            </g>
          )}

          {/* ESTILO 20: AFRO CLOUD (Black Power Cacheado Texturizado) */}
          {cfg.hairStyle === 'afro_cloud' && (
            <g id="hair-afro-cloud">
              {/* Massa Principal Cacheada com Linha da Testa Arredondada em Gomos */}
              <path
                d="M 28,48 C 22,42 21,32 26,24 C 26,15 35,8 46,8 C 52,3 60,3 64,5 C 68,3 76,3 82,8 C 93,8 102,15 102,24 C 107,32 106,42 100,48 C 96,49 92,46 89,43 C 85,46 79,46 76,42 C 72,46 66,46 64,42 C 62,46 56,46 52,42 C 49,46 43,46 39,43 C 36,46 32,49 28,48 Z"
                fill={hairBase}
                stroke={hairOutline}
                strokeWidth="1.6"
                strokeLinejoin="round"
              />
              {/* Sombra Suave no Lado Direito */}
              <path
                d="M 64,5 C 68,3 76,3 82,8 C 93,8 102,15 102,24 C 107,32 106,42 100,48 C 96,49 92,46 89,43 C 85,46 79,46 76,42 C 72,46 66,46 64,42 Z"
                fill={hairShadow}
                opacity={0.28}
              />
              {/* Espirais e Cachos Internos Definidos */}
              <path d="M 32,26 C 36,20 44,22 44,28 C 44,32 38,34 35,30" stroke={hairOutline} strokeWidth="1.3" strokeLinecap="round" fill="none" />
              <path d="M 48,16 C 52,10 60,12 60,18 C 60,22 54,24 51,20" stroke={hairOutline} strokeWidth="1.3" strokeLinecap="round" fill="none" />
              <path d="M 66,14 C 70,8 78,10 78,16 C 78,20 72,22 69,18" stroke={hairOutline} strokeWidth="1.3" strokeLinecap="round" fill="none" />
              <path d="M 82,22 C 86,16 94,18 94,24 C 94,28 88,30 85,26" stroke={hairOutline} strokeWidth="1.3" strokeLinecap="round" fill="none" />
              <path d="M 38,36 C 42,31 49,32 49,37" stroke={hairOutline} strokeWidth="1.2" strokeLinecap="round" fill="none" />
              <path d="M 55,31 C 59,26 66,27 66,32" stroke={hairOutline} strokeWidth="1.2" strokeLinecap="round" fill="none" />
              <path d="M 73,31 C 77,26 84,27 84,32" stroke={hairOutline} strokeWidth="1.2" strokeLinecap="round" fill="none" />
              <path d="M 27,36 C 31,32 36,35 35,40" stroke={hairOutline} strokeWidth="1.2" strokeLinecap="round" fill="none" />
              <path d="M 92,35 C 96,31 101,35 99,40" stroke={hairOutline} strokeWidth="1.2" strokeLinecap="round" fill="none" />
              {/* Brilhos Cacheados */}
              <path d="M 38,16 C 43,12 48,14 48,18" stroke={hairHighlight} strokeWidth="1.3" strokeLinecap="round" fill="none" opacity={0.75} />
              <path d="M 58,10 C 63,7 68,9 68,13" stroke={hairHighlight} strokeWidth="1.3" strokeLinecap="round" fill="none" opacity={0.75} />
              <path d="M 76,14 C 81,11 86,13 86,17" stroke={hairHighlight} strokeWidth="1.3" strokeLinecap="round" fill="none" opacity={0.75} />
            </g>
          )}

          {/* ESTILO 21: DUAL BUN (Coques Duplos) */}
          {cfg.hairStyle === 'dual_bun' && (
            <g id="hair-dual-bun">
              <circle cx="32" cy="18" r="11" fill={hairBase} stroke={hairOutline} strokeWidth="1.6" />
              <circle cx="96" cy="18" r="11" fill={hairBase} stroke={hairOutline} strokeWidth="1.6" />
              <path d="M 27,13 C 31,10 36,12 37,16" stroke={hairHighlight} strokeWidth="1.6" strokeLinecap="round" fill="none" />
              <path d="M 91,13 C 95,10 100,12 101,16" stroke={hairHighlight} strokeWidth="1.6" strokeLinecap="round" fill="none" />
              <path
                d="M 30,72 C 30,44 38,16 64,16 C 90,16 98,44 98,72 C 94,54 88,46 80,44 C 72,42 68,46 64,48 C 60,46 56,42 48,44 C 40,46 34,54 30,72 Z"
                fill={hairBase}
                stroke={hairOutline}
                strokeWidth="1.6"
                strokeLinejoin="round"
              />
            </g>
          )}

          {/* ESTILO 22: SHORT BEARD (Curto + Barba Cerrada) */}
          {cfg.hairStyle === 'short_beard' && (
            <g id="hair-short-beard">
              <path
                d="M 30,52 C 30,24 44,10 64,10 C 84,10 98,24 98,52 C 92,40 82,36 74,40 C 68,36 60,36 54,40 C 46,36 36,40 30,52 Z"
                fill={hairBase}
                stroke={hairOutline}
                strokeWidth="1.6"
                strokeLinejoin="round"
              />
              <path d="M 42,20 C 56,14 72,14 86,20" stroke={hairHighlight} strokeWidth="1.4" strokeLinecap="round" fill="none" opacity={0.7} />
              {/* Barba Cerrada + Bigode */}
              <path
                d="M 42,74 C 42,88 52,98 64,98 C 76,98 86,88 86,74 C 84,80 79,83 75,82 C 70,79 64,79 64,79 C 64,79 58,79 53,82 C 49,83 44,80 42,74 Z M 55,84 C 58,83 61,83 64,83 C 67,83 70,83 73,84 C 72,88 68,89 64,89 C 60,89 56,88 55,84 Z"
                fillRule="evenodd"
                fill={hairBase}
                stroke={hairOutline}
                strokeWidth="1.4"
                strokeLinejoin="round"
              />
            </g>
          )}

          {/* ESTILO 23: GOATEE MAGE (Despojado + Cavanhaque Arcano) */}
          {cfg.hairStyle === 'goatee_mage' && (
            <g id="hair-goatee-mage">
              <path
                d="M 30,56 C 28,32 40,12 64,10 C 88,12 100,32 98,56 C 92,42 84,38 78,44 C 72,38 66,36 64,42 C 60,36 54,38 48,44 C 42,38 36,42 30,56 Z"
                fill={hairBase}
                stroke={hairOutline}
                strokeWidth="1.6"
                strokeLinejoin="round"
              />
              {/* Bigode fino + Cavanhaque pontudo */}
              <path d="M 52,82 C 58,78 64,80 64,80 C 64,80 70,78 76,82 C 72,83 67,82 64,82 C 61,82 56,83 52,82 Z" fill={hairBase} stroke={hairOutline} strokeWidth="1.1" />
              <path d="M 57,89 L 71,89 L 64,106 Z" fill={hairBase} stroke={hairOutline} strokeWidth="1.4" strokeLinejoin="round" />
            </g>
          )}

          {/* ESTILO 24: IMPERIAL MUSTACHE (Clássico + Bigode Imperial Curvado) */}
          {cfg.hairStyle === 'imperial_mustache' && (
            <g id="hair-imperial-mustache">
              <path
                d="M 32,52 C 32,24 44,12 64,12 C 84,12 96,24 96,52 C 90,40 80,34 64,34 C 48,34 38,40 32,52 Z"
                fill={hairBase}
                stroke={hairOutline}
                strokeWidth="1.6"
                strokeLinejoin="round"
              />
              <path d="M 44,22 C 56,16 74,16 84,22" stroke={hairHighlight} strokeWidth="1.5" strokeLinecap="round" fill="none" opacity={0.7} />
              {/* Bigode Imperial com Pontas Enroladas */}
              <path
                d="M 64,80 C 56,77 48,80 42,84 C 38,85 35,82 36,78 C 37,81 40,82 43,80 C 48,76 56,75 64,78 C 72,75 80,76 85,80 C 88,82 91,81 92,78 C 93,82 90,85 86,84 C 80,80 72,77 64,80 Z"
                fill={hairBase}
                stroke={hairOutline}
                strokeWidth="1.3"
                strokeLinejoin="round"
              />
            </g>
          )}

          {/* ESTILO 25: VIKING BRAIDS (Guerreiro + Barba Trançada Dupla) */}
          {cfg.hairStyle === 'viking_braids' && (
            <g id="hair-viking-braids">
              {/* Base do Cabelo Ajustada ao Crânio com Franja Guerreira Curta */}
              <path
                d="M 33,50 C 31,32 40,12 64,12 C 88,12 97,32 95,50 C 90,42 84,38 78,41 C 73,37 68,36 64,41 C 60,36 55,37 50,41 C 44,38 38,42 33,50 Z"
                fill={hairBase}
                stroke={hairOutline}
                strokeWidth="1.6"
                strokeLinejoin="round"
              />
              {/* Sombra Lateral Direita */}
              <path
                d="M 64,12 C 88,12 97,32 95,50 C 90,42 84,38 78,41 C 73,37 68,36 64,41 Z"
                fill={hairShadow}
                opacity={0.28}
              />
              {/* Trança Central e Mechas Penteadas para Trás */}
              <path d="M 59,13 L 64,18 L 69,13 M 59,20 L 64,25 L 69,20 M 59,27 L 64,32 L 69,27" stroke={hairOutline} strokeWidth="1.2" strokeLinecap="round" fill="none" />
              <path d="M 44,18 C 46,26 48,34 50,40" stroke={hairOutline} strokeWidth="1.2" strokeLinecap="round" fill="none" />
              <path d="M 84,18 C 82,26 80,34 78,40" stroke={hairOutline} strokeWidth="1.2" strokeLinecap="round" fill="none" />
              <path d="M 46,18 C 52,15 56,16 58,20" stroke={hairHighlight} strokeWidth="1.3" strokeLinecap="round" fill="none" opacity={0.75} />
              {/* Barba Dupla Trançada com Anéis */}
              <path
                d="M 46,80 C 48,94 52,108 56,118 L 62,102 L 64,94 L 66,102 L 72,118 C 76,108 80,94 82,80 C 76,78 70,79 64,79 C 58,79 52,78 46,80 Z M 55,83 C 58,82 61,82 64,82 C 67,82 70,82 73,83 C 71,87 67,88 64,88 C 61,88 57,87 55,83 Z"
                fillRule="evenodd"
                fill={hairBase}
                stroke={hairOutline}
                strokeWidth="1.5"
                strokeLinejoin="round"
              />
              <path d="M 51,92 L 58,96 M 58,92 L 52,98 M 53,100 L 58,104" stroke={hairOutline} strokeWidth="1.1" strokeLinecap="round" />
              <path d="M 77,92 L 70,96 M 70,92 L 76,98 M 75,100 L 70,104" stroke={hairOutline} strokeWidth="1.1" strokeLinecap="round" />
              <path d="M 49,88 C 51,96 53,102 55,106" stroke={hairHighlight} strokeWidth="1" strokeLinecap="round" fill="none" opacity={0.6} />
              <rect x="52" y="106" width="7" height="3.5" rx="1" fill="#fbbf24" stroke="#b45309" strokeWidth="0.8" />
              <rect x="69" y="106" width="7" height="3.5" rx="1" fill="#fbbf24" stroke="#b45309" strokeWidth="0.8" />
            </g>
          )}

          {/* ESTILO 26: HANDLEBAR BALD (Careca + Bigode Robusto e Cavanhaque) */}
          {cfg.hairStyle === 'handlebar_bald' && (
            <g id="hair-handlebar-bald">
              <path d="M 46,20 C 54,14 66,14 74,18" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" fill="none" opacity={0.45} />
              {/* Bigode Espesso */}
              <path
                d="M 64,79 C 55,77 46,81 43,88 C 42,90 45,91 48,88 C 52,84 58,82 64,82 C 70,82 76,84 80,88 C 83,91 86,90 85,88 C 82,81 73,77 64,79 Z"
                fill={hairBase}
                stroke={hairOutline}
                strokeWidth="1.3"
                strokeLinejoin="round"
              />
              {/* Cavanhaque Curto */}
              <path d="M 59,90 L 69,90 L 66,97 L 62,97 Z" fill={hairBase} stroke={hairOutline} strokeWidth="1.2" strokeLinejoin="round" />
            </g>
          )}
        </g>
        )}

        {/* ============================================================== */}
        {/* CAMADA 6: ACESSÓRIOS E CHAPÉUS (LINEART DEFINIDO, ENCAIXE NO TOPO) */}
        {/* ============================================================== */}
        {(!isolateLayer || isolateLayer === 'accessory') && (
        <g id="layer-accessories" className={maskEquipPhase === 'remove_old' ? 'animate-accessory-dissolve' : undefined}>
        {/* 1. CHAPÉU DE ARQUIMAGO (Alongado, Base Larga e Rebaixado na Cabeça) */}
        {effectiveAccessory === 'pointed_hat' && (
          <g id="layer-acc-pointed-hat">
            {/* 1. Copa / Cone Alongado (Base ampla de X: 22 a X: 106 envolvendo o crânio, topo cônico pontiagudo gracioso) */}
            <path
              d="M 22,38 C 28,24 42,10 68,2 C 70,2 72,2 74,4 C 82,12 92,24 106,38 C 82,32 46,32 22,38 Z"
              fill={accBase}
              stroke={accOutline}
              strokeWidth="2"
              strokeLinejoin="round"
              strokeLinecap="round"
            />

            {/* Sombra de Curvatura e Profundidade do Cone (Cel-shading no lado direito) */}
            <path
              d="M 70,2 C 72,2 74,4 82,12 C 92,24 100,32 106,38 C 90,33 78,33 68,35 L 70,2 Z"
              fill={accShadow}
              opacity={0.35}
            />

            {/* Vinco Suave de Dobra na Copa */}
            <path d="M 36,22 C 52,17 74,17 92,23" stroke={accOutline} strokeWidth="1.4" fill="none" strokeLinecap="round" />
            <path d="M 40,23 C 54,18 72,18 88,24" stroke={accLight} strokeWidth="1.2" fill="none" strokeLinecap="round" />

            {/* Realce Iluminado na Crista Esquerda da Copa */}
            <path d="M 26,34 C 32,22 44,11 66,3" stroke={accLight} strokeWidth="1.6" fill="none" strokeLinecap="round" />

            {/* Amuleto Estrelar Pendente na Ponta do Chapéu */}
            <line x1="70" y1="2" x2="74" y2="7" stroke="#fbbf24" strokeWidth="1.2" />
            <circle cx="75" cy="8.5" r="2.2" fill="#fde047" stroke="#b45309" strokeWidth="0.8" />
            <circle cx="74.2" cy="7.7" r="0.7" fill="#ffffff" />

            {/* 2. Faixa Larga de Veludo na Base Ampla do Cone */}
            <path
              d="M 22,38 C 50,33 78,33 106,38 L 104,32 C 78,27 50,27 24,32 Z"
              fill={robeTrim}
              stroke={trimShadow}
              strokeWidth="1.3"
            />
            {/* Fivela Dourada Polida Centralizada */}
            <rect x="56" y="27" width="16" height="9" rx="2.5" fill="#fbbf24" stroke="#b45309" strokeWidth="1.2" />
            <rect x="59" y="28.5" width="10" height="6" rx="1.5" fill="#090d16" />
            <line x1="64" y1="27" x2="64" y2="36" stroke="#fef08a" strokeWidth="1.5" />

            {/* 3. Aba Larga Rebaixada e Curvada (Assenta confortavelmente na testa, X: 2 a X: 126) */}
            <path
              d="M 2,44 C 32,34 96,34 126,44 C 96,40 32,40 2,44 Z"
              fill={accBase}
              stroke={accOutline}
              strokeWidth="2"
              strokeLinejoin="round"
            />
            {/* Sombra de Projeção Sob a Aba na Testa */}
            <path
              d="M 4,44 C 32,35 96,35 124,44 C 96,41 32,41 4,44 Z"
              fill="#020409"
              opacity={0.4}
            />
            {/* Linha de Brilho no Arco Superior da Aba */}
            <path d="M 8,43 C 34,33 94,33 120,43" stroke={accLight} strokeWidth="1.6" fill="none" strokeLinecap="round" />
          </g>
        )}

        {/* 2. CAPUZ OBSCURO (Acessório - Vértice Peaked, Laterais Abertas e Rosto Desobstruído) */}
        {effectiveAccessory === 'hood' && (
          <g id="layer-acc-hood">
            {/* 1. Manto e Borda Externa do Capuz com Furo Central Vazado (fillRule="evenodd") */}
            <path
              d="M 64,2 C 40,2 24,14 14,34 C 8,50 6,80 4,128 L 124,128 C 122,80 120,50 114,34 C 104,14 88,2 64,2 Z M 64,32 C 52,34 38,38 32,50 C 26,62 26,78 32,92 C 38,106 50,114 64,115 C 78,114 90,106 96,92 C 102,78 102,62 96,50 C 90,38 76,34 64,32 Z"
              fillRule="evenodd"
              fill={accBase}
              stroke={accOutline}
              strokeWidth="1.8"
              strokeLinejoin="round"
            />

            {/* Sombra de Caimento nas Dobras Externas */}
            <path
              d="M 64,2 C 88,2 104,14 114,34 C 120,50 122,80 124,128 L 96,128 C 98,90 96,54 88,36 L 64,2 Z"
              fill="#04060b"
              opacity={0.4}
            />

            {/* Dobras de Tecido nos Ombros */}
            <path d="M 14,56 C 8,76 6,104 4,128" stroke={accOutline} strokeWidth="1.6" fill="none" />
            <path d="M 26,72 C 20,92 16,110 14,128" stroke={accOutline} strokeWidth="1.4" fill="none" />
            <path d="M 114,56 C 120,76 122,104 124,128" stroke={accOutline} strokeWidth="1.6" fill="none" />
            <path d="M 102,72 C 108,92 112,110 114,128" stroke={accOutline} strokeWidth="1.4" fill="none" />

            {/* 2. Sombra Suave na Testa (Projetada apenas na parte alta da testa, olhos e sobrancelhas 100% livres) */}
            <path
              d="M 64,32 L 48,40 C 56,46 64,47 72,46 L 80,40 Z"
              fill="#020409"
              opacity={0.35}
            />

            {/* 3. Borda com Acabamento Refinado de Tecido */}
            <path
              d="M 52,112 C 40,104 32,88 32,68 C 32,50 44,40 64,32 C 84,40 96,50 96,68 C 96,88 88,104 76,112"
              stroke={accOutline}
              strokeWidth="1.4"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            />

            {/* 4. Broche Místico (Gema no Centro da Gola / Peito) */}
            <polygon points="64,98 71,106 64,114 57,106" fill="#fbbf24" stroke="#b45309" strokeWidth="1.2" />
            <polygon points="64,100 69,106 64,112 59,106" fill={robeTrim} stroke={accOutline} strokeWidth="0.8" />
            <circle cx="63" cy="104" r="1.2" fill="#ffffff" />
          </g>
        )}

        {/* 3. TIARA / COROA CIRCULAR ÉLFICA */}
        {effectiveAccessory === 'circlet' && (
          <g id="layer-acc-circlet">
            <path
              d="M 38,44 C 50,40 78,40 90,44 L 88,41 C 76,38 52,38 40,41 Z"
              fill={accBase}
              stroke={accOutline}
              strokeWidth="1.2"
            />
            <circle cx="64" cy="40" r="4" fill={accLight} stroke={accOutline} strokeWidth="1" />
            <circle cx="64" cy="40" r="2.5" fill={robeTrim} />
            <circle cx="63" cy="39" r="0.8" fill="#ffffff" />
          </g>
        )}

        {/* 4. ÓCULOS DE ALQUIMISTA / ENGENHARIA */}
        {effectiveAccessory === 'goggles' && (
          <g id="layer-acc-goggles">
            <path d="M 34,48 L 94,48" stroke={accShadow} strokeWidth="3" />
            <circle cx="48" cy="48" r="8" fill="#06b6d4" fillOpacity="0.72" stroke={accBase} strokeWidth="2.5" />
            <path d="M 44,45 L 48,43" stroke="#ffffff" strokeWidth="1.5" strokeLinecap="round" />
            <circle cx="80" cy="48" r="8" fill="#06b6d4" fillOpacity="0.72" stroke={accBase} strokeWidth="2.5" />
            <path d="M 76,45 L 80,43" stroke="#ffffff" strokeWidth="1.5" strokeLinecap="round" />
            <path d="M 56,48 L 72,48" stroke={accBase} strokeWidth="2" />
          </g>
        )}

        {/* 5. TAPA-OLHO ARCANO (Substitui cristais flutuantes - Estilo Anime Lendário) */}
        {(effectiveAccessory === 'eyepatch' || effectiveAccessory === 'crystal_crown') && (
          <g id="layer-acc-eyepatch">
            {/* Correia Diagonal Atravessando o Rosto */}
            <path d="M 32,46 L 96,76" stroke={accShadow} strokeWidth="2.5" />
            <path d="M 32,46 L 96,76" stroke={accLight} strokeWidth="0.9" />

            {/* Concha do Tapa-Olho sobre o Olho Direito */}
            <path
              d="M 68,54 C 76,50 86,52 90,58 C 92,66 88,74 78,74 C 70,74 66,66 68,54 Z"
              fill={accBase}
              stroke={accOutline}
              strokeWidth="1.8"
            />
            {/* Runa Gravada */}
            <polygon points="79,58 83,64 79,70 75,64" fill={robeTrim} stroke={trimShadow} strokeWidth="0.8" />
            <circle cx="79" cy="64" r="1.5" fill={trimLight} />
          </g>
        )}

        {/* 6. MÁSCARA DO CORINGA (Meio Rosto com Sorriso Macabro Bem Delimitado) */}
        {effectiveAccessory === 'mask' && (
          <g id="layer-acc-mask" className={maskEquipPhase === 'equip_mask' ? 'animate-joker-mask-equip' : undefined}>
            <defs>
              <clipPath id="jokerMaskClip">
                <path d="M 64,40 C 76,40 88,46 94,56 C 96,70 94,80 84,88 C 76,92 68,96 64,96 L 64,40 Z" />
              </clipPath>
            </defs>

            {/* Casca de Porcelana Branca Cobrindo Exatamente a Metade Direita do Rosto */}
            <path
              d="M 64,40 C 76,40 88,46 94,56 C 96,70 94,80 84,88 C 76,92 68,96 64,96 L 64,40 Z"
              fill="#f8fafc"
              stroke="#0f172a"
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
            {/* Sombra de Curvatura na Máscara */}
            <path d="M 88,54 C 94,64 94,76 84,88 L 80,88 C 88,76 88,64 82,54 Z" fill="#cbd5e1" />

            {/* Abertura do Olho com Delineado Theatral do Coringa */}
            <path d="M 72,60 C 76,56 84,56 86,60 C 84,64 76,64 72,60 Z" fill="#090d16" />
            {/* Losango / Lágrima de Arlequim Acima e Abaixo do Olho */}
            <polygon points="79,50 82,55 79,57 76,55" fill={jokerMaskAccent} />
            <polygon points="79,64 82,66 79,72 76,66" fill={jokerMaskAccent} />

            {/* Brilho elemental no olho no instante em que a máscara trava no rosto */}
            {maskEquipPhase === 'equip_mask' && (
              <g className="animate-joker-eye-flare" pointerEvents="none">
                <ellipse cx="79" cy="60" rx="8" ry="5" fill={jokerMaskAccent} opacity="0.7" />
                <polygon
                  points="79,48 81,58 91,60 81,62 79,72 77,62 67,60 77,58"
                  fill="#ffffff"
                  opacity="0.92"
                />
              </g>
            )}

            {/* SORRISO DO CORINGA BEM DELIMITADO COM DENTES E CANTOS COSTURADOS */}
            {/* Lábios Arqueados em Sorriso Sinistro */}
            <path
              d="M 64,84 C 72,85 82,84 89,76 C 84,82 74,86 64,86 Z"
              fill={jokerMaskAccent}
              stroke="#0f172a"
              strokeWidth="1.2"
            />
            {/* Dentes de Porcelana e Linhas de Sorriso */}
            <path d="M 64,82 C 72,83 80,82 86,76" stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round" fill="none" />
            {/* Divisões dos dentes */}
            <line x1="70" y1="81" x2="70" y2="84" stroke="#0f172a" strokeWidth="1" />
            <line x1="76" y1="81" x2="76" y2="84" stroke="#0f172a" strokeWidth="1" />
            <line x1="82" y1="79" x2="82" y2="82" stroke="#0f172a" strokeWidth="1" />
            {/* Traço de Canto de Boca Esticado (Joker Grin) */}
            <path d="M 87,77 L 91,73" stroke={jokerMaskAccent} strokeWidth="2" strokeLinecap="round" />
            <line x1="88" y1="73" x2="90" y2="77" stroke="#0f172a" strokeWidth="1" />

            {/* Reflexo diagonal de porcelana varrendo a máscara durante a transformação */}
            {maskEquipPhase === 'equip_mask' && (
              <g clipPath="url(#jokerMaskClip)" pointerEvents="none">
                <g className="animate-joker-mask-sheen">
                  <polygon points="56,36 68,36 52,102 40,102" fill="#ffffff" opacity="0.72" />
                  <polygon points="70,36 74,36 58,102 54,102" fill={jokerMaskAccent} opacity="0.45" />
                </g>
              </g>
            )}
          </g>
        )}

        {/* 7. ÓCULOS SOMBREADO (Mais baixo, mostrando sobrancelhas e topo dos olhos) */}
        {effectiveAccessory === 'arcane_visor' && (
          <g id="layer-acc-arcane-visor">
            <line x1="31" y1="64" x2="38" y2="64" stroke="#0f172a" strokeWidth="2" />
            <line x1="90" y1="64" x2="97" y2="64" stroke="#0f172a" strokeWidth="2" />
            <rect x="37" y="59" width="22" height="10" rx="2.5" fill="#09090b" fillOpacity="0.82" stroke={accBase} strokeWidth="1.8" />
            <rect x="69" y="59" width="22" height="10" rx="2.5" fill="#09090b" fillOpacity="0.82" stroke={accBase} strokeWidth="1.8" />
            <line x1="59" y1="63" x2="69" y2="63" stroke={accBase} strokeWidth="2" />
            <line x1="40" y1="62" x2="48" y2="62" stroke="#ffffff" strokeWidth="1.2" strokeLinecap="round" opacity={0.65} />
            <line x1="72" y1="62" x2="80" y2="62" stroke="#ffffff" strokeWidth="1.2" strokeLinecap="round" opacity={0.65} />
          </g>
        )}

        {/* 8. AURÉOLA CELESTIAL */}
        {effectiveAccessory === 'halo' && (
          <g id="layer-acc-halo">
            <ellipse cx="64" cy="9" rx="24" ry="5" fill="none" stroke={accBase} strokeWidth="4.5" opacity={0.4} />
            <ellipse cx="64" cy="9" rx="24" ry="5" fill="none" stroke={accLight} strokeWidth="2.2" />
          </g>
        )}

        {/* 9. MONÓCULO RÚNICO */}
        {effectiveAccessory === 'arcane_monocle' && (
          <g id="layer-acc-arcane-monocle">
            <circle cx="80" cy="61" r="9.5" fill="#38bdf8" fillOpacity="0.22" stroke={accBase} strokeWidth="2.2" />
            <path d="M 75,56 L 80,54" stroke="#ffffff" strokeWidth="1.4" strokeLinecap="round" />
            <path d="M 89,65 C 94,74 92,84 86,92" stroke={accBase} strokeWidth="1.2" strokeDasharray="2 2" fill="none" />
          </g>
        )}
        {/* 10. ÓCULOS REDONDO TRANSPARENTE */}
        {effectiveAccessory === 'round_glasses' && (
          <g id="layer-acc-round-glasses">
            <line x1="32" y1="63" x2="37.2" y2="63" stroke={accBase} strokeWidth="1.4" />
            <line x1="90.8" y1="63" x2="96" y2="63" stroke={accBase} strokeWidth="1.4" />
            <circle cx="47" cy="64" r="9.8" fill="#e0f2fe" fillOpacity="0.16" stroke={accBase} strokeWidth="1.5" />
            <circle cx="81" cy="64" r="9.8" fill="#e0f2fe" fillOpacity="0.16" stroke={accBase} strokeWidth="1.5" />
            <path d="M 56.8,63 C 61,61 67,61 71.2,63" stroke={accBase} strokeWidth="1.5" fill="none" />
            <path d="M 41.5,59.5 L 45.5,57.5" stroke="#ffffff" strokeWidth="1.2" strokeLinecap="round" opacity={0.7} />
            <path d="M 75.5,59.5 L 79.5,57.5" stroke="#ffffff" strokeWidth="1.2" strokeLinecap="round" opacity={0.7} />
          </g>
        )}

        {/* 11. COROA BOTÂNICA & VINHAS ESPINHOSAS (PLANTAS MÁGICAS) */}
        {effectiveAccessory === 'botanical_crown' && (
          <g id="layer-acc-botanical-crown">
            {/* Galhos e vinhas nos ombros/laterais */}
            <path d="M 24,108 C 28,94 26,80 34,68" fill="none" stroke="#15803d" strokeWidth="3.2" strokeLinecap="round" />
            <path d="M 104,108 C 100,94 102,80 94,68" fill="none" stroke="#15803d" strokeWidth="3.2" strokeLinecap="round" />
            {/* Espinhos nas vinhas */}
            <path d="M 27,92 L 20,89 L 28,87 Z" fill="#bef264" />
            <path d="M 29,78 L 22,74 L 31,73 Z" fill="#bef264" />
            <path d="M 101,92 L 108,89 L 100,87 Z" fill="#bef264" />
            <path d="M 99,78 L 106,74 L 97,73 Z" fill="#bef264" />
            {/* Coroa de folhas no topo da cabeça */}
            <path d="M 32,32 C 44,24 84,24 96,32" fill="none" stroke="#166534" strokeWidth="4" strokeLinecap="round" />
            <path d="M 34,30 C 26,22 28,14 38,20 Z" fill="#22c55e" stroke="#14532d" strokeWidth="1.2" />
            <path d="M 48,25 C 44,14 52,10 56,22 Z" fill="#4ade80" stroke="#14532d" strokeWidth="1.2" />
            <path d="M 80,25 C 76,10 84,14 72,22 Z" fill="#4ade80" stroke="#14532d" strokeWidth="1.2" />
            <path d="M 94,30 C 102,22 100,14 90,20 Z" fill="#22c55e" stroke="#14532d" strokeWidth="1.2" />
            {/* Flor central e flores laterais */}
            <circle cx="64" cy="18" r="6" fill={accBase} stroke="#881337" strokeWidth="1.2" />
            <circle cx="64" cy="18" r="2.4" fill="#fde047" />
            <circle cx="41" cy="27" r="4" fill={accBase} stroke="#881337" strokeWidth="1" />
            <circle cx="41" cy="27" r="1.5" fill="#fde047" />
            <circle cx="87" cy="27" r="4" fill={accBase} stroke="#881337" strokeWidth="1" />
            <circle cx="87" cy="27" r="1.5" fill="#fde047" />
            {/* Folhas nos ombros */}
            <path d="M 28,104 C 18,98 18,90 30,96 Z" fill="#4ade80" stroke="#14532d" strokeWidth="1" />
            <path d="M 100,104 C 110,98 110,90 98,96 Z" fill="#4ade80" stroke="#14532d" strokeWidth="1" />
          </g>
        )}

        {/* 12. OLHOS DO ABISMO & VÉU SEM ROSTO (OBSERVADOR) */}
        {effectiveAccessory === 'observer_eyes' && (
          <g id="layer-acc-observer-eyes">
            {/* Véu sombrio cobrindo o rosto (ser sem rosto) */}
            <ellipse cx="64" cy="66" rx="19" ry="22" fill="#05030a" opacity="0.92" />
            {/* Olho abissal central gigante na face */}
            <path d="M 48,60 Q 64,49 80,60 Q 64,71 48,60 Z" fill="#1e1b4b" stroke="#c084fc" strokeWidth="1.6" />
            <circle cx="64" cy="60" r="6" fill={accBase} />
            <ellipse cx="64" cy="60" rx="1.6" ry="4.8" fill="#05030a" />
            <circle cx="62" cy="58" r="1.3" fill="#ffffff" />
            {/* Olhos espectrais flutuantes ao redor da cabeça */}
            <g>
              <path d="M 12,38 Q 22,31 32,38 Q 22,45 12,38 Z" fill="#09090b" stroke="#a855f7" strokeWidth="1.2" />
              <circle cx="22" cy="38" r="3" fill={accBase} />
              <ellipse cx="22" cy="38" rx="0.9" ry="2.4" fill="#05030a" />

              <path d="M 96,38 Q 106,31 116,38 Q 106,45 96,38 Z" fill="#09090b" stroke="#a855f7" strokeWidth="1.2" />
              <circle cx="106" cy="38" r="3" fill={accBase} />
              <ellipse cx="106" cy="38" rx="0.9" ry="2.4" fill="#05030a" />

              <path d="M 18,16 Q 27,10 36,16 Q 27,22 18,16 Z" fill="#09090b" stroke="#c084fc" strokeWidth="1.1" />
              <circle cx="27" cy="16" r="2.6" fill="#38bdf8" />
              <ellipse cx="27" cy="16" rx="0.8" ry="2.1" fill="#05030a" />

              <path d="M 92,16 Q 101,10 110,16 Q 101,22 92,16 Z" fill="#09090b" stroke="#c084fc" strokeWidth="1.1" />
              <circle cx="101" cy="16" r="2.6" fill="#38bdf8" />
              <ellipse cx="101" cy="16" rx="0.8" ry="2.1" fill="#05030a" />

              <path d="M 54,14 Q 64,7 74,14 Q 64,21 54,14 Z" fill="#09090b" stroke="#f43f5e" strokeWidth="1.2" />
              <circle cx="64" cy="14" r="3.1" fill="#c084fc" />
              <ellipse cx="64" cy="14" rx="1" ry="2.5" fill="#05030a" />
            </g>
            {/* Tentáculos/chifres de energia do vazio nos ombros */}
            <path d="M 22,108 C 16,92 22,78 14,64" fill="none" stroke="#a855f7" strokeWidth="2.4" strokeLinecap="round" opacity="0.8" />
            <path d="M 106,108 C 112,92 106,78 114,64" fill="none" stroke="#a855f7" strokeWidth="2.4" strokeLinecap="round" opacity="0.8" />
          </g>
        )}

        {/* 13. CRISTA DA FÊNIX (DESBLOQUEÁVEL) */}
        {effectiveAccessory === 'phoenix_crest' && (
          <g id="layer-acc-phoenix-crest">
            <path d="M 38,34 C 34,18 42,8 50,18 C 56,4 64,2 64,2 C 64,2 72,4 78,18 C 86,8 94,18 90,34" fill={accBase} stroke={accLight} strokeWidth="1.4" />
            <path d="M 46,34 C 46,20 56,12 64,8 C 72,12 82,20 82,34" fill={accShadow} stroke={trimLight} strokeWidth="1.1" />
            <polygon points="64,18 69,28 64,34 59,28" fill={robeTrim} stroke={accOutline} strokeWidth="1.1" />
            <path d="M 36,36 Q 64,26 92,36" fill="none" stroke={accLight} strokeWidth="2.4" strokeLinecap="round" />
          </g>
        )}

        {/* 14. LOUROS DO COLISEU (DESBLOQUEÁVEL) */}
        {effectiveAccessory === 'colosseum_laurel' && (
          <g id="layer-acc-colosseum-laurel">
            <path d="M 32,48 C 28,34 36,22 50,18" fill="none" stroke={accOutline} strokeWidth="2" strokeLinecap="round" />
            <path d="M 96,48 C 100,34 92,22 78,18" fill="none" stroke={accOutline} strokeWidth="2" strokeLinecap="round" />
            {[
              [31, 44, -30], [31, 35, -15], [36, 27, 15], [44, 21, 35],
              [97, 44, 30], [97, 35, 15], [92, 27, -15], [84, 21, -35]
            ].map(([cx, cy, rot], i) => (
              <ellipse
                key={i}
                cx={cx}
                cy={cy}
                rx="5.5"
                ry="2.6"
                transform={`rotate(${rot} ${cx} ${cy})`}
                fill={i % 2 === 0 ? accLight : accBase}
                stroke={accOutline}
                strokeWidth="0.9"
              />
            ))}
            <polygon points="64,12 68,19 64,24 60,19" fill={robeTrim} stroke={accOutline} strokeWidth="1" />
          </g>
        )}

        {/* 15. COROA DO VAZIO (DESBLOQUEÁVEL) */}
        {effectiveAccessory === 'void_crown' && (
          <g id="layer-acc-void-crown">
            <polygon points="36,34 40,14 52,26 64,6 76,26 88,14 92,34" fill={accBase} stroke={accLight} strokeWidth="1.6" />
            <polygon points="44,32 48,20 56,28 64,14 72,28 80,20 84,32" fill={accShadow} opacity="0.9" />
            <circle cx="64" cy="14" r="3" fill={robeTrim} stroke="#ffffff" strokeWidth="0.8" />
            <circle cx="40" cy="15" r="2" fill={accLight} />
            <circle cx="88" cy="15" r="2" fill={accLight} />
            <path d="M 36,34 Q 64,28 92,34" fill="none" stroke={accLight} strokeWidth="1.8" />
          </g>
        )}

        {/* 16. VÉU ASTRAL (DESBLOQUEÁVEL) */}
        {effectiveAccessory === 'astral_veil' && (
          <g id="layer-acc-astral-veil">
            <path d="M 28,50 C 26,24 44,12 64,12 C 84,12 102,24 100,50" fill="none" stroke={accLight} strokeWidth="2.6" opacity="0.9" />
            <path d="M 32,48 Q 64,26 96,48" fill={accBase} opacity="0.28" />
            <path d="M 38,34 Q 64,22 90,34" fill="none" stroke={accBase} strokeWidth="1.8" />
            <circle cx="64" cy="24" r="3.2" fill={trimLight} stroke={accBase} strokeWidth="1.2" />
            <circle cx="42" cy="30" r="1.8" fill={robeTrim} />
            <circle cx="86" cy="30" r="1.8" fill={robeTrim} />
            <line x1="28" y1="50" x2="26" y2="68" stroke={accLight} strokeWidth="1.2" strokeDasharray="2 2" opacity="0.8" />
            <line x1="100" y1="50" x2="102" y2="68" stroke={accLight} strokeWidth="1.2" strokeDasharray="2 2" opacity="0.8" />
          </g>
        )}

        {/* 17. DIADEMA DE ESPINHOS (EXPEDIÇÃO) */}
        {effectiveAccessory === 'thorn_diadem' && (
          <g id="layer-acc-thorn-diadem">
            <path d="M 32,38 Q 64,28 96,38" fill="none" stroke={accBase} strokeWidth="3.2" strokeLinecap="round" />
            <path d="M 40,34 L 38,20 L 47,31 Z" fill={accLight} stroke={accOutline} strokeWidth="1" />
            <path d="M 58,31 L 64,14 L 70,31 Z" fill={accLight} stroke={accOutline} strokeWidth="1" />
            <path d="M 88,34 L 90,20 L 81,31 Z" fill={accLight} stroke={accOutline} strokeWidth="1" />
            <circle cx="64" cy="30" r="2.6" fill={robeTrim} stroke={accOutline} strokeWidth="0.8" />
          </g>
        )}

        {/* 18. BANDANA DOS SALTEADORES (EXPEDIÇÃO) */}
        {effectiveAccessory === 'bandit_bandana' && (
          <g id="layer-acc-bandit-bandana">
            <path d="M 32,46 Q 64,36 96,46 L 94,54 Q 64,45 34,54 Z" fill={accBase} stroke={accOutline} strokeWidth="1.5" />
            <path d="M 94,49 L 108,54 L 104,61 L 92,53 Z" fill={accShadow} stroke={accOutline} strokeWidth="1.1" />
            <path d="M 92,51 L 106,66 L 98,68 L 90,54 Z" fill={accBase} stroke={accOutline} strokeWidth="1.1" />
            <line x1="38" y1="47" x2="90" y2="47" stroke={robeTrim} strokeWidth="1.4" strokeDasharray="4 3" />
          </g>
        )}

        {/* 19. COROA DAS RAÍZES DE GRAK (EXPEDIÇÃO) */}
        {effectiveAccessory === 'goblin_trophy_crown' && (
          <g id="layer-acc-goblin-trophy-crown">
            <path d="M 34,36 L 38,16 L 48,28 L 56,12 L 64,26 L 72,12 L 80,28 L 90,16 L 94,36 Z" fill={accBase} stroke={accOutline} strokeWidth="1.5" />
            <path d="M 34,36 Q 64,30 94,36" fill="none" stroke={robeTrim} strokeWidth="2.4" />
            <circle cx="56" cy="14" r="2" fill={trimLight} />
            <circle cx="72" cy="14" r="2" fill={trimLight} />
            <polygon points="64,22 68,28 64,34 60,28" fill={robeTrim} stroke={accOutline} strokeWidth="0.9" />
          </g>
        )}

        {/* 20. PENTE DA SEREIA (EXPEDIÇÃO) */}
        {effectiveAccessory === 'siren_comb' && (
          <g id="layer-acc-siren-comb">
            <path d="M 76,34 C 82,18 96,18 98,32 L 88,42 Z" fill={accBase} stroke={accOutline} strokeWidth="1.3" />
            <circle cx="88" cy="27" r="3" fill={trimLight} stroke={accOutline} strokeWidth="0.9" />
            <path d="M 80,35 L 86,23" stroke={accLight} strokeWidth="1.2" strokeLinecap="round" />
            <path d="M 85,38 L 94,26" stroke={accLight} strokeWidth="1.2" strokeLinecap="round" />
            <circle cx="79" cy="40" r="1.8" fill={robeTrim} />
          </g>
        )}

        {/* 21. TIARA DE MARÉ-ALTA (EXPEDIÇÃO) */}
        {effectiveAccessory === 'tidal_tiara' && (
          <g id="layer-acc-tidal-tiara">
            <path d="M 32,42 Q 48,30 64,24 Q 80,30 96,42 L 94,45 Q 64,34 34,45 Z" fill={accBase} stroke={accOutline} strokeWidth="1.4" />
            <path d="M 52,29 Q 64,14 76,29" fill="none" stroke={accLight} strokeWidth="2.4" strokeLinecap="round" />
            <polygon points="64,14 68,23 64,31 60,23" fill={robeTrim} stroke={accOutline} strokeWidth="1" />
            <circle cx="44" cy="36" r="2" fill={trimLight} />
            <circle cx="84" cy="36" r="2" fill={trimLight} />
          </g>
        )}

        {/* 22. ELMO DE BASALTO (EXPEDIÇÃO) */}
        {effectiveAccessory === 'basalt_horned_band' && (
          <g id="layer-acc-basalt-horned-band">
            <path d="M 34,42 L 94,42 L 92,34 L 36,34 Z" fill={accBase} stroke={accOutline} strokeWidth="1.6" />
            <path d="M 36,36 C 22,30 18,16 26,8 C 28,18 32,26 42,34 Z" fill={accShadow} stroke={accOutline} strokeWidth="1.4" />
            <path d="M 92,36 C 106,30 110,16 102,8 C 100,18 96,26 86,34 Z" fill={accShadow} stroke={accOutline} strokeWidth="1.4" />
            <polygon points="64,31 69,38 64,44 59,38" fill={robeTrim} stroke={accOutline} strokeWidth="1" />
          </g>
        )}

        {/* 23. CRISTA DRACÔNICA (EXPEDIÇÃO) */}
        {effectiveAccessory === 'draconic_crest' && (
          <g id="layer-acc-draconic-crest">
            <path d="M 42,34 L 34,12 L 50,24 L 64,6 L 78,24 L 94,12 L 86,34 Z" fill={accBase} stroke={accOutline} strokeWidth="1.5" />
            <path d="M 48,32 L 42,20 L 54,28 L 64,14 L 74,28 L 86,20 L 80,32 Z" fill={accLight} opacity="0.85" />
            <path d="M 38,34 Q 64,28 90,34" fill="none" stroke={robeTrim} strokeWidth="2" />
            <circle cx="64" cy="24" r="2.8" fill={robeTrim} stroke={accOutline} strokeWidth="0.9" />
          </g>
        )}

        {/* 24. TIARA DOS ELFOS ANCESTRAIS (EXPEDIÇÃO) */}
        {effectiveAccessory === 'elven_leaf_circlet' && (
          <g id="layer-acc-elven-leaf-circlet">
            <path d="M 34,42 Q 64,33 94,42" fill="none" stroke={accBase} strokeWidth="2.2" />
            <path d="M 34,40 C 24,32 24,20 34,26 C 36,32 36,38 34,40 Z" fill={accLight} stroke={accOutline} strokeWidth="1.1" />
            <path d="M 94,40 C 104,32 104,20 94,26 C 92,32 92,38 94,40 Z" fill={accLight} stroke={accOutline} strokeWidth="1.1" />
            <path d="M 52,36 L 64,24 L 76,36" fill="none" stroke={accBase} strokeWidth="1.8" />
            <circle cx="64" cy="30" r="3" fill={robeTrim} stroke={accOutline} strokeWidth="0.9" />
          </g>
        )}

        {/* 25. AURÉOLA PARTIDA DE ALBAN (EXPEDIÇÃO) */}
        {effectiveAccessory === 'alban_broken_halo' && (
          <g id="layer-acc-alban-broken-halo">
            <path d="M 38,14 A 26 6 0 0 1 60,8" fill="none" stroke={accBase} strokeWidth="3.2" strokeLinecap="round" />
            <path d="M 70,8 A 26 6 0 0 1 90,14" fill="none" stroke={accBase} strokeWidth="3.2" strokeLinecap="round" />
            <path d="M 42,17 A 24 5 0 0 0 86,17" fill="none" stroke={accLight} strokeWidth="1.8" strokeDasharray="6 3" />
            <polygon points="65,4 67,10 63,12 61,7" fill={robeTrim} />
          </g>
        )}

        {/* 26. MÁSCARA DO ECLIPSE (EXPEDIÇÃO — Máscara de baile/visor arcano ajustado aos olhos e ponte do nariz) */}
        {effectiveAccessory === 'eclipse_hood_mask' && (
          <g id="layer-acc-eclipse-hood-mask">
            {/* Corpo da máscara contornando têmporas, sobrancelhas e maçãs do rosto com recortes vazados para os olhos reais */}
            <path
              fillRule="evenodd"
              d="M 34,60 C 36,51 48,48 59,51 L 64,46 L 69,51 C 80,48 92,51 94,60 C 95,67 90,72 80,72 C 72,72 67,69 64,74 C 61,69 56,72 48,72 C 38,72 33,67 34,60 Z M 39,63.5 Q 47,57 55,63.5 Q 47,69.5 39,63.5 Z M 73,63.5 Q 81,57 89,63.5 Q 81,69.5 73,63.5 Z"
              fill={accBase}
              stroke={accOutline}
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
            {/* Abas laterais estilizadas acompanhando as têmporas */}
            <path d="M 35,58 L 28,51 L 34,63 Z" fill={accLight} stroke={accOutline} strokeWidth="1.1" strokeLinejoin="round" />
            <path d="M 93,58 L 100,51 L 94,63 Z" fill={accLight} stroke={accOutline} strokeWidth="1.1" strokeLinejoin="round" />
            {/* Friso metálico contornando os olhos e a crista frontal */}
            <path d="M 39,63.5 Q 47,57 55,63.5 Q 47,69.5 39,63.5 Z" fill="none" stroke={robeTrim} strokeWidth="1.2" />
            <path d="M 73,63.5 Q 81,57 89,63.5 Q 81,69.5 73,63.5 Z" fill="none" stroke={robeTrim} strokeWidth="1.2" />
            <path d="M 41,54 Q 52,51 60,54 M 87,54 Q 76,51 68,54" fill="none" stroke={accLight} strokeWidth="1.1" opacity="0.85" />
            {/* Emblema do Eclipse centralizado exatamente entre as sobrancelhas */}
            <circle cx="64" cy="56" r="4.2" fill={accShadow} stroke={robeTrim} strokeWidth="1.2" />
            <path d="M 64.6,52.6 A 3.4 3.4 0 1 0 64.6,59.4 A 2.4 3.4 0 1 1 64.6,52.6 Z" fill={robeTrim} />
          </g>
        )}
        </g>
        )}
          </>
        )}

        {/* Efeitos de expressão em primeiro plano (sempre à frente de cabelos, coroas, chapéus e acessórios) */}
        {(!isolateLayer || isolateLayer === 'expression') && (
        <g id="layer-emotion-fx-foreground" pointerEvents="none">
          {expression === 'annoyed' && (
            <g id="expr-anger-mark" transform="translate(96, 38)">
              <path d="M -5,-5 Q -1,-1 -5,3" fill="none" stroke="#ef4444" strokeWidth="1.8" strokeLinecap="round" />
              <path d="M 5,-5 Q 1,-1 5,3" fill="none" stroke="#ef4444" strokeWidth="1.8" strokeLinecap="round" />
              <path d="M -4,-7 Q 0,-3 4,-7" fill="none" stroke="#ef4444" strokeWidth="1.8" strokeLinecap="round" />
              <path d="M -4,5 Q 0,1 4,5" fill="none" stroke="#ef4444" strokeWidth="1.8" strokeLinecap="round" />
            </g>
          )}

          {expression === 'sleepy' && (
            <g id="expr-sleepy-zzz" fill="#93c5fd" stroke="#0f172a" strokeWidth="0.5" fontFamily="monospace" fontWeight="900">
              <text x="92" y="40" fontSize="9">z</text>
              <text x="98" y="31" fontSize="11">Z</text>
              <text x="106" y="21" fontSize="13">Z</text>
            </g>
          )}

          {expression === 'knocked_out' && (
            <g id="expr-ko-stars" fill="#fde047" stroke="#b45309" strokeWidth="0.6">
              <circle cx="96" cy="36" r="2.2" />
              <circle cx="104" cy="43" r="1.6" />
              <path d="M 88,28 A 10 3.5 0 0 1 108,34" fill="none" stroke="#fde047" strokeWidth="1.1" strokeDasharray="3 2" />
            </g>
          )}

          {expression === 'thinking' && (
            <g id="expr-thinking-dots" fill="#f8fafc" stroke="#475569" strokeWidth="0.9">
              <circle cx="94" cy="42" r="2" />
              <circle cx="100" cy="34" r="3" />
              <ellipse cx="106" cy="24" rx="6.5" ry="5" />
            </g>
          )}

          {expression === 'eureka' && (
            <g id="expr-eureka-bulb" transform="translate(100, 24)">
              <line x1="0" y1="-12" x2="0" y2="-16" stroke="#fde047" strokeWidth="1.8" strokeLinecap="round" />
              <line x1="-9" y1="-7" x2="-12" y2="-10" stroke="#fde047" strokeWidth="1.6" strokeLinecap="round" />
              <line x1="9" y1="-7" x2="12" y2="-10" stroke="#fde047" strokeWidth="1.6" strokeLinecap="round" />
              <line x1="-11" y1="2" x2="-14" y2="2" stroke="#fde047" strokeWidth="1.5" strokeLinecap="round" />
              <line x1="11" y1="2" x2="14" y2="2" stroke="#fde047" strokeWidth="1.5" strokeLinecap="round" />
              <path d="M -5,5 A 7 7 0 1 1 5,5 L 3.5,9 L -3.5,9 Z" fill="#fef08a" stroke="#d97706" strokeWidth="1.3" />
              <rect x="-3" y="9" width="6" height="3.2" rx="1" fill="#94a3b8" stroke="#334155" strokeWidth="0.9" />
            </g>
          )}
        </g>
        )}
      </svg>
    </div>
  );
};
