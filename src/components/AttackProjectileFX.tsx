import React, { useEffect, useState, useRef, useMemo } from 'react';
import { CardSuit, CastStyleId } from '../types';
import { getCastStyleMeta } from '../data/cosmeticsAndEasterEggs';
import { sounds } from '../audio/soundSystem';
import { formatGameNumber } from '../utils/numberFormat';

export interface AttackFXState {
  isActive: boolean;
  type: 'player_to_enemy' | 'enemy_to_player';
  element: CardSuit | 'neutral' | 'shadow' | 'light' | 'void' | 'wild';
  comboName?: string;
  animationHint?: string;
  isSpecialSpell?: boolean;
  damage: number;
  targetMaxHp?: number;
  targetCurrentHp?: number;
}

interface AttackProjectileFXProps {
  fxState: AttackFXState | null;
  onImpact: () => void;
  onComplete: () => void;
  onTickDamage?: (currentDamage: number) => void;
  onScreenShakeContinuous?: (active: boolean, isOverkill?: boolean) => void;
  compact?: boolean;
  castStyle?: CastStyleId;
  combatSpeed?: 1 | 2 | 3;
}

interface HitSpark {
  id: string;
  text: string;
  x: number;
  y: number;
}

export type FXPhase = 'cast' | 'travel' | 'barrage' | 'climax' | 'done';

export type SpellAnimationKind = 'quake' | 'boulder' | 'summon' | 'vortex' | 'slash' | 'sanctuary' | 'beam';

export function classifySpellAnimation(comboName?: string): SpellAnimationKind {
  const n = (comboName || '').toLowerCase();
  if (/terremoto|abalo|tect[oô]nico|colapso|fenda|pilar de chamas|pris[aã]o submersa|megatsunami|dil[uú]vio|cemit[eé]rio/.test(n)) {
    return 'quake';
  }
  if (/pedregulho|rocha|meteoro|bombardeio|mete[oó]rica/.test(n)) {
    return 'boulder';
  }
  if (/golem|tit[aã]|drag[aã]o|serpente|anjos|almas|cad[aá]veres|olhar do abismo|olho do fim|despertar|invoca|surja/.test(n)) {
    return 'summon';
  }
  if (/rajada|ventania|turbilh[aã]o|tornado|tempestade|distor[cç][aã]o|singularidade|buraco negro|vazio absoluto|eclipse|sopro/.test(n)) {
    return 'vortex';
  }
  if (/l[aâ]mina|corte|ra[ií]zes cortantes|mil cortes/.test(n)) {
    return 'slash';
  }
  if (/congelar|b[eê]n[cç][aã]o|escudo|press[aã]o divina|julgamento|maldi[cç][aã]o|assombrar|g[eê]nesis/.test(n)) {
    return 'sanctuary';
  }
  return 'beam';
}

export const AttackProjectileFX: React.FC<AttackProjectileFXProps> = ({
  fxState,
  onImpact,
  onComplete,
  onTickDamage,
  onScreenShakeContinuous,
  compact = false,
  castStyle = 'standard',
  combatSpeed = 1
}) => {
  const activeCastStyle: CastStyleId = fxState?.type === 'player_to_enemy' ? castStyle : 'standard';
  const castStyleMeta = getCastStyleMeta(activeCastStyle);
  const [phase, setPhase] = useState<FXPhase>('done');
  const [travelProgress, setTravelProgress] = useState(0);
  const [rollingDamage, setRollingDamage] = useState(0);
  const [hitSparks, setHitSparks] = useState<HitSpark[]>([]);

  // Posições medidas no DOM para garantir que o trajeto vá reto do Mago ao Oponente
  const [positions, setPositions] = useState<{
    src: { x: number; y: number };
    dst: { x: number; y: number };
  }>({
    src: { x: 200, y: 85 },
    dst: { x: 860, y: 85 }
  });

  const onImpactRef = useRef(onImpact);
  const onCompleteRef = useRef(onComplete);
  const onTickDamageRef = useRef(onTickDamage);
  const onScreenShakeRef = useRef(onScreenShakeContinuous);

  onImpactRef.current = onImpact;
  onCompleteRef.current = onComplete;
  onTickDamageRef.current = onTickDamage;
  onScreenShakeRef.current = onScreenShakeContinuous;

  // 1. Cálculo de Durabilidade, Proporção de Dano e Tempos das Fases:
  // Conjuração, Lançamento e Barragem (contagem/retirada de vida) preservam a velocidade padrão original;
  // apenas o Clímax final / finalização do feitiço é mais ágil e acompanha combatSpeed (1x, 2x e 3x Turbo).
  const { tier, isOverkill, castDuration, travelDuration, barrageDuration, climaxDuration, totalDuration, damageRatio } = useMemo(() => {
    const climaxScale = combatSpeed === 3 ? 0.34 : combatSpeed === 2 ? 0.52 : 1.0;
    const scaleClimax = (ms: number) => Math.max(180, Math.round(ms * climaxScale));

    const castTime = fxState?.isSpecialSpell ? 750 : 600;
    const travelTime = fxState?.isSpecialSpell ? 300 : 180;

    if (!fxState) {
      const barrage = 1200;
      const climax = scaleClimax(560);
      return {
        tier: 1 as const,
        isOverkill: false,
        castDuration: castTime,
        travelDuration: travelTime,
        barrageDuration: barrage,
        climaxDuration: climax,
        totalDuration: castTime + travelTime + barrage + climax,
        damageRatio: 0.2
      };
    }

    const maxHp = fxState.targetMaxHp && fxState.targetMaxHp > 0 ? fxState.targetMaxHp : 100;
    const ratio = fxState.damage / maxHp;
    const overkill = ratio >= 1.0;
    const specialClimaxMin = fxState.isSpecialSpell ? 860 : 0;

    if (overkill) {
      // Tier 4: Overkill (> 100% da vida máxima do alvo) — Barragem padrão (5200ms) + Clímax ágil
      const barrage = 5200;
      const climax = scaleClimax(Math.max(fxState.isSpecialSpell ? 1280 : 1080, specialClimaxMin));
      return {
        tier: 4 as const,
        isOverkill: true,
        castDuration: castTime,
        travelDuration: travelTime,
        barrageDuration: barrage,
        climaxDuration: climax,
        totalDuration: castTime + travelTime + barrage + climax,
        damageRatio: ratio
      };
    } else if (ratio > 0.75) {
      // Tier 3: Ataque Devastador — Barragem padrão (5000ms) + Clímax ágil
      const barrage = 5000;
      const climax = scaleClimax(Math.max(940, specialClimaxMin));
      return {
        tier: 3 as const,
        isOverkill: false,
        castDuration: castTime,
        travelDuration: travelTime,
        barrageDuration: barrage,
        climaxDuration: climax,
        totalDuration: castTime + travelTime + barrage + climax,
        damageRatio: ratio
      };
    } else if (ratio > 0.50) {
      // Tier 2: Ataque Pesado — Barragem padrão (2650ms) + Clímax ágil
      const barrage = 2650;
      const climax = scaleClimax(Math.max(760, specialClimaxMin));
      return {
        tier: 2 as const,
        isOverkill: false,
        castDuration: castTime,
        travelDuration: travelTime,
        barrageDuration: barrage,
        climaxDuration: climax,
        totalDuration: castTime + travelTime + barrage + climax,
        damageRatio: ratio
      };
    } else {
      // Tier 1: Ataque Ágil — Barragem padrão (1200ms / 2000ms especial) + Clímax ágil
      const barrage = fxState.isSpecialSpell ? 2000 : 1200;
      const climax = scaleClimax(Math.max(540, specialClimaxMin));
      return {
        tier: 1 as const,
        isOverkill: false,
        castDuration: castTime,
        travelDuration: travelTime,
        barrageDuration: barrage,
        climaxDuration: climax,
        totalDuration: castTime + travelTime + barrage + climax,
        damageRatio: ratio
      };
    }
  }, [fxState, combatSpeed]);

  // Medição precisa dos pontos de início e fim no DOM
  useEffect(() => {
    if (!fxState?.isActive) return;

    const isPlayer = fxState.type === 'player_to_enemy';
    const mageEl = document.getElementById('player-mage-avatar');
    const enemyEl = document.getElementById('opponent-target-corner');

    const winW = typeof window !== 'undefined' ? window.innerWidth : 1200;
    const winH = typeof window !== 'undefined' ? window.innerHeight : 800;

    let magePos = { x: winW * 0.16, y: Math.min(winH * 0.35, 110) };
    let enemyPos = { x: winW * 0.82, y: Math.min(winH * 0.25, 95) };

    const clampPos = (pos: { x: number; y: number }) => ({
      x: Math.max(24, Math.min(winW - 24, pos.x)),
      y: Math.max(24, Math.min(winH - 24, pos.y))
    });

    if (mageEl) {
      const r = mageEl.getBoundingClientRect();
      magePos = clampPos({ x: r.left + r.width * 0.5, y: r.top + r.height * 0.5 });
    }
    if (enemyEl) {
      const r = enemyEl.getBoundingClientRect();
      enemyPos = clampPos({
        x: r.left + r.width * 0.5,
        y: r.top + r.height * 0.5
      });
    }

    const src = isPlayer ? magePos : enemyPos;
    const dst = isPlayer ? enemyPos : magePos;

    setPositions({ src, dst });
  }, [fxState]);

  // 2. Máquina de Estados da Sequência Canônica de Animação:
  // Conjuração (Conjurador Surgindo) -> Lançamento (Atravessando a Tela) -> Dano Contínuo (Barragem) -> Clímax -> Done
  useEffect(() => {
    if (!fxState?.isActive) {
      setPhase('done');
      setRollingDamage(0);
      setHitSparks([]);
      setTravelProgress(0);
      onScreenShakeRef.current?.(false, false);
      return;
    }

    const elCode = String(fxState.element).toUpperCase();
    const soundElement =
      elCode === 'S' || elCode === 'SOMBRA' ? 'shadow' :
      elCode === 'L' || elCode === 'LUZ' ? 'light' :
      elCode === 'V' || elCode === 'VAZIO' ? 'void' : 'neutral';

    // FASE 1: CONJURAÇÃO (Conjurador Surgindo com Círculo Rúnico e Estrela de 8 Pontas)
    setPhase('cast');
    setRollingDamage(0);
    setHitSparks([]);
    setTravelProgress(0);
    if (isOverkill) {
      sounds.playOverkillCharge();
    } else {
      sounds.playAnimeSpellCharge(soundElement);
    }

    // FASE 2: LANÇAMENTO (Dano atravessando a tela uma primeira vez com ponta de projétil supersônica)
    const travelTimer = setTimeout(() => {
      setPhase('travel');
      sounds.playAnimeSpellBlast(soundElement, isOverkill);
    }, castDuration);

    // FASE 3: BARRAGEM (Dano contínuo após o primeiro projétil atingir o alvo)
    // Tremor contínuo em toda a tela (epic para feitiços normais/pesados, cataclysm para overkill)
    const barrageTimer = setTimeout(() => {
      setPhase('barrage');
      onScreenShakeRef.current?.(true, isOverkill);
    }, castDuration + travelDuration);

    // FASE 4: CLÍMAX (Explosão Final e Total de Dano)
    const climaxTimer = setTimeout(() => {
      setPhase('climax');
      onImpactRef.current?.();

      sounds.playAnimeShockwaveImpact(soundElement, isOverkill);
      onScreenShakeRef.current?.(true, isOverkill);
    }, castDuration + travelDuration + barrageDuration);

    // FASE 5: FINALIZADO
    const completeTimer = setTimeout(() => {
      setPhase('done');
      onScreenShakeRef.current?.(false, false);
      onCompleteRef.current?.();
    }, totalDuration);

    return () => {
      clearTimeout(travelTimer);
      clearTimeout(barrageTimer);
      clearTimeout(climaxTimer);
      clearTimeout(completeTimer);
      onScreenShakeRef.current?.(false, false);
    };
  }, [fxState, castDuration, travelDuration, barrageDuration, totalDuration, tier, isOverkill]);

  // 3. Interpolação suave do voo inicial do projétil durante a Fase de Lançamento (Travel)
  useEffect(() => {
    if (phase !== 'travel') {
      setTravelProgress(phase === 'barrage' || phase === 'climax' ? 1 : 0);
      return;
    }

    const startTime = performance.now();
    let animId: number;

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / travelDuration);
      setTravelProgress(progress);
      if (progress < 1) {
        animId = requestAnimationFrame(tick);
      }
    };

    animId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(animId);
  }, [phase, travelDuration]);

  // 4. Efeito da Fase 3: Dano por Segundo em Tempo Real (Rolling Counter & Hit Sparks)
  useEffect(() => {
    if (phase !== 'barrage' || !fxState) return;

    const totalDmg = fxState.damage || 0;
    const startTime = Date.now();
    let sparkId = 0;

    const interval = setInterval(() => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(1, elapsed / barrageDuration);

      // Interpolação suave do dano acumulado
      const currentDmg = Math.round(totalDmg * progress);
      setRollingDamage(currentDmg);
      onTickDamageRef.current?.(currentDmg);

      // Spawna pequenas faíscas numéricas de impacto sobre o alvo
      if (progress < 0.95) {
        sparkId++;
        const deltaTick = Math.max(1, Math.round(totalDmg / (barrageDuration / 180)));
        const offsetX = (Math.random() - 0.5) * 50;
        const offsetY = (Math.random() - 0.5) * 40;
        setHitSparks((prev) => [
          ...prev.slice(-4),
          { id: `spk-${sparkId}`, text: `-${deltaTick}`, x: offsetX, y: offsetY }
        ]);
        if (isOverkill && sparkId % 3 === 0) {
          sounds.playShockwavePulse();
        }
        const elCode = String(fxState.element).toUpperCase();
        sounds.playAnimeBarrageHit(sparkId, elCode);
      }
    }, 140);

    return () => clearInterval(interval);
  }, [phase, fxState, barrageDuration]);

  if (!fxState?.isActive || phase === 'done') return null;

  const isPlayerAttacking = fxState.type === 'player_to_enemy';
  const { src, dst } = positions;
  const animKind = isPlayerAttacking ? classifySpellAnimation(fxState.animationHint || fxState.comboName) : 'beam';

  // Definições visuais de cada um dos 8 Naipes Elementais
  const getElementTheme = () => {
    const el = String(fxState.element).toUpperCase();
    switch (el) {
      case 'F':
      case 'FOGO':
      case 'FIRE':
        return {
          icon: '🔥',
          name: 'Chamas',
          beamGradient: 'from-amber-300 via-orange-500 to-red-600',
          coreGlow: 'rgba(239, 68, 68, 1)',
          strokeColor: '#f97316',
          blastColor: 'bg-rose-600 shadow-[0_0_90px_rgba(244,63,94,1)] ring-4 ring-amber-400',
          textColor: 'text-amber-300',
          runeColor: 'border-amber-500 text-orange-400',
          particles: ['🔥', '✨', '💥']
        };
      case 'W':
      case 'AGUA':
      case 'ÁGUA':
      case 'WATER':
        return {
          icon: '💧',
          name: 'Água',
          beamGradient: 'from-white via-cyan-400 to-blue-600',
          coreGlow: 'rgba(6, 182, 212, 1)',
          strokeColor: '#06b6d4',
          blastColor: 'bg-cyan-500 shadow-[0_0_90px_rgba(6,182,212,1)] ring-4 ring-sky-300',
          textColor: 'text-cyan-300',
          runeColor: 'border-cyan-500 text-sky-400',
          particles: ['💧', '🌊', '❄️']
        };
      case 'E':
      case 'TERRA':
      case 'EARTH':
        return {
          icon: '🪨',
          name: 'Terra',
          beamGradient: 'from-amber-200 via-amber-600 to-stone-900',
          coreGlow: 'rgba(217, 119, 6, 1)',
          strokeColor: '#d97706',
          blastColor: 'bg-amber-600 shadow-[0_0_90px_rgba(217,119,6,1)] ring-4 ring-yellow-400',
          textColor: 'text-amber-400',
          runeColor: 'border-amber-600 text-yellow-500',
          particles: ['🪨', '⛰️', '💥']
        };
      case 'A':
      case 'AR':
      case 'AIR':
        return {
          icon: '🌪️',
          name: 'Ar',
          beamGradient: 'from-white via-teal-300 to-emerald-500',
          coreGlow: 'rgba(20, 184, 166, 1)',
          strokeColor: '#14b8a6',
          blastColor: 'bg-teal-400 shadow-[0_0_90px_rgba(20,184,166,1)] ring-4 ring-emerald-300',
          textColor: 'text-teal-300',
          runeColor: 'border-teal-400 text-emerald-300',
          particles: ['🌪️', '💨', '🌀']
        };
      case 'L':
      case 'LIGHT':
      case 'LUZ':
        return {
          icon: '☀️',
          name: 'Luz',
          beamGradient: 'from-white via-yellow-200 to-amber-400',
          coreGlow: 'rgba(251, 191, 36, 1)',
          strokeColor: '#fbbf24',
          blastColor: 'bg-amber-300 shadow-[0_0_100px_rgba(251,191,36,1)] ring-4 ring-white',
          textColor: 'text-amber-200',
          runeColor: 'border-amber-300 text-yellow-200',
          particles: ['☀️', '✨', '🌟']
        };
      case 'S':
      case 'SHADOW':
      case 'SOMBRA':
        return {
          icon: '🗡️',
          name: 'Sombra',
          beamGradient: 'from-purple-300 via-fuchsia-700 to-slate-950',
          coreGlow: 'rgba(168, 85, 247, 1)',
          strokeColor: '#a855f7',
          blastColor: 'bg-purple-700 shadow-[0_0_90px_rgba(168,85,247,1)] ring-4 ring-fuchsia-400',
          textColor: 'text-purple-300',
          runeColor: 'border-purple-500 text-fuchsia-300',
          particles: ['🗡️', '👁️', '💀']
        };
      case 'V':
      case 'VOID':
      case 'VAZIO':
        return {
          icon: '🌀',
          name: 'Vazio',
          beamGradient: 'from-cyan-300 via-indigo-600 to-black',
          coreGlow: 'rgba(99, 102, 241, 1)',
          strokeColor: '#6366f1',
          blastColor: 'bg-indigo-600 shadow-[0_0_90px_rgba(99,102,241,1)] ring-4 ring-cyan-400',
          textColor: 'text-cyan-300',
          runeColor: 'border-indigo-400 text-cyan-300',
          particles: ['🌀', '🌌', '⚡']
        };
      case 'WILD':
      default:
        return {
          icon: '✨',
          name: 'Arcano',
          beamGradient: 'from-amber-400 via-rose-500 to-cyan-400',
          coreGlow: 'rgba(251, 191, 36, 1)',
          strokeColor: '#f59e0b',
          blastColor: 'bg-amber-600 shadow-[0_0_95px_rgba(251,191,36,1)] ring-4 ring-amber-300',
          textColor: 'text-amber-300',
          runeColor: 'border-amber-400 text-amber-200',
          particles: ['⚡', '💥', '✨']
        };
    }
  };

  const theme = getElementTheme();

  // Geometria Vetorial do Trajeto
  const dx = dst.x - src.x;
  const dy = dst.y - src.y;
  const angleDeg = (Math.atan2(dy, dx) * 180) / Math.PI;

  // Posição atual da ponta do feixe/projétil (move-se durante 'travel' e fixa em 'dst' em 'barrage')
  const currentDstX = phase === 'travel' ? src.x + dx * travelProgress : dst.x;
  const currentDstY = phase === 'travel' ? src.y + dy * travelProgress : dst.y;

  const ringFractions = [0.15, 0.35, 0.55, 0.75, 0.9];

  // Cálculo das hélices duplas espirais ao redor do feixe estável
  const steps = 36;
  const pts1: string[] = [];
  const pts2: string[] = [];
  const waveFreq = 3.5;
  const beamScale = compact ? 0.45 : 1;
  const amp = Math.round((tier === 3 ? 34 : tier === 2 ? 24 : 16) * beamScale);

  const len = Math.max(1, Math.hypot(dx, dy));
  const nx = -dy / len;
  const ny = dx / len;

  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const bx = src.x + dx * t;
    const by = src.y + dy * t;
    const phaseAngle = t * Math.PI * 2 * waveFreq;

    const offset1 = Math.sin(phaseAngle) * amp;
    const offset2 = Math.sin(phaseAngle + Math.PI) * amp;

    const px1 = bx + nx * offset1;
    const py1 = by + ny * offset1;
    const px2 = bx + nx * offset2;
    const py2 = by + ny * offset2;

    if (i === 0) {
      pts1.push(`M ${px1.toFixed(1)} ${py1.toFixed(1)}`);
      pts2.push(`M ${px2.toFixed(1)} ${py2.toFixed(1)}`);
    } else {
      pts1.push(`L ${px1.toFixed(1)} ${py1.toFixed(1)}`);
      pts2.push(`L ${px2.toFixed(1)} ${py2.toFixed(1)}`);
    }
  }

  const helixPath1 = pts1.join(' ');
  const helixPath2 = pts2.join(' ');

  // Cálculo da velocidade de dano por segundo (DPS)
  const elapsedSec = Math.max(0.4, barrageDuration / 1000);
  const currentDPS = Math.round(rollingDamage / (elapsedSec || 1));

  // Posição segura do balão de dano (DPS e Dano Total)
  const winW = typeof window !== 'undefined' ? window.innerWidth : 1200;
  const winH = typeof window !== 'undefined' ? window.innerHeight : 800;
  const balloonPos = compact
    ? {
        x: isPlayerAttacking
          ? Math.min(winW - 110, Math.max(110, dst.x - 40))
          : Math.max(150, Math.min(winW - 150, winW * 0.45)),
        y: Math.max(68, Math.min(winH - 85, dst.y + 42))
      }
    : isPlayerAttacking
    ? {
        x: Math.min(winW - 200, Math.max(200, dst.x)),
        y: Math.max(165, dst.y + 75)
      }
    : {
        x: Math.max(280, Math.min(winW - 220, winW * 0.28)),
        y: Math.max(190, dst.y + 95)
      };

  return (
    <div className="fixed inset-0 z-50 pointer-events-none select-none overflow-hidden">
      {/* ========================================================================= */}
      {/* 1. CAMADA VETORIAL SVG: JATO KAMEHAMEHA EM VOO / CONTÍNUO                 */}
      {/* ========================================================================= */}
      <svg className="absolute inset-0 w-full h-full pointer-events-none z-30 overflow-visible">
        <defs>
          {/* Gradiente Direcional ao Longo do Feixe Principal */}
          <linearGradient id="kamehamehaGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="1" />
            <stop offset="6%" stopColor="#ffffff" stopOpacity="0.95" />
            <stop offset="14%" stopColor={theme.strokeColor} stopOpacity="1" />
            <stop offset="85%" stopColor={theme.strokeColor} stopOpacity="1" />
            <stop offset="96%" stopColor="#ffffff" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="1" />
          </linearGradient>

          {/* Gradiente Secundário de Plasma */}
          <linearGradient id="plasmaInnerGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="1" />
            <stop offset="25%" stopColor={theme.strokeColor} stopOpacity="0.9" />
            <stop offset="75%" stopColor={theme.strokeColor} stopOpacity="0.9" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="1" />
          </linearGradient>

          {/* Filtro de Bloom Anime Amplo */}
          <filter id="animeBloomWide" x="-100%" y="-100%" width="300%" height="300%">
            <feGaussianBlur stdDeviation={tier === 3 ? "28" : tier === 2 ? "20" : "14"} result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>

          {/* Filtro de Bloom Médio para Camada de Plasma */}
          <filter id="animeBloomMid" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation={tier === 3 ? "14" : tier === 2 ? "10" : "7"} result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* ANIMAÇÃO TEMÁTICA POR TIPO DE FEITIÇO (Ativa em 'travel' e 'barrage') */}
        {(phase === 'travel' || phase === 'barrage') && animKind === 'quake' && (
          <g>
            {/* Ondas sísmicas concêntricas no chão sob o alvo */}
            <ellipse
              cx={dst.x}
              cy={dst.y + 34}
              rx={Math.round(85 * travelProgress + (phase === 'barrage' ? 30 : 0))}
              ry={Math.round(24 * travelProgress + 6)}
              fill="none"
              stroke={theme.strokeColor}
              strokeWidth="4"
              strokeOpacity="0.8"
              className="animate-ring-shock"
            />
            <ellipse
              cx={dst.x}
              cy={dst.y + 34}
              rx={Math.round(130 * travelProgress + 10)}
              ry={Math.round(34 * travelProgress + 8)}
              fill="none"
              stroke="#ffffff"
              strokeWidth="2"
              strokeOpacity="0.55"
            />
            {/* Rachaduras luminosas no solo */}
            <path
              d={`M ${dst.x - 130} ${dst.y + 40} L ${dst.x - 65} ${dst.y + 24} L ${dst.x - 20} ${dst.y + 44} L ${dst.x + 15} ${dst.y + 18} L ${dst.x + 68} ${dst.y + 42} L ${dst.x + 135} ${dst.y + 26}`}
              fill="none"
              stroke={theme.strokeColor}
              strokeWidth={tier >= 3 ? 10 : 7}
              strokeLinecap="round"
              strokeLinejoin="round"
              style={{ filter: 'url(#animeBloomMid)' }}
            />
            <path
              d={`M ${dst.x - 130} ${dst.y + 40} L ${dst.x - 65} ${dst.y + 24} L ${dst.x - 20} ${dst.y + 44} L ${dst.x + 15} ${dst.y + 18} L ${dst.x + 68} ${dst.y + 42} L ${dst.x + 135} ${dst.y + 26}`}
              fill="none"
              stroke="#ffffff"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            {/* Estilhaços/pilares irrompendo do chão */}
            <polygon points={`${dst.x - 36},${dst.y + 32} ${dst.x - 20},${dst.y - 45} ${dst.x - 6},${dst.y + 32}`} fill={theme.strokeColor} opacity="0.85" />
            <polygon points={`${dst.x + 8},${dst.y + 30} ${dst.x + 26},${dst.y - 58} ${dst.x + 42},${dst.y + 30}`} fill="#ffffff" opacity="0.85" />
          </g>
        )}

        {(phase === 'travel' || phase === 'barrage') && animKind === 'boulder' && (
          <g>
            {[0, 1, 2].map((bIdx) => {
              const offset = bIdx * 36 - 36;
              const startX = dst.x - 110 + offset;
              const startY = dst.y - 190 - bIdx * 30;
              const bx = startX + (dst.x + offset * 0.45 - startX) * travelProgress;
              const by = startY + (dst.y - startY) * travelProgress;
              const r = tier >= 3 ? 28 : 20;
              return (
                <g key={`boulder-${bIdx}`}>
                  <line
                    x1={startX}
                    y1={startY}
                    x2={bx}
                    y2={by}
                    stroke={theme.strokeColor}
                    strokeWidth="10"
                    strokeOpacity="0.45"
                    strokeLinecap="round"
                  />
                  <polygon
                    points={`${bx},${by - r} ${bx + r * 0.9},${by - r * 0.3} ${bx + r * 0.7},${by + r * 0.8} ${bx - r * 0.7},${by + r * 0.9} ${bx - r},${by - r * 0.2}`}
                    fill="#57534e"
                    stroke={theme.strokeColor}
                    strokeWidth="3"
                  />
                </g>
              );
            })}
          </g>
        )}

        {(phase === 'travel' || phase === 'barrage') && animKind === 'summon' && (
          <g className={phase === 'barrage' ? 'animate-pulse' : ''}>
            {/* Portal de invocação atrás do alvo + entidade elemental em ataque contínuo */}
            <circle
              cx={dst.x}
              cy={dst.y - 12}
              r={Math.round(86 * travelProgress + 12)}
              fill="none"
              stroke={theme.strokeColor}
              strokeWidth="4"
              strokeDasharray="14 8"
              className="animate-spin"
              style={{ transformOrigin: `${dst.x}px ${dst.y - 12}px`, filter: 'url(#animeBloomMid)' }}
            />
            <polygon
              points={`${dst.x},${dst.y - 90} ${dst.x + 68},${dst.y + 34} ${dst.x - 68},${dst.y + 34}`}
              fill={theme.strokeColor}
              fillOpacity="0.24"
              stroke="#ffffff"
              strokeWidth="2.5"
            />
            {/* Garras/Punhos/Asas golpeando continuamente o alvo */}
            <path
              d={`M ${dst.x - 78} ${dst.y - 54} Q ${dst.x} ${dst.y - 12} ${dst.x + 74} ${dst.y + 42}`}
              fill="none"
              stroke="#ffffff"
              strokeWidth="6"
              strokeLinecap="round"
              style={{ filter: 'url(#animeBloomMid)' }}
            />
            <path
              d={`M ${dst.x + 78} ${dst.y - 54} Q ${dst.x} ${dst.y - 12} ${dst.x - 74} ${dst.y + 42}`}
              fill="none"
              stroke={theme.strokeColor}
              strokeWidth="6"
              strokeLinecap="round"
              style={{ filter: 'url(#animeBloomMid)' }}
            />
          </g>
        )}

        {(phase === 'travel' || phase === 'barrage') && animKind === 'vortex' && (
          <g>
            <circle
              cx={dst.x}
              cy={dst.y}
              r={Math.round(92 * travelProgress + 10)}
              fill={theme.strokeColor}
              fillOpacity="0.15"
              stroke={theme.strokeColor}
              strokeWidth="5"
              strokeDasharray="24 12"
              className="animate-spin"
              style={{ transformOrigin: `${dst.x}px ${dst.y}px`, filter: 'url(#animeBloomMid)' }}
            />
            <circle
              cx={dst.x}
              cy={dst.y}
              r={Math.round(52 * travelProgress + 6)}
              fill="none"
              stroke="#ffffff"
              strokeWidth="3.5"
              strokeDasharray="16 10"
              className="animate-counter-spin"
              style={{ transformOrigin: `${dst.x}px ${dst.y}px` }}
            />
            <circle cx={dst.x} cy={dst.y} r="18" fill="#020617" stroke={theme.strokeColor} strokeWidth="3" />
          </g>
        )}

        {(phase === 'travel' || phase === 'barrage') && animKind === 'slash' && (
          <g>
            <path
              d={`M ${dst.x - 95} ${dst.y - 75} Q ${dst.x} ${dst.y - 10} ${dst.x + 95} ${dst.y + 75}`}
              fill="none"
              stroke="#ffffff"
              strokeWidth="8"
              strokeLinecap="round"
              style={{ filter: 'url(#animeBloomMid)' }}
            />
            <path
              d={`M ${dst.x + 95} ${dst.y - 75} Q ${dst.x} ${dst.y - 10} ${dst.x - 95} ${dst.y + 75}`}
              fill="none"
              stroke={theme.strokeColor}
              strokeWidth="8"
              strokeLinecap="round"
              style={{ filter: 'url(#animeBloomMid)' }}
            />
            <path
              d={`M ${dst.x - 110} ${dst.y} L ${dst.x + 110} ${dst.y}`}
              fill="none"
              stroke="#ffffff"
              strokeWidth="5"
              strokeLinecap="round"
            />
          </g>
        )}

        {(phase === 'travel' || phase === 'barrage') && animKind === 'sanctuary' && (
          <g>
            <circle
              cx={dst.x}
              cy={dst.y}
              r={Math.round(78 * travelProgress + 12)}
              fill={theme.strokeColor}
              fillOpacity="0.16"
              stroke={theme.strokeColor}
              strokeWidth="4"
              style={{ filter: 'url(#animeBloomMid)' }}
            />
            <rect
              x={dst.x - 28}
              y={0}
              width="56"
              height={dst.y + 60}
              fill={theme.strokeColor}
              fillOpacity="0.22"
            />
            <line
              x1={dst.x}
              y1={0}
              x2={dst.x}
              y2={dst.y + 60}
              stroke="#ffffff"
              strokeWidth="6"
              strokeOpacity="0.85"
            />
          </g>
        )}

        {/* FEIXE DE ENERGIA (Ativo durante o voo 'travel' e durante o fluxo contínuo 'barrage' para projéteis/feixes) */}
        {(phase === 'travel' || phase === 'barrage') && animKind === 'beam' && (
          <>
            {/* 1. Manto Externo de Expansão Térmica / Radiação Colossal */}
            <line
              x1={src.x}
              y1={src.y}
              x2={currentDstX}
              y2={currentDstY}
              stroke={theme.strokeColor}
              strokeWidth={Math.round((tier === 3 ? 140 : tier === 2 ? 96 : 68) * beamScale)}
              strokeOpacity="0.22"
              strokeLinecap="round"
              style={{ filter: 'url(#animeBloomWide)' }}
            />

            {/* 2. Halo Secundário de Energia Expansiva */}
            <line
              x1={src.x}
              y1={src.y}
              x2={currentDstX}
              y2={currentDstY}
              stroke={theme.strokeColor}
              strokeWidth={Math.round((tier === 3 ? 98 : tier === 2 ? 68 : 48) * beamScale)}
              strokeOpacity="0.38"
              strokeLinecap="round"
              style={{ filter: 'url(#animeBloomMid)' }}
            />

            {/* 3. Jato Principal Cilíndrico de Plasma Denso */}
            <line
              x1={src.x}
              y1={src.y}
              x2={currentDstX}
              y2={currentDstY}
              stroke="url(#kamehamehaGrad)"
              strokeWidth={Math.round((tier === 3 ? 68 : tier === 2 ? 48 : 32) * beamScale)}
              strokeOpacity="0.95"
              strokeLinecap="round"
            />

            {/* 4. Filamento Neon de Alta Densidade */}
            <line
              x1={src.x}
              y1={src.y}
              x2={currentDstX}
              y2={currentDstY}
              stroke="#ffffff"
              strokeWidth={Math.round((tier === 3 ? 24 : tier === 2 ? 16 : 10) * beamScale)}
              strokeOpacity="0.92"
              strokeLinecap="round"
            />

            {/* 5. Núcleo Nuclear Incandescente Central Branco Puro */}
            <line
              x1={src.x}
              y1={src.y}
              x2={currentDstX}
              y2={currentDstY}
              stroke="#ffffff"
              strokeWidth={Math.round((tier === 3 ? 14 : tier === 2 ? 9 : 6) * beamScale)}
              strokeLinecap="round"
              strokeOpacity="1"
            />

            {/* 6 & 7. Hélices Duplas e Anéis de Condensação: ativam após o feixe se estabelecer ('barrage') */}
            {phase === 'barrage' && (
              <>
                <path
                  d={helixPath1}
                  fill="none"
                  stroke="#ffffff"
                  strokeWidth={tier === 3 ? "4.5" : tier === 2 ? "3.5" : "2.5"}
                  strokeDasharray="24 16"
                  strokeOpacity="0.9"
                  strokeLinecap="round"
                  className="animate-beam-stream"
                />
                <path
                  d={helixPath2}
                  fill="none"
                  stroke={theme.strokeColor}
                  strokeWidth={tier === 3 ? "5.5" : tier === 2 ? "4.5" : "3"}
                  strokeDasharray="20 20"
                  strokeOpacity="0.85"
                  strokeLinecap="round"
                  className="animate-beam-stream"
                />

                {ringFractions.map((t, idx) => {
                  const rx = src.x + dx * t;
                  const ry = src.y + dy * t;
                  return (
                    <g key={`ring-group-${idx}`}>
                      <ellipse
                        cx={rx}
                        cy={ry}
                        rx={tier === 3 ? 42 : tier === 2 ? 30 : 20}
                        ry={tier === 3 ? 18 : tier === 2 ? 14 : 9}
                        transform={`rotate(${angleDeg + 90}, ${rx}, ${ry})`}
                        stroke={theme.strokeColor}
                        strokeWidth="3.5"
                        fill="none"
                        className="opacity-75 animate-ring-shock"
                      />
                      <ellipse
                        cx={rx}
                        cy={ry}
                        rx={tier === 3 ? 24 : tier === 2 ? 18 : 12}
                        ry={tier === 3 ? 10 : tier === 2 ? 8 : 5}
                        transform={`rotate(${angleDeg + 90}, ${rx}, ${ry})`}
                        stroke="#ffffff"
                        strokeWidth="2"
                        fill="none"
                        className="opacity-90 animate-ring-shock"
                      />
                    </g>
                  );
                })}
              </>
            )}
          </>
        )}
      </svg>

      {/* ========================================================================= */}
      {/* 2. CÍRCULO MÁGICO DE CONJURAÇÃO MÍSTICO & ESTRELA DE 8 PONTAS (ORIGEM)     */}
      {/* ========================================================================= */}
      {(phase === 'cast' || phase === 'travel' || phase === 'barrage') && (
        <div
          style={{ left: `${src.x}px`, top: `${src.y}px` }}
          className={`absolute -translate-x-1/2 -translate-y-1/2 z-40 pointer-events-none flex items-center justify-center overflow-visible ${compact ? 'scale-50' : ''}`}
        >
          {/* 1. Nebulosa Cósmica Etérea / Aura Mística de Fundo */}
          <div
            className="absolute w-56 h-56 sm:w-72 sm:h-72 rounded-full opacity-70 blur-2xl animate-mystic-aura pointer-events-none"
            style={{
              background: `radial-gradient(circle, ${theme.coreGlow} 0%, rgba(255,255,255,0.45) 35%, transparent 70%)`
            }}
          />

          {/* 2. Ondas de Choque Arcanas Concêntricas em Expansão */}
          <div
            className="absolute w-36 h-36 sm:w-48 sm:h-48 rounded-full border-2 border-white/60 animate-ping opacity-60"
            style={{ animationDuration: '1.4s' }}
          />
          <div
            className="absolute w-24 h-24 sm:w-32 sm:h-32 rounded-full border border-amber-300/80 animate-ping opacity-75"
            style={{ animationDuration: '0.9s' }}
          />

          {/* Camada exclusiva do Estilo de Conjuração desbloqueável */}
          {activeCastStyle !== 'standard' && (
            <>
              <div
                aria-hidden="true"
                className="absolute w-64 h-64 sm:w-80 sm:h-80 rounded-full opacity-55 blur-xl animate-pulse pointer-events-none"
                style={{
                  background: `radial-gradient(circle, ${theme.coreGlow} 0%, ${castStyleMeta.accentColor}44 45%, transparent 72%)`
                }}
              />
              {activeCastStyle === 'runic_nova' && (
                <div
                  aria-hidden="true"
                  className="absolute w-56 h-56 sm:w-72 sm:h-72 rounded-full border-4 border-dashed animate-spin pointer-events-none"
                  style={{ borderColor: castStyleMeta.accentColor, animationDuration: '2.4s' }}
                />
              )}
              {activeCastStyle === 'meteor_impact' && (
                <div
                  aria-hidden="true"
                  className="absolute w-44 h-44 sm:w-60 sm:h-60 rotate-45 border-2 animate-ping pointer-events-none"
                  style={{ borderColor: castStyleMeta.accentColor, animationDuration: '1.05s' }}
                />
              )}
              {activeCastStyle === 'eclipse_pulse' && (
                <div
                  aria-hidden="true"
                  className="absolute w-44 h-44 sm:w-56 sm:h-56 rounded-full bg-slate-950/65 border-2 pointer-events-none animate-pulse"
                  style={{ borderColor: castStyleMeta.accentColor, boxShadow: `0 0 38px ${castStyleMeta.accentColor}` }}
                />
              )}
              {activeCastStyle === 'solar_zenith' && (
                <div
                  aria-hidden="true"
                  className="absolute w-60 h-60 sm:w-76 sm:h-76 rounded-full border-2 animate-spin pointer-events-none"
                  style={{
                    borderColor: `${castStyleMeta.accentColor} #ffffff transparent #ffffff`,
                    animationDuration: '1.8s'
                  }}
                />
              )}
              {activeCastStyle === 'abyssal_vortex' && (
                <div
                  aria-hidden="true"
                  className="absolute w-64 h-64 sm:w-80 sm:h-80 rounded-full border-[5px] border-dotted animate-spin pointer-events-none"
                  style={{
                    borderColor: castStyleMeta.accentColor,
                    boxShadow: `inset 0 0 36px ${castStyleMeta.accentColor}88`,
                    animationDuration: '1.3s',
                    animationDirection: 'reverse'
                  }}
                />
              )}
              {activeCastStyle === 'crimson_judgment' && (
                <>
                  <div
                    aria-hidden="true"
                    className="absolute w-56 h-2 rotate-45 pointer-events-none animate-pulse"
                    style={{ background: `linear-gradient(90deg, transparent, ${castStyleMeta.accentColor}, #fde68a, ${castStyleMeta.accentColor}, transparent)` }}
                  />
                  <div
                    aria-hidden="true"
                    className="absolute w-56 h-2 -rotate-45 pointer-events-none animate-pulse"
                    style={{ background: `linear-gradient(90deg, transparent, ${castStyleMeta.accentColor}, #fde68a, ${castStyleMeta.accentColor}, transparent)` }}
                  />
                </>
              )}
            </>
          )}

          {/* 3. Mandala Sagrada Rúnica Externa (Giro Arcano no Sentido Horário) */}
          <svg
            viewBox="0 0 200 200"
            className="w-48 h-48 sm:w-64 sm:h-64 animate-arcane-mandala overflow-visible absolute pointer-events-none drop-shadow-[0_0_16px_rgba(255,255,255,0.7)]"
          >
            {/* Círculo Perimetral Pontilhado de Contenção */}
            <circle
              cx="100"
              cy="100"
              r="94"
              fill="none"
              stroke={theme.strokeColor}
              strokeWidth="1.5"
              strokeDasharray="4 4"
              opacity="0.8"
            />
            {/* Trilho de Runas Antigas (Elder Futhark) */}
            <circle
              cx="100"
              cy="100"
              r="87"
              fill="none"
              stroke="#ffffff"
              strokeWidth="2"
              opacity="0.9"
            />
            <circle
              cx="100"
              cy="100"
              r="73"
              fill="none"
              stroke={theme.strokeColor}
              strokeWidth="1.5"
              strokeDasharray="8 6"
              opacity="0.85"
            />

            {/* Runas Arcanas Gravadas em Círculo (12 Glifos Antigos) */}
            {[
              { char: 'ᚠ', deg: 0 },
              { char: 'ᚢ', deg: 30 },
              { char: 'ᚦ', deg: 60 },
              { char: 'ᚨ', deg: 90 },
              { char: 'ᚱ', deg: 120 },
              { char: 'ᚲ', deg: 150 },
              { char: 'ᚷ', deg: 180 },
              { char: 'ᚹ', deg: 210 },
              { char: 'ᚺ', deg: 240 },
              { char: 'ᚾ', deg: 270 },
              { char: 'ᛁ', deg: 300 },
              { char: 'ᛃ', deg: 330 },
            ].map((rune, idx) => {
              const rad = (rune.deg * Math.PI) / 180;
              const rx = 100 + 80 * Math.cos(rad);
              const ry = 100 + 80 * Math.sin(rad);
              return (
                <text
                  key={`rune-${idx}`}
                  x={rx}
                  y={ry}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fontSize="10"
                  fontWeight="bold"
                  fill="#ffffff"
                  transform={`rotate(${rune.deg + 90}, ${rx}, ${ry})`}
                  style={{ filter: `drop-shadow(0 0 4px ${theme.coreGlow})` }}
                >
                  {rune.char}
                </text>
              );
            })}

            {/* Geometria Sagrada: Octagrama Místico (Dois Quadrados Intercalados a 45 Graus) */}
            <rect
              x="53"
              y="53"
              width="94"
              height="94"
              fill="none"
              stroke="#ffffff"
              strokeWidth="1.6"
              strokeDasharray="12 4"
              opacity="0.85"
              transform="rotate(0 100 100)"
            />
            <rect
              x="53"
              y="53"
              width="94"
              height="94"
              fill="none"
              stroke={theme.strokeColor}
              strokeWidth="1.6"
              strokeDasharray="12 4"
              opacity="0.85"
              transform="rotate(45 100 100)"
            />

            {/* 8 Raios Solares Interiores Conectando ao Núcleo */}
            {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
              <line
                key={`spoke-${deg}`}
                x1={100 + 26 * Math.cos((deg * Math.PI) / 180)}
                y1={100 + 26 * Math.sin((deg * Math.PI) / 180)}
                x2={100 + 52 * Math.cos((deg * Math.PI) / 180)}
                y2={100 + 52 * Math.sin((deg * Math.PI) / 180)}
                stroke="#ffffff"
                strokeWidth="1.5"
                opacity="0.75"
              />
            ))}
          </svg>

          {/* 4. Anel Astral em Contra-Giro com Estrelas Celestes */}
          <svg
            viewBox="0 0 200 200"
            className="w-40 h-40 sm:w-52 sm:h-52 animate-counter-spin overflow-visible absolute pointer-events-none"
          >
            <circle
              cx="100"
              cy="100"
              r="48"
              fill="none"
              stroke="#ffffff"
              strokeWidth="1.5"
              strokeDasharray="6 8"
              opacity="0.9"
            />
            {[0, 45, 90, 135, 180, 225, 270, 315].map((deg, i) => {
              const rad = (deg * Math.PI) / 180;
              const starX = 100 + 48 * Math.cos(rad);
              const starY = 100 + 48 * Math.sin(rad);
              return (
                <text
                  key={`star-${i}`}
                  x={starX}
                  y={starY}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fontSize="9"
                  fill="#ffffff"
                  transform={`rotate(${deg}, ${starX}, ${starY})`}
                  style={{ filter: `drop-shadow(0 0 5px #ffffff)` }}
                >
                  {i % 2 === 0 ? '✦' : '✧'}
                </text>
              );
            })}
          </svg>

          {/* 5. Super Estrela Arcana de 8 Pontas Radiante (Conforme Desenho do Usuário) */}
          <div className="absolute inset-0 flex items-center justify-center animate-star-flare pointer-events-none">
            {/* Feixes Cardinais Principais com Efeito Prisma/Diamante */}
            <div className="absolute w-52 h-4 sm:w-72 sm:h-5 bg-gradient-to-r from-transparent via-white to-transparent rounded-full opacity-95 shadow-[0_0_35px_#ffffff]" />
            <div className="absolute w-4 h-52 sm:w-5 sm:h-72 bg-gradient-to-b from-transparent via-white to-transparent rounded-full opacity-95 shadow-[0_0_35px_#ffffff]" />
            {/* Feixes Diagonais Secundários em X */}
            <div className="absolute w-40 h-2.5 sm:w-56 sm:h-3 bg-gradient-to-r from-transparent via-white to-transparent rounded-full rotate-45 opacity-90 shadow-[0_0_24px_#ffffff]" />
            <div className="absolute w-40 h-2.5 sm:w-56 sm:h-3 bg-gradient-to-r from-transparent via-white to-transparent rounded-full -rotate-45 opacity-90 shadow-[0_0_24px_#ffffff]" />
          </div>

          {/* 6. Orbe de Carga de Plasma Denso */}
          <div
            className={`w-28 h-28 sm:w-36 sm:h-36 rounded-full ${theme.blastColor} animate-charge-pulse opacity-85 shadow-[0_0_50px_${theme.coreGlow}]`}
          />

          {/* 7. Núcleo Incandescente com Diamante Místico e Ícone Elemental */}
          <div className="absolute w-14 h-14 sm:w-16 sm:h-16 rounded-xl rotate-45 bg-white shadow-[0_0_40px_#ffffff] flex items-center justify-center border-2 border-amber-200">
            <span className="-rotate-45 text-lg sm:text-2xl drop-shadow-[0_2px_4px_rgba(0,0,0,0.5)]">
              {theme.icon}
            </span>
          </div>

          {/* 8. Motes Arcanos Flutuantes Orbitando a Conjuração */}
          <div className="absolute w-44 h-44 animate-spin pointer-events-none" style={{ animationDuration: '6s' }}>
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-2.5 h-2.5 rounded-full bg-white shadow-[0_0_12px_#fff]" />
            <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-2 h-2 rounded-full bg-amber-300 shadow-[0_0_10px_#fde047]" />
            <div className="absolute left-0 top-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-cyan-300 shadow-[0_0_10px_#67e8f9]" />
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 2.5. PONTA DO PROJÉTIL EM VOO (Apenas para feitiços de feixe/projétil)    */}
      {/* ========================================================================= */}
      {phase === 'travel' && animKind === 'beam' && (
        <div
          style={{
            left: `${currentDstX}px`,
            top: `${currentDstY}px`,
            transform: `translate(-50%, -50%) rotate(${angleDeg}deg)`
          }}
          className="absolute z-50 pointer-events-none flex items-center justify-center"
        >
          {/* Domo Frontal de Impacto de Projétil em Voo */}
          <div
            className={`w-20 h-20 sm:w-24 sm:h-24 rounded-full ${theme.blastColor} animate-head-pulse opacity-95 shadow-[0_0_55px_${theme.coreGlow}]`}
          />
          {/* Núcleo Incandescente Branco do Projétil */}
          <div className="absolute w-10 h-10 rounded-full bg-white shadow-[0_0_35px_#ffffff] animate-ping" />

          {/* Cone de Choque Supersônico atrás da ponta */}
          <div
            className="absolute -left-8 w-16 h-20 border-r-4 border-white rounded-r-full opacity-85"
            style={{ filter: 'drop-shadow(0 0 12px #ffffff)' }}
          />

          {/* Mini Estrela Brilhante no Nariz do Projétil */}
          <div className="absolute w-24 h-2 bg-white rounded-full opacity-95 shadow-[0_0_20px_#fff]" />
          <div className="absolute w-2 h-24 bg-white rounded-full opacity-95 shadow-[0_0_20px_#fff]" />
        </div>
      )}

      {/* ========================================================================= */}
      {/* 3. IMPACTO E BARRAGEM NO ALVO + BALÃO DE DANO CONTÍNUO (DPS)               */}
      {/* ========================================================================= */}
      {phase === 'barrage' && (
        <>
          {/* Domo de Colisão e Faíscas EXATAMENTE no Ponto de Impacto (dst.x, dst.y) */}
          <div
            style={{ left: `${dst.x}px`, top: `${dst.y}px` }}
            className={`absolute -translate-x-1/2 -translate-y-1/2 z-40 pointer-events-none flex items-center justify-center ${compact ? 'scale-55' : ''}`}
          >
            {/* Ondas de Choque Pulsantes Contínuas em Overkill durante a Barragem */}
            {isOverkill && (
              <>
                <div className="absolute w-80 h-80 sm:w-96 sm:h-96 rounded-full border-4 border-white/70 animate-ping opacity-75" />
                <div
                  className="absolute w-[450px] h-[450px] rounded-full border-2 border-amber-400/60 animate-ping opacity-60"
                  style={{ animationDelay: '0.2s' }}
                />
              </>
            )}

            {/* Domo de Impacto de Plasma Contínuo */}
            <div
              className={`w-36 h-36 sm:w-48 sm:h-48 rounded-full ${theme.blastColor} animate-ping opacity-85`}
              style={{ animationDuration: '0.65s' }}
            />
            <div className="absolute w-20 h-20 rounded-full bg-white opacity-95 shadow-[0_0_35px_#fff] animate-pulse" />

            {/* Faíscas numéricas menores pulando no ponto exato de impacto */}
            {hitSparks.map((spk) => (
              <div
                key={spk.id}
                style={{ transform: `translate(${spk.x}px, ${spk.y}px)` }}
                className="absolute font-pixel font-bold text-sm sm:text-base text-white drop-shadow-[0_2px_4px_rgba(0,0,0,1)] animate-damage-pop"
              >
                {spk.text}
              </div>
            ))}
          </div>

          {/* BALÃO DE DANO POR SEGUNDO */}
          <div
            style={{ left: `${balloonPos.x}px`, top: `${balloonPos.y}px` }}
            className={`absolute -translate-x-1/2 -translate-y-1/2 z-50 pointer-events-none flex flex-col items-center gap-1.5 animate-fade-in max-w-[85vw] ${compact ? 'scale-75' : ''}`}
          >
            {/* Badge de Intensidade / Tier */}
            <div
              className={`font-pixel text-[9px] sm:text-[10px] px-3.5 py-1 rounded-none border uppercase tracking-wider flex items-center gap-1.5 shadow-2xl backdrop-blur-md whitespace-nowrap ${
                isOverkill
                  ? 'bg-red-950/95 text-yellow-300 border-yellow-400 animate-pulse'
                  : tier === 3
                  ? 'bg-rose-950/95 text-rose-300 border-rose-500 animate-pulse'
                  : tier === 2
                  ? 'bg-amber-950/95 text-amber-200 border-amber-400'
                  : 'bg-slate-950/95 text-blue-200 border-blue-400'
              }`}
            >
              <span>{theme.icon}</span>
              <span>{fxState.comboName || theme.name}</span>
            </div>

            {/* Contador de Dano Contínuo Rolando em Tempo Real */}
            <div className="flex items-baseline gap-2 bg-slate-950/98 border-2 border-white px-4 py-1.5 shadow-[0_0_30px_rgba(0,0,0,0.95)] whitespace-nowrap">
              <span className="font-pixel text-xs text-slate-300 font-bold">DANO:</span>
              <span className="font-header font-black text-2xl sm:text-4xl text-rose-400 drop-shadow-[0_2px_8px_rgba(244,63,94,1)]">
                -{formatGameNumber(rollingDamage)}
              </span>
              <span className="font-pixel text-[10px] text-amber-300 font-bold ml-1">
                [{formatGameNumber(currentDPS)} DMG/S]
              </span>
            </div>

            {/* Alerta de Dano Devastador / Overkill */}
            {isOverkill ? (
              <span className="font-pixel text-[9px] bg-red-600 text-white font-black px-2.5 py-0.5 animate-bounce shadow-lg border border-yellow-300 whitespace-nowrap">
                ☠️ PODER CATACLÍSMICO: +{Math.round(damageRatio * 100)}% DA VIDA!
              </span>
            ) : tier === 3 ? (
              <span className="font-pixel text-[10px] bg-red-600 text-white font-black px-2 py-0.5 animate-bounce shadow-md whitespace-nowrap">
                ⚡ FEITIÇO CATASTRÓFICO! TREMOR MÁXIMO!
              </span>
            ) : null}
          </div>
        </>
      )}

      {/* ========================================================================= */}
      {/* 4. FASE DE CLÍMAX: EXPLOSÃO FINAL & BALÃO DE DANO TOTAL                    */}
      {/* ========================================================================= */}
      {phase === 'climax' && (
        <>
          {/* CLARÃO TOTAL DE TELA (FLASHBANG) EM OVERKILL */}
          {isOverkill && (
            <div className="fixed inset-0 z-[60] pointer-events-none bg-white animate-flashbang" />
          )}

          {/* Efeitos de Explosão no Ponto de Impacto (dst.x, dst.y) */}
          <div
            style={{ left: `${dst.x}px`, top: `${dst.y}px` }}
            className={`absolute -translate-x-1/2 -translate-y-1/2 z-40 pointer-events-none flex items-center justify-center ${compact ? 'scale-55' : ''}`}
          >
            {/* ONDAS DE CHOQUE EXPANSIVAS GIGANTESCAS EM OVERKILL (>100% HP) */}
            {isOverkill && (
              <>
                <div className="absolute w-[140vw] h-[140vw] max-w-[1600px] max-h-[1600px] rounded-full border-8 border-white animate-shockwave-expand opacity-90 shadow-[0_0_80px_rgba(255,255,255,1)]" />
                <div
                  className="absolute w-[105vw] h-[105vw] max-w-[1200px] max-h-[1200px] rounded-full border-6 border-amber-300 animate-shockwave-expand opacity-90 shadow-[0_0_60px_rgba(251,191,36,1)]"
                  style={{ animationDelay: '0.12s' }}
                />
                <div
                  className="absolute w-[75vw] h-[75vw] max-w-[850px] max-h-[850px] rounded-full border-4 border-rose-500 animate-shockwave-expand opacity-95 shadow-[0_0_50px_rgba(244,63,94,1)]"
                  style={{ animationDelay: '0.24s' }}
                />
              </>
            )}

            {/* Mega Onda de Choque Expansiva */}
            <div
              style={{ animationDuration: `${climaxDuration}ms` }}
              className={`w-56 h-56 sm:w-72 sm:h-72 rounded-full ${theme.blastColor} animate-impact-expand opacity-95`}
            />

            {/* Clímax exclusivo do Estilo de Conjuração desbloqueável */}
            {activeCastStyle !== 'standard' && (
              <>
                <div
                  aria-hidden="true"
                  className="absolute w-72 h-72 sm:w-96 sm:h-96 rounded-full border-4 animate-shockwave-expand pointer-events-none opacity-85"
                  style={{
                    borderColor: castStyleMeta.accentColor,
                    boxShadow: `0 0 50px ${castStyleMeta.accentColor}`
                  }}
                />
                {(activeCastStyle === 'solar_zenith' || activeCastStyle === 'runic_nova') && (
                  <div
                    aria-hidden="true"
                    className="absolute w-80 h-5 rotate-0 rounded-full blur-[1px] animate-pulse pointer-events-none"
                    style={{ background: `linear-gradient(90deg, transparent, ${castStyleMeta.accentColor}, #ffffff, ${castStyleMeta.accentColor}, transparent)` }}
                  />
                )}
                {activeCastStyle === 'eclipse_pulse' && (
                  <div
                    aria-hidden="true"
                    className="absolute w-40 h-40 rounded-full bg-slate-950/75 border-4 pointer-events-none animate-ping"
                    style={{ borderColor: castStyleMeta.accentColor, animationDuration: '0.85s' }}
                  />
                )}
                {activeCastStyle === 'meteor_impact' && (
                  <div
                    aria-hidden="true"
                    className="absolute w-64 h-64 rotate-45 border-4 pointer-events-none animate-shockwave-expand"
                    style={{ borderColor: castStyleMeta.accentColor }}
                  />
                )}
                {activeCastStyle === 'abyssal_vortex' && (
                  <div
                    aria-hidden="true"
                    className="absolute w-56 h-56 rounded-full border-4 border-dashed animate-spin pointer-events-none"
                    style={{ borderColor: castStyleMeta.accentColor, boxShadow: `0 0 44px ${castStyleMeta.accentColor}` }}
                  />
                )}
                {activeCastStyle === 'crimson_judgment' && (
                  <>
                    <div
                      aria-hidden="true"
                      className="absolute w-72 h-4 rotate-45 rounded-full pointer-events-none animate-pulse"
                      style={{ background: `linear-gradient(90deg, transparent, ${castStyleMeta.accentColor}, #fef08a, ${castStyleMeta.accentColor}, transparent)` }}
                    />
                    <div
                      aria-hidden="true"
                      className="absolute w-72 h-4 -rotate-45 rounded-full pointer-events-none animate-pulse"
                      style={{ background: `linear-gradient(90deg, transparent, ${castStyleMeta.accentColor}, #fef08a, ${castStyleMeta.accentColor}, transparent)` }}
                    />
                  </>
                )}
              </>
            )}

            {/* Clarão Cruzado em X */}
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-80 h-4 bg-white rounded-full transform rotate-45 animate-pulse shadow-[0_0_40px_rgba(255,255,255,1)]" />
              <div className="w-80 h-4 bg-white rounded-full transform -rotate-45 animate-pulse shadow-[0_0_40px_rgba(255,255,255,1)]" />
            </div>

            {/* Partículas de Fragmentos Radiais */}
            <div className="absolute inset-0 flex items-center justify-center text-3xl animate-ping">
              <span className="-translate-x-20 -translate-y-16">{theme.particles[0]}</span>
              <span className="translate-x-20 -translate-y-18">{theme.particles[1]}</span>
              <span className="-translate-x-18 translate-y-18">{theme.particles[2]}</span>
              <span className="translate-x-18 translate-y-16">{theme.particles[0]}</span>
            </div>
          </div>

          {/* BALÃO CLIMÁTICO FINAL: TOTAL DE DANO */}
          <div
            style={{
              left: `${balloonPos.x}px`,
              top: `${balloonPos.y}px`,
              animationDuration: `${climaxDuration}ms`
            }}
            className={`absolute -translate-x-1/2 -translate-y-1/2 z-50 pointer-events-none flex flex-col items-center gap-2 animate-damage-pop max-w-[90vw] ${compact ? 'scale-75' : ''}`}
          >
            {isOverkill && (
              <div className="font-pixel text-[10px] sm:text-xs bg-gradient-to-r from-red-600 via-rose-500 to-amber-500 text-white font-black px-4 py-1.5 border-2 border-yellow-300 animate-bounce shadow-[0_0_35px_rgba(239,68,68,1)] uppercase tracking-widest whitespace-nowrap flex items-center gap-2">
                <span>⚡</span>
                <span>ANIQUILAÇÃO TOTAL! ({Math.round(damageRatio * 100)}% OVERKILL)</span>
                <span>💀</span>
              </div>
            )}

            <div className="font-header font-black text-xs sm:text-sm px-4 py-1 rounded-none border-2 uppercase tracking-wider bg-slate-950/98 border-amber-400 text-amber-300 shadow-[0_0_25px_rgba(251,191,36,0.8)] flex items-center gap-2 whitespace-nowrap">
              <span className="text-base">{theme.icon}</span>
              <span className="font-pixel tracking-wide">{fxState.comboName?.toUpperCase()}</span>
            </div>

            <div className="font-pixel text-2xl sm:text-4xl md:text-5xl font-black text-white drop-shadow-[0_4px_16px_rgba(0,0,0,1)] bg-rose-600 px-6 py-2.5 rounded-none border-4 border-white shadow-[0_0_45px_rgba(225,29,72,1)] animate-bounce whitespace-nowrap">
              -{fxState.damage} DANO TOTAL!
            </div>
          </div>
        </>
      )}
    </div>
  );
};
