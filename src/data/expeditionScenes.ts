import { DungeonDifficulty } from '../types';

export type ExpeditionSceneKey =
  | 'bosque_espinhos'
  | 'acampamento_ladroes'
  | 'raizes'
  | 'cripta'
  | 'mare'
  | 'ravina_ogros'
  | 'refugio_costa'
  | 'pinaculo'
  | 'bosque_elfico'
  | 'fenda_espectros'
  | 'sepulcro'
  | 'laboratorio_kairo'
  | 'vortice_vazio'
  | 'cupula_celestial'
  | 'torre_infinita'
  | 'arena_torneio'
  | 'treino'
  | 'sanctum_home'
  | 'sanctum_perfil';

export type WeatherEffectType =
  | 'fire_embers'
  | 'rain_storm'
  | 'sand_wind'
  | 'water_falls'
  | 'underwater'
  | 'wind_leaves'
  | 'spores_drip'
  | 'runes_arcane'
  | 'void_vortex'
  | 'celestial_rays'
  | 'soul_flames';

export interface FloorWeatherProfile {
  primary: WeatherEffectType;
  secondary?: WeatherEffectType;
  lightning?: boolean;
  intensity: number; // 0.65 a 1.45
  accent: string;
  secondaryAccent: string;
}

export interface ExpeditionPalette {
  base: [number, number, number];
  c1: [number, number, number];
  speed: number;
  skyTop: string;
  skyMid: string;
  fogColor: string;
  rimLight: string;
  horizon: string;
  accent: string;
  secondaryAccent: string;
  silhouetteFar: string;
  silhouetteMid: string;
  silhouetteNear: string;
  glow: string;
  textAccent: string;
  borderColor: string;
}

export interface DifficultyIntensity {
  speedMult: number;
  glowOpacity: number;
  vignetteOpacity: number;
  fxLevel: 1 | 2 | 3;
  label: string;
}

export const DIFFICULTY_INTENSITY: Record<DungeonDifficulty, DifficultyIntensity> = {
  iniciante: { speedMult: 0.78, glowOpacity: 0.34, vignetteOpacity: 0.44, fxLevel: 1, label: 'INICIANTE' },
  facil: { speedMult: 0.88, glowOpacity: 0.42, vignetteOpacity: 0.48, fxLevel: 1, label: 'FÁCIL' },
  medio: { speedMult: 1.0, glowOpacity: 0.52, vignetteOpacity: 0.54, fxLevel: 2, label: 'MÉDIO' },
  dificil: { speedMult: 1.15, glowOpacity: 0.62, vignetteOpacity: 0.6, fxLevel: 2, label: 'DIFÍCIL' },
  expert: { speedMult: 1.28, glowOpacity: 0.72, vignetteOpacity: 0.66, fxLevel: 3, label: 'EXPERT' },
  supremo: { speedMult: 1.42, glowOpacity: 0.82, vignetteOpacity: 0.72, fxLevel: 3, label: 'SUPREMO' }
};

export function resolveExpeditionSceneKey(dungeonId?: string | null, isTrainingMode?: boolean): ExpeditionSceneKey {
  if (isTrainingMode || !dungeonId) return 'treino';
  if (dungeonId === 'endless-tower') return 'torre_infinita';
  if (dungeonId.startsWith('tournament-')) return 'arena_torneio';
  if (dungeonId.startsWith('dungeon-bosque-espinhos')) return 'bosque_espinhos';
  if (dungeonId.startsWith('dungeon-acampamento-ladroes')) return 'acampamento_ladroes';
  if (dungeonId.startsWith('dungeon-raizes')) return 'raizes';
  if (dungeonId.startsWith('dungeon-cripta-subterranea')) return 'cripta';
  if (dungeonId.startsWith('dungeon-mare')) return 'mare';
  if (dungeonId.startsWith('dungeon-ravina-ogros')) return 'ravina_ogros';
  if (dungeonId.startsWith('dungeon-refugio-costa')) return 'refugio_costa';
  if (dungeonId.startsWith('dungeon-pinaculo')) return 'pinaculo';
  if (dungeonId.startsWith('dungeon-bosque-elfico')) return 'bosque_elfico';
  if (dungeonId.startsWith('dungeon-fenda-espectros')) return 'fenda_espectros';
  if (dungeonId.startsWith('dungeon-sepulcro')) return 'sepulcro';
  if (dungeonId.startsWith('dungeon-laboratorio-kairo')) return 'laboratorio_kairo';
  if (dungeonId.startsWith('dungeon-vortice-vazio')) return 'vortice_vazio';
  if (dungeonId.startsWith('dungeon-cupula-celestial')) return 'cupula_celestial';
  return 'treino';
}

export const EXPEDITION_PALETTES: Record<ExpeditionSceneKey, ExpeditionPalette> = {
  bosque_espinhos: {
    base: [9 / 255, 26 / 255, 16 / 255],
    c1: [30 / 255, 118 / 255, 68 / 255],
    speed: 0.24,
    skyTop: '#06150e',
    skyMid: '#123824',
    fogColor: 'rgba(52,211,153,0.16)',
    rimLight: '#6ee7b7',
    horizon: 'linear-gradient(180deg, rgba(6,22,14,0.22) 0%, rgba(16,52,32,0.44) 62%, rgba(4,12,8,0.92) 100%)',
    accent: '#34d399',
    secondaryAccent: '#a3e635',
    silhouetteFar: '#123322',
    silhouetteMid: '#0a2115',
    silhouetteNear: '#040d08',
    glow: 'radial-gradient(ellipse at 50% 64%, rgba(52,211,153,0.3), transparent 62%)',
    textAccent: 'text-emerald-300',
    borderColor: 'rgba(52,211,153,0.65)'
  },
  acampamento_ladroes: {
    base: [28 / 255, 16 / 255, 9 / 255],
    c1: [176 / 255, 96 / 255, 34 / 255],
    speed: 0.26,
    skyTop: '#160d09',
    skyMid: '#5c2d14',
    fogColor: 'rgba(245,158,11,0.16)',
    rimLight: '#fdba74',
    horizon: 'linear-gradient(180deg, rgba(20,12,10,0.2) 0%, rgba(86,44,18,0.46) 66%, rgba(12,7,4,0.94) 100%)',
    accent: '#f59e0b',
    secondaryAccent: '#38bdf8',
    silhouetteFar: '#331d10',
    silhouetteMid: '#1f1108',
    silhouetteNear: '#0d0703',
    glow: 'radial-gradient(ellipse at 50% 72%, rgba(245,158,11,0.36), transparent 58%)',
    textAccent: 'text-amber-300',
    borderColor: 'rgba(245,158,11,0.65)'
  },
  raizes: {
    base: [15 / 255, 19 / 255, 12 / 255],
    c1: [82 / 255, 108 / 255, 44 / 255],
    speed: 0.22,
    skyTop: '#070a05',
    skyMid: '#242e15',
    fogColor: 'rgba(163,230,53,0.15)',
    rimLight: '#bef264',
    horizon: 'linear-gradient(180deg, rgba(8,12,6,0.45) 0%, rgba(42,54,24,0.4) 60%, rgba(7,10,5,0.94) 100%)',
    accent: '#a3e635',
    secondaryAccent: '#d97706',
    silhouetteFar: '#212b15',
    silhouetteMid: '#141a0c',
    silhouetteNear: '#080b05',
    glow: 'radial-gradient(ellipse at 50% 66%, rgba(163,230,53,0.26), transparent 62%)',
    textAccent: 'text-lime-300',
    borderColor: 'rgba(163,230,53,0.62)'
  },
  cripta: {
    base: [7 / 255, 18 / 255, 28 / 255],
    c1: [26 / 255, 104 / 255, 134 / 255],
    speed: 0.22,
    skyTop: '#040c14',
    skyMid: '#0e364d',
    fogColor: 'rgba(56,189,248,0.16)',
    rimLight: '#7dd3fc',
    horizon: 'linear-gradient(180deg, rgba(5,12,20,0.4) 0%, rgba(16,52,72,0.44) 64%, rgba(3,8,14,0.94) 100%)',
    accent: '#38bdf8',
    secondaryAccent: '#2dd4bf',
    silhouetteFar: '#122f44',
    silhouetteMid: '#0b1e2c',
    silhouetteNear: '#040c13',
    glow: 'radial-gradient(ellipse at 50% 70%, rgba(56,189,248,0.3), transparent 62%)',
    textAccent: 'text-sky-300',
    borderColor: 'rgba(56,189,248,0.65)'
  },
  mare: {
    base: [5 / 255, 18 / 255, 34 / 255],
    c1: [16 / 255, 122 / 255, 174 / 255],
    speed: 0.28,
    skyTop: '#041226',
    skyMid: '#0b4d77',
    fogColor: 'rgba(34,211,238,0.18)',
    rimLight: '#67e8f9',
    horizon: 'linear-gradient(180deg, rgba(4,16,32,0.28) 0%, rgba(10,70,108,0.46) 60%, rgba(2,10,20,0.94) 100%)',
    accent: '#22d3ee',
    secondaryAccent: '#60a5fa',
    silhouetteFar: '#0d3450',
    silhouetteMid: '#082236',
    silhouetteNear: '#030f1a',
    glow: 'radial-gradient(ellipse at 50% 42%, rgba(34,211,238,0.32), transparent 62%)',
    textAccent: 'text-cyan-300',
    borderColor: 'rgba(34,211,238,0.65)'
  },
  ravina_ogros: {
    base: [24 / 255, 15 / 255, 12 / 255],
    c1: [138 / 255, 68 / 255, 38 / 255],
    speed: 0.25,
    skyTop: '#120a09',
    skyMid: '#4c2416',
    fogColor: 'rgba(251,146,60,0.16)',
    rimLight: '#fdba74',
    horizon: 'linear-gradient(180deg, rgba(16,10,10,0.24) 0%, rgba(76,36,22,0.46) 66%, rgba(12,6,4,0.94) 100%)',
    accent: '#fb923c',
    secondaryAccent: '#ef4444',
    silhouetteFar: '#321c15',
    silhouetteMid: '#20110c',
    silhouetteNear: '#0d0604',
    glow: 'radial-gradient(ellipse at 50% 78%, rgba(249,115,22,0.38), transparent 58%)',
    textAccent: 'text-orange-300',
    borderColor: 'rgba(251,146,60,0.65)'
  },
  refugio_costa: {
    base: [7 / 255, 21 / 255, 32 / 255],
    c1: [30 / 255, 138 / 255, 156 / 255],
    speed: 0.26,
    skyTop: '#06121d',
    skyMid: '#134d5f',
    fogColor: 'rgba(148,163,184,0.16)',
    rimLight: '#5eead4',
    horizon: 'linear-gradient(180deg, rgba(6,16,26,0.24) 0%, rgba(18,72,90,0.44) 64%, rgba(3,10,16,0.92) 100%)',
    accent: '#2dd4bf',
    secondaryAccent: '#e2e8f0',
    silhouetteFar: '#103545',
    silhouetteMid: '#09232f',
    silhouetteNear: '#041016',
    glow: 'radial-gradient(ellipse at 50% 54%, rgba(45,212,191,0.3), transparent 64%)',
    textAccent: 'text-teal-300',
    borderColor: 'rgba(45,212,191,0.65)'
  },
  pinaculo: {
    base: [32 / 255, 10 / 255, 8 / 255],
    c1: [212 / 255, 58 / 255, 22 / 255],
    speed: 0.34,
    skyTop: '#1a0605',
    skyMid: '#7c1c0f',
    fogColor: 'rgba(249,115,22,0.2)',
    rimLight: '#fde047',
    horizon: 'linear-gradient(180deg, rgba(24,6,6,0.24) 0%, rgba(128,28,14,0.5) 66%, rgba(16,4,2,0.95) 100%)',
    accent: '#f87171',
    secondaryAccent: '#fbbf24',
    silhouetteFar: '#3a0f0a',
    silhouetteMid: '#240805',
    silhouetteNear: '#100302',
    glow: 'radial-gradient(ellipse at 50% 76%, rgba(239,68,68,0.48), transparent 60%)',
    textAccent: 'text-rose-300',
    borderColor: 'rgba(248,113,113,0.68)'
  },
  bosque_elfico: {
    base: [9 / 255, 26 / 255, 22 / 255],
    c1: [64 / 255, 174 / 255, 134 / 255],
    speed: 0.23,
    skyTop: '#061715',
    skyMid: '#185745',
    fogColor: 'rgba(110,231,183,0.16)',
    rimLight: '#fde68a',
    horizon: 'linear-gradient(180deg, rgba(8,22,20,0.2) 0%, rgba(24,86,68,0.42) 62%, rgba(4,12,10,0.92) 100%)',
    accent: '#6ee7b7',
    secondaryAccent: '#fde68a',
    silhouetteFar: '#143f32',
    silhouetteMid: '#0c281f',
    silhouetteNear: '#05120e',
    glow: 'radial-gradient(ellipse at 50% 48%, rgba(110,231,183,0.32), transparent 62%)',
    textAccent: 'text-emerald-200',
    borderColor: 'rgba(110,231,183,0.65)'
  },
  fenda_espectros: {
    base: [26 / 255, 17 / 255, 22 / 255],
    c1: [168 / 255, 106 / 255, 58 / 255],
    speed: 0.3,
    skyTop: '#160b1d',
    skyMid: '#5e3422',
    fogColor: 'rgba(217,119,6,0.16)',
    rimLight: '#e9d5ff',
    horizon: 'linear-gradient(180deg, rgba(20,10,26,0.3) 0%, rgba(96,52,32,0.44) 64%, rgba(12,7,8,0.93) 100%)',
    accent: '#c084fc',
    secondaryAccent: '#f59e0b',
    silhouetteFar: '#351f1e',
    silhouetteMid: '#211214',
    silhouetteNear: '#0d0608',
    glow: 'radial-gradient(ellipse at 50% 34%, rgba(192,132,252,0.38), transparent 58%)',
    textAccent: 'text-purple-300',
    borderColor: 'rgba(192,132,252,0.68)'
  },
  sepulcro: {
    base: [18 / 255, 9 / 255, 28 / 255],
    c1: [116 / 255, 40 / 255, 144 / 255],
    speed: 0.31,
    skyTop: '#0d0618',
    skyMid: '#3f1754',
    fogColor: 'rgba(249,115,22,0.16)',
    rimLight: '#fbbf24',
    horizon: 'linear-gradient(180deg, rgba(12,6,22,0.32) 0%, rgba(56,22,78,0.48) 62%, rgba(6,3,12,0.96) 100%)',
    accent: '#a855f7',
    secondaryAccent: '#fbbf24',
    silhouetteFar: '#27113b',
    silhouetteMid: '#170926',
    silhouetteNear: '#08030e',
    glow: 'radial-gradient(ellipse at 50% 32%, rgba(168,85,247,0.42), transparent 58%)',
    textAccent: 'text-purple-300',
    borderColor: 'rgba(168,85,247,0.68)'
  },
  laboratorio_kairo: {
    base: [9 / 255, 15 / 255, 30 / 255],
    c1: [66 / 255, 96 / 255, 184 / 255],
    speed: 0.32,
    skyTop: '#070b18',
    skyMid: '#1d2f66',
    fogColor: 'rgba(34,211,238,0.14)',
    rimLight: '#818cf8',
    horizon: 'linear-gradient(180deg, rgba(8,12,24,0.3) 0%, rgba(30,48,102,0.48) 62%, rgba(4,6,14,0.95) 100%)',
    accent: '#818cf8',
    secondaryAccent: '#22d3ee',
    silhouetteFar: '#162244',
    silhouetteMid: '#0e162e',
    silhouetteNear: '#050812',
    glow: 'radial-gradient(ellipse at 50% 50%, rgba(129,140,248,0.38), transparent 60%)',
    textAccent: 'text-indigo-300',
    borderColor: 'rgba(129,140,248,0.68)'
  },
  vortice_vazio: {
    base: [7 / 255, 5 / 255, 22 / 255],
    c1: [96 / 255, 42 / 255, 174 / 255],
    speed: 0.38,
    skyTop: '#03010e',
    skyMid: '#260f4f',
    fogColor: 'rgba(167,139,250,0.18)',
    rimLight: '#f472b6',
    horizon: 'linear-gradient(180deg, rgba(4,2,14,0.36) 0%, rgba(38,16,78,0.5) 62%, rgba(2,1,8,0.97) 100%)',
    accent: '#a78bfa',
    secondaryAccent: '#f472b6',
    silhouetteFar: '#1c0e38',
    silhouetteMid: '#100722',
    silhouetteNear: '#05020c',
    glow: 'radial-gradient(circle at 50% 42%, rgba(139,92,246,0.46), transparent 54%)',
    textAccent: 'text-violet-300',
    borderColor: 'rgba(167,139,250,0.7)'
  },
  cupula_celestial: {
    base: [28 / 255, 22 / 255, 9 / 255],
    c1: [224 / 255, 180 / 255, 76 / 255],
    speed: 0.3,
    skyTop: '#1d1607',
    skyMid: '#7c5a1e',
    fogColor: 'rgba(254,240,138,0.18)',
    rimLight: '#fef08a',
    horizon: 'linear-gradient(180deg, rgba(32,24,8,0.18) 0%, rgba(122,88,30,0.42) 60%, rgba(14,10,4,0.92) 100%)',
    accent: '#fbbf24',
    secondaryAccent: '#fef08a',
    silhouetteFar: '#423113',
    silhouetteMid: '#281e0b',
    silhouetteNear: '#120d04',
    glow: 'radial-gradient(ellipse at 50% 24%, rgba(251,191,36,0.46), transparent 62%)',
    textAccent: 'text-amber-300',
    borderColor: 'rgba(251,191,36,0.72)'
  },
  torre_infinita: {
    base: [10 / 255, 8 / 255, 24 / 255],
    c1: [110 / 255, 62 / 255, 186 / 255],
    speed: 0.32,
    skyTop: '#05040f',
    skyMid: '#261448',
    fogColor: 'rgba(139,92,246,0.18)',
    rimLight: '#c4b5fd',
    horizon: 'linear-gradient(180deg, rgba(6,4,18,0.28) 0%, rgba(44,22,84,0.48) 62%, rgba(4,2,10,0.96) 100%)',
    accent: '#a78bfa',
    secondaryAccent: '#38bdf8',
    silhouetteFar: '#1e123c',
    silhouetteMid: '#120a24',
    silhouetteNear: '#06030d',
    glow: 'radial-gradient(ellipse at 50% 44%, rgba(167,139,250,0.42), transparent 58%)',
    textAccent: 'text-violet-300',
    borderColor: 'rgba(167,139,250,0.72)'
  },
  arena_torneio: {
    base: [22 / 255, 16 / 255, 10 / 255],
    c1: [198 / 255, 134 / 255, 42 / 255],
    speed: 0.28,
    skyTop: '#161007',
    skyMid: '#5e3d18',
    fogColor: 'rgba(251,191,36,0.16)',
    rimLight: '#fde68a',
    horizon: 'linear-gradient(180deg, rgba(22,16,8,0.2) 0%, rgba(92,58,22,0.44) 64%, rgba(10,8,4,0.94) 100%)',
    accent: '#fbbf24',
    secondaryAccent: '#34d399',
    silhouetteFar: '#3d2a12',
    silhouetteMid: '#24180a',
    silhouetteNear: '#0e0a04',
    glow: 'radial-gradient(ellipse at 50% 34%, rgba(251,191,36,0.42), transparent 60%)',
    textAccent: 'text-amber-300',
    borderColor: 'rgba(251,191,36,0.74)'
  },
  treino: {
    base: [15 / 255, 22 / 255, 26 / 255],
    c1: [44 / 255, 120 / 255, 132 / 255],
    speed: 0.2,
    skyTop: '#0a1216',
    skyMid: '#183c47',
    fogColor: 'rgba(34,211,238,0.12)',
    rimLight: '#67e8f9',
    horizon: 'linear-gradient(180deg, rgba(10,16,20,0.22) 0%, rgba(22,52,60,0.38) 68%, rgba(6,10,14,0.92) 100%)',
    accent: '#22d3ee',
    secondaryAccent: '#fbbf24',
    silhouetteFar: '#162c34',
    silhouetteMid: '#0d1d23',
    silhouetteNear: '#060d10',
    glow: 'radial-gradient(ellipse at 50% 60%, rgba(34,211,238,0.24), transparent 64%)',
    textAccent: 'text-cyan-300',
    borderColor: 'rgba(34,211,238,0.62)'
  },
  sanctum_home: {
    base: [12 / 255, 18 / 255, 32 / 255],
    c1: [168 / 255, 122 / 255, 52 / 255],
    speed: 0.2,
    skyTop: '#080d1a',
    skyMid: '#1e2c48',
    fogColor: 'rgba(251,191,36,0.14)',
    rimLight: '#fde68a',
    horizon: 'linear-gradient(180deg, rgba(8,13,26,0.28) 0%, rgba(34,42,68,0.44) 56%, rgba(16,12,8,0.92) 100%)',
    accent: '#fbbf24',
    secondaryAccent: '#38bdf8',
    silhouetteFar: '#1a243b',
    silhouetteMid: '#101727',
    silhouetteNear: '#060911',
    glow: 'radial-gradient(ellipse at 50% 38%, rgba(251,191,36,0.28), transparent 62%)',
    textAccent: 'text-amber-300',
    borderColor: 'rgba(251,191,36,0.62)'
  },
  sanctum_perfil: {
    base: [18 / 255, 14 / 255, 12 / 255],
    c1: [132 / 255, 92 / 255, 36 / 255],
    speed: 0.18,
    skyTop: '#0d0907',
    skyMid: '#2a1e14',
    fogColor: 'rgba(245,158,11,0.14)',
    rimLight: '#fcd34d',
    horizon: 'linear-gradient(180deg, rgba(13,9,7,0.34) 0%, rgba(44,30,18,0.44) 60%, rgba(10,7,5,0.94) 100%)',
    accent: '#f59e0b',
    secondaryAccent: '#34d399',
    silhouetteFar: '#261b12',
    silhouetteMid: '#18110c',
    silhouetteNear: '#0a0704',
    glow: 'radial-gradient(ellipse at 50% 48%, rgba(245,158,11,0.26), transparent 64%)',
    textAccent: 'text-amber-300',
    borderColor: 'rgba(245,158,11,0.62)'
  }
};

export function getFloorWeatherProfile(
  scene: ExpeditionSceneKey,
  floorNumber: number,
  fxLevel: 1 | 2 | 3,
  dungeonId?: string | null
): FloorWeatherProfile {
  const pal = EXPEDITION_PALETTES[scene];
  const baseIntensity = fxLevel === 3 ? 1.28 : fxLevel === 2 ? 1.0 : 0.78;
  const f = Math.max(1, floorNumber);

  switch (scene) {
    case 'bosque_espinhos':
      if (f >= 3) {
        return {
          primary: 'fire_embers',
          secondary: 'wind_leaves',
          intensity: baseIntensity,
          accent: '#fb923c',
          secondaryAccent: '#4ade80'
        };
      }
      return {
        primary: 'spores_drip',
        secondary: 'wind_leaves',
        intensity: baseIntensity,
        accent: pal.accent,
        secondaryAccent: pal.secondaryAccent
      };

    case 'acampamento_ladroes':
      if (f === 2) {
        return {
          primary: 'runes_arcane',
          secondary: 'fire_embers',
          intensity: baseIntensity,
          accent: '#38bdf8',
          secondaryAccent: '#f59e0b'
        };
      }
      if (f >= 3) {
        return {
          primary: 'fire_embers',
          secondary: 'runes_arcane',
          intensity: Math.min(1.4, baseIntensity + 0.12),
          accent: '#f59e0b',
          secondaryAccent: '#38bdf8'
        };
      }
      return {
        primary: 'wind_leaves',
        secondary: 'fire_embers',
        intensity: baseIntensity,
        accent: '#fbbf24',
        secondaryAccent: '#a3a3a3'
      };

    case 'raizes':
      return {
        primary: 'spores_drip',
        secondary: f === 3 ? 'fire_embers' : 'water_falls',
        intensity: Math.min(1.4, baseIntensity + (f >= 4 ? 0.15 : 0)),
        accent: f >= 4 ? '#84cc16' : pal.accent,
        secondaryAccent: f === 3 ? '#f97316' : '#67e8f9'
      };

    case 'cripta':
      if (f === 2) {
        return {
          primary: 'water_falls',
          secondary: 'runes_arcane',
          lightning: true,
          intensity: baseIntensity,
          accent: '#38bdf8',
          secondaryAccent: '#67e8f9'
        };
      }
      if (f >= 3) {
        return {
          primary: 'water_falls',
          secondary: 'spores_drip',
          intensity: baseIntensity,
          accent: '#2dd4bf',
          secondaryAccent: '#7dd3fc'
        };
      }
      return {
        primary: 'water_falls',
        intensity: baseIntensity,
        accent: '#38bdf8',
        secondaryAccent: '#bae6fd'
      };

    case 'mare':
      return {
        primary: 'underwater',
        secondary: f >= 5 ? 'void_vortex' : undefined,
        intensity: Math.min(1.4, baseIntensity + (f >= 4 ? 0.12 : 0)),
        accent: pal.accent,
        secondaryAccent: f >= 5 ? '#818cf8' : pal.secondaryAccent
      };

    case 'ravina_ogros':
      if (f >= 3) {
        return {
          primary: 'fire_embers',
          secondary: 'sand_wind',
          intensity: Math.min(1.4, baseIntensity + (f >= 4 ? 0.14 : 0)),
          accent: '#fb923c',
          secondaryAccent: '#ef4444'
        };
      }
      return {
        primary: 'sand_wind',
        secondary: f === 2 ? 'runes_arcane' : undefined,
        intensity: baseIntensity,
        accent: '#fdba74',
        secondaryAccent: '#a8a29e'
      };

    case 'refugio_costa':
      return {
        primary: 'rain_storm',
        secondary: 'wind_leaves',
        lightning: true,
        intensity: Math.min(1.45, baseIntensity + (f >= 3 ? 0.16 : 0)),
        accent: '#bae6fd',
        secondaryAccent: '#2dd4bf'
      };

    case 'pinaculo':
      return {
        primary: 'fire_embers',
        secondary: f === 3 ? 'runes_arcane' : f >= 4 ? 'sand_wind' : undefined,
        lightning: f >= 5,
        intensity: Math.min(1.45, baseIntensity + (f >= 4 ? 0.2 : 0.08)),
        accent: '#fb923c',
        secondaryAccent: '#fde047'
      };

    case 'bosque_elfico':
      return {
        primary: 'wind_leaves',
        secondary: 'runes_arcane',
        intensity: Math.min(1.35, baseIntensity + (f >= 2 ? 0.08 : 0)),
        accent: '#6ee7b7',
        secondaryAccent: '#fde68a'
      };

    case 'fenda_espectros':
      if (f >= 5) {
        return {
          primary: 'soul_flames',
          secondary: 'void_vortex',
          lightning: true,
          intensity: Math.min(1.45, baseIntensity + 0.18),
          accent: '#c084fc',
          secondaryAccent: '#38bdf8'
        };
      }
      if (f === 2) {
        return {
          primary: 'soul_flames',
          secondary: 'sand_wind',
          intensity: baseIntensity,
          accent: '#38bdf8',
          secondaryAccent: '#f59e0b'
        };
      }
      return {
        primary: 'sand_wind',
        secondary: 'soul_flames',
        intensity: baseIntensity,
        accent: '#f59e0b',
        secondaryAccent: '#c084fc'
      };

    case 'sepulcro': {
      const isRoExpert = dungeonId === 'dungeon-sepulcro-expert' || fxLevel >= 3;
      if (isRoExpert && f >= 5) {
        return {
          primary: 'fire_embers',
          secondary: 'void_vortex',
          lightning: true,
          intensity: 1.45,
          accent: '#f97316',
          secondaryAccent: '#d946ef'
        };
      }
      return {
        primary: 'fire_embers',
        secondary: 'soul_flames',
        lightning: f >= 4,
        intensity: Math.min(1.42, baseIntensity + (f >= 3 ? 0.12 : 0)),
        accent: '#f97316',
        secondaryAccent: '#a855f7'
      };
    }

    case 'laboratorio_kairo':
      if (f === 1) {
        return {
          primary: 'underwater',
          secondary: 'runes_arcane',
          intensity: baseIntensity,
          accent: '#22d3ee',
          secondaryAccent: '#818cf8'
        };
      }
      if (f === 2) {
        return {
          primary: 'runes_arcane',
          secondary: 'fire_embers',
          lightning: true,
          intensity: baseIntensity,
          accent: '#38bdf8',
          secondaryAccent: '#818cf8'
        };
      }
      return {
        primary: 'runes_arcane',
        secondary: 'void_vortex',
        lightning: f >= 5,
        intensity: Math.min(1.4, baseIntensity + (f >= 4 ? 0.12 : 0)),
        accent: '#818cf8',
        secondaryAccent: '#22d3ee'
      };

    case 'vortice_vazio':
      return {
        primary: 'void_vortex',
        secondary: 'runes_arcane',
        lightning: f >= 4,
        intensity: Math.min(1.45, baseIntensity + (f >= 5 ? 0.2 : 0)),
        accent: '#a78bfa',
        secondaryAccent: '#f472b6'
      };

    case 'cupula_celestial':
      return {
        primary: 'celestial_rays',
        secondary: f === 3 ? 'fire_embers' : 'runes_arcane',
        intensity: Math.min(1.38, baseIntensity + (f >= 6 ? 0.12 : 0)),
        accent: '#fde047',
        secondaryAccent: f === 3 ? '#fb923c' : '#fef9c3'
      };

    case 'torre_infinita':
      return {
        primary: 'void_vortex',
        secondary: 'runes_arcane',
        lightning: f >= 5,
        intensity: Math.min(1.42, baseIntensity + Math.min(0.25, f * 0.02)),
        accent: '#a78bfa',
        secondaryAccent: '#38bdf8'
      };

    case 'arena_torneio':
      return {
        primary: 'celestial_rays',
        secondary: 'fire_embers',
        intensity: Math.min(1.3, baseIntensity + (f >= 5 ? 0.14 : 0)),
        accent: '#fbbf24',
        secondaryAccent: '#34d399'
      };

    case 'sanctum_home':
      return {
        primary: 'runes_arcane',
        secondary: 'celestial_rays',
        intensity: 0.72,
        accent: '#fbbf24',
        secondaryAccent: '#38bdf8'
      };

    case 'sanctum_perfil':
      return {
        primary: 'runes_arcane',
        secondary: 'fire_embers',
        intensity: 0.65,
        accent: '#f59e0b',
        secondaryAccent: '#34d399'
      };

    case 'treino':
    default:
      return {
        primary: 'runes_arcane',
        intensity: 0.78,
        accent: pal.accent,
        secondaryAccent: pal.secondaryAccent
      };
  }
}

export function getExpeditionShaderTint(
  dungeonId?: string | null,
  difficulty: DungeonDifficulty = 'iniciante',
  isTrainingMode?: boolean
): { base: [number, number, number]; c1: [number, number, number]; speed: number } {
  const key = resolveExpeditionSceneKey(dungeonId, isTrainingMode);
  const pal = EXPEDITION_PALETTES[key];
  const intensity = DIFFICULTY_INTENSITY[difficulty] || DIFFICULTY_INTENSITY.iniciante;
  return {
    base: pal.base,
    c1: pal.c1,
    speed: pal.speed * intensity.speedMult
  };
}
