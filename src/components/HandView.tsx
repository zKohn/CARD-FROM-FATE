import React, { useLayoutEffect, useRef, useState } from 'react';
import { BossModifier, Card, CardSkinId } from '../types';
import { CardView } from './CardView';
import { sounds } from '../audio/soundSystem';
import { isCardSilencedByModifier } from '../utils/combatModifiers';

interface HandViewProps {
  hand: Card[];
  selectedCardIds: string[];
  scoringCardIds?: string[];
  onToggleCard: (cardId: string) => void;
  disabled?: boolean;
  onReorderHand?: (newHand: Card[]) => void;
  deckRef?: React.RefObject<HTMLDivElement>;
  silencedSuit?: Card['suit'];
  bossModifier?: BossModifier;
  faceDownCardIds?: string[];
  forcedCardId?: string | null;
  compact?: boolean;
  cardSkin?: CardSkinId;
  discardingCardIds?: string[];
  focusedCardIndex?: number | null;
}

interface LiveDragState {
  cardId: string;
  origIndex: number;
  targetIndex: number;
  deltaX: number;
  deltaY: number;
  stride: number;
}

export const HandView: React.FC<HandViewProps> = ({
  hand,
  selectedCardIds,
  scoringCardIds,
  onToggleCard,
  disabled = false,
  onReorderHand,
  deckRef,
  silencedSuit,
  bossModifier,
  faceDownCardIds,
  forcedCardId = null,
  compact = false,
  cardSkin = 'classic',
  discardingCardIds = [],
  focusedCardIndex = null
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const prevRectsRef = useRef<Map<string, { left: number; top: number }>>(new Map());
  const skipNextFlipRef = useRef<boolean>(false);

  // Estado do arrasto fluido em tempo real (Sem teleporte)
  const [liveDrag, setLiveDrag] = useState<LiveDragState | null>(null);

  const dragRef = useRef<{
    cardId: string;
    origIndex: number;
    startX: number;
    startY: number;
    isDragging: boolean;
    targetIndex: number;
    stride: number;
    slotCenters: number[];
  } | null>(null);

  // FLIP (First, Last, Invert, Play) Animation Engine para compras do baralho ou ordenação por botões (Valor/Naipe)
  useLayoutEffect(() => {
    if (!containerRef.current) return;

    if (skipNextFlipRef.current) {
      skipNextFlipRef.current = false;
      // Atualiza apenas os retângulos de referência para evitar salto
      const nextRects = new Map<string, { left: number; top: number }>();
      const cardElements = containerRef.current.querySelectorAll<HTMLElement>('[data-card-id]');
      cardElements.forEach((el) => {
        const id = el.getAttribute('data-card-id');
        if (id) {
          const r = el.getBoundingClientRect();
          nextRects.set(id, { left: r.left, top: r.top });
        }
      });
      prevRectsRef.current = nextRects;
      return;
    }

    const cardElements = containerRef.current.querySelectorAll<HTMLElement>('[data-card-id]');
    const deckEl = deckRef?.current;
    const deckRect = deckEl ? deckEl.getBoundingClientRect() : null;

    let newCardDrawIndex = 0;
    const nextRects = new Map<string, { left: number; top: number }>();

    cardElements.forEach((el) => {
      const cardId = el.getAttribute('data-card-id');
      if (!cardId) return;

      const currentRect = el.getBoundingClientRect();
      nextRects.set(cardId, { left: currentRect.left, top: currentRect.top });

      const prevPos = prevRectsRef.current.get(cardId);

      if (prevPos) {
        // Carta já existia na mão e foi reordenada (ex: botões VALOR ou NAIPE)
        const deltaX = prevPos.left - currentRect.left;
        const deltaY = prevPos.top - currentRect.top;

        if (Math.abs(deltaX) > 1 || Math.abs(deltaY) > 1) {
          el.style.transform = `translate(${deltaX}px, ${deltaY}px)`;
          el.style.transition = 'none';

          requestAnimationFrame(() => {
            el.style.transition = 'transform 260ms cubic-bezier(0.2, 0.8, 0.2, 1)';
            el.style.transform = '';
          });
        }
      } else if (deckRect) {
        // CARTA NOVA COMPRADA DO BARALHO!
        const deltaX = deckRect.left - currentRect.left;
        const deltaY = deckRect.top - currentRect.top;
        const drawDelay = newCardDrawIndex * 75;
        newCardDrawIndex++;

        el.style.transform = `translate(${deltaX}px, ${deltaY}px) scale(0.65) rotate(18deg)`;
        el.style.opacity = '0';
        el.style.transition = 'none';

        setTimeout(() => {
          el.style.transition = 'transform 440ms cubic-bezier(0.16, 1, 0.3, 1), opacity 280ms ease-out';
          el.style.transform = '';
          el.style.opacity = '1';
          sounds.playCardHover();
        }, drawDelay + 25);
      }
    });

    prevRectsRef.current = nextRects;
  }, [hand, deckRef]);

  // Manipulador de Pointer Down: Atende clique imediato e prepara arrasto contínuo fluido
  const handleCardPointerDown = (e: React.PointerEvent, cardId: string, index: number) => {
    if (disabled || e.button !== 0) return;

    let stride = 96;
    let slotCenters: number[] = [];

    if (containerRef.current) {
      const cardEls = Array.from(
        containerRef.current.querySelectorAll<HTMLElement>('[data-card-id]')
      );
      if (cardEls.length > 1) {
        const r0 = cardEls[0].getBoundingClientRect();
        const r1 = cardEls[1].getBoundingClientRect();
        stride = Math.abs(r1.left - r0.left) || 96;
      }
      slotCenters = cardEls.map((el) => {
        const r = el.getBoundingClientRect();
        return r.left + r.width / 2;
      });
    }

    dragRef.current = {
      cardId,
      origIndex: index,
      startX: e.clientX,
      startY: e.clientY,
      isDragging: false,
      targetIndex: index,
      stride,
      slotCenters
    };

    const onWindowPointerMove = (moveEv: PointerEvent) => {
      if (!dragRef.current) return;
      const { startX, startY, origIndex, slotCenters: centers, stride: cardStride } = dragRef.current;
      const dx = moveEv.clientX - startX;
      const dy = moveEv.clientY - startY;

      if (!dragRef.current.isDragging) {
        if (Math.hypot(dx, dy) > 5) {
          dragRef.current.isDragging = true;
        } else {
          return;
        }
      }

      // Encontra qual slot o cursor está mais próximo (com histerese suave)
      let closestIndex = origIndex;
      if (centers && centers.length > 0) {
        let minDiff = Infinity;
        for (let i = 0; i < centers.length; i++) {
          const diff = Math.abs(moveEv.clientX - centers[i]);
          if (diff < minDiff) {
            minDiff = diff;
            closestIndex = i;
          }
        }
      }

      if (closestIndex !== dragRef.current.targetIndex) {
        dragRef.current.targetIndex = closestIndex;
        sounds.playCardHover();
      }

      setLiveDrag({
        cardId,
        origIndex,
        targetIndex: closestIndex,
        deltaX: dx,
        deltaY: dy,
        stride: cardStride
      });
    };

    const onWindowPointerUp = () => {
      window.removeEventListener('pointermove', onWindowPointerMove);
      window.removeEventListener('pointerup', onWindowPointerUp);
      window.removeEventListener('pointercancel', onWindowPointerUp);

      if (!dragRef.current) return;
      const { isDragging, origIndex, targetIndex } = dragRef.current;
      dragRef.current = null;

      if (!isDragging) {
        // CLIQUE SIMPLES CONFIRMADO: Seleciona ou remove da mão selecionada
        sounds.playCardSelect();
        onToggleCard(cardId);
      } else {
        // ARRASTO CONCLUÍDO: Se o slot foi alterado, aplica a nova ordem à mão
        setLiveDrag(null);
        if (targetIndex !== origIndex && onReorderHand) {
          skipNextFlipRef.current = true;
          const newHand = [...hand];
          const [movedCard] = newHand.splice(origIndex, 1);
          newHand.splice(targetIndex, 0, movedCard);
          sounds.playCardSelect();
          onReorderHand(newHand);
        }
      }
    };

    window.addEventListener('pointermove', onWindowPointerMove);
    window.addEventListener('pointerup', onWindowPointerUp);
    window.addEventListener('pointercancel', onWindowPointerUp);
  };

  return (
    <div
      ref={containerRef}
      className={`flex items-center justify-center px-1 max-w-5xl select-none overflow-visible ${
        compact ? 'flex-nowrap gap-1.5 pt-2 pb-1' : 'flex-wrap sm:flex-nowrap gap-1 sm:gap-2 pt-6 pb-2'
      }`}
    >
      {hand.map((card, index) => {
        const selectionIndex = selectedCardIds.indexOf(card.id);
        const isSelected = selectionIndex !== -1;
        const order = isSelected ? selectionIndex + 1 : null;
        const isScoring = isSelected
          ? scoringCardIds && scoringCardIds.length > 0
            ? scoringCardIds.includes(card.id)
            : true
          : true;

        const offset = index - (hand.length - 1) / 2;
        const rotateDeg = offset * (compact ? 1.5 : 2.2);
        const arcTranslateY = Math.abs(offset) * (compact ? 1.6 : 2.5);
        const compactOverlapClass = '';

        const isThisBeingDragged = liveDrag?.cardId === card.id;
        const isBeingDiscarded = discardingCardIds.includes(card.id);

        // Deslocamento suave das outras cartas para abrir espaço (GPU transform contínuo)
        let shiftX = 0;
        if (liveDrag && !isThisBeingDragged) {
          const { origIndex, targetIndex, stride } = liveDrag;
          if (origIndex < targetIndex) {
            // Arrastando para a direita: cartas intermediárias deslizam para a esquerda
            if (index > origIndex && index <= targetIndex) {
              shiftX = -stride;
            }
          } else if (origIndex > targetIndex) {
            // Arrastando para a esquerda: cartas intermediárias deslizam para a direita
            if (index >= targetIndex && index < origIndex) {
              shiftX = stride;
            }
          }
        }

        const dragTilt = isThisBeingDragged
          ? Math.max(-8, Math.min(8, liveDrag.deltaX * 0.05))
          : 0;

        return (
          <div
            key={card.id}
            data-card-id={card.id}
            data-card-index={index}
            role="button"
            tabIndex={disabled ? -1 : 0}
            aria-pressed={isSelected}
            aria-label={
              card.isJokerCard
                ? `Coringa Arcano, valor ${card.value + (card.bonusDamage || 0)}${isSelected ? ', selecionada' : ''}`
                : `Carta ${card.rank} (${card.suit}), valor ${card.value + (card.bonusDamage || 0)}${isSelected ? ', selecionada' : ''}`
            }
            draggable={false}
            onPointerDown={(e) => handleCardPointerDown(e, card.id, index)}
            onKeyDown={(e) => {
              if (!disabled && e.currentTarget.matches(':focus-visible') && (e.key === 'Enter' || e.key === ' ')) {
                e.preventDefault();
                sounds.playCardSelect();
                onToggleCard(card.id);
              }
            }}
            className={`relative overflow-visible select-none touch-none will-change-transform ${compactOverlapClass} ${
              isBeingDiscarded
                ? 'animate-card-discard pointer-events-none z-40'
                : isThisBeingDragged
                  ? 'z-50 cursor-grabbing'
                  : focusedCardIndex === index
                    ? 'z-30 cursor-grab ring-2 ring-amber-400 ring-offset-2 ring-offset-slate-950'
                    : 'cursor-grab hover:z-20'
            }`}
          >
            {/* Camada do leque da mão com abertura fluida de espaço */}
            <div
              className="will-change-transform overflow-visible pointer-events-auto"
              style={
                isThisBeingDragged
                  ? {
                      transform: `translate(${liveDrag.deltaX}px, ${liveDrag.deltaY - 24}px) scale(1.08) rotate(${dragTilt}deg)`,
                      transition: 'none',
                      filter: 'drop-shadow(0 15px 25px rgba(0,0,0,0.85)) brightness(1.1)'
                    }
                  : {
                      transform: `rotate(${rotateDeg}deg) translateY(${arcTranslateY}px) translateX(${shiftX}px)`,
                      transition: liveDrag ? 'transform 220ms cubic-bezier(0.2, 0.8, 0.2, 1)' : 'none'
                    }
              }
            >
              <CardView
                card={card}
                isSelected={isSelected}
                isScoring={isScoring}
                selectionOrder={order}
                disabled={disabled}
                disableTooltip={liveDrag !== null}
                compact={compact}
                isSilenced={
                  isCardSilencedByModifier(card, bossModifier) ||
                  Boolean(silencedSuit && !card.isJokerCard && card.suit === silencedSuit)
                }
                isFaceDown={Boolean(faceDownCardIds?.includes(card.id))}
                isForced={forcedCardId === card.id}
                cardSkin={cardSkin}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
};
