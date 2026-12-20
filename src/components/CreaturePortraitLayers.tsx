import React, { useId } from 'react';
import { AvatarConfig } from '../data/avatars';

// Utilitário de iluminação matemática para sombreamento cel-shading (compartilhado com PixelAvatar)
export function adjustColor(hex: string, percent: number): string {
  if (!hex || typeof hex !== 'string') return '#888888';
  let c = hex.replace('#', '');
  if (c.length === 3) {
    c = c
      .split('')
      .map((x) => x + x)
      .join('');
  }
  const num = parseInt(c, 16);
  if (isNaN(num)) return hex;
  let r = (num >> 16) + Math.round(255 * (percent / 100));
  let g = ((num >> 8) & 0x00ff) + Math.round(255 * (percent / 100));
  let b = (num & 0x0000ff) + Math.round(255 * (percent / 100));
  r = Math.min(255, Math.max(0, r));
  g = Math.min(255, Math.max(0, g));
  b = Math.min(255, Math.max(0, b));
  return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
}

interface CreaturePortraitLayersProps {
  cfg: AvatarConfig;
}

export const CreaturePortraitLayers: React.FC<CreaturePortraitLayersProps> = ({ cfg }) => {
  const reactId = useId();
  const uid = reactId.replace(/[^a-zA-Z0-9_-]/g, '');

  const form = cfg.creatureForm || 'humanoid';
  const variant = cfg.creatureVariant || '';
  const base = cfg.skinColor || '#64748b';
  const shadow = cfg.skinShadow || adjustColor(base, -26);
  const light = adjustColor(base, 24);
  const outline = adjustColor(shadow, -40);
  const eye = cfg.eyeColor || '#fde047';
  const trim = cfg.robeTrimColor || '#f59e0b';
  const robe = cfg.robeColor || '#1e293b';
  const robeShadow = adjustColor(robe, -28);
  const hair = cfg.hairColor || '#334155';
  const hairHi = cfg.hairHighlight || adjustColor(hair, 28);
  const acc = cfg.accessoryColor || trim;
  const isSpectral = variant === 'spectral';

  const bodyGradId = `${uid}-body`;
  const auraGradId = `${uid}-aura`;

  const renderDefs = () => (
    <defs>
      <linearGradient id={bodyGradId} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor={light} />
        <stop offset="55%" stopColor={base} />
        <stop offset="100%" stopColor={shadow} />
      </linearGradient>
      <radialGradient id={auraGradId} cx="50%" cy="46%" r="52%">
        <stop offset="0%" stopColor={trim} stopOpacity="0.65" />
        <stop offset="55%" stopColor={eye} stopOpacity="0.22" />
        <stop offset="100%" stopColor="#020617" stopOpacity="0" />
      </radialGradient>
    </defs>
  );

  switch (form) {
    /* 1. PLANTAS MÁGICAS (carnívora / flor espinhosa / treant ancestral) */
    case 'plant': {
      const isTreant = variant === 'ancient_treant';
      const isSnapper = variant === 'vine_snapper';
      if (isTreant) {
        return (
          <g id="creature-plant-treant">
            {renderDefs()}
            <circle cx="64" cy="60" r="56" fill={`url(#${auraGradId})`} />
            {/* Copa retorcida atrás */}
            <path d="M18,54 C12,24 38,8 64,14 C92,8 118,26 110,56 C100,44 82,42 64,46 C46,42 28,44 18,54 Z" fill="#14532d" stroke="#052e16" strokeWidth="2.4" />
            <path d="M26,40 C34,18 54,18 64,28 C76,16 98,20 102,42" fill="none" stroke="#4ade80" strokeWidth="2" opacity="0.6" />
            {/* Galhos-chifres */}
            <path d="M36,44 L16,18 L28,28 L24,12 M92,44 L112,18 L100,28 L104,12" stroke="#451a03" strokeWidth="5" strokeLinecap="round" fill="none" />
            {/* Tronco-rosto */}
            <path d="M32,124 L36,78 C32,52 44,34 64,34 C84,34 96,52 92,78 L96,124 Z" fill="#451a03" stroke="#1c0d04" strokeWidth="2.6" />
            <path d="M44,44 C48,68 44,96 42,120 M84,44 C80,68 84,96 86,120" stroke="#78350f" strokeWidth="2.2" fill="none" opacity="0.7" />
            {/* Olhos em âmbar/esporos brilhantes */}
            <path d="M42,64 L57,60 L54,73 L43,72 Z" fill={eye} stroke="#052e16" strokeWidth="1.4" />
            <path d="M86,64 L71,60 L74,73 L85,72 Z" fill={eye} stroke="#052e16" strokeWidth="1.4" />
            {/* Boca fenda com musgo */}
            <path d="M46,92 Q64,82 82,92 Q64,104 46,92 Z" fill="#052e16" stroke="#84cc16" strokeWidth="1.4" />
            {/* Espinhos nos ombros */}
            <polygon points="24,96 10,84 30,86" fill="#bef264" stroke="#14532d" strokeWidth="1.4" />
            <polygon points="104,96 118,84 98,86" fill="#bef264" stroke="#14532d" strokeWidth="1.4" />
          </g>
        );
      }
      return (
        <g id="creature-plant">
          {renderDefs()}
          <circle cx="64" cy="58" r="52" fill={`url(#${auraGradId})`} />
          {/* Vinhas sinuosas nos lados */}
          <path d="M36,124 Q14,96 22,68 Q28,50 16,34" fill="none" stroke="#15803d" strokeWidth="8" strokeLinecap="round" />
          <path d="M92,124 Q114,96 106,68 Q100,50 112,34" fill="none" stroke="#15803d" strokeWidth="8" strokeLinecap="round" />
          {/* Espinhos nas vinhas */}
          <polygon points="20,82 8,74 22,72" fill="#bef264" stroke="#14532d" strokeWidth="1.2" />
          <polygon points="108,82 120,74 106,72" fill="#bef264" stroke="#14532d" strokeWidth="1.2" />
          {/* Caule central */}
          <path d="M52,124 C50,104 54,88 52,74 L76,74 C74,88 78,104 76,124 Z" fill="#166534" stroke="#052e16" strokeWidth="2.4" />
          {/* Folhas base */}
          <path d="M54,104 C28,96 16,108 26,118 C38,118 50,114 54,104 Z" fill="#22c55e" stroke="#052e16" strokeWidth="2" />
          <path d="M74,104 C100,96 112,108 102,118 C90,118 78,114 74,104 Z" fill="#22c55e" stroke="#052e16" strokeWidth="2" />
          {isSnapper ? (
            <>
              {/* Pétalas/folhas externas */}
              <polygon points="64,10 46,32 82,32" fill="#15803d" stroke="#052e16" strokeWidth="2" />
              {/* Mandíbula carnívora aberta */}
              <path d="M26,48 C28,22 100,22 102,48 C98,84 78,86 64,86 C50,86 30,84 26,48 Z" fill={`url(#${bodyGradId})`} stroke="#052e16" strokeWidth="2.6" />
              <path d="M36,52 Q64,34 92,52 Q64,78 36,52 Z" fill="#4c0519" stroke="#9f1239" strokeWidth="2" />
              {/* Presas/dentes espinhosos */}
              <polygon points="40,48 45,58 50,45" fill="#fef9c3" />
              <polygon points="56,42 64,56 72,42" fill="#fef9c3" />
              <polygon points="78,45 83,58 88,48" fill="#fef9c3" />
              <polygon points="44,62 50,53 56,64" fill="#fde047" />
              <polygon points="72,64 78,53 84,62" fill="#fde047" />
            </>
          ) : (
            <>
              {/* Pétalas da flor venenosa */}
              <path d="M64,52 C42,16 64,6 64,6 C64,6 86,16 64,52 Z" fill="#be123c" stroke="#4c0519" strokeWidth="2.2" />
              <path d="M64,52 C20,24 18,52 18,52 C18,52 28,74 64,52 Z" fill="#e11d48" stroke="#4c0519" strokeWidth="2.2" />
              <path d="M64,52 C108,24 110,52 110,52 C110,52 100,74 64,52 Z" fill="#e11d48" stroke="#4c0519" strokeWidth="2.2" />
              <path d="M64,52 C26,76 38,94 38,94 C38,94 56,92 64,52 Z" fill="#9f1239" stroke="#4c0519" strokeWidth="2" />
              <path d="M64,52 C102,76 90,94 90,94 C90,94 72,92 64,52 Z" fill="#9f1239" stroke="#4c0519" strokeWidth="2" />
              {/* Núcleo de esporos + olhos predadores */}
              <circle cx="64" cy="52" r="20" fill="#14532d" stroke="#052e16" strokeWidth="2.4" />
              <path d="M48,50 L60,46 L58,56 L50,56 Z" fill={eye} />
              <path d="M80,50 L68,46 L70,56 L78,56 Z" fill={eye} />
              <circle cx="64" cy="62" r="3" fill="#bef264" />
            </>
          )}
        </g>
      );
    }

    /* 2. JAVALI SELVAGEM */
    case 'boar':
      return (
        <g id="creature-boar">
          {renderDefs()}
          <circle cx="64" cy="64" r="52" fill={`url(#${auraGradId})`} opacity="0.45" />
          {/* Crina dorsal eriçada */}
          <path d="M36,42 L44,16 L54,30 L64,12 L74,30 L84,16 L92,42 Z" fill={hair} stroke={outline} strokeWidth="2.2" strokeLinejoin="round" />
          {/* Orelhas peludas */}
          <polygon points="34,42 18,22 42,32" fill={shadow} stroke={outline} strokeWidth="2.4" />
          <polygon points="94,42 110,22 86,32" fill={shadow} stroke={outline} strokeWidth="2.4" />
          {/* Corpo/ombros largos */}
          <path d="M18,124 C16,86 26,64 64,62 C102,64 112,86 110,124 Z" fill={shadow} stroke={outline} strokeWidth="2.6" />
          {/* Cabeça robusta */}
          <path d="M28,54 C30,30 98,30 100,54 C104,78 90,98 64,98 C38,98 24,78 28,54 Z" fill={`url(#${bodyGradId})`} stroke={outline} strokeWidth="2.6" />
          {/* Olhos ferozes inclinados */}
          <path d="M38,54 L54,60 L50,68 L38,63 Z" fill={eye} stroke={outline} strokeWidth="1.4" />
          <path d="M90,54 L74,60 L78,68 L90,63 Z" fill={eye} stroke={outline} strokeWidth="1.4" />
          <circle cx="46" cy="61" r="2" fill="#090d16" />
          <circle cx="82" cy="61" r="2" fill="#090d16" />
          {/* Focinho largo */}
          <ellipse cx="64" cy="82" rx="18" ry="13" fill="#be123c" opacity="0.7" stroke={outline} strokeWidth="2.2" />
          <ellipse cx="57" cy="82" rx="3.4" ry="5" fill="#1c0d04" />
          <ellipse cx="71" cy="82" rx="3.4" ry="5" fill="#1c0d04" />
          {/* Grandes presas curvas de marfim */}
          <path d="M46,88 C28,88 18,70 22,56 C28,68 38,76 48,79 Z" fill="#fef3c7" stroke="#78350f" strokeWidth="2" />
          <path d="M82,88 C100,88 110,70 106,56 C100,68 90,76 80,79 Z" fill="#fef3c7" stroke="#78350f" strokeWidth="2" />
        </g>
      );

    /* 3. SERPENTE / NAJA AQUÁTICA */
    case 'serpent':
      return (
        <g id="creature-serpent">
          {renderDefs()}
          <circle cx="64" cy="62" r="54" fill={`url(#${auraGradId})`} opacity="0.45" />
          {/* Corpo sinuoso saindo da base */}
          <path d="M42,126 C26,102 36,86 50,78 L78,78 C92,86 102,102 86,126 Z" fill={shadow} stroke={outline} strokeWidth="2.4" />
          {/* Capelo de naja aberto com runas */}
          <path d="M64,20 C24,22 10,56 26,86 C38,94 50,94 64,90 C78,94 90,94 102,86 C118,56 104,22 64,20 Z" fill={`url(#${bodyGradId})`} stroke={outline} strokeWidth="2.6" />
          <ellipse cx="34" cy="58" rx="9" ry="16" fill="none" stroke={trim} strokeWidth="2.2" opacity="0.7" />
          <ellipse cx="94" cy="58" rx="9" ry="16" fill="none" stroke={trim} strokeWidth="2.2" opacity="0.7" />
          {/* Crânio triangular viperino */}
          <path d="M64,20 L86,44 L80,74 L64,84 L48,74 L42,44 Z" fill={light} stroke={outline} strokeWidth="2.6" />
          {/* Crista central */}
          <path d="M64,22 L70,42 L64,48 L58,42 Z" fill={trim} opacity="0.75" />
          {/* Olhos de réptil em fenda */}
          <ellipse cx="52" cy="48" rx="7" ry="4.5" fill={eye} stroke={outline} strokeWidth="1.5" transform="rotate(14 52 48)" />
          <ellipse cx="76" cy="48" rx="7" ry="4.5" fill={eye} stroke={outline} strokeWidth="1.5" transform="rotate(-14 76 48)" />
          <line x1="52" y1="44" x2="52" y2="52" stroke="#020617" strokeWidth="2" />
          <line x1="76" y1="44" x2="76" y2="52" stroke="#020617" strokeWidth="2" />
          {/* Língua bífida & presas */}
          <path d="M64,82 L64,104 M64,104 L57,114 M64,104 L71,114" fill="none" stroke="#f43f5e" strokeWidth="2.4" strokeLinecap="round" />
          <polygon points="54,75 56,88 60,77" fill="#f8fafc" />
          <polygon points="74,75 72,88 68,77" fill="#f8fafc" />
        </g>
      );

    /* 4. ENGUIA ELÉTRICA ABISSAL */
    case 'eel':
      return (
        <g id="creature-eel">
          {renderDefs()}
          <circle cx="64" cy="60" r="56" fill={`url(#${auraGradId})`} opacity="0.7" />
          {/* Arcos elétricos ao redor */}
          <polyline points="16,38 28,46 20,56 34,64" fill="none" stroke="#67e8f9" strokeWidth="2.2" />
          <polyline points="112,34 98,44 108,54 94,64" fill="none" stroke="#67e8f9" strokeWidth="2.2" />
          <polyline points="42,14 52,26 46,32" fill="none" stroke="#fde047" strokeWidth="1.8" />
          {/* Barbatana dorsal luminescente */}
          <path d="M64,12 C42,14 26,34 24,58 L42,56 C46,34 56,28 64,28 C72,28 82,34 86,56 L104,58 C102,34 86,14 64,12 Z" fill="#22d3ee" opacity="0.72" stroke="#083344" strokeWidth="2" />
          {/* Corpo serpentino */}
          <path d="M36,124 C22,94 34,66 42,46 C48,30 80,30 86,46 C94,66 106,94 92,124 Z" fill={`url(#${bodyGradId})`} stroke={outline} strokeWidth="2.6" />
          {/* Anéis elétricos no corpo */}
          <path d="M38,94 Q64,84 90,94 M36,108 Q64,98 92,108" fill="none" stroke="#67e8f9" strokeWidth="2.2" opacity="0.75" />
          {/* Olhos brilhantes */}
          <circle cx="50" cy="48" r="5" fill="#fef08a" stroke="#083344" strokeWidth="1.4" />
          <circle cx="78" cy="48" r="5" fill="#fef08a" stroke="#083344" strokeWidth="1.4" />
          {/* Mandíbula cheia de presas finas */}
          <ellipse cx="64" cy="70" rx="20" ry="12" fill="#082f49" stroke="#67e8f9" strokeWidth="1.6" />
          <path d="M47,65 L51,73 L55,64 L60,73 L64,63 L68,73 L73,64 L77,73 L81,65" fill="none" stroke="#f8fafc" strokeWidth="2" />
        </g>
      );

    /* 5. TUBARÃO PREDADOR */
    case 'shark':
      return (
        <g id="creature-shark">
          {renderDefs()}
          <circle cx="64" cy="60" r="54" fill={`url(#${auraGradId})`} opacity="0.45" />
          {/* Barbatana dorsal alta */}
          <path d="M56,36 C60,10 74,4 80,14 C74,24 74,34 78,42 Z" fill={shadow} stroke={outline} strokeWidth="2.4" />
          {/* Barbatanas peitorais laterais */}
          <path d="M34,88 L6,108 L26,118 L44,104 Z" fill={shadow} stroke={outline} strokeWidth="2.2" />
          <path d="M94,88 L122,108 L102,118 L84,104 Z" fill={shadow} stroke={outline} strokeWidth="2.2" />
          {/* Corpo maciço em silhueta frontal */}
          <path d="M30,124 C24,90 30,38 64,28 C98,38 104,90 98,124 Z" fill={`url(#${bodyGradId})`} stroke={outline} strokeWidth="2.6" />
          {/* Ventre claro */}
          <path d="M42,124 C42,96 48,80 64,78 C80,80 86,96 86,124 Z" fill="#e2e8f0" opacity="0.88" />
          {/* Guelras marcadas */}
          <g stroke={outline} strokeWidth="2" opacity="0.72">
            <line x1="34" y1="68" x2="36" y2="82" />
            <line x1="39" y1="68" x2="41" y2="82" />
            <line x1="94" y1="68" x2="92" y2="82" />
            <line x1="89" y1="68" x2="87" y2="82" />
          </g>
          {/* Olhos predadores frios */}
          <circle cx="44" cy="54" r="4.5" fill="#020617" stroke={eye} strokeWidth="1.5" />
          <circle cx="84" cy="54" r="4.5" fill="#020617" stroke={eye} strokeWidth="1.5" />
          {/* Mandíbula serrilhada aberta */}
          <path d="M40,78 Q64,62 88,78 Q64,104 40,78 Z" fill="#7f1d1d" stroke={outline} strokeWidth="2.2" />
          <path d="M44,76 L49,85 L54,73 L59,84 L64,72 L69,84 L74,73 L79,85 L84,76" fill="none" stroke="#ffffff" strokeWidth="2.4" />
        </g>
      );

    /* 6. QUELÔNIO DE SAFIRA */
    case 'turtle':
      return (
        <g id="creature-turtle">
          {renderDefs()}
          <circle cx="64" cy="60" r="56" fill={`url(#${auraGradId})`} opacity="0.65" />
          {/* Carapaça facetada de safira atrás */}
          <path d="M16,96 C14,42 36,18 64,18 C92,18 114,42 112,96 Z" fill="#0369a1" stroke="#082f49" strokeWidth="2.8" />
          <polygon points="64,24 88,42 80,68 48,68 40,42" fill="#38bdf8" stroke="#e0f2fe" strokeWidth="1.4" opacity="0.88" />
          <polygon points="64,24 40,42 22,58 34,30" fill="#0284c7" stroke="#7dd3fc" strokeWidth="1" />
          <polygon points="64,24 88,42 106,58 94,30" fill="#0284c7" stroke="#7dd3fc" strokeWidth="1" />
          {/* Cristais dorsais */}
          <polygon points="64,6 56,22 72,22" fill="#67e8f9" stroke="#0c4a6e" strokeWidth="1.6" />
          {/* Nadadeiras blindadas */}
          <path d="M22,94 L6,112 L24,122 L42,108 Z" fill="#075985" stroke="#082f49" strokeWidth="2.2" />
          <path d="M106,94 L122,112 L104,122 L86,108 Z" fill="#075985" stroke="#082f49" strokeWidth="2.2" />
          {/* Cabeça anciã reptiliana */}
          <path d="M40,84 C38,60 50,50 64,50 C78,50 90,60 88,84 C88,108 78,120 64,120 C50,120 40,108 40,84 Z" fill="#0d9488" stroke="#042f2e" strokeWidth="2.6" />
          {/* Runas aquáticas na testa */}
          <polygon points="64,56 70,64 64,72 58,64" fill="#67e8f9" opacity="0.8" />
          {/* Olhos sábios luminosos */}
          <path d="M46,74 L58,78 L54,84 L46,81 Z" fill="#fef08a" stroke="#042f2e" strokeWidth="1.2" />
          <path d="M82,74 L70,78 L74,84 L82,81 Z" fill="#fef08a" stroke="#042f2e" strokeWidth="1.2" />
          {/* Bico blindado */}
          <path d="M52,96 Q64,108 76,96 L64,114 Z" fill="#0f766e" stroke="#042f2e" strokeWidth="2" />
        </g>
      );

    /* 7. DRAGÃO CLÁSSICO */
    case 'dragon':
      return (
        <g id="creature-dragon">
          {renderDefs()}
          <circle cx="64" cy="58" r="56" fill={`url(#${auraGradId})`} opacity="0.7" />
          {/* Pontas de asas membranosas */}
          <path d="M36,78 L6,34 L20,76 L10,98 L38,98 Z" fill={shadow} stroke={outline} strokeWidth="2.2" />
          <path d="M92,78 L122,34 L108,76 L118,98 L90,98 Z" fill={shadow} stroke={outline} strokeWidth="2.2" />
          {/* Chifres dracônicos varridos para trás */}
          <path d="M48,34 L26,8 L42,26 L44,44 Z" fill={trim} stroke={outline} strokeWidth="2.2" />
          <path d="M80,34 L102,8 L86,26 L84,44 Z" fill={trim} stroke={outline} strokeWidth="2.2" />
          {/* Pescoço escamoso */}
          <path d="M38,124 C40,94 42,74 46,60 L82,60 C86,74 88,94 90,124 Z" fill={shadow} stroke={outline} strokeWidth="2.4" />
          <path d="M50,124 L54,76 L74,76 L78,124 Z" fill="#f59e0b" opacity="0.45" />
          {/* Crânio e focinho alongado */}
          <path d="M36,44 L50,24 L78,24 L92,44 L86,76 L64,96 L42,76 Z" fill={`url(#${bodyGradId})`} stroke={outline} strokeWidth="2.6" />
          {/* Crista frontal */}
          <polygon points="64,14 58,34 70,34" fill={trim} stroke={outline} strokeWidth="1.6" />
          {/* Olhos de fogo */}
          <polygon points="44,48 59,54 55,60 44,56" fill="#fde047" stroke={outline} strokeWidth="1.4" />
          <polygon points="84,48 69,54 73,60 84,56" fill="#fde047" stroke={outline} strokeWidth="1.4" />
          {/* Narinas soltando brasa e presas */}
          <circle cx="56" cy="76" r="2.6" fill="#fef08a" />
          <circle cx="72" cy="76" r="2.6" fill="#fef08a" />
          <path d="M48,80 L64,92 L80,80" fill="none" stroke="#f97316" strokeWidth="3" />
          <polygon points="52,82 56,92 60,84" fill="#fef9c3" />
          <polygon points="76,82 72,92 68,84" fill="#fef9c3" />
        </g>
      );

    /* 8. RASTEJANTE ABISSAL / TENTÁCULOS / DEVORADOR */
    case 'abyssal_tentacle':
      return (
        <g id="creature-abyssal">
          {renderDefs()}
          <circle cx="64" cy="60" r="56" fill={`url(#${auraGradId})`} opacity="0.82" />
          {/* Tentáculos sinuosos do Vazio */}
          <g fill="none" stroke={outline} strokeWidth="12" strokeLinecap="round">
            <path d="M44,82 Q12,68 18,32 Q20,18 32,12" />
            <path d="M84,82 Q116,68 110,32 Q108,18 96,12" />
            <path d="M40,96 Q14,104 12,122" />
            <path d="M88,96 Q114,104 116,122" />
          </g>
          <g fill="none" stroke="#7e22ce" strokeWidth="7" strokeLinecap="round">
            <path d="M44,82 Q12,68 18,32 Q20,18 32,12" />
            <path d="M84,82 Q116,68 110,32 Q108,18 96,12" />
            <path d="M40,96 Q14,104 12,122" />
            <path d="M88,96 Q114,104 116,122" />
          </g>
          {/* Massa central de matéria escura */}
          <path d="M32,68 C28,34 46,18 64,18 C82,18 100,34 96,68 C94,96 80,118 64,118 C48,118 34,96 32,68 Z" fill="#090414" stroke={trim} strokeWidth="2.4" />
          {/* Boca abissal circular dentada */}
          <ellipse cx="64" cy="84" rx="18" ry="14" fill="#4c0519" stroke={eye} strokeWidth="1.8" />
          <path d="M50,79 L56,88 L64,76 L72,88 L78,79" fill="none" stroke="#f8fafc" strokeWidth="2" />
          {/* Múltiplos olhos abissais */}
          <circle cx="50" cy="48" r="6" fill={eye} />
          <circle cx="78" cy="48" r="6" fill={eye} />
          <circle cx="64" cy="36" r="5" fill="#38bdf8" />
          <ellipse cx="50" cy="48" rx="1.5" ry="4.5" fill="#020617" />
          <ellipse cx="78" cy="48" rx="1.5" ry="4.5" fill="#020617" />
          <ellipse cx="64" cy="36" rx="1.3" ry="3.8" fill="#020617" />
        </g>
      );

    /* 9. QUIMERA TRIMORFA (Kairo Sensen Lab) */
    case 'chimera':
      return (
        <g id="creature-chimera">
          {renderDefs()}
          <circle cx="64" cy="60" r="56" fill={`url(#${auraGradId})`} opacity="0.65" />
          {/* Cabeça secundária serpentina à esquerda */}
          <path d="M38,94 Q14,74 18,46 L34,42 Q26,68 46,84 Z" fill="#0d9488" stroke="#042f2e" strokeWidth="2" />
          <circle cx="24" cy="46" r="3" fill="#fde047" />
          {/* Chifre dracônico assimétrico à direita */}
          <path d="M78,32 L106,12 L94,38 Z" fill="#ef4444" stroke="#450a0a" strokeWidth="2" />
          {/* Juba leonina flamejante */}
          <path d="M32,48 C22,22 50,14 64,18 C78,14 106,22 96,48 L104,78 L84,104 L44,104 L24,78 Z" fill="#4c1d95" stroke="#090414" strokeWidth="2.4" />
          {/* Face híbrida costurada */}
          <path d="M40,54 C40,34 88,34 88,54 C88,82 76,98 64,98 C52,98 40,82 40,54 Z" fill={`url(#${bodyGradId})`} stroke="#090414" strokeWidth="2.6" />
          {/* Cicatriz alquímica brilhante dividindo as formas */}
          <polyline points="64,34 61,52 67,70 63,94" fill="none" stroke="#22d3ee" strokeWidth="2.2" />
          {/* Olhos heterocromáticos */}
          <circle cx="52" cy="56" r="5.2" fill="#fde047" stroke="#090414" strokeWidth="1.5" />
          <circle cx="76" cy="56" r="5.2" fill="#f43f5e" stroke="#090414" strokeWidth="1.5" />
          <line x1="76" y1="51" x2="76" y2="61" stroke="#090414" strokeWidth="1.8" />
          {/* Mandíbula com presas */}
          <path d="M48,78 Q64,70 80,78 Q64,92 48,78 Z" fill="#090414" />
          <polygon points="52,77 56,86 60,77" fill="#f8fafc" />
          <polygon points="76,77 72,86 68,77" fill="#f8fafc" />
        </g>
      );

    /* 10. AUTÔMATO DE ÉTER (Kairo Sensen Lab) */
    case 'automaton':
      return (
        <g id="creature-automaton">
          {renderDefs()}
          <circle cx="64" cy="60" r="56" fill={`url(#${auraGradId})`} opacity="0.6" />
          {/* Engrenagens nos ombros */}
          <circle cx="24" cy="94" r="16" fill="#475569" stroke="#0f172a" strokeWidth="2.4" />
          <circle cx="24" cy="94" r="6" fill={trim} />
          <circle cx="104" cy="94" r="16" fill="#475569" stroke="#0f172a" strokeWidth="2.4" />
          <circle cx="104" cy="94" r="6" fill={trim} />
          {/* Peitoral metálico rebitado */}
          <polygon points="24,124 34,82 94,82 104,124" fill="#334155" stroke="#0f172a" strokeWidth="2.8" />
          <circle cx="64" cy="102" r="10" fill="#083344" stroke={trim} strokeWidth="2" />
          <circle cx="64" cy="102" r="5.5" fill={eye} />
          {/* Cabeça blindada */}
          <polygon points="44,24 84,24 94,44 88,80 40,80 34,44" fill={`url(#${bodyGradId})`} stroke="#0f172a" strokeWidth="2.8" />
          {/* Antena/duto superior */}
          <rect x="58" y="8" width="12" height="16" fill="#475569" stroke="#0f172a" strokeWidth="2" />
          <circle cx="64" cy="10" r="3.5" fill={eye} />
          {/* Visor óptico único */}
          <rect x="42" y="44" width="44" height="18" fill="#020617" stroke={trim} strokeWidth="2" />
          <circle cx="64" cy="53" r="6.5" fill={eye} />
          <circle cx="62" cy="51" r="2.2" fill="#ffffff" />
          {/* Grade vocal */}
          <g stroke="#0f172a" strokeWidth="2.2">
            <line x1="50" y1="68" x2="78" y2="68" />
            <line x1="54" y1="73" x2="74" y2="73" />
          </g>
        </g>
      );

    /* 11. BESTA GUARDIÃ CELESTIAL */
    case 'guardian_beast':
      return (
        <g id="creature-guardian-beast">
          {renderDefs()}
          <circle cx="64" cy="56" r="58" fill={`url(#${auraGradId})`} opacity="0.82" />
          {/* Auréola solar */}
          <ellipse cx="64" cy="14" rx="28" ry="6" fill="none" stroke="#fde047" strokeWidth="3.2" />
          {/* Juba radiante de luz dourada */}
          <path d="M64,16 L76,28 L96,24 L92,46 L112,56 L94,72 L98,94 L76,92 L64,112 L52,92 L30,94 L34,72 L16,56 L36,46 L32,24 L52,28 Z" fill="#f59e0b" stroke="#92400e" strokeWidth="2.2" />
          {/* Peitoral sagrado branco */}
          <path d="M36,124 L42,88 L86,88 L92,124 Z" fill="#f8fafc" stroke="#ca8a04" strokeWidth="2.4" />
          {/* Rosto leonino astral */}
          <path d="M44,44 C44,28 84,28 84,44 C88,68 78,86 64,88 C50,86 40,68 44,44 Z" fill="#fffbeb" stroke="#b45309" strokeWidth="2.2" />
          {/* Olhos celestes */}
          <path d="M48,54 L60,56 L56,62 L48,60 Z" fill="#38bdf8" />
          <path d="M80,54 L68,56 L72,62 L80,60 Z" fill="#38bdf8" />
          {/* Focinho nobre */}
          <polygon points="64,66 57,72 71,72" fill="#d97706" />
          <path d="M56,78 Q64,84 72,78" fill="none" stroke="#92400e" strokeWidth="2" />
        </g>
      );

    /* 12. ESPECTRO DA ALMA (shadow / blue_flame / drowned) */
    case 'wraith': {
      const isBlue = variant === 'blue_flame';
      const isDrowned = variant === 'drowned';
      const glowColor = isBlue ? '#38bdf8' : isDrowned ? '#2dd4bf' : '#c084fc';
      const cloakFill = isBlue ? '#0c4a6e' : isDrowned ? '#083344' : '#1e1b4b';
      return (
        <g id="creature-wraith">
          {renderDefs()}
          <circle cx="64" cy="58" r="54" fill={`url(#${auraGradId})`} opacity="0.72" />
          {/* Coroa de chamas espirituais */}
          <path d="M40,36 Q38,14 52,24 Q64,2 76,24 Q90,14 88,36 Z" fill={glowColor} opacity="0.78" />
          {/* Manto translúcido esfarrapado */}
          <path d="M26,124 C20,86 24,42 64,24 C104,42 108,86 102,124 L86,110 L74,124 L64,108 L54,124 L42,110 Z" fill={cloakFill} stroke={glowColor} strokeWidth="2" opacity="0.92" />
          {/* Rosto oco sombrio */}
          <ellipse cx="64" cy="58" rx="20" ry="24" fill="#020617" opacity="0.94" />
          {/* Cavidades oculares luminosas */}
          <ellipse cx="55" cy="54" rx="5.5" ry="7" fill={glowColor} />
          <ellipse cx="73" cy="54" rx="5.5" ry="7" fill={glowColor} />
          <circle cx="55" cy="54" r="2.2" fill="#ffffff" />
          <circle cx="73" cy="54" r="2.2" fill="#ffffff" />
          {/* Rasto de fumaça / chamas */}
          <path d="M52,74 Q64,84 76,74" fill="none" stroke={glowColor} strokeWidth="2" opacity="0.75" />
        </g>
      );
    }

    /* 13. OBSERVADOR (Entidade épica sem rosto do Vazio) */
    case 'observer': {
      const isRo = variant === 'apocalypse_ro';
      const isSingularity = variant === 'singularity';
      const irisColor = isRo ? '#f43f5e' : isSingularity ? '#c084fc' : acc;
      const ringColor = isRo ? '#e879f9' : '#38bdf8';
      return (
        <g id="creature-observer">
          {renderDefs()}
          <circle cx="64" cy="58" r="60" fill={`url(#${auraGradId})`} opacity="0.92" />
          {/* Disco de acreção gravitacional (Singularidade) */}
          {isSingularity && (
            <ellipse cx="64" cy="56" rx="58" ry="16" fill="none" stroke="#a855f7" strokeWidth="2.8" opacity="0.78" />
          )}
          {/* Silhueta encapuzada/coroada de obsidiana */}
          <path d="M18,126 C18,86 22,52 38,30 L64,14 L90,30 C106,52 110,86 110,126 Z" fill="#05020d" stroke={ringColor} strokeWidth="2.2" />
          {/* Coroa de espinhos do vazio */}
          <polygon points="44,24 38,6 52,18" fill="#1e1b4b" stroke={irisColor} strokeWidth="1.2" />
          <polygon points="64,16 64,2 70,18" fill="#1e1b4b" stroke={irisColor} strokeWidth="1.2" />
          <polygon points="84,24 90,6 76,18" fill="#1e1b4b" stroke={irisColor} strokeWidth="1.2" />
          {/* Tentáculos sombrios */}
          <path d="M22,110 Q8,90 16,66 M106,110 Q120,90 112,66" fill="none" stroke="#a855f7" strokeWidth="3" strokeLinecap="round" />
          {/* Olho cósmico central gigante */}
          <path d="M32,58 Q64,34 96,58 Q64,82 32,58 Z" fill="#090418" stroke={ringColor} strokeWidth="2.4" />
          <circle cx="64" cy="58" r="14" fill={irisColor} />
          <ellipse cx="64" cy="58" rx="3.4" ry="12" fill="#020108" />
          <circle cx="60" cy="52" r="2.8" fill="#ffffff" />
          {/* Olhos orbitantes menores */}
          {[
            [20, 38, irisColor],
            [108, 38, irisColor],
            [26, 18, ringColor],
            [102, 18, ringColor],
            [64, 94, irisColor]
          ].map(([cx, cy, c], i) => (
            <g key={i}>
              <path d={`M ${Number(cx) - 10},${cy} Q ${cx},${Number(cy) - 7} ${Number(cx) + 10},${cy} Q ${cx},${Number(cy) + 7} ${Number(cx) - 10},${cy} Z`} fill="#05020d" stroke={String(c)} strokeWidth="1.3" />
              <circle cx={Number(cx)} cy={Number(cy)} r="3.2" fill={String(c)} />
              <ellipse cx={Number(cx)} cy={Number(cy)} rx="0.9" ry="2.6" fill="#020108" />
            </g>
          ))}
        </g>
      );
    }

    /* 14. CEIFADOR DO VAZIO */
    case 'void_reaper':
      return (
        <g id="creature-void-reaper">
          {renderDefs()}
          <circle cx="64" cy="58" r="56" fill={`url(#${auraGradId})`} opacity="0.72" />
          {/* Halo eclipsado atrás */}
          <circle cx="64" cy="40" r="34" fill="#020108" stroke="#c084fc" strokeWidth="2.4" />
          {/* Lâmina curva de foice abissal */}
          <path d="M98,124 L98,18 C72,6 40,12 18,32 C46,24 72,24 92,38 L92,124 Z" fill="#1e1b4b" stroke="#a855f7" strokeWidth="2.2" />
          {/* Manto sombrio */}
          <path d="M26,126 C24,80 34,42 64,28 C94,42 104,80 102,126 Z" fill="#05020d" stroke="#7e22ce" strokeWidth="2.2" />
          {/* Capuz profundo sem rosto */}
          <path d="M40,48 C40,26 88,26 88,48 L80,82 L48,82 Z" fill="#020108" />
          {/* Olhos em fenda brilhante */}
          <path d="M49,54 L61,58 L59,61 L49,58 Z" fill={eye} />
          <path d="M79,54 L67,58 L69,61 L79,58 Z" fill={eye} />
        </g>
      );

    /* 15. ESPANTALHO ARCANO (Modo Treino) */
    case 'scarecrow':
      return (
        <g id="creature-scarecrow">
          {renderDefs()}
          <circle cx="64" cy="58" r="54" fill={`url(#${auraGradId})`} opacity="0.65" />
          {/* Cruzeta de madeira */}
          <rect x="58" y="20" width="12" height="106" fill="#78350f" stroke="#291202" strokeWidth="2.2" />
          <rect x="10" y="88" width="108" height="10" fill="#78350f" stroke="#291202" strokeWidth="2.2" />
          {/* Túnica de saco remendada */}
          <path d="M36,124 L42,84 L86,84 L92,124 Z" fill="#92400e" stroke="#451a03" strokeWidth="2.4" />
          {/* Palha saindo dos ombros e chapéu */}
          <g stroke="#fde047" strokeWidth="3" strokeLinecap="round">
            <line x1="20" y1="90" x2="10" y2="102" />
            <line x1="108" y1="90" x2="118" y2="102" />
            <line x1="40" y1="42" x2="26" y2="52" />
            <line x1="88" y1="42" x2="102" y2="52" />
          </g>
          {/* Cabeça de aniagem */}
          <path d="M40,48 C40,28 88,28 88,48 L84,82 C74,88 54,88 44,82 Z" fill="#d97706" stroke="#451a03" strokeWidth="2.6" />
          {/* Chapéu pontudo gasto */}
          <ellipse cx="64" cy="34" rx="34" ry="8" fill="#1e293b" stroke="#020617" strokeWidth="2" />
          <polygon points="44,32 62,4 84,32" fill="#334155" stroke="#020617" strokeWidth="2" />
          {/* Olhos e boca costurados brilhando em ciano */}
          <circle cx="53" cy="56" r="5" fill="#22d3ee" stroke="#083344" strokeWidth="1.6" />
          <circle cx="75" cy="56" r="5" fill="#22d3ee" stroke="#083344" strokeWidth="1.6" />
          <path d="M48,72 Q64,78 80,72" fill="none" stroke="#451a03" strokeWidth="2.2" />
          <g stroke="#451a03" strokeWidth="1.8">
            <line x1="54" y1="69" x2="54" y2="77" />
            <line x1="64" y1="71" x2="64" y2="79" />
            <line x1="74" y1="69" x2="74" y2="77" />
          </g>
          {/* Talismã rúnico no peito */}
          <rect x="57" y="96" width="14" height="20" fill="#083344" stroke="#22d3ee" strokeWidth="1.6" />
          <line x1="64" y1="100" x2="64" y2="112" stroke="#67e8f9" strokeWidth="1.6" />
        </g>
      );

    /* 16. GOBLIN (com variantes: chief, desalmado, king, destroyer, spectral) */
    case 'goblin': {
      const isKing = variant === 'king';
      const fillSkin = isSpectral ? '#38bdf8' : `url(#${bodyGradId})`;
      const op = isSpectral ? 0.85 : 1;
      return (
        <g id="creature-goblin" opacity={op}>
          {renderDefs()}
          {isKing && <circle cx="64" cy="54" r="56" fill={`url(#${auraGradId})`} opacity="0.72" />}
          {/* Orelhas pontudas recortadas */}
          <polygon points="36,52 6,36 30,66" fill={isSpectral ? '#0284c7' : shadow} stroke={outline} strokeWidth="2.4" />
          <polygon points="92,52 122,36 98,66" fill={isSpectral ? '#0284c7' : shadow} stroke={outline} strokeWidth="2.4" />
          {/* Armadura rústica */}
          <path d="M24,126 L36,88 L92,88 L104,126 Z" fill={robe} stroke={outline} strokeWidth="2.6" />
          {/* Cabeça goblin */}
          <path d="M36,44 C38,24 90,24 92,44 C94,72 82,92 64,92 C46,92 34,72 36,44 Z" fill={fillSkin} stroke={outline} strokeWidth="2.6" />
          {/* Sobrancelhas ferozes */}
          <path d="M40,48 L60,56 M88,48 L68,56" stroke={outline} strokeWidth="3.2" strokeLinecap="round" />
          {/* Olhos amarelos/brilhantes */}
          <ellipse cx="50" cy="58" rx="6" ry="4" fill={isSpectral ? '#e0f2fe' : eye} stroke={outline} strokeWidth="1.4" />
          <ellipse cx="78" cy="58" rx="6" ry="4" fill={isSpectral ? '#e0f2fe' : eye} stroke={outline} strokeWidth="1.4" />
          {/* Nariz adunco */}
          <path d="M64,56 L58,72 L64,75 L70,72 Z" fill={isSpectral ? '#7dd3fc' : shadow} stroke={outline} strokeWidth="1.8" />
          {/* Boca com presas inferiores salientes */}
          <path d="M46,80 Q64,74 82,80" fill="none" stroke={outline} strokeWidth="2.2" />
          <polygon points="50,81 53,72 56,80" fill="#fef9c3" />
          <polygon points="78,81 75,72 72,80" fill="#fef9c3" />
          {isKing && (
            <polygon points="44,30 48,12 58,24 64,8 70,24 80,12 84,30" fill="#fbbf24" stroke="#78350f" strokeWidth="2" />
          )}
        </g>
      );
    }

    /* 17. OGRO DE BASALTO */
    case 'ogre': {
      const isMagma = variant === 'magma_patriarch';
      return (
        <g id="creature-ogre">
          {renderDefs()}
          {isMagma && <circle cx="64" cy="58" r="56" fill={`url(#${auraGradId})`} opacity="0.72" />}
          {/* Ombros colossais de pedra */}
          <path d="M10,126 C12,86 24,70 64,68 C104,70 116,86 118,126 Z" fill={shadow} stroke={outline} strokeWidth="3" />
          {/* Chifres grossos */}
          <path d="M42,36 L24,14 L34,42 Z" fill="#e7e5e4" stroke="#44403c" strokeWidth="2.2" />
          <path d="M86,36 L104,14 L94,42 Z" fill="#e7e5e4" stroke="#44403c" strokeWidth="2.2" />
          {/* Cabeça maciça */}
          <path d="M32,48 C34,26 94,26 96,48 L92,88 C80,100 48,100 36,88 Z" fill={`url(#${bodyGradId})`} stroke={outline} strokeWidth="3" />
          {/* Fissuras de magma */}
          {isMagma && (
            <g fill="none" stroke="#f97316" strokeWidth="2.4">
              <polyline points="48,32 54,48 46,64" />
              <polyline points="82,36 76,52 84,70" />
            </g>
          )}
          {/* Olhos em brasa */}
          <rect x="44" y="54" width="14" height="7" fill={eye} stroke={outline} strokeWidth="1.4" />
          <rect x="70" y="54" width="14" height="7" fill={eye} stroke={outline} strokeWidth="1.4" />
          {/* Mandíbula pesada + presas inferiores grandes */}
          <path d="M42,84 Q64,78 86,84" fill="none" stroke={outline} strokeWidth="2.8" />
          <polygon points="46,85 50,68 55,84" fill="#fef3c7" stroke="#44403c" strokeWidth="1.4" />
          <polygon points="82,85 78,68 73,84" fill="#fef3c7" stroke="#44403c" strokeWidth="1.4" />
        </g>
      );
    }

    /* 18. GIGANTE DE PEDRA */
    case 'giant':
      return (
        <g id="creature-giant" opacity={isSpectral ? 0.85 : 1}>
          {renderDefs()}
          {isSpectral && <circle cx="64" cy="58" r="56" fill={`url(#${auraGradId})`} opacity="0.68" />}
          {/* Ombros monolíticos */}
          <polygon points="8,126 18,78 110,78 120,126" fill={isSpectral ? '#0e7490' : shadow} stroke={outline} strokeWidth="3" />
          {/* Cabeça angular talhada */}
          <polygon points="40,22 88,22 96,46 88,88 40,88 32,46" fill={isSpectral ? '#38bdf8' : `url(#${bodyGradId})`} stroke={outline} strokeWidth="3" />
          {/* Runas antigas na testa */}
          <polygon points="64,28 72,40 64,52 56,40" fill="none" stroke={isSpectral ? '#e0f2fe' : '#fde047'} strokeWidth="2.2" />
          {/* Olhos fenda luminosos */}
          <rect x="44" y="58" width="13" height="6" fill={isSpectral ? '#ffffff' : eye} />
          <rect x="71" y="58" width="13" height="6" fill={isSpectral ? '#ffffff' : eye} />
          {/* Rachaduras */}
          <polyline points="42,74 52,78 76,78 86,74" fill="none" stroke={outline} strokeWidth="2.2" />
        </g>
      );

    /* 19. HOMEM-FERA (predador / alquimista) */
    case 'beastman': {
      const isAlch = variant === 'alchemist';
      return (
        <g id="creature-beastman">
          {renderDefs()}
          {/* Orelhas lupinas pontudas no topo */}
          <polygon points="36,40 24,10 52,28" fill={shadow} stroke={outline} strokeWidth="2.4" />
          <polygon points="92,40 104,10 76,28" fill={shadow} stroke={outline} strokeWidth="2.4" />
          {/* Gola de pele / manto */}
          <path d="M22,126 L34,86 L94,86 L106,126 Z" fill={robe} stroke={outline} strokeWidth="2.4" />
          {/* Cabeça lupina */}
          <path d="M32,52 C32,26 96,26 96,52 L88,88 L64,102 L40,88 Z" fill={`url(#${bodyGradId})`} stroke={outline} strokeWidth="2.6" />
          {/* Focinho peludo e nariz preto */}
          <path d="M48,72 L64,62 L80,72 L76,92 L64,98 L52,92 Z" fill={light} stroke={outline} strokeWidth="1.8" />
          <polygon points="64,74 57,68 71,68" fill="#090d16" />
          {/* Presas */}
          <polygon points="54,84 57,94 60,84" fill="#f8fafc" />
          <polygon points="74,84 71,94 68,84" fill="#f8fafc" />
          {/* Olhos ou óculos alquímicos */}
          {isAlch ? (
            <g>
              <circle cx="50" cy="54" r="9" fill="#083344" stroke="#f59e0b" strokeWidth="2.6" />
              <circle cx="78" cy="54" r="9" fill="#083344" stroke="#f59e0b" strokeWidth="2.6" />
              <line x1="59" y1="54" x2="69" y2="54" stroke="#f59e0b" strokeWidth="2.6" />
              <circle cx="50" cy="54" r="4" fill="#34d399" />
              <circle cx="78" cy="54" r="4" fill="#34d399" />
            </g>
          ) : (
            <>
              <path d="M40,50 L57,56 L53,62 L40,58 Z" fill={eye} stroke={outline} strokeWidth="1.3" />
              <path d="M88,50 L71,56 L75,62 L88,58 Z" fill={eye} stroke={outline} strokeWidth="1.3" />
            </>
          )}
        </g>
      );
    }

    /* 20. TRITÃO / SEREIA (mermaid / commander) */
    case 'triton': {
      const isMermaid = variant === 'mermaid';
      const isCmd = variant === 'commander';
      return (
        <g id="creature-triton">
          {renderDefs()}
          <circle cx="64" cy="56" r="54" fill={`url(#${auraGradId})`} opacity="0.55" />
          {/* Cabelo aquático fluido */}
          <path d="M32,46 C14,68 18,104 28,124 L100,124 C110,104 114,68 96,46 Z" fill={hair} stroke={outline} strokeWidth="2" />
          {/* Orelhas em barbatana aberta */}
          <path d="M36,52 L10,36 L18,62 L32,68 Z" fill="#2dd4bf" stroke="#0f766e" strokeWidth="2" />
          <path d="M92,52 L118,36 L110,62 L96,68 Z" fill="#2dd4bf" stroke="#0f766e" strokeWidth="2" />
          {/* Pescoço com guelras & ombros blindados */}
          <path d="M26,126 L36,90 L92,90 L102,126 Z" fill={robe} stroke={outline} strokeWidth="2.4" />
          <path d="M52,92 L64,104 L76,92" fill="none" stroke={trim} strokeWidth="2.4" />
          {/* Rosto com escamas nas têmporas */}
          <path d="M38,48 C38,24 90,24 90,48 C90,78 76,94 64,94 C52,94 38,78 38,48 Z" fill={`url(#${bodyGradId})`} stroke={outline} strokeWidth="2.4" />
          {/* Guelras delicadas no maxilar */}
          <g stroke="#0c4a6e" strokeWidth="1.8" opacity="0.7">
            <line x1="42" y1="68" x2="46" y2="74" />
            <line x1="86" y1="68" x2="82" y2="74" />
          </g>
          {/* Franja aquática */}
          <path d="M38,44 C46,24 82,24 90,44 C78,34 50,34 38,44 Z" fill={hairHi} stroke={outline} strokeWidth="1.6" />
          {/* Olhos oceânicos */}
          <ellipse cx="52" cy="56" rx="6" ry="5" fill="#e0f2fe" stroke="#0c4a6e" strokeWidth="1.5" />
          <ellipse cx="76" cy="56" rx="6" ry="5" fill="#e0f2fe" stroke="#0c4a6e" strokeWidth="1.5" />
          <circle cx="52" cy="56" r="2.6" fill={eye} />
          <circle cx="76" cy="56" r="2.6" fill={eye} />
          <path d="M56,76 Q64,81 72,76" fill="none" stroke={outline} strokeWidth="2" />
          {/* Coroa de coral/pérola ou cristal de comandante */}
          {(isMermaid || isCmd) && (
            <polygon
              points="44,30 50,14 60,24 64,6 68,24 78,14 84,30"
              fill={isCmd ? '#facc15' : '#38bdf8'}
              stroke="#0c4a6e"
              strokeWidth="1.8"
            />
          )}
        </g>
      );
    }

    /* 21. DRACONIANO (Magmus / Pyra / Igneous / Volcano) */
    case 'draconian':
    default:
      return (
        <g id="creature-draconian">
          {renderDefs()}
          <circle cx="64" cy="58" r="56" fill={`url(#${auraGradId})`} opacity="0.68" />
          {/* Chifres dracônicos maciços */}
          <path d="M40,36 L14,8 L34,42 Z" fill={acc} stroke={outline} strokeWidth="2.4" />
          <path d="M88,36 L114,8 L94,42 Z" fill={acc} stroke={outline} strokeWidth="2.4" />
          {/* Armadura vulcânica */}
          <path d="M18,126 L32,84 L96,84 L110,126 Z" fill={robe} stroke={trim} strokeWidth="2.6" />
          <path d="M36,126 L44,90 L84,90 L92,126 Z" fill={robeShadow} />
          {/* Crista flamejante */}
          <path d="M52,32 L58,10 L64,22 L70,10 L76,32 Z" fill={hairHi} stroke={outline} strokeWidth="1.8" />
          {/* Cabeça humanoide escamosa */}
          <path d="M36,48 C36,24 92,24 92,48 C92,76 78,96 64,96 C50,96 36,76 36,48 Z" fill={`url(#${bodyGradId})`} stroke={outline} strokeWidth="2.6" />
          {/* Placas escamosas nas bochechas */}
          <path d="M38,68 L48,74 L40,80 M90,68 L80,74 L88,80" fill="none" stroke={trim} strokeWidth="1.8" opacity="0.7" />
          {/* Olhos reptilianos em fenda */}
          <polygon points="44,52 59,56 56,62 44,59" fill={eye} stroke={outline} strokeWidth="1.4" />
          <polygon points="84,52 69,56 72,62 84,59" fill={eye} stroke={outline} strokeWidth="1.4" />
          <line x1="51" y1="53" x2="51" y2="61" stroke="#090d16" strokeWidth="1.6" />
          <line x1="77" y1="53" x2="77" y2="61" stroke="#090d16" strokeWidth="1.6" />
          {/* Sorriso feroz com presas */}
          <path d="M48,78 Q64,72 80,78" fill="none" stroke={outline} strokeWidth="2.4" />
          <polygon points="52,77 55,84 58,77" fill="#fef9c3" />
          <polygon points="76,77 73,84 70,77" fill="#fef9c3" />
        </g>
      );
  }
};
