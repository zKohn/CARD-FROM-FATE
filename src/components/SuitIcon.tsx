import React from 'react';
import { CardSuit } from '../types';

export type ExtendedSuitKey = CardSuit | 'ELFICO';

interface SuitIconProps {
  suit: ExtendedSuitKey | string;
  size?: number;
  className?: string;
}

const SUIT_COLOR_MAP: Record<string, string> = {
  F: '#dc2626',
  W: '#0284c7',
  E: '#16a34a',
  A: '#0d9488',
  S: '#9333ea',
  L: '#d97706',
  V: '#4f46e5',
  JOKER: '#a21caf',
  ELFICO: '#10b981'
};

export const SuitIcon: React.FC<SuitIconProps> = ({ suit, size = 14, className = '' }) => {
  const color = SUIT_COLOR_MAP[suit] || '#94a3b8';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={`suit-high-contrast inline-block shrink-0 ${className}`}
    >
      {suit === 'F' && (
        <>
          <path
            d="M12 2.2C14.8 6.4 18.4 9.1 18.4 14.1C18.4 18 15.6 21 12 21C8.4 21 5.6 18 5.6 14.1C5.6 11.4 7.1 8.8 9 7C8.9 9 9.9 10.2 10.8 10.5C10.3 7.8 10.9 4.8 12 2.2Z"
            fill={color}
          />
          <path
            d="M12 11.2C13.5 12.9 14.6 14.3 14.6 16.2C14.6 17.8 13.4 19 12 19C10.6 19 9.4 17.8 9.4 16.2C9.4 14.6 10.5 13 12 11.2Z"
            fill="#fde047"
          />
        </>
      )}

      {suit === 'W' && (
        <>
          <path
            d="M12 2.5C12 2.5 18.5 10.2 18.5 14.8C18.5 18.4 15.6 21.2 12 21.2C8.4 21.2 5.5 18.4 5.5 14.8C5.5 10.2 12 2.5 12 2.5Z"
            fill={color}
          />
          <path
            d="M8.5 15C9.5 16.4 10.8 17 12.4 17C14 17 15.2 16 15.7 14.8"
            stroke="#bae6fd"
            strokeWidth="1.9"
            strokeLinecap="round"
          />
        </>
      )}

      {suit === 'E' && (
        <>
          <polygon
            points="12,2.5 19.5,8.5 17,19.8 7,19.8 4.5,8.5"
            fill={color}
          />
          <polygon
            points="12,2.5 16,9.5 12,18.2 8,9.5"
            fill="#86efac"
            opacity="0.7"
          />
          <path d="M4.5 8.5L19.5 8.5" stroke="#dcfce7" strokeWidth="1.2" opacity="0.8" />
        </>
      )}

      {suit === 'A' && (
        <>
          <path
            d="M3.5 9.2H15.5C17.4 9.2 18.8 7.9 18.8 6.2C18.8 4.6 17.5 3.4 15.9 3.4C14.5 3.4 13.4 4.3 13.2 5.5"
            stroke={color}
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <path
            d="M2.5 13.5H18.5C20.2 13.5 21.5 14.7 21.5 16.3C21.5 17.9 20.2 19.2 18.5 19.2C17.1 19.2 16 18.3 15.7 17.1"
            stroke={color}
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <path
            d="M5.5 17.2H12.2"
            stroke="#5eead4"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </>
      )}

      {suit === 'S' && (
        <>
          <path
            d="M16.8 3.6C11.4 3.6 7 8 7 13.4C7 18.1 10.4 21.6 15.2 21.6C17.1 21.6 18.9 20.9 20.2 19.7C15.9 19.4 12.6 16.1 12.6 11.7C12.6 8.2 14.3 5.2 16.8 3.6Z"
            fill={color}
          />
          <circle cx="17.2" cy="8.4" r="1.7" fill="#e9d5ff" />
        </>
      )}

      {suit === 'L' && (
        <>
          <polygon
            points="12,1.8 14.3,7.9 20.6,5.8 16.5,11.1 22.2,13.5 16.1,15.3 19.2,20.8 13.4,17.6 12,22.4 10.6,17.6 4.8,20.8 7.9,15.3 1.8,13.5 7.5,11.1 3.4,5.8 9.7,7.9"
            fill={color}
          />
          <circle cx="12" cy="12" r="3.4" fill="#fef08a" />
        </>
      )}

      {suit === 'V' && (
        <>
          <ellipse
            cx="12"
            cy="12"
            rx="9.5"
            ry="4.2"
            transform="rotate(-24 12 12)"
            stroke={color}
            strokeWidth="1.9"
          />
          <circle cx="12" cy="12" r="5" fill="#1e1b4b" stroke="#818cf8" strokeWidth="1.6" />
          <circle cx="12" cy="12" r="2.1" fill="#c7d2fe" />
        </>
      )}

      {suit === 'JOKER' && (
        <>
          <path
            d="M12 2.2L14.9 8.1L21.4 9L16.7 13.6L17.8 20.1L12 17L6.2 20.1L7.3 13.6L2.6 9L9.1 8.1L12 2.2Z"
            fill={color}
            stroke="#f5d0fe"
            strokeWidth="1.2"
          />
          <circle cx="12" cy="12" r="2.3" fill="#fde047" />
        </>
      )}

      {suit === 'ELFICO' && (
        <>
          <path
            d="M19.5 4.2C12.2 4.2 6 9.1 4.6 16.6C4.4 17.7 5.3 18.6 6.4 18.4C13.9 17 19.5 11.4 19.5 4.2Z"
            fill={color}
          />
          <path
            d="M5.2 18.8C8.5 14.5 12.6 10.6 17.5 6.8"
            stroke="#a7f3d0"
            strokeWidth="1.7"
            strokeLinecap="round"
          />
        </>
      )}
    </svg>
  );
};

interface SuitCardFrameProps {
  suit: CardSuit;
  compact?: boolean;
}

/**
 * Moldura e filigranas vetoriais de borda/canto para cada naipe.
 * Mantém o centro da carta limpo para leitura imediata de rank/valor/edição.
 */
export const SuitCardFrame: React.FC<SuitCardFrameProps> = ({ suit, compact = false }) => {
  const stroke = SUIT_COLOR_MAP[suit] || '#94a3b8';
  const strokeOpacity = compact ? 0.36 : 0.48;
  const sw = compact ? 1.5 : 1.7;

  return (
    <svg
      viewBox="0 0 100 140"
      preserveAspectRatio="none"
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 w-full h-full z-0"
    >
      {/* Linha perimetral sutil afastada do centro + marcas nobres de borda */}
      <rect
        x="3.5"
        y="3.5"
        width="93"
        height="133"
        rx="4"
        fill="none"
        stroke={stroke}
        strokeWidth="0.9"
        strokeOpacity={strokeOpacity * 0.65}
        strokeDasharray={suit === 'V' ? '6 3 2 3' : suit === 'S' ? '10 3' : undefined}
      />
      <rect
        x="6.5"
        y="6.5"
        width="87"
        height="127"
        rx="2.5"
        fill="none"
        stroke={stroke}
        strokeWidth="0.5"
        strokeOpacity={strokeOpacity * 0.28}
      />
      <line x1="36" y1="3.5" x2="64" y2="3.5" stroke={stroke} strokeWidth="1.6" strokeOpacity={strokeOpacity * 0.85} />
      <line x1="36" y1="136.5" x2="64" y2="136.5" stroke={stroke} strokeWidth="1.6" strokeOpacity={strokeOpacity * 0.85} />

      {suit === 'F' && (
        <g stroke={stroke} strokeWidth={sw} strokeOpacity={strokeOpacity} fill="none" strokeLinecap="round">
          <path d="M6 22 L6 8 L20 6 M8 14 L15 8" />
          <path d="M94 118 L94 132 L80 134 M92 126 L85 132" />
          <path d="M84 6 L94 6 L94 18" />
          <path d="M16 134 L6 134 L6 122" />
        </g>
      )}

      {suit === 'W' && (
        <g stroke={stroke} strokeWidth={sw} strokeOpacity={strokeOpacity} fill="none" strokeLinecap="round">
          <path d="M6 18 Q 10 8 22 7" />
          <path d="M94 122 Q 90 132 78 133" />
          <path d="M76 7 Q 90 8 94 19" />
          <path d="M24 133 Q 10 132 6 121" />
        </g>
      )}

      {suit === 'E' && (
        <g stroke={stroke} strokeWidth={sw} strokeOpacity={strokeOpacity} fill="none">
          <path d="M6 20 L6 10 L12 6 L22 6" />
          <path d="M94 120 L94 130 L88 134 L78 134" />
          <path d="M78 6 L88 6 L94 10 L94 20" />
          <path d="M22 134 L12 134 L6 130 L6 120" />
        </g>
      )}

      {suit === 'A' && (
        <g stroke={stroke} strokeWidth={sw} strokeOpacity={strokeOpacity} fill="none" strokeLinecap="round">
          <path d="M6 20 C 12 10, 18 12, 26 6" />
          <path d="M94 120 C 88 130, 82 128, 74 134" />
          <path d="M78 7 C 86 7, 92 10, 94 17" />
          <path d="M22 133 C 14 133, 8 130, 6 123" />
        </g>
      )}

      {suit === 'S' && (
        <g stroke={stroke} strokeWidth={sw} strokeOpacity={strokeOpacity} fill="none" strokeLinecap="round">
          <path d="M7 22 A 14 14 0 0 1 22 7" />
          <path d="M93 118 A 14 14 0 0 1 78 133" />
          <circle cx="88" cy="11" r="2" fill={stroke} fillOpacity={strokeOpacity} />
          <circle cx="12" cy="129" r="2" fill={stroke} fillOpacity={strokeOpacity} />
        </g>
      )}

      {suit === 'L' && (
        <g stroke={stroke} strokeWidth={sw} strokeOpacity={strokeOpacity} fill="none" strokeLinecap="round">
          <path d="M7 18 L7 7 L18 7 M7 7 L14 14" />
          <path d="M93 122 L93 133 L82 133 M93 133 L86 126" />
          <path d="M82 7 L93 7 L93 18" />
          <path d="M18 133 L7 133 L7 122" />
        </g>
      )}

      {suit === 'V' && (
        <g stroke={stroke} strokeWidth={sw} strokeOpacity={strokeOpacity} fill="none">
          <path d="M6 20 L6 6 L20 6 M11 11 L17 11" />
          <path d="M94 120 L94 134 L80 134 M89 129 L83 129" />
          <polygon points="88,7 93,12 88,17 83,12" />
          <polygon points="12,123 17,128 12,133 7,128" />
        </g>
      )}

      {suit === 'JOKER' && (
        <g stroke={stroke} strokeWidth={sw} strokeOpacity={strokeOpacity} fill="none">
          <polygon points="11,6 15,10 11,14 7,10" />
          <polygon points="89,6 93,10 89,14 85,10" />
          <polygon points="11,126 15,130 11,134 7,130" />
          <polygon points="89,126 93,130 89,134 85,130" />
        </g>
      )}
    </svg>
  );
};
