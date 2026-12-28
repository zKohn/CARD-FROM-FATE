import React from 'react';
import { GrimoireItem } from '../types';
import { ArcaneIcon } from './ArcaneIcon';
import { RARITY_STYLES } from '../utils/equipmentStyle';
import { getGrimoireSuitBadge } from '../utils/deck';
import { SuitIcon } from './SuitIcon';
import { Check } from 'lucide-react';
import { useLocale } from '../i18n/LocaleContext';
import { localizeGrimoire } from '../i18n/localize';
import { translateDeckTheme, translateRarity } from '../i18n/translations';

export interface GrimoireSlotProps {
  grimoire: GrimoireItem;
  isEquipped: boolean;
  isSelected?: boolean;
  disabled?: boolean;
  onSelect: () => void;
  onDoubleClick?: () => void;
  onBlockedDrag?: () => void;
  onDragStart?: () => void;
  onDragEnd?: () => void;
  onHover?: (grimoire: GrimoireItem | null, rect: DOMRect | null) => void;
}

export const GrimoireSlot: React.FC<GrimoireSlotProps> = ({
  grimoire,
  isEquipped,
  isSelected = false,
  disabled = false,
  onSelect,
  onDoubleClick,
  onBlockedDrag,
  onDragStart,
  onDragEnd,
  onHover
}) => {
  const { language } = useLocale();
  const rarityStyle = RARITY_STYLES[grimoire.rarity] || RARITY_STYLES.common;
  const suitData = getGrimoireSuitBadge(grimoire);
  const locGrimoire = localizeGrimoire(language, grimoire);
  const locRarity = translateRarity(language, grimoire.rarity);
  const locDeckTheme = translateDeckTheme(language, grimoire.deckTheme);

  return (
    <div
      className="relative select-none"
      draggable
      onDragStart={(e) => {
        if (disabled) {
          e.preventDefault();
          onBlockedDrag?.();
          return;
        }
        onHover?.(null, null);
        onDragStart?.();
        e.dataTransfer.setData('text/plain', grimoire.id);
        e.dataTransfer.effectAllowed = 'move';
      }}
      onDragEnd={() => {
        onHover?.(null, null);
        onDragEnd?.();
      }}
      onMouseEnter={(e) => onHover?.(grimoire, e.currentTarget.getBoundingClientRect())}
      onMouseLeave={() => onHover?.(null, null)}
    >
      {/* Main Arcade Slot Tile - Dimensões Responsivas e Bordas Retas (Sem Raio) */}
      <div
        onClick={onSelect}
        onDoubleClick={onDoubleClick}
        className={`w-full h-28 sm:h-32 rounded-none p-2 ${
          disabled ? 'cursor-pointer' : 'cursor-grab active:cursor-grabbing'
        } transition-all duration-150 flex flex-col items-center justify-between border-2 relative overflow-hidden backdrop-blur-md group ${
          isEquipped
            ? 'bg-gradient-to-b from-indigo-950/95 to-slate-950 border-amber-400 shadow-[0_0_20px_rgba(251,191,36,0.45)] ring-2 ring-amber-400/60'
            : isSelected
            ? 'bg-slate-900 border-indigo-400 shadow-xl ring-2 ring-indigo-400/40'
            : `bg-slate-950/80 hover:bg-slate-900/90 ${rarityStyle.border} hover:border-amber-400/70 hover:shadow-xl`
        }`}
      >
        {/* Subtle Scanlines & Rarity Glow */}
        <div
          className={`absolute inset-0 opacity-15 pointer-events-none ${
            grimoire.rarity === 'unique'
              ? 'bg-gradient-to-b from-purple-500 to-transparent'
              : grimoire.rarity === 'legendary'
              ? 'bg-gradient-to-b from-rose-500 to-transparent'
              : grimoire.rarity === 'epic'
              ? 'bg-gradient-to-b from-blue-500 to-transparent'
              : grimoire.rarity === 'rare'
              ? 'bg-gradient-to-b from-emerald-500 to-transparent'
              : 'bg-gradient-to-b from-slate-500 to-transparent'
          }`}
        />

        {/* Top Header: Elemental Suit Badge & Rarity Dot / Uso Badge */}
        <div className="w-full flex items-center justify-between z-10">
          <div
            className={`flex items-center gap-1 px-1.5 py-0.5 rounded-none bg-slate-950/90 border border-slate-700/80 ui-label font-black ${suitData.color}`}
            title={`${locDeckTheme} (${suitData.code})`}
          >
            <SuitIcon
              suit={
                grimoire.deckTheme === 'elfico'
                  ? 'ELFICO'
                  : grimoire.deckTheme === 'sombrio'
                    ? 'S'
                    : grimoire.deckTheme === 'iluminado'
                      ? 'L'
                      : 'V'
              }
              size={11}
            />
            <span>{suitData.code}</span>
          </div>

          {/* Nível/Raridade do Grimório (sempre fixo no canto superior direito) */}
          <span
            className={`px-1 py-0.5 rounded-none border text-[9px] font-pixel font-bold leading-none ${rarityStyle.bg} ${rarityStyle.border}`}
            title={locRarity}
          >
            {locRarity.toUpperCase()}
          </span>
        </div>

        {/* Center: Handcrafted Pixel Art Grimoire Icon */}
        <div className="my-auto z-10 transition-transform duration-150 group-hover:scale-105 drop-shadow-lg">
          <ArcaneIcon id={grimoire.id} type="grimoire" size="md" />
        </div>

        {/* Bottom Label: Badge USO quando equipado + Nome completo */}
        <div className="w-full text-center z-10 px-1 mt-auto flex flex-col items-center">
          {isEquipped && (
            <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 mb-0.5 rounded-none bg-amber-400 text-slate-950 font-pixel text-[9px] font-black leading-none shadow-md">
              <Check className="w-2.5 h-2.5 stroke-[3]" />
              <span>USO</span>
            </span>
          )}
          <span className="text-[10px] sm:text-[11px] font-header font-bold text-slate-200 block leading-tight line-clamp-2 group-hover:text-amber-300 transition-colors break-words">
            {locGrimoire.name}
          </span>
        </div>
      </div>
    </div>
  );
};
