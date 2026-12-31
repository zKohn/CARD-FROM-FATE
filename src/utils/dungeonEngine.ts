import {
  DungeonDefinition,
  DungeonFloor,
  DungeonMonster,
  EnemyIntent,
  DungeonDifficulty,
  PowerLevel,
  MageRank,
  BeingPower,
  BeingDimension
} from '../types';
import { DUNGEONS } from '../data/dungeons';
import { RANK_ORDER } from '../data/mageRanks';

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
  beingPower: BeingPower;
  dimension: BeingDimension;
  avatarIcon: string;
  dialogue: string;
  biomes: string[];
}

const GUARDIAN_SPECIES_POOL: GuardianSpecies[] = [
  // C.1) Dimensão Humana — Humano, Draconiano, Dragão, Elfo, Feras da natureza, Plantas mágicas, Goblin, Homens-Fera, Tritão e Sereia, Gigante, Ogro, Orc
  { key: 'humano', name: 'Humano', beingPower: 'Mago', dimension: 'humana', avatarIcon: '🗡️', dialogue: 'Ninguém passa por este posto!', biomes: ['salteador', 'contrabando', 'kairo'] },
  { key: 'draconiano', name: 'Draconiano', beingPower: 'Lutador', dimension: 'humana', avatarIcon: '🦎', dialogue: 'Mostre sua força diante do sangue dracônico!', biomes: ['vulcano', 'dracon', 'fogo', 'montanha'] },
  { key: 'dragao', name: 'Dragão', beingPower: 'Mago', dimension: 'humana', avatarIcon: '🐉', dialogue: '*Chamas ancestrais rugem em sua garganta!*', biomes: ['vulcano', 'dracon', 'fogo', 'montanha'] },
  { key: 'elfo', name: 'Elfo', beingPower: 'Mago', dimension: 'humana', avatarIcon: '🧝', dialogue: 'A floresta não tolerará sua intrusão.', biomes: ['elfo', 'ilusion', 'bosque', 'floresta'] },
  { key: 'javali', name: 'Javali', beingPower: 'Não-usuário', dimension: 'humana', avatarIcon: '🐗', dialogue: 'GROOOU!! SNORT!!', biomes: ['flora', 'bosque', 'raiz', 'selva', 'floresta', 'pantano', 'kairo', 'montanha', 'salteador'] },
  { key: 'serpente', name: 'Serpente', beingPower: 'Não-usuário', dimension: 'humana', avatarIcon: '🐍', dialogue: 'SSSSS!! Hssss!!', biomes: ['agua', 'mar', 'costa', 'cripta', 'pantano', 'flora'] },
  { key: 'enguia', name: 'Enguia', beingPower: 'Não-usuário', dimension: 'humana', avatarIcon: '⚡', dialogue: 'ZZZ-KRRK!! BZZZT!!', biomes: ['agua', 'mar', 'costa', 'cripta'] },
  { key: 'tubarao', name: 'Tubarão', beingPower: 'Não-usuário', dimension: 'humana', avatarIcon: '🦈', dialogue: 'SHRRRK!! CHOMP!!', biomes: ['agua', 'mar', 'costa'] },
  { key: 'planta-magica', name: 'Planta Mágica', beingPower: 'Manipulador', dimension: 'humana', avatarIcon: '🌿', dialogue: 'HSSSS!! Shrrk-krrak!!', biomes: ['flora', 'bosque', 'raiz', 'floresta'] },
  { key: 'goblin', name: 'Goblin', beingPower: 'Bárbaro', dimension: 'humana', avatarIcon: '👺', dialogue: 'Grrr! Esmagar invasor!', biomes: ['flora', 'raiz', 'goblin', 'salteador', 'rocha'] },
  { key: 'homem-fera', name: 'Homem-Fera', beingPower: 'Assassino', dimension: 'humana', avatarIcon: '🦊', dialogue: 'Grrr! Você entrou no território de caça errado.', biomes: ['flora', 'bosque', 'raiz', 'floresta', 'salteador'] },
  { key: 'tritao', name: 'Tritão', beingPower: 'Mago', dimension: 'humana', avatarIcon: '🔱', dialogue: 'As profundezas cobrarão seu tributo!', biomes: ['agua', 'mar', 'costa'] },
  { key: 'sereia', name: 'Sereia', beingPower: 'Mago', dimension: 'humana', avatarIcon: '🧜‍♀️', dialogue: 'Meu canto envolverá sua mente nas águas!', biomes: ['agua', 'mar', 'costa'] },
  { key: 'gigante', name: 'Gigante', beingPower: 'Lutador', dimension: 'humana', avatarIcon: '🗿', dialogue: 'HRRRGH! Mim ser Gigante! Mim fazer chão tremer!', biomes: ['rocha', 'ogro', 'montanha', 'kairo'] },
  { key: 'ogro', name: 'Ogro', beingPower: 'Bárbaro', dimension: 'humana', avatarIcon: '👹', dialogue: 'GRRR! ESMAGA! ESMAGA TUDO!', biomes: ['rocha', 'ogro', 'pantano', 'montanha', 'kairo'] },
  { key: 'orc', name: 'Orc', beingPower: 'Bárbaro', dimension: 'humana', avatarIcon: '🧌', dialogue: 'GRRR! Orc domina o pântano — receba minha força!', biomes: ['pantano', 'rocha', 'ogro', 'kairo'] },

  // C.2) Dimensão do Vazio — Observador, Rastejante Abissal, Ceifador do Vazio
  { key: 'rastejante-abissal', name: 'Rastejante Abissal', beingPower: 'Manipulador', dimension: 'vazio', avatarIcon: '🐙', dialogue: 'KRRRK!! Vzz-grol-shhk!!', biomes: ['vazio', 'gravidade', 'singularidade', 'sombra', 'caos'] },
  { key: 'observador', name: 'Observador', beingPower: 'Mago', dimension: 'vazio', avatarIcon: '👁️', dialogue: 'Heh... já previ sua dor antes mesmo de começar.', biomes: ['vazio', 'gravidade', 'singularidade', 'caos'] },
  { key: 'ceifador-vazio', name: 'Ceifador do Vazio', beingPower: 'Assassino', dimension: 'vazio', avatarIcon: '🌑', dialogue: 'SHHHK... Vrr-xal!! Krr-zen!!', biomes: ['vazio', 'sombra', 'necromancia', 'caos', 'espectro'] },

  // C.3) Dimensão Espiritual — Espectro da Alma, Besta Guardiã, Anjo
  { key: 'espectro-alma', name: 'Espectro da Alma', beingPower: 'Manipulador', dimension: 'espiritual', avatarIcon: '👻', dialogue: 'Ssssh... o frio espiritual atravessa sua alma...', biomes: ['espiritual', 'espectro', 'alma', 'sombra', 'necromancia', 'agua'] },
  { key: 'besta-guardia', name: 'Besta Guardiã', beingPower: 'Criador', dimension: 'espiritual', avatarIcon: '🦁', dialogue: 'GROO-AUM!! Krr-lum-zhal!!', biomes: ['espiritual', 'luz', 'justica', 'serafim', 'elfo', 'espectro'] },
  { key: 'anjo', name: 'Anjo', beingPower: 'Mago', dimension: 'espiritual', avatarIcon: '👼', dialogue: 'Pela Lei Absoluta, seu avanço termina aqui.', biomes: ['espiritual', 'luz', 'justica', 'serafim'] }
];

function hashSeed(input: string): number {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

const ELF_WOOD_GUARDIAN_POOL: GuardianSpecies[] = [
  { key: 'elfo-sentinela', name: 'Elfo Sentinela', beingPower: 'Manipulador', dimension: 'humana', avatarIcon: '🧝', dialogue: 'Os galhos sussurraram sua chegada. Recue do bosque sagrado!', biomes: ['elfo'] },
  { key: 'elfo-arqueiro', name: 'Elfo Arqueiro', beingPower: 'Assassino', dimension: 'humana', avatarIcon: '🏹', dialogue: 'Nenhuma flecha do Bosque dos Murmúrios erra o alvo.', biomes: ['elfo'] },
  { key: 'elfo-ilusionista', name: 'Elfo Ilusionista', beingPower: 'Mago', dimension: 'humana', avatarIcon: '🪞', dialogue: 'Sua mente já está presa nas miragens esmeralda.', biomes: ['elfo'] },
  { key: 'elfo-druida', name: 'Elfo Druida', beingPower: 'Criador', dimension: 'humana', avatarIcon: '🌿', dialogue: 'As raízes ancestrais respondem apenas ao sangue élfico.', biomes: ['elfo'] },
  { key: 'elfo-guardiao', name: 'Elfo Guardião', beingPower: 'Lutador', dimension: 'humana', avatarIcon: '🍃', dialogue: 'Só quem vencer os guardiões do bosque merece encarar Elenari.', biomes: ['elfo'] }
];

const SHADOW_ORDER_GUARDIAN_POOL: GuardianSpecies[] = [
  { key: 'sombra-humano', name: 'Mago das Sombras', beingPower: 'Mago', dimension: 'humana', avatarIcon: '🌑', dialogue: 'Sob o capuz das Sombras, a Capital cairá hoje!', biomes: ['sombra'] },
  { key: 'sombra-elfo', name: 'Elfo das Sombras', beingPower: 'Assassino', dimension: 'humana', avatarIcon: '🗡️', dialogue: 'Trezentas eras de exílio nos trouxeram até estes portões!', biomes: ['sombra'] }
];

function selectGuardianPool(floor: DungeonFloor, dungeonTheme: string): GuardianSpecies[] {
  const boss = floor.monster;
  const dim = boss.dimension || 'humana';
  const themeLower = `${dungeonTheme} ${floor.name} ${floor.description}`.toLowerCase();

  const isShadowOrder =
    themeLower.includes('organização das sombras') ||
    themeLower.includes('revolta na capital') ||
    themeLower.includes('salão de guildas') ||
    themeLower.includes('ministério da magia') ||
    themeLower.includes('sala do rei mago') ||
    themeLower.includes('hall do rei mago');
  if (isShadowOrder && dim === 'humana') {
    return [...SHADOW_ORDER_GUARDIAN_POOL];
  }

  const isElfWood =
    themeLower.includes('elfo') ||
    themeLower.includes('élfic') ||
    themeLower.includes('elenari') ||
    themeLower.includes('menires') ||
    themeLower.includes('espelhos esmeralda') ||
    themeLower.includes('folhas suspensas');
  if (isElfWood) {
    // Bosque dos Elfos: esmagadora maioria de guardiões élficos em todos os andares (sem excluir Elfo pelo boss)
    const plantAlly = GUARDIAN_SPECIES_POOL.find((sp) => sp.key === 'planta-magica');
    return plantAlly ? [...ELF_WOOD_GUARDIAN_POOL, plantAlly] : [...ELF_WOOD_GUARDIAN_POOL];
  }

  const biomeTags: string[] = [];
  const isKairoArmy =
    themeLower.includes('kairo') ||
    themeLower.includes('dominação mental') ||
    themeLower.includes('exército terrestre') ||
    themeLower.includes('subsolos');
  if (isKairoArmy) {
    // Exército estritamente terrestre de Kairo: apenas Orcs, Ogros, Gigantes, Feras e Humanos
    biomeTags.push('kairo');
  } else {
    if (themeLower.includes('flora') || themeLower.includes('bosque') || themeLower.includes('espinho') || themeLower.includes('raíz') || themeLower.includes('raiz')) biomeTags.push('flora', 'bosque', 'raiz', 'floresta');
    if (themeLower.includes('ladr') || themeLower.includes('saltead') || themeLower.includes('contrabando')) biomeTags.push('salteador');
    if (themeLower.includes('goblin')) biomeTags.push('goblin', 'raiz');
    if (themeLower.includes('água') || themeLower.includes('agua') || themeLower.includes('mar') || themeLower.includes('costa') || themeLower.includes('trit') || themeLower.includes('rio') || themeLower.includes('inundad')) biomeTags.push('agua', 'mar', 'costa');
    if (themeLower.includes('ogro') || themeLower.includes('rocha') || themeLower.includes('ravina') || themeLower.includes('terra')) biomeTags.push('rocha', 'ogro', 'montanha');
    if (themeLower.includes('vulc') || themeLower.includes('dracon') || themeLower.includes('fogo') || themeLower.includes('pináculo') || themeLower.includes('magma')) biomeTags.push('vulcano', 'dracon', 'fogo', 'montanha');
    if (themeLower.includes('elfo') || themeLower.includes('ilus')) biomeTags.push('elfo', 'floresta');
    if (themeLower.includes('espectro') || themeLower.includes('alma') || themeLower.includes('sombra') || themeLower.includes('necromancia')) biomeTags.push('espectro', 'alma', 'sombra');
    if (themeLower.includes('vazio') || themeLower.includes('gravidade') || themeLower.includes('singularidade') || themeLower.includes('abissal')) biomeTags.push('vazio', 'singularidade');
    if (themeLower.includes('luz') || themeLower.includes('justiça') || themeLower.includes('justica') || themeLower.includes('serafim') || themeLower.includes('celestial')) biomeTags.push('luz', 'justica', 'serafim', 'espiritual');
  }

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
 * Retorna o Monstro para cada uma das 3 Fases do Andar (Estilo Blinds do Arcano):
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
  const hp = Math.max(isPhase1 ? 340 : 480, Math.round(boss.maxHp * (isPhase1 ? 0.62 : 0.82)));
  const dmg = Math.max(isPhase1 ? 28 : 34, Math.round(boss.baseDamage * (isPhase1 ? 0.82 : 0.92)));
  const heavyDmg = Math.round(dmg * 1.25);

  return {
    ...boss,
    id: `guardian-${species.key}-a${floor.floorNumber}-f${stageNumber}`,
    name: species.name,
    title: isPhase1 ? 'Desafio Menor (Fase 1/3)' : 'Desafio Maior (Fase 2/3)',
    stage: stageNumber,
    beingPower: species.beingPower,
    dimension: species.dimension,
    avatarIcon: species.avatarIcon,
    loreDescription: '',
    maxHp: hp,
    hp,
    baseDamage: dmg,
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

export const DIFFICULTY_LABELS: Record<DungeonDifficulty, string> = {
  iniciante: 'Iniciante',
  facil: 'Fácil',
  medio: 'Médio',
  dificil: 'Difícil',
  expert: 'Expert',
  supremo: 'Supremo'
};

export function getPreviousDifficultyVariant(dungeon: DungeonDefinition): DungeonDefinition | null {
  const baseName = getDungeonBaseName(dungeon.name);
  const variants = DUNGEONS.filter((d) => getDungeonBaseName(d.name) === baseName).sort(
    (a, b) => (DIFFICULTY_WEIGHT[a.difficulty] || 0) - (DIFFICULTY_WEIGHT[b.difficulty] || 0)
  );
  const idx = variants.findIndex((v) => v.id === dungeon.id);
  return idx > 0 ? variants[idx - 1] : null;
}

export function isDungeonUnlocked(
  dungeon: DungeonDefinition,
  clearedDungeonIds: string[] = [],
  _playerRank: MageRank = 'APRENDIZ'
): { unlocked: boolean; reason?: string } {
  // 1. Qualquer dificuldade acima da inicial exige vencer a dificuldade imediatamente inferior da mesma expedição.
  const prevVariant = getPreviousDifficultyVariant(dungeon);
  if (prevVariant) {
    if (!clearedDungeonIds.includes(prevVariant.id)) {
      return {
        unlocked: false,
        reason: `Vença "${dungeon.name}" na dificuldade ${DIFFICULTY_LABELS[prevVariant.difficulty]} primeiro.`
      };
    }
    return { unlocked: true };
  }

  // 2. Dificuldade inicial de cada expedição: regra baseada em quantidade de expedições vencidas e/ou dificuldades vencidas.
  const clearedCount = clearedDungeonIds.length;
  const countClearedAtLeast = (minDiff: DungeonDifficulty): number =>
    clearedDungeonIds.filter((id) => {
      const found = getDungeonById(id);
      return found ? DIFFICULTY_WEIGHT[found.difficulty] >= DIFFICULTY_WEIGHT[minDiff] : false;
    }).length;

  const baseMinCleared = dungeon.unlockRequirement?.minClearedDungeons ?? 0;
  let requiredCleared = 0;
  let requiredDiff: DungeonDifficulty | null = null;
  let requiredDiffCount = 0;

  switch (dungeon.difficulty) {
    case 'iniciante':
      return { unlocked: true };
    case 'facil':
      requiredCleared = baseMinCleared;
      break;
    case 'medio':
      requiredCleared = Math.max(2, baseMinCleared);
      requiredDiff = 'facil';
      requiredDiffCount = 1;
      break;
    case 'dificil':
      requiredCleared = Math.max(5, baseMinCleared);
      requiredDiff = 'medio';
      requiredDiffCount = 2;
      break;
    case 'expert':
      requiredCleared = Math.max(8, baseMinCleared);
      requiredDiff = 'dificil';
      requiredDiffCount = 2;
      break;
    case 'supremo':
      requiredCleared = Math.max(10, baseMinCleared);
      requiredDiff = 'expert';
      requiredDiffCount = 2;
      break;
  }

  const unmet: string[] = [];
  if (requiredCleared > 0 && clearedCount < requiredCleared) {
    unmet.push(`${requiredCleared} expedição(ões) vencida(s) (${clearedCount}/${requiredCleared})`);
  }
  if (requiredDiff && requiredDiffCount > 0) {
    const diffCleared = countClearedAtLeast(requiredDiff);
    if (diffCleared < requiredDiffCount) {
      unmet.push(`${requiredDiffCount} em ${DIFFICULTY_LABELS[requiredDiff]}+ (${diffCleared}/${requiredDiffCount})`);
    }
  }

  if (unmet.length > 0) {
    return {
      unlocked: false,
      reason: `Requer: ${unmet.join(' e ')}.`
    };
  }

  return { unlocked: true };
}

export function getDungeonById(id: string): DungeonDefinition | undefined {
  return DUNGEONS.find((d) => d.id === id);
}
