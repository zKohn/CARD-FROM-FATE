import { useEffect, useRef, useState } from 'react';

export interface UseKeyboardShortcutsOptions {
  enabled: boolean;
  handSize: number;
  canPlay: boolean;
  canDiscard: boolean;
  hasSelection: boolean;
  onPlayHand: () => void;
  onDiscard: () => void;
  onToggleSort: () => void;
  onClearSelection: () => void;
  onToggleCardByIndex: (index: number) => void;
  onToggleGrimoire?: () => void;
  onToggleSpeed?: () => void;
  onToggleFullscreen?: () => void;
}

export interface ControlShortcutsState {
  /** Índice da carta atualmente focada via setas ou Gamepad (null quando inativo). */
  focusedCardIndex: number | null;
  /** True quando um controle Gamepad está conectado e ativo. */
  gamepadConnected: boolean;
}

/**
 * Registra atalhos completos de Teclado e Gamepad (Steam/Desktop ready) na arena de combate:
 * - Teclado: 1–9 (alterna carta), Setas Esq/Dir (navega cartas), Seta Cima/X (seleciona carta focada),
 *   Espaço/Enter (Jogar Mão), D/Backspace (Descartar), S (Ordenar), G (Grimório), Tab (Velocidade 1x/2x),
 *   F (Tela Cheia), Esc (Limpar seleção).
 * - Gamepad API: D-Pad / Stick Esq (navegar), A (selecionar carta), X (Jogar Mão), Y (Descartar),
 *   B (Limpar), LB (Ordenar), RB (Velocidade 1x/2x), Start (Grimório).
 */
export function useKeyboardShortcuts(options: UseKeyboardShortcutsOptions): ControlShortcutsState {
  const {
    enabled,
    handSize,
    canPlay,
    canDiscard,
    hasSelection,
    onPlayHand,
    onDiscard,
    onToggleSort,
    onClearSelection,
    onToggleCardByIndex,
    onToggleGrimoire,
    onToggleSpeed,
    onToggleFullscreen
  } = options;

  const [focusedCardIndex, setFocusedCardIndex] = useState<number | null>(null);
  const [gamepadConnected, setGamepadConnected] = useState(false);

  // Refs sempre atualizadas para o polling do Gamepad (evita recriar RAF a cada render)
  const optsRef = useRef(options);
  optsRef.current = options;
  const focusRef = useRef<number | null>(focusedCardIndex);
  focusRef.current = focusedCardIndex;

  // Mantém o cursor dentro do tamanho atual da mão
  useEffect(() => {
    if (handSize <= 0) {
      setFocusedCardIndex(null);
      return;
    }
    setFocusedCardIndex((prev) => (prev !== null ? Math.min(prev, handSize - 1) : null));
  }, [handSize]);

  // Atalhos completos de Teclado
  useEffect(() => {
    if (!enabled) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }

      if (e.ctrlKey || e.metaKey || e.altKey) return;

      if (e.key === 'ArrowLeft' && handSize > 0) {
        e.preventDefault();
        setFocusedCardIndex((prev) => (prev === null ? handSize - 1 : (prev - 1 + handSize) % handSize));
        return;
      }

      if (e.key === 'ArrowRight' && handSize > 0) {
        e.preventDefault();
        setFocusedCardIndex((prev) => (prev === null ? 0 : (prev + 1) % handSize));
        return;
      }

      if ((e.key === 'ArrowUp' || e.key === 'x' || e.key === 'X') && handSize > 0) {
        e.preventDefault();
        const idx = focusRef.current ?? 0;
        setFocusedCardIndex(idx);
        onToggleCardByIndex(idx);
        return;
      }

      if (e.key === ' ' || e.key === 'Enter') {
        if (
          target &&
          (target.tagName === 'BUTTON' ||
            target.tagName === 'A' ||
            target.getAttribute('role') === 'button') &&
          target.matches(':focus-visible')
        ) {
          return;
        }
        if (canPlay) {
          e.preventDefault();
          onPlayHand();
        }
        return;
      }

      if (e.key === 'd' || e.key === 'D' || e.key === 'Backspace') {
        if (canDiscard) {
          e.preventDefault();
          onDiscard();
        }
        return;
      }

      if (e.key === 's' || e.key === 'S') {
        e.preventDefault();
        onToggleSort();
        return;
      }

      if (e.key === 'g' || e.key === 'G') {
        if (onToggleGrimoire) {
          e.preventDefault();
          onToggleGrimoire();
        }
        return;
      }

      if (e.key === 'Tab') {
        if (onToggleSpeed) {
          e.preventDefault();
          onToggleSpeed();
        }
        return;
      }

      if (e.key === 'f' || e.key === 'F') {
        if (onToggleFullscreen) {
          e.preventDefault();
          onToggleFullscreen();
        }
        return;
      }

      if (e.key === 'Escape') {
        if (hasSelection) {
          e.preventDefault();
          onClearSelection();
        }
        setFocusedCardIndex(null);
        return;
      }

      const num = Number(e.key);
      if (Number.isInteger(num) && num >= 1 && num <= Math.min(9, handSize)) {
        e.preventDefault();
        setFocusedCardIndex(num - 1);
        onToggleCardByIndex(num - 1);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    enabled,
    handSize,
    canPlay,
    canDiscard,
    hasSelection,
    onPlayHand,
    onDiscard,
    onToggleSort,
    onClearSelection,
    onToggleCardByIndex,
    onToggleGrimoire,
    onToggleSpeed,
    onToggleFullscreen
  ]);

  // Suporte a Gamepad API (polling só roda quando há controle conectado — zero custo ocioso)
  useEffect(() => {
    if (typeof window === 'undefined' || typeof navigator === 'undefined') return;

    const checkConnected = () => {
      const pads = typeof navigator.getGamepads === 'function' ? navigator.getGamepads() : [];
      const active = Array.from(pads).some((p) => Boolean(p && p.connected));
      setGamepadConnected(active);
    };

    checkConnected();
    window.addEventListener('gamepadconnected', checkConnected);
    window.addEventListener('gamepaddisconnected', checkConnected);
    return () => {
      window.removeEventListener('gamepadconnected', checkConnected);
      window.removeEventListener('gamepaddisconnected', checkConnected);
    };
  }, []);

  useEffect(() => {
    if (!gamepadConnected || typeof navigator === 'undefined' || typeof navigator.getGamepads !== 'function') {
      return;
    }

    let rafId = 0;
    const prevButtons: boolean[] = [];
    let lastAxisMoveAt = 0;

    const poll = (now: number) => {
      const pads = navigator.getGamepads();
      const pad = Array.from(pads).find((p) => Boolean(p && p.connected));
      const cur = optsRef.current;

      if (pad && cur.enabled) {
        const pressed = (idx: number): boolean => {
          const down = Boolean(pad.buttons[idx]?.pressed);
          const wasDown = Boolean(prevButtons[idx]);
          prevButtons[idx] = down;
          return down && !wasDown;
        };

        // Navegação na mão via D-Pad (14=Esq, 15=Dir) ou Analógico Esquerdo (axis 0)
        const dpadLeft = pressed(14);
        const dpadRight = pressed(15);
        const axisX = pad.axes[0] ?? 0;
        let moveDir = 0;
        if (dpadLeft) moveDir = -1;
        else if (dpadRight) moveDir = 1;
        else if (Math.abs(axisX) > 0.6 && now - lastAxisMoveAt > 190) {
          moveDir = axisX < 0 ? -1 : 1;
          lastAxisMoveAt = now;
        }

        if (moveDir !== 0 && cur.handSize > 0) {
          setFocusedCardIndex((prev) => {
            const base = prev === null ? (moveDir > 0 ? -1 : 0) : prev;
            return (base + moveDir + cur.handSize) % cur.handSize;
          });
        }

        // A (0): alterna carta focada
        if (pressed(0) && cur.handSize > 0) {
          const idx = focusRef.current ?? 0;
          setFocusedCardIndex(idx);
          cur.onToggleCardByIndex(idx);
        }
        // B (1): limpar seleção
        if (pressed(1) && cur.hasSelection) {
          cur.onClearSelection();
        }
        // X (2): jogar mão
        if (pressed(2) && cur.canPlay) {
          cur.onPlayHand();
        }
        // Y (3): descartar
        if (pressed(3) && cur.canDiscard) {
          cur.onDiscard();
        }
        // LB (4): ordenar cartas
        if (pressed(4)) {
          cur.onToggleSort();
        }
        // RB (5): alternar velocidade 1x/2x
        if (pressed(5)) {
          cur.onToggleSpeed?.();
        }
        // Start (9): abrir/fechar Grimório
        if (pressed(9)) {
          cur.onToggleGrimoire?.();
        }
      }

      rafId = requestAnimationFrame(poll);
    };

    rafId = requestAnimationFrame(poll);
    return () => cancelAnimationFrame(rafId);
  }, [gamepadConnected]);

  return { focusedCardIndex, gamepadConnected };
}
