import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { FairyItem, DeckTheme } from '../types';
import { ArcaneIcon } from './ArcaneIcon';
import { Sparkles } from 'lucide-react';
import { formatPositionalDescription } from '../utils/positionalSuits';
import { getFairyBehaviorKey, getFairyCounterBadge, resolveEffectiveFairy } from '../utils/fairiesEngine';
import { sounds } from '../audio/soundSystem';
import { useLocale } from '../i18n/LocaleContext';
import { localizeFairy } from '../i18n/localize';
import { translateRarity } from '../i18n/translations';

export { getFairyCounterBadge };

interface FairiesBarProps {
  fairies: FairyItem[];
  maxFairies?: number;
  activeScoringFairySlot?: number | null;
  fairyPopups?: Record<number, { text: string; type: 'damage' | 'burst' | 'xburst' }>;
  deckTheme?: DeckTheme;
  deckCount?: number;
  discardsLeft?: number;
  coins?: number;
  onReorderFairies?: (newFairies: FairyItem[]) => void;
  disabledFairySlot?: number | null;
  combatSpeed?: 1 | 2 | 3;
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
  deckCount = 0,
  discardsLeft = 0,
  coins = 0,
  onReorderFairies,
  disabledFairySlot = null,
  combatSpeed = 1,
  compact = false
}) => {
  const { language } = useLocale();
  const [liveDrag, setLiveDrag] = useState<{
    origIndex: number;
    targetIndex: number;
    deltaX: number;
    deltaY: number;
    stride: number;
  } | null>(null);
  const dragRef = useRef<{
    origIndex: number;
    startX: number;
    startY: number;
    isDragging: boolean;
    targetIndex: number;
    stride: number;
    slotCenters: number[];
  } | null>(null);
  const [hoveredSlotIndex, setHoveredSlotIndex] = useState<number | null>(null);
  const [inspectedSlotIndex, setInspectedSlotIndex] = useState<number | null>(null);
  const [, forceLayoutTick] = useState(0);
  const slotRefs = useRef<Record<number, HTMLDivElement | null>>({});
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const autoScrollRafRef = useRef<number | null>(null);
  const dragPointerRef = useRef<{ clientX: number; clientY: number }>({ clientX: 0, clientY: 0 });

  // Fecha inspeção fixada por clique quando tocar fora dos slots e fora do portal do tooltip
  useEffect(() => {
    if (inspectedSlotIndex === null) return;
    const handleOutsideTap = (e: PointerEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target?.closest('[data-fairy-slot]') && !target?.closest('[data-fairy-tooltip-portal]')) {
        setInspectedSlotIndex(null);
      }
    };
    document.addEventListener('pointerdown', handleOutsideTap);
    return () => document.removeEventListener('pointerdown', handleOutsideTap);
  }, [inspectedSlotIndex]);

  // Recalcula coordenadas do portal em resize/scroll quando houver popup ou tooltip ativo
  const activeTooltipIndex = hoveredSlotIndex !== null ? hoveredSlotIndex : inspectedSlotIndex;
  const hasActivePopups = Object.keys(fairyPopups).length > 0;

  useEffect(() => {
    if (activeTooltipIndex === null && !hasActivePopups && activeScoringFairySlot === null) return;
    const onRelayout = () => forceLayoutTick((t) => t + 1);
    window.addEventListener('resize', onRelayout);
    window.addEventListener('scroll', onRelayout, true);
    return () => {
      window.removeEventListener('resize', onRelayout);
      window.removeEventListener('scroll', onRelayout, true);
    };
  }, [activeTooltipIndex, hasActivePopups, activeScoringFairySlot]);

  // Rola suavemente a barra horizontal para manter a fada em ativação dentro da área visível
  // com duração adaptada à velocidade de combate (1X / 2X)
  useEffect(() => {
    if (activeScoringFairySlot === null) return;
    const container = scrollContainerRef.current;
    const slotEl = slotRefs.current[activeScoringFairySlot];
    if (!container || !slotEl) return;
    if (container.scrollWidth <= container.clientWidth + 2) return;

    const cRect = container.getBoundingClientRect();
    const sRect = slotEl.getBoundingClientRect();
    const margin = 12;
    if (sRect.left < cRect.left + margin || sRect.right > cRect.right - margin) {
      const startLeft = container.scrollLeft;
      const offsetWithinContainer = sRect.left - cRect.left;
      const rawTarget = startLeft + offsetWithinContainer - (cRect.width / 2 - sRect.width / 2);
      const maxScroll = Math.max(0, container.scrollWidth - container.clientWidth);
      const targetLeft = Math.max(0, Math.min(maxScroll, rawTarget));
      const delta = targetLeft - startLeft;
      if (Math.abs(delta) < 2) return;

      const durationMs = combatSpeed === 3 ? 55 : combatSpeed === 2 ? 95 : 220;
      const startTime = performance.now();
      let rafId = 0;

      const step = (now: number) => {
        const t = Math.min(1, (now - startTime) / durationMs);
        const eased = 1 - Math.pow(1 - t, 3);
        container.scrollLeft = startLeft + delta * eased;
        if (t < 1) {
          rafId = requestAnimationFrame(step);
        }
      };

      rafId = requestAnimationFrame(step);
      return () => cancelAnimationFrame(rafId);
    }
  }, [activeScoringFairySlot, combatSpeed]);

  const handleMoveFairy = (fromIndex: number, toIndex: number) => {
    if (!onReorderFairies || toIndex < 0 || toIndex >= fairies.length || fromIndex === toIndex) return;
    const newFairies = [...fairies];
    const [moved] = newFairies.splice(fromIndex, 1);
    newFairies.splice(toIndex, 0, moved);
    onReorderFairies(newFairies);
    setHoveredSlotIndex(null);
    setInspectedSlotIndex(toIndex);
  };

  const handleFairyPointerDown = (e: React.PointerEvent, index: number) => {
    if (e.button !== 0) return;

    const r0 = slotRefs.current[0]?.getBoundingClientRect();
    const r1 = slotRefs.current[1]?.getBoundingClientRect();
    const stride = r0 && r1 ? Math.abs(r1.left - r0.left) || 96 : 96;
    const slotCenters = fairies.map((_, i) => {
      const r = slotRefs.current[i]?.getBoundingClientRect();
      return r ? r.left + r.width / 2 : 0;
    });

    dragPointerRef.current = { clientX: e.clientX, clientY: e.clientY };
    dragRef.current = {
      origIndex: index,
      startX: e.clientX,
      startY: e.clientY,
      isDragging: false,
      targetIndex: index,
      stride,
      slotCenters
    };

    const stopAutoScroll = () => {
      if (autoScrollRafRef.current !== null) {
        cancelAnimationFrame(autoScrollRafRef.current);
        autoScrollRafRef.current = null;
      }
    };

    const updateDragTargetFromPointer = (clientX: number, clientY: number) => {
      if (!dragRef.current) return;
      const { startX, startY, origIndex, stride: fairyStride } = dragRef.current;
      const dx = clientX - startX;
      const dy = clientY - startY;

      let closestIndex = origIndex;
      let minDiff = Infinity;
      for (let i = 0; i < fairies.length; i++) {
        const r = slotRefs.current[i]?.getBoundingClientRect();
        if (!r) continue;
        const center = r.left + r.width / 2;
        const diff = Math.abs(clientX - center);
        if (diff < minDiff) {
          minDiff = diff;
          closestIndex = i;
        }
      }

      if (closestIndex !== dragRef.current.targetIndex) {
        dragRef.current.targetIndex = closestIndex;
        sounds.playCardHover();
      }

      setLiveDrag({
        origIndex,
        targetIndex: closestIndex,
        deltaX: dx,
        deltaY: dy,
        stride: fairyStride
      });
    };

    const runAutoScrollLoop = () => {
      if (!dragRef.current?.isDragging) {
        stopAutoScroll();
        return;
      }
      const container = scrollContainerRef.current;
      if (container && container.scrollWidth > container.clientWidth) {
        const rect = container.getBoundingClientRect();
        const edgeMargin = 46;
        const px = dragPointerRef.current.clientX;
        let scrollDelta = 0;
        if (px < rect.left + edgeMargin) {
          scrollDelta = -Math.max(3, Math.round(((rect.left + edgeMargin - px) / edgeMargin) * 9));
        } else if (px > rect.right - edgeMargin) {
          scrollDelta = Math.max(3, Math.round(((px - (rect.right - edgeMargin)) / edgeMargin) * 9));
        }
        if (scrollDelta !== 0) {
          container.scrollLeft += scrollDelta;
          updateDragTargetFromPointer(dragPointerRef.current.clientX, dragPointerRef.current.clientY);
        }
      }
      autoScrollRafRef.current = requestAnimationFrame(runAutoScrollLoop);
    };

    const onWindowPointerMove = (moveEv: PointerEvent) => {
      if (!dragRef.current || !onReorderFairies || fairies.length <= 1) return;
      dragPointerRef.current = { clientX: moveEv.clientX, clientY: moveEv.clientY };
      const { startX, startY } = dragRef.current;
      const dx = moveEv.clientX - startX;
      const dy = moveEv.clientY - startY;

      if (!dragRef.current.isDragging) {
        if (Math.hypot(dx, dy) > 5) {
          dragRef.current.isDragging = true;
          setHoveredSlotIndex(null);
          setInspectedSlotIndex(null);
          if (autoScrollRafRef.current === null) {
            autoScrollRafRef.current = requestAnimationFrame(runAutoScrollLoop);
          }
        } else {
          return;
        }
      }

      updateDragTargetFromPointer(moveEv.clientX, moveEv.clientY);
    };

    const onWindowPointerUp = () => {
      stopAutoScroll();
      window.removeEventListener('pointermove', onWindowPointerMove);
      window.removeEventListener('pointerup', onWindowPointerUp);
      window.removeEventListener('pointercancel', onWindowPointerUp);

      if (!dragRef.current) return;
      const { isDragging, origIndex, targetIndex } = dragRef.current;
      dragRef.current = null;

      if (!isDragging) {
        sounds.playCardSelect();
        setInspectedSlotIndex((prev) => (prev === index ? null : index));
      } else {
        setLiveDrag(null);
        if (targetIndex !== origIndex && onReorderFairies) {
          const newFairies = [...fairies];
          const [moved] = newFairies.splice(origIndex, 1);
          newFairies.splice(targetIndex, 0, moved);
          sounds.playCardSelect();
          onReorderFairies(newFairies);
        }
      }
    };

    window.addEventListener('pointermove', onWindowPointerMove);
    window.addEventListener('pointerup', onWindowPointerUp);
    window.addEventListener('pointercancel', onWindowPointerUp);
  };

  const totalSlots = Math.max(maxFairies, fairies.length, 5);
  const slots = Array.from({ length: totalSlots });

  // Feixe conector de sinergia entre fada copiadora ativa e seu alvo durante a pontuação
  const renderSynergyLinkPortal = () => {
    if (typeof document === 'undefined' || activeScoringFairySlot === null) return null;
    const activeFairy = fairies[activeScoringFairySlot];
    if (!activeFairy) return null;
    const key = getFairyBehaviorKey(activeFairy);
    let targetIdx: number | null = null;
    if (key === 'planta_baixa' && activeScoringFairySlot + 1 < fairies.length) {
      targetIdx = activeScoringFairySlot + 1;
    } else if (key === 'tempestade_ideias' && activeScoringFairySlot !== 0 && fairies.length > 0) {
      targetIdx = 0;
    } else if (key === 'mimico' && activeFairy.copiedFairy) {
      const idx = fairies.findIndex((f, i) => i !== activeScoringFairySlot && f.id === activeFairy.copiedFairy?.id);
      if (idx >= 0) targetIdx = idx;
    }
    if (targetIdx === null) return null;
    const srcEl = slotRefs.current[activeScoringFairySlot];
    const dstEl = slotRefs.current[targetIdx];
    if (!srcEl || !dstEl) return null;
    const r1 = srcEl.getBoundingClientRect();
    const r2 = dstEl.getBoundingClientRect();
    const x1 = r1.left + r1.width / 2;
    const y1 = r1.top + r1.height / 2;
    const x2 = r2.left + r2.width / 2;
    const y2 = r2.top + r2.height / 2;
    const mx = (x1 + x2) / 2;
    const my = Math.min(y1, y2) - 24;

    return createPortal(
      <svg
        aria-hidden="true"
        className="fixed inset-0 w-full h-full pointer-events-none z-[9990]"
      >
        <path
          d={`M ${x1} ${y1} Q ${mx} ${my} ${x2} ${y2}`}
          fill="none"
          stroke="#c084fc"
          strokeWidth="4"
          strokeLinecap="round"
          strokeDasharray="8 5"
          className="animate-pulse"
        />
        <circle cx={x1} cy={y1} r="5" fill="#fbbf24" />
        <circle cx={x2} cy={y2} r="5" fill="#38bdf8" />
      </svg>,
      document.body
    );
  };

  // Renderiza popups de pontuação (+DANO / +BURST / xBURST) em Portal fixo para NUNCA cortar no topo da tela
  const renderScoringPopupsPortal = () => {
    if (typeof document === 'undefined' || !hasActivePopups) return null;
    const vw = window.innerWidth || 1280;

    return createPortal(
      <>
        {Object.entries(fairyPopups).map(([slotKey, popup]) => {
          const idx = Number(slotKey);
          if (!popup || Number.isNaN(idx)) return null;
          const el = slotRefs.current[idx];
          if (!el) return null;
          const rect = el.getBoundingClientRect();
          const centerX = Math.max(72, Math.min(vw - 72, rect.left + rect.width / 2));
          // Posiciona logo abaixo do card da fada (onde há amplo espaço livre da arena e zero corte no topo!)
          const topPx = rect.bottom + 6;

          return (
            <div
              key={`fairy-popup-portal-${idx}`}
              style={{
                position: 'fixed',
                left: `${centerX}px`,
                top: `${topPx}px`,
                transform: 'translateX(-50%)',
                zIndex: 9995
              }}
              className="pointer-events-none whitespace-nowrap drop-shadow-2xl animate-pulse"
            >
              <span
                className={`font-pixel font-black rounded-none border-2 shadow-2xl inline-block ${
                  compact ? 'text-[10px] px-2 py-0.5' : 'text-[11px] px-2.5 py-1'
                } ${
                  popup.type === 'damage'
                    ? 'bg-blue-600 text-white border-cyan-200 shadow-[0_0_20px_rgba(59,130,246,1)]'
                    : popup.type === 'xburst'
                      ? 'bg-rose-600 text-amber-200 border-amber-300 shadow-[0_0_20px_rgba(244,63,94,1)] ring-2 ring-amber-400/80'
                      : 'bg-rose-500 text-white border-rose-200 shadow-[0_0_20px_rgba(244,63,94,1)]'
                }`}
              >
                {popup.text}
              </span>
            </div>
          );
        })}
      </>,
      document.body
    );
  };

  // Renderiza o Tooltip de Habilidade da Fada (ou Slot Vazio) em Portal fixo para NUNCA ser cortado por overflow
  const renderTooltipPortal = () => {
    if (typeof document === 'undefined' || activeTooltipIndex === null || liveDrag !== null) {
      return null;
    }
    const el = slotRefs.current[activeTooltipIndex];
    if (!el) return null;

    const rect = el.getBoundingClientRect();
    const vw = window.innerWidth || 1280;
    const vh = window.innerHeight || 800;
    const fairy = fairies[activeTooltipIndex];
    const tooltipWidth = fairy
      ? Math.min(compact ? 340 : 320, vw - 16)
      : Math.min(220, vw - 16);

    const slotCenterX = rect.left + rect.width / 2;
    const left = Math.max(8, Math.min(vw - tooltipWidth - 8, slotCenterX - tooltipWidth / 2));
    const top = Math.min(vh - 140, rect.bottom + 8);
    const maxHeight = Math.max(150, vh - top - 10);
    const arrowLeft = Math.max(12, Math.min(tooltipWidth - 20, slotCenterX - left - 5));

    if (!fairy) {
      return createPortal(
        <div
          data-fairy-tooltip-portal="true"
          style={{
            position: 'fixed',
            left: `${left}px`,
            top: `${top}px`,
            width: `${tooltipWidth}px`,
            zIndex: 9999
          }}
          className="pointer-events-none animate-fade-in"
        >
          <div
            style={{ marginLeft: `${arrowLeft}px` }}
            className="w-2.5 h-2.5 bg-slate-950 border-t border-l border-slate-600 transform rotate-45 -mb-1.5 relative z-10"
          />
          <div className="p-2.5 rounded-none bg-slate-950/98 border-2 border-slate-600 shadow-2xl text-left">
            <div className="font-header font-bold text-xs text-slate-200 mb-1">
              SLOT #{activeTooltipIndex + 1} (VAZIO)
            </div>
            <p className="text-[11px] font-body text-slate-300 leading-snug">
              Adquira Fadas Arcanas no Bazar da Aventura ao vencer fases. Cada fada adiciona poder cumulativo!
            </p>
          </div>
        </div>,
        document.body
      );
    }

    const index = activeTooltipIndex;
    const key = getFairyBehaviorKey(fairy);
    const copyTarget = fairy.copiedFairy
      ? resolveEffectiveFairy(fairy, index, fairies)
      : key === 'planta_baixa' && index + 1 < fairies.length
        ? resolveEffectiveFairy(fairies[index + 1], index + 1, fairies)
        : key === 'tempestade_ideias' && index !== 0 && fairies.length > 0
          ? resolveEffectiveFairy(fairies[0], 0, fairies)
          : null;
    const badge = getFairyCounterBadge(fairy);
    const locFairy = localizeFairy(language, fairy);
    const locCopied = fairy.copiedFairy ? localizeFairy(language, fairy.copiedFairy) : null;

    return createPortal(
      <div
        data-fairy-tooltip-portal="true"
        onClick={(e) => e.stopPropagation()}
        onMouseEnter={() => {
          if (inspectedSlotIndex === null) setHoveredSlotIndex(index);
        }}
        onMouseLeave={() => {
          if (inspectedSlotIndex === null) setHoveredSlotIndex(null);
        }}
        style={{
          position: 'fixed',
          left: `${left}px`,
          top: `${top}px`,
          width: `${tooltipWidth}px`,
          zIndex: 9999
        }}
        className="animate-fade-in"
      >
        <div
          style={{ marginLeft: `${arrowLeft}px` }}
          className="w-2.5 h-2.5 bg-slate-950 border-t border-l border-amber-400 transform rotate-45 -mb-1.5 relative z-10"
        />
        <div
          style={{ maxHeight: `${maxHeight}px` }}
          className={`bg-slate-950/98 border-2 border-amber-400 rounded-none shadow-[0_10px_40px_rgba(0,0,0,0.95)] text-left w-full overflow-y-auto scrollbar-thin ${
            compact ? 'p-2.5' : 'p-3.5'
          }`}
        >
          <div className="flex items-center justify-between border-b border-slate-800 pb-1.5 mb-2 gap-2">
            <span className="ui-subtitle text-amber-300">
              {locFairy.name}
            </span>
            <div className="flex items-center gap-1 shrink-0">
              {fairy.specialEffect === 'hidden' && (
                <span className="ui-label px-1.5 py-0.5 uppercase bg-slate-700 text-slate-100 border border-slate-300">
                  HIDDEN +1
                </span>
              )}
              <span className="ui-label px-1.5 py-0.5 uppercase bg-amber-950 text-amber-300 border border-amber-500">
                {translateRarity(language, fairy.rarity || 'common')}
              </span>
            </div>
          </div>

          {disabledFairySlot === index && (
            <div className="mb-2 px-2 py-1 bg-rose-950/90 border border-rose-400 ui-label text-rose-200">
              SELADA PELA REGRA DO CHEFE (INATIVA NESTA RODADA)
            </div>
          )}

          <div className="ui-label text-indigo-300 mb-1 flex items-center gap-1">
            <span>HABILIDADE:</span>
          </div>
          <p className="ui-body text-slate-100">
            {formatPositionalDescription(locFairy.description, deckTheme, language)}
          </p>

          {(Boolean(fairy.accumulatedDamage) || Boolean(fairy.accumulatedBurst) || (fairy.accumulatedXBurst || 1) > 1 || Boolean(fairy.triggerCount)) && (
            <div className="mt-2 p-2 bg-cyan-950/60 border border-cyan-500/60 font-header font-bold text-xs text-cyan-200 tabular-nums">
              <span className="font-pixel text-[8px] text-cyan-400 block mb-0.5 uppercase">ATRIBUTO CUMULATIVO ATUAL</span>
              <div className="flex flex-wrap gap-2">
                {Boolean(fairy.accumulatedDamage) && <span>+{fairy.accumulatedDamage} Dano</span>}
                {Boolean(fairy.accumulatedBurst) && <span>+{fairy.accumulatedBurst} Burst</span>}
                {(fairy.accumulatedXBurst || 1) > 1 && <span>X{(fairy.accumulatedXBurst || 1).toFixed(2)} Burst</span>}
                {Boolean(fairy.triggerCount) && <span>{(fairy.triggerCount || 0) % 6}/6 Mãos</span>}
              </div>
            </div>
          )}

          {fairy.copiedFairy && locCopied && (
            <div className="mt-2 p-2 bg-purple-950/70 border border-purple-400/80 shadow-[0_0_10px_rgba(168,85,247,0.3)]">
              <div className="font-pixel text-[9px] text-purple-300 font-bold mb-1">
                🎭 COPIANDO NESTA RODADA: {locCopied.name}
              </div>
              <p className="text-[11px] font-body text-purple-100 leading-snug">
                {formatPositionalDescription(locCopied.description, deckTheme, language)}
              </p>
            </div>
          )}

          {!fairy.copiedFairy && (key === 'planta_baixa' || key === 'tempestade_ideias') && (
            <div className={`mt-2 p-2 border ${copyTarget ? 'bg-cyan-950/60 border-cyan-400/80' : 'bg-slate-900/80 border-slate-700'}`}>
              <div className={`font-pixel text-[9px] font-bold mb-0.5 ${copyTarget ? 'text-cyan-300' : 'text-slate-300'}`}>
                {copyTarget ? `🔗 VÍNCULO ATIVO: ${copyTarget.name}` : '🔗 VÍNCULO INATIVO'}
              </div>
              <p className="text-[11px] font-body text-slate-200 leading-snug">
                {copyTarget
                  ? formatPositionalDescription(copyTarget.description, deckTheme)
                  : key === 'planta_baixa'
                    ? 'Mova uma fada para a direita desta para copiar sua habilidade.'
                    : 'Mova outra fada para o Slot #1 (mais à esquerda) para copiar sua habilidade.'}
              </p>
            </div>
          )}

          {badge && (
            <div className="mt-2 p-1.5 bg-slate-900/95 border border-cyan-400/80 shadow-[0_0_10px_rgba(6,182,212,0.3)] flex items-center justify-between">
              <span className="font-pixel text-[9px] text-amber-300 font-bold flex items-center gap-1">
                <span>📈</span>
                <span>BÔNUS ATUAL:</span>
              </span>
              <span className="font-pixel text-[10px] font-black text-cyan-300">
                {badge.label}
              </span>
            </div>
          )}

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
            <p className="ui-body text-slate-300 italic mt-2 border-t border-slate-800 pt-1.5">
              "{fairy.lore}"
            </p>
          )}
        </div>
      </div>,
      document.body
    );
  };

  return (
    <div className="flex flex-col items-center select-none max-w-full">
      {/* Top Header Label: Fadas (ex: 2/5) */}
      <div className={`flex items-center justify-center w-full px-2 ${compact ? 'mb-0.5' : 'mb-1'}`}>
        <span className={`font-pixel text-amber-300 uppercase tracking-widest flex items-center gap-1 font-bold ${compact ? 'text-[9px]' : 'text-[11px] gap-1.5'}`}>
          <Sparkles className={`${compact ? 'w-3 h-3' : 'w-3.5 h-3.5'} text-amber-400`} aria-hidden="true" />
          <span>FADAS ({fairies.length}/{maxFairies})</span>
        </span>
      </div>

      {/* Horizontal Slots Row: até 9 fadas aproximam-se; acima de 9 ativa rolagem horizontal + auto-scroll ao arrastar */}
      <div
        ref={scrollContainerRef}
        className={`flex items-start max-w-full ${
          totalSlots > 9
            ? 'flex-nowrap justify-start overflow-x-auto overflow-y-visible pb-2 px-1'
            : 'flex-wrap justify-start sm:justify-center overflow-visible'
        } ${
          compact ? 'gap-1.5 pt-1.5 pb-1' : 'gap-2.5 pt-4 pb-1.5'
        }`}
        style={totalSlots > 9 ? { scrollbarWidth: 'thin', scrollbarColor: 'rgba(245,158,11,0.55) rgba(15,23,42,0.45)' } : undefined}
      >
        {slots.map((_, index) => {
          const fairy = fairies[index];
          const isTriggering = Boolean(fairy && activeScoringFairySlot === index);
          const isThisBeingDragged = liveDrag?.origIndex === index;
          const isTooltipOpen = activeTooltipIndex === index && liveDrag === null;

          let shiftX = 0;
          if (liveDrag && fairy && !isThisBeingDragged) {
            const { origIndex, targetIndex, stride } = liveDrag;
            if (origIndex < targetIndex && index > origIndex && index <= targetIndex) {
              shiftX = -stride;
            } else if (origIndex > targetIndex && index >= targetIndex && index < origIndex) {
              shiftX = stride;
            }
          }
          const dragTilt = isThisBeingDragged
            ? Math.max(-8, Math.min(8, liveDrag.deltaX * 0.05))
            : 0;

          const overlapClass =
            index === 0 || totalSlots <= 5 || totalSlots > 9
              ? ''
              : totalSlots === 6
                ? compact ? '-ml-0.5' : '-ml-1'
                : totalSlots === 7
                  ? compact ? '-ml-1' : '-ml-2'
                  : totalSlots === 8
                    ? compact ? '-ml-1.5' : '-ml-3.5'
                    : compact ? '-ml-2' : '-ml-5';

          if (fairy) {
            const isHidden = fairy.specialEffect === 'hidden';
            const behaviorKey = getFairyBehaviorKey(fairy);
            const copiedTarget = fairy.copiedFairy
              ? resolveEffectiveFairy(fairy, index, fairies)
              : behaviorKey === 'planta_baixa' && index + 1 < fairies.length
                ? resolveEffectiveFairy(fairies[index + 1], index + 1, fairies)
                : behaviorKey === 'tempestade_ideias' && index !== 0 && fairies.length > 0
                  ? resolveEffectiveFairy(fairies[0], 0, fairies)
                  : null;
            const displayPortraitId =
              copiedTarget && copiedTarget.id !== fairy.id ? copiedTarget.id : fairy.id;
            const isShowingCopy = displayPortraitId !== fairy.id;
            const badge = getFairyCounterBadge(fairy, {
              fairies,
              maxFairies,
              deckCount,
              discardsLeft,
              coins
            });

            return (
              <div
                key={`${fairy.id}-${index}`}
                ref={(el) => {
                  slotRefs.current[index] = el;
                }}
                data-fairy-slot={index}
                role="button"
                tabIndex={0}
                aria-label={`Fada ${fairy.name}: ${formatPositionalDescription(fairy.description, deckTheme)}`}
                draggable={false}
                onPointerDown={(e) => handleFairyPointerDown(e, index)}
                onMouseEnter={() => {
                  if (!liveDrag) setHoveredSlotIndex(index);
                }}
                onMouseLeave={() => setHoveredSlotIndex((prev) => (prev === index ? null : prev))}
                onFocus={(e) => {
                  if (e.currentTarget.matches(':focus-visible')) setHoveredSlotIndex(index);
                }}
                onBlur={() => setHoveredSlotIndex((prev) => (prev === index ? null : prev))}
                onKeyDown={(e) => {
                  if (e.currentTarget.matches(':focus-visible') && (e.key === 'Enter' || e.key === ' ')) {
                    e.preventDefault();
                    setInspectedSlotIndex((prev) => (prev === index ? null : index));
                  }
                }}
                className={`relative shrink-0 overflow-visible select-none touch-none will-change-transform ${overlapClass} ${
                  isThisBeingDragged
                    ? 'z-50 cursor-grabbing'
                    : 'cursor-grab hover:z-40'
                } ${
                  isTriggering && !isThisBeingDragged
                    ? 'scale-105 -translate-y-1 z-50'
                    : isTooltipOpen
                      ? 'z-40 -translate-y-0.5'
                      : !liveDrag
                        ? 'hover:-translate-y-1'
                        : ''
                }`}
              >
                {/* Camada fluida de movimento igual às cartas da mão */}
                <div
                  className="will-change-transform overflow-visible flex flex-col items-center"
                  style={
                    isThisBeingDragged
                      ? {
                          transform: `translate(${liveDrag.deltaX}px, ${liveDrag.deltaY - 12}px) scale(1.08) rotate(${dragTilt}deg)`,
                          transition: 'none',
                          filter: 'drop-shadow(0 15px 25px rgba(0,0,0,0.85)) brightness(1.1)'
                        }
                      : {
                          transform: shiftX !== 0 ? `translateX(${shiftX}px)` : undefined,
                          transition: liveDrag ? 'transform 220ms cubic-bezier(0.2, 0.8, 0.2, 1)' : 'none'
                        }
                  }
                >
                  {/* Card da Fada: somente imagem e bordas (sem textos internos) */}
                  <div
                    className={`${
                      compact ? 'w-[4.2rem] h-[4.4rem]' : 'w-[4.8rem] sm:w-[5.5rem] h-[5rem] sm:h-[5.6rem]'
                    } rounded-none border-2 flex items-center justify-center transition-all shadow-xl relative overflow-hidden cursor-pointer ${
                      isTriggering
                        ? 'border-amber-400 ring-4 ring-amber-400/60 bg-gradient-to-b from-amber-950/90 to-slate-900 shadow-[0_0_20px_rgba(251,191,36,0.6)]'
                        : isHidden
                          ? 'bg-gradient-to-br from-zinc-700/90 via-slate-600/85 to-zinc-800/95 border-slate-300/90 ring-1 ring-slate-200/40 shadow-[0_0_12px_rgba(203,213,225,0.35)]'
                          : `bg-slate-900/95 ${getRarityBorder(fairy.rarity)}`
                    }`}
                  >
                    {isHidden && (
                      <div
                        aria-hidden="true"
                        className="absolute inset-0 bg-[linear-gradient(135deg,rgba(255,255,255,0.20)_0%,transparent_48%,rgba(148,163,184,0.24)_100%)] pointer-events-none z-10"
                      />
                    )}
                    <div className="absolute inset-0 bg-gradient-to-b from-white/5 to-transparent pointer-events-none" />

                    <div
                      className={`w-full h-full z-10 transition-transform group-hover:scale-105 flex items-center justify-center ${
                        disabledFairySlot === index
                          ? 'grayscale brightness-50 contrast-125 opacity-60'
                          : isHidden
                            ? 'grayscale contrast-125 brightness-95 opacity-90'
                            : ''
                      }`}
                    >
                      <ArcaneIcon
                        id={displayPortraitId}
                        type="fairy"
                        size={compact ? 'lg' : 'xl'}
                        className="!w-full !h-full"
                      />
                    </div>

                    {/* Sobreposição SVG sem texto quando a fada está selada pelo chefe */}
                    {disabledFairySlot === index && (
                      <svg
                        viewBox="0 0 100 100"
                        preserveAspectRatio="none"
                        aria-hidden="true"
                        className="absolute inset-0 w-full h-full pointer-events-none z-20 opacity-85"
                      >
                        <line x1="8" y1="8" x2="92" y2="92" stroke="#f43f5e" strokeWidth="6" strokeDasharray="10 6" />
                        <line x1="92" y1="8" x2="8" y2="92" stroke="#f43f5e" strokeWidth="6" strokeDasharray="10 6" />
                      </svg>
                    )}

                    {/* Miniatura visual sem texto indicando que está copiando outro espírito */}
                    {isShowingCopy && (
                      <div
                        title={`Copiando ${copiedTarget?.name}`}
                        className="absolute bottom-0.5 right-0.5 z-20 bg-slate-950/90 border border-purple-400/80 p-0.5 pointer-events-none"
                      >
                        <ArcaneIcon id={fairy.id} type="fairy" size="xs" />
                      </div>
                    )}
                  </div>

                  {/* Seção de acúmulo colada abaixo do card: somente o número em cor característica */}
                  {badge?.isCumulative && (
                    <div
                      title={badge.label}
                      className={`w-full -mt-[2px] border-2 border-t-0 text-center ui-num leading-none shadow-md ${
                        compact ? 'py-0.5 px-1' : 'py-1 px-1.5'
                      } ${badge.stripClasses}`}
                    >
                      {badge.shortText}
                    </div>
                  )}
                </div>
              </div>
            );
          }

          return (
            <div
              key={`empty-${index}`}
              ref={(el) => {
                slotRefs.current[index] = el;
              }}
              data-fairy-slot={index}
              onMouseEnter={() => setHoveredSlotIndex(index)}
              onMouseLeave={() => setHoveredSlotIndex((prev) => (prev === index ? null : prev))}
              className={`relative group shrink-0 ${overlapClass} ${
                compact ? 'w-[4.2rem] h-[4.4rem] p-0.5' : 'w-[4.8rem] sm:w-[5.5rem] h-[5rem] sm:h-[5.6rem] p-2'
              } rounded-none border-2 border-dashed border-slate-700 bg-slate-950/60 flex flex-col items-center justify-center text-slate-400 select-none cursor-help hover:border-slate-500 transition-colors`}
            >
              <Sparkles className="w-4 h-4 text-amber-500/35" aria-hidden="true" />
            </div>
          );
        })}
      </div>

      {renderSynergyLinkPortal()}
      {renderScoringPopupsPortal()}
      {renderTooltipPortal()}
    </div>
  );
};
