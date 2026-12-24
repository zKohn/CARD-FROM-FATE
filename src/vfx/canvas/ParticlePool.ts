// Sistema de Partículas com Object Pooling (Zero alocação por frame) — Card From Fate
// Pré-aloca um buffer fixo de partículas reutilizáveis para manter 60 FPS constantes.
// TypeScript estrito (sem `any`) e seguro para execução em Node/tsx.

export type ParticleShape = 'orb' | 'shard' | 'ember' | 'drop' | 'blade' | 'polygon';

export interface PooledParticle {
  active: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  life: number;
  maxLife: number;
  color: string;
  coreColor: string;
  shape: ParticleShape;
  rotation: number;
  rotSpeed: number;
  gravity: number;
  drag: number;
  /** Atração gravitacional (ex.: Vazio puxando partículas para o ponto singular). */
  pullToX: number;
  pullToY: number;
  pullStrength: number;
  /** Oscilação senoidal lateral (ex.: labaredas de Fogo ou correntes de Água). */
  waveAmp: number;
  waveFreq: number;
  wavePhase: number;
  /** Número de lados quando shape === 'polygon' (Terra / Vazio). */
  sides: number;
  /** Se true, renderiza com globalCompositeOperation = 'lighter' (glow aditivo). */
  additive: boolean;
}

export interface ParticleSpawnOptions {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  maxLife: number;
  color: string;
  coreColor?: string;
  shape?: ParticleShape;
  rotation?: number;
  rotSpeed?: number;
  gravity?: number;
  drag?: number;
  pullToX?: number;
  pullToY?: number;
  pullStrength?: number;
  waveAmp?: number;
  waveFreq?: number;
  wavePhase?: number;
  sides?: number;
  additive?: boolean;
}

export class ParticlePool {
  private readonly items: PooledParticle[];
  private cursor = 0;

  public constructor(capacity = 420) {
    const safeCapacity = Math.max(32, Math.floor(capacity));
    this.items = new Array<PooledParticle>(safeCapacity);
    for (let i = 0; i < safeCapacity; i++) {
      this.items[i] = {
        active: false,
        x: 0,
        y: 0,
        vx: 0,
        vy: 0,
        size: 4,
        life: 0,
        maxLife: 1,
        color: '#ffffff',
        coreColor: '#ffffff',
        shape: 'orb',
        rotation: 0,
        rotSpeed: 0,
        gravity: 0,
        drag: 0.96,
        pullToX: 0,
        pullToY: 0,
        pullStrength: 0,
        waveAmp: 0,
        waveFreq: 0,
        wavePhase: 0,
        sides: 5,
        additive: true
      };
    }
  }

  public getCapacity(): number {
    return this.items.length;
  }

  public activeCount(): number {
    let count = 0;
    for (let i = 0; i < this.items.length; i++) {
      if (this.items[i].active) count++;
    }
    return count;
  }

  public spawn(opts: ParticleSpawnOptions): PooledParticle {
    const len = this.items.length;
    let slot: PooledParticle | null = null;

    // Procura um slot inativo antes de reciclar o mais antigo
    for (let i = 0; i < len; i++) {
      const idx = (this.cursor + i) % len;
      if (!this.items[idx].active) {
        slot = this.items[idx];
        this.cursor = (idx + 1) % len;
        break;
      }
    }

    if (!slot) {
      slot = this.items[this.cursor];
      this.cursor = (this.cursor + 1) % len;
    }

    slot.active = true;
    slot.x = opts.x;
    slot.y = opts.y;
    slot.vx = opts.vx;
    slot.vy = opts.vy;
    slot.size = opts.size;
    slot.life = 0;
    slot.maxLife = Math.max(0.08, opts.maxLife);
    slot.color = opts.color;
    slot.coreColor = opts.coreColor ?? '#ffffff';
    slot.shape = opts.shape ?? 'orb';
    slot.rotation = opts.rotation ?? 0;
    slot.rotSpeed = opts.rotSpeed ?? 0;
    slot.gravity = opts.gravity ?? 0;
    slot.drag = opts.drag ?? 0.96;
    slot.pullToX = opts.pullToX ?? 0;
    slot.pullToY = opts.pullToY ?? 0;
    slot.pullStrength = opts.pullStrength ?? 0;
    slot.waveAmp = opts.waveAmp ?? 0;
    slot.waveFreq = opts.waveFreq ?? 0;
    slot.wavePhase = opts.wavePhase ?? 0;
    slot.sides = opts.sides ?? 5;
    slot.additive = opts.additive ?? true;
    return slot;
  }

  /** Aplica um empurrão radial (onda de choque / ventania) nas partículas próximas. */
  public applyRadialImpulse(cx: number, cy: number, radius: number, strength: number): void {
    const rSq = radius * radius;
    for (let i = 0; i < this.items.length; i++) {
      const p = this.items[i];
      if (!p.active) continue;
      const dx = p.x - cx;
      const dy = p.y - cy;
      const distSq = dx * dx + dy * dy;
      if (distSq > 1 && distSq <= rSq) {
        const dist = Math.sqrt(distSq);
        const falloff = 1 - dist / radius;
        p.vx += (dx / dist) * strength * falloff;
        p.vy += (dy / dist) * strength * falloff;
      }
    }
  }

  public update(dtSec: number): number {
    let alive = 0;
    const frameFactor = dtSec * 60;

    for (let i = 0; i < this.items.length; i++) {
      const p = this.items[i];
      if (!p.active) continue;

      p.life += dtSec;
      if (p.life >= p.maxLife) {
        p.active = false;
        continue;
      }

      if (p.pullStrength !== 0) {
        const dx = p.pullToX - p.x;
        const dy = p.pullToY - p.y;
        const dist = Math.max(14, Math.hypot(dx, dy));
        p.vx += (dx / dist) * p.pullStrength * dtSec;
        p.vy += (dy / dist) * p.pullStrength * dtSec;
      }

      p.vy += p.gravity * dtSec;
      const damping = Math.pow(p.drag, frameFactor);
      p.vx *= damping;
      p.vy *= damping;

      const waveOffset =
        p.waveAmp !== 0
          ? Math.sin(p.life * p.waveFreq + p.wavePhase) * p.waveAmp * dtSec
          : 0;

      p.x += p.vx * dtSec + waveOffset;
      p.y += p.vy * dtSec;
      p.rotation += p.rotSpeed * dtSec;
      alive++;
    }

    return alive;
  }

  public forEachActive(visitor: (p: PooledParticle) => void): void {
    for (let i = 0; i < this.items.length; i++) {
      const p = this.items[i];
      if (p.active) visitor(p);
    }
  }

  public clear(): void {
    for (let i = 0; i < this.items.length; i++) {
      this.items[i].active = false;
    }
    this.cursor = 0;
  }
}
