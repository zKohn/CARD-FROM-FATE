import { useEffect } from 'react';

interface UseKeyboardShortcutsOptions {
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
}

/**
 * Registra atalhos de teclado durante a tela de combate quando nenhum modal está aberto.
 */
export function useKeyboardShortcuts({
  enabled,
  handSize,
  canPlay,
  canDiscard,
  hasSelection,
  onPlayHand,
  onDiscard,
  onToggleSort,
  onClearSelection,
  onToggleCardByIndex
}: UseKeyboardShortcutsOptions): void {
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

      if (e.key === 'Escape') {
        if (hasSelection) {
          e.preventDefault();
          onClearSelection();
        }
        return;
      }

      const num = Number(e.key);
      if (Number.isInteger(num) && num >= 1 && num <= Math.min(8, handSize)) {
        e.preventDefault();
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
    onToggleCardByIndex
  ]);
}
