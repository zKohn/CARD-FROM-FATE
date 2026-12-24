// Gerador Procedural de Círculos Mágicos e Runas em SVG (Zero imagens externas)
// Gera 2–4 anéis concêntricos com stroke-dasharray distintos, polígonos inscritos e glifos geométricos.
// TypeScript estrito (sem `any`) e seguro para import em Node/tsx.

import { SUIT_VFX_PALETTES } from '../suitPalettes';
import type { ElementSuit } from '../types';

const SVG_NS = 'http://www.w3.org/2000/svg';

export interface MagicCircleRingSpec {
  radius: number;
  dashArray: string;
  strokeWidth: number;
  direction: 1 | -1;
  speedRadPerSec: number;
  color: string;
}

export interface MagicCircleGeometry {
  suit: ElementSuit;
  outerRadius: number;
  rings: MagicCircleRingSpec[];
  polygonPaths: string[];
  runeGlyphPaths: Array<{ x: number; y: number; angleDeg: number; d: string }>;
}

export interface MagicCircleInstance {
  group: SVGGElement;
  ringGroups: Array<{ el: SVGGElement; direction: 1 | -1; speed: number }>;
  runePaths: SVGPathElement[];
  update: (progress: number, elapsedSec: number) => void;
  destroy: () => void;
}

/** Gera um polígono regular inscrito como path SVG. */
function buildPolygonPath(radius: number, sides: number, rotationRad = 0): string {
  let d = '';
  for (let i = 0; i < sides; i++) {
    const ang = rotationRad + (i / sides) * Math.PI * 2;
    const x = Math.cos(ang) * radius;
    const y = Math.sin(ang) * radius;
    d += i === 0 ? `M ${x.toFixed(1)} ${y.toFixed(1)}` : ` L ${x.toFixed(1)} ${y.toFixed(1)}`;
  }
  return `${d} Z`;
}

/** Gera um glifo rúnico geométrico determinístico em coordenadas locais [-s..s]. */
function buildAlgorithmicRunePath(seed: number, s: number): string {
  const variant = seed % 6;
  if (variant === 0) {
    return `M 0 ${-s} L 0 ${s} M ${-s * 0.7} ${-s * 0.3} L 0 ${-s} L ${s * 0.7} ${-s * 0.3} M ${-s * 0.5} ${s * 0.4} L ${s * 0.5} ${s * 0.4}`;
  }
  if (variant === 1) {
    return `M ${-s * 0.65} ${-s} L ${s * 0.65} 0 L ${-s * 0.65} ${s} M 0 ${-s} L 0 ${s}`;
  }
  if (variant === 2) {
    return `M 0 ${-s} L ${s * 0.7} 0 L 0 ${s} L ${-s * 0.7} 0 Z M 0 ${-s * 0.55} L 0 ${s * 0.55}`;
  }
  if (variant === 3) {
    return `M ${-s * 0.6} ${-s} L ${s * 0.6} ${s} M ${s * 0.6} ${-s} L ${-s * 0.6} ${s} M ${-s * 0.75} 0 L ${s * 0.75} 0`;
  }
  if (variant === 4) {
    return `M ${-s * 0.6} ${s} L 0 ${-s} L ${s * 0.6} ${s} M ${-s * 0.45} ${s * 0.2} L ${s * 0.45} ${s * 0.2}`;
  }
  return `M 0 ${-s} L ${s * 0.7} ${-s * 0.25} L 0 ${s * 0.25} L ${-s * 0.7} ${s} M ${-s * 0.5} ${-s * 0.45} L ${s * 0.5} ${s * 0.45}`;
}

/** Calcula toda a geometria procedural do círculo mágico (puro, testável em Node sem DOM). */
export function describeMagicCircleGeometry(
  suit: ElementSuit,
  radius: number,
  complexity = 3
): MagicCircleGeometry {
  const palette = SUIT_VFX_PALETTES[suit];
  const clampedComplexity = Math.max(1, Math.min(4, Math.round(complexity)));
  const ringCount = Math.max(2, Math.min(4, Math.max(palette.runeRings, clampedComplexity)));
  const dashPatterns = ['none', '14 7 4 7', '8 6', '22 6 3 6'];

  const rings: MagicCircleRingSpec[] = [];
  for (let i = 0; i < ringCount; i++) {
    const ratio = 1 - i * (0.58 / Math.max(1, ringCount - 1));
    rings.push({
      radius: Math.max(12, radius * ratio),
      dashArray: dashPatterns[i % dashPatterns.length],
      strokeWidth: i === 0 ? 3 : i === ringCount - 1 ? 1.8 : 2.2,
      direction: i % 2 === 0 ? 1 : -1,
      speedRadPerSec: (1.15 + i * 0.55) * (0.85 + clampedComplexity * 0.1),
      color: i % 2 === 0 ? palette.primary : palette.core
    });
  }

  // Polígonos inscritos (triângulos duplos / hexagrama / octagrama)
  const sides = palette.runeSides;
  const polyRadius = radius * 0.76;
  const polygonPaths: string[] = [buildPolygonPath(polyRadius, sides, -Math.PI / 2)];
  if (clampedComplexity >= 2) {
    polygonPaths.push(buildPolygonPath(polyRadius, sides, -Math.PI / 2 + Math.PI / sides));
  }
  if (clampedComplexity >= 4) {
    polygonPaths.push(buildPolygonPath(polyRadius * 0.54, sides, 0));
  }

  // Glifos rúnicos geométricos gerados algoritmicamente ao longo da circunferência
  const glyphCount = 6 + clampedComplexity * 2;
  const glyphRingR = radius * 0.88;
  const glyphSize = Math.max(5, radius * 0.085);
  const runeGlyphPaths: Array<{ x: number; y: number; angleDeg: number; d: string }> = [];
  for (let i = 0; i < glyphCount; i++) {
    const ang = (i / glyphCount) * Math.PI * 2;
    runeGlyphPaths.push({
      x: Math.cos(ang) * glyphRingR,
      y: Math.sin(ang) * glyphRingR,
      angleDeg: (ang * 180) / Math.PI + 90,
      d: buildAlgorithmicRunePath(i + sides, glyphSize)
    });
  }

  return {
    suit,
    outerRadius: radius,
    rings,
    polygonPaths,
    runeGlyphPaths
  };
}

let magicCircleSeq = 0;

/**
 * Cria um círculo mágico procedural completo em SVG com anéis em rotação oposta,
 * polígonos inscritos e glifos rúnicos que acendem em sequência e colapsam no disparo.
 */
export function createMagicCircle(
  suit: ElementSuit,
  radius: number,
  complexity = 3,
  cx = 0,
  cy = 0
): MagicCircleInstance | null {
  if (typeof document === 'undefined') return null;

  const geom = describeMagicCircleGeometry(suit, radius, complexity);
  const palette = SUIT_VFX_PALETTES[suit];
  const uid = `vfx-mc-${++magicCircleSeq}`;

  const root = document.createElementNS(SVG_NS, 'g');
  root.setAttribute('transform', `translate(${cx.toFixed(1)}, ${cy.toFixed(1)})`);
  root.setAttribute('opacity', '0');

  const defs = document.createElementNS(SVG_NS, 'defs');
  const filter = document.createElementNS(SVG_NS, 'filter');
  filter.setAttribute('id', `${uid}-glow`);
  filter.setAttribute('x', '-40%');
  filter.setAttribute('y', '-40%');
  filter.setAttribute('width', '180%');
  filter.setAttribute('height', '180%');
  const blur = document.createElementNS(SVG_NS, 'feGaussianBlur');
  blur.setAttribute('stdDeviation', '3.5');
  blur.setAttribute('result', 'coloredBlur');
  const merge = document.createElementNS(SVG_NS, 'feMerge');
  const m1 = document.createElementNS(SVG_NS, 'feMergeNode');
  m1.setAttribute('in', 'coloredBlur');
  const m2 = document.createElementNS(SVG_NS, 'feMergeNode');
  m2.setAttribute('in', 'SourceGraphic');
  merge.appendChild(m1);
  merge.appendChild(m2);
  filter.appendChild(blur);
  filter.appendChild(merge);
  defs.appendChild(filter);
  root.appendChild(defs);

  const innerScaleGroup = document.createElementNS(SVG_NS, 'g');
  innerScaleGroup.setAttribute('filter', `url(#${uid}-glow)`);
  root.appendChild(innerScaleGroup);

  const ringGroups: Array<{ el: SVGGElement; direction: 1 | -1; speed: number }> = [];

  geom.rings.forEach((ring, idx) => {
    const g = document.createElementNS(SVG_NS, 'g');
    const c = document.createElementNS(SVG_NS, 'circle');
    c.setAttribute('cx', '0');
    c.setAttribute('cy', '0');
    c.setAttribute('r', ring.radius.toFixed(1));
    c.setAttribute('fill', 'none');
    c.setAttribute('stroke', ring.color);
    c.setAttribute('stroke-width', String(ring.strokeWidth));
    if (ring.dashArray !== 'none') {
      c.setAttribute('stroke-dasharray', ring.dashArray);
    }
    g.appendChild(c);

    // Adiciona polígonos inscritos no 2º anel para girar junto
    if (idx === 1) {
      geom.polygonPaths.forEach((d, pIdx) => {
        const poly = document.createElementNS(SVG_NS, 'path');
        poly.setAttribute('d', d);
        poly.setAttribute('fill', 'none');
        poly.setAttribute('stroke', pIdx === 0 ? palette.primary : palette.core);
        poly.setAttribute('stroke-width', pIdx === 0 ? '2' : '1.4');
        poly.setAttribute('opacity', '0.88');
        g.appendChild(poly);
      });
    }

    innerScaleGroup.appendChild(g);
    ringGroups.push({ el: g, direction: ring.direction, speed: ring.speedRadPerSec });
  });

  // Camada de glifos rúnicos ao longo da circunferência (gira com o anel externo)
  const runePaths: SVGPathElement[] = [];
  const outerRingGroup = ringGroups[0]?.el ?? innerScaleGroup;
  geom.runeGlyphPaths.forEach((glyph) => {
    const holder = document.createElementNS(SVG_NS, 'g');
    holder.setAttribute(
      'transform',
      `translate(${glyph.x.toFixed(1)}, ${glyph.y.toFixed(1)}) rotate(${glyph.angleDeg.toFixed(1)})`
    );
    const p = document.createElementNS(SVG_NS, 'path');
    p.setAttribute('d', glyph.d);
    p.setAttribute('fill', 'none');
    p.setAttribute('stroke', palette.secondary);
    p.setAttribute('stroke-width', '1.8');
    p.setAttribute('stroke-linecap', 'round');
    p.setAttribute('opacity', '0.25');
    holder.appendChild(p);
    outerRingGroup.appendChild(holder);
    runePaths.push(p);
  });

  return {
    group: root,
    ringGroups,
    runePaths,
    update(progress: number, elapsedSec: number) {
      // Aparição (0..0.22), sustentação (0.22..0.75) e colapso luminoso (0.75..1.0)
      const scale =
        progress < 0.22
          ? 0.25 + (progress / 0.22) * 0.75
          : progress > 0.75
            ? Math.max(0.04, 1 - ((progress - 0.75) / 0.25) * 0.96)
            : 1.0 + Math.sin(progress * Math.PI * 4) * 0.03;

      const opacity =
        progress < 0.12
          ? progress / 0.12
          : progress > 0.88
            ? Math.max(0, (1 - progress) / 0.12)
            : 0.95;

      root.setAttribute('opacity', opacity.toFixed(3));
      innerScaleGroup.setAttribute('transform', `scale(${scale.toFixed(3)})`);

      for (const rg of ringGroups) {
        const deg = ((elapsedSec * rg.speed * 180) / Math.PI) * rg.direction;
        rg.el.setAttribute('transform', `rotate(${deg.toFixed(1)})`);
      }

      // Acende os glifos rúnicos em sequência até o colapso
      const litCount = Math.min(runePaths.length, Math.floor(progress * runePaths.length * 1.65) + 1);
      for (let i = 0; i < runePaths.length; i++) {
        const lit = i < litCount;
        runePaths[i].setAttribute('stroke', lit ? palette.core : palette.secondary);
        runePaths[i].setAttribute('opacity', lit ? '1' : '0.22');
      }
    },
    destroy() {
      root.remove();
    }
  };
}
