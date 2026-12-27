// Desafio Diário com Seed Fixa (Daily Arcane Run) — Card From Fate
// Todo jogador que jogar no mesmo dia (YYYY-MM-DD) recebe o mesmo Grimório,
// Expedição, Selo de Risco, Fada inicial e ordem embaralhada do baralho.

import { DUNGEONS } from './dungeons';
import { FAIRIES, GRIMOIRES } from './equipment';
import { RISK_SEALS, RiskSealId } from './riskSeals';
import { DailyChallengeRecord, DungeonDefinition, FairyItem, GrimoireItem } from '../types';
import type { AppLanguage } from '../i18n/translations';
import { formatGameNumber } from '../utils/numberFormat';

export interface DailyChallengeSpec {
  dateKey: string; // YYYY-MM-DD
  seedNumber: number;
  grimoire: GrimoireItem;
  dungeon: DungeonDefinition;
  startingFairy: FairyItem;
  riskSeals: RiskSealId[];
  startingCoins: number;
  isWeekendSpecial: boolean;
}

export function getTodayDateKey(now: Date = new Date()): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/** Hash determinístico FNV-1a 32-bit para converter dateKey em seed numérica estável. */
export function hashStringToSeed(input: string): number {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h >>> 0;
}

/** PRNG determinístico Mulberry32 (retorna floats em [0, 1)). */
export function createSeededRng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Embaralhamento Fisher-Yates determinístico com seed fixa (não muta o array original). */
export function seededShuffle<T>(items: readonly T[], seed: number): T[] {
  const arr = [...items];
  const rng = createSeededRng(seed);
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  return arr;
}

function isWeekendDateKey(dateKey: string): boolean {
  const parts = dateKey.split('-').map(Number);
  if (parts.length !== 3 || parts.some((n) => Number.isNaN(n))) return false;
  const dt = new Date(parts[0], parts[1] - 1, parts[2]);
  const dow = dt.getDay();
  return dow === 0 || dow === 6;
}

export function getDailyChallengeSpec(dateKey: string = getTodayDateKey()): DailyChallengeSpec {
  const seedNumber = hashStringToSeed(`CFF_DAILY_${dateKey}`);
  const rng = createSeededRng(seedNumber);

  // Grimórios interessantes (evita o comum básico para todo dia parecer especial)
  const grimoirePool = GRIMOIRES.filter((g) => g.rarity !== 'common');
  const grimoire = grimoirePool[Math.floor(rng() * grimoirePool.length)] || GRIMOIRES[0];

  // Expedições de 3 a 5 andares para runs diárias ágeis e competitivas
  const dungeonPool = DUNGEONS.filter(
    (d) =>
      d.totalFloors >= 3 &&
      d.totalFloors <= 5 &&
      d.difficulty !== 'iniciante' &&
      d.difficulty !== 'supremo'
  );
  const dungeon = dungeonPool[Math.floor(rng() * dungeonPool.length)] || DUNGEONS[0];

  // Fada inicial temática para moldar a estratégia do dia
  const fairyPool = FAIRIES.filter((f) => f.rarity === 'rare' || f.rarity === 'epic' || f.rarity === 'common');
  const startingFairy = fairyPool[Math.floor(rng() * fairyPool.length)] || FAIRIES[0];

  // 1 Selo de Risco em dias úteis; 2 Selos de Risco aos fins de semana (Desafio Especial)
  const isWeekendSpecial = isWeekendDateKey(dateKey);
  const shuffledSeals = seededShuffle(RISK_SEALS, seedNumber ^ 0x9e3779b9);
  const sealCount = isWeekendSpecial ? 2 : 1;
  const riskSeals = shuffledSeals.slice(0, sealCount).map((s) => s.id);

  return {
    dateKey,
    seedNumber,
    grimoire,
    dungeon,
    startingFairy,
    riskSeals,
    startingCoins: 8,
    isWeekendSpecial
  };
}

export interface DailyScoreInput {
  floorsCleared: number;
  totalFloors: number;
  totalDamageDealt: number;
  maxHit: number;
  handsPlayed: number;
  remainingHpRatio: number; // 0..1
  victory: boolean;
  riskSealsCount: number;
}

export function computeDailyScore(input: DailyScoreInput): number {
  const floorPoints = Math.max(0, input.floorsCleared) * 450;
  const victoryBonus = input.victory ? 1500 : 0;
  const damagePoints = Math.min(2500, Math.round(Math.sqrt(Math.max(0, input.totalDamageDealt)) * 18));
  const maxHitBonus = Math.min(1200, Math.round(Math.sqrt(Math.max(0, input.maxHit)) * 14));
  const speedEfficiency = input.victory
    ? Math.max(0, Math.round((30 - Math.min(30, input.handsPlayed)) * 45))
    : 0;
  const hpBonus = input.victory ? Math.round(Math.max(0, Math.min(1, input.remainingHpRatio)) * 400) : 0;
  const raw = floorPoints + victoryBonus + damagePoints + maxHitBonus + speedEfficiency + hpBonus;
  const sealMultiplier = 1 + Math.max(0, input.riskSealsCount) * 0.15;
  return Math.max(100, Math.round(raw * sealMultiplier));
}

export function buildDailyShareText(
  spec: DailyChallengeSpec,
  record: DailyChallengeRecord,
  lang: AppLanguage = 'pt-BR'
): string {
  const statusBadge = record.victory
    ? lang === 'en-US'
      ? 'VICTORY'
      : 'VITÓRIA'
    : lang === 'en-US'
      ? `FLOOR ${record.floorsCleared}/${spec.dungeon.totalFloors}`
      : `ANDAR ${record.floorsCleared}/${spec.dungeon.totalFloors}`;

  if (lang === 'en-US') {
    return [
      `CARD FROM FATE — Daily Arcane Run (${spec.dateKey})`,
      `Result: ${statusBadge} • Score: ${record.bestScore.toLocaleString('en-US')} pts`,
      `Grimoire: ${spec.grimoire.name} • Dungeon: ${spec.dungeon.name}`,
      `Max Hit: ${formatGameNumber(record.maxHit)} • Hands: ${record.handsPlayed} • Risk Seals: ${spec.riskSeals.length}`,
      `#CardFromFateDaily`
    ].join('\n');
  }

  return [
    `CARD FROM FATE — Desafio Diário (${spec.dateKey})`,
    `Resultado: ${statusBadge} • Pontuação: ${record.bestScore.toLocaleString('pt-BR')} pts`,
    `Grimório: ${spec.grimoire.name} • Expedição: ${spec.dungeon.name}`,
    `Maior Golpe: ${formatGameNumber(record.maxHit)} • Mãos: ${record.handsPlayed} • Selos: ${spec.riskSeals.length}`,
    `#CardFromFateDaily`
  ].join('\n');
}
