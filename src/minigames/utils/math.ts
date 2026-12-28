export interface Vec2 {
  x: number;
  y: number;
}

export function clamp(val: number, min: number, max: number): number {
  return val < min ? min : val > max ? max : val;
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function randomRange(min: number, max: number): number {
  return min + Math.random() * (max - min);
}

export function vecDistSq(ax: number, ay: number, bx: number, by: number): number {
  const dx = bx - ax;
  const dy = by - ay;
  return dx * dx + dy * dy;
}

export function vecDist(ax: number, ay: number, bx: number, by: number): number {
  return Math.hypot(bx - ax, by - ay);
}

export function circleCircleOverlap(
  ax: number,
  ay: number,
  ar: number,
  bx: number,
  by: number,
  br: number
): boolean {
  const rSum = ar + br;
  return vecDistSq(ax, ay, bx, by) <= rSum * rSum;
}

export function pointToSegmentDistance(
  px: number,
  py: number,
  ax: number,
  ay: number,
  bx: number,
  by: number
): number {
  const dx = bx - ax;
  const dy = by - ay;
  const lenSq = dx * dx + dy * dy;
  if (lenSq <= 1e-6) return Math.hypot(px - ax, py - ay);
  const t = clamp(((px - ax) * dx + (py - ay) * dy) / lenSq, 0, 1);
  const projX = ax + t * dx;
  const projY = ay + t * dy;
  return Math.hypot(px - projX, py - projY);
}

export function segmentIntersectsCircle(
  ax: number,
  ay: number,
  bx: number,
  by: number,
  cx: number,
  cy: number,
  radius: number
): boolean {
  return pointToSegmentDistance(cx, cy, ax, ay, bx, by) <= radius;
}

export function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace('#', '').trim();
  if (clean.length === 3) {
    const r = parseInt(clean[0] + clean[0], 16);
    const g = parseInt(clean[1] + clean[1], 16);
    const b = parseInt(clean[2] + clean[2], 16);
    if (!Number.isNaN(r) && !Number.isNaN(g) && !Number.isNaN(b)) {
      return `rgba(${r},${g},${b},${clamp(alpha, 0, 1).toFixed(3)})`;
    }
  } else if (clean.length === 6) {
    const r = parseInt(clean.slice(0, 2), 16);
    const g = parseInt(clean.slice(2, 4), 16);
    const b = parseInt(clean.slice(4, 6), 16);
    if (!Number.isNaN(r) && !Number.isNaN(g) && !Number.isNaN(b)) {
      return `rgba(${r},${g},${b},${clamp(alpha, 0, 1).toFixed(3)})`;
    }
  }
  return `rgba(251,191,36,${clamp(alpha, 0, 1).toFixed(3)})`;
}

/**
 * Desenha um raio procedural entre dois pontos com deslocamento perpendicular estocástico.
 */
export function drawProceduralLightning(
  ctx: CanvasRenderingContext2D,
  ax: number,
  ay: number,
  bx: number,
  by: number,
  color: string,
  segments = 7,
  jitter = 14,
  lineWidth = 2.5
): void {
  const dx = bx - ax;
  const dy = by - ay;
  const len = Math.hypot(dx, dy);
  if (len < 2) return;
  const nx = -dy / len;
  const ny = dx / len;

  const pts: Vec2[] = [{ x: ax, y: ay }];
  for (let i = 1; i < segments; i++) {
    const t = i / segments;
    const envelope = Math.sin(t * Math.PI);
    const offset = (Math.random() - 0.5) * 2 * jitter * envelope;
    pts.push({
      x: ax + dx * t + nx * offset,
      y: ay + dy * t + ny * offset
    });
  }
  pts.push({ x: bx, y: by });

  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Halo colorido
  ctx.strokeStyle = hexToRgba(color, 0.55);
  ctx.lineWidth = lineWidth * 3.1;
  ctx.beginPath();
  ctx.moveTo(pts[0].x, pts[0].y);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
  ctx.stroke();

  // Núcleo branco incandescente
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = lineWidth;
  ctx.beginPath();
  ctx.moveTo(pts[0].x, pts[0].y);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
  ctx.stroke();
  ctx.restore();
}

export function drawFourPointStar(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  outerR: number,
  innerR: number,
  rotation = 0
): void {
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const angle = rotation + (i * Math.PI) / 4;
    const px = x + Math.cos(angle) * r;
    const py = y + Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
}

export function drawCrystalDiamond(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  rotation: number,
  fillColor: string,
  edgeColor: string,
  alpha = 1
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);
  ctx.globalAlpha = clamp(alpha, 0, 1);

  ctx.beginPath();
  ctx.moveTo(0, -radius * 1.25);
  ctx.lineTo(radius * 0.78, 0);
  ctx.lineTo(0, radius * 1.25);
  ctx.lineTo(-radius * 0.78, 0);
  ctx.closePath();

  const grad = ctx.createLinearGradient(-radius, -radius, radius, radius);
  grad.addColorStop(0, '#ffffff');
  grad.addColorStop(0.35, fillColor);
  grad.addColorStop(1, edgeColor);
  ctx.fillStyle = grad;
  ctx.fill();

  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 1.4;
  ctx.stroke();

  // Faceta interna
  ctx.beginPath();
  ctx.moveTo(0, -radius * 0.75);
  ctx.lineTo(radius * 0.35, 0);
  ctx.lineTo(0, radius * 0.75);
  ctx.lineTo(-radius * 0.35, 0);
  ctx.closePath();
  ctx.strokeStyle = 'rgba(255,255,255,0.45)';
  ctx.lineWidth = 1;
  ctx.stroke();

  ctx.restore();
}

/**
 * Biblioteca procedural de 12 glifos rúnicos estilizados (estética Frieren / Doctor Strange / Elder Futhark).
 * Renderizados exclusivamente com segmentos vetoriais nítidos em Canvas 2D.
 */
export function drawArcaneGlyph(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  glyphIndex: number,
  rotation = 0
): void {
  const idx = ((Math.floor(glyphIndex) % 12) + 12) % 12;
  const s = size * 0.5;

  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();

  switch (idx) {
    case 0: // Algiz (tridente arcano)
      ctx.moveTo(0, s);
      ctx.lineTo(0, -s);
      ctx.moveTo(-s * 0.72, -s * 0.68);
      ctx.lineTo(0, -s * 0.08);
      ctx.lineTo(s * 0.72, -s * 0.68);
      break;
    case 1: // Othala (losango com pernas cruzadas)
      ctx.moveTo(-s * 0.55, s);
      ctx.lineTo(s * 0.62, -s * 0.15);
      ctx.lineTo(0, -s);
      ctx.lineTo(-s * 0.62, -s * 0.15);
      ctx.lineTo(s * 0.55, s);
      break;
    case 2: // Dagaz (ampulheta infinita)
      ctx.moveTo(-s * 0.68, -s * 0.82);
      ctx.lineTo(-s * 0.68, s * 0.82);
      ctx.lineTo(s * 0.68, -s * 0.82);
      ctx.lineTo(s * 0.68, s * 0.82);
      ctx.closePath();
      break;
    case 3: // Tiwaz (lança celeste com barra)
      ctx.moveTo(0, s);
      ctx.lineTo(0, -s);
      ctx.moveTo(-s * 0.68, -s * 0.25);
      ctx.lineTo(0, -s);
      ctx.lineTo(s * 0.68, -s * 0.25);
      ctx.moveTo(-s * 0.38, s * 0.45);
      ctx.lineTo(s * 0.38, s * 0.45);
      break;
    case 4: // Sowilo (raio solar)
      ctx.moveTo(s * 0.52, -s);
      ctx.lineTo(-s * 0.52, -s * 0.08);
      ctx.lineTo(s * 0.52, s * 0.08);
      ctx.lineTo(-s * 0.52, s);
      break;
    case 5: // Ingwaz (duplo losango conectado)
      ctx.moveTo(0, -s);
      ctx.lineTo(s * 0.62, -s * 0.22);
      ctx.lineTo(0, s * 0.55);
      ctx.lineTo(-s * 0.62, -s * 0.22);
      ctx.closePath();
      ctx.moveTo(-s * 0.42, s * 0.45);
      ctx.lineTo(0, s);
      ctx.lineTo(s * 0.42, s * 0.45);
      break;
    case 6: // Ansuz (haste com duas asas diagonais)
      ctx.moveTo(-s * 0.45, s);
      ctx.lineTo(-s * 0.45, -s);
      ctx.lineTo(s * 0.62, -s * 0.38);
      ctx.moveTo(-s * 0.45, -s * 0.12);
      ctx.lineTo(s * 0.52, s * 0.42);
      break;
    case 7: // Berkano (duas pontas gêmeas)
      ctx.moveTo(-s * 0.42, s);
      ctx.lineTo(-s * 0.42, -s);
      ctx.lineTo(s * 0.55, -s * 0.48);
      ctx.lineTo(-s * 0.42, 0);
      ctx.lineTo(s * 0.58, s * 0.5);
      ctx.lineTo(-s * 0.42, s);
      break;
    case 8: // Gebo + núcleo (cruz rúnica com diamante)
      ctx.moveTo(-s * 0.66, -s * 0.85);
      ctx.lineTo(s * 0.66, s * 0.85);
      ctx.moveTo(s * 0.66, -s * 0.85);
      ctx.lineTo(-s * 0.66, s * 0.85);
      ctx.moveTo(0, -s * 0.35);
      ctx.lineTo(s * 0.32, 0);
      ctx.lineTo(0, s * 0.35);
      ctx.lineTo(-s * 0.32, 0);
      ctx.closePath();
      break;
    case 9: // Eihwaz (eixo dual)
      ctx.moveTo(0, -s);
      ctx.lineTo(0, s);
      ctx.moveTo(0, -s);
      ctx.lineTo(s * 0.62, -s * 0.42);
      ctx.moveTo(0, s);
      ctx.lineTo(-s * 0.62, s * 0.42);
      ctx.moveTo(-s * 0.45, 0);
      ctx.lineTo(s * 0.45, 0);
      break;
    case 10: // Fehu (chifre de mana)
      ctx.moveTo(-s * 0.42, s);
      ctx.lineTo(-s * 0.42, -s);
      ctx.moveTo(-s * 0.42, -s * 0.15);
      ctx.lineTo(s * 0.58, -s * 0.85);
      ctx.moveTo(-s * 0.42, s * 0.35);
      ctx.lineTo(s * 0.48, -s * 0.25);
      break;
    default: // Estrela rúnica selada
      ctx.moveTo(0, -s);
      ctx.lineTo(s * 0.68, s * 0.68);
      ctx.lineTo(-s * 0.68, s * 0.68);
      ctx.closePath();
      ctx.moveTo(0, s);
      ctx.lineTo(0, -s * 0.45);
      break;
  }

  ctx.stroke();
  ctx.restore();
}

export interface OrnateMagicCircleOptions {
  cx: number;
  cy: number;
  radius: number;
  time: number;
  primaryColor: string;
  accentColor: string;
  complexity: 1 | 2 | 3 | 4; // 1 = básico, 2 = estável, 3 = perfeito, 4 = supremo
  alpha?: number;
  glyphOffset?: number;
}

/**
 * Desenha um círculo mágico procedural ricamente detalhado (anéis astrolábio, coroa rúnica
 * com glifos orbitando, polígonos sagrados contra-rotativos e nós de vértice).
 */
export function drawOrnateMagicCircle(
  ctx: CanvasRenderingContext2D,
  opts: OrnateMagicCircleOptions
): void {
  const {
    cx,
    cy,
    radius,
    time,
    primaryColor,
    accentColor,
    complexity,
    alpha = 1,
    glyphOffset = 0
  } = opts;

  ctx.save();
  ctx.translate(cx, cy);
  ctx.globalAlpha = clamp(alpha, 0, 1);
  ctx.globalCompositeOperation = 'lighter';

  // 1. Halo radial atmosférico
  const glowR = radius * (complexity >= 4 ? 1.42 : 1.28);
  const halo = ctx.createRadialGradient(0, 0, radius * 0.08, 0, 0, glowR);
  halo.addColorStop(0, hexToRgba(primaryColor, 0.26));
  halo.addColorStop(0.58, hexToRgba(primaryColor, 0.1));
  halo.addColorStop(0.86, hexToRgba(accentColor, 0.06));
  halo.addColorStop(1, hexToRgba(primaryColor, 0));
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(0, 0, glowR, 0, Math.PI * 2);
  ctx.fill();

  // 2. Coroa externa de astrolábio (duplo anel + marcações radiais de precisão)
  ctx.save();
  ctx.rotate(time * 0.42);
  const outerR = radius * 1.12;
  const bandInnerR = radius * 0.93;

  ctx.strokeStyle = primaryColor;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(0, 0, outerR, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(255,255,255,0.85)';
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.arc(0, 0, outerR + 4.5, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = hexToRgba(primaryColor, 0.85);
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.arc(0, 0, bandInnerR, 0, Math.PI * 2);
  ctx.stroke();

  // Traços graduados de astrolábio ao redor da borda externa
  const tickCount = complexity >= 3 ? 36 : 24;
  ctx.strokeStyle = hexToRgba(accentColor, 0.72);
  ctx.beginPath();
  for (let i = 0; i < tickCount; i++) {
    const a = (i / tickCount) * Math.PI * 2;
    const isMajor = i % 3 === 0;
    const r0 = outerR + (isMajor ? -2 : 0);
    const r1 = outerR + (isMajor ? 9 : 4.5);
    ctx.moveTo(Math.cos(a) * r0, Math.sin(a) * r0);
    ctx.lineTo(Math.cos(a) * r1, Math.sin(a) * r1);
  }
  ctx.lineWidth = 1.15;
  ctx.stroke();

  // Glifos rúnicos orbitando na faixa entre bandInnerR e outerR
  const glyphCount = complexity >= 4 ? 16 : complexity === 3 ? 12 : complexity === 2 ? 10 : 8;
  const glyphOrbitR = (outerR + bandInnerR) * 0.5;
  const glyphSize = clamp(radius * 0.14, 7.5, 14);

  for (let i = 0; i < glyphCount; i++) {
    const a = (i / glyphCount) * Math.PI * 2;
    const gx = Math.cos(a) * glyphOrbitR;
    const gy = Math.sin(a) * glyphOrbitR;
    ctx.strokeStyle = i % 2 === 0 ? '#ffffff' : primaryColor;
    ctx.lineWidth = 1.35;
    drawArcaneGlyph(ctx, gx, gy, glyphSize, i + glyphOffset, a + Math.PI / 2);
  }

  // 4 Fechos cardinais ornamentais (N, S, L, O)
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2;
    const fx = Math.cos(a) * (outerR + 6);
    const fy = Math.sin(a) * (outerR + 6);
    ctx.fillStyle = '#ffffff';
    drawFourPointStar(ctx, fx, fy, 6.5, 2.2, a);
    ctx.fill();
  }
  ctx.restore();

  // 3. Geometria sagrada intermediária contra-rotativa (polígonos entrelaçados + nós de vértice)
  ctx.save();
  ctx.rotate(-time * 0.68);
  const polyR = bandInnerR * 0.96;
  const sides = complexity >= 4 ? 4 : complexity === 3 ? 3 : complexity === 2 ? 5 : 3;
  const overlays = complexity >= 4 ? 3 : complexity === 3 ? 2 : complexity === 2 ? 2 : 1;

  for (let layer = 0; layer < overlays; layer++) {
    ctx.save();
    ctx.rotate((layer * Math.PI) / (sides * overlays) * 2);
    ctx.strokeStyle = layer === 0 ? primaryColor : layer === 1 ? '#ffffff' : accentColor;
    ctx.lineWidth = layer === 0 ? 2.0 : 1.35;

    ctx.beginPath();
    for (let i = 0; i <= sides; i++) {
      const a = (i / sides) * Math.PI * 2;
      const px = Math.cos(a) * polyR;
      const py = Math.sin(a) * polyR;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();

    // Pequenos círculos selados nos vértices
    if (layer === 0) {
      const nodeR = clamp(radius * 0.095, 4.5, 9.5);
      for (let i = 0; i < sides; i++) {
        const a = (i / sides) * Math.PI * 2;
        const vx = Math.cos(a) * polyR;
        const vy = Math.sin(a) * polyR;
        ctx.fillStyle = 'rgba(2, 6, 23, 0.72)';
        ctx.beginPath();
        ctx.arc(vx, vy, nodeR, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.25;
        ctx.stroke();

        ctx.fillStyle = accentColor;
        drawFourPointStar(ctx, vx, vy, nodeR * 0.72, nodeR * 0.25, time * 2 + i);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  // Anel médio pontilhado + arcos de energia
  const midR = radius * 0.64;
  ctx.strokeStyle = hexToRgba(accentColor, 0.85);
  ctx.lineWidth = 1.5;
  ctx.setLineDash([10, 5, 2, 5]);
  ctx.beginPath();
  ctx.arc(0, 0, midR, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();

  // 4. Núcleo interno rúnico (duplo anel + arcos rotativos + glifo central em níveis altos)
  ctx.save();
  ctx.rotate(time * 1.15);
  const coreR = radius * 0.36;
  ctx.strokeStyle = 'rgba(255,255,255,0.75)';
  ctx.lineWidth = 1.3;
  for (let i = 0; i < 3; i++) {
    const startA = (i * Math.PI * 2) / 3;
    ctx.beginPath();
    ctx.arc(0, 0, coreR, startA, startA + Math.PI * 0.46);
    ctx.stroke();
  }

  if (complexity >= 3) {
    ctx.strokeStyle = hexToRgba(primaryColor, 0.9);
    ctx.lineWidth = 1.6;
    drawFourPointStar(ctx, 0, 0, coreR * 0.92, coreR * 0.32, 0);
    ctx.stroke();
  }
  ctx.restore();

  // Filigrana extra para círculos Supremos (93%+)
  if (complexity >= 4) {
    ctx.save();
    ctx.rotate(-time * 0.3);
    ctx.strokeStyle = hexToRgba('#fde047', 0.65);
    ctx.lineWidth = 1.2;
    ctx.setLineDash([3, 7]);
    ctx.beginPath();
    ctx.arc(0, 0, outerR + 13, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  }

  ctx.restore();
}

// ============================================================================
// OBJECT-POOLED PARTICLE & FLOATING TEXT SYSTEM (ZERO ALLOCATION PER FRAME)
// ============================================================================

export type AmbientParticleKind = 'spark' | 'ring' | 'star';

interface PooledParticle {
  active: boolean;
  kind: AmbientParticleKind;
  x: number;
  y: number;
  vx: number;
  vy: number;
  gravity: number;
  size: number;
  endSize: number;
  life: number;
  maxLife: number;
  color: string;
  rotation: number;
  vRot: number;
  additive: boolean;
}

interface PooledFloatingLabel {
  active: boolean;
  text: string;
  x: number;
  y: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  scale: number;
}

export class AmbientParticlePool {
  private readonly particles: PooledParticle[];
  private readonly labels: PooledFloatingLabel[];
  private activeParticleCount = 0;
  private activeLabelCount = 0;

  constructor(maxParticles = 180, maxLabels = 16) {
    this.particles = Array.from({ length: maxParticles }, () => ({
      active: false,
      kind: 'spark',
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      gravity: 0,
      size: 3,
      endSize: 0.5,
      life: 0,
      maxLife: 0.5,
      color: '#fbbf24',
      rotation: 0,
      vRot: 0,
      additive: true
    }));

    this.labels = Array.from({ length: maxLabels }, () => ({
      active: false,
      text: '',
      x: 0,
      y: 0,
      vy: -36,
      life: 0,
      maxLife: 1,
      color: '#fde047',
      scale: 1
    }));
  }

  public hasActive(): boolean {
    return this.activeParticleCount > 0 || this.activeLabelCount > 0;
  }

  public clear(): void {
    for (let i = 0; i < this.particles.length; i++) this.particles[i].active = false;
    for (let i = 0; i < this.labels.length; i++) this.labels[i].active = false;
    this.activeParticleCount = 0;
    this.activeLabelCount = 0;
  }

  public spawnBurst(
    x: number,
    y: number,
    color: string,
    count = 14,
    speedMin = 55,
    speedMax = 190,
    kind: AmbientParticleKind = 'spark'
  ): void {
    let spawned = 0;
    for (let i = 0; i < this.particles.length && spawned < count; i++) {
      const p = this.particles[i];
      if (p.active) continue;
      const angle = randomRange(0, Math.PI * 2);
      const speed = randomRange(speedMin, speedMax);
      p.active = true;
      p.kind = kind;
      p.x = x;
      p.y = y;
      p.vx = Math.cos(angle) * speed;
      p.vy = Math.sin(angle) * speed;
      p.gravity = kind === 'star' ? 90 : 180;
      p.size = randomRange(2.4, 5.2);
      p.endSize = 0.4;
      p.life = 0;
      p.maxLife = randomRange(0.32, 0.72);
      p.color = color;
      p.rotation = randomRange(0, Math.PI * 2);
      p.vRot = randomRange(-5, 5);
      p.additive = true;
      this.activeParticleCount++;
      spawned++;
    }
  }

  public spawnRing(x: number, y: number, color: string, startRadius = 8, endRadius = 56, maxLife = 0.48): void {
    for (let i = 0; i < this.particles.length; i++) {
      const p = this.particles[i];
      if (p.active) continue;
      p.active = true;
      p.kind = 'ring';
      p.x = x;
      p.y = y;
      p.vx = 0;
      p.vy = 0;
      p.gravity = 0;
      p.size = startRadius;
      p.endSize = endRadius;
      p.life = 0;
      p.maxLife = maxLife;
      p.color = color;
      p.rotation = 0;
      p.vRot = 0;
      p.additive = true;
      this.activeParticleCount++;
      return;
    }
  }

  public spawnLabel(text: string, x: number, y: number, color: string, scale = 1): void {
    for (let i = 0; i < this.labels.length; i++) {
      const l = this.labels[i];
      if (l.active) continue;
      l.active = true;
      l.text = text;
      l.x = x;
      l.y = y;
      l.vy = -42;
      l.life = 0;
      l.maxLife = 1.05;
      l.color = color;
      l.scale = scale;
      this.activeLabelCount++;
      return;
    }
  }

  public update(dt: number): void {
    if (this.activeParticleCount > 0) {
      let count = 0;
      for (let i = 0; i < this.particles.length; i++) {
        const p = this.particles[i];
        if (!p.active) continue;
        p.life += dt;
        if (p.life >= p.maxLife) {
          p.active = false;
          continue;
        }
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += p.gravity * dt;
        p.vx *= 0.985;
        p.rotation += p.vRot * dt;
        count++;
      }
      this.activeParticleCount = count;
    }

    if (this.activeLabelCount > 0) {
      let count = 0;
      for (let i = 0; i < this.labels.length; i++) {
        const l = this.labels[i];
        if (!l.active) continue;
        l.life += dt;
        if (l.life >= l.maxLife) {
          l.active = false;
          continue;
        }
        l.y += l.vy * dt;
        l.vy *= 0.95;
        count++;
      }
      this.activeLabelCount = count;
    }
  }

  public render(ctx: CanvasRenderingContext2D): void {
    if (this.activeParticleCount > 0) {
      ctx.save();
      for (let i = 0; i < this.particles.length; i++) {
        const p = this.particles[i];
        if (!p.active) continue;
        const progress = clamp(p.life / p.maxLife, 0, 1);
        const alpha = 1 - progress;
        const r = lerp(p.size, p.endSize, progress);

        ctx.globalCompositeOperation = p.additive ? 'lighter' : 'source-over';
        ctx.globalAlpha = alpha;

        if (p.kind === 'ring') {
          ctx.strokeStyle = p.color;
          ctx.lineWidth = Math.max(1, 3 * (1 - progress));
          ctx.beginPath();
          ctx.arc(p.x, p.y, Math.max(1, r), 0, Math.PI * 2);
          ctx.stroke();
        } else if (p.kind === 'star') {
          ctx.fillStyle = p.color;
          drawFourPointStar(ctx, p.x, p.y, r * 1.4, r * 0.45, p.rotation);
          ctx.fill();
        } else {
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, Math.max(0.5, r), 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();
    }

    if (this.activeLabelCount > 0) {
      ctx.save();
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      for (let i = 0; i < this.labels.length; i++) {
        const l = this.labels[i];
        if (!l.active) continue;
        const progress = clamp(l.life / l.maxLife, 0, 1);
        const alpha = progress < 0.2 ? progress / 0.2 : 1 - (progress - 0.2) / 0.8;
        ctx.globalAlpha = clamp(alpha, 0, 1);
        const fontSize = Math.round(13 * l.scale);
        ctx.font = `900 ${fontSize}px system-ui, -apple-system, sans-serif`;
        ctx.lineWidth = 3.5;
        ctx.strokeStyle = 'rgba(2, 6, 23, 0.92)';
        ctx.strokeText(l.text, l.x, l.y);
        ctx.fillStyle = l.color;
        ctx.fillText(l.text, l.x, l.y);
      }
      ctx.restore();
    }
  }
}
