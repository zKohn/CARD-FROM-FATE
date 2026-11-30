import {
  DungeonDefinition,
  DungeonFloor,
  DungeonMonster,
  EnemyIntent,
  DungeonDifficulty,
  PowerLevel,
  MageRank,
  BeingForm,
  BeingPower,
  BeingDimension
} from '../types';
import { DUNGEONS } from '../data/dungeons';

// Multiplicador e status base escalonados progressivamente por patamares arcanos (F até S+)
export const POWER_LEVEL_STATS: Record<
  PowerLevel,
  { hpBase: number; dmgBase: number; agilityBase: number; label: string; badgeColor: string }
> = {
  F: { hpBase: 900, dmgBase: 30, agilityBase: 80, label: 'Nível F (Comum)', badgeColor: 'bg-zinc-800 text-zinc-300' },
  E: { hpBase: 1800, dmgBase: 45, agilityBase: 85, label: 'Nível E (Ardiloso)', badgeColor: 'bg-stone-800 text-stone-300' },
  D: { hpBase: 3800, dmgBase: 65, agilityBase: 90, label: 'Nível D (Forte)', badgeColor: 'bg-emerald-950 text-emerald-300' },
  C: { hpBase: 8500, dmgBase: 95, agilityBase: 95, label: 'Nível C (Profissional/Épico)', badgeColor: 'bg-blue-950 text-blue-300' },
  B: { hpBase: 18000, dmgBase: 140, agilityBase: 100, label: 'Nível B (Especialista/Bestial)', badgeColor: 'bg-purple-950 text-purple-300' },
  A: { hpBase: 42000, dmgBase: 200, agilityBase: 105, label: 'Nível A (Mestre/Épico)', badgeColor: 'bg-amber-950 text-amber-300' },
  'A+': { hpBase: 90000, dmgBase: 290, agilityBase: 110, label: 'Nível A+ (Grande Mestre/Lendário)', badgeColor: 'bg-orange-950 text-orange-300' },
  S: { hpBase: 200000, dmgBase: 420, agilityBase: 115, label: 'Nível S (Superior/Ascendido)', badgeColor: 'bg-rose-950 text-rose-300' },
  'S+': { hpBase: 450000, dmgBase: 650, agilityBase: 125, label: 'Nível S+ (Único/Divino/Cataclísmico)', badgeColor: 'bg-violet-950 text-fuchsia-300 border border-fuchsia-500' }
};

export function generateDungeonIntent(monster: DungeonMonster, turnCount: number): EnemyIntent {
  const baseDmg = monster.baseDamage;
  const cycle = turnCount % 4;
  const hpRatio = monster.maxHp > 0 ? monster.hp / monster.maxHp : 1;

  if (monster.floorRole === 'boss') {
    if (cycle === 0) {
      return {
        type: 'heavy_attack',
        value: Math.round(baseDmg * 1.45),
        name: `Golpe Supremo de ${monster.name.split(',')[0]}`,
        description: `PREPARANDO GOLPE DEVASTADOR: Causará ${Math.round(baseDmg * 1.45)} de dano massivo!`
      };
    }
    if (cycle === 1) {
      const hitVal = Math.max(8, Math.round(baseDmg * 0.55));
      return {
        type: 'multi_attack',
        value: hitVal,
        hits: 2,
        name: 'Combo Duplo Sombrio',
        description: `Desferirá 2 golpes consecutivos de ${hitVal} de dano (${hitVal * 2} total)!`
      };
    }
    if (cycle === 2) {
      const shieldVal = Math.max(30, Math.round(monster.maxHp * 0.07));
      return {
        type: 'defend',
        value: Math.round(baseDmg * 0.6),
        shieldValue: shieldVal,
        name: 'Postura de Bastião',
        description: `Ganha +${shieldVal} de Escudo e contra-ataca com ${Math.round(baseDmg * 0.6)} de dano.`
      };
    }
    if (hpRatio < 0.75) {
      const healVal = Math.max(40, Math.round(monster.maxHp * 0.06));
      return {
        type: 'heal',
        value: 0,
        healValue: healVal,
        name: 'Regeneração Arcana',
        description: `Canaliza mana vital e recupera ${healVal} de HP!`
      };
    }
    return {
      type: 'attack',
      value: baseDmg,
      name: 'Rajada Elemental',
      description: `Atacará concentrando ${baseDmg} de dano.`
    };
  }

  if (monster.floorRole === 'strong') {
    if (cycle === 0) {
      return {
        type: 'heavy_attack',
        value: Math.round(baseDmg * 1.25),
        name: 'Impacto Brutal',
        description: `Atacará com força de elite causando ${Math.round(baseDmg * 1.25)} de dano pesado!`
      };
    }
    if (cycle === 2) {
      const hitVal = Math.max(8, Math.round(baseDmg * 0.55));
      return {
        type: 'multi_attack',
        value: hitVal,
        hits: 2,
        name: 'Estocadas Rápidas',
        description: `Desferirá 2 golpes de ${hitVal} de dano (${hitVal * 2} total)!`
      };
    }
    if (cycle === 3 && hpRatio < 0.75) {
      const healVal = Math.max(25, Math.round(monster.maxHp * 0.05));
      return {
        type: 'heal',
        value: 0,
        healValue: healVal,
        name: 'Fôlego de Elite',
        description: `Recupera ${healVal} de HP.`
      };
    }
    return {
      type: 'attack',
      value: baseDmg,
      name: 'Golpe Ameaçador',
      description: `Atacará causando ${baseDmg} de dano.`
    };
  }

  if (turnCount % 3 === 0) {
    const shieldVal = Math.max(20, Math.round(monster.maxHp * 0.06));
    return {
      type: 'defend',
      value: 0,
      shieldValue: shieldVal,
      name: 'Guarda Fechada',
      description: `Ergue +${shieldVal} de Escudo protetor neste turno.`
    };
  }

  return {
    type: 'attack',
    value: baseDmg,
    name: 'Golpe Direto',
    description: `Atacará desferindo ${baseDmg} de dano.`
  };
}

interface GuardianSpecies {
  key: string;
  name: string;
  beingForm: BeingForm;
  beingPower: BeingPower;
  dimension: BeingDimension;
  avatarIcon: string;
  dialogue: string;
  biomes: string[];
}

const GUARDIAN_SPECIES_POOL: GuardianSpecies[] = [
  // C.1) Dimensão Humana — Humano, Draconiano, Dragão, Elfo, Feras da natureza, Plantas mágicas, Goblin, Homens-Fera, Tritão e Sereia, Gigante, Ogro
  { key: 'humano', name: 'Humano', beingForm: 'Humanoide', beingPower: 'Mago', dimension: 'humana', avatarIcon: '🗡️', dialogue: 'Ninguém passa por este posto!', biomes: ['salteador', 'contrabando', 'laboratorio', 'ciencia'] },
  { key: 'draconiano', name: 'Draconiano', beingForm: 'Humanoide', beingPower: 'Lutador', dimension: 'humana', avatarIcon: '🦎', dialogue: 'Mostre sua força diante do sangue dracônico!', biomes: ['vulcano', 'dracon', 'fogo', 'montanha'] },
  { key: 'dragao', name: 'Dragão', beingForm: 'Fera', beingPower: 'Mago', dimension: 'humana', avatarIcon: '🐉', dialogue: '*Chamas ancestrais rugem em sua garganta!*', biomes: ['vulcano', 'dracon', 'fogo', 'montanha'] },
  { key: 'elfo', name: 'Elfo', beingForm: 'Humanoide', beingPower: 'Mago', dimension: 'humana', avatarIcon: '🧝', dialogue: 'A floresta não tolerará sua intrusão.', biomes: ['elfo', 'ilusion', 'bosque', 'floresta'] },
  { key: 'javali', name: 'Javali', beingForm: 'Fera', beingPower: 'Não-usuário', dimension: 'humana', avatarIcon: '🐗', dialogue: 'GRRRHH!', biomes: ['flora', 'bosque', 'raiz', 'selva', 'floresta', 'pantano', 'laboratorio'] },
  { key: 'lobo', name: 'Lobo', beingForm: 'Fera', beingPower: 'Não-usuário', dimension: 'humana', avatarIcon: '🐺', dialogue: 'Auuuu!', biomes: ['flora', 'bosque', 'floresta', 'montanha', 'salteador'] },
  { key: 'urso', name: 'Urso', beingForm: 'Fera', beingPower: 'Não-usuário', dimension: 'humana', avatarIcon: '🐻', dialogue: 'ROOOAR!', biomes: ['flora', 'bosque', 'floresta', 'montanha'] },
  { key: 'tigre', name: 'Tigre', beingForm: 'Fera', beingPower: 'Não-usuário', dimension: 'humana', avatarIcon: '🐯', dialogue: 'Grrrr...', biomes: ['flora', 'bosque', 'selva', 'floresta'] },
  { key: 'serpente', name: 'Serpente', beingForm: 'Fera', beingPower: 'Não-usuário', dimension: 'humana', avatarIcon: '🐍', dialogue: 'Ssssss!', biomes: ['agua', 'mar', 'costa', 'cripta', 'pantano', 'flora'] },
  { key: 'enguia', name: 'Enguia', beingForm: 'Fera', beingPower: 'Não-usuário', dimension: 'humana', avatarIcon: '⚡', dialogue: '*Faíscas percorrem a água escura!*', biomes: ['agua', 'mar', 'costa', 'cripta'] },
  { key: 'tubarao', name: 'Tubarão', beingForm: 'Fera', beingPower: 'Não-usuário', dimension: 'humana', avatarIcon: '🦈', dialogue: '*Mandíbulas colossais cortam as correntes!*', biomes: ['agua', 'mar', 'costa'] },
  { key: 'planta-magica', name: 'Planta Mágica', beingForm: 'Monstro', beingPower: 'Manipulador', dimension: 'humana', avatarIcon: '🌿', dialogue: '*As vinhas e espinhos se retorcem em ameaça!*', biomes: ['flora', 'bosque', 'raiz', 'floresta'] },
  { key: 'goblin', name: 'Goblin', beingForm: 'Humanoide', beingPower: 'Bárbaro', dimension: 'humana', avatarIcon: '👺', dialogue: 'Grrr! Esmagar invasor!', biomes: ['flora', 'raiz', 'goblin', 'salteador', 'rocha'] },
  { key: 'homem-fera', name: 'Homem-Fera', beingForm: 'Humanoide', beingPower: 'Assassino', dimension: 'humana', avatarIcon: '🦊', dialogue: 'Você entrou no território de caça errado.', biomes: ['flora', 'bosque', 'raiz', 'floresta', 'salteador', 'laboratorio'] },
  { key: 'tritao', name: 'Tritão', beingForm: 'Humanoide', beingPower: 'Mago', dimension: 'humana', avatarIcon: '🔱', dialogue: 'As profundezas cobrarão seu tributo!', biomes: ['agua', 'mar', 'costa'] },
  { key: 'sereia', name: 'Sereia', beingForm: 'Humanoide', beingPower: 'Mago', dimension: 'humana', avatarIcon: '🧜‍♀️', dialogue: '*Um canto hipnótico ecoa pelas águas!*', biomes: ['agua', 'mar', 'costa'] },
  { key: 'gigante', name: 'Gigante', beingForm: 'Humanoide', beingPower: 'Lutador', dimension: 'humana', avatarIcon: '🗿', dialogue: '*Passos sísmicos fazem o chão tremer!*', biomes: ['rocha', 'ogro', 'montanha'] },
  { key: 'ogro', name: 'Ogro', beingForm: 'Humanoide', beingPower: 'Bárbaro', dimension: 'humana', avatarIcon: '👹', dialogue: 'ESMAGA! ESMAGA TUDO!', biomes: ['rocha', 'ogro', 'pantano', 'montanha'] },

  // C.2) Dimensão do Vazio — Observador, Rastejante Abissal, Ceifador do Vazio
  { key: 'rastejante-abissal', name: 'Rastejante Abissal', beingForm: 'Monstro', beingPower: 'Manipulador', dimension: 'vazio', avatarIcon: '🐙', dialogue: '*Tentáculos de matéria escura rasgam o espaço!*', biomes: ['vazio', 'gravidade', 'singularidade', 'sombra', 'caos', 'laboratorio'] },
  { key: 'observador', name: 'Observador', beingForm: 'Humanoide', beingPower: 'Mago', dimension: 'vazio', avatarIcon: '👁️', dialogue: 'Seus próximos movimentos já foram previstos.', biomes: ['vazio', 'gravidade', 'singularidade', 'caos'] },
  { key: 'ceifador-vazio', name: 'Ceifador do Vazio', beingForm: 'Humanoide', beingPower: 'Assassino', dimension: 'vazio', avatarIcon: '🌑', dialogue: 'O silêncio cósmico reclama sua mana.', biomes: ['vazio', 'sombra', 'necromancia', 'caos', 'espectro'] },

  // C.3) Dimensão Espiritual — Espectro da Alma, Besta Guardiã, Anjo
  { key: 'espectro-alma', name: 'Espectro da Alma', beingForm: 'Monstro', beingPower: 'Manipulador', dimension: 'espiritual', avatarIcon: '👻', dialogue: '*Um lamento etéreo atravessa o ar!*', biomes: ['espiritual', 'espectro', 'alma', 'sombra', 'necromancia', 'agua'] },
  { key: 'besta-guardia', name: 'Besta Guardiã', beingForm: 'Fera', beingPower: 'Criador', dimension: 'espiritual', avatarIcon: '🦁', dialogue: 'Apenas os dignos atravessam os salões espirituais.', biomes: ['espiritual', 'luz', 'justica', 'serafim', 'elfo', 'espectro'] },
  { key: 'anjo', name: 'Anjo', beingForm: 'Humanoide', beingPower: 'Mago', dimension: 'espiritual', avatarIcon: '👼', dialogue: 'Pela Lei Absoluta, seu avanço termina aqui.', biomes: ['espiritual', 'luz', 'justica', 'serafim'] }
];

function hashSeed(input: string): number {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function selectGuardianPool(floor: DungeonFloor, dungeonTheme: string): GuardianSpecies[] {
  const boss = floor.monster;
  const dim = boss.dimension || 'humana';
  const themeLower = `${dungeonTheme} ${floor.name} ${floor.description}`.toLowerCase();

  const biomeTags: string[] = [];
  if (themeLower.includes('flora') || themeLower.includes('bosque') || themeLower.includes('espinho') || themeLower.includes('raíz') || themeLower.includes('raiz')) biomeTags.push('flora', 'bosque', 'raiz', 'floresta');
  if (themeLower.includes('ladr') || themeLower.includes('saltead') || themeLower.includes('contrabando')) biomeTags.push('salteador');
  if (themeLower.includes('goblin')) biomeTags.push('goblin', 'raiz');
  if (themeLower.includes('água') || themeLower.includes('agua') || themeLower.includes('mar') || themeLower.includes('costa') || themeLower.includes('trit') || themeLower.includes('rio') || themeLower.includes('inundad')) biomeTags.push('agua', 'mar', 'costa');
  if (themeLower.includes('ogro') || themeLower.includes('rocha') || themeLower.includes('ravina') || themeLower.includes('terra')) biomeTags.push('rocha', 'ogro', 'montanha');
  if (themeLower.includes('vulc') || themeLower.includes('dracon') || themeLower.includes('fogo') || themeLower.includes('pináculo') || themeLower.includes('magma')) biomeTags.push('vulcano', 'dracon', 'fogo', 'montanha');
  if (themeLower.includes('elfo') || themeLower.includes('ilus')) biomeTags.push('elfo', 'floresta');
  if (themeLower.includes('espectro') || themeLower.includes('alma') || themeLower.includes('sombra') || themeLower.includes('necromancia')) biomeTags.push('espectro', 'alma', 'sombra');
  if (themeLower.includes('laborat') || themeLower.includes('quimera') || themeLower.includes('transmuta') || themeLower.includes('autômato')) biomeTags.push('laboratorio', 'ciencia', 'transmuta');
  if (themeLower.includes('vazio') || themeLower.includes('gravidade') || themeLower.includes('singularidade') || themeLower.includes('abissal')) biomeTags.push('vazio', 'singularidade');
  if (themeLower.includes('luz') || themeLower.includes('justiça') || themeLower.includes('justica') || themeLower.includes('serafim') || themeLower.includes('celestial')) biomeTags.push('luz', 'justica', 'serafim', 'espiritual');

  const bossFirstName = boss.name.split(',')[0].trim().toLowerCase();

  let candidates = GUARDIAN_SPECIES_POOL.filter((sp) => {
    const dimMatch = sp.dimension === dim || (dim === 'espiritual' && sp.dimension === 'humana' && biomeTags.includes('agua'));
    const biomeMatch = biomeTags.length === 0 || sp.biomes.some((b) => biomeTags.includes(b));
    return dimMatch && biomeMatch;
  });

  if (candidates.length < 2) {
    candidates = GUARDIAN_SPECIES_POOL.filter((sp) => sp.dimension === dim);
  }

  const withoutBoss = candidates.filter((sp) => sp.name.toLowerCase() !== bossFirstName);
  return withoutBoss.length >= 2 ? withoutBoss : candidates;
}

/**
 * Retorna o Monstro para cada uma das 3 Fases do Andar (Estilo Blinds do Balatro):
 * - Fase 1: Desafio Menor (Guardião genérico sem nome/lore) - ~60% do poder do chefe
 * - Fase 2: Desafio Maior (Guardião genérico de elite sem nome/lore) - ~80% do poder do chefe
 * - Fase 3: Chefe do Andar (Boss exclusivo do andar) - 100% poder, lore e diálogo próprio
 */
export function getMonsterForFloorAndStage(
  floor: DungeonFloor,
  stageNumber: 1 | 2 | 3,
  dungeonTheme = '',
  seed = ''
): DungeonMonster {
  const boss = floor.monster;
  if (stageNumber === 3) {
    return {
      ...boss,
      stage: 3,
      floorRole: 'boss',
      roleLabel: 'Chefe do Andar'
    };
  }

  const pool = selectGuardianPool(floor, dungeonTheme);
  const idx1 = hashSeed(`${seed}:${floor.floorNumber}:1`) % pool.length;
  const idx2Raw = hashSeed(`${seed}:${floor.floorNumber}:2`) % pool.length;
  const idx2 = pool.length > 1 && idx2Raw === idx1 ? (idx1 + 1) % pool.length : idx2Raw;
  const species = pool[stageNumber === 1 ? idx1 : idx2];

  const isPhase1 = stageNumber === 1;
  const hp = Math.max(isPhase1 ? 500 : 720, Math.round(boss.maxHp * (isPhase1 ? 0.60 : 0.80)));
  const dmg = Math.max(isPhase1 ? 22 : 28, Math.round(boss.baseDamage * (isPhase1 ? 0.65 : 0.85)));
  const agi = Math.max(isPhase1 ? 75 : 80, Math.round(boss.agility * (isPhase1 ? 0.9 : 0.95)));
  const heavyDmg = Math.round(dmg * 1.25);

  return {
    ...boss,
    id: `guardian-${species.key}-a${floor.floorNumber}-f${stageNumber}`,
    name: species.name,
    title: isPhase1 ? 'Desafio Menor (Fase 1/3)' : 'Desafio Maior (Fase 2/3)',
    stage: stageNumber,
    beingForm: species.beingForm,
    beingPower: species.beingPower,
    dimension: species.dimension,
    avatarIcon: species.avatarIcon,
    loreDescription: '',
    maxHp: hp,
    hp,
    baseDamage: dmg,
    agility: agi,
    floorRole: isPhase1 ? 'initial' : 'strong',
    roleLabel: isPhase1 ? 'Desafio Menor' : 'Desafio Maior',
    dialogue: species.dialogue,
    currentIntent: isPhase1
      ? {
          type: 'attack',
          value: dmg,
          name: 'Investida Selvagem',
          description: `Atacará causando ${dmg} de dano.`
        }
      : {
          type: 'heavy_attack',
          value: heavyDmg,
          name: 'Impacto Implacável',
          description: `Atacará com fúria causando ${heavyDmg} de dano pesado!`
        }
  };
}

export const DIFFICULTY_WEIGHT: Record<DungeonDifficulty, number> = {
  iniciante: 1,
  facil: 2,
  medio: 3,
  dificil: 4,
  expert: 5,
  supremo: 6
};

export function getDungeonBaseName(name: string): string {
  return name
    .trim()
    .replace(/^(o|a|os|as)\s+/i, '')
    .replace(/\s*[-–—]?\s*(modo\s+)?(iniciante|fácil|facil|médio|medio|difícil|dificil|expert|supremo).*$/i, '')
    .replace(/\s*\((iniciante|fácil|facil|médio|medio|difícil|dificil|expert|supremo).*\)/i, '')
    .trim()
    .toLowerCase();
}

/**
 * Ordena a lista de masmorras exibindo primeiro as mais fáceis, porém:
 * se houver masmorras de nível maior com o mesmo nome (ex: O Pináculo Cinzento Médio, Difícil e Expert),
 * coloca-as sempre em sequência imediata após a versão base/mais fácil daquele nome.
 */
export function sortDungeonsWithSequencedVariants(dungeons: DungeonDefinition[]): DungeonDefinition[] {
  const groups = new Map<string, DungeonDefinition[]>();
  const firstIndex = new Map<string, number>();

  dungeons.forEach((d, idx) => {
    const base = getDungeonBaseName(d.name);
    if (!groups.has(base)) {
      groups.set(base, []);
      firstIndex.set(base, idx);
    }
    groups.get(base)!.push(d);
  });

  // Ordena cada grupo internamente da menor para a maior dificuldade
  for (const [_, list] of groups) {
    list.sort((a, b) => (DIFFICULTY_WEIGHT[a.difficulty] || 0) - (DIFFICULTY_WEIGHT[b.difficulty] || 0));
  }

  // Agrupa os metadados com base na menor dificuldade de cada franquia/nome
  const groupList = Array.from(groups.entries()).map(([base, list]) => {
    const minDiff = Math.min(...list.map((d) => DIFFICULTY_WEIGHT[d.difficulty] || 99));
    return {
      base,
      list,
      minDiff,
      order: firstIndex.get(base)!
    };
  });

  // Ordena os grupos partindo das masmorras mais fáceis, mantendo a ordem canônica em caso de empate
  groupList.sort((a, b) => {
    if (a.minDiff !== b.minDiff) {
      return a.minDiff - b.minDiff;
    }
    return a.order - b.order;
  });

  // Achata a lista: cada franquia de mesmo nome tem todas as suas dificuldades em sequência contínua
  return groupList.flatMap((g) => g.list);
}

export function isDungeonUnlocked(
  dungeon: DungeonDefinition,
  clearedDungeonIds: string[] = [],
  playerRank: MageRank = 'APRENDIZ'
): { unlocked: boolean; reason?: string } {
  if (!dungeon.unlockRequirement) {
    return { unlocked: true };
  }

  const req = dungeon.unlockRequirement;

  // 1. Quantidade mínima de masmorras vencidas
  if (req.minClearedDungeons !== undefined && clearedDungeonIds.length < req.minClearedDungeons) {
    return {
      unlocked: false,
      reason: req.description || `Requer ${req.minClearedDungeons} aventuras vencidas (${clearedDungeonIds.length}/${req.minClearedDungeons}).`
    };
  }

  // 2. Masmorra antecessora obrigatória
  if (req.requiredDungeonId && !clearedDungeonIds.includes(req.requiredDungeonId)) {
    return {
      unlocked: false,
      reason: req.description || `Requer vencer a masmorra antecessora primeiro.`
    };
  }

  // 3. Patente de mago mínima
  if (req.requiredRank) {
    const rankOrder: MageRank[] = [
      'APRENDIZ',
      'COMPLETO',
      'ESPECIALISTA',
      'MESTRE',
      'GRANDE_MESTRE',
      'SUPERIOR'
    ];
    const playerRankIdx = rankOrder.indexOf(playerRank);
    const requiredRankIdx = rankOrder.indexOf(req.requiredRank);
    if (playerRankIdx < requiredRankIdx) {
      return {
        unlocked: false,
        reason: req.description || `Requer patente mágica de ${req.requiredRank}.`
      };
    }
  }

  return { unlocked: true };
}

export function getDungeonById(id: string): DungeonDefinition | undefined {
  return DUNGEONS.find((d) => d.id === id);
}

export function getDungeonFloorMonster(dungeonId: string, floorNumber: number): DungeonMonster | null {
  const d = getDungeonById(dungeonId);
  if (!d) return null;
  const floor = d.floors.find((f) => f.floorNumber === floorNumber);
  return floor ? floor.monster : null;
}
