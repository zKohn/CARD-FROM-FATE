// Emblema Vetorial & Placa de Título com Raridade (Bronze / Ouro / Platina / Diamante) — Card From Fate
// Usado tanto na aba Títulos quanto durante as partidas (aparência unificada).

import React from 'react';
import {
  getPrestigeTierStyle,
  getTitleMetadata,
  PrestigeTier,
  TitleEmblemKey
} from '../utils/tierRarity';
import { useLocale } from '../i18n/LocaleContext';
import { localizeTitle } from '../i18n/translations';

interface TitleEmblemSvgProps {
  emblem: TitleEmblemKey;
  tier: PrestigeTier;
  size?: number;
}

export const TitleEmblemSvg: React.FC<TitleEmblemSvgProps> = ({
  emblem,
  tier,
  size = 32
}) => {
  const style = getPrestigeTierStyle(tier);
  const p = style.emblemPrimary;
  const s = style.emblemSecondary;
  const bg = style.emblemBg;

  const renderGlyph = () => {
    switch (emblem) {
      case 'crown':
        return (
          <path
            d="M10 26L12 15L17 20L20 12L23 20L28 15L30 26H10ZM10 28H30V30H10V28Z"
            fill={p}
            stroke={s}
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
        );
      case 'trophy':
        return (
          <path
            d="M13 11H27V17C27 21 24 23.5 20 24.5C16 23.5 13 21 13 17V11ZM10 13H13V17C10.8 17 10 15.6 10 13ZM27 13H30C30 15.6 29.2 17 27 17V13ZM18 24.5H22V28H25V30H15V28H18V24.5Z"
            fill={p}
            stroke={s}
            strokeWidth="1.1"
            strokeLinejoin="round"
          />
        );
      case 'sword':
        return (
          <path
            d="M28 10L25 17L17 25L15 23L23 15L28 10ZM12 22L18 28L16.5 29.5L13.5 26.5L10.5 29.5L9.5 28.5L12.5 25.5L10.5 23.5L12 22Z"
            fill={p}
            stroke={s}
            strokeWidth="1.1"
            strokeLinejoin="round"
          />
        );
      case 'book':
        return (
          <path
            d="M10 13C13 11.8 16.5 12 20 14C23.5 12 27 11.8 30 13V27C27 25.8 23.5 26 20 28C16.5 26 13 25.8 10 27V13ZM20 14V28"
            fill="none"
            stroke={p}
            strokeWidth="2.1"
            strokeLinejoin="round"
          />
        );
      case 'eye':
        return (
          <>
            <path
              d="M8 20C11.5 14.5 15.5 12.5 20 12.5C24.5 12.5 28.5 14.5 32 20C28.5 25.5 24.5 27.5 20 27.5C15.5 27.5 11.5 25.5 8 20Z"
              fill="none"
              stroke={p}
              strokeWidth="2"
            />
            <circle cx="20" cy="20" r="3.8" fill={p} stroke={s} strokeWidth="1.2" />
          </>
        );
      case 'flame':
        return (
          <path
            d="M20 9C23.5 14 27 17.5 27 22C27 26.2 23.9 29.5 20 29.5C16.1 29.5 13 26.2 13 22C13 19.2 14.3 16.8 16.2 15C16 17.5 17.2 18.8 18.5 19.2C17.8 15.8 18.7 12.2 20 9Z"
            fill={p}
            stroke={s}
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
        );
      case 'shield':
        return (
          <path
            d="M20 9L29 13V20.5C29 25.2 25.2 28.8 20 31C14.8 28.8 11 25.2 11 20.5V13L20 9Z"
            fill={p}
            fillOpacity="0.22"
            stroke={p}
            strokeWidth="2"
            strokeLinejoin="round"
          />
        );
      case 'puzzle':
        return (
          <path
            d="M12 13H18C18 11.3 19 10.5 20 10.5C21 10.5 22 11.3 22 13H27V18C28.7 18 29.5 19 29.5 20C29.5 21 28.7 22 27 22V27H22C22 25.4 21 24.6 20 24.6C19 24.6 18 25.4 18 27H12V22C13.6 22 14.4 21 14.4 20C14.4 19 13.6 18 12 18V13Z"
            fill={p}
            fillOpacity="0.25"
            stroke={p}
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
        );
      case 'spark':
        return (
          <path
            d="M20 8L22.8 17.2L32 20L22.8 22.8L20 32L17.2 22.8L8 20L17.2 17.2L20 8Z"
            fill={p}
            stroke={s}
            strokeWidth="1.1"
            strokeLinejoin="round"
          />
        );
      case 'star':
      default:
        return (
          <path
            d="M20 9L23.1 15.8L30.5 16.6L25 21.6L26.5 29L20 25.3L13.5 29L15 21.6L9.5 16.6L16.9 15.8L20 9Z"
            fill={p}
            stroke={s}
            strokeWidth="1.1"
            strokeLinejoin="round"
          />
        );
    }
  };

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      aria-hidden="true"
      className="shrink-0"
    >
      {/* Moldura geométrica distinta para cada raridade */}
      {tier === 'diamante' ? (
        <polygon
          points="20,2 38,20 20,38 2,20"
          fill={bg}
          stroke={p}
          strokeWidth="2.2"
        />
      ) : tier === 'platina' ? (
        <polygon
          points="12,3 28,3 37,12 37,28 28,37 12,37 3,28 3,12"
          fill={bg}
          stroke={p}
          strokeWidth="2.1"
        />
      ) : tier === 'ouro' ? (
        <>
          <rect x="2.5" y="2.5" width="35" height="35" rx="4" fill={bg} stroke={p} strokeWidth="2.2" />
          <rect x="6" y="6" width="28" height="28" rx="2" fill="none" stroke={s} strokeWidth="1.2" opacity="0.85" />
          <circle cx="5.5" cy="5.5" r="1.4" fill={p} />
          <circle cx="34.5" cy="5.5" r="1.4" fill={p} />
          <circle cx="5.5" cy="34.5" r="1.4" fill={p} />
          <circle cx="34.5" cy="34.5" r="1.4" fill={p} />
        </>
      ) : (
        <rect
          x="3"
          y="3"
          width="34"
          height="34"
          fill={bg}
          stroke={p}
          strokeWidth="1.9"
        />
      )}
      {renderGlyph()}
    </svg>
  );
};

interface TitleBadgeProps {
  title: string;
  compact?: boolean;
  showTierTag?: boolean;
}

/** Placa de título unificada (usada no Perfil e nas Partidas com a mesma aparência e cor de raridade). */
export const TitleBadge: React.FC<TitleBadgeProps> = ({
  title,
  compact = false,
  showTierTag = false
}) => {
  const { language } = useLocale();
  if (!title) return null;
  const meta = getTitleMetadata(title);
  const loc = localizeTitle(language, meta.title, meta.description);
  const style = getPrestigeTierStyle(meta.tier);

  return (
    <div
      className={`inline-flex items-center gap-1.5 border ${style.border} ${style.bg} ${style.glow} ${
        compact ? 'px-1.5 py-0.5 max-w-full' : 'px-2 py-1 max-w-full'
      }`}
      title={`${loc.label} (${style.label}) — ${loc.description}`}
    >
      <TitleEmblemSvg emblem={meta.emblem} tier={meta.tier} size={compact ? 16 : 20} />
      <span className={`${compact ? 'ui-label' : 'ui-body font-bold'} ${style.text} truncate leading-tight`}>
        {loc.label}
      </span>
      {showTierTag && (
        <span className={`ui-label px-1 py-0.5 border shrink-0 ${style.badge}`}>
          {style.shortLabel}
        </span>
      )}
    </div>
  );
};
