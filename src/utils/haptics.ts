// Feedback Tátil (Vibração Leve em Dispositivos Móveis via Vibration API) — Card From Fate
// Fallback silencioso em iOS Safari / desktop onde navigator.vibrate não existe.

export type HapticPatternKind = 'tap' | 'cast' | 'heavy' | 'joker' | 'damage' | 'victory';

let hapticsEnabledFlag = true;

export function setHapticsEnabled(enabled: boolean): void {
  hapticsEnabledFlag = Boolean(enabled);
}

export function isHapticsEnabled(): boolean {
  return hapticsEnabledFlag;
}

const PATTERNS: Record<HapticPatternKind, number | number[]> = {
  tap: 10,
  cast: 18,
  heavy: [24, 30, 42],
  joker: [20, 40, 35, 35, 55],
  damage: [30, 25, 20],
  victory: [18, 35, 22, 35, 48]
};

export function triggerHaptic(kind: HapticPatternKind): boolean {
  if (!hapticsEnabledFlag) return false;
  if (typeof navigator === 'undefined' || typeof navigator.vibrate !== 'function') return false;
  try {
    return Boolean(navigator.vibrate(PATTERNS[kind]));
  } catch {
    // Ignora bloqueios de permissão ou navegadores restritos
    return false;
  }
}
