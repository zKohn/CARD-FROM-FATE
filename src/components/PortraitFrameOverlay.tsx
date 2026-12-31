import React from 'react';
import { PortraitFrameId } from '../types';
import { getPortraitFrameStyle } from '../data/cosmeticsAndEasterEggs';

interface PortraitFrameOverlayProps {
  frameId?: PortraitFrameId;
  compact?: boolean;
  className?: string;
}

/**
 * Moldura vetorial de retrato renderizada ACIMA do personagem e das camadas de Ki (z-30).
 * Escala progressivamente em detalhes, runas, gemas e animações conforme a raridade:
 * Comum -> Raro -> Épico -> Lendário -> Único.
 */
export const PortraitFrameOverlay: React.FC<PortraitFrameOverlayProps> = ({
  frameId = 'classic',
  compact = false,
  className = ''
}) => {
  const frame = getPortraitFrameStyle(frameId);
  const c1 = frame.accentColor;
  const c2 = frame.secondaryColor;
  const isHighTier = frame.rarity === 'legendary' || frame.rarity === 'unique';
  const isEpicPlus = frame.rarity === 'epic' || isHighTier;

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 z-30 overflow-visible ${className}`}
    >
      {/* Brilho sutil varrendo o perímetro para molduras Épicas+ */}
      {isEpicPlus && (
        <div
          className="absolute inset-0 rounded-[inherit] overflow-hidden opacity-45"
          style={{
            boxShadow: `inset 0 0 ${isHighTier ? '14px' : '9px'} ${c1}88`
          }}
        />
      )}

      <svg
        viewBox="0 0 100 100"
        className={`w-full h-full overflow-visible ${frame.animated ? 'animate-frame-shimmer' : ''}`}
      >
        {/* Borda principal elevada acima do Ki */}
        <rect
          x="1.5"
          y="1.5"
          width="97"
          height="97"
          rx="10"
          fill="none"
          stroke={c1}
          strokeWidth={frame.rarity === 'common' ? '1.8' : isHighTier ? '2.8' : '2.3'}
          opacity={frame.rarity === 'common' ? '0.65' : '0.96'}
        />

        {/* Trilho interno duplo (Raro+) */}
        {frame.rarity !== 'common' && (
          <rect
            x="4.5"
            y="4.5"
            width="91"
            height="91"
            rx="7.5"
            fill="none"
            stroke={c2}
            strokeWidth="0.95"
            strokeDasharray={frame.rarity === 'rare' ? '6 4' : undefined}
            opacity="0.72"
          />
        )}

        {/* COMUM — Academia: borda limpa e minimalista (sem cantoneiras extras) */}
        {frameId === 'classic' && null}

        {/* COMUM — Presa do Lobo: marcas limpas de presa no topo */}
        {frameId === 'wolf_fang' && (
          <g fill={c2} stroke={c1} strokeWidth="0.7" opacity="0.9">
            <polygon points="8,3 14,3 10,12" />
            <polygon points="86,3 92,3 90,12" />
          </g>
        )}

        {/* COMUM — Ondas da Maré: curvas sutis de água nos cantos */}
        {frameId === 'water_ripple' && (
          <g fill="none" stroke={c2} strokeWidth="1.4" strokeLinecap="round" opacity="0.82">
            <path d="M 4 16 Q 9 9 16 4" />
            <path d="M 84 4 Q 91 9 96 16" />
            <path d="M 4 84 Q 9 91 16 96" />
            <path d="M 84 96 Q 91 91 96 84" />
          </g>
        )}

        {/* COMUM — Bastião de Pedra: cantos chanfrados simples de rocha */}
        {frameId === 'stone_bastion' && (
          <g fill="none" stroke={c2} strokeWidth="2.2" opacity="0.88">
            <path d="M 3 16 L 3 7 L 7 3 L 16 3" />
            <path d="M 84 3 L 93 3 L 97 7 L 97 16" />
            <path d="M 3 84 L 3 93 L 7 97 L 16 97" />
            <path d="M 84 97 L 93 97 L 97 93 L 97 84" />
          </g>
        )}

        {/* RARO — Pluma do Zéfiro: delicadas penas de vento nos cantos superiores */}
        {frameId === 'wind_feather' && (
          <g>
            <path d="M 2 22 C 2 8 10 2 24 2" fill="none" stroke={c2} strokeWidth="1.8" strokeLinecap="round" />
            <path d="M 98 22 C 98 8 90 2 76 2" fill="none" stroke={c2} strokeWidth="1.8" strokeLinecap="round" />
            <path d="M 4 14 C 1 5 9 0 18 4 C 13 8 9 11 4 14 Z" fill={c1} stroke={c2} strokeWidth="0.8" />
            <path d="M 96 14 C 99 5 91 0 82 4 C 87 8 91 11 96 14 Z" fill={c1} stroke={c2} strokeWidth="0.8" />
            <path d="M 10 96 C 6 94 4 90 4 86" fill="none" stroke={c2} strokeWidth="1.4" strokeLinecap="round" />
            <path d="M 90 96 C 94 94 96 90 96 86" fill="none" stroke={c2} strokeWidth="1.4" strokeLinecap="round" />
          </g>
        )}

        {/* RARO — Selos de Eldoria: vinhas, espinhos e folhas nos 4 cantos */}
        {frameId === 'thorn_emerald' && (
          <g>
            {[
              { tx: 0, ty: 0, sx: 1, sy: 1 },
              { tx: 100, ty: 0, sx: -1, sy: 1 },
              { tx: 0, ty: 100, sx: 1, sy: -1 },
              { tx: 100, ty: 100, sx: -1, sy: -1 }
            ].map((c, idx) => (
              <g key={idx} transform={`translate(${c.tx} ${c.ty}) scale(${c.sx} ${c.sy})`}>
                <path d="M 2 22 C 2 8 8 2 22 2" fill="none" stroke={c2} strokeWidth="2.2" strokeLinecap="round" />
                <path d="M 6 16 C 3 10 8 4 14 7 C 11 11 9 13 6 16 Z" fill={c1} stroke={c2} strokeWidth="0.8" />
                <path d="M 16 6 L 21 2 L 19 8 Z" fill={c2} />
                <circle cx="8" cy="8" r="2" fill={c2} />
              </g>
            ))}
          </g>
        )}

        {/* ÉPICO — Selo Arcano Dourado: cantos facetados + gemas + runas no topo/base */}
        {frameId === 'arcane_gold' && (
          <g>
            {[
              { tx: 0, ty: 0, sx: 1, sy: 1 },
              { tx: 100, ty: 0, sx: -1, sy: 1 },
              { tx: 0, ty: 100, sx: 1, sy: -1 },
              { tx: 100, ty: 100, sx: -1, sy: -1 }
            ].map((c, idx) => (
              <g key={idx} transform={`translate(${c.tx} ${c.ty}) scale(${c.sx} ${c.sy})`}>
                <path d="M 1 24 L 1 4 L 24 1 L 16 8 L 8 8 L 8 16 Z" fill={c1} stroke="#78350f" strokeWidth="0.8" />
                <polygon points="8,3 13,8 8,13 3,8" fill={c2} stroke="#92400e" strokeWidth="0.7" />
              </g>
            ))}
            {!compact && (
              <g fill={c2} fontSize="5.2" fontWeight="bold" textAnchor="middle" opacity="0.9">
                <text x="38" y="6.8">ᚠ</text>
                <text x="50" y="6.8">✦</text>
                <text x="62" y="6.8">ᚨ</text>
                <text x="38" y="96.6">ᚱ</text>
                <text x="50" y="96.6">✦</text>
                <text x="62" y="96.6">ᛟ</text>
              </g>
            )}
          </g>
        )}

        {/* ÉPICO — Forja Incandescente: pontas metálicas de brasa + runas ígneas */}
        {frameId === 'magma_forge' && (
          <g>
            {[
              { tx: 0, ty: 0, sx: 1, sy: 1 },
              { tx: 100, ty: 0, sx: -1, sy: 1 },
              { tx: 0, ty: 100, sx: 1, sy: -1 },
              { tx: 100, ty: 100, sx: -1, sy: -1 }
            ].map((c, idx) => (
              <g key={idx} transform={`translate(${c.tx} ${c.ty}) scale(${c.sx} ${c.sy})`}>
                <path d="M 1 22 L 1 1 L 22 1 L 16 7 L 7 7 L 7 16 Z" fill="#7c2d12" stroke={c1} strokeWidth="1.2" />
                <path d="M 5 11 L 11 5 L 14 14 Z" fill={c1} />
                <circle cx="8" cy="8" r="2.2" fill={c2} className="animate-pulse" />
              </g>
            ))}
            {/* Crista de forja no topo */}
            <polygon points="50,-2 56,5 50,9 44,5" fill={c2} stroke="#9a3412" strokeWidth="0.9" />
            {!compact && (
              <g fill={c2} fontSize="5" fontWeight="bold" textAnchor="middle" opacity="0.92">
                <text x="34" y="6.8">ᚲ</text>
                <text x="66" y="6.8">ᛊ</text>
                <text x="40" y="96.6">ᚦ</text>
                <text x="50" y="96.6">ᚺ</text>
                <text x="60" y="96.6">ᛏ</text>
              </g>
            )}
          </g>
        )}

        {/* LENDÁRIO — Glória do Coliseu: coroa de louros no topo, escudos nos cantos e runas */}
        {frameId === 'colosseum_glory' && (
          <g>
            {[
              { tx: 0, ty: 0, sx: 1, sy: 1 },
              { tx: 100, ty: 0, sx: -1, sy: 1 },
              { tx: 0, ty: 100, sx: 1, sy: -1 },
              { tx: 100, ty: 100, sx: -1, sy: -1 }
            ].map((c, idx) => (
              <g key={idx} transform={`translate(${c.tx} ${c.ty}) scale(${c.sx} ${c.sy})`}>
                <path d="M 0 26 L 0 2 L 26 0 L 18 8 L 8 8 L 8 18 Z" fill="#064e3b" stroke={c2} strokeWidth="1.2" />
                <polygon points="8,2 14,8 8,14 2,8" fill={c1} stroke={c2} strokeWidth="0.9" />
                <circle cx="8" cy="8" r="1.8" fill="#ffffff" />
              </g>
            ))}
            {/* Coroa / Louro Soberano no topo */}
            <path d="M 38 4 L 43 -4 L 50 1 L 57 -4 L 62 4 Z" fill={c2} stroke="#065f46" strokeWidth="1" />
            <circle cx="50" cy="1" r="2.2" fill={c1} stroke="#ffffff" strokeWidth="0.7" />
            {/* Medalhão inferior */}
            <polygon points="50,92 56,97 50,102 44,97" fill={c2} stroke="#065f46" strokeWidth="0.9" />
            {!compact && (
              <g fill={c2} fontSize="5" fontWeight="bold" textAnchor="middle" opacity="0.95">
                <text x="29" y="6.8">ᚹ</text>
                <text x="71" y="6.8">ᛏ</text>
                <text x="34" y="96.8">ᛊ</text>
                <text x="66" y="96.8">ᛟ</text>
                <text x="4.5" y="52">✦</text>
                <text x="95.5" y="52">✦</text>
              </g>
            )}
          </g>
        )}

        {/* LENDÁRIO — Fenda do Vazio: arcos dimensionais, cristais abissais e runas nos 4 lados */}
        {frameId === 'void_rift' && (
          <g>
            {[
              { tx: 0, ty: 0, sx: 1, sy: 1 },
              { tx: 100, ty: 0, sx: -1, sy: 1 },
              { tx: 0, ty: 100, sx: 1, sy: -1 },
              { tx: 100, ty: 100, sx: -1, sy: -1 }
            ].map((c, idx) => (
              <g key={idx} transform={`translate(${c.tx} ${c.ty}) scale(${c.sx} ${c.sy})`}>
                <path d="M -1 24 C 0 8 8 0 24 -1" fill="none" stroke={c2} strokeWidth="2.2" />
                <polygon points="7,0 14,7 7,14 0,7" fill="#1e1b4b" stroke={c1} strokeWidth="1.2" />
                <circle cx="7" cy="7" r="2.2" fill={c2} className="animate-pulse" />
              </g>
            ))}
            {/* Olho / Fenda no topo */}
            <path d="M 38 3 Q 50 -5 62 3 Q 50 9 38 3 Z" fill="#090418" stroke={c2} strokeWidth="1.2" />
            <circle cx="50" cy="3" r="2.4" fill={c1} />
            <circle cx="50" cy="3" r="1" fill="#ffffff" />
            {!compact && (
              <g fill={c2} fontSize="4.9" fontWeight="bold" textAnchor="middle" opacity="0.95">
                <text x="30" y="6.8">ᛉ</text>
                <text x="70" y="6.8">ᛈ</text>
                <text x="36" y="96.8">ᚺ</text>
                <text x="50" y="96.8">◈</text>
                <text x="64" y="96.8">ᛇ</text>
                <text x="4.6" y="42">ᛊ</text>
                <text x="4.6" y="62">ᛏ</text>
                <text x="95.4" y="42">ᛒ</text>
                <text x="95.4" y="62">ᛟ</text>
              </g>
            )}
          </g>
        )}

        {/* LENDÁRIO — Escama do Dragão Ancião: chifres no topo, escamas flamejantes e runas ígneas */}
        {frameId === 'dragon_ember' && (
          <g>
            {[
              { tx: 0, ty: 0, sx: 1, sy: 1 },
              { tx: 100, ty: 0, sx: -1, sy: 1 },
              { tx: 0, ty: 100, sx: 1, sy: -1 },
              { tx: 100, ty: 100, sx: -1, sy: -1 }
            ].map((c, idx) => (
              <g key={idx} transform={`translate(${c.tx} ${c.ty}) scale(${c.sx} ${c.sy})`}>
                <path d="M -1 24 L 0 0 L 24 -1 L 15 8 L 8 8 L 8 15 Z" fill="#7f1d1d" stroke={c2} strokeWidth="1.1" />
                <path d="M 3 13 L 13 3 L 15 15 Z" fill={c1} />
                <circle cx="8" cy="8" r="2.2" fill={c2} className="animate-pulse" />
              </g>
            ))}
            {/* Chifres dracônicos esculpidos no topo + brasa central */}
            <path d="M 34 3 C 28 -7 38 -8 46 1 L 39 5 Z" fill="#991b1b" stroke={c2} strokeWidth="0.9" />
            <path d="M 66 3 C 72 -7 62 -8 54 1 L 61 5 Z" fill="#991b1b" stroke={c2} strokeWidth="0.9" />
            <polygon points="50,-5 55,2 50,8 45,2" fill={c2} stroke="#b91c1c" strokeWidth="0.9" />
            {/* Garra inferior */}
            <polygon points="50,92 56,98 50,103 44,98" fill={c1} stroke={c2} strokeWidth="0.8" />
            {!compact && (
              <g fill={c2} fontSize="4.9" fontWeight="bold" textAnchor="middle" opacity="0.95">
                <text x="27" y="6.8">ᚲ</text>
                <text x="73" y="6.8">ᛊ</text>
                <text x="34" y="96.8">ᚦ</text>
                <text x="66" y="96.8">ᛏ</text>
                <text x="4.6" y="42">ᚺ</text>
                <text x="4.6" y="62">✦</text>
                <text x="95.4" y="42">ᚠ</text>
                <text x="95.4" y="62">✦</text>
              </g>
            )}
          </g>
        )}

        {/* ÚNICO — Coroa da Árvore-Mundo: galhos vivos, flores de cristal dourado, runas élficas e pólen */}
        {frameId === 'world_tree' && (
          <g>
            {/* Halo natural radiante */}
            <rect
              x="-0.8"
              y="-0.8"
              width="101.6"
              height="101.6"
              rx="11.5"
              fill="none"
              stroke={c2}
              strokeWidth="1.1"
              strokeDasharray="10 4"
              opacity="0.75"
            />
            {/* Folhas-coroa no topo */}
            <path d="M 32 3 C 38 -6 46 -4 49 2 L 39 5 Z" fill={c1} stroke={c2} strokeWidth="0.9" />
            <path d="M 68 3 C 62 -6 54 -4 51 2 L 61 5 Z" fill={c1} stroke={c2} strokeWidth="0.9" />
            <path d="M 50 -7 C 54 -1 54 4 50 8 C 46 4 46 -1 50 -7 Z" fill={c2} stroke="#065f46" strokeWidth="0.8" />
            {/* Raiz-gema inferior */}
            <polygon points="50,92 55,97 50,104 45,97" fill={c1} stroke={c2} strokeWidth="0.8" />
            {/* 4 Flores de cristal nos cantos */}
            {[
              { x: 6, y: 6 },
              { x: 94, y: 6 },
              { x: 6, y: 94 },
              { x: 94, y: 94 }
            ].map((p, idx) => (
              <g key={idx} transform={`translate(${p.x} ${p.y})`}>
                <circle cx="0" cy="-3.5" r="2.2" fill={c1} stroke={c2} strokeWidth="0.6" />
                <circle cx="3.5" cy="0" r="2.2" fill={c1} stroke={c2} strokeWidth="0.6" />
                <circle cx="0" cy="3.5" r="2.2" fill={c1} stroke={c2} strokeWidth="0.6" />
                <circle cx="-3.5" cy="0" r="2.2" fill={c1} stroke={c2} strokeWidth="0.6" />
                <circle cx="0" cy="0" r="2" fill={c2} className="animate-pulse" />
              </g>
            ))}
            {!compact && (
              <g fill={c2} fontSize="4.8" fontWeight="bold" textAnchor="middle" opacity="0.95">
                <text x="23" y="6.8">ᛒ</text>
                <text x="77" y="6.8">ᛚ</text>
                <text x="28" y="96.8">ᛇ</text>
                <text x="72" y="96.8">ᛟ</text>
                <text x="4.5" y="34">✦</text>
                <text x="4.5" y="50">ᛃ</text>
                <text x="4.5" y="66">✦</text>
                <text x="95.5" y="34">✦</text>
                <text x="95.5" y="50">ᛜ</text>
                <text x="95.5" y="66">✦</text>
              </g>
            )}
          </g>
        )}

        {/* ÚNICO — Aura do Zênite: asas celestiais no topo, raios de luz, 4 estrelas e runas completas */}
        {frameId === 'celestial_halo' && (
          <g>
            {/* Halo externo radiante */}
            <rect
              x="-0.8"
              y="-0.8"
              width="101.6"
              height="101.6"
              rx="11.5"
              fill="none"
              stroke={c2}
              strokeWidth="1.1"
              strokeDasharray="10 5"
              opacity="0.78"
            />
            {/* Asas celestiais + estrela solar no topo */}
            <path d="M 30 3 C 36 -5 44 -4 48 2 L 38 5 Z" fill={c1} stroke="#ffffff" strokeWidth="0.8" />
            <path d="M 70 3 C 64 -5 56 -4 52 2 L 62 5 Z" fill={c1} stroke="#ffffff" strokeWidth="0.8" />
            <polygon points="50,-6 52.5,0 59,2 52.5,4 50,10 47.5,4 41,2 47.5,0" fill="#ffffff" stroke={c1} strokeWidth="0.8" />
            {/* Estrela inferior */}
            <polygon points="50,91 53,96 58,98 53,100 50,105 47,100 42,98 47,96" fill={c1} stroke="#ffffff" strokeWidth="0.7" />
            {/* 4 Cantos Radiantes */}
            {[
              { x: 6, y: 6 },
              { x: 94, y: 6 },
              { x: 6, y: 94 },
              { x: 94, y: 94 }
            ].map((p, idx) => (
              <g key={idx} transform={`translate(${p.x} ${p.y})`}>
                <polygon points="0,-6 2,-2 6,0 2,2 0,6 -2,2 -6,0 -2,-2" fill="#ffffff" stroke={c1} strokeWidth="0.8" className="animate-pulse" />
              </g>
            ))}
            {!compact && (
              <g fill="#ffffff" fontSize="4.8" fontWeight="bold" textAnchor="middle" opacity="0.95">
                <text x="23" y="6.8">ᛊ</text>
                <text x="77" y="6.8">ᛟ</text>
                <text x="28" y="96.8">ᚠ</text>
                <text x="72" y="96.8">ᚨ</text>
                <text x="4.5" y="34">✦</text>
                <text x="4.5" y="50">ᚹ</text>
                <text x="4.5" y="66">✦</text>
                <text x="95.5" y="34">✦</text>
                <text x="95.5" y="50">ᛞ</text>
                <text x="95.5" y="66">✦</text>
              </g>
            )}
          </g>
        )}
      </svg>
    </div>
  );
};
