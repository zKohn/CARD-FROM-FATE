import React from 'react';
import { FairyPortrait } from './FairyPortrait';

export type ArcaneIconSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl';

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

export const ArcaneIcon: React.FC<ArcaneIconProps> = ({
  id = '',
  type = 'grimoire',
  rarity = 'common',
  elementSuit,
  size = 'md',
  className = ''
}) => {
  const sizeObj = SIZE_MAP[size] || SIZE_MAP.md;
  const iconLabel =
    type === 'contract'
      ? `Ícone do contrato ${id || 'arcano'}`
      : `Ícone do grimório ${id || 'arcano'}`;

  // Render bespoke Pixel Art SVG for each Grimoire
  const renderGrimoireSVG = () => {
    switch (id) {
      // 1. Tema Élfico (Natureza / Água W - Verde com orbe de gota)
      case 'gr-com-elfico':
      case 'gr-rar-elfico':
      case 'gr-epi-elfico':
      case 'gr-leg-elfico':
      case 'gr-uni-elfico':
        return (
          <svg viewBox="0 0 64 64" role="img" aria-label={iconLabel} className={`${sizeObj.classStr} ${className}`} fill="none">
            {/* Book Base Shadow */}
            <rect x="8" y="14" width="48" height="42" rx="4" fill="#064e3b" />
            {/* Spine & Pages */}
            <rect x="10" y="12" width="44" height="42" rx="3" fill="#047857" />
            <rect x="14" y="16" width="38" height="34" fill="#10b981" />
            {/* Pages Edge Texture */}
            <rect x="46" y="16" width="5" height="34" fill="#fef3c7" opacity="0.85" />
            <line x1="48" y1="16" x2="48" y2="50" stroke="#d97706" strokeWidth="1" strokeDasharray="2 2" />
            {/* Corner Metal Brackets */}
            <path d="M12 14 H20 V18 H16 V22 H12 Z" fill="#fbbf24" />
            <path d="M12 52 H20 V48 H16 V44 H12 Z" fill="#fbbf24" />
            <path d="M48 14 H40 V18 H44 V22 H48 Z" fill="#fbbf24" />
            <path d="M48 52 H40 V48 H44 V44 H48 Z" fill="#fbbf24" />
            {/* Spine Ribs */}
            <rect x="10" y="20" width="4" height="3" fill="#064e3b" />
            <rect x="10" y="31" width="4" height="3" fill="#064e3b" />
            <rect x="10" y="42" width="4" height="3" fill="#064e3b" />
            {/* Center Talisman: Sapphire Water Leaf */}
            <circle cx="30" cy="33" r="11" fill="#065f46" stroke="#fbbf24" strokeWidth="1.5" />
            <circle cx="30" cy="33" r="8" fill="#0284c7" />
            {/* Droplet Highlight */}
            <path d="M30 27 C28 30 26 33 26 35 C26 37.5 27.8 39 30 39 C32.2 39 34 37.5 34 35 C34 33 32 30 30 27 Z" fill="#38bdf8" />
            <circle cx="28.5" cy="34" r="1.5" fill="#ffffff" />
            {/* Gold Rune Leaves */}
            <path d="M22 33 Q24 26 30 24 Q36 26 38 33" stroke="#fcd34d" strokeWidth="1.5" fill="none" />
          </svg>
        );

      case 'gr-rar-sombrio':
      case 'gr-epi-sombrio':
      case 'gr-leg-sombrio':
      case 'gr-uni-sombrio':
        return (
          <svg viewBox="0 0 64 64" role="img" aria-label={iconLabel} className={`${sizeObj.classStr} ${className}`} fill="none">
            <rect x="8" y="14" width="48" height="42" rx="3" fill="#2e1065" />
            <rect x="10" y="12" width="44" height="42" rx="3" fill="#3b0764" />
            <rect x="14" y="16" width="38" height="34" fill="#581c87" />
            {/* Dark Obsidian Pages */}
            <rect x="46" y="16" width="5" height="34" fill="#382bf0" opacity="0.4" />
            {/* Abyssal Horn Clasps */}
            <path d="M12 14 Q18 12 20 20 H12 Z" fill="#c084fc" />
            <path d="M12 52 Q18 54 20 46 H12 Z" fill="#c084fc" />
            <path d="M48 14 Q42 12 40 20 H48 Z" fill="#c084fc" />
            <path d="M48 52 Q42 54 40 46 H48 Z" fill="#c084fc" />
            {/* Central Spectral Eye */}
            <path d="M18 33 Q30 22 42 33 Q30 44 18 33 Z" fill="#1e1b4b" stroke="#a855f7" strokeWidth="2" />
            <circle cx="30" cy="33" r="5" fill="#c084fc" />
            {/* Slit Pupil */}
            <ellipse cx="30" cy="33" rx="1.5" ry="4.5" fill="#090514" />
            <circle cx="28.5" cy="31" r="1" fill="#ffffff" />
          </svg>
        );

      // 6. Tema Iluminado (Luz L - Ouro celestial e asas)
      case 'gr-rar-iluminado':
      case 'gr-epi-aurora':
      case 'gr-leg-iluminado':
      case 'gr-uni-iluminado':
        return (
          <svg viewBox="0 0 64 64" role="img" aria-label={iconLabel} className={`${sizeObj.classStr} ${className}`} fill="none">
            <rect x="8" y="14" width="48" height="42" rx="3" fill="#713f12" />
            <rect x="10" y="12" width="44" height="42" rx="3" fill="#854d0e" />
            <rect x="14" y="16" width="38" height="34" fill="#ca8a04" />
            <rect x="46" y="16" width="5" height="34" fill="#fef9c3" opacity="0.95" />
            {/* Radiant Cross Brackets */}
            <path d="M12 14 H22 V17 H15 V24 H12 Z" fill="#fef08a" />
            <path d="M48 14 H38 V17 H45 V24 H48 Z" fill="#fef08a" />
            {/* Golden Sun & Halo */}
            <circle cx="30" cy="33" r="13" fill="#422006" stroke="#fef08a" strokeWidth="2" />
            {/* Sunburst Rays */}
            <line x1="30" y1="18" x2="30" y2="22" stroke="#fde047" strokeWidth="2" />
            <line x1="30" y1="44" x2="30" y2="48" stroke="#fde047" strokeWidth="2" />
            <line x1="16" y1="33" x2="20" y2="33" stroke="#fde047" strokeWidth="2" />
            <line x1="40" y1="33" x2="44" y2="33" stroke="#fde047" strokeWidth="2" />
            {/* Inner Sacred Star */}
            <polygon points="30,25 32,31 38,33 32,35 30,41 28,35 22,33 28,31" fill="#ffffff" />
          </svg>
        );

      // 7. Tema Vazio (Vazio V - Buraco negro e estrelas)
      case 'gr-rar-vazio':
      case 'gr-epi-vazio':
      case 'gr-leg-vazio':
        return (
          <svg viewBox="0 0 64 64" role="img" aria-label={iconLabel} className={`${sizeObj.classStr} ${className}`} fill="none">
            <rect x="8" y="14" width="48" height="42" rx="3" fill="#090d16" />
            <rect x="10" y="12" width="44" height="42" rx="3" fill="#1e1b4b" />
            <rect x="14" y="16" width="38" height="34" fill="#312e81" />
            <rect x="46" y="16" width="5" height="34" fill="#818cf8" opacity="0.7" />
            {/* Cosmic Swirl */}
            <circle cx="30" cy="33" r="13" fill="#030712" stroke="#6366f1" strokeWidth="2" />
            <path d="M19 33 C21 24 37 22 39 30 C41 37 25 41 23 35 C22 31 32 28 34 32 C35 35 30 36 29 34" stroke="#a5b4fc" strokeWidth="1.5" fill="none" />
            {/* Singularity Core */}
            <circle cx="30" cy="33" r="3" fill="#ffffff" />
            {/* Distant Stars */}
            <circle cx="20" cy="22" r="1" fill="#e0e7ff" />
            <circle cx="41" cy="22" r="1" fill="#e0e7ff" />
            <circle cx="39" cy="44" r="1" fill="#e0e7ff" />
            <circle cx="19" cy="43" r="1" fill="#e0e7ff" />
          </svg>
        );

      // 9. Os Segredos Proibidos de Kohn (Único - Caveira ancestral e ouro abissal)
      case 'gr-uni-kohn':
        return (
          <svg viewBox="0 0 64 64" role="img" aria-label={iconLabel} className={`${sizeObj.classStr} ${className}`} fill="none">
            <rect x="8" y="14" width="48" height="42" rx="3" fill="#0f0728" />
            <rect x="10" y="12" width="44" height="42" rx="3" fill="#2e1065" />
            <rect x="14" y="16" width="38" height="34" fill="#4c1d95" />
            {/* Heavy Gold Clasps */}
            <rect x="46" y="16" width="6" height="34" fill="#fde047" />
            <rect x="12" y="14" width="10" height="10" fill="#f59e0b" />
            <rect x="38" y="14" width="10" height="10" fill="#f59e0b" />
            <rect x="12" y="42" width="10" height="10" fill="#f59e0b" />
            <rect x="38" y="42" width="10" height="10" fill="#f59e0b" />
            {/* Archmage Skull Crest */}
            <circle cx="30" cy="33" r="13" fill="#090514" stroke="#a855f7" strokeWidth="2" />
            {/* Pixel Skull */}
            <path d="M24 28 C24 23 36 23 36 28 C36 32 34 34 34 36 H26 C26 34 24 32 24 28 Z" fill="#e9d5ff" />
            <circle cx="27" cy="29" r="1.5" fill="#581c87" />
            <circle cx="33" cy="29" r="1.5" fill="#581c87" />
            <rect x="28" y="34" width="1" height="2" fill="#581c87" />
            <rect x="30" y="34" width="1" height="2" fill="#581c87" />
            <rect x="32" y="34" width="1" height="2" fill="#581c87" />
          </svg>
        );
      // Default Fallback Grimoire Tome
      default:
        return (
          <svg viewBox="0 0 64 64" role="img" aria-label={iconLabel} className={`${sizeObj.classStr} ${className}`} fill="none">
            <rect x="8" y="14" width="48" height="42" rx="3" fill="#1e1b4b" />
            <rect x="10" y="12" width="44" height="42" rx="3" fill="#312e81" />
            <rect x="14" y="16" width="38" height="34" fill="#4338ca" />
            <rect x="46" y="16" width="5" height="34" fill="#fef3c7" opacity="0.8" />
            <circle cx="30" cy="33" r="10" fill="#1e1b4b" stroke="#fbbf24" strokeWidth="1.5" />
            <polygon points="30,26 32,31 37,33 32,35 30,40 28,35 23,33 28,31" fill="#facc15" />
          </svg>
        );
    }
  };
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

  return renderGrimoireSVG();
};
