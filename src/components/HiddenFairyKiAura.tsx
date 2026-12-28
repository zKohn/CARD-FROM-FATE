import React, { useId } from 'react';

/**
 * Aura de Ki flutuante cor de gelo posicionada atrás das fadas Hidden (z-0),
 * preservando 100% das cores originais da arte da fada à frente (z-10).
 */
export const HiddenFairyKiAura: React.FC = () => {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const bgGradId = `${uid}-ice-bg`;
  const wispGradId = `${uid}-ice-wisp`;

  return (
    <div
      aria-hidden="true"
      className="absolute inset-0 z-0 pointer-events-none overflow-hidden select-none"
    >
      {/* Fundo glacial profundo com halo gelado */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_62%,rgba(186,230,253,0.42)_0%,rgba(56,189,248,0.26)_42%,rgba(8,47,73,0.92)_100%)]" />

      {/* Ondas/chamas de Ki gelado flutuantes atrás da fada */}
      <svg
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        className="absolute inset-0 w-full h-full"
      >
        <defs>
          <radialGradient id={bgGradId} cx="50%" cy="56%" r="54%">
            <stop offset="0%" stopColor="#e0f2fe" stopOpacity="0.82" />
            <stop offset="48%" stopColor="#7dd3fc" stopOpacity="0.46" />
            <stop offset="100%" stopColor="#0ea5e9" stopOpacity="0" />
          </radialGradient>
          <linearGradient id={wispGradId} x1="0%" y1="100%" x2="0%" y2="0%">
            <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.72" />
            <stop offset="52%" stopColor="#bae6fd" stopOpacity="0.62" />
            <stop offset="100%" stopColor="#f0f9ff" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Núcleo pulsante atrás da silhueta */}
        <ellipse
          cx="50"
          cy="56"
          rx="42"
          ry="38"
          fill={`url(#${bgGradId})`}
          className="animate-ice-ki-pulse"
        />

        {/* Línguas de Ki gelado subindo suavemente */}
        <path
          d="M 14,104 C 8,78 24,62 18,34 C 30,52 34,36 42,16 C 48,40 56,28 62,12 C 68,36 74,50 84,30 C 80,62 94,78 86,104 Z"
          fill={`url(#${wispGradId})`}
          className="animate-ice-ki-rise"
        />
        <path
          d="M 24,104 C 22,82 34,68 30,44 C 42,58 48,44 52,24 C 58,46 66,36 70,22 C 74,48 80,68 76,104 Z"
          fill={`url(#${wispGradId})`}
          opacity="0.7"
          className="animate-ice-ki-rise-alt"
        />

        {/* Partículas cristalinas de gelo flutuando */}
        <circle cx="22" cy="76" r="2.2" fill="#e0f2fe" className="animate-ice-mote-1" />
        <circle cx="78" cy="70" r="2" fill="#bae6fd" className="animate-ice-mote-2" />
        <circle cx="38" cy="84" r="1.8" fill="#f0f9ff" className="animate-ice-mote-3" />
        <circle cx="64" cy="82" r="2.1" fill="#7dd3fc" className="animate-ice-mote-1" />
        <polygon
          points="50,20 52.5,24 50,28 47.5,24"
          fill="#f0f9ff"
          opacity="0.85"
          className="animate-ice-mote-2"
        />
      </svg>
    </div>
  );
};
