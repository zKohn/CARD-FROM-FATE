// Biblioteca Vetorial Procedural de Mãos e Gestos Arcanos em SVG (stroke-dashoffset + feGaussianBlur)
// Zero sprites ou imagens externas — 100% <path> vetoriais estilizados de anime/energia pura.
// TypeScript estrito (sem `any`) e seguro para import em Node/tsx.

import { SUIT_VFX_PALETTES } from '../suitPalettes';
import type { ElementSuit, HandGestureType } from '../types';

const SVG_NS = 'http://www.w3.org/2000/svg';

export interface HandGestureVectorSpec {
  gesture: HandGestureType;
  label: string;
  viewSize: number;
  /** Caminhos principais (silhueta da mão/garras). */
  primaryPaths: string[];
  /** Caminhos secundários (linhas de pressão, anel de carga ou faísca estelar). */
  accentPaths: string[];
  /** Posição normalizada (0..1) ao longo do eixo entre jogador (0) e oponente (1). */
  axisT: number;
}

export interface HandGestureInstance {
  group: SVGGElement;
  update: (progress: number) => void;
  destroy: () => void;
}

/** Calcula o ponto exato do gesto sobre o eixo reto entre jogador e oponente. */
export function resolveGestureAxisPoint(
  gesture: HandGestureType,
  origin: { x: number; y: number },
  target: { x: number; y: number }
): { x: number; y: number } {
  const t = HAND_GESTURE_VECTORS[gesture].axisT;
  return {
    x: origin.x + (target.x - origin.x) * t,
    y: origin.y + (target.y - origin.y) * t
  };
}

/** Definições vetoriais puras em espaço normalizado [-100..100] para os 4 gestos arcanos. */
export const HAND_GESTURE_VECTORS: Record<HandGestureType, HandGestureVectorSpec> = {
  crushingHand: {
    gesture: 'crushingHand',
    label: 'Mão Esmagadora',
    viewSize: 200,
    axisT: 0.66,
    primaryPaths: [
      // Arco do dorso da mão + 5 dedos curvados descendo para esmagar o alvo
      'M -66 -46 C -48 -88 48 -88 66 -46',
      'M -62 -44 C -74 -4 -66 36 -42 62',
      'M -34 -64 C -40 -14 -34 34 -18 76',
      'M 0 -72 C -2 -16 2 36 0 84',
      'M 34 -64 C 40 -14 34 34 18 76',
      'M 62 -44 C 74 -4 66 36 42 62'
    ],
    accentPaths: [
      // Linhas de pressão esmagadora convergindo no centro
      'M -92 -12 L -56 -2',
      'M 92 -12 L 56 -2',
      'M -84 44 L -48 28',
      'M 84 44 L 48 28',
      'M -44 86 Q 0 56 44 86'
    ]
  },
  beamPalm: {
    gesture: 'beamPalm',
    label: 'Palma Disparando Energia',
    viewSize: 200,
    axisT: 0.34,
    primaryPaths: [
      // Contorno de palma aberta estendida para frente
      'M -48 56 C -54 12 -46 -18 -24 -26 L -48 -76',
      'M -18 -30 L -22 -88',
      'M 4 -32 L 10 -90',
      'M 24 -24 L 44 -76',
      'M 36 -4 L 74 -34',
      'M -48 56 C -16 74 34 66 48 22 C 52 6 44 -6 36 -4'
    ],
    accentPaths: [
      // Anel de carga de energia no centro da palma
      'M -24 10 A 24 24 0 1 0 24 10 A 24 24 0 1 0 -24 10',
      'M -44 10 A 44 44 0 1 0 44 10 A 44 44 0 1 0 -44 10',
      'M 0 -20 L 0 40 M -30 10 L 30 10'
    ]
  },
  snapFingers: {
    gesture: 'snapFingers',
    label: 'Estalo Arcano',
    viewSize: 200,
    axisT: 0.5,
    primaryPaths: [
      // Polegar + dedo médio em posição de estalo
      'M -52 54 C -36 16 -8 -8 18 -18',
      'M 18 -18 C 36 -24 44 -4 26 12 C 8 28 -16 32 -32 48',
      'M 14 -24 C 24 -56 48 -72 64 -58',
      'M -12 -14 C -24 -44 -14 -72 6 -74'
    ],
    accentPaths: [
      // Faísca estelar de 4 pontas explodindo exatamente no ponto do estalo
      'M 18 -18 L 18 -96 M 18 -18 L 96 -18 M 18 -18 L 18 60 M 18 -18 L -60 -18',
      'M 18 -18 L 62 -62 M 18 -18 L 62 26 M 18 -18 L -26 26 M 18 -18 L -26 -62'
    ]
  },
  shadowClaw: {
    gesture: 'shadowClaw',
    label: 'Garras Sombrias',
    viewSize: 200,
    axisT: 0.62,
    primaryPaths: [
      // 4 cortes diagonais paralelos rasgando a tela com curvatura afiada
      'M -96 -62 Q -12 -36 82 28',
      'M -92 -28 Q -4 -4 94 58',
      'M -88 8 Q 4 28 96 86',
      'M -74 42 Q 6 58 84 102'
    ],
    accentPaths: [
      // Pontas de rasgo e fagulhas de ruptura
      'M -84 -45 L -62 -36',
      'M 64 16 L 94 34',
      'M 72 48 L 104 68',
      'M -70 22 L -46 30'
    ]
  }
};

let gestureSeq = 0;

/**
 * Cria um gesto de mão arcano em SVG com revelação progressiva via stroke-dashoffset
 * e aura luminosa via <feGaussianBlur>.
 */
export function createHandGesture(
  gesture: HandGestureType,
  suit: ElementSuit,
  cx: number,
  cy: number,
  scalePx: number
): HandGestureInstance | null {
  if (typeof document === 'undefined') return null;

  const spec = HAND_GESTURE_VECTORS[gesture];
  const palette = SUIT_VFX_PALETTES[suit];
  const uid = `vfx-hand-${++gestureSeq}`;

  const root = document.createElementNS(SVG_NS, 'g');
  root.setAttribute('transform', `translate(${cx.toFixed(1)}, ${cy.toFixed(1)})`);
  root.setAttribute('opacity', '0');

  const defs = document.createElementNS(SVG_NS, 'defs');
  const filter = document.createElementNS(SVG_NS, 'filter');
  filter.setAttribute('id', `${uid}-glow`);
  filter.setAttribute('x', '-45%');
  filter.setAttribute('y', '-45%');
  filter.setAttribute('width', '190%');
  filter.setAttribute('height', '190%');
  const blur = document.createElementNS(SVG_NS, 'feGaussianBlur');
  blur.setAttribute('stdDeviation', '4.2');
  blur.setAttribute('result', 'blurOut');
  const merge = document.createElementNS(SVG_NS, 'feMerge');
  const n1 = document.createElementNS(SVG_NS, 'feMergeNode');
  n1.setAttribute('in', 'blurOut');
  const n2 = document.createElementNS(SVG_NS, 'feMergeNode');
  n2.setAttribute('in', 'SourceGraphic');
  merge.appendChild(n1);
  merge.appendChild(n2);
  filter.appendChild(blur);
  filter.appendChild(merge);
  defs.appendChild(filter);
  root.appendChild(defs);

  const inner = document.createElementNS(SVG_NS, 'g');
  inner.setAttribute('filter', `url(#${uid}-glow)`);
  root.appendChild(inner);

  const scaleFactor = scalePx / spec.viewSize;
  const animatedStrokes: Array<{ el: SVGPathElement; length: number; delay: number }> = [];

  const appendPaths = (paths: string[], isAccent: boolean) => {
    paths.forEach((d, idx) => {
      const p = document.createElementNS(SVG_NS, 'path');
      p.setAttribute('d', d);
      p.setAttribute('fill', 'none');
      p.setAttribute('stroke', isAccent ? palette.core : palette.primary);
      p.setAttribute('stroke-width', isAccent ? '3.2' : '4.8');
      p.setAttribute('stroke-linecap', 'round');
      p.setAttribute('stroke-linejoin', 'round');
      const approxLen = 260;
      p.setAttribute('stroke-dasharray', String(approxLen));
      p.setAttribute('stroke-dashoffset', String(approxLen));
      inner.appendChild(p);
      animatedStrokes.push({
        el: p,
        length: approxLen,
        delay: isAccent ? 0.28 + idx * 0.03 : idx * 0.04
      });
    });
  };

  appendPaths(spec.primaryPaths, false);
  appendPaths(spec.accentPaths, true);

  return {
    group: root,
    update(progress: number) {
      // Revela via stroke-dashoffset (0..0.55), acentua no pico (0.55..0.78), desaparece (0.78..1.0)
      const alpha =
        progress < 0.14
          ? progress / 0.14
          : progress > 0.78
            ? Math.max(0, (1 - progress) / 0.22)
            : 0.96;

      let dynScale = scaleFactor;
      if (gesture === 'crushingHand') {
        const squeeze = progress > 0.48 ? 1 - (progress - 0.48) * 0.42 : 1.18 - progress * 0.36;
        dynScale = scaleFactor * Math.max(0.62, squeeze);
      } else if (gesture === 'snapFingers') {
        const burst = progress > 0.45 ? 1 + (progress - 0.45) * 0.55 : 0.95;
        dynScale = scaleFactor * burst;
      }

      root.setAttribute('opacity', alpha.toFixed(3));
      inner.setAttribute('transform', `scale(${dynScale.toFixed(3)})`);

      for (const s of animatedStrokes) {
        const localT = Math.max(0, Math.min(1, (progress - s.delay) / 0.36));
        const eased = 1 - Math.pow(1 - localT, 3);
        s.el.setAttribute('stroke-dashoffset', (s.length * (1 - eased)).toFixed(1));
      }
    },
    destroy() {
      root.remove();
    }
  };
}
