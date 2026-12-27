import React, { useCallback, useEffect, useRef, useState } from 'react';
import { CardSuit } from '../types';
import { AppLanguage } from '../i18n/translations';
import { SuitCardFrame, SuitIcon } from './SuitIcon';
import { sounds } from '../audio/soundSystem';
import { Sparkles, Volume2 } from 'lucide-react';

interface GameLoadingSplashProps {
  language: AppLanguage;
  reducedMotion?: boolean;
  onHandOffMenuMusic?: () => void;
  onComplete: () => void;
}

interface ElementalCardDef {
  suit: CardSuit;
  rank: string;
  color: string;
  rgb: string;
  borderClass: string;
  bgClass: string;
  angleDeg: number;
  xOffsetPct: number;
  yLiftPx: number;
  flipThreshold: number;
}

// TODOS os 7 Naipes Primordiais de Card From Fate em arco crescente
const SEVEN_ELEMENTAL_CARDS: readonly ElementalCardDef[] = [
  {
    suit: 'W',
    rank: 'A',
    color: '#38bdf8',
    rgb: '56, 189, 248',
    borderClass: 'border-sky-400',
    bgClass: 'from-sky-950/95 via-slate-950 to-slate-950',
    angleDeg: -30,
    xOffsetPct: -1,
    yLiftPx: 34,
    flipThreshold: 22
  },
  {
    suit: 'E',
    rank: 'K',
    color: '#34d399',
    rgb: '52, 211, 153',
    borderClass: 'border-emerald-400',
    bgClass: 'from-emerald-950/95 via-slate-950 to-slate-950',
    angleDeg: -20,
    xOffsetPct: -0.67,
    yLiftPx: 18,
    flipThreshold: 29
  },
  {
    suit: 'F',
    rank: 'Q',
    color: '#fb923c',
    rgb: '251, 146, 60',
    borderClass: 'border-orange-400',
    bgClass: 'from-orange-950/95 via-slate-950 to-slate-950',
    angleDeg: -10,
    xOffsetPct: -0.34,
    yLiftPx: 7,
    flipThreshold: 36
  },
  {
    suit: 'A',
    rank: 'J',
    color: '#2dd4bf',
    rgb: '45, 212, 191',
    borderClass: 'border-teal-300',
    bgClass: 'from-teal-950/95 via-slate-950 to-slate-950',
    angleDeg: 0,
    xOffsetPct: 0,
    yLiftPx: 2,
    flipThreshold: 43
  },
  {
    suit: 'L',
    rank: '10',
    color: '#fde047',
    rgb: '253, 224, 71',
    borderClass: 'border-yellow-300',
    bgClass: 'from-amber-950/95 via-slate-950 to-slate-950',
    angleDeg: 10,
    xOffsetPct: 0.34,
    yLiftPx: 7,
    flipThreshold: 50
  },
  {
    suit: 'S',
    rank: 'K',
    color: '#c084fc',
    rgb: '192, 132, 252',
    borderClass: 'border-purple-400',
    bgClass: 'from-purple-950/95 via-slate-950 to-slate-950',
    angleDeg: 20,
    xOffsetPct: 0.67,
    yLiftPx: 18,
    flipThreshold: 57
  },
  {
    suit: 'V',
    rank: 'A',
    color: '#818cf8',
    rgb: '129, 140, 248',
    borderClass: 'border-indigo-400',
    bgClass: 'from-indigo-950/95 via-slate-950 to-slate-950',
    angleDeg: 30,
    xOffsetPct: 1,
    yLiftPx: 34,
    flipThreshold: 64
  }
];

interface CanvasParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  life: number;
  maxLife: number;
  color: string;
  kind: 'star' | 'ember' | 'burst';
}

interface OrbitRune {
  angle: number;
  speed: number;
  radiusRatio: number;
  ySquash: number;
  size: number;
  color: string;
  shape: 0 | 1 | 2;
  spin: number;
}

interface SuitRipple {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
  color: string;
}

function getActSubtitle(
  progress: number,
  awaitingGateTap: boolean,
  lang: AppLanguage
): string {
  if (awaitingGateTap) {
    return lang === 'en-US'
      ? 'THE GRIMOIRE AWAITS YOUR TOUCH'
      : 'O GRIMÓRIO AGUARDA SEU TOQUE';
  }
  if (lang === 'en-US') {
    if (progress < 24) return 'ACT I • UNSEALING THE ANCIENT GRIMOIRE';
    if (progress < 66) return 'ACT II • AWAKENING THE 7 PRIMORDIAL SUITS';
    if (progress < 95) return 'ACT III • FORGING THE JOKER ASCENSION';
    return 'DESTINY DRAWN • OPENING THE COLOSSEUM GATES';
  }
  if (progress < 24) return 'ATO I • DESSELANDO O GRIMÓRIO ANCESTRAL';
  if (progress < 66) return 'ATO II • DESPERTANDO OS 7 NAIPES PRIMORDIAIS';
  if (progress < 95) return 'ATO III • FORJANDO A ASCENSÃO DO CORINGA';
  return 'DESTINO SELADO • ABRINDO OS PORTAIS DO COLISEU';
}

function drawAlchemyRune(ctx: CanvasRenderingContext2D, size: number, shape: 0 | 1 | 2) {
  ctx.beginPath();
  if (shape === 0) {
    ctx.moveTo(0, -size);
    ctx.lineTo(size * 0.68, 0);
    ctx.lineTo(0, size);
    ctx.lineTo(-size * 0.68, 0);
    ctx.closePath();
  } else if (shape === 1) {
    ctx.moveTo(0, -size);
    ctx.lineTo(size * 0.86, size * 0.62);
    ctx.lineTo(-size * 0.86, size * 0.62);
    ctx.closePath();
  } else {
    ctx.arc(0, 0, size * 0.72, 0.3, Math.PI * 2 - 0.3);
    ctx.moveTo(-size * 0.45, 0);
    ctx.lineTo(size * 0.45, 0);
    ctx.moveTo(0, -size * 0.45);
    ctx.lineTo(0, size * 0.45);
  }
  ctx.stroke();
}

/**
 * Abertura Audiovisual Cinematográfica de Card From Fate (Canvas 2D + SVG + CSS 3D + Suíte em Lá menor):
 * - Ato I: Grimório Ancestral abre no centro e projeta os 7 Naipes Primordiais ao som de drone grave + sinos E5/A5.
 * - Ato II: Cada um dos 7 Naipes vira em 3D com estalo de carta + harpa ascendente em Lá menor e dispara feixes Bézier.
 * - Ato III: Os 7 feixes forjam a Carta CORINGA holográfica no centro com acorde dominante E7sus4 + speedlines anime.
 * - Ato IV (100%): Resolução majestosa em Lá menor (tímpano + glissando de harpa + cordas 3.3s + portal whoosh),
 *   fenda dourada rasga o horizonte, portais de obsidiana se abrem e fundem o acorde diretamente em "Prelúdio do Grimório".
 */
export const GameLoadingSplash: React.FC<GameLoadingSplashProps> = ({
  language,
  reducedMotion = false,
  onHandOffMenuMusic,
  onComplete
}) => {
  const [progress, setProgress] = useState(6);
  const [phase, setPhase] = useState<'awakening' | 'ready_gate' | 'climax' | 'curtain_open'>('awakening');
  const [audioUnlocked, setAudioUnlocked] = useState(() => sounds.isAudioRunning());
  const [canSkip, setCanSkip] = useState(false);
  const [viewport, setViewport] = useState(() => ({
    w: typeof window !== 'undefined' ? window.innerWidth : 1280,
    h: typeof window !== 'undefined' ? window.innerHeight : 720
  }));

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const progressRef = useRef(6);
  const phaseRef = useRef<'awakening' | 'ready_gate' | 'climax' | 'curtain_open'>('awakening');
  const audioUnlockedRef = useRef(audioUnlocked);
  const firedAwakeningSfxRef = useRef(false);
  const firedFlipSetRef = useRef<Set<number>>(new Set());
  const firedJokerSfxRef = useRef(false);
  const burstSpawnedRef = useRef(false);
  const pendingRipplesRef = useRef<SuitRipple[]>([]);
  const doneRef = useRef(false);
  const timersRef = useRef<number[]>([]);

  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;
  const onHandOffMenuMusicRef = useRef(onHandOffMenuMusic);
  onHandOffMenuMusicRef.current = onHandOffMenuMusic;

  progressRef.current = progress;
  phaseRef.current = phase;
  audioUnlockedRef.current = audioUnlocked;

  const scheduleTimer = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    timersRef.current.push(id);
    return id;
  }, []);

  useEffect(() => {
    const onResize = () => setViewport({ w: window.innerWidth, h: window.innerHeight });
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // Limpeza de timers ao desmontar
  useEffect(() => {
    return () => {
      for (const id of timersRef.current) clearTimeout(id);
      timersRef.current = [];
    };
  }, []);

  // Remove shell estático do index.html no primeiro frame
  useEffect(() => {
    const preShell = document.getElementById('cff-boot-shell');
    if (preShell) preShell.remove();
  }, []);

  // Tenta iniciar áudio imediatamente se o navegador já permitir (ex.: app desktop ou reload pós-interação)
  useEffect(() => {
    let active = true;
    void sounds.tryUnlockIntroAudio().then((running) => {
      if (!active || !running) return;
      setAudioUnlocked(true);
      audioUnlockedRef.current = true;
      if (!firedAwakeningSfxRef.current) {
        firedAwakeningSfxRef.current = true;
        sounds.playIntroAwakening();
      }
    });
    return () => {
      active = false;
    };
  }, []);

  // Dispara som de abertura + transições harmônicas sincronizadas com o progresso visual
  useEffect(() => {
    if (!audioUnlocked || phase === 'climax' || phase === 'curtain_open') return;
    if (!firedAwakeningSfxRef.current) {
      firedAwakeningSfxRef.current = true;
      sounds.playIntroAwakening();
    }
    SEVEN_ELEMENTAL_CARDS.forEach((card, idx) => {
      if (progress >= card.flipThreshold && !firedFlipSetRef.current.has(idx)) {
        firedFlipSetRef.current.add(idx);
        sounds.playIntroCardFlip(idx);
      }
    });
    if (progress >= 72 && !firedJokerSfxRef.current) {
      firedJokerSfxRef.current = true;
      sounds.playIntroJokerSeal();
    }
  }, [progress, audioUnlocked, phase]);

  // Ondas visuais coloridas no Canvas quando cada uma das 7 cartas vira em 3D
  const flippedVisualRef = useRef<Set<number>>(new Set());
  useEffect(() => {
    if (reducedMotion) return;
    const maxSpread = Math.min(185, Math.max(94, Math.round(viewport.w * 0.24)));
    SEVEN_ELEMENTAL_CARDS.forEach((card, idx) => {
      if (progress >= card.flipThreshold && !flippedVisualRef.current.has(idx)) {
        flippedVisualRef.current.add(idx);
        pendingRipplesRef.current.push({
          x: viewport.w * 0.5 + card.xOffsetPct * maxSpread,
          y: viewport.h * 0.42 + card.yLiftPx,
          radius: 12,
          maxRadius: 96,
          alpha: 0.85,
          color: card.color
        });
      }
    });
  }, [progress, reducedMotion, viewport.w, viewport.h]);

  const executeGateOpenFinale = useCallback(
    (withAudio: boolean) => {
      if (doneRef.current) return;
      doneRef.current = true;
      setProgress(100);
      progressRef.current = 100;
      setPhase('climax');
      phaseRef.current = 'climax';

      if (withAudio && !sounds.isAllAudioMuted()) {
        sounds.unlockAudio();
        sounds.playIntroGateReveal();
      }

      const climaxHoldMs = reducedMotion ? 160 : 420;
      const musicCrossfadeMs = reducedMotion ? 180 : 460;
      const curtainOpenMs = reducedMotion ? 220 : 680;

      // Aciona a música da Home ("Prelúdio do Grimório") enquanto o acorde sustentado em Lá menor da abertura ainda ressoa!
      scheduleTimer(() => {
        onHandOffMenuMusicRef.current?.();
      }, musicCrossfadeMs);

      scheduleTimer(() => {
        setPhase('curtain_open');
        phaseRef.current = 'curtain_open';
        scheduleTimer(() => {
          onCompleteRef.current();
        }, curtainOpenMs);
      }, climaxHoldMs);
    },
    [reducedMotion, scheduleTimer]
  );

  // Coreografia de progresso orientada pela prontidão real de fontes + DOM
  useEffect(() => {
    const startTs = performance.now();
    const minShowcaseMs = reducedMotion ? 800 : 2850;
    const hardCapMs = reducedMotion ? 1300 : 3900;
    let assetsReady = false;
    let rafId = 0;

    const markReady = () => {
      assetsReady = true;
    };

    const fontsReady =
      typeof document !== 'undefined' && document.fonts && document.fonts.ready
        ? document.fonts.ready
        : Promise.resolve();
    const docReady =
      typeof document !== 'undefined' && document.readyState === 'complete'
        ? Promise.resolve()
        : new Promise<void>((resolve) => {
            const onLoad = () => {
              window.removeEventListener('load', onLoad);
              resolve();
            };
            window.addEventListener('load', onLoad, { once: true });
            scheduleTimer(() => {
              window.removeEventListener('load', onLoad);
              resolve();
            }, 1100);
          });

    void Promise.all([fontsReady, docReady]).then(markReady).catch(markReady);
    scheduleTimer(() => setCanSkip(true), 350);

    const tickProgress = (now: number) => {
      if (doneRef.current || phaseRef.current === 'ready_gate') return;
      const elapsed = now - startTs;
      const t = Math.min(1, elapsed / minShowcaseMs);
      const eased = t < 0.74 ? (t / 0.74) * 0.78 : 0.78 + ((t - 0.74) / 0.26) * 0.22;
      const cap = assetsReady ? 100 : 93;
      const next = Math.min(cap, Math.round(6 + eased * (cap - 6)));
      setProgress(next);
      progressRef.current = next;

      if ((assetsReady && elapsed >= minShowcaseMs) || elapsed >= hardCapMs) {
        // Se áudio já está ativo (ou usuário silenciou tudo), abre os portais automaticamente com transição musical suave!
        // Se o navegador bloqueou autoplay até o 1º clique, aguarda o toque épico no portal para garantir o som da abertura!
        if (audioUnlockedRef.current || sounds.isAudioRunning() || sounds.isAllAudioMuted()) {
          executeGateOpenFinale(true);
        } else {
          setProgress(100);
          progressRef.current = 100;
          setPhase('ready_gate');
          phaseRef.current = 'ready_gate';
        }
        return;
      }
      rafId = requestAnimationFrame(tickProgress);
    };

    rafId = requestAnimationFrame(tickProgress);
    return () => cancelAnimationFrame(rafId);
  }, [executeGateOpenFinale, reducedMotion, scheduleTimer]);

  // Interação do usuário: desbloqueia áudio imediatamente; no portal pronto (ou após skip) dispara o clímax sonoro
  const handleUserEngage = useCallback(() => {
    if (doneRef.current) return;
    const wasLocked = !audioUnlockedRef.current && !sounds.isAudioRunning();
    if (wasLocked && !sounds.isAllAudioMuted()) {
      sounds.unlockAudio();
      setAudioUnlocked(true);
      audioUnlockedRef.current = true;
      // Se tocou cedo durante Ato I/II, desperta o áudio imediatamente sem pular o espetáculo!
      if (phaseRef.current === 'awakening' && progressRef.current < 82) {
        if (!firedAwakeningSfxRef.current) {
          firedAwakeningSfxRef.current = true;
          sounds.playIntroAwakening();
        }
        return;
      }
    }
    if (phaseRef.current === 'ready_gate' || canSkip) {
      executeGateOpenFinale(true);
    }
  }, [canSkip, executeGateOpenFinale]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        handleUserEngage();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleUserEngage]);

  // Motor Canvas 2D HiDPI: Cosmos, Runas em Profundidade 3D, 7 Feixes Bézier, Ondas por Carta, Speedlines e Explosão Final
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const particles: CanvasParticle[] = [];
    const starCount = reducedMotion ? 30 : 88;
    for (let i = 0; i < starCount; i++) {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 16,
        vy: -(10 + Math.random() * 28),
        size: 0.9 + Math.random() * 2.2,
        alpha: 0.2 + Math.random() * 0.65,
        life: Math.random() * 3,
        maxLife: 2.5 + Math.random() * 3,
        color: i % 3 === 0 ? '#fde047' : i % 3 === 1 ? '#c084fc' : '#e0f2fe',
        kind: i % 4 === 0 ? 'ember' : 'star'
      });
    }

    const orbitRunes: OrbitRune[] = Array.from({ length: reducedMotion ? 6 : 16 }, (_, i) => ({
      angle: (i / 16) * Math.PI * 2,
      speed: (0.14 + (i % 4) * 0.06) * (i % 2 === 0 ? 1 : -1),
      radiusRatio: 0.24 + (i % 5) * 0.085,
      ySquash: 0.42 + (i % 3) * 0.14,
      size: 6 + (i % 4) * 3.2,
      color: SEVEN_ELEMENTAL_CARDS[i % SEVEN_ELEMENTAL_CARDS.length].color,
      shape: (i % 3) as 0 | 1 | 2,
      spin: (i % 2 === 0 ? 1 : -1) * (0.45 + (i % 3) * 0.25)
    }));

    const activeRipples: SuitRipple[] = [];
    let burstRingRadius = 0;
    let burstRingAlpha = 0;
    let slashProgress = 0;
    let lastTs = performance.now();
    let elapsedTotal = 0;
    let rafId = 0;

    const renderFrame = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
      lastTs = now;
      elapsedTotal += dt;

      const prog = progressRef.current;
      const currPhase = phaseRef.current;
      const cx = width * 0.5;
      const cy = height * 0.43;
      const minDim = Math.min(width, height);

      // Consome ripples pendentes gerados pelas viradas de cartas
      while (pendingRipplesRef.current.length > 0) {
        const rip = pendingRipplesRef.current.shift();
        if (rip) activeRipples.push(rip);
      }

      ctx.clearRect(0, 0, width, height);

      // 1. Halo radial central + feixes de luz volumétricos descendo do topo
      const glowRadius = minDim * (0.3 + (prog / 100) * 0.38);
      const radial = ctx.createRadialGradient(cx, cy, 4, cx, cy, glowRadius);
      radial.addColorStop(0, `rgba(251, 191, 36, ${0.15 + (prog / 100) * 0.26})`);
      radial.addColorStop(0.45, `rgba(147, 51, 234, ${0.1 + (prog / 100) * 0.22})`);
      radial.addColorStop(1, 'rgba(2, 6, 23, 0)');
      ctx.fillStyle = radial;
      ctx.fillRect(0, 0, width, height);

      // Raios celestiais suaves do topo
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (let r = -1; r <= 1; r++) {
        const topX = cx + r * width * 0.22 + Math.sin(elapsedTotal * 0.4 + r) * 18;
        const beamW = width * 0.14;
        const rayGrad = ctx.createLinearGradient(topX, 0, cx + r * width * 0.08, height * 0.85);
        rayGrad.addColorStop(0, `rgba(253, 224, 71, ${0.06 + (prog / 100) * 0.05})`);
        rayGrad.addColorStop(0.65, `rgba(168, 85, 247, ${0.03 + (prog / 100) * 0.03})`);
        rayGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = rayGrad;
        ctx.beginPath();
        ctx.moveTo(topX - beamW * 0.35, 0);
        ctx.lineTo(topX + beamW * 0.35, 0);
        ctx.lineTo(cx + r * width * 0.12 + beamW, height * 0.9);
        ctx.lineTo(cx + r * width * 0.12 - beamW, height * 0.9);
        ctx.closePath();
        ctx.fill();
      }

      // 2. Runas Alquímicas Orbitais em profundidade 3D
      if (!reducedMotion) {
        for (const rune of orbitRunes) {
          rune.angle += rune.speed * dt;
          const rx = Math.cos(rune.angle) * minDim * rune.radiusRatio * 1.45;
          const ry = Math.sin(rune.angle) * minDim * rune.radiusRatio * rune.ySquash;
          const depth = 0.55 + (Math.sin(rune.angle) + 1) * 0.225;
          ctx.save();
          ctx.translate(cx + rx, cy + ry);
          ctx.rotate(elapsedTotal * rune.spin);
          ctx.globalAlpha = depth * (0.22 + (prog / 100) * 0.28);
          ctx.strokeStyle = rune.color;
          ctx.lineWidth = 1.2;
          drawAlchemyRune(ctx, rune.size * depth, rune.shape);
          ctx.restore();
        }
      }

      // 3. 7 Feixes Elementais em Curvas de Bézier convergindo para forjar o Coringa central
      if (!reducedMotion) {
        const outerR = Math.max(width, height) * 0.54;
        const energyProgress = Math.min(1, prog / 96);

        SEVEN_ELEMENTAL_CARDS.forEach((card, idx) => {
          const threshold = card.flipThreshold - 8;
          if (prog < threshold) return;

          const baseAngle =
            (idx / SEVEN_ELEMENTAL_CARDS.length) * Math.PI * 2 -
            Math.PI / 2 +
            elapsedTotal * (0.24 + energyProgress * 0.36);
          const sx = cx + Math.cos(baseAngle) * outerR;
          const sy = cy + Math.sin(baseAngle) * outerR * 0.68;

          const swirlAngle = baseAngle + 0.82;
          const ctrlR = outerR * (0.48 - energyProgress * 0.14);
          const cpx = cx + Math.cos(swirlAngle) * ctrlR;
          const cpy = cy + Math.sin(swirlAngle) * ctrlR * 0.68;

          const beamAlpha = Math.min(0.72, ((prog - threshold) / 24) * 0.58);
          const grad = ctx.createLinearGradient(sx, sy, cx, cy);
          grad.addColorStop(0, `rgba(${card.rgb}, 0)`);
          grad.addColorStop(0.55, `rgba(${card.rgb}, ${beamAlpha * 0.7})`);
          grad.addColorStop(1, `rgba(255, 255, 255, ${beamAlpha})`);

          ctx.strokeStyle = grad;
          ctx.lineWidth = 1.8 + energyProgress * 2.4;
          ctx.beginPath();
          ctx.moveTo(sx, sy);
          ctx.quadraticCurveTo(cpx, cpy, cx, cy);
          ctx.stroke();

          // Dois orbes luminosos viajando pela curva de Bézier
          for (let k = 0; k < 2; k++) {
            const tOrb = (elapsedTotal * (0.68 + idx * 0.05) + idx * 0.14 + k * 0.5) % 1;
            const inv = 1 - tOrb;
            const ox = inv * inv * sx + 2 * inv * tOrb * cpx + tOrb * tOrb * cx;
            const oy = inv * inv * sy + 2 * inv * tOrb * cpy + tOrb * tOrb * cy;
            ctx.fillStyle = k === 0 ? card.color : '#ffffff';
            ctx.beginPath();
            ctx.arc(ox, oy, (k === 0 ? 2.6 : 1.6) + energyProgress * 2.2, 0, Math.PI * 2);
            ctx.fill();
          }
        });

        // 4. Speedlines anime nas bordas durante Ato III (68% -> 100%)
        if (prog >= 68 && currPhase !== 'curtain_open') {
          const speedStrength = Math.min(1, (prog - 68) / 30);
          const lineCount = 40;
          for (let i = 0; i < lineCount; i++) {
            const ang = (i / lineCount) * Math.PI * 2 + Math.sin(elapsedTotal * 2.2 + i) * 0.025;
            const inner = minDim * (0.37 - speedStrength * 0.07 + ((i * 29) % 10) * 0.014);
            const outer = Math.max(width, height) * 0.8;
            ctx.strokeStyle =
              i % 3 === 0
                ? `rgba(251, 191, 36, ${0.16 * speedStrength})`
                : `rgba(192, 132, 252, ${0.14 * speedStrength})`;
            ctx.lineWidth = i % 4 === 0 ? 2.2 : 1.1;
            ctx.beginPath();
            ctx.moveTo(cx + Math.cos(ang) * inner, cy + Math.sin(ang) * inner);
            ctx.lineTo(cx + Math.cos(ang) * outer, cy + Math.sin(ang) * outer);
            ctx.stroke();
          }
        }
      }

      // 5. Ondas de impacto por carta elemental virada
      for (let i = activeRipples.length - 1; i >= 0; i--) {
        const rip = activeRipples[i];
        rip.radius += dt * 210;
        rip.alpha = Math.max(0, rip.alpha - dt * 1.9);
        if (rip.alpha <= 0.01 || rip.radius >= rip.maxRadius) {
          activeRipples.splice(i, 1);
          continue;
        }
        ctx.globalAlpha = rip.alpha;
        ctx.strokeStyle = rip.color;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.arc(rip.x, rip.y, rip.radius, 0, Math.PI * 2);
        ctx.stroke();
      }

      // 6. Clímax Final (80 partículas prismáticas + tripla onda de choque + fenda luminosa)
      if (currPhase === 'climax' && !burstSpawnedRef.current && !reducedMotion) {
        burstSpawnedRef.current = true;
        burstRingRadius = 26;
        burstRingAlpha = 0.98;
        slashProgress = 0.01;
        for (let i = 0; i < 80; i++) {
          const ang = (i / 80) * Math.PI * 2 + (Math.random() - 0.5) * 0.18;
          const spd = 200 + Math.random() * 540;
          const suitColor = SEVEN_ELEMENTAL_CARDS[i % SEVEN_ELEMENTAL_CARDS.length].color;
          particles.push({
            x: cx,
            y: cy,
            vx: Math.cos(ang) * spd,
            vy: Math.sin(ang) * spd,
            size: 2.0 + Math.random() * 3.8,
            alpha: 1,
            life: 0,
            maxLife: 0.48 + Math.random() * 0.45,
            color: i % 3 === 0 ? '#ffffff' : i % 2 === 0 ? '#fde047' : suitColor,
            kind: 'burst'
          });
        }
      }

      // Partículas (estrelas + brasas + explosão)
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        if (p.kind === 'burst') {
          p.life += dt;
          if (p.life >= p.maxLife) {
            particles.splice(i, 1);
            continue;
          }
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.vx *= Math.pow(0.16, dt);
          p.vy *= Math.pow(0.16, dt);
          const ratio = 1 - p.life / p.maxLife;
          ctx.globalAlpha = ratio * p.alpha;
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * ratio, 0, Math.PI * 2);
          ctx.fill();
        } else {
          if (!reducedMotion) {
            const pull = 1 + (prog / 100) * 1.5;
            p.x += p.vx * dt * pull;
            p.y += p.vy * dt * pull;
            if (p.y < -12) {
              p.y = height + 10;
              p.x = Math.random() * width;
            }
            if (p.x < -12) p.x = width + 10;
            if (p.x > width + 12) p.x = -10;
          }
          const twinkle = 0.55 + Math.sin(elapsedTotal * 3.4 + i) * 0.45;
          ctx.globalAlpha = p.alpha * twinkle;
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      if (burstRingAlpha > 0.01) {
        burstRingRadius += dt * Math.max(width, height) * 1.5;
        burstRingAlpha = Math.max(0, burstRingAlpha - dt * 1.9);

        ctx.globalAlpha = burstRingAlpha;
        ctx.strokeStyle = '#fef08a';
        ctx.lineWidth = 4.5;
        ctx.beginPath();
        ctx.arc(cx, cy, burstRingRadius, 0, Math.PI * 2);
        ctx.stroke();

        ctx.globalAlpha = burstRingAlpha * 0.78;
        ctx.strokeStyle = '#c084fc';
        ctx.lineWidth = 2.8;
        ctx.beginPath();
        ctx.arc(cx, cy, burstRingRadius * 0.72, 0, Math.PI * 2);
        ctx.stroke();

        ctx.globalAlpha = burstRingAlpha * 0.55;
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.arc(cx, cy, burstRingRadius * 0.48, 0, Math.PI * 2);
        ctx.stroke();
      }

      if (slashProgress > 0 && slashProgress < 1.45) {
        slashProgress += dt * 3.4;
        const slashHalfW = Math.min(1, slashProgress) * (width * 0.56);
        const slashAlpha = slashProgress < 0.78 ? 0.96 : Math.max(0, 1 - (slashProgress - 0.78) / 0.65);
        const slashGrad = ctx.createLinearGradient(cx - slashHalfW, height * 0.5, cx + slashHalfW, height * 0.5);
        slashGrad.addColorStop(0, 'rgba(251, 191, 36, 0)');
        slashGrad.addColorStop(0.22, `rgba(251, 191, 36, ${slashAlpha})`);
        slashGrad.addColorStop(0.5, `rgba(255, 255, 255, ${slashAlpha})`);
        slashGrad.addColorStop(0.78, `rgba(192, 132, 252, ${slashAlpha})`);
        slashGrad.addColorStop(1, 'rgba(192, 132, 252, 0)');
        ctx.globalAlpha = 1;
        ctx.fillStyle = slashGrad;
        ctx.fillRect(cx - slashHalfW, height * 0.5 - 3.5, slashHalfW * 2, 7);
      }
      ctx.restore();

      rafId = requestAnimationFrame(renderFrame);
    };

    rafId = requestAnimationFrame(renderFrame);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [reducedMotion]);

  const isCurtainOpen = phase === 'curtain_open';
  const isClimax = phase === 'climax';
  const isReadyGate = phase === 'ready_gate';
  const isCompactHeight = viewport.h < 500;
  const maxFanSpreadPx = Math.min(186, Math.max(94, Math.round(viewport.w * 0.24)));
  const fanSpreadFactor = Math.min(1, Math.max(0, (progress - 12) / 48));
  const isGrimoireOpen = progress >= 16;
  const isJokerForged = reducedMotion || progress >= 70;
  const isJokerFlipped = reducedMotion || progress >= 76;
  const litSuitCount = SEVEN_ELEMENTAL_CARDS.filter((c) => progress >= c.flipThreshold).length;

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={language === 'en-US' ? 'Loading Card From Fate' : 'Carregando Card From Fate'}
      onClick={handleUserEngage}
      className={`fixed inset-0 z-[220] overflow-hidden select-none ${
        isCurtainOpen ? 'pointer-events-none' : 'cursor-pointer'
      }`}
    >
      {/* PORTAL SUPERIOR DE OBSIDIANA COM FILIGRANA DOURADA */}
      <div
        aria-hidden="true"
        className={`absolute inset-x-0 top-0 h-1/2 border-b-2 transition-transform duration-600 ease-[cubic-bezier(0.76,0,0.24,1)] overflow-hidden ${
          isCurtainOpen
            ? '-translate-y-full border-amber-300 shadow-[0_10px_46px_rgba(251,191,36,0.85)]'
            : 'translate-y-0 border-amber-500/25'
        }`}
        style={{
          background:
            'radial-gradient(ellipse at 50% 100%, rgba(62, 28, 118, 0.78) 0%, rgba(11, 17, 36, 0.98) 54%, #020617 100%)'
        }}
      >
        <svg viewBox="0 0 1200 320" preserveAspectRatio="none" className="w-full h-full opacity-25">
          {/* Silhuetas do Coliseu Arcano ao fundo */}
          <path
            d="M0 320 L0 120 L70 120 L70 210 A38 38 0 0 1 146 210 L146 120 L210 120 L210 220 A40 40 0 0 1 290 220 L290 140 L340 140 L340 320 Z"
            fill="#0f172a"
            stroke="#fbbf24"
            strokeWidth="1"
          />
          <path
            d="M1200 320 L1200 120 L1130 120 L1130 210 A38 38 0 0 0 1054 210 L1054 120 L990 120 L990 220 A40 40 0 0 0 910 220 L910 140 L860 140 L860 320 Z"
            fill="#0f172a"
            stroke="#c084fc"
            strokeWidth="1"
          />
          {/* Arco de filigrana dourada no encontro dos portais */}
          <path d="M260 318 Q600 220 940 318" fill="none" stroke="#fbbf24" strokeWidth="1.6" opacity="0.65" />
        </svg>
      </div>

      {/* PORTAL INFERIOR DE OBSIDIANA COM FILIGRANA VIOLETA */}
      <div
        aria-hidden="true"
        className={`absolute inset-x-0 bottom-0 h-1/2 border-t-2 transition-transform duration-600 ease-[cubic-bezier(0.76,0,0.24,1)] overflow-hidden ${
          isCurtainOpen
            ? 'translate-y-full border-purple-400 shadow-[0_-10px_46px_rgba(192,132,252,0.85)]'
            : 'translate-y-0 border-purple-500/25'
        }`}
        style={{
          background:
            'radial-gradient(ellipse at 50% 0%, rgba(62, 28, 118, 0.78) 0%, rgba(11, 17, 36, 0.98) 54%, #020617 100%)'
        }}
      >
        <svg viewBox="0 0 1200 320" preserveAspectRatio="none" className="w-full h-full opacity-25">
          <path d="M260 2 Q600 100 940 2" fill="none" stroke="#c084fc" strokeWidth="1.6" opacity="0.65" />
          {/* Obeliscos rúnicos flutuantes nas laterais */}
          <polygon points="88,45 104,20 120,45 114,250 94,250" fill="#0f172a" stroke="#fbbf24" strokeWidth="1.2" />
          <polygon points="1080,45 1096,20 1112,45 1106,250 1086,250" fill="#0f172a" stroke="#c084fc" strokeWidth="1.2" />
        </svg>
      </div>

      {/* CAMADA CANVAS 2D HIDPI */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className={`absolute inset-0 w-full h-full pointer-events-none transition-opacity duration-300 ${
          isCurtainOpen ? 'opacity-0' : 'opacity-100'
        }`}
      />

      {/* Vinheta cinematográfica */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 transition-opacity duration-300 ${
          isCurtainOpen ? 'opacity-0' : 'opacity-100'
        }`}
        style={{
          background:
            'radial-gradient(circle at 50% 45%, transparent 34%, rgba(2, 6, 23, 0.76) 100%)'
        }}
      />

      {/* CONTEÚDO CENTRAL COREOGRAFADO */}
      <div
        className={`relative z-10 w-full h-full flex flex-col items-center justify-center px-4 py-3 transition-all duration-400 ${
          isCurtainOpen
            ? 'opacity-0 scale-110'
            : isClimax
              ? 'opacity-100 scale-[1.04]'
              : 'opacity-100 scale-100'
        }`}
      >
        {/* PALCO PRINCIPAL: Círculo Mágico + Grimório Ancestral + 7 Cartas Elementais 3D + Coringa Forjado */}
        <div
          className={`relative w-full max-w-2xl flex items-center justify-center shrink-0 ${
            isCompactHeight ? 'h-36 mb-1' : 'h-56 sm:h-72 mb-2 sm:mb-3'
          }`}
        >
          {/* Círculo Mágico Multi-anel */}
          <svg
            viewBox="0 0 340 340"
            aria-hidden="true"
            className={`absolute pointer-events-none transition-transform duration-700 ease-out ${
              isCompactHeight ? 'w-44 h-44' : 'w-64 h-64 sm:w-[22rem] sm:h-[22rem]'
            }`}
            style={{
              transform: `scale(${0.42 + Math.min(1, progress / 52) * 0.6})`,
              opacity: Math.min(0.96, 0.35 + (progress / 100) * 0.65)
            }}
          >
            <defs>
              <filter id="cffIntroGlowRich" x="-30%" y="-30%" width="160%" height="160%">
                <feGaussianBlur stdDeviation="2.8" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            <g className="origin-center animate-boot-orbit-cw" filter="url(#cffIntroGlowRich)">
              <circle
                cx="170"
                cy="170"
                r="156"
                fill="none"
                stroke="rgba(251, 191, 36, 0.62)"
                strokeWidth="1.9"
                strokeDasharray="24 8 4 8"
              />
              <circle
                cx="170"
                cy="170"
                r="143"
                fill="none"
                stroke="rgba(192, 132, 252, 0.48)"
                strokeWidth="1.1"
              />
              {Array.from({ length: 14 }).map((_, i) => (
                <polygon
                  key={i}
                  points="170,8 173.5,16 170,22 166.5,16"
                  fill={i % 2 === 0 ? '#fde047' : '#c084fc'}
                  opacity={i % 2 === 0 ? 0.95 : 0.72}
                  transform={`rotate(${(i * 360) / 14} 170 170)`}
                />
              ))}
            </g>

            <g className="origin-center animate-boot-orbit-ccw">
              <circle
                cx="170"
                cy="170"
                r="118"
                fill="none"
                stroke="rgba(251, 191, 36, 0.45)"
                strokeWidth="1.4"
                strokeDasharray="7 5"
              />
              <polygon
                points="170,54 270,228 70,228"
                fill="none"
                stroke="rgba(251, 191, 36, 0.32)"
                strokeWidth="1.2"
              />
              <polygon
                points="170,286 270,112 70,112"
                fill="none"
                stroke="rgba(168, 85, 247, 0.38)"
                strokeWidth="1.2"
              />
            </g>

            <circle
              cx="170"
              cy="170"
              r="58"
              fill="rgba(15, 23, 42, 0.55)"
              stroke="rgba(253, 224, 71, 0.65)"
              strokeWidth="1.6"
            />
          </svg>

          {/* GRIMÓRIO ANCESTRAL (Ato I: abre no centro e libera os 7 Naipes; recua suavemente como base energética) */}
          <div
            aria-hidden="true"
            className="absolute z-10 pointer-events-none transition-all duration-700 ease-out"
            style={{
              transform: isGrimoireOpen
                ? `translateY(${isCompactHeight ? 32 : 52}px) scale(${isJokerForged ? 0.78 : 0.92})`
                : 'translateY(0px) scale(1.12)',
              opacity: isJokerForged ? 0.45 : 0.95
            }}
          >
            <svg viewBox="0 0 180 110" className="w-36 h-22 sm:w-44 sm:h-28 drop-shadow-[0_0_24px_rgba(251,191,36,0.55)]">
              <defs>
                <linearGradient id="cffBookLight" x1="0" y1="1" x2="0" y2="0">
                  <stop offset="0%" stopColor="#fbbf24" stopOpacity="0.8" />
                  <stop offset="55%" stopColor="#c084fc" stopOpacity="0.35" />
                  <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
                </linearGradient>
              </defs>
              {/* Coluna de luz emergindo das páginas abertas */}
              {isGrimoireOpen && (
                <polygon points="50,64 130,64 156,0 24,0" fill="url(#cffBookLight)" />
              )}
              {/* Capa Esquerda */}
              <path
                d="M90 88 L22 72 L30 44 L90 58 Z"
                fill="#1e1b4b"
                stroke="#fbbf24"
                strokeWidth="2.2"
              />
              {/* Capa Direita */}
              <path
                d="M90 88 L158 72 L150 44 L90 58 Z"
                fill="#1e1b4b"
                stroke="#fbbf24"
                strokeWidth="2.2"
              />
              {/* Páginas Iluminadas */}
              <path d="M90 82 L30 68 L36 48 L90 61 Z" fill="#fef3c7" opacity="0.88" />
              <path d="M90 82 L150 68 L144 48 L90 61 Z" fill="#fef3c7" opacity="0.88" />
              {/* Selo Dourado da Lombada */}
              <circle cx="90" cy="74" r="6" fill="#fde047" stroke="#ffffff" strokeWidth="1.5" />
            </svg>
          </div>

          {/* PALCO 3D: OS 7 NAIPES EM LEQUE CRESCENTE + A CARTA CORINGA FORJADA NO CENTRO */}
          <div className="relative w-full h-full flex items-center justify-center cff-perspective-stage">
            {SEVEN_ELEMENTAL_CARDS.map((card, idx) => {
              const isFlipped = reducedMotion || progress >= card.flipThreshold;
              const spreadX = card.xOffsetPct * fanSpreadFactor * maxFanSpreadPx;
              const spreadY = card.yLiftPx * fanSpreadFactor * (isCompactHeight ? 0.65 : 1) + (isJokerForged ? 12 : 0);
              const spreadRot = card.angleDeg * fanSpreadFactor;
              const zIndex = 18 - Math.abs(idx - 3);

              return (
                <div
                  key={card.suit}
                  style={{
                    zIndex,
                    transform: `translate3d(${spreadX}px, ${spreadY}px, 0) rotate(${spreadRot}deg) scale(${
                      isFlipped ? (isCompactHeight ? 0.88 : 1) : 0.86
                    })`
                  }}
                  className="absolute transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
                >
                  <div
                    className={`cff-card-3d ${
                      isCompactHeight ? 'w-12 h-[4.3rem]' : 'w-14 h-20 sm:w-[4.5rem] sm:h-[6.2rem]'
                    } ${isFlipped ? 'is-flipped' : ''}`}
                  >
                    {/* Verso Rúnico */}
                    <div className="cff-card-face cff-card-back border-2 border-amber-400/85 bg-gradient-to-b from-slate-900 via-indigo-950 to-slate-950 shadow-[0_10px_24px_rgba(0,0,0,0.85)] flex items-center justify-center p-1">
                      <div className="w-full h-full border border-amber-400/45 flex items-center justify-center">
                        <svg viewBox="0 0 40 40" className="w-6 h-6" aria-hidden="true">
                          <path d="M20 4 L24 16 L36 20 L24 24 L20 36 L16 24 L4 20 L16 16 Z" fill="#fbbf24" />
                        </svg>
                      </div>
                    </div>

                    {/* Frente Elemental */}
                    <div
                      className={`cff-card-face cff-card-front border-2 bg-gradient-to-b relative overflow-hidden flex flex-col items-center justify-between p-1.5 ${
                        card.borderClass
                      } ${card.bgClass}`}
                      style={{
                        boxShadow: isFlipped
                          ? `0 0 20px rgba(${card.rgb}, 0.52), 0 10px 24px rgba(0,0,0,0.88)`
                          : undefined
                      }}
                    >
                      <SuitCardFrame suit={card.suit} compact />
                      <div className="relative z-10 w-full flex items-center justify-between leading-none">
                        <span className="ui-num font-black" style={{ color: card.color }}>
                          {card.rank}
                        </span>
                        <SuitIcon suit={card.suit} size={11} />
                      </div>
                      <div className="relative z-10 flex items-center justify-center">
                        <SuitIcon suit={card.suit} size={isCompactHeight ? 20 : 25} />
                      </div>
                      <div className="relative z-10 w-full flex items-center justify-end leading-none">
                        <span className="ui-label font-black" style={{ color: card.color }}>
                          {card.suit}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}

            {/* CARTA CORINGA SUPREMA FORJADA NO ATO III (Eleva-se sobre o arco dos 7 Naipes) */}
            <div
              style={{
                zIndex: 40,
                transform: isJokerForged
                  ? `translate3d(0px, ${isCompactHeight ? -14 : -24}px, 0) scale(${
                      isClimax ? 1.24 : isCompactHeight ? 1.02 : 1.15
                    })`
                  : 'translate3d(0px, 28px, 0) scale(0.35)',
                opacity: isJokerForged ? 1 : 0
              }}
              className="absolute transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
            >
              <div
                className={`cff-card-3d ${
                  isCompactHeight ? 'w-14 h-20' : 'w-[4.5rem] h-[6.5rem] sm:w-[5.25rem] sm:h-[7.5rem]'
                } ${isJokerFlipped ? 'is-flipped' : ''}`}
              >
                <div className="cff-card-face cff-card-back border-2 border-amber-300 bg-gradient-to-b from-purple-950 via-slate-950 to-amber-950 flex items-center justify-center p-1.5 shadow-[0_0_32px_rgba(251,191,36,0.6)]">
                  <div className="w-full h-full border border-amber-300/60 flex items-center justify-center">
                    <Sparkles className="w-7 h-7 text-amber-300" />
                  </div>
                </div>

                <div
                  className="cff-card-face cff-card-front border-2 border-amber-300 bg-gradient-to-b from-purple-950 via-slate-950 to-amber-950/90 relative overflow-hidden flex flex-col items-center justify-between p-1.5"
                  style={{
                    boxShadow:
                      '0 0 38px rgba(251,191,36,0.75), 0 0 65px rgba(168,85,247,0.55), 0 12px 28px rgba(0,0,0,0.95)'
                  }}
                >
                  <SuitCardFrame suit="JOKER" compact />
                  {/* Brilho holográfico prismático */}
                  {!reducedMotion && (
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-transparent via-amber-200/35 to-purple-300/30 animate-boot-joker-holo"
                    />
                  )}
                  <div className="relative z-10 w-full flex items-center justify-between leading-none">
                    <span className="ui-num font-black text-amber-300">★</span>
                    <SuitIcon suit="JOKER" size={14} />
                  </div>
                  <div className="relative z-10 flex items-center justify-center">
                    <SuitIcon suit="JOKER" size={isCompactHeight ? 28 : 34} />
                  </div>
                  <div className="relative z-10 w-full text-center leading-none">
                    <span className="ui-label font-black text-amber-200 tracking-wider">JOKER</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* TÍTULO ÉPICO COM ORNAMENTO & CORTE DE LUZ */}
        <div className="relative z-20 text-center mb-2.5 sm:mb-3.5">
          <div className="relative inline-block overflow-hidden px-3 py-0.5">
            <h1
              className={`font-pixel text-2xl sm:text-4xl md:text-5xl tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-amber-100 via-amber-400 to-rose-400 transition-all duration-700 ${
                progress >= 16 ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-3'
              } ${
                isClimax || isReadyGate
                  ? 'brightness-125 drop-shadow-[0_0_28px_rgba(251,191,36,0.85)]'
                  : 'drop-shadow-[0_4px_20px_rgba(251,191,36,0.4)]'
              }`}
            >
              CARD FROM FATE
            </h1>
            {!reducedMotion && progress >= 42 && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 -left-1/3 w-1/3 bg-gradient-to-r from-transparent via-white/60 to-transparent skew-x-[-24deg] animate-boot-title-slash"
              />
            )}
          </div>

          <div className="flex items-center justify-center gap-2.5 mt-1">
            <span className="w-8 sm:w-16 h-px bg-gradient-to-r from-transparent to-amber-400/85" />
            <p className="ui-label text-amber-200/95 tracking-[0.22em]">
              {language === 'en-US'
                ? 'SEVEN SUITS • ONE DESTINY'
                : 'SETE NAIPES • UM DESTINO'}
            </p>
            <span className="w-8 sm:w-16 h-px bg-gradient-to-l from-transparent to-amber-400/85" />
          </div>
        </div>

        {/* 7 Selos Elementais em cascata */}
        {!isCompactHeight && (
          <div className="relative z-20 flex items-center justify-center gap-1.5 sm:gap-2.5 mb-3">
            {SEVEN_ELEMENTAL_CARDS.map((pillar, idx) => {
              const isLit = idx < litSuitCount;
              return (
                <div
                  key={`pillar-${pillar.suit}`}
                  style={{
                    borderColor: isLit ? pillar.color : 'rgba(51, 65, 85, 0.7)',
                    boxShadow: isLit ? `0 0 16px rgba(${pillar.rgb}, 0.7)` : undefined
                  }}
                  className={`w-8 h-8 sm:w-9 sm:h-9 border-2 bg-slate-950/85 flex items-center justify-center transition-all duration-300 ${
                    isLit ? 'scale-110 opacity-100' : 'scale-90 opacity-35 grayscale'
                  }`}
                >
                  <SuitIcon suit={pillar.suit} size={18} />
                </div>
              );
            })}
          </div>
        )}

        {/* ZONA INFERIOR: Barra de Carregamento OU Portal Interativo com Desbloqueio Sonoro */}
        <div className="relative z-20 w-full max-w-sm sm:max-w-md space-y-2">
          {isReadyGate ? (
            <div className="flex flex-col items-center gap-2 animate-fade-in">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleUserEngage();
                }}
                className="arcade-btn w-full px-5 py-3 bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-500 hover:brightness-110 text-slate-950 border-2 border-amber-100 ui-subtitle font-black flex items-center justify-center gap-2 cursor-pointer shadow-[0_0_32px_rgba(251,191,36,0.65)] animate-pulse"
              >
                <Volume2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>
                  {language === 'en-US'
                    ? 'OPEN THE GRIMOIRE (WITH SOUND)'
                    : 'ABRIR O GRIMÓRIO (COM SOM)'}
                </span>
                <Sparkles className="w-4 h-4 shrink-0" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  executeGateOpenFinale(false);
                }}
                className="ui-label text-slate-400 hover:text-slate-200 underline underline-offset-4 cursor-pointer"
              >
                {language === 'en-US' ? 'Enter silently' : 'Entrar sem som'}
              </button>
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between gap-2">
                <span className="ui-label text-amber-200/95 truncate">
                  {getActSubtitle(progress, false, language)}
                </span>
                <span className="ui-num text-amber-300 shrink-0 tabular-nums">{progress}%</span>
              </div>

              <div className="w-full h-3 bg-slate-950/95 border-2 border-amber-400/75 p-0.5 overflow-hidden shadow-[0_0_24px_rgba(245,158,11,0.35)]">
                <div
                  className="h-full bg-gradient-to-r from-sky-400 via-amber-300 to-purple-500 transition-[width] duration-150 ease-out relative overflow-hidden"
                  style={{ width: `${progress}%` }}
                >
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-r from-transparent via-white/75 to-transparent animate-boot-bar-glint"
                  />
                </div>
              </div>

              <div className="h-5 flex items-center justify-center pt-0.5">
                {!audioUnlocked && !sounds.isAllAudioMuted() ? (
                  <span className="ui-label text-amber-300/90 flex items-center gap-1.5 animate-pulse">
                    <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>
                      {language === 'en-US'
                        ? 'Tap anywhere to awaken audio'
                        : 'Toque na tela para despertar o som'}
                    </span>
                  </span>
                ) : (
                  canSkip &&
                  !isCurtainOpen && (
                    <span className="ui-label text-slate-400 animate-fade-in">
                      {language === 'en-US'
                        ? 'Tap or press Enter to skip'
                        : 'Toque ou pressione Enter para pular'}
                    </span>
                  )
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
