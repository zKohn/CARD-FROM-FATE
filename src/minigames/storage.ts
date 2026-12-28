import { MinigameRecord, MinigameRecordsMap } from './types';

export const AMBIENT_MINIGAMES_STORAGE_KEY = 'ambient_minigames_records_v1';

const EMPTY_RECORD: MinigameRecord = {
  bestScore: 0,
  plays: 0,
  updatedAt: 0
};

export function loadAllMinigameRecords(): MinigameRecordsMap {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return {};
    const raw = window.localStorage.getItem(AMBIENT_MINIGAMES_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== 'object') return {};
    const out: MinigameRecordsMap = {};
    for (const [key, value] of Object.entries(parsed as Record<string, unknown>)) {
      if (!value || typeof value !== 'object') continue;
      const rec = value as Partial<MinigameRecord>;
      out[key] = {
        bestScore: typeof rec.bestScore === 'number' && Number.isFinite(rec.bestScore) ? rec.bestScore : 0,
        ...(typeof rec.bestSecondary === 'number' && Number.isFinite(rec.bestSecondary)
          ? { bestSecondary: rec.bestSecondary }
          : {}),
        plays: typeof rec.plays === 'number' && Number.isFinite(rec.plays) ? rec.plays : 0,
        updatedAt: typeof rec.updatedAt === 'number' && Number.isFinite(rec.updatedAt) ? rec.updatedAt : 0
      };
    }
    return out;
  } catch {
    return {};
  }
}

function writeAllMinigameRecords(map: MinigameRecordsMap): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.setItem(AMBIENT_MINIGAMES_STORAGE_KEY, JSON.stringify(map));
  } catch {
    // ignore quota / privacy mode storage errors
  }
}

export function getMinigameRecord(key: string): MinigameRecord {
  const all = loadAllMinigameRecords();
  return all[key] ? { ...all[key]! } : { ...EMPTY_RECORD };
}

export function saveMinigameBestRecord(
  key: string,
  score: number,
  secondary?: number
): MinigameRecord {
  const all = loadAllMinigameRecords();
  const prev = all[key] || { ...EMPTY_RECORD };
  const safeScore = Number.isFinite(score) ? Math.max(0, Math.round(score)) : 0;
  const safeSecondary =
    secondary !== undefined && Number.isFinite(secondary) ? Math.max(0, Math.round(secondary)) : undefined;

  const next: MinigameRecord = {
    bestScore: Math.max(prev.bestScore, safeScore),
    ...(safeSecondary !== undefined || prev.bestSecondary !== undefined
      ? { bestSecondary: Math.max(prev.bestSecondary ?? 0, safeSecondary ?? 0) }
      : {}),
    plays: prev.plays + 1,
    updatedAt: Date.now()
  };

  all[key] = next;
  writeAllMinigameRecords(all);
  return next;
}

export function clearAllMinigameRecords(): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.removeItem(AMBIENT_MINIGAMES_STORAGE_KEY);
  } catch {
    // ignore storage errors
  }
}

const DISCOVERED_MINIGAMES_STORAGE_KEY = 'ambient_minigames_discovered_v1';

export function loadDiscoveredMinigames(): string[] {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return [];
    const raw = window.localStorage.getItem(DISCOVERED_MINIGAMES_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((id): id is string => typeof id === 'string');
  } catch {
    return [];
  }
}

export function recordDiscoveredMinigame(id: string): string[] {
  const prev = loadDiscoveredMinigames();
  if (prev.includes(id)) return prev;
  const next = [...prev, id];
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(DISCOVERED_MINIGAMES_STORAGE_KEY, JSON.stringify(next));
    }
  } catch {
    // ignore storage errors
  }
  return next;
}
