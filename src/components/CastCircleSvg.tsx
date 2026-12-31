import React from 'react';
import { CastStyleId } from '../types';
import { getCastStyleMeta } from '../data/cosmeticsAndEasterEggs';

interface CastCircleSvgProps {
  castStyle?: CastStyleId;
  /** Sobrescreve a cor principal (ex.: cor do naipe em combate). Na vitrine usa a cor do estilo. */
  strokeColor?: string;
  /** Cor do brilho/núcleo. */
  coreGlow?: string;
  className?: string;
  animated?: boolean;
  isPreview?: boolean;
}

const ELDER_FUTHARK = [
  'ᚠ', 'ᚢ', 'ᚦ', 'ᚨ', 'ᚱ', 'ᚲ', 'ᚷ', 'ᚹ', 'ᚺ', 'ᚾ',
  'ᛁ', 'ᛃ', 'ᛇ', 'ᛈ', 'ᛉ', 'ᛊ', 'ᛏ', 'ᛒ', 'ᛖ', 'ᛗ'
];

function renderRuneRing(
  count: number,
  radius: number,
  fontSize: number,
  fill: string,
  glowColor: string,
  offset = 0
) {
  return Array.from({ length: count }, (_, idx) => {
    const deg = (idx * 360) / count;
    const rad = (deg * Math.PI) / 180;
    const rx = 100 + radius * Math.cos(rad);
    const ry = 100 + radius * Math.sin(rad);
    const char = ELDER_FUTHARK[(idx + offset) % ELDER_FUTHARK.length];
    return (
      <text
        key={`r-${radius}-${idx}`}
        x={rx}
        y={ry}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={fontSize}
        fontWeight="bold"
        fill={fill}
        stroke="#020617"
        strokeWidth="1.2"
        paintOrder="stroke"
        transform={`rotate(${deg + 90}, ${rx}, ${ry})`}
        style={{ filter: `drop-shadow(0 0 4px ${glowColor})` }}
      >
        {char}
      </text>
    );
  });
}

function renderOrbitParticles(count: number, radius: number, colorA: string, colorB: string, rSize = 2.6) {
  return Array.from({ length: count }, (_, idx) => {
    const deg = (idx * 360) / count;
    const rad = (deg * Math.PI) / 180;
    const px = 100 + radius * Math.cos(rad);
    const py = 100 + radius * Math.sin(rad);
    return (
      <circle
        key={`p-${radius}-${idx}`}
        cx={px}
        cy={py}
        r={idx % 2 === 0 ? rSize : rSize * 0.72}
        fill={idx % 2 === 0 ? colorA : colorB}
      />
    );
  });
}

/**
 * Círculo de Conjuração progressivo por raridade:
 * - standard (Comum): 2 círculos simples e 4 traços mínimos (quase sem runas).
 * - runic_nova (Raro): 3 círculos em contra-giro + hexagrama + 6 runas + 2 partículas.
 * - meteor_impact (Épico): 4 círculos + losango duplo + arcos meteóricos + 8 runas + 4 brasas.
 * - eclipse_pulse (Épico): 4 círculos + crescente do eclipse + 10 runas + 6 motes.
 * - crimson_judgment (Lendário): 5 círculos + octagrama + correntes em cruz + 12 runas + 8 partículas.
 * - abyssal_vortex (Lendário): 5 círculos + espirais gravitacionais + 16 runas + 10 partículas.
 * - solar_zenith (Único): 6 círculos + dodecagrama + 20 runas em 2 faixas contra-rotativas + 12 raios solares + 12 partículas.
 */
export const CastCircleSvg: React.FC<CastCircleSvgProps> = ({
  castStyle = 'standard',
  strokeColor,
  coreGlow,
  className = 'w-full h-full',
  animated = true,
  isPreview = false
}) => {
  const meta = getCastStyleMeta(castStyle);
  const primary = isPreview ? meta.accentColor : strokeColor || meta.accentColor;
  const secondary = meta.secondaryColor;
  const accent = meta.accentColor;
  const glow = coreGlow || accent;

  const spinCw = animated ? 'animate-arcane-mandala' : '';
  const spinCcw = animated ? 'animate-counter-spin' : '';

  return (
    <svg
      viewBox="0 0 200 200"
      className={`overflow-visible ${className}`}
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={`cc-glow-${castStyle}-${isPreview ? 'p' : 'c'}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={glow} stopOpacity={castStyle === 'standard' ? '0.28' : '0.45'} />
          <stop offset="65%" stopColor={accent} stopOpacity={castStyle === 'standard' ? '0.06' : '0.16'} />
          <stop offset="100%" stopColor="#020617" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Halo radial suave */}
      <circle cx="100" cy="100" r="95" fill={`url(#cc-glow-${castStyle}-${isPreview ? 'p' : 'c'})`} />

      {/* ==================================================================== */}
      {/* 1. COMUM — Círculo Arcano Padrão (minimalista: 2 anéis, quase 0 runas) */}
      {/* ==================================================================== */}
      {castStyle === 'standard' && (
        <g className={spinCw} style={{ transformOrigin: '100px 100px' }}>
          <circle cx="100" cy="100" r="78" fill="none" stroke={primary} strokeWidth="2.4" opacity="0.88" />
          <circle
            cx="100"
            cy="100"
            r="60"
            fill="none"
            stroke="#ffffff"
            strokeWidth="1.4"
            strokeDasharray="10 8"
            opacity="0.7"
          />
          {/* Apenas 4 marcações cardinais simples */}
          {[0, 90, 180, 270].map((deg) => {
            const rad = (deg * Math.PI) / 180;
            return (
              <line
                key={deg}
                x1={100 + 68 * Math.cos(rad)}
                y1={100 + 68 * Math.sin(rad)}
                x2={100 + 84 * Math.cos(rad)}
                y2={100 + 84 * Math.sin(rad)}
                stroke="#ffffff"
                strokeWidth="2"
                strokeLinecap="round"
                opacity="0.85"
              />
            );
          })}
          <circle cx="100" cy="100" r="8" fill={primary} opacity="0.7" />
        </g>
      )}

      {/* ==================================================================== */}
      {/* 1B. COMUM — Anel das Marés (Água: 2 círculos fluidos + 4 gotas)      */}
      {/* ==================================================================== */}
      {castStyle === 'water_ring' && (
        <g className={spinCw} style={{ transformOrigin: '100px 100px' }}>
          <circle cx="100" cy="100" r="80" fill="none" stroke={accent} strokeWidth="2.4" opacity="0.9" />
          <circle cx="100" cy="100" r="62" fill="none" stroke={secondary} strokeWidth="1.5" strokeDasharray="12 8" opacity="0.78" />
          {[0, 90, 180, 270].map((deg) => (
            <path
              key={deg}
              d="M 100 10 C 104 18 106 22 106 25 A 6 6 0 1 1 94 25 C 94 22 96 18 100 10 Z"
              fill={secondary}
              stroke={accent}
              strokeWidth="1.2"
              opacity="0.9"
              transform={`rotate(${deg} 100 100)`}
            />
          ))}
        </g>
      )}

      {/* ==================================================================== */}
      {/* 1C. COMUM — Selo de Basalto (Terra: 1 anel + 1 quadrado de rocha)    */}
      {/* ==================================================================== */}
      {castStyle === 'earth_seal' && (
        <g className={spinCw} style={{ transformOrigin: '100px 100px' }}>
          <circle cx="100" cy="100" r="82" fill="none" stroke={accent} strokeWidth="3" opacity="0.9" />
          <rect x="44" y="44" width="112" height="112" fill="none" stroke={secondary} strokeWidth="2" opacity="0.82" />
          <circle cx="100" cy="100" r="56" fill="none" stroke={accent} strokeWidth="1.4" opacity="0.65" />
        </g>
      )}

      {/* ==================================================================== */}
      {/* 1D. COMUM — Brisa Circular (Ar: 2 anéis leves + 3 arcos de vento)    */}
      {/* ==================================================================== */}
      {castStyle === 'wind_spiral' && (
        <g className={spinCw} style={{ transformOrigin: '100px 100px' }}>
          <circle cx="100" cy="100" r="82" fill="none" stroke={accent} strokeWidth="1.8" strokeDasharray="18 10" opacity="0.88" />
          <circle cx="100" cy="100" r="58" fill="none" stroke={secondary} strokeWidth="1.4" strokeDasharray="10 10" opacity="0.78" />
          {[0, 120, 240].map((deg) => (
            <path
              key={deg}
              d="M 100 28 C 134 32 154 58 148 92"
              fill="none"
              stroke={secondary}
              strokeWidth="2.4"
              strokeLinecap="round"
              opacity="0.88"
              transform={`rotate(${deg} 100 100)`}
            />
          ))}
        </g>
      )}

      {/* ==================================================================== */}
      {/* 2B. RARO — Broto de Eldoria (Plantas: 3 anéis, 4 pétalas, 4 runas)   */}
      {/* ==================================================================== */}
      {castStyle === 'leaf_bloom' && (
        <>
          <g className={spinCw} style={{ transformOrigin: '100px 100px' }}>
            <circle cx="100" cy="100" r="88" fill="none" stroke={accent} strokeWidth="2.2" opacity="0.9" />
            <circle cx="100" cy="100" r="70" fill="none" stroke={secondary} strokeWidth="1.5" strokeDasharray="8 5" opacity="0.82" />
            {renderRuneRing(4, 79, 10.5, secondary, accent, 10)}
            {[0, 90, 180, 270].map((deg) => (
              <path
                key={deg}
                d="M 100 32 C 114 48 114 68 100 84 C 86 68 86 48 100 32 Z"
                fill={accent}
                fillOpacity="0.22"
                stroke={secondary}
                strokeWidth="1.6"
                transform={`rotate(${deg} 100 100)`}
              />
            ))}
          </g>
          <g className={spinCcw} style={{ transformOrigin: '100px 100px' }}>
            <circle cx="100" cy="100" r="44" fill="none" stroke={accent} strokeWidth="1.8" opacity="0.88" />
            {renderOrbitParticles(4, 92, secondary, accent, 3.1)}
          </g>
        </>
      )}

      {/* ==================================================================== */}
      {/* 2. RARO — Nova Rúnica Dupla (3 anéis, hexagrama, 6 runas, 2 motes)   */}
      {/* ==================================================================== */}
      {castStyle === 'runic_nova' && (
        <>
          <g className={spinCw} style={{ transformOrigin: '100px 100px' }}>
            <circle cx="100" cy="100" r="88" fill="none" stroke={accent} strokeWidth="2.2" opacity="0.92" />
            <circle cx="100" cy="100" r="72" fill="none" stroke="#ffffff" strokeWidth="1.5" strokeDasharray="7 5" opacity="0.82" />
            {renderRuneRing(6, 80, 10.5, '#ffffff', accent, 0)}
            <polygon points="100,28 162,136 38,136" fill="none" stroke={accent} strokeWidth="1.8" opacity="0.85" />
          </g>
          <g className={spinCcw} style={{ transformOrigin: '100px 100px' }}>
            <circle cx="100" cy="100" r="50" fill="none" stroke={secondary} strokeWidth="1.8" strokeDasharray="5 5" opacity="0.9" />
            <polygon points="100,172 38,64 162,64" fill="none" stroke={secondary} strokeWidth="1.5" opacity="0.8" />
            {renderOrbitParticles(2, 92, secondary, '#ffffff', 3.4)}
          </g>
        </>
      )}

      {/* ==================================================================== */}
      {/* 3. ÉPICO — Impacto Meteórico (4 anéis, losango duplo, 8 runas, brasas) */}
      {/* ==================================================================== */}
      {castStyle === 'meteor_impact' && (
        <>
          <g className={spinCw} style={{ transformOrigin: '100px 100px' }}>
            <circle cx="100" cy="100" r="92" fill="none" stroke={accent} strokeWidth="2.5" strokeDasharray="16 6" opacity="0.92" />
            <circle cx="100" cy="100" r="78" fill="none" stroke={secondary} strokeWidth="1.8" opacity="0.9" />
            <circle cx="100" cy="100" r="64" fill="none" stroke="#ffffff" strokeWidth="1.4" strokeDasharray="5 4" opacity="0.8" />
            {renderRuneRing(8, 85, 10, secondary, accent, 2)}
            <rect x="55" y="55" width="90" height="90" fill="none" stroke={accent} strokeWidth="1.8" />
            <rect x="55" y="55" width="90" height="90" fill="none" stroke={secondary} strokeWidth="1.5" transform="rotate(45 100 100)" />
          </g>
          <g className={spinCcw} style={{ transformOrigin: '100px 100px' }}>
            <circle cx="100" cy="100" r="42" fill="none" stroke={accent} strokeWidth="2" opacity="0.92" />
            {/* Arcos meteóricos */}
            <path d="M 28 164 L 154 38" stroke={secondary} strokeWidth="2.8" strokeLinecap="round" opacity="0.85" />
            <path d="M 42 172 L 166 48" stroke={accent} strokeWidth="2.2" strokeLinecap="round" opacity="0.9" />
            <circle cx="156" cy="40" r="7" fill={accent} />
            <circle cx="156" cy="40" r="3.5" fill="#fef9c3" />
            {renderOrbitParticles(4, 94, accent, secondary, 3.6)}
          </g>
        </>
      )}

      {/* ==================================================================== */}
      {/* 4. ÉPICO — Pulso do Eclipse (4 anéis, crescente lunar, 10 runas, motes) */}
      {/* ==================================================================== */}
      {castStyle === 'eclipse_pulse' && (
        <>
          <g className={spinCw} style={{ transformOrigin: '100px 100px' }}>
            <circle cx="100" cy="100" r="93" fill="none" stroke={secondary} strokeWidth="2.4" opacity="0.9" />
            <circle cx="100" cy="100" r="76" fill="none" stroke={accent} strokeWidth="2" strokeDasharray="9 5" opacity="0.92" />
            <circle cx="100" cy="100" r="60" fill="none" stroke="#ffffff" strokeWidth="1.3" opacity="0.75" />
            {renderRuneRing(10, 84.5, 10, '#f5d0fe', secondary, 5)}
          </g>
          <g className={spinCcw} style={{ transformOrigin: '100px 100px' }}>
            <circle cx="100" cy="100" r="44" fill="#090418" fillOpacity="0.65" stroke={secondary} strokeWidth="2.2" />
            <circle cx="100" cy="100" r="30" fill="none" stroke={accent} strokeWidth="2.6" />
            <circle cx="110" cy="95" r="24" fill="#090418" />
            <polygon points="100,40 152,130 48,130" fill="none" stroke={accent} strokeWidth="1.4" opacity="0.72" />
            {renderOrbitParticles(6, 95, secondary, accent, 3.2)}
          </g>
        </>
      )}

      {/* ==================================================================== */}
      {/* 5. LENDÁRIO — Sentença de Alban (5 anéis, octagrama, correntes, 12 runas) */}
      {/* ==================================================================== */}
      {castStyle === 'crimson_judgment' && (
        <>
          <g className={spinCw} style={{ transformOrigin: '100px 100px' }}>
            <circle cx="100" cy="100" r="95" fill="none" stroke={accent} strokeWidth="2.6" strokeDasharray="10 4" opacity="0.95" />
            <circle cx="100" cy="100" r="84" fill="none" stroke={secondary} strokeWidth="2" opacity="0.92" />
            <circle cx="100" cy="100" r="68" fill="none" stroke={accent} strokeWidth="1.6" strokeDasharray="6 4" opacity="0.88" />
            {renderRuneRing(12, 76, 10.5, secondary, accent, 4)}
            {/* Octagrama afiado */}
            <rect x="52" y="52" width="96" height="96" fill="none" stroke={accent} strokeWidth="2" />
            <rect x="52" y="52" width="96" height="96" fill="none" stroke={secondary} strokeWidth="1.8" transform="rotate(45 100 100)" />
          </g>
          <g className={spinCcw} style={{ transformOrigin: '100px 100px' }}>
            <circle cx="100" cy="100" r="48" fill="none" stroke="#ffffff" strokeWidth="1.8" strokeDasharray="5 5" opacity="0.92" />
            <circle cx="100" cy="100" r="30" fill="none" stroke={secondary} strokeWidth="1.8" opacity="0.9" />
            {/* Correntes em cruz */}
            <line x1="20" y1="20" x2="180" y2="180" stroke={accent} strokeWidth="4" strokeDasharray="10 5" opacity="0.92" />
            <line x1="180" y1="20" x2="20" y2="180" stroke={secondary} strokeWidth="3.2" strokeDasharray="10 5" opacity="0.92" />
            {renderOrbitParticles(8, 96, accent, secondary, 3.4)}
          </g>
        </>
      )}

      {/* ==================================================================== */}
      {/* 6. LENDÁRIO — Vórtice do Abismo (5 anéis, espirais, 16 runas, 10 motes) */}
      {/* ==================================================================== */}
      {castStyle === 'abyssal_vortex' && (
        <>
          <g className={spinCw} style={{ transformOrigin: '100px 100px' }}>
            <circle cx="100" cy="100" r="95" fill="none" stroke={accent} strokeWidth="2.8" strokeDasharray="4 4" opacity="0.95" />
            <circle cx="100" cy="100" r="85" fill="none" stroke={secondary} strokeWidth="1.9" opacity="0.9" />
            <circle cx="100" cy="100" r="67" fill="none" stroke={accent} strokeWidth="1.8" opacity="0.88" />
            {renderRuneRing(16, 76, 9.8, '#f0abfc', accent, 7)}
            {/* Espirais gravitacionais */}
            {[0, 90, 180, 270].map((deg) => (
              <path
                key={deg}
                d="M 100 100 C 122 86, 148 92, 166 116 C 174 128, 178 144, 170 156"
                fill="none"
                stroke={deg % 180 === 0 ? accent : secondary}
                strokeWidth="2.4"
                strokeLinecap="round"
                opacity="0.82"
                transform={`rotate(${deg} 100 100)`}
              />
            ))}
          </g>
          <g className={spinCcw} style={{ transformOrigin: '100px 100px' }}>
            <circle cx="100" cy="100" r="50" fill="none" stroke={secondary} strokeWidth="2" strokeDasharray="8 4" opacity="0.92" />
            <circle cx="100" cy="100" r="28" fill="#050212" fillOpacity="0.8" stroke={accent} strokeWidth="2.4" />
            <rect x="64" y="64" width="72" height="72" fill="none" stroke={secondary} strokeWidth="1.5" transform="rotate(45 100 100)" opacity="0.82" />
            {renderOrbitParticles(10, 96, secondary, accent, 3.3)}
          </g>
        </>
      )}

      {/* ==================================================================== */}
      {/* 6B. LENDÁRIO — Asas da Fênix (Animal+Fogo: 5 anéis, asas flamejantes, 14 runas, 10 brasas) */}
      {/* ==================================================================== */}
      {castStyle === 'phoenix_wings' && (
        <>
          <g className={spinCw} style={{ transformOrigin: '100px 100px' }}>
            <circle cx="100" cy="100" r="95" fill="none" stroke={accent} strokeWidth="2.6" strokeDasharray="12 4" opacity="0.95" />
            <circle cx="100" cy="100" r="84" fill="none" stroke={secondary} strokeWidth="2" opacity="0.92" />
            <circle cx="100" cy="100" r="67" fill="none" stroke={accent} strokeWidth="1.8" opacity="0.88" />
            {renderRuneRing(14, 75.5, 10, secondary, accent, 3)}
            {/* Asas simétricas da Fênix inscritas no selo */}
            <path
              d="M 96 104 C 66 96 42 74 32 42 C 48 54 62 62 76 66 C 54 68 38 78 26 96 C 46 92 64 94 82 104 C 60 112 44 126 36 144 C 58 134 78 122 96 112 Z"
              fill={accent}
              fillOpacity="0.34"
              stroke={secondary}
              strokeWidth="1.7"
            />
            <path
              d="M 104 104 C 134 96 158 74 168 42 C 152 54 138 62 124 66 C 146 68 162 78 174 96 C 154 92 136 94 118 104 C 140 112 156 126 164 144 C 142 134 122 122 104 112 Z"
              fill={accent}
              fillOpacity="0.34"
              stroke={secondary}
              strokeWidth="1.7"
            />
            {renderOrbitParticles(10, 96, secondary, accent, 3.5)}
          </g>
          <g className={spinCcw} style={{ transformOrigin: '100px 100px' }}>
            <circle cx="100" cy="100" r="50" fill="none" stroke={secondary} strokeWidth="1.8" strokeDasharray="6 4" opacity="0.9" />
            <circle cx="100" cy="100" r="28" fill="none" stroke="#ffffff" strokeWidth="1.8" opacity="0.92" />
            <polygon points="100,48 145,126 55,126" fill="none" stroke={accent} strokeWidth="1.6" opacity="0.82" />
            <polygon points="100,152 55,74 145,74" fill="none" stroke={secondary} strokeWidth="1.5" opacity="0.82" />
          </g>
        </>
      )}

      {/* ==================================================================== */}
      {/* 7B. ÚNICO — Ouroboros do Vazio (Serpente astral, 6 anéis, 20 runas, 14 estrelas) */}
      {/* ==================================================================== */}
      {castStyle === 'astral_serpent' && (
        <>
          <g className={spinCw} style={{ transformOrigin: '100px 100px' }}>
            <circle cx="100" cy="100" r="96" fill="none" stroke={accent} strokeWidth="2.8" strokeDasharray="6 3" opacity="0.95" />
            <circle cx="100" cy="100" r="88" fill="none" stroke={secondary} strokeWidth="2.2" opacity="0.92" />
            <circle cx="100" cy="100" r="70" fill="none" stroke={accent} strokeWidth="2" opacity="0.9" />
            {/* Anel externo de 12 runas do Vazio */}
            {renderRuneRing(12, 79, 10.2, '#f5d0fe', accent, 8)}
            {/* Corpo ondulado da Serpente Ouroboros ao longo do anel */}
            <path
              d="M 100 18 C 146 18 182 54 182 100 C 182 146 146 182 100 182 C 54 182 18 146 18 100 C 18 58 50 24 90 19"
              fill="none"
              stroke={secondary}
              strokeWidth="4.2"
              strokeDasharray="16 4"
              strokeLinecap="round"
              opacity="0.86"
            />
            {/* Cabeça estilizada da serpente mordendo a cauda no topo */}
            <polygon points="94,10 112,18 94,26 100,18" fill={secondary} stroke="#ffffff" strokeWidth="1" />
            <circle cx="103" cy="16.5" r="1.5" fill="#090418" />
            {/* Octagrama abissal */}
            <rect x="52" y="52" width="96" height="96" fill="none" stroke={accent} strokeWidth="1.7" opacity="0.85" />
            <rect x="52" y="52" width="96" height="96" fill="none" stroke={secondary} strokeWidth="1.6" transform="rotate(45 100 100)" opacity="0.85" />
            {renderOrbitParticles(10, 96, secondary, accent, 3.4)}
          </g>
          <g className={spinCcw} style={{ transformOrigin: '100px 100px' }}>
            <circle cx="100" cy="100" r="56" fill="none" stroke="#ffffff" strokeWidth="1.7" opacity="0.9" />
            <circle cx="100" cy="100" r="42" fill="none" stroke={accent} strokeWidth="1.9" strokeDasharray="5 3" opacity="0.92" />
            <circle cx="100" cy="100" r="25" fill="#050212" fillOpacity="0.82" stroke={secondary} strokeWidth="2.2" />
            {/* Anel interno contra-rotativo de 8 runas */}
            {renderRuneRing(8, 49, 9.2, secondary, accent, 14)}
            {/* Estrela dimensional de 8 pontas */}
            <polygon
              points="100,68 106,89 126,74 111,94 132,100 111,106 126,126 106,111 100,132 94,111 74,126 89,106 68,100 89,94 74,74 94,89"
              fill={accent}
              fillOpacity="0.72"
              stroke="#ffffff"
              strokeWidth="1.2"
            />
            {renderOrbitParticles(4, 62, '#ffffff', secondary, 3)}
          </g>
        </>
      )}

      {/* ==================================================================== */}
      {/* 7. ÚNICO — Zênite Celestial (6 anéis, 20 runas duplas, dodecagrama, 12 raios, 12 partículas) */}
      {/* ==================================================================== */}
      {castStyle === 'solar_zenith' && (
        <>
          <g className={spinCw} style={{ transformOrigin: '100px 100px' }}>
            <circle cx="100" cy="100" r="96" fill="none" stroke={accent} strokeWidth="2.6" strokeDasharray="8 4" opacity="0.95" />
            <circle cx="100" cy="100" r="88" fill="none" stroke="#ffffff" strokeWidth="2.2" opacity="0.95" />
            <circle cx="100" cy="100" r="71" fill="none" stroke={accent} strokeWidth="1.8" opacity="0.92" />
            {/* Anel externo de 12 runas sagradas */}
            {renderRuneRing(12, 79.5, 10.5, '#ffffff', accent, 0)}
            {/* Dodecagrama solar (3 quadrados intercalados a 30°) */}
            <rect x="52" y="52" width="96" height="96" fill="none" stroke={accent} strokeWidth="1.6" opacity="0.88" />
            <rect x="52" y="52" width="96" height="96" fill="none" stroke="#ffffff" strokeWidth="1.5" opacity="0.85" transform="rotate(30 100 100)" />
            <rect x="52" y="52" width="96" height="96" fill="none" stroke={accent} strokeWidth="1.5" opacity="0.85" transform="rotate(60 100 100)" />
            {/* 12 Raios solares radiais */}
            {Array.from({ length: 12 }, (_, idx) => {
              const deg = idx * 30;
              const rad = (deg * Math.PI) / 180;
              return (
                <line
                  key={`ray-${idx}`}
                  x1={100 + 30 * Math.cos(rad)}
                  y1={100 + 30 * Math.sin(rad)}
                  x2={100 + (idx % 2 === 0 ? 94 : 70) * Math.cos(rad)}
                  y2={100 + (idx % 2 === 0 ? 94 : 70) * Math.sin(rad)}
                  stroke={idx % 2 === 0 ? '#ffffff' : accent}
                  strokeWidth={idx % 2 === 0 ? '2' : '1.3'}
                  opacity="0.82"
                />
              );
            })}
            {renderOrbitParticles(8, 96, '#ffffff', accent, 3.6)}
          </g>
          <g className={spinCcw} style={{ transformOrigin: '100px 100px' }}>
            <circle cx="100" cy="100" r="56" fill="none" stroke="#ffffff" strokeWidth="1.8" opacity="0.92" />
            <circle cx="100" cy="100" r="42" fill="none" stroke={accent} strokeWidth="1.8" strokeDasharray="5 4" opacity="0.92" />
            <circle cx="100" cy="100" r="26" fill="none" stroke="#ffffff" strokeWidth="2" opacity="0.95" />
            {/* Anel interno contra-rotativo de 8 runas */}
            {renderRuneRing(8, 49, 9.2, accent, '#ffffff', 12)}
            {/* Estrela solar central de 8 pontas */}
            <polygon
              points="100,66 107,88 128,72 112,93 134,100 112,107 128,128 107,112 100,134 93,112 72,128 88,107 66,100 88,93 72,72 93,88"
              fill="#fef9c3"
              fillOpacity="0.88"
              stroke={accent}
              strokeWidth="1.4"
            />
            {renderOrbitParticles(4, 62, accent, '#ffffff', 3)}
          </g>
        </>
      )}
    </svg>
  );
};
