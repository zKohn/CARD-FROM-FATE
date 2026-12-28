import React, { useId } from 'react';
import { FairyPortrait } from './FairyPortrait';

export type ArcaneIconSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl';
type GrimoireRarity = 'common' | 'rare' | 'epic' | 'legendary' | 'unique';
type GrimoireLineage = 'elfico' | 'sombrio' | 'iluminado' | 'vazio' | 'kohn' | 'default';

interface ArcaneIconProps {
  id?: string;
  type?: 'grimoire' | 'fairy' | 'contract' | 'element' | 'rank';
  rarity?: string;
  elementSuit?: string;
  size?: ArcaneIconSize;
  className?: string;
}

const SIZE_MAP: Record<ArcaneIconSize, { px: number; classStr: string }> = {
  xs: { px: 16, classStr: 'w-4 h-4' },
  sm: { px: 24, classStr: 'w-6 h-6' },
  md: { px: 32, classStr: 'w-8 h-8' },
  lg: { px: 48, classStr: 'w-12 h-12' },
  xl: { px: 64, classStr: 'w-16 h-16' },
  '2xl': { px: 96, classStr: 'w-24 h-24' }
};

function resolveGrimoireRarity(id: string, propRarity?: string): GrimoireRarity {
  if (id.startsWith('gr-uni-')) return 'unique';
  if (id.startsWith('gr-leg-')) return 'legendary';
  if (id.startsWith('gr-epi-')) return 'epic';
  if (id.startsWith('gr-rar-')) return 'rare';
  if (id.startsWith('gr-com-')) return 'common';

  const normalized = (propRarity || 'common').toLowerCase();
  if (normalized === 'unique' || normalized === 'unico' || normalized === 'único') return 'unique';
  if (normalized === 'legendary' || normalized === 'lendario' || normalized === 'lendário') return 'legendary';
  if (normalized === 'epic' || normalized === 'epico' || normalized === 'épico') return 'epic';
  if (normalized === 'rare' || normalized === 'raro') return 'rare';
  return 'common';
}

function resolveGrimoireLineage(id: string): GrimoireLineage {
  if (id === 'gr-uni-kohn') return 'kohn';
  if (id.includes('elfico')) return 'elfico';
  if (id.includes('sombrio')) return 'sombrio';
  if (id.includes('iluminado') || id.includes('aurora')) return 'iluminado';
  if (id.includes('vazio')) return 'vazio';
  return 'default';
}

interface LineagePalette {
  shadow: string;
  spine: string;
  coverTop: string;
  coverBottom: string;
  pages: string;
  pagesLine: string;
  accent: string;
  ribbon: string;
  ribbonAlt: string;
  glow: string;
}

const LINEAGE_PALETTES: Record<GrimoireLineage, LineagePalette> = {
  elfico: {
    shadow: '#052e22',
    spine: '#047857',
    coverTop: '#10b981',
    coverBottom: '#065f46',
    pages: '#fef3c7',
    pagesLine: '#d97706',
    accent: '#38bdf8',
    ribbon: '#0284c7',
    ribbonAlt: '#fbbf24',
    glow: '#34d399'
  },
  sombrio: {
    shadow: '#1b073b',
    spine: '#3b0764',
    coverTop: '#6b21a8',
    coverBottom: '#3b0764',
    pages: '#c4b5fd',
    pagesLine: '#6d28d9',
    accent: '#e879f9',
    ribbon: '#9333ea',
    ribbonAlt: '#f43f5e',
    glow: '#c084fc'
  },
  iluminado: {
    shadow: '#451a03',
    spine: '#854d0e',
    coverTop: '#eab308',
    coverBottom: '#a16207',
    pages: '#fefce8',
    pagesLine: '#ca8a04',
    accent: '#fef08a',
    ribbon: '#dc2626',
    ribbonAlt: '#fef08a',
    glow: '#fde047'
  },
  vazio: {
    shadow: '#050814',
    spine: '#1e1b4b',
    coverTop: '#3730a3',
    coverBottom: '#1e1b4b',
    pages: '#a5b4fc',
    pagesLine: '#4338ca',
    accent: '#818cf8',
    ribbon: '#4f46e5',
    ribbonAlt: '#38bdf8',
    glow: '#818cf8'
  },
  kohn: {
    shadow: '#0c0420',
    spine: '#2e1065',
    coverTop: '#5b21b6',
    coverBottom: '#1e1b4b',
    pages: '#fde047',
    pagesLine: '#b45309',
    accent: '#c084fc',
    ribbon: '#7c3aed',
    ribbonAlt: '#fbbf24',
    glow: '#a855f7'
  },
  default: {
    shadow: '#17143b',
    spine: '#312e81',
    coverTop: '#4f46e5',
    coverBottom: '#312e81',
    pages: '#fef3c7',
    pagesLine: '#b45309',
    accent: '#facc15',
    ribbon: '#2563eb',
    ribbonAlt: '#fbbf24',
    glow: '#818cf8'
  }
};

interface RarityTrim {
  metalPrimary: string;
  metalHighlight: string;
  metalDark: string;
  gemColor: string;
  gemShine: string;
  haloColor: string;
  sparkleColor: string;
}

const RARITY_TRIM: Record<GrimoireRarity, RarityTrim> = {
  common: {
    metalPrimary: '#94a3b8',
    metalHighlight: '#cbd5e1',
    metalDark: '#475569',
    gemColor: '#94a3b8',
    gemShine: '#e2e8f0',
    haloColor: 'transparent',
    sparkleColor: '#cbd5e1'
  },
  rare: {
    metalPrimary: '#34d399',
    metalHighlight: '#a7f3d0',
    metalDark: '#047857',
    gemColor: '#10b981',
    gemShine: '#d1fae5',
    haloColor: '#10b981',
    sparkleColor: '#6ee7b7'
  },
  epic: {
    metalPrimary: '#60a5fa',
    metalHighlight: '#dbeafe',
    metalDark: '#1d4ed8',
    gemColor: '#38bdf8',
    gemShine: '#f0f9ff',
    haloColor: '#3b82f6',
    sparkleColor: '#93c5fd'
  },
  legendary: {
    metalPrimary: '#fbbf24',
    metalHighlight: '#fef08a',
    metalDark: '#b45309',
    gemColor: '#f43f5e',
    gemShine: '#ffe4e6',
    haloColor: '#f59e0b',
    sparkleColor: '#fde047'
  },
  unique: {
    metalPrimary: '#facc15',
    metalHighlight: '#fef9c3',
    metalDark: '#9333ea',
    gemColor: '#d946ef',
    gemShine: '#fae8ff',
    haloColor: '#c084fc',
    sparkleColor: '#fef08a'
  }
};

const RARITY_RANK: Record<GrimoireRarity, number> = {
  common: 0,
  rare: 1,
  epic: 2,
  legendary: 3,
  unique: 4
};

function renderFourPointStar(cx: number, cy: number, r: number, color: string, opacity = 1) {
  const inner = r * 0.34;
  const pts = [
    `${cx},${cy - r}`,
    `${cx + inner},${cy - inner}`,
    `${cx + r},${cy}`,
    `${cx + inner},${cy + inner}`,
    `${cx},${cy + r}`,
    `${cx - inner},${cy + inner}`,
    `${cx - r},${cy}`,
    `${cx - inner},${cy - inner}`
  ].join(' ');
  return <polygon points={pts} fill={color} opacity={opacity} />;
}

export const ArcaneIcon: React.FC<ArcaneIconProps> = ({
  id = '',
  type = 'grimoire',
  rarity = 'common',
  elementSuit,
  size = 'md',
  className = ''
}) => {
  const rawUid = useId();
  const uid = rawUid.replace(/[^a-zA-Z0-9_-]/g, '');
  const sizeObj = SIZE_MAP[size] || SIZE_MAP.md;
  const iconLabel =
    type === 'contract'
      ? `Ícone do contrato ${id || 'arcano'}`
      : `Ícone do grimório ${id || 'arcano'}`;

  if (type === 'fairy') {
    return <FairyPortrait fairyId={id} rarity={rarity} size={size} className={className} />;
  }

  // Render bespoke Pixel Art SVG for Contracts (Scrolls)
  const renderContractSVG = () => {
    return (
      <svg viewBox="0 0 64 64" role="img" aria-label={iconLabel} className={`${sizeObj.classStr} ${className}`} fill="none">
        {/* Parchment Scroll */}
        <rect x="18" y="14" width="28" height="38" rx="2" fill="#fef3c7" stroke="#92400e" strokeWidth="2" />
        {/* Top/Bottom Rollers */}
        <rect x="14" y="12" width="36" height="4" rx="2" fill="#78350f" />
        <rect x="14" y="50" width="36" height="4" rx="2" fill="#78350f" />
        {/* Runic Text Lines */}
        <line x1="22" y1="22" x2="42" y2="22" stroke="#b45309" strokeWidth="1.5" strokeDasharray="3 2" />
        <line x1="22" y1="28" x2="38" y2="28" stroke="#b45309" strokeWidth="1.5" strokeDasharray="4 2" />
        <line x1="22" y1="34" x2="42" y2="34" stroke="#b45309" strokeWidth="1.5" strokeDasharray="3 2" />
        {/* Blood / Magic Wax Seal */}
        <circle cx="32" cy="42" r="5" fill="#dc2626" stroke="#7f1d1d" strokeWidth="1" />
        <circle cx="32" cy="42" r="2" fill="#f87171" />
      </svg>
    );
  };

  if (type === 'contract') {
    return renderContractSVG();
  }

  const effectiveRarity = resolveGrimoireRarity(id, rarity);
  const rank = RARITY_RANK[effectiveRarity];
  const lineage = resolveGrimoireLineage(id);
  const palette = LINEAGE_PALETTES[lineage];
  const trim = RARITY_TRIM[effectiveRarity];

  const coverGradId = `gr-cov-${uid}`;
  const haloGradId = `gr-halo-${uid}`;
  const medGlowId = `gr-med-${uid}`;

  // Central Emblem customized per lineage AND upgraded by rarity rank
  const renderLineageEmblem = () => {
    switch (lineage) {
      case 'elfico':
        return (
          <g>
            {/* Legendary/Unique winged leaf crest behind medallion */}
            {rank >= 3 && (
              <g>
                <path
                  d="M17 33 Q19 25 26 24 M43 33 Q41 25 34 24"
                  stroke={trim.metalHighlight}
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  fill="none"
                />
                <path
                  d="M18 37 Q22 43 28 43 M42 37 Q38 43 32 43"
                  stroke={trim.metalPrimary}
                  strokeWidth="1.3"
                  strokeLinecap="round"
                  fill="none"
                />
              </g>
            )}
            {/* Unique prismatic outer ring (John Quartz) */}
            {rank === 4 && (
              <circle
                cx="30"
                cy="33"
                r="13"
                stroke="#fde047"
                strokeWidth="1.2"
                strokeDasharray="3 2"
                fill="none"
              />
            )}
            <circle
              cx="30"
              cy="33"
              r={rank >= 3 ? 11.2 : 10.5}
              fill="#064e3b"
              stroke={rank === 0 ? '#94a3b8' : trim.metalPrimary}
              strokeWidth={rank >= 2 ? 1.8 : 1.3}
            />
            {rank >= 2 && (
              <circle cx="30" cy="33" r="9.2" fill="none" stroke={trim.metalHighlight} strokeWidth="0.7" opacity="0.75" />
            )}
            <circle cx="30" cy="33" r="7.8" fill={rank === 4 ? '#0369a1' : '#0284c7'} />
            {/* Sapphire Water Droplet */}
            <path
              d="M30 26.8 C27.8 30 26 32.8 26 35 C26 37.5 27.8 39.2 30 39.2 C32.2 39.2 34 37.5 34 35 C34 32.8 32.2 30 30 26.8 Z"
              fill={rank >= 3 ? '#7dd3fc' : '#38bdf8'}
            />
            <circle cx="28.5" cy="34" r="1.4" fill="#ffffff" />
            {rank >= 1 && (
              <path
                d="M22.5 33 Q24.5 26 30 24.5 Q35.5 26 37.5 33"
                stroke={rank >= 3 ? '#fef08a' : trim.metalHighlight}
                strokeWidth="1.3"
                fill="none"
              />
            )}
          </g>
        );

      case 'sombrio':
        return (
          <g>
            {/* Legendary/Unique abyssal crescent horns around eye */}
            {rank >= 3 && (
              <g>
                <path
                  d="M20 24 Q30 18 40 24"
                  stroke={rank === 4 ? '#fde047' : '#e879f9'}
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  fill="none"
                />
                <path
                  d="M21 42 Q30 47 39 42"
                  stroke={rank === 4 ? '#f43f5e' : '#c084fc'}
                  strokeWidth="1.4"
                  strokeLinecap="round"
                  fill="none"
                />
              </g>
            )}
            {/* Unique eclipse ring (Bia Noir) */}
            {rank === 4 && (
              <circle
                cx="30"
                cy="33"
                r="13"
                stroke="#f472b6"
                strokeWidth="1.2"
                strokeDasharray="2 2.5"
                fill="none"
              />
            )}
            {/* Central Spectral Eye */}
            <path
              d="M17.5 33 Q30 21.5 42.5 33 Q30 44.5 17.5 33 Z"
              fill="#14082c"
              stroke={rank >= 3 ? trim.metalPrimary : '#c084fc'}
              strokeWidth={rank >= 2 ? 2 : 1.6}
            />
            {rank >= 2 && (
              <path
                d="M20.5 33 Q30 24.5 39.5 33 Q30 41.5 20.5 33 Z"
                fill="none"
                stroke="#e879f9"
                strokeWidth="0.8"
                opacity="0.7"
              />
            )}
            <circle cx="30" cy="33" r={rank >= 3 ? 5.6 : 5} fill={rank === 4 ? '#f43f5e' : '#c084fc'} />
            <circle cx="30" cy="33" r="3.4" fill={rank === 4 ? '#fbbf24' : '#e879f9'} opacity="0.7" />
            {/* Slit Pupil */}
            <ellipse cx="30" cy="33" rx="1.5" ry="4.5" fill="#090514" />
            <circle cx="28.4" cy="31" r="1.1" fill="#ffffff" />
          </g>
        );

      case 'iluminado':
        return (
          <g>
            {/* Legendary/Unique seraphic mini-wings */}
            {rank >= 3 && (
              <g fill={rank === 4 ? '#fef9c3' : '#fde047'} opacity="0.92">
                <path d="M18 30 L13 26 L15 33 L13 38 L18 35 Z" />
                <path d="M42 30 L47 26 L45 33 L47 38 L42 35 Z" />
              </g>
            )}
            <circle
              cx="30"
              cy="33"
              r={rank >= 3 ? 12.2 : 11.5}
              fill="#422006"
              stroke={rank >= 2 ? '#fef08a' : '#fde047'}
              strokeWidth={rank >= 2 ? 2 : 1.5}
            />
            {rank >= 2 && (
              <circle cx="30" cy="33" r="9.5" fill="none" stroke="#f59e0b" strokeWidth="0.9" />
            )}
            {/* Cardinal Sunburst Rays */}
            <line x1="30" y1="18.5" x2="30" y2="22.5" stroke="#fef08a" strokeWidth="2" />
            <line x1="30" y1="43.5" x2="30" y2="47.5" stroke="#fef08a" strokeWidth="2" />
            <line x1="16" y1="33" x2="20" y2="33" stroke="#fef08a" strokeWidth="2" />
            <line x1="40" y1="33" x2="44" y2="33" stroke="#fef08a" strokeWidth="2" />
            {/* Diagonal Rays on Epic+ */}
            {rank >= 2 && (
              <g stroke="#fde047" strokeWidth="1.4" strokeLinecap="round">
                <line x1="21" y1="24" x2="23.5" y2="26.5" />
                <line x1="39" y1="24" x2="36.5" y2="26.5" />
                <line x1="21" y1="42" x2="23.5" y2="39.5" />
                <line x1="39" y1="42" x2="36.5" y2="39.5" />
              </g>
            )}
            {/* Inner Sacred Star */}
            <polygon
              points="30,24.5 32.1,30.9 38.5,33 32.1,35.1 30,41.5 27.9,35.1 21.5,33 27.9,30.9"
              fill="#ffffff"
            />
            {rank === 4 && <circle cx="30" cy="33" r="2.2" fill="#fde047" />}
          </g>
        );

      case 'vazio':
        return (
          <g>
            {/* Legendary/Unique gravitational lens arc */}
            {rank >= 3 && (
              <ellipse
                cx="30"
                cy="33"
                rx="15"
                ry="5.5"
                transform="rotate(-22 30 33)"
                stroke={rank === 4 ? '#fde047' : '#c084fc'}
                strokeWidth="1.4"
                fill="none"
                opacity="0.9"
              />
            )}
            <circle
              cx="30"
              cy="33"
              r={rank >= 3 ? 12.2 : 11.5}
              fill="#030712"
              stroke={rank >= 3 ? trim.metalPrimary : '#6366f1'}
              strokeWidth={rank >= 2 ? 2 : 1.6}
            />
            {/* Cosmic Swirl */}
            <path
              d="M19.5 33 C21.5 24.5 36.5 22.5 38.5 30 C40.5 37 25.5 40.5 23.5 35 C22.5 31 32 28.5 33.8 32 C34.8 35 30 36 29 34"
              stroke={rank >= 2 ? '#c4b5fd' : '#a5b4fc'}
              strokeWidth="1.6"
              fill="none"
            />
            {/* Singularity Core */}
            <circle cx="30" cy="33" r={rank >= 3 ? 3.5 : 2.8} fill="#ffffff" />
            {rank >= 2 && <circle cx="30" cy="33" r="5.5" stroke="#818cf8" strokeWidth="0.9" strokeDasharray="2 2" fill="none" />}
            {/* Distant Stars */}
            <circle cx="20" cy="22" r="1" fill="#e0e7ff" />
            <circle cx="41" cy="22" r="1" fill="#e0e7ff" />
            <circle cx="39" cy="44" r="1" fill="#e0e7ff" />
            <circle cx="19" cy="43" r="1" fill="#e0e7ff" />
          </g>
        );

      case 'kohn':
        return (
          <g>
            {/* Event-horizon ring behind Kohn's skull crest */}
            <ellipse
              cx="30"
              cy="33"
              rx="15.5"
              ry="5.5"
              transform="rotate(-18 30 33)"
              stroke="#fde047"
              strokeWidth="1.4"
              fill="none"
              opacity="0.9"
            />
            <circle cx="30" cy="33" r="12.5" fill="#090514" stroke="#facc15" strokeWidth="2" />
            <circle cx="30" cy="33" r="10.2" fill="none" stroke="#c084fc" strokeWidth="1" strokeDasharray="2.5 2" />
            {/* Ancestral Skull */}
            <path
              d="M23.5 28.5 C23.5 22.8 36.5 22.8 36.5 28.5 C36.5 32.5 34.2 34.5 34.2 36.8 H25.8 C25.8 34.5 23.5 32.5 23.5 28.5 Z"
              fill="#f3e8ff"
            />
            {/* Glowing Abyssal Eyes */}
            <circle cx="27" cy="29.5" r="1.8" fill="#581c87" />
            <circle cx="33" cy="29.5" r="1.8" fill="#581c87" />
            <circle cx="27" cy="29.5" r="0.8" fill="#fde047" />
            <circle cx="33" cy="29.5" r="0.8" fill="#fde047" />
            {/* Teeth */}
            <rect x="27.5" y="34.5" width="1.2" height="2.3" fill="#4c1d95" />
            <rect x="29.5" y="34.5" width="1.2" height="2.3" fill="#4c1d95" />
            <rect x="31.5" y="34.5" width="1.2" height="2.3" fill="#4c1d95" />
          </g>
        );

      default:
        return (
          <g>
            <circle cx="30" cy="33" r="10.5" fill="#1e1b4b" stroke={trim.metalPrimary} strokeWidth="1.6" />
            <polygon points="30,25.5 32,31 37.5,33 32,35 30,40.5 28,35 22.5,33 28,31" fill="#facc15" />
          </g>
        );
    }
  };

  // Unique top crown/crest finial (for all Unique grimoires)
  const renderUniqueCrown = () => {
    if (rank < 4) return null;
    if (lineage === 'sombrio') {
      return (
        <g>
          {/* Abyssal crescent crown */}
          <path d="M23 12 L25 5 L28.5 9 L31 4 L33.5 9 L37 5 L39 12 Z" fill="#facc15" stroke="#581c87" strokeWidth="0.9" />
          <circle cx="31" cy="8.5" r="1.6" fill="#f43f5e" />
        </g>
      );
    }
    if (lineage === 'iluminado') {
      return (
        <g>
          {/* Radiant halo & solar diadem */}
          <ellipse cx="31" cy="6.5" rx="9" ry="2.6" stroke="#fef08a" strokeWidth="1.5" fill="none" />
          <path d="M25 12 L27.5 6.5 L31 9.5 L34.5 6.5 L37 12 Z" fill="#fde047" stroke="#854d0e" strokeWidth="0.8" />
          <circle cx="31" cy="9.5" r="1.4" fill="#ffffff" />
        </g>
      );
    }
    if (lineage === 'elfico') {
      return (
        <g>
          {/* Chromatic royal leaf diadem (John Quartz) */}
          <path d="M23 12 Q26 5 31 4 Q36 5 39 12 Z" fill="#facc15" stroke="#065f46" strokeWidth="0.9" />
          <circle cx="31" cy="8.2" r="1.8" fill="#38bdf8" />
          <circle cx="26.5" cy="9.8" r="1.1" fill="#4ade80" />
          <circle cx="35.5" cy="9.8" r="1.1" fill="#fb7185" />
        </g>
      );
    }
    // Vazio / Kohn crown
    return (
      <g>
        <path d="M22.5 12 L25 5.5 L28.5 9 L31 3.5 L33.5 9 L37 5.5 L39.5 12 Z" fill="#facc15" stroke="#3b0764" strokeWidth="0.9" />
        <circle cx="31" cy="8.5" r="1.8" fill="#c084fc" />
        <circle cx="31" cy="8.5" r="0.7" fill="#ffffff" />
      </g>
    );
  };

  // Four corner gems for Unique John Quartz grimoire (4 elements) vs rarity gem color
  const cornerGems =
    id === 'gr-uni-elfico'
      ? ['#38bdf8', '#4ade80', '#fb7185', '#fde047']
      : [trim.gemColor, trim.gemColor, trim.gemColor, trim.gemColor];

  return (
    <svg
      viewBox="0 0 64 64"
      role="img"
      aria-label={iconLabel}
      className={`${sizeObj.classStr} ${className}`}
      fill="none"
    >
      <defs>
        <linearGradient id={coverGradId} x1="14" y1="14" x2="48" y2="52" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={palette.coverTop} />
          <stop offset="100%" stopColor={palette.coverBottom} />
        </linearGradient>
        {rank >= 2 && (
          <radialGradient id={haloGradId} cx="50%" cy="52%" r="50%">
            <stop offset="0%" stopColor={rank === 4 ? trim.haloColor : palette.glow} stopOpacity={rank === 4 ? 0.55 : rank === 3 ? 0.38 : 0.24} />
            <stop offset="70%" stopColor={trim.haloColor} stopOpacity={rank === 4 ? 0.16 : 0.08} />
            <stop offset="100%" stopColor={trim.haloColor} stopOpacity="0" />
          </radialGradient>
        )}
        {rank >= 2 && (
          <radialGradient id={medGlowId} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={palette.glow} stopOpacity={rank >= 3 ? 0.48 : 0.28} />
            <stop offset="100%" stopColor={palette.glow} stopOpacity="0" />
          </radialGradient>
        )}
      </defs>

      {/* LAYER 1: Outer Aura & Mythic Orbit Ring (Epic / Legendary / Unique) */}
      {rank >= 2 && <circle cx="32" cy="33" r={rank === 4 ? 30 : rank === 3 ? 28 : 25} fill={`url(#${haloGradId})`} />}
      {rank === 4 && (
        <ellipse
          cx="32"
          cy="33"
          rx="29"
          ry="13"
          transform="rotate(-18 32 33)"
          stroke={trim.metalHighlight}
          strokeWidth="1.1"
          strokeDasharray="4 3"
          opacity="0.72"
          fill="none"
        />
      )}

      {/* LAYER 2: Hanging Bookmark Ribbons (Epic: 1, Legendary: gilded notched, Unique: dual royal) */}
      {rank === 2 && (
        <path d="M21 53 H26 V61 L23.5 58.6 L21 61 Z" fill={palette.ribbon} stroke={trim.metalHighlight} strokeWidth="0.7" />
      )}
      {rank === 3 && (
        <g>
          <path d="M20 53 H26 V61.5 L23 59 L20 61.5 Z" fill={palette.ribbon} stroke="#fde047" strokeWidth="0.9" />
          <path d="M29 53 H33.5 V59.5 L31.25 57.6 L29 59.5 Z" fill={palette.ribbonAlt} stroke="#b45309" strokeWidth="0.7" />
        </g>
      )}
      {rank === 4 && (
        <g>
          <path d="M19 53 H25.5 V62.5 L22.25 59.6 L19 62.5 Z" fill={palette.ribbon} stroke="#fef08a" strokeWidth="1" />
          <path d="M28.5 53 H35 V61.5 L31.75 58.8 L28.5 61.5 Z" fill={palette.ribbonAlt} stroke="#fef08a" strokeWidth="1" />
          <circle cx="22.25" cy="57.2" r="1" fill="#fef08a" />
          <circle cx="31.75" cy="56.5" r="1" fill="#ffffff" />
        </g>
      )}

      {/* LAYER 3: Tome Base, Spine & Pages */}
      <rect x="8" y="14" width="48" height="42" rx="4" fill={palette.shadow} />
      <rect x="10" y="12" width="44" height="42" rx="3" fill={palette.spine} />
      <rect x="14" y="15.5" width="38" height="35" rx="1.5" fill={`url(#${coverGradId})`} />

      {/* Pages Edge (gilded bright trim for Legendary/Unique) */}
      <rect
        x="46"
        y="16"
        width={rank >= 3 ? 5.5 : 5}
        height="34"
        fill={rank >= 3 ? '#fef08a' : palette.pages}
        opacity={rank >= 3 ? 0.96 : 0.85}
      />
      <line
        x1="48.5"
        y1="16"
        x2="48.5"
        y2="50"
        stroke={rank >= 3 ? '#d97706' : palette.pagesLine}
        strokeWidth="1"
        strokeDasharray="2 2"
      />

      {/* LAYER 4: Inner Cover Border / Filigree Frame (Rare+) */}
      {rank === 1 && (
        <rect
          x="15.5"
          y="17"
          width="29"
          height="32"
          rx="1"
          stroke={trim.metalHighlight}
          strokeWidth="0.9"
          opacity="0.55"
        />
      )}
      {rank === 2 && (
        <g>
          <rect x="15.2" y="16.8" width="29.6" height="32.4" rx="1.5" stroke={trim.metalPrimary} strokeWidth="1.2" opacity="0.85" />
          <rect x="17.2" y="18.8" width="25.6" height="28.4" rx="1" stroke={trim.metalHighlight} strokeWidth="0.7" strokeDasharray="3 2" opacity="0.65" />
        </g>
      )}
      {rank >= 3 && (
        <g>
          <rect
            x="15"
            y="16.5"
            width="30"
            height="33"
            rx="1.5"
            stroke={trim.metalPrimary}
            strokeWidth={rank === 4 ? 1.6 : 1.3}
          />
          <rect
            x="17.2"
            y="18.7"
            width="25.6"
            height="28.6"
            rx="1"
            stroke={trim.metalHighlight}
            strokeWidth="0.8"
            opacity="0.8"
          />
        </g>
      )}

      {/* Soft Medallion Backlight Glow (Epic+) */}
      {rank >= 2 && <circle cx="30" cy="33" r={rank >= 3 ? 15 : 13} fill={`url(#${medGlowId})`} />}

      {/* LAYER 5: Corner Brackets & Gems scaled by Rarity */}
      {rank === 0 && (
        /* Common: simple rustic iron/slate corners */
        <g fill={trim.metalPrimary} opacity="0.75">
          <path d="M12 14 H18 V17 H15 V20 H12 Z" />
          <path d="M12 52 H18 V49 H15 V46 H12 Z" />
          <path d="M47 14 H41 V17 H44 V20 H47 Z" />
          <path d="M47 52 H41 V49 H44 V46 H47 Z" />
        </g>
      )}
      {rank === 1 && (
        /* Rare: crisp polished metallic brackets with tiny corner studs */
        <g>
          <path d="M11.5 13.5 H20 V17 H15 V22 H11.5 Z" fill={trim.metalPrimary} />
          <path d="M11.5 52.5 H20 V49 H15 V44 H11.5 Z" fill={trim.metalPrimary} />
          <path d="M47.5 13.5 H39 V17 H44 V22 H47.5 Z" fill={trim.metalPrimary} />
          <path d="M47.5 52.5 H39 V49 H44 V44 H47.5 Z" fill={trim.metalPrimary} />
          <circle cx="14" cy="16" r="1" fill={trim.metalHighlight} />
          <circle cx="14" cy="50" r="1" fill={trim.metalHighlight} />
          <circle cx="45" cy="16" r="1" fill={trim.metalHighlight} />
          <circle cx="45" cy="50" r="1" fill={trim.metalHighlight} />
        </g>
      )}
      {rank === 2 && (
        /* Epic: ornate filigree brackets + 4 riveted sapphire gems */
        <g>
          <path d="M11 13 H22 V16.5 H16.5 L14.5 18.5 V24 H11 Z" fill={trim.metalPrimary} stroke={trim.metalDark} strokeWidth="0.6" />
          <path d="M11 53 H22 V49.5 H16.5 L14.5 47.5 V42 H11 Z" fill={trim.metalPrimary} stroke={trim.metalDark} strokeWidth="0.6" />
          <path d="M48 13 H37 V16.5 H42.5 L44.5 18.5 V24 H48 Z" fill={trim.metalPrimary} stroke={trim.metalDark} strokeWidth="0.6" />
          <path d="M48 53 H37 V49.5 H42.5 L44.5 47.5 V42 H48 Z" fill={trim.metalPrimary} stroke={trim.metalDark} strokeWidth="0.6" />
          <circle cx="14.2" cy="16.2" r="1.5" fill={trim.gemColor} stroke={trim.gemShine} strokeWidth="0.5" />
          <circle cx="14.2" cy="49.8" r="1.5" fill={trim.gemColor} stroke={trim.gemShine} strokeWidth="0.5" />
          <circle cx="44.8" cy="16.2" r="1.5" fill={trim.gemColor} stroke={trim.gemShine} strokeWidth="0.5" />
          <circle cx="44.8" cy="49.8" r="1.5" fill={trim.gemColor} stroke={trim.gemShine} strokeWidth="0.5" />
        </g>
      )}
      {rank >= 3 && (
        /* Legendary & Unique: heavy royal gold corner armor with inlaid faceted gems */
        <g>
          <path d="M10.5 12.5 H23.5 L21.5 16.5 H16.5 V21.5 L12.5 23.5 H10.5 Z" fill={trim.metalPrimary} stroke={trim.metalDark} strokeWidth="0.8" />
          <path d="M10.5 53.5 H23.5 L21.5 49.5 H16.5 V44.5 L12.5 42.5 H10.5 Z" fill={trim.metalPrimary} stroke={trim.metalDark} strokeWidth="0.8" />
          <path d="M48.5 12.5 H35.5 L37.5 16.5 H42.5 V21.5 L46.5 23.5 H48.5 Z" fill={trim.metalPrimary} stroke={trim.metalDark} strokeWidth="0.8" />
          <path d="M48.5 53.5 H35.5 L37.5 49.5 H42.5 V44.5 L46.5 42.5 H48.5 Z" fill={trim.metalPrimary} stroke={trim.metalDark} strokeWidth="0.8" />
          {/* Inlaid Corner Gems */}
          <polygon points="14.5,14.2 16.5,16.2 14.5,18.2 12.5,16.2" fill={cornerGems[0]} stroke={trim.gemShine} strokeWidth="0.5" />
          <polygon points="44.5,14.2 46.5,16.2 44.5,18.2 42.5,16.2" fill={cornerGems[1]} stroke={trim.gemShine} strokeWidth="0.5" />
          <polygon points="14.5,47.8 16.5,49.8 14.5,51.8 12.5,49.8" fill={cornerGems[2]} stroke={trim.gemShine} strokeWidth="0.5" />
          <polygon points="44.5,47.8 46.5,49.8 44.5,51.8 42.5,49.8" fill={cornerGems[3]} stroke={trim.gemShine} strokeWidth="0.5" />
        </g>
      )}

      {/* LAYER 6: Spine Ribs / Metallic Spine Bands */}
      {rank === 0 ? (
        <g fill={palette.shadow} opacity="0.85">
          <rect x="10" y="21" width="4" height="2.5" />
          <rect x="10" y="31.5" width="4" height="2.5" />
          <rect x="10" y="42" width="4" height="2.5" />
        </g>
      ) : (
        <g>
          {[21, 31.5, 42].map((yPos) => (
            <g key={yPos}>
              <rect
                x="9.5"
                y={yPos}
                width={rank >= 3 ? 5.2 : 4.5}
                height={rank >= 3 ? 3.2 : 2.8}
                rx="0.8"
                fill={trim.metalPrimary}
                stroke={trim.metalDark}
                strokeWidth="0.5"
              />
              {rank >= 2 && <circle cx="12" cy={yPos + 1.5} r="0.8" fill={trim.gemShine} />}
            </g>
          ))}
        </g>
      )}

      {/* Right-Edge Clasp / Lock Buckle (Rare+: small gem clasp; Legendary+: ornate lock buckle) */}
      {rank === 1 && (
        <g>
          <rect x="49" y="30" width="5.5" height="6" rx="1.5" fill={trim.metalPrimary} stroke={trim.metalDark} strokeWidth="0.6" />
          <circle cx="51.8" cy="33" r="1.4" fill={trim.gemShine} />
        </g>
      )}
      {rank === 2 && (
        <g>
          <path d="M47 29 H54.5 C55.5 29 56 30 56 33 C56 36 55.5 37 54.5 37 H47 Z" fill={trim.metalPrimary} stroke={trim.metalDark} strokeWidth="0.7" />
          <polygon points="51.5,30.8 53.5,33 51.5,35.2 49.5,33" fill={trim.gemColor} stroke={trim.gemShine} strokeWidth="0.5" />
        </g>
      )}
      {rank >= 3 && (
        <g>
          <path
            d="M46.5 28 H55 C56.5 28 57.5 30 57.5 33 C57.5 36 56.5 38 55 38 H46.5 Z"
            fill={trim.metalPrimary}
            stroke={trim.metalDark}
            strokeWidth="0.9"
          />
          <polygon
            points="52,29.8 55,33 52,36.2 49,33"
            fill={trim.gemColor}
            stroke={trim.gemShine}
            strokeWidth="0.7"
          />
          <circle cx="52" cy="33" r="0.9" fill="#ffffff" />
        </g>
      )}

      {/* LAYER 7: Top Relic Crown / Finial (Unique only) */}
      {renderUniqueCrown()}

      {/* LAYER 8: Central Lineage Emblem */}
      {renderLineageEmblem()}

      {/* LAYER 9: Outer Floating Sparkle Stars (Legendary & Unique) */}
      {rank === 3 && (
        <g>
          {renderFourPointStar(7, 10, 3.4, trim.sparkleColor, 0.95)}
          {renderFourPointStar(56.5, 11, 2.8, '#ffffff', 0.9)}
          {renderFourPointStar(57.5, 52, 3.1, trim.sparkleColor, 0.85)}
        </g>
      )}
      {rank === 4 && (
        <g>
          {renderFourPointStar(6.5, 10, 4.2, trim.sparkleColor, 1)}
          {renderFourPointStar(57, 10, 3.8, '#ffffff', 0.98)}
          {renderFourPointStar(58, 52, 3.6, trim.sparkleColor, 0.95)}
          {renderFourPointStar(6, 51, 3.0, '#e879f9', 0.92)}
          <circle cx="14" cy="6.5" r="1.1" fill="#ffffff" opacity="0.85" />
          <circle cx="49" cy="6.5" r="1.1" fill="#fef08a" opacity="0.85" />
        </g>
      )}
    </svg>
  );
};
