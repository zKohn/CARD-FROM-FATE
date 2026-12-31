import {
  BeingDimension,
  BeingPower,
  BossModifier,
  BossModifierType,
  Card,
  DeckTheme,
  PokerHandCategory,
  PowerLevel
} from '../types';
import { getDeckPositionalSuits } from './positionalSuits';
import { SUIT_NAME_MAP } from './deck';

const NOBLE_RANKS = new Set(['J', 'Q', 'K', 'A']);

/**
 * Retorna a regra única exclusiva do Chefe do último andar de cada expedição,
 * desenhada para refletir sua lore, falas e identidade tática.
 */
function getUniqueFinalBossModifier(dungeonId: string | undefined, _deckTheme: DeckTheme): BossModifier {
  const id = dungeonId || '';

  if (id.startsWith('dungeon-bosque-espinhos')) {
    return {
      id: 'unique_final_rule',
      isUniqueFinal: true,
      name: 'Emboscada do Traidor',
      description: 'A primeira mão começa virada para baixo (emboscada); atacar sem Escudo causa 15 de dano de veneno.',
      icon: '🌿',
      firstHandFaceDown: true,
      thornsUnshielded: 15
    };
  }

  if (id.startsWith('dungeon-acampamento-ladroes')) {
    return {
      id: 'unique_final_rule',
      isUniqueFinal: true,
      name: 'Manoplas Quebra-Barreiras',
      description: 'Suas manoplas reduzem Escudo ganho em 50% e estilhaçam sua barreira ao atacar; cada carta jogada custa $1.',
      icon: '🥊',
      shatterPlayerShield: true,
      goldTaxPerCard: 1
    };
  }

  if (id.startsWith('dungeon-raizes')) {
    return {
      id: 'unique_final_rule',
      isUniqueFinal: true,
      name: 'Sede de Sangue do Tirano',
      description: 'Cada ataque sobrevivido aumenta o dano de Grak em +20% e arranca 1 carta aleatória da sua mão restante.',
      icon: '🪓',
      enrageAttackPercent: 0.2,
      discardRandomOnPlay: 1
    };
  }

  if (id.startsWith('dungeon-cripta-subterranea')) {
    return {
      id: 'unique_final_rule',
      isUniqueFinal: true,
      name: 'Canto Hipnótico das Águas',
      description: 'O canto enfeitiça 1 carta aleatória da mão por turno, mantendo-a obrigatoriamente selecionada.',
      icon: '🧜‍♀️',
      forceSelectOneCard: true
    };
  }

  if (id.startsWith('dungeon-mare') || id.startsWith('dungeon-refugio-costa')) {
    return {
      id: 'unique_final_rule',
      isUniqueFinal: true,
      name: 'Pressão Abissal',
      description: 'A inundação começa o combate com 0 descartes; cartas compradas após atacar vêm submersas (viradas para baixo).',
      icon: '🌊',
      zeroDiscards: true,
      drawAfterPlayFaceDown: true
    };
  }

  if (id.startsWith('dungeon-ravina-ogros')) {
    return {
      id: 'unique_final_rule',
      isUniqueFinal: true,
      name: 'Núcleo de Basalto',
      description: 'O Dano Base e o Burst Base dos feitiços caem pela metade; Or’thak ergue +30 de Escudo após cada ataque seu.',
      icon: '🪨',
      halveSpellBase: true,
      shieldOnCast: 30
    };
  }

  if (id.startsWith('dungeon-pinaculo')) {
    return {
      id: 'unique_final_rule',
      isUniqueFinal: true,
      name: 'Fornalha de Vulcano',
      description: 'O calor extremo reduz em -2 o limite da sua mão e incinera 2 cartas aleatórias da mão restante após cada jogada.',
      icon: '🌋',
      handSizeDelta: -2,
      discardRandomOnPlay: 2
    };
  }

  if (id.startsWith('dungeon-bosque-elfico')) {
    return {
      id: 'unique_final_rule',
      isUniqueFinal: true,
      name: 'Provação das Ilusões',
      description: 'Nenhuma mão de pôquer pode ser repetida neste combate e todas as cartas Nobres (J, Q, K, A) surgem viradas para baixo.',
      icon: '✨',
      forbidRepeatHands: true,
      noblesFaceDown: true
    };
  }

  if (id.startsWith('dungeon-fenda-espectros')) {
    return {
      id: 'unique_final_rule',
      isUniqueFinal: true,
      name: 'Correntes da Vingança',
      description: 'O primeiro tipo de mão de pôquer conjurado acorrenta seu destino: apenas aquele mesmo tipo poderá ser jogado até o fim.',
      icon: '⛓️',
      lockFirstHandType: true
    };
  }

  if (id === 'dungeon-sepulcro-dificil') {
    return {
      id: 'unique_final_rule',
      isUniqueFinal: true,
      name: 'Eclipse da Coroa',
      description: 'Cartas Nobres (J, Q, K, A) pontuam 0 para derrubar o trono e 1 em cada 4 cartas surge oculta nas sombras.',
      icon: '🌒',
      silenceNobles: true,
      faceDownChance: 0.25
    };
  }

  if (id === 'dungeon-sepulcro-expert') {
    return {
      id: 'unique_final_rule',
      isUniqueFinal: true,
      name: 'Profecia Inescapável',
      description: 'O futuro já está selado: 1 carta da mão fica presa selecionada e 1 Fada aleatória é anulada a cada rodada.',
      icon: '👁️',
      forceSelectOneCard: true,
      disableRandomFairy: true
    };
  }

  if (id.startsWith('dungeon-laboratorio-kairo')) {
    return {
      id: 'unique_final_rule',
      isUniqueFinal: true,
      name: 'Transmutação Mental',
      description: 'Exige exatamente 5 cartas por fórmula, anula 1 Fada aleatória por jogada e oculta cartas compradas após atacar.',
      icon: '⚗️',
      disableRandomFairy: true,
      exactCards: 5,
      drawAfterPlayFaceDown: true
    };
  }

  if (id.startsWith('dungeon-vortice-vazio')) {
    return {
      id: 'unique_final_rule',
      isUniqueFinal: true,
      name: 'Singularidade do Vazio',
      description: 'A gravidade do Vazio reduz em -1 sua mão, anula 1 Fada aleatória por turno e suga 2 cartas da mão após cada golpe.',
      icon: '🕳️',
      handSizeDelta: -1,
      disableRandomFairy: true,
      discardRandomOnPlay: 2
    };
  }

  // Assembleia Divina (Serafim, o Supremo) e fallback final
  return {
    id: 'unique_final_rule',
    isUniqueFinal: true,
    name: 'Julgamento do Alfa e Ômega',
    description: 'Nenhuma mão de pôquer pode ser repetida, Dano e Burst Base dos feitiços caem pela metade e 1 Fada aleatória é silenciada por turno.',
    icon: '☀️',
    forbidRepeatHands: true,
    halveSpellBase: true,
    disableRandomFairy: true
  };
}

const HIGH_MAGE_RANKS = new Set<PowerLevel>(['B', 'A', 'A+', 'S', 'S+']);

function isPowerfulMageOrDivine(enemy?: {
  beingPower?: BeingPower;
  dimension?: BeingDimension;
  powerLevel?: PowerLevel;
  name?: string;
}): boolean {
  if (!enemy) return false;
  if (enemy.dimension === 'espiritual') return true;
  if (enemy.beingPower === 'Mago' && (!enemy.powerLevel || HIGH_MAGE_RANKS.has(enemy.powerLevel))) {
    return true;
  }
  const lower = (enemy.name || '').toLowerCase();
  return /serafim|arthur|kerubim|solariel|aureon|cael|anjo|alban|kairo|albatraz|elenari|ryone|rutwo|rothree|rifour|rive|thalassor|kohn|bia|alice|quartz|will|orin|vespera|isolde/.test(
    lower
  );
}

/**
 * Sorteia um modificador tático para Chefes de andar (Fase 3) ou aplica a regra única do Chefe Final.
 */
export function rollBossModifier(
  floorRole: 'initial' | 'strong' | 'boss' | undefined,
  deckTheme: DeckTheme = 'elfico',
  _floorNumber: number = 1,
  options?: {
    isFinalFloor?: boolean;
    dungeonId?: string;
    enemy?: {
      beingPower?: BeingPower;
      dimension?: BeingDimension;
      powerLevel?: PowerLevel;
      name?: string;
    };
  }
): BossModifier | undefined {
  if (floorRole !== 'boss') {
    return undefined;
  }

  if (options?.isFinalFloor) {
    return getUniqueFinalBossModifier(options.dungeonId, deckTheme);
  }

  type RollableModifierId = Exclude<
    BossModifierType,
    'unique_final_rule' | 'shield_per_cast' | 'thorns_unshielded'
  >;

  const pool: RollableModifierId[] = [
    'silenced_suit',
    'must_play_five',
    'half_repeat_hands',
    'single_hand_lock',
    'zero_discards',
    'minus_hand_size',
    'discard_on_play',
    'gold_tax_per_card',
    'first_hand_face_down',
    'nobles_face_down',
    'halve_spell_base',
    'disable_random_fairy',
    'perfect_copy_shield',
    'dimensional_rift_hp'
  ];

  // Prioriza Teletransporte para magos poderosos e seres divinos (peso elevado no sorteio)
  if (isPowerfulMageOrDivine(options?.enemy)) {
    pool.push('teleport_dodge', 'teleport_dodge', 'teleport_dodge', 'teleport_dodge', 'teleport_dodge');
  } else if (options?.enemy?.beingPower === 'Mago' || options?.enemy?.dimension === 'vazio') {
    pool.push('teleport_dodge');
  }

  // Seres do Vazio e de alta patente também têm afinidade extra com Falha Dimensional
  if (
    options?.enemy?.dimension === 'vazio' ||
    (options?.enemy?.powerLevel && HIGH_MAGE_RANKS.has(options.enemy.powerLevel))
  ) {
    pool.push('dimensional_rift_hp');
  }

  const picked = pool[Math.floor(Math.random() * pool.length)];

  switch (picked) {
    case 'silenced_suit': {
      const themeSuits = getDeckPositionalSuits(deckTheme);
      const silencedSuit = themeSuits[Math.floor(Math.random() * themeSuits.length)];
      const suitLabel = SUIT_NAME_MAP[silencedSuit] || silencedSuit;
      return {
        id: 'silenced_suit',
        name: `Eclipse de ${suitLabel}`,
        description: `Cartas de ${suitLabel} pontuam 0 e não ativam edições nem fadas de carta.`,
        icon: '🌑',
        silencedSuit
      };
    }
    case 'must_play_five':
      return {
        id: 'must_play_five',
        name: 'Ritual dos Cinco',
        description: 'Obrigatório selecionar exatamente 5 cartas para conjurar cada feitiço.',
        icon: '✋',
        exactCards: 5
      };
    case 'half_repeat_hands':
      return {
        id: 'half_repeat_hands',
        name: 'Memória Rúnica',
        description: 'Mãos de pôquer repetidas neste mesmo combate causam apenas 50% do dano.',
        icon: '🔁',
        repeatHandMult: 0.5
      };
    case 'single_hand_lock':
      return {
        id: 'single_hand_lock',
        name: 'Cadeia do Destino',
        description: 'Apenas o primeiro tipo de mão de pôquer jogado neste combate poderá ser conjurado.',
        icon: '⛓️',
        lockFirstHandType: true
      };
    case 'zero_discards':
      return {
        id: 'zero_discards',
        name: 'Seca de Mana',
        description: 'Este combate começa com 0 descartes disponíveis.',
        icon: '🏜️',
        zeroDiscards: true
      };
    case 'minus_hand_size':
      return {
        id: 'minus_hand_size',
        name: 'Grilhões Arcanos',
        description: 'O limite máximo de cartas na sua mão é reduzido em -1 durante este combate.',
        icon: '⛓️',
        handSizeDelta: -1
      };
    case 'discard_on_play':
      return {
        id: 'discard_on_play',
        name: 'Gancho das Sombras',
        description: 'Após cada feitiço conjurado, 2 cartas aleatórias da sua mão restante são descartadas.',
        icon: '🪝',
        discardRandomOnPlay: 2
      };
    case 'gold_tax_per_card':
      return {
        id: 'gold_tax_per_card',
        name: 'Tributo do Mercenário',
        description: 'Você perde $1 de ouro para cada carta selecionada e jogada em um feitiço.',
        icon: '💰',
        goldTaxPerCard: 1
      };
    case 'first_hand_face_down':
      return {
        id: 'first_hand_face_down',
        name: 'Neblina Inicial',
        description: 'Todas as cartas da primeira mão comprada começam viradas para baixo.',
        icon: '🌫️',
        firstHandFaceDown: true
      };
    case 'nobles_face_down':
      return {
        id: 'nobles_face_down',
        name: 'Véu da Nobreza',
        description: 'Todas as cartas Nobres (J, Q, K, A) surgem viradas para baixo.',
        icon: '🎭',
        noblesFaceDown: true
      };
    case 'halve_spell_base':
      return {
        id: 'halve_spell_base',
        name: 'Pedra de Pederneira',
        description: 'O Dano Base e o Burst Base dos seus feitiços são reduzidos pela metade.',
        icon: '🪨',
        halveSpellBase: true
      };
    case 'disable_random_fairy':
      return {
        id: 'disable_random_fairy',
        name: 'Selo da Fada Adormecida',
        description: '1 Fada aleatória fica desativada a cada rodada deste combate.',
        icon: '💤',
        disableRandomFairy: true
      };
    case 'teleport_dodge':
      return {
        id: 'teleport_dodge',
        name: 'Teletransporte',
        description: '50% de chance de desviar completamente de um feitiço lançado.',
        icon: '⚡',
        teleportDodgeChance: 0.5
      };
    case 'perfect_copy_shield':
      return {
        id: 'perfect_copy_shield',
        name: 'Cópia Perfeita',
        description: 'Transforma todo o Escudo do jogador em Escudo próprio, tomando dele antes do primeiro ato.',
        icon: '🪞',
        stealPlayerShieldOnStart: true
      };
    case 'dimensional_rift_hp':
      return {
        id: 'dimensional_rift_hp',
        name: 'Falha Dimensional',
        description: '50% de chance de retirar 50% da vida atual do jogador ao lançar um feitiço.',
        icon: '🌀',
        dimensionalRiftChance: 0.5,
        dimensionalRiftHpRatio: 0.5
      };
  }
}

/**
 * Verifica se uma carta individual está silenciada pelo modificador ativo do oponente.
 */
export function isCardSilencedByModifier(card: Card, modifier?: BossModifier): boolean {
  if (!modifier) return false;
  if (card.isJokerCard || card.suit === 'JOKER') return false;
  if (modifier.silencedSuit && card.suit === modifier.silencedSuit) return true;
  if (modifier.silenceNobles && NOBLE_RANKS.has(card.rank)) return true;
  return false;
}

/**
 * Retorna o limite efetivo de cartas na mão considerando modificadores do chefe.
 */
export function getEffectiveMaxHandSize(baseMaxHandSize: number, modifier?: BossModifier): number {
  return Math.max(4, baseMaxHandSize + (modifier?.handSizeDelta || 0));
}

/**
 * Retorna os IDs das cartas recém-compradas que devem surgir viradas para baixo
 * conforme as regras de informação do chefe.
 */
export function rollFaceDownIdsForDrawn(
  drawn: Card[],
  modifier: BossModifier | undefined,
  reason: 'initial' | 'after_play' | 'after_discard'
): string[] {
  if (!modifier || drawn.length === 0) return [];
  const hiddenIds: string[] = [];

  for (const c of drawn) {
    if (reason === 'initial' && modifier.firstHandFaceDown) {
      hiddenIds.push(c.id);
      continue;
    }
    if (reason === 'after_play' && modifier.drawAfterPlayFaceDown) {
      hiddenIds.push(c.id);
      continue;
    }
    if (modifier.noblesFaceDown && !c.isJokerCard && NOBLE_RANKS.has(c.rank)) {
      hiddenIds.push(c.id);
      continue;
    }
    if (modifier.faceDownChance && Math.random() < modifier.faceDownChance) {
      hiddenIds.push(c.id);
      continue;
    }
  }

  return hiddenIds;
}

/**
 * Avalia restrições de jogada e avisos causados pelo modificador ativo do inimigo.
 */
export function evaluateBossHandConstraint(
  modifier: BossModifier | undefined,
  selectedCards: Card[],
  handCategory: PokerHandCategory | null,
  handsPlayedInCurrentCombat: string[] = []
): {
  blockedReason: string | null;
  nullifiedReason: string | null;
  outgoingMultiplier: number;
  warningLabel: string | null;
} {
  if (!modifier) {
    return { blockedReason: null, nullifiedReason: null, outgoingMultiplier: 1, warningLabel: null };
  }

  const exactReq = modifier.exactCards ?? (modifier.id === 'must_play_five' ? 5 : undefined);
  if (exactReq && selectedCards.length > 0 && selectedCards.length !== exactReq) {
    const reason = `Regra do Chefe (${modifier.name}): exige exatamente ${exactReq} cartas — esta mão será jogada SILENCIADA (0 pontos).`;
    return {
      blockedReason: null,
      nullifiedReason: reason,
      outgoingMultiplier: 0,
      warningLabel: reason
    };
  }

  if (modifier.minCards && selectedCards.length > 0 && selectedCards.length < modifier.minCards) {
    const reason = `Regra do Chefe (${modifier.name}): exige no mínimo ${modifier.minCards} cartas — esta mão será jogada SILENCIADA (0 pontos).`;
    return {
      blockedReason: null,
      nullifiedReason: reason,
      outgoingMultiplier: 0,
      warningLabel: reason
    };
  }

  if (
    modifier.lockFirstHandType &&
    handsPlayedInCurrentCombat.length > 0 &&
    handCategory &&
    handCategory !== handsPlayedInCurrentCombat[0]
  ) {
    const reason = `Regra do Chefe (${modifier.name}): exige "${handsPlayedInCurrentCombat[0]}" — esta mão será jogada SILENCIADA (0 pontos).`;
    return {
      blockedReason: null,
      nullifiedReason: reason,
      outgoingMultiplier: 0,
      warningLabel: reason
    };
  }

  if (
    modifier.forbidRepeatHands &&
    handCategory &&
    handsPlayedInCurrentCombat.includes(handCategory)
  ) {
    const reason = `Regra do Chefe (${modifier.name}): "${handCategory}" já foi conjurada — esta mão será jogada SILENCIADA (0 pontos).`;
    return {
      blockedReason: null,
      nullifiedReason: reason,
      outgoingMultiplier: 0,
      warningLabel: reason
    };
  }

  let outgoingMultiplier = 1;
  const warnings: string[] = [];

  const repeatMult = modifier.repeatHandMult ?? (modifier.id === 'half_repeat_hands' ? 0.5 : undefined);
  if (repeatMult && repeatMult < 1 && handCategory && handsPlayedInCurrentCombat.includes(handCategory)) {
    outgoingMultiplier *= repeatMult;
    warnings.push(`mão repetida (${Math.round(repeatMult * 100)}% Dano)`);
  }

  return {
    blockedReason: null,
    nullifiedReason: null,
    outgoingMultiplier,
    warningLabel: warnings.length > 0 ? `⚠️ ${modifier.name}: ${warnings.join(', ')}` : null
  };
}
