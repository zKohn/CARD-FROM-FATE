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
  | 'treino';

export interface ExpeditionPalette {
  base: [number, number, number];
  c1: [number, number, number];
  speed: number;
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
  medio: { speedMult: 1.0, glowOpacity: 0.5, vignetteOpacity: 0.54, fxLevel: 2, label: 'MÉDIO' },
  dificil: { speedMult: 1.15, glowOpacity: 0.6, vignetteOpacity: 0.6, fxLevel: 2, label: 'DIFÍCIL' },
  expert: { speedMult: 1.28, glowOpacity: 0.7, vignetteOpacity: 0.66, fxLevel: 3, label: 'EXPERT' },
  supremo: { speedMult: 1.42, glowOpacity: 0.8, vignetteOpacity: 0.72, fxLevel: 3, label: 'SUPREMO' }
};

export function resolveExpeditionSceneKey(dungeonId?: string | null, isTrainingMode?: boolean): ExpeditionSceneKey {
  if (isTrainingMode || !dungeonId) return 'treino';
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
    horizon: 'linear-gradient(180deg, rgba(6,22,14,0.22) 0%, rgba(16,52,32,0.44) 62%, rgba(4,12,8,0.92) 100%)',
    accent: '#34d399',
    secondaryAccent: '#a3e635',
    silhouetteFar: '#0f2c1c',
    silhouetteMid: '#091f13',
    silhouetteNear: '#040d08',
    glow: 'radial-gradient(ellipse at 50% 64%, rgba(52,211,153,0.28), transparent 62%)',
    textAccent: 'text-emerald-300',
    borderColor: 'rgba(52,211,153,0.65)'
  },
  acampamento_ladroes: {
    base: [28 / 255, 16 / 255, 9 / 255],
    c1: [176 / 255, 96 / 255, 34 / 255],
    speed: 0.26,
    horizon: 'linear-gradient(180deg, rgba(20,12,10,0.18) 0%, rgba(86,44,18,0.42) 66%, rgba(12,7,4,0.92) 100%)',
    accent: '#f59e0b',
    secondaryAccent: '#38bdf8',
    silhouetteFar: '#2e1a0e',
    silhouetteMid: '#1c1008',
    silhouetteNear: '#0d0703',
    glow: 'radial-gradient(ellipse at 50% 72%, rgba(245,158,11,0.34), transparent 58%)',
    textAccent: 'text-amber-300',
    borderColor: 'rgba(245,158,11,0.65)'
  },
  raizes: {
    base: [15 / 255, 19 / 255, 12 / 255],
    c1: [82 / 255, 108 / 255, 44 / 255],
    speed: 0.22,
    horizon: 'linear-gradient(180deg, rgba(8,12,6,0.45) 0%, rgba(42,54,24,0.38) 60%, rgba(7,10,5,0.94) 100%)',
    accent: '#a3e635',
    secondaryAccent: '#d97706',
    silhouetteFar: '#1f2614',
    silhouetteMid: '#13180c',
    silhouetteNear: '#080b05',
    glow: 'radial-gradient(ellipse at 50% 66%, rgba(163,230,53,0.24), transparent 62%)',
    textAccent: 'text-lime-300',
    borderColor: 'rgba(163,230,53,0.62)'
  },
  cripta: {
    base: [7 / 255, 18 / 255, 28 / 255],
    c1: [26 / 255, 104 / 255, 134 / 255],
    speed: 0.22,
    horizon: 'linear-gradient(180deg, rgba(5,12,20,0.4) 0%, rgba(16,52,72,0.42) 64%, rgba(3,8,14,0.94) 100%)',
    accent: '#38bdf8',
    secondaryAccent: '#2dd4bf',
    silhouetteFar: '#10283a',
    silhouetteMid: '#0a1b28',
    silhouetteNear: '#040c13',
    glow: 'radial-gradient(ellipse at 50% 70%, rgba(56,189,248,0.28), transparent 62%)',
    textAccent: 'text-sky-300',
    borderColor: 'rgba(56,189,248,0.65)'
  },
  mare: {
    base: [5 / 255, 18 / 255, 34 / 255],
    c1: [16 / 255, 122 / 255, 174 / 255],
    speed: 0.28,
    horizon: 'linear-gradient(180deg, rgba(4,16,32,0.26) 0%, rgba(10,70,108,0.44) 60%, rgba(2,10,20,0.92) 100%)',
    accent: '#22d3ee',
    secondaryAccent: '#60a5fa',
    silhouetteFar: '#0b2d45',
    silhouetteMid: '#071f31',
    silhouetteNear: '#030f1a',
    glow: 'radial-gradient(ellipse at 50% 42%, rgba(34,211,238,0.3), transparent 62%)',
    textAccent: 'text-cyan-300',
    borderColor: 'rgba(34,211,238,0.65)'
  },
  ravina_ogros: {
    base: [24 / 255, 15 / 255, 12 / 255],
    c1: [138 / 255, 68 / 255, 38 / 255],
    speed: 0.25,
    horizon: 'linear-gradient(180deg, rgba(16,10,10,0.24) 0%, rgba(76,36,22,0.44) 66%, rgba(12,6,4,0.94) 100%)',
    accent: '#fb923c',
    secondaryAccent: '#ef4444',
    silhouetteFar: '#2c1913',
    silhouetteMid: '#1d100c',
    silhouetteNear: '#0d0604',
    glow: 'radial-gradient(ellipse at 50% 78%, rgba(249,115,22,0.36), transparent 58%)',
    textAccent: 'text-orange-300',
    borderColor: 'rgba(251,146,60,0.65)'
  },
  refugio_costa: {
    base: [7 / 255, 21 / 255, 32 / 255],
    c1: [30 / 255, 138 / 255, 156 / 255],
    speed: 0.26,
    horizon: 'linear-gradient(180deg, rgba(6,16,26,0.24) 0%, rgba(18,72,90,0.42) 64%, rgba(3,10,16,0.92) 100%)',
    accent: '#2dd4bf',
    secondaryAccent: '#e2e8f0',
    silhouetteFar: '#0d2e3d',
    silhouetteMid: '#081f2a',
    silhouetteNear: '#041016',
    glow: 'radial-gradient(ellipse at 50% 54%, rgba(45,212,191,0.28), transparent 64%)',
    textAccent: 'text-teal-300',
    borderColor: 'rgba(45,212,191,0.65)'
  },
  pinaculo: {
    base: [32 / 255, 10 / 255, 8 / 255],
    c1: [212 / 255, 58 / 255, 22 / 255],
    speed: 0.34,
    horizon: 'linear-gradient(180deg, rgba(24,6,6,0.22) 0%, rgba(128,28,14,0.48) 66%, rgba(16,4,2,0.94) 100%)',
    accent: '#f87171',
    secondaryAccent: '#fbbf24',
    silhouetteFar: '#330d09',
    silhouetteMid: '#210705',
    silhouetteNear: '#100302',
    glow: 'radial-gradient(ellipse at 50% 74%, rgba(239,68,68,0.44), transparent 58%)',
    textAccent: 'text-rose-300',
    borderColor: 'rgba(248,113,113,0.68)'
  },
  bosque_elfico: {
    base: [9 / 255, 26 / 255, 22 / 255],
    c1: [64 / 255, 174 / 255, 134 / 255],
    speed: 0.23,
    horizon: 'linear-gradient(180deg, rgba(8,22,20,0.2) 0%, rgba(24,86,68,0.4) 62%, rgba(4,12,10,0.9) 100%)',
    accent: '#6ee7b7',
    secondaryAccent: '#fde68a',
    silhouetteFar: '#12382c',
    silhouetteMid: '#0b241c',
    silhouetteNear: '#05120e',
    glow: 'radial-gradient(ellipse at 50% 48%, rgba(110,231,183,0.3), transparent 62%)',
    textAccent: 'text-emerald-200',
    borderColor: 'rgba(110,231,183,0.65)'
  },
  fenda_espectros: {
    base: [26 / 255, 17 / 255, 22 / 255],
    c1: [168 / 255, 106 / 255, 58 / 255],
    speed: 0.3,
    horizon: 'linear-gradient(180deg, rgba(20,10,26,0.3) 0%, rgba(96,52,32,0.42) 64%, rgba(12,7,8,0.92) 100%)',
    accent: '#c084fc',
    secondaryAccent: '#f59e0b',
    silhouetteFar: '#2e1a1b',
    silhouetteMid: '#1d1012',
    silhouetteNear: '#0d0608',
    glow: 'radial-gradient(ellipse at 50% 34%, rgba(192,132,252,0.36), transparent 58%)',
    textAccent: 'text-purple-300',
    borderColor: 'rgba(192,132,252,0.68)'
  },
  sepulcro: {
    base: [18 / 255, 9 / 255, 28 / 255],
    c1: [116 / 255, 40 / 255, 144 / 255],
    speed: 0.31,
    horizon: 'linear-gradient(180deg, rgba(12,6,22,0.32) 0%, rgba(56,22,78,0.46) 62%, rgba(6,3,12,0.95) 100%)',
    accent: '#a855f7',
    secondaryAccent: '#fbbf24',
    silhouetteFar: '#220f35',
    silhouetteMid: '#150822',
    silhouetteNear: '#08030e',
    glow: 'radial-gradient(ellipse at 50% 32%, rgba(168,85,247,0.4), transparent 58%)',
    textAccent: 'text-purple-300',
    borderColor: 'rgba(168,85,247,0.68)'
  },
  laboratorio_kairo: {
    base: [9 / 255, 15 / 255, 30 / 255],
    c1: [66 / 255, 96 / 255, 184 / 255],
    speed: 0.32,
    horizon: 'linear-gradient(180deg, rgba(8,12,24,0.3) 0%, rgba(30,48,102,0.46) 62%, rgba(4,6,14,0.94) 100%)',
    accent: '#818cf8',
    secondaryAccent: '#22d3ee',
    silhouetteFar: '#141e3c',
    silhouetteMid: '#0d1428',
    silhouetteNear: '#050812',
    glow: 'radial-gradient(ellipse at 50% 50%, rgba(129,140,248,0.36), transparent 60%)',
    textAccent: 'text-indigo-300',
    borderColor: 'rgba(129,140,248,0.68)'
  },
  vortice_vazio: {
    base: [7 / 255, 5 / 255, 22 / 255],
    c1: [96 / 255, 42 / 255, 174 / 255],
    speed: 0.38,
    horizon: 'linear-gradient(180deg, rgba(4,2,14,0.36) 0%, rgba(38,16,78,0.48) 62%, rgba(2,1,8,0.97) 100%)',
    accent: '#a78bfa',
    secondaryAccent: '#f472b6',
    silhouetteFar: '#180c30',
    silhouetteMid: '#0e061d',
    silhouetteNear: '#05020c',
    glow: 'radial-gradient(circle at 50% 42%, rgba(139,92,246,0.44), transparent 54%)',
    textAccent: 'text-violet-300',
    borderColor: 'rgba(167,139,250,0.7)'
  },
  cupula_celestial: {
    base: [28 / 255, 22 / 255, 9 / 255],
    c1: [224 / 255, 180 / 255, 76 / 255],
    speed: 0.3,
    horizon: 'linear-gradient(180deg, rgba(32,24,8,0.18) 0%, rgba(122,88,30,0.4) 60%, rgba(14,10,4,0.9) 100%)',
    accent: '#fbbf24',
    secondaryAccent: '#fef08a',
    silhouetteFar: '#382a10',
    silhouetteMid: '#241a09',
    silhouetteNear: '#120d04',
    glow: 'radial-gradient(ellipse at 50% 24%, rgba(251,191,36,0.44), transparent 62%)',
    textAccent: 'text-amber-300',
    borderColor: 'rgba(251,191,36,0.72)'
  },
  treino: {
    base: [15 / 255, 22 / 255, 26 / 255],
    c1: [44 / 255, 120 / 255, 132 / 255],
    speed: 0.2,
    horizon: 'linear-gradient(180deg, rgba(10,16,20,0.22) 0%, rgba(22,52,60,0.36) 68%, rgba(6,10,14,0.9) 100%)',
    accent: '#22d3ee',
    secondaryAccent: '#fbbf24',
    silhouetteFar: '#13262d',
    silhouetteMid: '#0c1a1f',
    silhouetteNear: '#060d10',
    glow: 'radial-gradient(ellipse at 50% 60%, rgba(34,211,238,0.22), transparent 64%)',
    textAccent: 'text-cyan-300',
    borderColor: 'rgba(34,211,238,0.62)'
  }
};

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
