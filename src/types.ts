import { AvatarConfig } from './data/avatars';

export type FormType =
  | 'BASIC'
  | 'ELEMENTAL JOKER'
  | 'SHADOW JOKER'
  | 'LIGHT JOKER'
  | 'VOID JOKER';

// 7 Naipes Primordiais
export type CardSuit = 'W' | 'E' | 'F' | 'A' | 'L' | 'S' | 'V' | 'JOKER';

// 13 Valores de Poker + Joker
export type CardRank =
  | '2'
  | '3'
  | '4'
  | '5'
  | '6'
  | '7'
  | '8'
  | '9'
  | '10'
  | 'J'
  | 'Q'
  | 'K'
  | 'A'
  | 'JOKER';

// Temas de Baralho Conjurável
export type DeckTheme = 'elfico' | 'sombrio' | 'iluminado' | 'vazio';

export type CardEdition = 'standard' | 'foil' | 'holo' | 'poly';

export interface Card {
  id: string;
  suit: CardSuit; // W (Água), E (Terra), F (Fogo), A (Ar), L (Luz), S (Sombra), V (Vazio) ou JOKER
  rank: CardRank; // '2' a '10', 'J', 'Q', 'K', 'A', 'JOKER'
  value: number; // 2 a 10 para números/J/Q/K; 11 para A; 12 para Joker
  bonusDamage?: number; // Dano permanente gravado na carta (ex: Mochileiro Veterano)
  order: number; // 2 a 14, 15 para Joker
  isJokerCard?: boolean;
  edition?: CardEdition; // Foil (+50 damage), Holo (+10 burst), Poly (x1.5 burst)
}

// Feitiço / Spell (Sistema Primordial de Feitiços Arcanos)
export interface Spell {
  id: number;
  name: string;
  cards: string; // Ex: "Carta Alta - Água", "Par - Fogo", "Royal Flush - Caos"
  isTransform: boolean;
  damage: number;
  lifeImprove: number;
  damageImprove: number;
  shield: number;
  burst: number;
}

export type ComboDefinition = Spell;

// Categorias de Mão de Poker
export type PokerHandCategory =
  | 'Royal Flush'
  | 'Straight Flush'
  | 'Quadra'
  | 'Full House'
  | 'Flush'
  | 'Sequência'
  | 'Trinca'
  | 'Dois Pares'
  | 'Par'
  | 'Carta Alta'
  | 'Transformação Joker';

// Seres e Classificações Dimensionais
export type PowerLevel = 'F' | 'E' | 'D' | 'C' | 'B' | 'A' | 'A+' | 'S' | 'S+';
export type BeingPower =
  | 'Mago'
  | 'Manipulador'
  | 'Criador'
  | 'Alquimista'
  | 'Não-usuário'
  | 'Lutador'
  | 'Assassino'
  | 'Bárbaro'
  | 'Monstro';
export type BeingDimension = 'humana' | 'vazio' | 'espiritual';

export type MageRank = 'APRENDIZ' | 'COMPLETO' | 'ESPECIALISTA' | 'MESTRE' | 'GRANDE_MESTRE' | 'SUPERIOR';

export type EquipmentRarity = 'common' | 'rare' | 'epic' | 'legendary' | 'unique';

// =========================================================================
// SISTEMA DE GRIMÓRIOS (Equipável antes da Aventura)
// =========================================================================

export interface GrimoireItem {
  id: string;
  name: string;
  rarity: EquipmentRarity;
  requiredRank: MageRank;
  icon: string;
  material: string;
  description: string;
  lore: string;
  elementSuit: CardSuit; // Naipe base do Grimório (W, E, F, A, L, S, V, C)
  deckTheme: DeckTheme; // Tema do baralho ('elfico' | 'sombrio' | 'iluminado' | 'vazio' | 'caotico')
  maxHandAllowed: PokerHandCategory; // Ordem: Comum(Full House), Raro(Quadra), Épico(Straight Flush), Lendário/Único(Royal Flush)
  maxSpells: number; // Mãos permitidas por ciclo/andar (ex: 4, 5, 5, 6, 7)
  discards: number; // Descartes máximos (ex: 3, 4, 4, 5, 5)
  jokersAdded: number; // 0 (comum/raro), 4 (épico), 6 (lendário), 8 (único)
  costGems?: number;
}

// =========================================================================
// SISTEMA DE FADAS (Espíritos Companheiros e Modificadores Arcanos)
// =========================================================================

export type FairySpecialEffect = 'none' | 'hidden';

export type FairyTrigger =
  | 'on_scored_card'
  | 'on_hand_evaluated'
  | 'on_spell_cast'
  | 'on_discard'
  | 'on_floor_start'
  | 'on_floor_end'
  | 'on_battle_start'
  | 'passive';

export interface FairyEffect {
  damageBonus?: number;
  burstBonus?: number;
  xBurstMultiplier?: number;
  retriggerCardCount?: number;
  retriggerHeldCards?: boolean;
  shieldBonus?: number;
  coinsBonus?: number;
  handSizeBonus?: number;
  discardsBonus?: number;
  handsBonus?: number;
  copyFairyPosition?: 'leftmost' | 'right_neighbor';
  grantTarot?: boolean;
  grantSpectral?: boolean;
  healBonus?: number;
  convertShieldToBurstSingleCard?: boolean;
  convertLifeGainToDamage?: boolean;
  multiplyBurstByFourMinusCards?: boolean;
  allowOverheal?: boolean;
  healOnAnyFairyTrigger?: number;
  convertShieldToMaxHpOnRoundEnd?: boolean;
  healPerPositionalSlotPlayed?: { slot: 1 | 2 | 3 | 4; amount: number };
}

export interface FairyEvaluationStep {
  stepIndex: number;
  fairySlotIndex?: number;
  fairyId?: string;
  fairyName?: string;
  cardId?: string;
  action: 'damage' | 'burst' | 'xburst' | 'retrigger' | 'utility';
  description: string;
  addedDamage?: number;
  addedBurst?: number;
  multipliedBy?: number;
  addedShield?: number;
  addedHeal?: number;
  addedCoins?: number;
  currentTotalDamage: number;
  currentTotalBurst: number;
}

export interface FairyEvaluationContext {
  cards: Card[];
  scoringCards: Card[];
  handCategory: PokerHandCategory | null;
  dominantSuit: CardSuit | null;
  deckTheme: DeckTheme;
  playerFairies: FairyItem[];
  maxFairies?: number;
  discardsLeft: number;
  handsLeft: number;
  playerCoins: number;
  deckCards?: Card[];
  heldCards?: Card[];
  handsPlayedInCombat?: number;
  handsPlayedInCurrentCombat?: string[];
  handsPlayedByCategory?: Record<string, number>;
  fairyStates?: Record<string, number | string | boolean>;
  isLastHand?: boolean;
  currentFloor?: number;
  isBossFloor?: boolean;
  previewOnHand?: boolean;
  silencedSuit?: CardSuit;
  bossModifier?: BossModifier;
  disabledFairySlot?: number | null;
}

export interface FairyEvaluationResult {
  baseDamage: number;
  cardDamage: number;
  fairyDamage: number;
  totalDamage: number;

  baseBurst: number;
  cardBurst: number;
  fairyBurst: number;
  totalAddBurst: number;

  cardXBurst: number;
  fairyXBurst: number;
  totalFinalBurst: number;

  totalScore: number; // Math.max(1, Math.round(totalDamage * totalFinalBurst))

  shieldBonus: number;
  healBonus: number;
  coinsBonus: number;

  triggeredFairyIds: string[];
  steps: FairyEvaluationStep[];
}

export interface FairyItem {
  id: string;
  name: string;
  title: string;
  rarity: EquipmentRarity;
  icon: string; // Emoji de fada ou avatar
  description: string;
  lore: string;
  specialEffect: FairySpecialEffect; // none, burst (x2 Burst), damage (+100 Dano), hidden (+1 slot de fada)
  costCoins: number; // Custo na Loja de Aventura (em moedas da run)
  cost?: number; // Atalho compatível com costCoins

  // Arquitetura Universal de Naipes e Gatilhos
  trigger?: FairyTrigger;
  positionalSlot?: 1 | 2 | 3 | 4;
  polarity?: 'A' | 'B';
  effect?: FairyEffect;

  // Bônus e Estado Acumulativo de Fadas Escaláveis (ex: Corredor Incansável, Cubo Rúnico, etc.)
  accumulatedDamage?: number; // Dano acumulado permanentemente nesta run
  accumulatedBurst?: number;  // Burst aditivo acumulado permanentemente nesta run
  accumulatedXBurst?: number; // xBurst multiplicador acumulado permanentemente nesta run
  triggerCount?: number;     // Contador de ativações ou mãos jogadas

  // Fada aleatória copiada na rodada atual (ex: Mímico das Sombras)
  copiedFairy?: FairyItem;

  // Gatilho condicional da regra
  triggerCondition: {
    type:
      | 'any'
      | 'hand_type' // ex: 'Par', 'Flush', 'Full House'
      | 'suit' // ex: 'F', 'W', 'S', etc.
      | 'positional_suit' // slot 1, 2, 3 ou 4
      | 'polarity' // Polaridade A (1+3) ou B (2+4)
      | 'low_discards' // quando tem 0 ou 1 descarte restante
      | 'no_discards' // exatamente 0 descartes restantes
      | 'high_card_count' // quando joga exatamente 5 cartas
      | 'low_card_count' // 3 ou menos cartas na mão
      | 'first_spell' // primeira mão da rodada
      | 'last_spell' // última mão da rodada
      | 'last_hand' // última mão restante
      | 'deck_count' // quantidade de cartas restantes no baralho
      | 'card_rank' // cartas específicas (ex: Ases, Reis, 10, 4)
      | 'face_card' // figuras (Valete, Dama, Rei)
      | 'even_ranks' // valores pares (2, 4, 6, 8, 10)
      | 'odd_ranks' // valores ímpares (A, 3, 5, 7, 9)
      | 'fibonacci' // A, 2, 3, 5, 8
      | 'all_four_elements' // contém cartas pontuando nos 4 naipes do baralho
      | 'card_count_exact' // exatamente N cartas
      | 'deck_reduction' // cartas abaixo do tamanho inicial do deck
      | 'retrigger_card' // reativa cartas pontuadas
      | 'retrigger_held' // reativa cartas mantidas na mão
      | 'coins_scaling' // escala com moedas da run
      | 'discards_scaling' // escala com descartes restantes
      | 'deck_cards_scaling' // escala com cartas específicas no deck (Pedra, Aço, etc.)
      | 'copy_fairy' // copia fada vizinha
      | 'custom';
    targetHand?: PokerHandCategory;
    targetSuit?: CardSuit;
    targetSlot?: 1 | 2 | 3 | 4;
    targetPolarity?: 'A' | 'B';
    targetRanks?: number[];
  };

  // Bônus utilitários adicionais
  bonusShield?: number; // Escudo ganho
  bonusGold?: number; // Ouro gerado
}

// =========================================================================
// SISTEMA DE CONTRATOS (Pactos e Cartas Arcanas dentro da Aventura)
// =========================================================================

export type ContractType = 'common' | 'special' | 'epic';

export interface ContractItem {
  id: string;
  name: string;
  type: ContractType; // common (aura cinzenta) | special (pacto ancestral)
  icon: string;
  description: string;
  lore: string;
  costCoins: number;
  // Ação executada ao assinar o contrato
  action: {
    type:
      | 'buff_stats' // ganha dano/vida permanente na run
      | 'first_hand_dmg' // +5 Dano no primeiro feitiço de cada combate
      | 'initial_shield' // +10 Escudo protetor inicial em cada combate
      | 'heal' // restaura vida imediatamente
      | 'coins' // ganha ouro imediatamente
      | 'gain_fairy' // ganha 1 fada aleatória ou específica
      | 'destroy_fairy_for_power' // liberta 1 fada e ganha vida/ouro
      | 'convert_cards_poly' // converte 1 carta da mão em Poly (+1.5x)
      | 'convert_cards_foil' // converte 1 carta da mão em Foil (+50 Dano)
      | 'convert_cards_holo' // converte 1 carta da mão em Holo (+10 Burst)
      | 'add_jokers' // adiciona 1 carta Joker ao baralho
      | 'allow_duplicate_fairies' // permite comprar e sortear fadas duplicadas
      | 'speed_surge' // +1 Descarte e +10 Escudo inicial, perde 15 HP
      | 'fragility_pact' // Reduz vida máxima para 1 e triplica escudo atual
      | 'empty_slots_gold_thin_suit' // Ganha 20 moedas por slot vago e apaga naipe aleatório
      | 'hands_for_half_hp' // +2 Mãos adicionais, reduz vida máxima pela metade
      | 'nature_pact' // +3 mãos, +2 descartes e +600 de escudo
      | 'shadow_pact' // Fadas compradas viram Hidden e +1 mão
      | 'salvation_pact' // +300 de vida máxima extra e +3 mãos
      | 'void_pact' // +100 de escudo a cada rodada e +3 descartes
      | 'positional_hand_burst_growth' // Mãos jogadas do Naipe Posicional X aumentam +Y Burst base permanente
      | 'positional_card_dmg_growth' // Cartas pontuadas do Naipe Posicional X aumentam +Y Dano base permanente
      | 'positional_shield_to_dmg' // Feitiços do Naipe Posicional X somam o Escudo atual ao Dano no lançamento
      | 'remove_card' // Remove 1 carta escolhida do baralho
      | 'duplicate_card' // Duplica 1 carta escolhida do baralho
      | 'change_card_suit' // Altera o naipe de 1 carta escolhida do baralho
      | 'shrine_sacrifice_duplicate' // Sacrifica 25% HP atual para duplicar até 2 cartas escolhidas
      | 'blood_arcane_power' // Reduz Vida Máxima em 20% por +20 Dano Base e +3 Burst Base
      | 'blood_fairy_slot' // Sacrifica 25% HP atual por +1 Slot de Fada, +1 Mão e +1 Descarte
      | 'unlimited_coin_gain'; // Permite que os ganhos de moedas por fase ultrapassem o teto de $10
    targetSlot?: 1 | 2 | 3 | 4;
    amount?: number;
    statBonus?: {
      damage?: number;
      burst?: number;
      maxHp?: number;
      shield?: number;
      discards?: number;
      maxSpells?: number;
      hp?: number;
      coins?: number;
    };
    sacrificeType?: 'lose_hp' | 'lose_hp_pct' | 'destroy_random_fairy' | 'lose_discards' | 'none';
    sacrificeAmount?: number;
  };
}

// =========================================================================
// SKINS DE CARTA & ESTATÍSTICAS DE CARREIRA
// =========================================================================

export type GameMode = 'expedition' | 'endless' | 'tournament' | 'daily';

export type TournamentDifficulty = 'facil' | 'medio' | 'dificil' | 'expert' | 'supremo';

export type TournamentGroupLetter = 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G' | 'H';

export type TournamentPhase = 'groups' | 'oitavas' | 'quartas' | 'semifinal' | 'final' | 'completed' | 'eliminated';

export interface TournamentParticipant {
  id: string;
  mageId: string;
  name: string;
  shortName: string;
  title: string;
  element: Enemy['element'];
  avatarConfig: AvatarConfig;
  dialogue: string;
  isPlayer?: boolean;
  isChampion?: boolean;
  signatureModifier?: BossModifier;
  group: TournamentGroupLetter;
  wins: number;
  losses: number;
  prevWins: number;
  prevLosses: number;
  eliminated: boolean;
  qualifiedRank?: 1 | 2;
}

export interface TournamentKnockoutMatch {
  id: string;
  round: 'oitavas' | 'quartas' | 'semifinal' | 'final';
  side: 'L' | 'R' | 'C';
  participantAId: string | null;
  participantBId: string | null;
  winnerId: string | null;
  nextMatchId: string | null;
  nextSlot: 'A' | 'B' | null;
}

export interface TournamentTiebreaker {
  group: TournamentGroupLetter;
  contenderAId: string;
  contenderBId: string;
  winnerId: string;
  resolved: boolean;
}

export interface TournamentBracketState {
  difficulty: TournamentDifficulty;
  phase: TournamentPhase;
  currentRoundNumber: number; // 1..6 (Grupos), 7 (Oitavas), 8 (Quartas), 9 (Semifinal), 10 (Final)
  groupOrder: Record<TournamentGroupLetter, string[]>;
  participants: Record<string, TournamentParticipant>;
  knockoutMatches: TournamentKnockoutMatch[];
  pendingTiebreaker: TournamentTiebreaker | null;
  justUpdatedRound: boolean;
  championId: string | null;
  lastOpponentId: string | null;
  lastPlayerWon: boolean | null;
}

export type CardSkinId =
  | 'classic'
  | 'ocean_tide'
  | 'terracotta_earth'
  | 'breeze_silk'
  | 'wild_flora'
  | 'emerald_sanctuary'
  | 'colosseum_gold'
  | 'gilded_royal'
  | 'phoenix_forge'
  | 'blood_eclipse'
  | 'abyssal_rune'
  | 'void_obsidian'
  | 'shadow_raven'
  | 'celestial_ivory'
  | 'tournament_champion'
  | 'draconic_cataclysm';

export type PortraitFrameId =
  | 'classic'
  | 'wolf_fang'
  | 'water_ripple'
  | 'stone_bastion'
  | 'wind_feather'
  | 'thorn_emerald'
  | 'arcane_gold'
  | 'magma_forge'
  | 'colosseum_glory'
  | 'void_rift'
  | 'dragon_ember'
  | 'celestial_halo'
  | 'world_tree';

export type CastStyleId =
  | 'standard'
  | 'water_ring'
  | 'earth_seal'
  | 'wind_spiral'
  | 'leaf_bloom'
  | 'runic_nova'
  | 'meteor_impact'
  | 'eclipse_pulse'
  | 'crimson_judgment'
  | 'abyssal_vortex'
  | 'phoenix_wings'
  | 'solar_zenith'
  | 'astral_serpent';

export interface BestHitRecord {
  damage: number;
  spellName: string;
  handCategory: PokerHandCategory;
  dominantSuit: CardSuit;
  cards: Array<{ rank: CardRank; suit: CardSuit; edition?: CardEdition }>;
  form: FormType;
  grimoireName: string;
  fairyNames: string[];
  enemyName: string;
  recordedAtIso: string;
}

export interface DailyChallengeRecord {
  dateKey: string;
  bestScore: number;
  victory: boolean;
  maxHit: number;
  floorsCleared: number;
  handsPlayed: number;
  grimoireId: string;
  dungeonId: string;
  updatedAtIso: string;
}

export interface CareerStats {
  maxSingleHit: number;
  totalDamageDealt: number;
  totalEnemiesDefeated: number;
  totalExpeditionsWon: number;
  currentWinStreak: number;
  bestWinStreak: number;
  perfectRunsNoFairies: number;
  perfectRunsNoContracts: number;
  handsPlayedByCategory: Partial<Record<PokerHandCategory, number>>;
  bestEndlessFloor?: number;
  tournamentsWon?: number;
  bestHitRecord?: BestHitRecord | null;
}

// =========================================================================
// ESTADO DO PERSONAGEM & AVENTURA
// =========================================================================

export interface AdventureRunState {
  isActive: boolean;
  dungeonId: string;
  floorNumber: number;
  currentStage?: 1 | 2 | 3; // 1 = Desafio Menor, 2 = Desafio Maior, 3 = Chefe do Andar
  coins: number; // Moedas ganhas nas vitórias de andares para a Loja de Aventura
  fairies: FairyItem[]; // Até 5 fadas equipadas (ou mais com fadas 'hidden')
  maxFairies: number; // Base 5
  contractsSigned: string[]; // IDs de contratos assinados
  permanentRunDmg: number;
  permanentRunBurst?: number;
  bonusDiscards?: number;
  firstHandDmgBonus?: number; // Bônus de dano no primeiro feitiço de cada combate
  initialShieldBonus?: number; // Escudo concedido no início de cada combate
  extraHandsBonus?: number; // Mãos adicionais por combate concedidas por contratos ou fadas
  allowDuplicateFairies?: boolean; // Permite sortear e comprar fadas duplicadas na aventura
  unlimitedCoinGain?: boolean; // Permite que os ganhos de moedas por fase ultrapassem o limite de $10
  allPurchasedFairiesHidden?: boolean; // Fadas compradas viram Hidden automaticamente
  innateThemeContractId?: string; // Contrato épico posicional concedido pelos Grimórios Sombrio, Vazio e Iluminado
  specialCards?: Card[]; // Cartas especiais (Foil, Holo, Poly) obtidas exclusivamente por Contratos
  handsPlayedByCategory?: Record<string, number>; // Contagem de mãos por categoria na aventura
  handsPlayedInCurrentCombat?: string[]; // Categorias jogadas no combate atual
  consumablesUsedCount?: number; // Contagem de consumíveis usados na aventura
}

export interface CharacterState {
  name: string;
  race: 'Humano' | 'Elfo' | 'Draconiano' | 'Monstro' | 'Espiritual';
  maxHp: number;
  hp: number;
  shield: number;
  baseDamage: number;
  form: FormType;
  hasTransformed: boolean;
  deckTheme: DeckTheme;
  discardsLeft: number;
  maxDiscards: number;
  maxSpells: number; // Mãos permitidas pelo Grimório
  spellsLeft: number; // Mãos restantes no turno/andar
  mageRank: MageRank;
  mageXp: number;
  nextRankXp: number;
  // Personalização de Avatar em Pixel Art
  avatarConfig?: AvatarConfig;
  // Equipamento persistente (fora da masmorra)
  equippedGrimoire: GrimoireItem;
  grimoireInventory: GrimoireItem[];
  // Fadas e Contratos da aventura atual
  adventureState: AdventureRunState;
  burstCharge: number;
  isBurstActive: boolean;
  burstTurnsLeft: number;
  clearedDungeonIds?: string[];
  unlockedTitles?: string[];
  activeTitle?: string;
}

export type BossModifierType =
  | 'silenced_suit'
  | 'must_play_five'
  | 'half_repeat_hands'
  | 'single_hand_lock'
  | 'zero_discards'
  | 'minus_hand_size'
  | 'discard_on_play'
  | 'gold_tax_per_card'
  | 'first_hand_face_down'
  | 'nobles_face_down'
  | 'halve_spell_base'
  | 'disable_random_fairy'
  | 'shield_per_cast'
  | 'thorns_unshielded'
  | 'teleport_dodge'
  | 'perfect_copy_shield'
  | 'dimensional_rift_hp'
  | 'unique_final_rule';

export interface BossModifier {
  id: BossModifierType;
  name: string;
  description: string;
  icon: string;
  isUniqueFinal?: boolean;
  // Silenciamento de cartas
  silencedSuit?: CardSuit;
  silenceNobles?: boolean;
  // Restrições de mão/combo
  exactCards?: number;
  minCards?: number;
  repeatHandMult?: number;
  forbidRepeatHands?: boolean;
  lockFirstHandType?: boolean;
  halveSpellBase?: boolean;
  // Informação / cartas ocultas
  firstHandFaceDown?: boolean;
  drawAfterPlayFaceDown?: boolean;
  noblesFaceDown?: boolean;
  faceDownChance?: number;
  // Manipulação de mão/fadas/recursos
  forceSelectOneCard?: boolean;
  disableRandomFairy?: boolean;
  handSizeDelta?: number;
  zeroDiscards?: boolean;
  discardRandomOnPlay?: number;
  goldTaxPerCard?: number;
  // Combate RPG
  shieldOnCast?: number;
  thornsUnshielded?: number;
  shatterPlayerShield?: boolean;
  enrageAttackPercent?: number;
  teleportDodgeChance?: number;
  stealPlayerShieldOnStart?: boolean;
  dimensionalRiftChance?: number;
  dimensionalRiftHpRatio?: number;
}

export interface EnemyIntent {
  type: 'attack' | 'heavy_attack' | 'multi_attack' | 'defend' | 'heal' | 'buff' | 'drain' | 'spell_cast';
  value: number;
  hits?: number;
  shieldValue?: number;
  healValue?: number;
  damageImprove?: number;
  spellId?: number;
  spellSuit?: CardSuit;
  spellHandCategory?: PokerHandCategory;
  isSpecialSpell?: boolean;
  name: string;
  description: string;
}

export interface Enemy {
  id: string;
  name: string;
  title: string;
  stage: number;
  maxHp: number;
  hp: number;
  shield?: number;
  modifier?: BossModifier;
  baseDamage: number;
  currentIntent: EnemyIntent;
  element: 'fire' | 'dark' | 'crystal' | 'void' | 'chaos' | 'light' | 'water' | 'earth' | 'air';
  dialogue: string;
  avatarIcon: string;
  avatarConfig?: AvatarConfig;
  powerLevel?: PowerLevel;
  beingPower?: BeingPower;
  dimension?: BeingDimension;
}

export interface AnimeCutInInfo {
  title: string;
  subtitle: string;
  kanji: string;
  theme: 'elemental' | 'shadow' | 'light' | 'void' | 'wild' | 'neutral' | 'burst';
  durationMs?: number;
  explosion?: boolean;
  jokerForm?: Exclude<FormType, 'BASIC'>;
}

export type DungeonDifficulty = 'iniciante' | 'facil' | 'medio' | 'dificil' | 'expert' | 'supremo';

export interface DungeonUnlockRequirement {
  minClearedDungeons?: number; // Ex: precisa ter vencido X masmorras no total
  requiredDungeonId?: string; // Ex: precisa ter vencido uma masmorra antecessora
  requiredRank?: MageRank; // Ex: precisa ter atingido um rank mínimo
  description: string; // Texto explicativo para a interface (ex: "Vença 2 masmorras para desbloquear")
}

export type FloorRole = 'initial' | 'strong' | 'boss';

export interface DungeonMonster extends Enemy {
  floorRole: FloorRole;
  roleLabel: string;
  loreDescription: string;
}

export interface DungeonFloor {
  floorNumber: number;
  name: string;
  description: string;
  monster: DungeonMonster;
  floorRewardGems?: number;
  floorRewardXp: number;
}

export interface DungeonDefinition {
  id: string;
  name: string;
  subtitle: string;
  theme: string;
  location: string;
  difficulty: DungeonDifficulty;
  difficultyLabel: string;
  bossRankDifficulty: PowerLevel;
  icon: string;
  description: string;
  totalFloors: number;
  floors: DungeonFloor[];
  completionReward: {
    gems?: number;
    xp: number;
    guaranteedChestTier: 'apprentice' | 'noble' | 'ancestral';
    title: string;
  };
  unlockRequirement?: DungeonUnlockRequirement;
}

export interface ActiveDungeonState {
  dungeonId: string;
  difficulty: DungeonDifficulty;
  currentFloor: number;
  currentStage?: 1 | 2 | 3; // 1 = Desafio Menor, 2 = Desafio Maior, 3 = Chefe do Andar
  totalFloors: number;
  clearedFloors: number;
  isDungeonActive: boolean;
  mode?: GameMode;
  tournamentDifficulty?: TournamentDifficulty;
  endlessOriginDungeonId?: string;
  customTitle?: string;
  customLocation?: string;
  customFloorName?: string;
  triggeredEventIds?: string[];
  activeRiskSeals?: Array<'less_discard' | 'tough_foes' | 'costly_bazaar' | 'blind_draw'>;
  dailyDateKey?: string;
  dailySeed?: number;
}
