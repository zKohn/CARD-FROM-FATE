import React, { useEffect } from 'react';
import { FairyItem, DeckTheme } from '../types';
import { ArcaneIcon } from './ArcaneIcon';
import { Sparkles } from 'lucide-react';
import { formatPositionalDescription } from '../utils/positionalSuits';
import { getFairyBehaviorKey, getFairyCounterBadge, resolveEffectiveFairy } from '../utils/fairiesEngine';

export { getFairyCounterBadge };

interface FairiesBarProps {
  fairies: FairyItem[];
  maxFairies?: number;
  activeScoringFairySlot?: number | null;
  fairyPopups?: Record<number, { text: string; type: 'damage' | 'burst' | 'xburst' }>;
  deckTheme?: DeckTheme;
  onReorderFairies?: (newFairies: FairyItem[]) => void;
  compact?: boolean;
}

export const getRarityBorder = (rarity?: string) => {
  switch (rarity) {
    case 'unique':
      return 'border-purple-400 shadow-[0_0_12px_rgba(168,85,247,0.4)]';
    case 'legendary':
      return 'border-amber-400 shadow-[0_0_12px_rgba(251,191,36,0.4)]';
    case 'epic':
      return 'border-rose-400';
    case 'rare':
      return 'border-cyan-400';
    case 'common':
    default:
      return 'border-slate-700';
  }
};

export const FairiesBar: React.FC<FairiesBarProps> = ({
  fairies = [],
  maxFairies = 5,
  activeScoringFairySlot = null,
  fairyPopups = {},
  deckTheme = 'elfico',
  onReorderFairies,
  compact = false
}) => {
  const [draggedIndex, setDraggedIndex] = React.useState<number | null>(null);
  const [hoveredSlotIndex, setHoveredSlotIndex] = React.useState<number | null>(null);
  const [inspectedSlotIndex, setInspectedSlotIndex] = React.useState<number | null>(null);

  React.useEffect(() => {
    if (inspectedSlotIndex === null) return;
    const handleOutsideTap = (e: PointerEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target?.closest('[data-fairy-slot]')) {
        setInspectedSlotIndex(null);
      }
    };
    document.addEventListener('pointerdown', handleOutsideTap);
    return () => document.removeEventListener('pointerdown', handleOutsideTap);
  }, [inspectedSlotIndex]);

  const handleMoveFairy = (fromIndex: number, toIndex: number) => {
    if (!onReorderFairies || toIndex < 0 || toIndex >= fairies.length || fromIndex === toIndex) return;
    const newFairies = [...fairies];
    const [moved] = newFairies.splice(fromIndex, 1);
    newFairies.splice(toIndex, 0, moved);
    onReorderFairies(newFairies);
    setHoveredSlotIndex(null);
    setInspectedSlotIndex(toIndex);
  };

  useEffect(() => {
    if (draggedIndex === null) return;
    const resetDrag = () => setDraggedIndex(null);
    window.addEventListener('dragend', resetDrag);
    window.addEventListener('drop', resetDrag);
    return () => {
      window.removeEventListener('dragend', resetDrag);
      window.removeEventListener('drop', resetDrag);
    };
  }, [draggedIndex]);

  const handleDragStart = (e: React.DragEvent, index: number) => {
    if (!onReorderFairies) return;
    setDraggedIndex(index);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', `${index}`);
  };

  const handleDragOver = (e: React.DragEvent, targetIndex: number) => {
    e.preventDefault();
    if (draggedIndex === null || draggedIndex === targetIndex || !onReorderFairies) return;
    if (targetIndex >= fairies.length) return;
    const newFairies = [...fairies];
    const [draggedFairy] = newFairies.splice(draggedIndex, 1);
    newFairies.splice(targetIndex, 0, draggedFairy);
    setDraggedIndex(targetIndex);
    onReorderFairies(newFairies);
  };

  const handleDragEnd = () => {
    setDraggedIndex(null);
  };

  const totalSlots = Math.max(maxFairies, fairies.length, 5);
  const slots = Array.from({ length: totalSlots });

  return (
    <div className="flex flex-col items-center select-none max-w-full">
      {/* Top Header Label: Fadas (ex: 2/5) */}
      <div className={`flex items-center justify-center w-full px-2 ${compact ? 'mb-0.5' : 'mb-1'}`}>
        <span className={`font-pixel text-amber-300 uppercase tracking-widest flex items-center gap-1 font-bold ${compact ? 'text-[9px]' : 'text-[11px] gap-1.5'}`}>
          <Sparkles className={`${compact ? 'w-3 h-3' : 'w-3.5 h-3.5'} text-amber-400`} />
          <span>FADAS ({fairies.length}/{maxFairies})</span>
        </span>
      </div>

      {/* Horizontal Slots Row com espaço vertical para efeitos e popups */}
      <div
        className={`flex items-center max-w-full ${
          totalSlots >= 10
            ? `justify-start overflow-x-auto overflow-y-visible scrollbar-none px-1 ${compact ? 'pt-2 pb-1' : 'pt-6 pb-2'}`
            : `justify-start sm:justify-center overflow-visible ${compact ? 'pt-2 pb-0.5' : 'pt-6 pb-1'}`
        } ${
          totalSlots <= 6 ? (compact ? 'gap-1.5' : 'gap-2') : ''
        }`}
      >
        {slots.map((_, index) => {
          const fairy = fairies[index];
          const isTriggering = fairy && activeScoringFairySlot === index;
          const popup = fairy ? fairyPopups[index] : null;
          const isBeingDragged = draggedIndex === index;
          const isTooltipOpen = inspectedSlotIndex !== null ? inspectedSlotIndex === index : hoveredSlotIndex === index;

          const overlapClass =
            index === 0 || totalSlots <= 6
              ? ''
              : totalSlots === 7
                ? compact ? '-ml-1.5' : '-ml-3'
                : totalSlots === 8
                  ? compact ? '-ml-2.5' : '-ml-5'
                  : totalSlots === 9
                    ? compact ? '-ml-3.5' : '-ml-7'
                    : compact ? '-ml-2' : '-ml-4';

          if (fairy) {
            return (
              <div
                key={`${fairy.id}-${index}`}
                data-fairy-slot={index}
                draggable={!!onReorderFairies}
                onDragStart={(e) => handleDragStart(e, index)}
                onDragOver={(e) => handleDragOver(e, index)}
                onDrop={(e) => {
                  e.preventDefault();
                  handleDragEnd();
                }}
                onDragEnd={handleDragEnd}
                onMouseEnter={() => {
                  if (!compact) setHoveredSlotIndex(index);
                }}
                onMouseLeave={() => {
                  if (!compact) setHoveredSlotIndex(null);
                }}
                onClick={() => {
                  setHoveredSlotIndex(null);
                  setInspectedSlotIndex((prev) => (prev === index ? null : index));
                }}
                className={`relative shrink-0 transition-all duration-300 overflow-visible cursor-grab active:cursor-grabbing hover:z-40 ${overlapClass} ${isBeingDragged ? 'opacity-40 scale-105 z-40' : ''
                  } ${isTriggering ? 'scale-115 -translate-y-3 z-30' : isTooltipOpen ? 'z-40' : 'hover:-translate-y-1'
                  }`}
              >
                {/* Real-time Dynamic Popup Floating Badge on Trigger */}
                {popup && (
                  <div className={`absolute left-1/2 -translate-x-1/2 z-50 whitespace-nowrap animate-bounce pointer-events-none drop-shadow-2xl ${compact ? '-top-5' : '-top-9'}`}>
                    <span
                      className={`font-pixel font-black rounded-none border-2 shadow-2xl transition-all ${compact ? 'text-[10px] px-1.5 py-0.5' : 'text-[11px] px-2.5 py-1'} ${popup.type === 'damage'
                        ? 'bg-blue-600 text-white border-blue-300 shadow-[0_0_20px_rgba(59,130,246,1)]'
                        : popup.type === 'xburst'
                          ? 'bg-rose-600 text-amber-200 border-amber-300 shadow-[0_0_20px_rgba(244,63,94,1)] ring-2 ring-amber-400/80'
                          : 'bg-rose-500 text-white border-rose-300 shadow-[0_0_20px_rgba(244,63,94,1)]'
                        }`}
                    >
                      {popup.text}
                    </span>
                  </div>
                )}

                {/* Fairy Slot Card (Arcade Reto Estilo Balatro) */}
                <div
                  className={`${
                    compact ? 'w-[4.6rem] h-[5.4rem] p-0.5' : 'w-20 sm:w-24 h-24 sm:h-28 p-1.5'
                  } rounded-none border-2 flex flex-col items-center justify-between transition-all bg-slate-900/95 shadow-xl relative overflow-hidden cursor-pointer ${isTriggering
                    ? 'border-amber-400 ring-4 ring-amber-400/60 bg-gradient-to-b from-indigo-950 to-slate-900 shadow-[0_0_20px_rgba(251,191,36,0.6)]'
                    : getRarityBorder(fairy.rarity)
                    }`}
                >
                  {/* Indicador Visual de Cópia / Vínculo Posicional */}
                  {(() => {
                    const key = getFairyBehaviorKey(fairy);
                    if (key === 'planta_baixa') {
                      const hasRight = index + 1 < fairies.length;
                      return (
                        <span
                          className={`absolute top-0.5 right-0.5 font-pixel text-[10px] px-1 border z-20 ${
                            hasRight ? 'bg-cyan-950 text-cyan-300 border-cyan-400' : 'bg-slate-900 text-slate-500 border-slate-700'
                          }`}
                          title={hasRight ? `Copiando ${fairies[index + 1].name}` : 'Sem fada à direita'}
                        >
                          ➔ DIR
                        </span>
                      );
                    }
                    if (key === 'tempestade_ideias') {
                      const hasLeftmost = fairies.length > 0 && index !== 0;
                      return (
                        <span
                          className={`absolute top-0.5 right-0.5 font-pixel text-[10px] px-1 border z-20 ${
                            hasLeftmost ? 'bg-amber-950 text-amber-300 border-amber-400' : 'bg-slate-900 text-slate-500 border-slate-700'
                          }`}
                          title={hasLeftmost ? `Copiando #1 (${fairies[0].name})` : 'Coloque outro espírito no Slot #1'}
                        >
                          ⬅️ #1
                        </span>
                      );
                    }
                    if (key === 'mimico') {
                      return (
                        <span className="absolute top-0.5 right-0.5 font-pixel text-[10px] z-20" title="Cópia Aleatória por Rodada">
                          🎭
                        </span>
                      );
                    }
                    return null;
                  })()}

                  {/* Subtle Rarity Gradient */}
                  <div className="absolute inset-0 bg-gradient-to-b from-white/5 to-transparent pointer-events-none" />

                  {/* Top: Name */}
                  <span className={`font-header font-bold text-amber-200 text-center truncate w-full z-10 ${compact ? 'text-[0.8rem] leading-none' : 'text-[11px] sm:text-xs leading-tight'}`}>
                    {fairy.name}
                  </span>

                  {/* Center: Sprite Icon */}
                  <div className="my-auto z-10 transition-transform group-hover:scale-105">
                    <ArcaneIcon id={fairy.id} type="fairy" size={compact ? 'xs' : 'md'} />
                  </div>

                  {/* Bottom: Effect Type Badge or Dynamic Accumulated Counter */}
                  <div className="w-full text-center z-10 mt-auto">
                    {(() => {
                      const badge = getFairyCounterBadge(fairy);
                      if (badge) {
                        return (
                          <span className={`font-pixel font-black block truncate border ${compact ? 'text-[0.7rem] px-0.5 py-0' : 'text-[9px] sm:text-[10px] px-1 py-0.5'} ${badge.color}`}>
                            {badge.text}
                          </span>
                        );
                      }
                      return (
                        <span className={`font-pixel text-slate-300 block truncate bg-slate-950/80 border border-slate-800 ${compact ? 'text-[0.7rem] px-0.5 py-0' : 'text-[9px] sm:text-[10px] px-1 py-0.5'}`}>
                          {fairy.title || 'Mística'}
                        </span>
                      );
                    })()}
                  </div>
                </div>

                {/* Hover / Touch Tooltip da Fada (Alinhamento Inteligente Anti-Corte) */}
                {isTooltipOpen && (
                  <div
                    onClick={(e) => e.stopPropagation()}
                    className={`absolute top-full mt-2 z-50 animate-fade-in flex flex-col ${
                      compact ? 'w-[22rem] max-w-[85vw]' : 'w-72 sm:w-80'
                    } ${
                      index <= 1
                        ? 'left-0 sm:-left-2 items-start'
                        : index >= 3
                        ? 'right-0 sm:-right-2 items-end'
                        : 'left-1/2 -translate-x-1/2 items-center'
                    }`}
                  >
                    <div
                      className={`w-2.5 h-2.5 bg-slate-950 border-t border-l border-amber-400 transform rotate-45 -mb-1.5 z-10 ${
                        index <= 1 ? 'ml-6' : index >= 3 ? 'mr-6' : ''
                      }`}
                    />
                    <div className={`bg-slate-950/98 border-2 border-amber-400 rounded-none shadow-[0_0_30px_rgba(0,0,0,0.95)] text-left w-full ${compact ? 'p-2.5 max-h-[60dvh] overflow-y-auto' : 'p-3.5'}`}>
                      <div className="flex items-center justify-between border-b border-slate-800 pb-1.5 mb-2 gap-2">
                        <span className={`font-header font-bold text-amber-300 ${compact ? 'text-xs' : 'text-sm'}`}>
                          {fairy.name}
                        </span>
                        <span className="font-pixel text-[10px] px-1.5 py-0.5 uppercase bg-amber-950 text-amber-400 border border-amber-500 font-bold shrink-0">
                          {fairy.rarity || 'COMUM'}
                        </span>
                      </div>

                      <div className="text-[9px] font-pixel text-indigo-300 mb-1 flex items-center gap-1">
                        <span>⚡</span>
                        <span>EFEITO:</span>
                      </div>
                      <p className={`font-body text-slate-100 ${compact ? 'text-[1.05rem] leading-snug' : 'text-xs sm:text-[13px] leading-relaxed'}`}>
                        {formatPositionalDescription(fairy.description, deckTheme)}
                      </p>

                      {/* Habilidade Copiada na Rodada (Mímico) ou Cópia Posicional (Planta Baixa / Tempestade) */}
                      {(() => {
                        const key = getFairyBehaviorKey(fairy);
                        const copyTarget =
                          fairy.copiedFairy
                            ? resolveEffectiveFairy(fairy, index, fairies)
                            : key === 'planta_baixa' && index + 1 < fairies.length
                              ? resolveEffectiveFairy(fairies[index + 1], index + 1, fairies)
                              : key === 'tempestade_ideias' && index !== 0 && fairies.length > 0
                                ? resolveEffectiveFairy(fairies[0], 0, fairies)
                                : null;

                        if (fairy.copiedFairy) {
                          return (
                            <div className="mt-2 p-2 bg-purple-950/70 border border-purple-400/80 shadow-[0_0_10px_rgba(168,85,247,0.3)]">
                              <div className="font-pixel text-[9px] text-purple-300 font-bold mb-1">
                                🎭 COPIANDO NESTA RODADA: {fairy.copiedFairy.name}
                              </div>
                              <p className="text-[10px] font-body text-purple-100 leading-snug">
                                {formatPositionalDescription(fairy.copiedFairy.description, deckTheme)}
                              </p>
                            </div>
                          );
                        }

                        if (key === 'planta_baixa' || key === 'tempestade_ideias') {
                          return (
                            <div className={`mt-2 p-2 border ${copyTarget ? 'bg-cyan-950/60 border-cyan-400/80' : 'bg-slate-900/80 border-slate-700'}`}>
                              <div className={`font-pixel text-[9px] font-bold mb-0.5 ${copyTarget ? 'text-cyan-300' : 'text-slate-400'}`}>
                                {copyTarget ? `🔗 VÍNCULO ATIVO: ${copyTarget.name}` : '🔗 VÍNCULO INATIVO'}
                              </div>
                              <p className="text-[10px] font-body text-slate-200 leading-snug">
                                {copyTarget
                                  ? formatPositionalDescription(copyTarget.description, deckTheme)
                                  : key === 'planta_baixa'
                                    ? 'Mova uma fada para a direita desta para copiar sua habilidade.'
                                    : 'Mova outra fada para o Slot #1 (mais à esquerda) para copiar sua habilidade.'}
                              </p>
                            </div>
                          );
                        }

                        return null;
                      })()}

                      {/* Contador Dinâmico em Destaque no Tooltip */}
                      {(() => {
                        const badge = getFairyCounterBadge(fairy);
                        if (badge) {
                          return (
                            <div className="mt-2 p-1.5 bg-slate-900/95 border border-cyan-400/80 shadow-[0_0_10px_rgba(6,182,212,0.3)] flex items-center justify-between">
                              <span className="font-pixel text-[9px] text-amber-300 font-bold flex items-center gap-1">
                                <span>📈</span>
                                <span>BÔNUS ATUAL:</span>
                              </span>
                              <span className="font-pixel text-[10px] font-black text-cyan-300">
                                {badge.label}
                              </span>
                            </div>
                          );
                        }
                        return null;
                      })()}

                      <div className="mt-2 pt-1.5 border-t border-slate-800 flex items-center justify-between text-[10px] font-pixel text-slate-400">
                        <span>ORDEM: #{index + 1} (ESQ ➔ DIR)</span>
                        <span className="text-amber-400">{fairy.trigger === 'on_scored_card' ? 'A CADA CARTA' : 'POR MÃO'}</span>
                      </div>

                      {/* Botões de reordenação Touch-friendly */}
                      {onReorderFairies && fairies.length > 1 && (
                        <div className="mt-2 flex items-center justify-between gap-1.5">
                          <button
                            type="button"
                            disabled={index === 0}
                            onClick={(e) => {
                              e.stopPropagation();
                              handleMoveFairy(index, index - 1);
                            }}
                            className="flex-1 py-1 bg-slate-900 hover:bg-slate-800 disabled:opacity-35 border border-slate-700 font-pixel text-[10px] text-slate-200 cursor-pointer"
                          >
                            ◀ ESQ
                          </button>
                          <button
                            type="button"
                            disabled={index >= fairies.length - 1}
                            onClick={(e) => {
                              e.stopPropagation();
                              handleMoveFairy(index, index + 1);
                            }}
                            className="flex-1 py-1 bg-slate-900 hover:bg-slate-800 disabled:opacity-35 border border-slate-700 font-pixel text-[10px] text-slate-200 cursor-pointer"
                          >
                            DIR ▶
                          </button>
                        </div>
                      )}

                      {fairy.lore && (
                        <p className="text-[9px] font-body text-slate-400 italic mt-1.5 border-t border-slate-900 pt-1">
                          "{fairy.lore}"
                        </p>
                      )}
                    </div>
                  </div>
                )}
              </div>
            );
          }

          // Empty Slot com Tooltip de Regra ao passar o mouse
          return (
            <div
              key={`empty-${index}`}
              className={`relative group ${
                compact ? 'w-12 h-14 p-0.5' : 'w-20 sm:w-24 h-24 sm:h-28 p-2'
              } rounded-none border-2 border-dashed border-slate-800 bg-slate-950/40 flex flex-col items-center justify-center text-slate-600 select-none cursor-help hover:border-slate-600 transition-colors`}
            >
              <span className="text-xl opacity-30">🧚</span>
              <span className="font-pixel text-[10px] uppercase tracking-wider mt-1 text-slate-600">
                Slot {index + 1}
              </span>

              {/* Tooltip do Slot Vazio */}
              <div
                className={`absolute top-full mt-2 hidden group-hover:block z-50 w-52 p-2.5 rounded-none bg-slate-950/98 border-2 border-slate-700 shadow-2xl pointer-events-none animate-fade-in text-left ${
                  index <= 1 ? 'left-0 translate-x-0' : index >= 3 ? 'right-0 left-auto translate-x-0' : 'left-1/2 -translate-x-1/2'
                }`}
              >
                <div className="font-header font-bold text-xs text-slate-300 mb-1">
                  SLOT #{index + 1} (VAZIO)
                </div>
                <p className="text-[10px] font-body text-slate-400 leading-snug">
                  Adquira Fadas Arcanas no Bazar da Aventura ao vencer fases ou em Baús de Espólio. Cada fada adiciona poder cumulativo!
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
