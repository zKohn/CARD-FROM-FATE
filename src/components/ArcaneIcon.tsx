import React from 'react';

export type ArcaneIconSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl';

interface ArcaneIconProps {
  id?: string;
  type?: 'grimoire' | 'relic' | 'fairy' | 'contract' | 'element' | 'rank';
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
          <svg viewBox="0 0 64 64" className={`${sizeObj.classStr} ${className}`} fill="none">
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

      // 2. Tomo dos Fundamentos de Pedra (Terra E - Basalto, runas tectônicas)
      case 'gr-com-pedra':
        return (
          <svg viewBox="0 0 64 64" className={`${sizeObj.classStr} ${className}`} fill="none">
            {/* Stone Book Base */}
            <rect x="8" y="14" width="48" height="42" rx="2" fill="#1c1917" />
            <rect x="10" y="12" width="44" height="42" rx="2" fill="#292524" />
            <rect x="14" y="16" width="38" height="34" fill="#44403c" />
            {/* Granite Pages Edge */}
            <rect x="46" y="16" width="5" height="34" fill="#a8a29e" opacity="0.9" />
            {/* Rough Stone Fissures */}
            <path d="M18 20 L24 28 L20 38 L25 46" stroke="#1c1917" strokeWidth="1.5" strokeLinecap="round" />
            <path d="M38 18 L34 26 L40 34" stroke="#1c1917" strokeWidth="1.5" strokeLinecap="round" />
            {/* Moss Accents */}
            <rect x="14" y="44" width="6" height="4" fill="#15803d" />
            <rect x="36" y="18" width="5" height="3" fill="#15803d" />
            {/* Center Rune: Tectonic Emerald Gem */}
            <polygon points="30,22 40,33 30,44 20,33" fill="#0f172a" stroke="#78716c" strokeWidth="2" />
            <polygon points="30,25 37,33 30,41 23,33" fill="#059669" />
            <polygon points="30,28 34,33 30,38 26,33" fill="#34d399" />
            <circle cx="28" cy="31" r="1.5" fill="#ffffff" />
          </svg>
        );

      // 3. Grimório do Fogo Crescente (Fogo F - Couro carmesim e magma)
      case 'gr-rar-chamas':
        return (
          <svg viewBox="0 0 64 64" className={`${sizeObj.classStr} ${className}`} fill="none">
            <rect x="8" y="14" width="48" height="42" rx="3" fill="#450a0a" />
            <rect x="10" y="12" width="44" height="42" rx="3" fill="#7f1d1d" />
            <rect x="14" y="16" width="38" height="34" fill="#991b1b" />
            {/* Charred Gold Edges */}
            <rect x="46" y="16" width="5" height="34" fill="#fed7aa" opacity="0.85" />
            {/* Molten Corner Mounts */}
            <path d="M12 14 H20 V18 H16 V22 H12 Z" fill="#f97316" />
            <path d="M12 52 H20 V48 H16 V44 H12 Z" fill="#f97316" />
            <path d="M48 14 H40 V18 H44 V22 H48 Z" fill="#f97316" />
            <path d="M48 52 H40 V48 H44 V44 H48 Z" fill="#f97316" />
            {/* Central Flame Sigil */}
            <circle cx="30" cy="33" r="12" fill="#450a0a" stroke="#ea580c" strokeWidth="1.5" />
            {/* Flame Silhouette */}
            <path d="M30 22 C32 26 36 29 36 34 C36 37.5 33.3 40 30 40 C26.7 40 24 37.5 24 34 C24 30 27 28 28 26 C28.5 28 29.5 29 31 29 C29.5 26 29.5 24 30 22 Z" fill="#ef4444" />
            <path d="M30 27 C31.5 29 33 31 33 34 C33 36 31.7 38 30 38 C28.3 38 27 36 27 34 C27 32 29 30 30 27 Z" fill="#facc15" />
            <circle cx="30" cy="35" r="2" fill="#ffffff" />
          </svg>
        );

      // 4. Tomo das Correntes Aéreas (Ar A - Seda celestial ciano e penas)
      case 'gr-rar-vento':
        return (
          <svg viewBox="0 0 64 64" className={`${sizeObj.classStr} ${className}`} fill="none">
            <rect x="8" y="14" width="48" height="42" rx="3" fill="#082f49" />
            <rect x="10" y="12" width="44" height="42" rx="3" fill="#0369a1" />
            <rect x="14" y="16" width="38" height="34" fill="#0ea5e9" />
            <rect x="46" y="16" width="5" height="34" fill="#f0f9ff" opacity="0.9" />
            {/* Silver Feather Corners */}
            <path d="M12 14 C16 16 18 19 18 24 H12 Z" fill="#e0f2fe" />
            <path d="M48 14 C44 16 42 19 42 24 H48 Z" fill="#e0f2fe" />
            {/* Spiral Zephyr Vortex */}
            <circle cx="30" cy="33" r="12" fill="#082f49" stroke="#bae6fd" strokeWidth="1.5" />
            <path d="M24 33 A6 6 0 1 1 33 36 A3 3 0 1 1 31 32" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" fill="none" />
            <path d="M22 28 Q27 24 32 26" stroke="#38bdf8" strokeWidth="1.5" strokeLinecap="round" fill="none" />
            <path d="M28 40 Q33 42 38 38" stroke="#38bdf8" strokeWidth="1.5" strokeLinecap="round" fill="none" />
          </svg>
        );

      // 5. Tema Sombrio (Sombras S - Éter abissal e olho espectral)
      case 'gr-com-sombrio':
      case 'gr-rar-sombrio':
      case 'gr-epi-sombrio':
      case 'gr-leg-sombrio':
      case 'gr-uni-sombrio':
        return (
          <svg viewBox="0 0 64 64" className={`${sizeObj.classStr} ${className}`} fill="none">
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
      case 'gr-com-iluminado':
      case 'gr-rar-iluminado':
      case 'gr-epi-aurora':
      case 'gr-leg-iluminado':
      case 'gr-uni-iluminado':
        return (
          <svg viewBox="0 0 64 64" className={`${sizeObj.classStr} ${className}`} fill="none">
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
      case 'gr-com-vazio':
      case 'gr-rar-vazio':
      case 'gr-epi-vazio':
      case 'gr-leg-vazio':
        return (
          <svg viewBox="0 0 64 64" className={`${sizeObj.classStr} ${className}`} fill="none">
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

      // 8. Tema Caótico (Caos C - Dados corrompidos e cartas)
      case 'gr-com-caotico':
      case 'gr-rar-caotico':
      case 'gr-epi-caotico':
      case 'gr-leg-caos':
        return (
          <svg viewBox="0 0 64 64" className={`${sizeObj.classStr} ${className}`} fill="none">
            <rect x="8" y="14" width="48" height="42" rx="3" fill="#2d0612" />
            <rect x="10" y="12" width="44" height="42" rx="3" fill="#4c0519" />
            <rect x="14" y="16" width="38" height="34" fill="#881337" />
            <rect x="46" y="16" width="5" height="34" fill="#fecdd3" opacity="0.8" />
            {/* Spiked Bone Corners */}
            <polygon points="12,14 20,14 12,22" fill="#fb7185" />
            <polygon points="48,14 40,14 48,22" fill="#fb7185" />
            <polygon points="12,52 20,52 12,44" fill="#fb7185" />
            <polygon points="48,52 40,52 48,44" fill="#fb7185" />
            {/* Center Corrupted Joker Jester Emblem */}
            <circle cx="30" cy="33" r="12" fill="#1c050c" stroke="#f43f5e" strokeWidth="2" />
            {/* Joker Hat Silhouette */}
            <path d="M20 37 Q25 24 30 29 Q35 24 40 37 Q30 38 20 37 Z" fill="#e11d48" />
            <circle cx="21" cy="26" r="2" fill="#fbbf24" />
            <circle cx="39" cy="26" r="2" fill="#fbbf24" />
            <circle cx="30" cy="28" r="2" fill="#ffffff" />
            {/* Flaming Dice Icon */}
            <rect x="26" y="32" width="8" height="8" rx="1.5" fill="#f43f5e" stroke="#ffe4e6" strokeWidth="1" />
            <circle cx="30" cy="36" r="1.2" fill="#ffffff" />
          </svg>
        );

      // 9. Os Segredos Proibidos de Kohn (Único - Caveira ancestral e ouro abissal)
      case 'gr-uni-kohn':
        return (
          <svg viewBox="0 0 64 64" className={`${sizeObj.classStr} ${className}`} fill="none">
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

      // 10. Compêndio Atômico de Quartz (Único - Cristal geométrico prismático)
      case 'gr-uni-quartz':
        return (
          <svg viewBox="0 0 64 64" className={`${sizeObj.classStr} ${className}`} fill="none">
            <rect x="8" y="14" width="48" height="42" rx="3" fill="#082f49" />
            <rect x="10" y="12" width="44" height="42" rx="3" fill="#0c4a6e" />
            <rect x="14" y="16" width="38" height="34" fill="#0284c7" />
            <rect x="46" y="16" width="5" height="34" fill="#e0f2fe" opacity="0.9" />
            {/* Crystalline Facets */}
            <polygon points="30,19 41,27 38,41 22,41 19,27" fill="#0f172a" stroke="#38bdf8" strokeWidth="2" />
            {/* Quartz Shards */}
            <polygon points="30,21 39,28 30,36" fill="#38bdf8" opacity="0.9" />
            <polygon points="30,21 21,28 30,36" fill="#7dd3fc" opacity="0.7" />
            <polygon points="21,28 24,39 30,36" fill="#0284c7" opacity="0.8" />
            <polygon points="39,28 36,39 30,36" fill="#bae6fd" opacity="0.9" />
            <circle cx="30" cy="30" r="2" fill="#ffffff" />
          </svg>
        );

      // Default Fallback Grimoire Tome
      default:
        return (
          <svg viewBox="0 0 64 64" className={`${sizeObj.classStr} ${className}`} fill="none">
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

  // Render bespoke Pixel Art SVG for each Relic
  const renderRelicSVG = () => {
    switch (id) {
      // 1. Anel do Vazio
      case 'relic-void-ring':
        return (
          <svg viewBox="0 0 64 64" className={`${sizeObj.classStr} ${className}`} fill="none">
            {/* Outer Platinum Band */}
            <circle cx="32" cy="34" r="18" stroke="#cbd5e1" strokeWidth="4.5" fill="none" />
            <circle cx="32" cy="34" r="18" stroke="#f8fafc" strokeWidth="1.5" strokeDasharray="3 4" fill="none" />
            {/* Void Gem Claws */}
            <polygon points="32,14 39,22 25,22" fill="#64748b" />
            {/* Abyssal Black Gem */}
            <polygon points="32,16 41,24 32,32 23,24" fill="#090514" stroke="#a855f7" strokeWidth="1.5" />
            <circle cx="32" cy="24" r="3" fill="#c084fc" />
            <circle cx="31" cy="23" r="1" fill="#ffffff" />
          </svg>
        );

      // 2. Manto das Sombras
      case 'relic-shadow-cloak':
        return (
          <svg viewBox="0 0 64 64" className={`${sizeObj.classStr} ${className}`} fill="none">
            {/* Spectral Cloak Silhouette */}
            <path d="M32 14 C22 14 16 26 16 48 C20 44 26 46 32 42 C38 46 44 44 48 48 C48 26 42 14 32 14 Z" fill="#3b0764" stroke="#c084fc" strokeWidth="2" />
            <path d="M32 18 C26 18 22 26 22 40 C27 38 32 36 32 36 C32 36 37 38 42 40 C42 26 38 18 32 18 Z" fill="#1e1b4b" />
            {/* Brooch */}
            <circle cx="32" cy="22" r="3" fill="#a855f7" stroke="#ffffff" strokeWidth="1" />
          </svg>
        );

      // 3. Botas do Vento Élfico
      case 'relic-wind-boots':
        return (
          <svg viewBox="0 0 64 64" className={`${sizeObj.classStr} ${className}`} fill="none">
            {/* Winged Boot */}
            <path d="M20 18 H32 V36 L46 42 V48 H20 Z" fill="#0284c7" stroke="#bae6fd" strokeWidth="2" />
            <path d="M22 20 H30 V34 L42 40 V44 H22 Z" fill="#38bdf8" />
            {/* Wing Feathers */}
            <path d="M14 22 C18 22 24 20 28 14 C24 18 18 18 14 22 Z" fill="#ffffff" stroke="#bae6fd" strokeWidth="1.5" />
            <path d="M10 28 C16 28 22 24 26 18 C20 22 14 24 10 28 Z" fill="#ffffff" stroke="#bae6fd" strokeWidth="1.5" />
          </svg>
        );

      // 4. Amuleto Solar de Vlad
      case 'relic-solar-amulet':
        return (
          <svg viewBox="0 0 64 64" className={`${sizeObj.classStr} ${className}`} fill="none">
            {/* Golden Chain */}
            <path d="M18 12 Q32 24 46 12" stroke="#facc15" strokeWidth="2.5" strokeDasharray="3 2" fill="none" />
            {/* Sunburst Medallion */}
            <circle cx="32" cy="36" r="16" fill="#713f12" stroke="#facc15" strokeWidth="2" />
            {/* Sun Rays */}
            <line x1="32" y1="17" x2="32" y2="21" stroke="#fde047" strokeWidth="2" />
            <line x1="32" y1="51" x2="32" y2="55" stroke="#fde047" strokeWidth="2" />
            <line x1="13" y1="36" x2="17" y2="36" stroke="#fde047" strokeWidth="2" />
            <line x1="47" y1="36" x2="51" y2="36" stroke="#fde047" strokeWidth="2" />
            {/* Amber Gem Core */}
            <circle cx="32" cy="36" r="8" fill="#f59e0b" stroke="#ffffff" strokeWidth="1" />
            <circle cx="30" cy="34" r="2" fill="#ffffff" />
          </svg>
        );

      // 5. Cálice de Sangue Antigo
      case 'relic-vlad-chalice':
        return (
          <svg viewBox="0 0 64 64" className={`${sizeObj.classStr} ${className}`} fill="none">
            {/* Gothic Goblet */}
            <path d="M20 18 H44 V28 C44 36 36 40 34 40 V48 H40 V52 H24 V48 H30 V40 C28 40 20 36 20 28 Z" fill="#1e293b" stroke="#dc2626" strokeWidth="2" />
            {/* Crimson Liquid */}
            <path d="M22 20 H42 V26 C42 33 35 36 32 36 C29 36 22 33 22 26 Z" fill="#991b1b" />
            <path d="M24 22 H40 V24 C40 29 34 32 32 32 C30 32 24 29 24 24 Z" fill="#ef4444" />
            <circle cx="32" cy="27" r="1.5" fill="#fecaca" />
          </svg>
        );

      // 6. Dados Viciados da Sorte
      case 'relic-loaded-dice':
        return (
          <svg viewBox="0 0 64 64" className={`${sizeObj.classStr} ${className}`} fill="none">
            {/* Isometric Dice 1 */}
            <polygon points="26,16 38,22 26,28 14,22" fill="#f8fafc" stroke="#334155" strokeWidth="1.5" />
            <polygon points="14,22 26,28 26,42 14,36" fill="#cbd5e1" stroke="#334155" strokeWidth="1.5" />
            <polygon points="26,28 38,22 38,36 26,42" fill="#94a3b8" stroke="#334155" strokeWidth="1.5" />
            {/* Glowing Pips */}
            <circle cx="26" cy="22" r="1.8" fill="#ef4444" />
            <circle cx="20" cy="32" r="1.5" fill="#1e293b" />
            <circle cx="20" cy="37" r="1.5" fill="#1e293b" />
            <circle cx="32" cy="29" r="1.5" fill="#1e293b" />
            <circle cx="32" cy="35" r="1.5" fill="#1e293b" />
            {/* Dice 2 in background */}
            <polygon points="44,28 54,33 44,38 34,33" fill="#fbbf24" stroke="#78350f" strokeWidth="1" />
            <polygon points="34,33 44,38 44,48 34,43" fill="#d97706" stroke="#78350f" strokeWidth="1" />
            <polygon points="44,38 54,33 54,43 44,48" fill="#b45309" stroke="#78350f" strokeWidth="1" />
          </svg>
        );

      // 7. Sino das Fadas Espirituais
      case 'relic-fairy-bell':
        return (
          <svg viewBox="0 0 64 64" className={`${sizeObj.classStr} ${className}`} fill="none">
            {/* Crystal Bell */}
            <path d="M32 14 C24 14 22 24 20 36 C18 42 16 46 14 48 H50 C48 46 46 42 44 36 C42 24 40 14 32 14 Z" fill="#047857" stroke="#6ee7b7" strokeWidth="2" />
            <path d="M32 18 C26 18 25 26 23 36 C22 40 20 44 18 45 H46 C44 44 42 40 41 36 C39 26 38 18 32 18 Z" fill="#10b981" />
            {/* Clapper */}
            <circle cx="32" cy="51" r="3.5" fill="#fbbf24" stroke="#b45309" strokeWidth="1" />
            {/* Sparkles */}
            <circle cx="22" cy="28" r="1.5" fill="#ffffff" />
            <circle cx="42" cy="30" r="1.5" fill="#ffffff" />
          </svg>
        );

      // Fallback Relic Ring/Amulet
      default:
        return (
          <svg viewBox="0 0 64 64" className={`${sizeObj.classStr} ${className}`} fill="none">
            <circle cx="32" cy="32" r="16" fill="#1e1b4b" stroke="#fbbf24" strokeWidth="3" />
            <circle cx="32" cy="32" r="8" fill="#fbbf24" />
            <circle cx="30" cy="30" r="2" fill="#ffffff" />
          </svg>
        );
    }
  };

  // Render bespoke Pixel Art SVG for Fairies (Jokers)
  const renderFairySVG = () => {
    return (
      <svg viewBox="0 0 64 64" className={`${sizeObj.classStr} ${className}`} fill="none">
        {/* Glow Aura */}
        <circle cx="32" cy="32" r="18" fill="#fef08a" opacity="0.25" />
        {/* Fairy Wings (Left & Right) */}
        <path d="M32 30 C20 16 10 22 14 34 C16 40 26 36 32 34 Z" fill="#38bdf8" opacity="0.8" stroke="#bae6fd" strokeWidth="1" />
        <path d="M32 30 C44 16 54 22 50 34 C48 40 38 36 32 34 Z" fill="#38bdf8" opacity="0.8" stroke="#bae6fd" strokeWidth="1" />
        <path d="M32 34 C22 36 16 44 22 48 C26 50 30 42 32 36 Z" fill="#818cf8" opacity="0.75" />
        <path d="M32 34 C42 36 48 44 42 48 C38 50 34 42 32 36 Z" fill="#818cf8" opacity="0.75" />
        {/* Fairy Body & Head */}
        <ellipse cx="32" cy="36" rx="3.5" ry="7" fill="#ffffff" />
        <circle cx="32" cy="27" r="4.5" fill="#fef08a" stroke="#f59e0b" strokeWidth="1" />
        {/* Halo / Crown */}
        <ellipse cx="32" cy="21" rx="5" ry="1.5" stroke="#facc15" strokeWidth="1.5" fill="none" />
        {/* Wand / Star Sparks */}
        <line x1="32" y1="34" x2="42" y2="28" stroke="#facc15" strokeWidth="1.5" />
        <circle cx="43" cy="27" r="2.5" fill="#ffffff" />
      </svg>
    );
  };

  // Render bespoke Pixel Art SVG for Contracts (Scrolls)
  const renderContractSVG = () => {
    return (
      <svg viewBox="0 0 64 64" className={`${sizeObj.classStr} ${className}`} fill="none">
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

  if (type === 'relic') {
    return renderRelicSVG();
  }
  if (type === 'fairy') {
    return renderFairySVG();
  }
  if (type === 'contract') {
    return renderContractSVG();
  }

  return renderGrimoireSVG();
};
