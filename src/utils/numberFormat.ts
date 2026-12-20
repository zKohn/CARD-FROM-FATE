/**
 * Formata valores numéricos do jogo no padrão Balatro:
 * - Abaixo de 1.000.000: inteiro exato ou até 1 casa decimal (para multiplicadores como x1.5).
 * - A partir de 1.000.000: notação científica compacta sem '+' (ex: 1e6, 1.25e6, 4.82e9).
 */
export function formatGameNumber(value: number | undefined | null): string {
  const num = Number(value ?? 0);
  if (!Number.isFinite(num)) return '0';

  const abs = Math.abs(num);
  if (abs >= 1_000_000) {
    const exp = num.toExponential(2);
    return exp.replace(/(\.\d*?[1-9])0+e\+?/, '$1e').replace(/\.0+e\+?/, 'e').replace('e+', 'e');
  }

  if (Math.abs(num - Math.round(num)) < 1e-6) {
    return String(Math.round(num));
  }
  return num.toFixed(1).replace(/\.0$/, '');
}
