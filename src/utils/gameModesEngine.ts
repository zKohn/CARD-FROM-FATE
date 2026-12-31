import {
  BeingDimension,
  BossModifier,
  CardSuit,
  DeckTheme,
  DungeonDifficulty,
  DungeonMonster,
  Enemy,
  EnemyIntent,
  PokerHandCategory,
  PowerLevel,
  TournamentDifficulty
} from '../types';
import { spells } from '../data/combos';
import { DUNGEONS } from '../data/dungeons';
import {
  TOURNAMENT_ROUND_NAMES,
  getTournamentDifficultyInfo,
  getTournamentRosterForDifficulty
} from '../data/tournamentMages';
import { DIFFICULTY_WEIGHT, generateDungeonIntent } from './dungeonEngine';
import { rollBossModifier } from './combatModifiers';

function hashString(input: string): number {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

export function isTournamentUnlocked(clearedDungeonIds: string[] = []): boolean {
  if (clearedDungeonIds.length === 0) return false;
  return clearedDungeonIds.some((id) => {
    const d = DUNGEONS.find((item) => item.id === id);
    return Boolean(d && (DIFFICULTY_WEIGHT[d.difficulty] || 0) >= DIFFICULTY_WEIGHT.medio);
  });
}

export function isTournamentDifficultyUnlocked(
  difficulty: TournamentDifficulty,
  clearedDungeonIds: string[] = [],
  clearedTournamentDifficulties: TournamentDifficulty[] = []
): { unlocked: boolean; reason?: string } {
  if (!isTournamentUnlocked(clearedDungeonIds)) {
    return {
      unlocked: false,
      reason: 'Conclua qualquer expedição de nível Médio para liberar o Torneio de Magia.'
    };
  }
  const info = getTournamentDifficultyInfo(difficulty);
  if (
    info.prerequisiteDifficulty &&
    !clearedTournamentDifficulties.includes(info.prerequisiteDifficulty)
  ) {
    const prereqInfo = getTournamentDifficultyInfo(info.prerequisiteDifficulty);
    return {
      unlocked: false,
      reason: `Vença o ${prereqInfo.label} primeiro para liberar este torneio.`
    };
  }
  return { unlocked: true };
}

const ELEMENT_TO_PRIMARY_SUIT: Record<Enemy['element'], CardSuit> = {
  fire: 'F',
  water: 'W',
  earth: 'E',
  air: 'A',
  light: 'L',
  dark: 'S',
  void: 'V',
  crystal: 'W',
  chaos: 'F'
};

const SECONDARY_SUIT_BY_PRIMARY: Partial<Record<CardSuit, CardSuit>> = {
  F: 'A',
  W: 'E',
  E: 'W',
  A: 'F',
  L: 'W',
  S: 'F',
  V: 'S'
};

const SPELL_SUIT_NAME: Partial<Record<CardSuit, string>> = {
  W: 'Água',
  E: 'Terra',
  F: 'Fogo',
  A: 'Ar',
  L: 'Luz',
  S: 'Sombra',
  V: 'Vazio'
};

const SPECIAL_HAND_CATEGORIES = new Set<PokerHandCategory>([
  'Quadra',
  'Straight Flush',
  'Royal Flush'
]);

function getTournamentAllowedHands(
  difficulty: TournamentDifficulty,
  roundNumber: number
): PokerHandCategory[] {
  const isFinal = roundNumber >= 10;
  const isLate = roundNumber >= 8;
  switch (difficulty) {
    case 'facil':
      return isFinal
        ? ['Carta Alta', 'Par', 'Dois Pares', 'Trinca']
        : ['Carta Alta', 'Par', 'Dois Pares'];
    case 'medio':
      return isLate
        ? ['Par', 'Dois Pares', 'Trinca', 'Sequência']
        : ['Par', 'Dois Pares', 'Trinca'];
    case 'dificil':
      return isFinal
        ? ['Dois Pares', 'Trinca', 'Sequência', 'Flush', 'Full House']
        : ['Dois Pares', 'Trinca', 'Sequência', 'Flush'];
    case 'expert':
      return isLate
        ? ['Trinca', 'Sequência', 'Flush', 'Full House', 'Quadra']
        : ['Trinca', 'Sequência', 'Flush', 'Full House'];
    case 'supremo':
      return isFinal
        ? ['Sequência', 'Flush', 'Full House', 'Quadra', 'Straight Flush']
        : ['Sequência', 'Flush', 'Full House', 'Quadra'];
  }
}

export function generateTournamentSpellIntent(
  monster: DungeonMonster,
  difficulty: TournamentDifficulty,
  roundNumber: number,
  turnCount: number
): EnemyIntent {
  const safeRound = Math.max(1, Math.min(10, Math.floor(roundNumber)));
  const safeTurn = Math.max(1, Math.floor(turnCount));
  const primarySuit = ELEMENT_TO_PRIMARY_SUIT[monster.element] || 'W';
  const secondarySuit = SECONDARY_SUIT_BY_PRIMARY[primarySuit] || primarySuit;

  // Em rodadas < 10, a cada 3 turnos o mago alterna para um naipe secundário coerente com seu baralho
  const useSecondary = safeRound < 10 && safeTurn % 3 === 0;
  const spellSuit: CardSuit = useSecondary ? secondarySuit : primarySuit;
  const suitLabel = SPELL_SUIT_NAME[spellSuit] || 'Água';

  const allowedHands = getTournamentAllowedHands(difficulty, safeRound);
  const handCategory = allowedHands[(safeTurn - 1) % allowedHands.length];

  const spell =
    spells.find((s) => s.cards === `${handCategory} - ${suitLabel}`) ||
    spells.find((s) => s.cards.endsWith(` - ${suitLabel}`)) ||
    spells[0];

  const tierSpells = spells.filter((s) => s.cards.startsWith(`${handCategory} - `));
  const avgTierPower =
    tierSpells.length > 0
      ? tierSpells.reduce((sum, s) => sum + s.damage * Math.max(1, s.burst), 0) / tierSpells.length
      : Math.max(1, spell.damage * Math.max(1, spell.burst));

  const rawPower = spell.damage * Math.max(1, spell.burst);
  const rawRatio = avgTierPower > 0 ? rawPower / avgTierPower : 1;
  const isSpecialSpell = SPECIAL_HAND_CATEGORIES.has(handCategory);
  const tierFactor = 0.88 + Math.min(0.22, allowedHands.indexOf(handCategory) * 0.055);
  const maxFactor = isSpecialSpell ? 1.55 : 1.38;
  const offenseFactor = Math.max(0.76, Math.min(maxFactor, rawRatio * tierFactor));

  const finalDamage = Math.max(12, Math.round(monster.baseDamage * offenseFactor));
  const healValue =
    spell.lifeImprove > 0
      ? Math.round(Math.min(monster.maxHp * 0.08, Math.max(20, (spell.lifeImprove / 200) * monster.maxHp * 0.08)))
      : 0;
  const shieldValue =
    spell.shield > 0
      ? Math.round(Math.min(monster.maxHp * 0.09, Math.max(18, (spell.shield / 150) * monster.maxHp * 0.09)))
      : 0;
  const permMult = difficulty === 'supremo' ? 2 : difficulty === 'expert' ? 1.5 : 1;
  const damageImprove =
    spell.damageImprove > 0 ? Math.max(3, Math.round(spell.damageImprove * permMult)) : 0;

  const effectParts = [`${finalDamage} Dano`];
  if (shieldValue > 0) effectParts.push(`+${shieldValue} Escudo`);
  if (healValue > 0) effectParts.push(`+${healValue} Cura`);
  if (damageImprove > 0) effectParts.push(`+${damageImprove} Dano perm.`);

  return {
    type: 'spell_cast',
    name: spell.name,
    spellId: spell.id,
    spellSuit,
    spellHandCategory: handCategory,
    isSpecialSpell,
    value: finalDamage,
    shieldValue: shieldValue > 0 ? shieldValue : undefined,
    healValue: healValue > 0 ? healValue : undefined,
    damageImprove: damageImprove > 0 ? damageImprove : undefined,
    description: `${handCategory} (${suitLabel}): ${effectParts.join(', ')}`
  };
}

export function generateTournamentOpponent(
  difficulty: TournamentDifficulty,
  roundNumber: number,
  deckTheme: DeckTheme = 'elfico',
  seed = 'coliseu'
): {
  monster: DungeonMonster;
  modifier?: BossModifier;
  roundName: string;
  location: string;
} {
  const clampedRound = Math.max(1, Math.min(10, Math.floor(roundNumber)));
  const info = getTournamentDifficultyInfo(difficulty);
  const roundName = TOURNAMENT_ROUND_NAMES[clampedRound - 1];
  const isFinal = clampedRound === 10;
  const isBossRound = clampedRound >= 8;

  const { champion, roster } = getTournamentRosterForDifficulty(difficulty);
  const pool = roster.filter((m) => m.id !== champion.id);

  let pickedMage = champion;
  if (!isFinal) {
    // Embaralhamento determinístico para garantir oponentes distintos por chaveamento
    const indexed = pool.map((mage) => ({
      mage,
      score: hashString(`${seed}:${difficulty}:${mage.id}`)
    }));
    indexed.sort((a, b) => a.score - b.score);
    pickedMage = indexed[(clampedRound - 1) % indexed.length].mage;
  }

  const roundMult = isFinal ? 1.55 : 0.68 + clampedRound * 0.14;
  const maxHp = Math.max(450, Math.round(info.hpBase * roundMult));
  const baseDamage = Math.max(20, Math.round(info.dmgBase * (0.76 + clampedRound * 0.08)));

  const modifier: BossModifier | undefined = isFinal
    ? pickedMage.signatureModifier ||
      rollBossModifier('boss', deckTheme, clampedRound, {
        isFinalFloor: true,
        enemy: { beingPower: 'Mago', dimension: 'humana', powerLevel: info.rankBadge, name: pickedMage.name }
      })
    : isBossRound
      ? rollBossModifier('boss', deckTheme, clampedRound, {
          enemy: { beingPower: 'Mago', dimension: 'humana', powerLevel: info.rankBadge, name: pickedMage.name }
        })
      : undefined;

  const floorRole: DungeonMonster['floorRole'] = isBossRound ? 'boss' : 'strong';
  const monster: DungeonMonster = {
    id: `tour-${difficulty}-r${clampedRound}-${pickedMage.id}`,
    name: pickedMage.name,
    title: pickedMage.title,
    stage: 3,
    floorRole,
    roleLabel: roundName,
    loreDescription: `${roundName} do Torneio de Magia (${info.label}).`,
    maxHp,
    hp: maxHp,
    shield: 0,
    modifier,
    baseDamage,
    element: pickedMage.element,
    dialogue: pickedMage.dialogue,
    avatarIcon: '⚔️',
    avatarConfig: pickedMage.avatarConfig,
    powerLevel: info.rankBadge,
    beingPower: 'Mago',
    dimension: 'humana',
    currentIntent: {
      type: 'attack',
      value: baseDamage,
      name: 'Feitiço de Duelo',
      description: `Atacará causando ${baseDamage} de dano.`
    }
  };

  monster.currentIntent = generateTournamentSpellIntent(monster, difficulty, clampedRound, 1);

  return {
    monster,
    modifier,
    roundName,
    location: `Coliseu Arcano: ${info.label}`
  };
}

const ENDLESS_DIMENSIONS: { dim: BeingDimension; label: string }[] = [
  { dim: 'humana', label: 'Torre Infinita: Estrato Material' },
  { dim: 'vazio', label: 'Torre Infinita: Fenda do Abismo' },
  { dim: 'espiritual', label: 'Torre Infinita: Salão Astral' }
];

const ENDLESS_GUARDIANS_BY_DIM: Record<
  BeingDimension,
  Array<{ id: string; name: string; element: DungeonMonster['element']; power: DungeonMonster['beingPower']; icon: string; line: string }>
> = {
  humana: [
    { id: 'endless-draconiano', name: 'Draconiano', element: 'fire', power: 'Lutador', icon: '🦎', line: 'Mostre sua força diante do sangue dracônico!' },
    { id: 'endless-elfo', name: 'Elfo', element: 'air', power: 'Mago', icon: '🧝', line: 'Os andares superiores não toleram fraqueza.' },
    { id: 'endless-gigante', name: 'Gigante', element: 'earth', power: 'Lutador', icon: '🗿', line: 'HRRRGH! Mim ser Gigante! Mim fazer torre tremer!' },
    { id: 'endless-tritao', name: 'Tritão', element: 'water', power: 'Mago', icon: '🔱', line: 'As marés da torre cobrarão seu tributo.' }
  ],
  vazio: [
    { id: 'endless-ceifador', name: 'Ceifador do Vazio', element: 'void', power: 'Assassino', icon: '🌑', line: 'SHHHK... Vrr-xal!! Krr-zen!!' },
    { id: 'endless-rastejante', name: 'Rastejante Abissal', element: 'dark', power: 'Manipulador', icon: '🐙', line: 'KRRRK!! Vzz-grol-shhk!!' },
    { id: 'endless-observador', name: 'Observador', element: 'void', power: 'Mago', icon: '👁️', line: 'Heh... já previ sua dor antes do primeiro turno.' }
  ],
  espiritual: [
    { id: 'endless-espectro', name: 'Espectro da Alma', element: 'dark', power: 'Manipulador', icon: '👻', line: 'Ssssh... o frio da espiral atravessa você...' },
    { id: 'endless-besta', name: 'Besta Guardiã', element: 'light', power: 'Criador', icon: '🦁', line: 'GROO-AUM!! Krr-lum-zhal!!' },
    { id: 'endless-anjo', name: 'Anjo', element: 'light', power: 'Mago', icon: '👼', line: 'A ascensão tem seu preço.' }
  ]
};

function resolveEndlessDifficulty(floorNumber: number): { difficulty: DungeonDifficulty; powerLevel: PowerLevel } {
  if (floorNumber <= 1) return { difficulty: 'facil', powerLevel: 'D' };
  if (floorNumber <= 3) return { difficulty: 'medio', powerLevel: 'C' };
  if (floorNumber <= 5) return { difficulty: 'dificil', powerLevel: 'B' };
  if (floorNumber <= 8) return { difficulty: 'expert', powerLevel: 'A+' };
  return { difficulty: 'supremo', powerLevel: floorNumber >= 12 ? 'S+' : 'S' };
}

export function generateEndlessEncounter(
  floorNumber: number,
  stageNumber: 1 | 2 | 3,
  deckTheme: DeckTheme = 'elfico',
  seed = 'endless'
): {
  monster: DungeonMonster;
  modifier?: BossModifier;
  difficulty: DungeonDifficulty;
  location: string;
  floorName: string;
} {
  const safeFloor = Math.max(1, Math.floor(floorNumber));
  const floorOffset = safeFloor - 1;
  const stageMult = stageNumber === 1 ? 0.72 : stageNumber === 2 ? 0.95 : 1.3;
  const dmgMult = stageNumber === 1 ? 0.78 : stageNumber === 2 ? 0.95 : 1.22;

  // Escala exponencial verdadeira (mais do que dobra a vida a cada andar — estilo Balatro Endgame):
  // A1 Chefe ~1.8k | A5 ~30k | A8 ~250k | A10 ~1.02M | A15 ~34M | A20 ~1.15B
  const rawMaxHp = 1400 * Math.pow(2.02, floorOffset) * stageMult;
  const maxHp = Math.min(1e15, Math.max(850, Math.round(rawMaxHp)));

  // Dano inimigo também cresce exponencialmente para ameaçar magos com grimórios Épico+ e Vida alta
  // A1 Chefe ~63 | A5 ~181 | A10 ~673 | A15 ~2.5k | A20 ~9.3k
  const rawBaseDamage = 52 * Math.pow(1.3, floorOffset) * dmgMult;
  const baseDamage = Math.min(1e9, Math.max(36, Math.round(rawBaseDamage)));

  const { difficulty, powerLevel } = resolveEndlessDifficulty(safeFloor);
  const dimInfo = ENDLESS_DIMENSIONS[(safeFloor - 1) % ENDLESS_DIMENSIONS.length];
  const isBoss = stageNumber === 3;
  const isEliteStage = stageNumber === 2 && safeFloor >= 6;
  const modifier = isBoss
    ? rollBossModifier('boss', deckTheme, safeFloor, {
        enemy: { dimension: dimInfo.dim, powerLevel }
      })
    : isEliteStage
      ? rollBossModifier('strong', deckTheme, safeFloor, {
          enemy: { dimension: dimInfo.dim, powerLevel }
        })
      : undefined;
  const startingShield =
    isBoss && safeFloor >= 5
      ? Math.min(1e14, Math.round(maxHp * Math.min(0.25, 0.08 + (safeFloor - 5) * 0.02)))
      : 0;

  // A cada 5 andares (Fase 3), traz um grande chefe nomeado do catálogo de DUNGEONS reescalado
  if (isBoss && safeFloor % 5 === 0) {
    const namedBosses = DUNGEONS.map((d) => ({
      dungeonId: d.id,
      boss: d.floors[d.floors.length - 1].monster
    }));
    const picked = namedBosses[hashString(`${seed}:boss:${safeFloor}`) % namedBosses.length];
    const monster: DungeonMonster = {
      ...picked.boss,
      id: `endless-a${safeFloor}-${picked.boss.id}`,
      stage: 3,
      floorRole: 'boss',
      roleLabel: `Guardião do Andar ${safeFloor}`,
      maxHp,
      hp: maxHp,
      shield: startingShield,
      modifier,
      baseDamage,
      powerLevel,
      currentIntent: picked.boss.currentIntent
    };
    monster.currentIntent = generateDungeonIntent(monster, 1);
    return {
      monster,
      modifier,
      difficulty,
      location: dimInfo.label,
      floorName: `Andar ${safeFloor}: Eco de ${picked.boss.name.split(',')[0]}`
    };
  }

  const dimPool = ENDLESS_GUARDIANS_BY_DIM[dimInfo.dim];
  const picked = dimPool[hashString(`${seed}:${safeFloor}:${stageNumber}`) % dimPool.length];
  const floorRole: DungeonMonster['floorRole'] =
    stageNumber === 1 ? 'initial' : stageNumber === 2 ? 'strong' : 'boss';

  const monster: DungeonMonster = {
    id: `endless-a${safeFloor}-f${stageNumber}-${picked.id}`,
    name: picked.name,
    title: isBoss ? `Guardião do Andar ${safeFloor}` : `Fase ${stageNumber}/3 da Torre`,
    stage: stageNumber,
    floorRole,
    roleLabel: isBoss ? `Guardião do Andar ${safeFloor}` : stageNumber === 1 ? 'Desafio Menor' : 'Desafio Maior',
    loreDescription: '',
    maxHp,
    hp: maxHp,
    shield: startingShield,
    modifier,
    baseDamage,
    element: picked.element,
    dialogue: picked.line,
    avatarIcon: picked.icon,
    powerLevel,
    beingPower: picked.power,
    dimension: dimInfo.dim,
    currentIntent: {
      type: 'attack',
      value: baseDamage,
      name: 'Golpe do Abismo',
      description: `Atacará causando ${baseDamage} de dano.`
    }
  };
  monster.currentIntent = generateDungeonIntent(monster, 1);

  return {
    monster,
    modifier,
    difficulty,
    location: dimInfo.label,
    floorName: `Andar ${safeFloor}: Espiral Infinita`
  };
}
