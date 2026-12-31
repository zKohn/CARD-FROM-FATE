import React from 'react';
import { CardSkinId } from '../types';
import { getCardSkinStyle } from '../utils/equipmentStyle';

interface CardSkinOverlayProps {
  skinId?: CardSkinId;
  variant: 'front' | 'back';
  compact?: boolean;
}

const BACK_RUNES_8 = ['ᚠ', 'ᚢ', 'ᚦ', 'ᚨ', 'ᚱ', 'ᚲ', 'ᚷ', 'ᚹ'];
const BACK_RUNES_12 = ['ᚠ', 'ᚢ', 'ᚦ', 'ᚨ', 'ᚱ', 'ᚲ', 'ᚷ', 'ᚹ', 'ᚺ', 'ᚾ', 'ᛁ', 'ᛟ'];

/**
 * Ornamentos vetoriais progressivos por raridade para Skins de Carta & Baralho.
 * - variant="front": decora apenas o perímetro/cantos mantendo o centro 100% limpo e legível.
 * - variant="back": arte completa do verso (DeckPile, cartas viradas e prévia no Perfil).
 */
export const CardSkinOverlay: React.FC<CardSkinOverlayProps> = ({
  skinId = 'classic',
  variant,
  compact = false
}) => {
  const skin = getCardSkinStyle(skinId);
  const c1 = skin.accentColor;
  const c2 = skin.secondaryAccent;

  if (variant === 'front') {
    if (skinId === 'classic') return null;

    // Skins comuns temáticas (Maré Cristalina / Basalto Ancestral): detalhe mínimo e limpo nos cantos
    if (skin.rarity === 'common') {
      return (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-[2] overflow-hidden">
          <svg viewBox="0 0 100 140" preserveAspectRatio="none" className="w-full h-full">
            <rect x="2.5" y="2.5" width="95" height="135" fill="none" stroke={c1} strokeWidth="0.9" opacity="0.42" />
            {skinId === 'ocean_tide' ? (
              <g fill="none" stroke={c1} strokeWidth="1.2" opacity="0.6">
                <path d="M 4 14 Q 9 9 14 4" />
                <path d="M 86 4 Q 91 9 96 14" />
                <path d="M 4 126 Q 9 131 14 136" />
                <path d="M 86 136 Q 91 131 96 126" />
              </g>
            ) : (
              <g fill="none" stroke={c1} strokeWidth="1.4" opacity="0.6">
                <path d="M 3 13 L 3 5 L 5 3 L 13 3" />
                <path d="M 87 3 L 95 3 L 97 5 L 97 13" />
                <path d="M 3 127 L 3 135 L 5 137 L 13 137" />
                <path d="M 87 137 L 95 137 L 97 135 L 97 127" />
              </g>
            )}
          </svg>
        </div>
      );
    }

    const isEpicPlus =
      skin.rarity === 'epic' || skin.rarity === 'legendary' || skin.rarity === 'unique';
    const isLegPlus = skin.rarity === 'legendary' || skin.rarity === 'unique';
    const isUnique = skin.rarity === 'unique';

    return (
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[2] overflow-hidden"
      >
        {/* Brilho metálico diagonal sutil para skins Lendárias/Únicas */}
        {isLegPlus && (
          <div
            className="absolute inset-0 opacity-20 animate-card-skin-sheen"
            style={{
              background: `linear-gradient(115deg, transparent 22%, ${c2} 50%, transparent 78%)`
            }}
          />
        )}

        <svg
          viewBox="0 0 100 140"
          preserveAspectRatio="none"
          className="w-full h-full"
        >
          {/* Moldura interna dupla */}
          <rect
            x="2.5"
            y="2.5"
            width="95"
            height="135"
            fill="none"
            stroke={c1}
            strokeWidth={isUnique ? '1.8' : '1.2'}
            opacity={isLegPlus ? '0.78' : '0.52'}
          />
          {isEpicPlus && (
            <rect
              x="5"
              y="5"
              width="90"
              height="130"
              fill="none"
              stroke={c2}
              strokeWidth="0.7"
              strokeDasharray={isUnique ? undefined : '4 3'}
              opacity="0.6"
            />
          )}

          {/* Filigranas de canto escaladas por raridade */}
          {[
            { tx: 0, ty: 0, sx: 1, sy: 1 },
            { tx: 100, ty: 0, sx: -1, sy: 1 },
            { tx: 0, ty: 140, sx: 1, sy: -1 },
            { tx: 100, ty: 140, sx: -1, sy: -1 }
          ].map((c, idx) => (
            <g key={idx} transform={`translate(${c.tx} ${c.ty}) scale(${c.sx} ${c.sy})`}>
              <path
                d="M 2.5 16 L 2.5 2.5 L 16 2.5"
                fill="none"
                stroke={c1}
                strokeWidth={isLegPlus ? '2.2' : '1.6'}
              />
              {isEpicPlus && (
                <polygon
                  points="7,4 10,7 7,10 4,7"
                  fill={c1}
                  stroke={c2}
                  strokeWidth="0.6"
                  opacity="0.88"
                />
              )}
              {isUnique && (
                <path
                  d="M 2.5 22 L 8 15 L 15 8 L 22 2.5"
                  fill="none"
                  stroke={c2}
                  strokeWidth="0.9"
                  opacity="0.75"
                />
              )}
            </g>
          ))}

          {/* Runas perimetrais discretas (sempre fora do centro) para Épico+ */}
          {!compact && isEpicPlus && (
            <g fill={c1} fontSize="5.4" fontWeight="bold" textAnchor="middle" opacity="0.68">
              <text x="50" y="9.5">{isUnique ? '✦ ᛊ ✦' : isLegPlus ? 'ᚠ ✦ ᛟ' : '✦'}</text>
              <text x="50" y="135.2">{isUnique ? '✦ ᛟ ✦' : isLegPlus ? 'ᚺ ✦ ᛏ' : '✦'}</text>
            </g>
          )}

          {/* Runas laterais adicionais para Lendário+ */}
          {!compact && isLegPlus && (
            <g fill={c1} fontSize="5" fontWeight="bold" textAnchor="middle" opacity="0.62">
              <text x="7.5" y="56">ᛉ</text>
              <text x="7.5" y="84">ᛊ</text>
              <text x="92.5" y="56">ᛏ</text>
              <text x="92.5" y="84">ᛒ</text>
            </g>
          )}

          {/* Coroa / Estrela de ápice exclusiva das skins Únicas + Asas de Corvo / Dragão temáticas */}
          {skinId === 'shadow_raven' && (
            <g fill={c1} stroke={c2} strokeWidth="0.5" opacity="0.82">
              <path d="M 36 4 L 46 2 L 42 7 Z" />
              <path d="M 64 4 L 54 2 L 58 7 Z" />
              <path d="M 36 136 L 46 138 L 42 133 Z" />
              <path d="M 64 136 L 54 138 L 58 133 Z" />
            </g>
          )}
          {skinId === 'draconic_cataclysm' && (
            <g fill={c1} stroke={c2} strokeWidth="0.6" opacity="0.9">
              <path d="M 38 6 L 43 1 L 50 5 L 57 1 L 62 6 Z" />
              <path d="M 38 134 L 43 139 L 50 135 L 57 139 L 62 134 Z" />
            </g>
          )}
          {isUnique && skinId !== 'draconic_cataclysm' && (
            <g fill={c1} stroke={c2} strokeWidth="0.5" opacity="0.85">
              <polygon points="50,1 52.5,4.5 50,7 47.5,4.5" />
              <polygon points="50,133 52.5,135.5 50,139 47.5,135.5" />
            </g>
          )}
        </svg>
      </div>
    );
  }

  // VARIANT = 'back' (Baralho, cartas viradas e vitrine)
  const isRarePlus = skin.rarity !== 'common';
  const isEpicPlus =
    skin.rarity === 'epic' || skin.rarity === 'legendary' || skin.rarity === 'unique';
  const isLegPlus = skin.rarity === 'legendary' || skin.rarity === 'unique';
  const isUnique = skin.rarity === 'unique';

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      {/* Sheen animado para Épico+ */}
      {isEpicPlus && (
        <div
          className="absolute inset-0 opacity-25 animate-card-skin-sheen"
          style={{
            background: `linear-gradient(125deg, transparent 20%, ${c2} 50%, transparent 80%)`
          }}
        />
      )}

      <svg viewBox="0 0 80 112" className="w-full h-full">
        {/* Moldura externa e interna */}
        <rect
          x="3"
          y="3"
          width="74"
          height="106"
          fill="none"
          stroke={skin.faceDownStroke}
          strokeWidth={isLegPlus ? '1.6' : '1.1'}
          opacity={isRarePlus ? '0.88' : '0.55'}
        />
        {isRarePlus && (
          <rect
            x="6.5"
            y="6.5"
            width="67"
            height="99"
            fill="none"
            stroke={c2}
            strokeWidth="0.85"
            strokeDasharray={isEpicPlus ? undefined : '4 3'}
            opacity="0.65"
          />
        )}

        {/* Cantoneiras ornamentais (Raro+) */}
        {isRarePlus &&
          [
            { tx: 0, ty: 0, sx: 1, sy: 1 },
            { tx: 80, ty: 0, sx: -1, sy: 1 },
            { tx: 0, ty: 112, sx: 1, sy: -1 },
            { tx: 80, ty: 112, sx: -1, sy: -1 }
          ].map((c, idx) => (
            <g key={idx} transform={`translate(${c.tx} ${c.ty}) scale(${c.sx} ${c.sy})`}>
              <path d="M 3 16 L 16 3" stroke={c2} strokeWidth="1" opacity="0.8" />
              <polygon
                points="9,5 13,9 9,13 5,9"
                fill={isEpicPlus ? c1 : 'none'}
                stroke={c2}
                strokeWidth="0.85"
                opacity="0.9"
              />
            </g>
          ))}

        {/* Geometria central escalada por raridade */}
        <polygon
          points="40,16 66,56 40,96 14,56"
          fill="none"
          stroke={skin.faceDownStroke}
          strokeWidth={isLegPlus ? '1.4' : '1.1'}
          opacity={isRarePlus ? '0.78' : '0.5'}
        />

        {isEpicPlus && (
          <polygon
            points="40,24 58,56 40,88 22,56"
            fill="none"
            stroke={c2}
            strokeWidth="0.9"
            opacity="0.68"
          />
        )}

        {/* Círculo rúnico central */}
        <circle
          cx="40"
          cy="56"
          r={isLegPlus ? '22' : '16'}
          fill="none"
          stroke={skin.faceDownStroke}
          strokeWidth={isLegPlus ? '1.3' : '1'}
          strokeDasharray={isUnique ? undefined : '3 3'}
          opacity="0.85"
        />

        {/* Anel contra-rotativo + octagrama para Lendário/Único */}
        {isLegPlus && (
          <g className="origin-center animate-arcane-mandala" style={{ transformOrigin: '40px 56px' }}>
            <circle
              cx="40"
              cy="56"
              r="27"
              fill="none"
              stroke={c2}
              strokeWidth="0.9"
              strokeDasharray="5 3"
              opacity="0.72"
            />
            <rect
              x="26"
              y="42"
              width="28"
              height="28"
              fill="none"
              stroke={skin.faceDownStroke}
              strokeWidth="0.9"
              opacity="0.65"
            />
            <rect
              x="26"
              y="42"
              width="28"
              height="28"
              fill="none"
              stroke={c2}
              strokeWidth="0.9"
              opacity="0.65"
              transform="rotate(45 40 56)"
            />
          </g>
        )}

        {/* Runas gravadas em anel (Épico = 8, Lendário/Único = 12) */}
        {!compact && isEpicPlus && (
          <g
            fill={c2}
            fontSize={isLegPlus ? '4.8' : '4.5'}
            fontWeight="bold"
            textAnchor="middle"
            dominantBaseline="central"
            opacity="0.88"
            className={isUnique ? 'animate-counter-spin' : undefined}
            style={isUnique ? { transformOrigin: '40px 56px' } : undefined}
          >
            {(isLegPlus ? BACK_RUNES_12 : BACK_RUNES_8).map((rune, i, arr) => {
              const deg = (i * 360) / arr.length;
              const rad = (deg * Math.PI) / 180;
              const radius = isLegPlus ? 24.5 : 19.5;
              const rx = 40 + radius * Math.cos(rad);
              const ry = 56 + radius * Math.sin(rad);
              return (
                <text key={i} x={rx} y={ry} transform={`rotate(${deg + 90} ${rx} ${ry})`}>
                  {rune}
                </text>
              );
            })}
          </g>
        )}

        {/* Detalhe temático limpo no verso das skins comuns elementais */}
        {skinId === 'ocean_tide' && (
          <g fill="none" stroke={c2} strokeWidth="1" opacity="0.72">
            <path d="M 14 26 Q 27 20 40 26 T 66 26" />
            <path d="M 14 86 Q 27 80 40 86 T 66 86" />
          </g>
        )}
        {skinId === 'terracotta_earth' && (
          <rect x="24" y="40" width="32" height="32" fill="none" stroke={c2} strokeWidth="1.2" opacity="0.7" />
        )}
        {skinId === 'shadow_raven' && (
          <g fill={c1} stroke={c2} strokeWidth="0.7" opacity="0.85">
            <path d="M 16 14 C 24 8 33 10 38 17 L 26 19 Z" />
            <path d="M 64 14 C 56 8 47 10 42 17 L 54 19 Z" />
          </g>
        )}
        {skinId === 'draconic_cataclysm' && (
          <g fill={c2} stroke={c1} strokeWidth="0.8" opacity="0.92">
            <path d="M 24 15 L 30 7 L 40 13 L 50 7 L 56 15 Z" />
            <path d="M 24 97 L 30 105 L 40 99 L 50 105 L 56 97 Z" />
          </g>
        )}

        {/* Coroa / Estrela radiante exclusiva das skins Únicas */}
        {isUnique && (
          <g fill={c2} opacity="0.92">
            <polygon points="40,8 43,14 40,17 37,14" />
            <polygon points="40,104 43,98 40,95 37,98" />
            <circle cx="20" cy="24" r="1.4" className="animate-pulse" />
            <circle cx="60" cy="24" r="1.4" className="animate-pulse" />
            <circle cx="20" cy="88" r="1.4" className="animate-pulse" />
            <circle cx="60" cy="88" r="1.4" className="animate-pulse" />
          </g>
        )}
      </svg>
    </div>
  );
};
