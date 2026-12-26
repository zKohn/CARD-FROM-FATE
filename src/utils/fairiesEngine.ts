import {
  Card,
  CardSuit,
  DeckTheme,
  PokerHandCategory,
  FairyItem,
  FairyEvaluationContext,
  FairyEvaluationResult,
  FairyEvaluationStep
} from '../types';
import { isCardInPositionalSlot, isCardInPolarity, getDeckPositionalSuits } from './positionalSuits';
import { isCardSilencedByModifier } from './combatModifiers';

export type FairyBehaviorKey =
  | 'corredor'
  | 'cubo'
  | 'fortaleza'
  | 'pequenino'
  | 'andarilho'
  | 'duende_verde'
  | 'cartomante'
  | 'supernova'
  | 'holograma'
  | 'obelisco'
  | 'fogueira'
  | 'vampiro'
  | 'fidelidade'
  | 'estencil'
  | 'quadro_negro'
  | 'barao'
  | 'vaso_quatro'
  | 'visao_dupla'
  | 'acrobata'
  | 'trapaceiro'
  | 'atirar_lua'
  | 'abstrato'
  | 'pareidolia'
  | 'mimico'
  | 'fotografia'
  | 'pedra_sangue'
  | 'mochileiro'
  | 'cavendish'
  | 'cartao_credito'
  | 'planta_baixa'
  | 'tempestade_ideias'
  | 'caos_final'
  | 'alquimista_descarte'
  | 'ultimo_suspiro'
  | 'biblioteca_viva';

const FAIRY_MATCHERS: [FairyBehaviorKey, string[]][] = [
  ['corredor', ['fairy-31-corredor-maratona', 'corredor-maratona', 'corredor']],
  ['cubo', ['fairy-34-cubo-sagrado', 'cubo-sagrado', 'cubo rúnico']],
  ['fortaleza', ['fairy-11-fortaleza-castelo', 'fortaleza-castelo', 'fortaleza']],
  ['pequenino', ['fairy-39-pequenino-duas-estrelas', 'pequenino-duas-estrelas', 'pequenino']],
  ['andarilho', ['fairy-30-andarilho-disciplinado', 'andarilho']],
  ['duende_verde', ['fairy-33-duende-verde', 'duende-verde']],
  ['cartomante', ['fairy-37-cartomante-astral', 'cartomante']],
  ['supernova', ['fairy-29-supernova', 'fairy-supernova', 'supernova']],
  ['holograma', ['fairy-35-holograma-ancestral', 'holograma']],
  ['obelisco', ['fairy-36-obelisco-do-destino', 'obelisco']],
  ['fogueira', ['fairy-38-fogueira-do-acampamento', 'fogueira']],
  ['vampiro', ['fairy-40-vampiro-sedento', 'vampiro']],
  ['fidelidade', ['fairy-49-cartao-fidelidade', 'fidelidade']],
  ['estencil', ['fairy-51-estencil-do-vazio', 'fairy-estencil', 'estencil']],
  ['quadro_negro', ['fairy-09-quadro-negro-arcano', 'fairy-quadro-negro', 'quadro-negro']],
  ['barao', ['fairy-57-barao-nobre', 'fairy-barao', 'barao']],
  ['vaso_quatro', ['fairy-13-vaso-quatro-elementos', 'fairy-vaso-quatro-elementos', 'vaso-quatro']],
  ['visao_dupla', ['fairy-14-visao-dupla', 'visao-dupla']],
  ['acrobata', ['fairy-46-acrobata-audaz', 'fairy-acrobata', 'acrobata']],
  ['trapaceiro', ['fairy-47-trapaceiro-de-sorte', 'fairy-trapaceiro-cartas', 'trapaceiro']],
  ['atirar_lua', ['fairy-58-atirar-na-lua', 'fairy-atirar-lua', 'atirar-na-lua']],
  ['abstrato', ['fairy-abstrato', 'abstrato']],
  ['pareidolia', ['fairy-pareidolia', 'pareidolia']],
  ['mimico', ['fairy-53-mimico-das-sombras', 'mimico']],
  ['fotografia', ['fairy-fotografia', 'fotografia']],
  ['pedra_sangue', ['fairy-06-pedra-sangue-vital', 'pedra-sangue']],
  ['mochileiro', ['fairy-32-mochileiro-veterano', 'mochileiro']],
  ['cavendish', ['fairy-50-cavendish-abencoada', 'cavendish']],
  ['cartao_credito', ['fairy-54-cartao-de-credito', 'cartao-de-credito']],
  ['planta_baixa', ['fairy-59-planta-baixa', 'fairy-planta-baixa', 'planta-baixa']],
  ['tempestade_ideias', ['fairy-60-tempestade-de-ideias', 'fairy-tempestade-ideias', 'tempestade-de-ideias']],
  ['caos_final', ['fairy-70-caos-final', 'caos-final', 'caos final']],
  ['alquimista_descarte', ['fairy-95-alquimista-descarte', 'alquimista-descarte']],
  ['ultimo_suspiro', ['fairy-96-ultimo-suspiro', 'ultimo-suspiro']],
  ['biblioteca_viva', ['fairy-97-biblioteca-viva', 'biblioteca-viva']]
];

/**
 * Identifica o comportamento canônico de uma Fada de forma centralizada.
 */
export function getFairyBehaviorKey(fairy: FairyItem): FairyBehaviorKey | null {
  const idLower = fairy.id.toLowerCase();
  const nameLower = fairy.name.toLowerCase();
  for (const [key, patterns] of FAIRY_MATCHERS) {
    if (patterns.some((p) => idLower === p || idLower.includes(p) || nameLower.includes(p))) {
      return key;
    }
  }
  return null;
}

/**
 * Retorna o saldo mínimo permitido na Loja de Aventura (-$20 com Bolsa de Empréstimo).
 */
export function getMinAllowedCoins(fairies: FairyItem[] = []): number {
  const hasCredit = fairies.some(
    (f, idx) => getFairyBehaviorKey(resolveEffectiveFairy(f, idx, fairies)) === 'cartao_credito'
  );
  return hasCredit ? -20 : 0;
}

const CONTAINED_HANDS: Partial<Record<PokerHandCategory, PokerHandCategory[]>> = {
  Par: ['Par', 'Dois Pares', 'Trinca', 'Full House', 'Quadra'],
  'Dois Pares': ['Dois Pares', 'Full House', 'Quadra'],
  Trinca: ['Trinca', 'Full House', 'Quadra'],
  Sequência: ['Sequência', 'Straight Flush', 'Royal Flush'],
  Flush: ['Flush', 'Straight Flush', 'Royal Flush']
};

export function doesHandContainTarget(
  handCategory: PokerHandCategory | null | undefined,
  target: PokerHandCategory
): boolean {
  if (!handCategory) return false;
  if (handCategory === target) return true;
  return CONTAINED_HANDS[target]?.includes(handCategory) ?? false;
}

export function isFaceCard(card: Card, hasPareidolia: boolean = false): boolean {
  if (hasPareidolia) return true;
  if (card.isJokerCard || card.suit === 'JOKER') return true;
  return card.order >= 11 && card.order <= 13;
}

export function isFibonacciCard(card: Card): boolean {
  if (card.isJokerCard || card.suit === 'JOKER') return true;
  return card.order === 1 || card.order === 2 || card.order === 3 || card.order === 5 || card.order === 8 || card.order === 14;
}

export function hasAllFourPositionalSuitsScored(scoringCards: Card[], deckTheme: DeckTheme): boolean {
  const suits = getDeckPositionalSuits(deckTheme);
  const present = new Set<CardSuit>();
  let jokerCount = 0;

  for (const c of scoringCards) {
    if (c.isJokerCard || c.suit === 'JOKER') {
      jokerCount++;
    } else {
      present.add(c.suit);
    }
  }
  return present.size + jokerCount >= suits.length;
}

export function getPlayerMaxHandSize(fairies: FairyItem[] = []): number {
  const delta = fairies.reduce(
    (acc, f, idx) => acc + (resolveEffectiveFairy(f, idx, fairies).effect?.handSizeBonus || 0),
    0
  );
  return Math.max(1, 8 + delta);
}

/**
 * Sorteia uma fada aleatória elegível dentre as equipadas nos slots para ser copiada pelo Mímico das Sombras.
 * Exclui fadas copiadoras para evitar ciclos ou cópias vazias.
 */
export function rollMimicFairies(
  fairies: FairyItem[],
  _catalog: FairyItem[]
): { updatedFairies: FairyItem[]; logs: string[] } {
  const copyKeys = new Set<FairyBehaviorKey>(['mimico', 'planta_baixa', 'tempestade_ideias']);
  const eligible = fairies.filter((c) => {
    const k = getFairyBehaviorKey(c);
    return !k || !copyKeys.has(k);
  });

  if (eligible.length === 0) {
    return {
      updatedFairies: fairies.map((f) =>
        getFairyBehaviorKey(f) === 'mimico' ? { ...f, copiedFairy: undefined } : f
      ),
      logs: []
    };
  }

  const logs: string[] = [];
  const updatedFairies = fairies.map((fairy) => {
    if (getFairyBehaviorKey(fairy) !== 'mimico') return fairy;

    const prevId = fairy.copiedFairy?.id;
    const pool = eligible.length > 1 && prevId
      ? eligible.filter((c) => c.id !== prevId)
      : eligible;
    const chosen = pool[Math.floor(Math.random() * pool.length)];

    logs.push(`📦 MÍMICO DAS SOMBRAS COPIOU: [${chosen.name}]!`);
    return {
      ...fairy,
      copiedFairy: { ...chosen }
    };
  });

  return { updatedFairies, logs };
}

/**
 * Resolve a Fada efetiva para Fadas de cópia dinâmica (Mímico das Sombras)
 * e posicional (Planta Baixa Mágica / Tempestade de Ideias), com proteção contra ciclos.
 */
export function resolveEffectiveFairy(
  fairy: FairyItem,
  index: number,
  allFairies: FairyItem[],
  visited: Set<number> = new Set()
): FairyItem {
  if (visited.has(index)) return fairy;

  const key = getFairyBehaviorKey(fairy);

  if (key === 'mimico' && fairy.copiedFairy) {
    return {
      ...fairy.copiedFairy,
      id: `${fairy.id}_copy_${fairy.copiedFairy.id}`,
      name: `${fairy.name} (${fairy.copiedFairy.name})`
    };
  }

  let targetIdx = -1;

  if (key === 'planta_baixa' || fairy.effect?.copyFairyPosition === 'right_neighbor') {
    targetIdx = index + 1;
  } else if (key === 'tempestade_ideias' || fairy.effect?.copyFairyPosition === 'leftmost') {
    targetIdx = 0;
  }

  if (targetIdx >= 0 && targetIdx < allFairies.length && targetIdx !== index && !visited.has(targetIdx)) {
    const nextVisited = new Set(visited);
    nextVisited.add(index);
    const resolvedTarget = resolveEffectiveFairy(allFairies[targetIdx], targetIdx, allFairies, nextVisited);
    const isUnresolvedCopy =
      !resolvedTarget.id.includes('_copy_') &&
      (['planta_baixa', 'tempestade_ideias', 'mimico'] as Array<FairyBehaviorKey | null>).includes(
        getFairyBehaviorKey(resolvedTarget)
      );
    if (resolvedTarget && !isUnresolvedCopy) {
      return {
        ...resolvedTarget,
        id: `${fairy.id}_copy_${resolvedTarget.id}`,
        name: `${fairy.name} (Copiando ${resolvedTarget.name})`
      };
    }
  }

  return fairy;
}

export interface FairyCounterBadgeInfo {
  text: string;
  shortText: string;
  color: string;
  stripClasses: string;
  label: string;
  isCumulative: boolean;
}

export interface FairyBadgeContext {
  fairies?: FairyItem[];
  maxFairies?: number;
  deckCount?: number;
  discardsLeft?: number;
  coins?: number;
}

/**
 * Retorna badge visual de contador acumulado para qualquer Fada escalável ou cópia ativa.
 */
export function getFairyCounterBadge(fairy: FairyItem, ctx?: FairyBadgeContext): FairyCounterBadgeInfo | null {
  const key = getFairyBehaviorKey(fairy);

  if (key === 'mimico') {
    if (fairy.copiedFairy) {
      const copiedBadge = getFairyCounterBadge(fairy.copiedFairy, ctx);
      if (copiedBadge) {
        return {
          ...copiedBadge,
          label: `${fairy.copiedFairy.name}: ${copiedBadge.label}`
        };
      }
      return {
        text: fairy.copiedFairy.name,
        shortText: '',
        color: 'bg-purple-950/90 text-purple-200 border-purple-400/80 shadow-[0_0_8px_rgba(168,85,247,0.4)]',
        stripClasses: 'bg-purple-700 border-purple-300 text-white',
        label: `Copiando nesta rodada: ${fairy.copiedFairy.name}`,
        isCumulative: false
      };
    }
    return {
      text: 'POR RODADA',
      shortText: '',
      color: 'bg-slate-950/90 text-purple-300 border-purple-500/60',
      stripClasses: 'bg-purple-900 border-purple-400 text-purple-100',
      label: 'Copia uma fada aleatória ao iniciar a rodada',
      isCumulative: false
    };
  }

  const damage = fairy.accumulatedDamage || 0;
  const burst = fairy.accumulatedBurst || 0;
  const xBurst = fairy.accumulatedXBurst || 1;

  const damageStyle = 'bg-blue-950/90 text-cyan-300 border-cyan-500/80 shadow-[0_0_8px_rgba(6,182,212,0.5)]';
  const damageStrip = 'bg-sky-600 border-cyan-300 text-white';
  const burstStyle = 'bg-rose-950/90 text-rose-300 border-rose-500/80 shadow-[0_0_8px_rgba(244,63,94,0.5)]';
  const burstStrip = 'bg-rose-600 border-rose-300 text-white';
  const xBurstStyle = 'bg-amber-950/90 text-amber-300 border-amber-500/80 shadow-[0_0_8px_rgba(251,191,36,0.5)]';
  const xBurstStrip = 'bg-amber-500 border-amber-200 text-slate-950';

  switch (key) {
    case 'corredor':
      return { text: `+${damage} DANO`, shortText: `+${damage}`, color: damageStyle, stripClasses: damageStrip, label: `+${damage} Dano Permanente (Sequências)`, isCumulative: true };
    case 'cubo':
      return { text: `+${damage} DANO`, shortText: `+${damage}`, color: damageStyle, stripClasses: damageStrip, label: `+${damage} Dano Permanente (4 cartas pontuadas)`, isCumulative: true };
    case 'pequenino':
      return { text: `+${damage} DANO`, shortText: `+${damage}`, color: damageStyle, stripClasses: damageStrip, label: `+${damage} Dano Permanente (Cartas 2)`, isCumulative: true };
    case 'fortaleza':
    case 'alquimista_descarte':
      return { text: `+${damage} DANO`, shortText: `+${damage}`, color: damageStyle, stripClasses: damageStrip, label: `+${damage} Dano Permanente (Descarte)`, isCumulative: true };
    case 'andarilho':
      return { text: `+${burst} BURST`, shortText: `+${burst}`, color: burstStyle, stripClasses: burstStrip, label: `+${burst} Burst Acumulado (Sem Figuras)`, isCumulative: true };
    case 'duende_verde':
      return { text: `+${burst} BURST`, shortText: `+${burst}`, color: burstStyle, stripClasses: burstStrip, label: `+${burst} Burst Acumulado (Mãos/Descartes)`, isCumulative: true };
    case 'cartomante':
      return { text: `+${burst} BURST`, shortText: `+${burst}`, color: burstStyle, stripClasses: burstStrip, label: `+${burst} Burst Permanente (Pergaminhos)`, isCumulative: true };
    case 'holograma':
      return { text: `X${xBurst.toFixed(2)}`, shortText: `x${xBurst.toFixed(2)}`, color: xBurstStyle, stripClasses: xBurstStrip, label: `X${xBurst.toFixed(2)} Burst (Novas Cartas)`, isCumulative: true };
    case 'obelisco':
      return { text: `X${xBurst.toFixed(2)}`, shortText: `x${xBurst.toFixed(2)}`, color: xBurstStyle, stripClasses: xBurstStrip, label: `X${xBurst.toFixed(2)} Burst Consecutivo`, isCumulative: true };
    case 'fogueira':
      return { text: `X${xBurst.toFixed(2)}`, shortText: `x${xBurst.toFixed(2)}`, color: xBurstStyle, stripClasses: xBurstStrip, label: `X${xBurst.toFixed(2)} Burst (Vendas)`, isCumulative: true };
    case 'vampiro':
      return { text: `X${xBurst.toFixed(2)}`, shortText: `x${xBurst.toFixed(2)}`, color: xBurstStyle, stripClasses: xBurstStrip, label: `X${xBurst.toFixed(2)} Burst (Drenagens)`, isCumulative: true };
    case 'fidelidade': {
      const count = (fairy.triggerCount || 0) % 6;
      return {
        text: `${count}/6 MÃOS`,
        shortText: `${count}/6`,
        color: 'bg-indigo-950/90 text-indigo-300 border-indigo-500/80',
        stripClasses: 'bg-indigo-600 border-indigo-300 text-white',
        label: `Progresso: ${count}/6 Mãos (Ativa X4 na 6ª)`,
        isCumulative: true
      };
    }
    case 'estencil': {
      const fList = ctx?.fairies || [fairy];
      const maxF = ctx?.maxFairies ?? 5;
      const stencilCount = Math.max(
        1,
        fList.filter((item, idx) => getFairyBehaviorKey(resolveEffectiveFairy(item, idx, fList)) === 'estencil').length
      );
      const mult = Math.max(1, Math.min(5, maxF - fList.length + stencilCount));
      return {
        text: `X${mult}`,
        shortText: `x${mult}`,
        color: xBurstStyle,
        stripClasses: xBurstStrip,
        label: `X${mult} Burst (até 5 slots vazios/Stencil)`,
        isCumulative: true
      };
    }
    case 'biblioteca_viva': {
      const deckLen = Math.max(0, ctx?.deckCount ?? 0);
      const dmgVal = deckLen * 3;
      return {
        text: `+${dmgVal} DANO`,
        shortText: `+${dmgVal}`,
        color: damageStyle,
        stripClasses: damageStrip,
        label: `+${dmgVal} Dano (${deckLen} cartas no monte)`,
        isCumulative: true
      };
    }
    case 'abstrato': {
      const count = ctx?.fairies?.length ?? 1;
      const burstVal = 3 * count;
      return {
        text: `+${burstVal} BURST`,
        shortText: `+${burstVal}`,
        color: burstStyle,
        stripClasses: burstStrip,
        label: `+${burstVal} Burst (${count} fadas na equipe)`,
        isCumulative: true
      };
    }
    default:
      if (fairy.triggerCondition?.type === 'discards_scaling') {
        const discards = Math.max(0, ctx?.discardsLeft ?? 0);
        const dmgVal = (fairy.effect?.damageBonus || 30) * discards;
        return {
          text: `+${dmgVal} DANO`,
          shortText: `+${dmgVal}`,
          color: damageStyle,
          stripClasses: damageStrip,
          label: `+${dmgVal} Dano (${discards} descartes restantes)`,
          isCumulative: true
        };
      }
      if (fairy.triggerCondition?.type === 'coins_scaling') {
        const coins = Math.max(0, ctx?.coins ?? 0);
        if (fairy.effect?.damageBonus) {
          const dmgVal = fairy.effect.damageBonus * coins;
          return {
            text: `+${dmgVal} DANO`,
            shortText: `+${dmgVal}`,
            color: damageStyle,
            stripClasses: damageStrip,
            label: `+${dmgVal} Dano ($${coins} moedas)`,
            isCumulative: true
          };
        }
        if (fairy.effect?.burstBonus) {
          const burstVal = fairy.effect.burstBonus * Math.floor(coins / 5);
          return {
            text: `+${burstVal} BURST`,
            shortText: `+${burstVal}`,
            color: burstStyle,
            stripClasses: burstStrip,
            label: `+${burstVal} Burst ($${coins} moedas)`,
            isCumulative: true
          };
        }
      }
      if (damage > 0) return { text: `+${damage} DANO`, shortText: `+${damage}`, color: damageStyle, stripClasses: damageStrip, label: `+${damage} Dano Acumulado`, isCumulative: true };
      if (burst > 0) return { text: `+${burst} BURST`, shortText: `+${burst}`, color: burstStyle, stripClasses: burstStrip, label: `+${burst} Burst Acumulado`, isCumulative: true };
      if (xBurst > 1) return { text: `X${xBurst.toFixed(2)}`, shortText: `x${xBurst.toFixed(2)}`, color: xBurstStyle, stripClasses: xBurstStrip, label: `X${xBurst.toFixed(2)} Burst Acumulado`, isCumulative: true };
      return null;
  }
}

/**
 * PIPELINE DETERMINÍSTICO DE AVALIAÇÃO DE FADAS
 * 1. Cartas individuais (+Damage, Edições e on_scored_card)
 * 2. Avaliação da mão completa (+Damage e +Burst aditivo)
 * 3. Multiplicadores de Burst (xBurst) da esquerda para a direita
 * 4. Gatilhos reativos globais (ex: Ressonância Curativa)
 */
export function evaluateFairyPipeline(context: FairyEvaluationContext): FairyEvaluationResult {
  const {
    cards,
    scoringCards,
    handCategory,
    deckTheme,
    playerFairies,
    maxFairies = 5,
    discardsLeft,
    handsLeft,
    playerCoins,
    deckCards = [],
    heldCards = [],
    handsPlayedInCurrentCombat = [],
    handsPlayedByCategory = {},
    isLastHand = handsLeft <= 1,
    previewOnHand = false,
    silencedSuit,
    bossModifier,
    disabledFairySlot = null
  } = context;

  const steps: FairyEvaluationStep[] = [];
  const triggeredFairyIds: string[] = [];
  const triggeredSlots = new Set<number>();

  let currentDamage = 0;
  let currentBurst = 0;
  let finalBurstMultiplier = 1;
  let shieldBonus = 0;
  let healBonus = 0;
  let coinsBonus = 0;

  const resolvedFairies = playerFairies
    .map((raw, idx) => ({
      raw,
      eff: resolveEffectiveFairy(raw, idx, playerFairies),
      slotIdx: idx,
      key: getFairyBehaviorKey(resolveEffectiveFairy(raw, idx, playerFairies))
    }))
    .filter((rf) => disabledFairySlot === null || rf.slotIdx !== disabledFairySlot);

  const hasPareidolia = resolvedFairies.some((rf) => rf.key === 'pareidolia');

  const markTriggered = (slotIdx: number, rawFairyId: string) => {
    triggeredSlots.add(slotIdx);
    if (!triggeredFairyIds.includes(rawFairyId)) triggeredFairyIds.push(rawFairyId);
  };

  const pushStep = (step: Omit<FairyEvaluationStep, 'stepIndex' | 'currentTotalDamage' | 'currentTotalBurst'>) => {
    steps.push({
      ...step,
      stepIndex: steps.length + 1,
      currentTotalDamage: currentDamage,
      currentTotalBurst: currentBurst
    });
  };

  // =========================================================================
  // ETAPA 1: PONTUAÇÃO DAS CARTAS INDIVIDUAIS
  // =========================================================================
  const activeScoringCards = scoringCards.length > 0 ? scoringCards : cards;
  const isSilenced = (c: Card) =>
    isCardSilencedByModifier(c, bossModifier) ||
    Boolean(silencedSuit && !c.isJokerCard && c.suit === silencedSuit);

  let cardNominalDamage = 0;
  for (const c of activeScoringCards) {
    if (!isSilenced(c)) {
      cardNominalDamage += c.value + (c.bonusDamage || 0);
    }
  }
  currentDamage += cardNominalDamage;
  pushStep({
    action: 'damage',
    description: `Dano base das cartas pontuadoras (${activeScoringCards.length} cartas)`,
    addedDamage: cardNominalDamage
  });

  // Edições das cartas: Damage (+50 Dano) e Burst (+10 Burst)
  for (const c of activeScoringCards) {
    if (isSilenced(c)) continue;
    if (c.edition === 'foil') {
      currentDamage += 50;
      pushStep({
        cardId: c.id,
        action: 'damage',
        description: `Edição Damage na carta ${c.rank}${c.suit}: +50 Dano`,
        addedDamage: 50
      });
    }
    if (c.edition === 'holo') {
      currentBurst += 10;
      pushStep({
        cardId: c.id,
        action: 'burst',
        description: `Edição Burst na carta ${c.rank}${c.suit}: +10 Burst`,
        addedBurst: 10
      });
    }
  }

  // Fadas on_scored_card (por carta pontuada)
  activeScoringCards.forEach((c, cardIdx) => {
    if (isSilenced(c)) return;
    resolvedFairies.forEach(({ raw, eff: f, slotIdx, key }) => {
      let didTrigger = false;
      let fairyDamage = 0;
      let fairyCardBurst = 0;
      let fairyCardXBurst = 1;

      if (f.trigger !== 'on_hand_evaluated' && f.positionalSlot && isCardInPositionalSlot(c, f.positionalSlot, deckTheme)) {
        const bloodstonePass = key !== 'pedra_sangue' || (!previewOnHand && Math.random() < 0.5);
        if (bloodstonePass) {
          didTrigger = true;
          if (f.effect?.burstBonus) fairyCardBurst += f.effect.burstBonus;
          if (f.effect?.damageBonus) fairyDamage += f.effect.damageBonus;
          if (f.effect?.xBurstMultiplier) fairyCardXBurst *= f.effect.xBurstMultiplier;
          if (f.effect?.coinsBonus) {
            coinsBonus += f.effect.coinsBonus;
            pushStep({
              fairySlotIndex: slotIdx,
              fairyId: f.id,
              fairyName: f.name,
              cardId: c.id,
              action: 'utility',
              addedCoins: f.effect.coinsBonus,
              description: `${f.name} ativada na carta ${c.rank}${c.suit}: +$${f.effect.coinsBonus} Moeda`
            });
          }
          if (f.effect?.shieldBonus) {
            shieldBonus += f.effect.shieldBonus;
            pushStep({
              fairySlotIndex: slotIdx,
              fairyId: f.id,
              fairyName: f.name,
              cardId: c.id,
              action: 'utility',
              addedShield: f.effect.shieldBonus,
              description: `${f.name} ativada na carta ${c.rank}${c.suit}: +${f.effect.shieldBonus} Escudo`
            });
          }
          if (f.effect?.healBonus) {
            healBonus += f.effect.healBonus;
            pushStep({
              fairySlotIndex: slotIdx,
              fairyId: f.id,
              fairyName: f.name,
              cardId: c.id,
              action: 'utility',
              addedHeal: f.effect.healBonus,
              description: `${f.name} ativada na carta ${c.rank}${c.suit}: +${f.effect.healBonus} Vida`
            });
          }
        }
      }

      if (f.triggerCondition.type === 'face_card' && isFaceCard(c, hasPareidolia)) {
        didTrigger = true;
        if (f.effect?.damageBonus) fairyDamage += f.effect.damageBonus;
        if (f.effect?.burstBonus) fairyCardBurst += f.effect.burstBonus;
        if (f.effect?.xBurstMultiplier) {
          if (key === 'fotografia') {
            const firstFaceIdx = activeScoringCards.findIndex((card) => isFaceCard(card, hasPareidolia));
            if (cardIdx === firstFaceIdx) fairyCardXBurst *= f.effect.xBurstMultiplier;
          } else {
            fairyCardXBurst *= f.effect.xBurstMultiplier;
          }
        }
      }

      if (f.triggerCondition.type === 'fibonacci' && isFibonacciCard(c)) {
        didTrigger = true;
        if (f.effect?.burstBonus) fairyCardBurst += f.effect.burstBonus;
        if (f.effect?.damageBonus) fairyDamage += f.effect.damageBonus;
      }

      if (
        f.triggerCondition.type === 'even_ranks' &&
        (c.isJokerCard || c.suit === 'JOKER' || (c.order >= 2 && c.order <= 10 && c.order % 2 === 0))
      ) {
        didTrigger = true;
        if (f.effect?.burstBonus) fairyCardBurst += f.effect.burstBonus;
      }

      if (
        f.triggerCondition.type === 'odd_ranks' &&
        (c.isJokerCard ||
          c.suit === 'JOKER' ||
          c.order === 14 ||
          (c.order >= 3 && c.order <= 9 && c.order % 2 !== 0))
      ) {
        didTrigger = true;
        if (f.effect?.damageBonus) fairyDamage += f.effect.damageBonus;
      }

      if (
        f.triggerCondition.type === 'card_rank' &&
        (c.isJokerCard || c.suit === 'JOKER' || f.triggerCondition.targetRanks?.includes(c.order))
      ) {
        didTrigger = true;
        if (f.effect?.damageBonus) fairyDamage += f.effect.damageBonus;
        if (f.effect?.burstBonus) fairyCardBurst += f.effect.burstBonus;
      }

      // Mochileiro Veterano grava +5 de Dano permanente diretamente na carta (preview mostra +5 antes de gravar)
      if (key === 'mochileiro' && previewOnHand) {
        didTrigger = true;
        fairyDamage += 5;
      }

      if (key === 'caos_final' && !previewOnHand) {
        let retriggers = 0;
        while (retriggers < 10 && Math.random() < 1 / 3) {
          retriggers += 1;
          fairyDamage += c.value;
          didTrigger = true;
        }
      }

      if (didTrigger) {
        markTriggered(slotIdx, raw.id);
        if (fairyDamage > 0) {
          currentDamage += fairyDamage;
          pushStep({
            fairySlotIndex: slotIdx,
            fairyId: f.id,
            fairyName: f.name,
            cardId: c.id,
            action: 'damage',
            description: `${f.name} ativada na carta ${c.rank}${c.suit}: +${fairyDamage} Dano`,
            addedDamage: fairyDamage
          });
        }
        if (fairyCardBurst > 0) {
          currentBurst += fairyCardBurst;
          pushStep({
            fairySlotIndex: slotIdx,
            fairyId: f.id,
            fairyName: f.name,
            cardId: c.id,
            action: 'burst',
            description: `${f.name} ativada na carta ${c.rank}${c.suit}: +${fairyCardBurst} Burst`,
            addedBurst: fairyCardBurst
          });
        }
        if (fairyCardXBurst > 1) {
          finalBurstMultiplier *= fairyCardXBurst;
          pushStep({
            fairySlotIndex: slotIdx,
            fairyId: f.id,
            fairyName: f.name,
            cardId: c.id,
            action: 'xburst',
            description: `${f.name} ativada na carta ${c.rank}${c.suit}: X${fairyCardXBurst} Burst`,
            multipliedBy: fairyCardXBurst
          });
        }
      }
    });
  });

  // =========================================================================
  // ETAPA 2: AVALIAÇÃO DA MÃO COMPLETA (+Damage e +Burst Aditivo)
  // =========================================================================
  resolvedFairies.forEach(({ raw, eff: f, slotIdx, key }) => {
    const cond = f.triggerCondition;
    let didTrigger = false;
    let addedDamage = 0;
    let addedBurst = 0;

    if (key === 'corredor') {
      const isSequence = handCategory ? doesHandContainTarget(handCategory, 'Sequência') : false;
      const dmgVal = (f.accumulatedDamage || 0) + (previewOnHand && isSequence ? 15 : 0);
      if (dmgVal > 0) {
        didTrigger = true;
        addedDamage += dmgVal;
      }
    } else if (key === 'cubo') {
      const dmgVal = (f.accumulatedDamage || 0) + (previewOnHand && activeScoringCards.length === 4 ? 12 : 0);
      if (dmgVal > 0) {
        didTrigger = true;
        addedDamage += dmgVal;
      }
    } else if (key === 'fortaleza') {
      if ((f.accumulatedDamage || 0) > 0) {
        didTrigger = true;
        addedDamage += f.accumulatedDamage || 0;
      }
    } else if (key === 'pequenino') {
      const twosCount = activeScoringCards.filter((c) => c.order === 2 || c.isJokerCard || c.suit === 'JOKER').length;
      const dmgVal = (f.accumulatedDamage || 0) + (previewOnHand ? twosCount * 8 : 0);
      if (dmgVal > 0) {
        didTrigger = true;
        addedDamage += dmgVal;
      }
    } else if (key === 'andarilho') {
      const hasFace = activeScoringCards.some(
        (card) => !card.isJokerCard && card.suit !== 'JOKER' && isFaceCard(card, hasPareidolia)
      );
      const burstVal = hasFace ? 0 : (f.accumulatedBurst || 0) + (previewOnHand ? 1 : 0);
      if (burstVal > 0) {
        didTrigger = true;
        addedBurst += burstVal;
      }
    } else if (key === 'alquimista_descarte') {
      if ((f.accumulatedDamage || 0) > 0) {
        didTrigger = true;
        addedDamage += f.accumulatedDamage || 0;
      }
    } else if (key === 'duende_verde') {
      const burstVal = (f.accumulatedBurst || 0) + (previewOnHand ? 1 : 0);
      if (burstVal > 0) {
        didTrigger = true;
        addedBurst += burstVal;
      }
    } else if (key === 'cartomante') {
      if ((f.accumulatedBurst || 0) > 0) {
        didTrigger = true;
        addedBurst += f.accumulatedBurst || 0;
      }
    } else if (key === 'supernova' && handCategory) {
      didTrigger = true;
      const count = (handsPlayedByCategory[handCategory] || 0) + (previewOnHand ? 1 : 0);
      addedBurst += Math.max(1, count);
    } else {
      if (cond.type === 'any') {
        if (f.effect?.damageBonus) {
          didTrigger = true;
          addedDamage += f.effect.damageBonus;
        }
        if (f.effect?.burstBonus) {
          didTrigger = true;
          addedBurst += f.effect.burstBonus;
        }
      }
      if (cond.type === 'hand_type' && cond.targetHand && handCategory && doesHandContainTarget(handCategory, cond.targetHand)) {
        if (f.effect?.damageBonus) {
          didTrigger = true;
          addedDamage += f.effect.damageBonus;
        }
        if (f.effect?.burstBonus) {
          didTrigger = true;
          addedBurst += f.effect.burstBonus;
        }
      }
      if (cond.type === 'low_card_count' && activeScoringCards.length <= 3 && f.effect?.burstBonus) {
        didTrigger = true;
        addedBurst += f.effect.burstBonus;
      }
      if (cond.type === 'card_count_exact' && activeScoringCards.length === 4 && f.effect?.damageBonus) {
        didTrigger = true;
        addedDamage += f.effect.damageBonus;
      }
      if (cond.type === 'discards_scaling' && discardsLeft > 0) {
        didTrigger = true;
        addedDamage += (f.effect?.damageBonus || 30) * discardsLeft;
      }
      if (cond.type === 'no_discards' && discardsLeft === 0 && f.effect?.burstBonus) {
        didTrigger = true;
        addedBurst += f.effect.burstBonus;
      }
      if (cond.type === 'coins_scaling') {
        const effectiveCoins = Math.max(0, playerCoins);
        if (f.effect?.damageBonus && effectiveCoins > 0) {
          didTrigger = true;
          addedDamage += f.effect.damageBonus * effectiveCoins;
        }
        if (f.effect?.burstBonus && Math.floor(effectiveCoins / 5) > 0) {
          didTrigger = true;
          addedBurst += f.effect.burstBonus * Math.floor(effectiveCoins / 5);
        }
      }
      if (key === 'abstrato') {
        didTrigger = true;
        addedBurst += 3 * playerFairies.length;
      }
      if (key === 'atirar_lua') {
        const queensInHand = heldCards.filter((card) => card.order === 12).length;
        if (queensInHand > 0) {
          didTrigger = true;
          addedBurst += 13 * queensInHand;
        }
      }
      if (f.effect?.healPerPositionalSlotPlayed) {
        const { slot: targetSlot, amount: perCardAmt } = f.effect.healPerPositionalSlotPlayed;
        const count = cards.filter((card) => isCardInPositionalSlot(card, targetSlot, deckTheme)).length;
        if (count > 0) {
          didTrigger = true;
          const totalSlotHeal = count * perCardAmt;
          healBonus += totalSlotHeal;
          pushStep({
            fairySlotIndex: slotIdx,
            fairyId: f.id,
            fairyName: f.name,
            action: 'utility',
            addedHeal: totalSlotHeal,
            description: `${f.name}: +${totalSlotHeal} Vida (${count} carta(s) do Naipe ${targetSlot})`
          });
        }
      }
      if (key === 'ultimo_suspiro' && isLastHand) {
        didTrigger = true;
        addedDamage += 120;
        addedBurst += 25;
      }
      if (key === 'biblioteca_viva' && deckCards.length > 0) {
        didTrigger = true;
        addedDamage += deckCards.length * 3;
      }
      if (f.accumulatedDamage && f.accumulatedDamage > 0) {
        didTrigger = true;
        addedDamage += f.accumulatedDamage;
      }
      if (f.accumulatedBurst && f.accumulatedBurst > 0) {
        didTrigger = true;
        addedBurst += f.accumulatedBurst;
      }
    }

    if (didTrigger) {
      markTriggered(slotIdx, raw.id);
      if (addedDamage > 0) {
        currentDamage += addedDamage;
        pushStep({
          fairySlotIndex: slotIdx,
          fairyId: f.id,
          fairyName: f.name,
          action: 'damage',
          description: `${f.name}: +${addedDamage} Dano`,
          addedDamage
        });
      }
      if (addedBurst > 0) {
        currentBurst += addedBurst;
        pushStep({
          fairySlotIndex: slotIdx,
          fairyId: f.id,
          fairyName: f.name,
          action: 'burst',
          description: `${f.name}: +${addedBurst} Burst`,
          addedBurst
        });
      }
      if (f.bonusShield) shieldBonus += f.bonusShield;
      if (f.bonusGold) coinsBonus += f.bonusGold;
    }
  });

  // =========================================================================
  // ETAPA 3: MULTIPLICADORES DE BURST (xBurst) DA ESQUERDA PARA A DIREITA
  // =========================================================================
  activeScoringCards.forEach((c) => {
    if (isSilenced(c)) return;
    if (c.edition === 'poly') {
      finalBurstMultiplier *= 1.5;
      pushStep({
        cardId: c.id,
        action: 'xburst',
        description: `Edição Polychrome na carta ${c.rank}${c.suit}: X1.5 Burst`,
        multipliedBy: 1.5
      });
    }
  });

  const stencilCount = resolvedFairies.filter((rf) => rf.key === 'estencil').length;

  resolvedFairies.forEach(({ raw, eff: f, slotIdx, key }) => {
    let xBurst = 1;

    if (key === 'estencil') {
      xBurst *= Math.max(1, Math.min(5, maxFairies - playerFairies.length + stencilCount));
    } else if (key === 'quadro_negro') {
      if (heldCards.length > 0 && heldCards.every((card) => isCardInPolarity(card, 'B', deckTheme))) {
        xBurst *= 3;
      }
    } else if (key === 'barao') {
      const kingsCount = heldCards.filter((card) => card.order === 13 || card.isJokerCard || card.suit === 'JOKER').length;
      if (kingsCount > 0) {
        xBurst *= Math.pow(1.5, kingsCount);
      }
    } else if (key === 'vaso_quatro') {
      if (hasAllFourPositionalSuitsScored(activeScoringCards, deckTheme)) {
        xBurst *= 3;
      }
    } else if (key === 'visao_dupla') {
      const targetSlot = f.positionalSlot || 4;
      const hasTargetSlot = activeScoringCards.some((c) => isCardInPositionalSlot(c, targetSlot, deckTheme));
      const hasOther = activeScoringCards.some((c) => !isCardInPositionalSlot(c, targetSlot, deckTheme));
      if (hasTargetSlot && hasOther) xBurst *= 2;
    } else if (key === 'acrobata') {
      if (isLastHand) xBurst *= 3;
    } else if (key === 'trapaceiro') {
      if (handCategory && handsPlayedInCurrentCombat.includes(handCategory)) {
        xBurst *= 3;
      }
    } else if (key === 'fidelidade') {
      const handIndex = (f.triggerCount || 0) + (previewOnHand ? 1 : 0);
      if (handIndex > 0 && handIndex % 6 === 0) {
        xBurst *= 4;
      }
    } else if (key === 'holograma' || key === 'obelisco' || key === 'fogueira' || key === 'vampiro') {
      if ((f.accumulatedXBurst || 1) > 1) {
        xBurst *= f.accumulatedXBurst || 1;
      }
    } else {
      if (f.triggerCondition.type === 'hand_type' && f.triggerCondition.targetHand && handCategory) {
        if (doesHandContainTarget(handCategory, f.triggerCondition.targetHand) && f.effect?.xBurstMultiplier) {
          xBurst *= f.effect.xBurstMultiplier;
        }
      }
      if (f.triggerCondition.type === 'any' && f.effect?.xBurstMultiplier && f.effect.xBurstMultiplier > 1) {
        xBurst *= f.effect.xBurstMultiplier;
      }
      if (f.effect?.multiplyBurstByFourMinusCards) {
        const factor = Math.max(1, 4 - activeScoringCards.length);
        if (factor > 1) xBurst *= factor;
      }
      if (f.accumulatedXBurst && f.accumulatedXBurst > 1) {
        xBurst *= f.accumulatedXBurst;
      }
    }

    if (xBurst > 1) {
      finalBurstMultiplier *= xBurst;
      markTriggered(slotIdx, raw.id);
      pushStep({
        fairySlotIndex: slotIdx,
        fairyId: f.id,
        fairyName: f.name,
        action: 'xburst',
        description: `${f.name}: X${Number(xBurst.toFixed(2))} Burst Final`,
        multipliedBy: Number(xBurst.toFixed(2))
      });
    }
  });

  // =========================================================================
  // ETAPA 4: GATILHOS REATIVOS GLOBAIS (ex: Ressonância Curativa)
  // =========================================================================
  resolvedFairies.forEach(({ raw, eff: f, slotIdx }) => {
    if (f.effect?.healOnAnyFairyTrigger) {
      let otherTriggersCount = 0;
      triggeredSlots.forEach((triggeredIdx) => {
        if (triggeredIdx !== slotIdx) otherTriggersCount++;
      });
      if (otherTriggersCount > 0) {
        const healGained = otherTriggersCount * f.effect.healOnAnyFairyTrigger;
        healBonus += healGained;
        markTriggered(slotIdx, raw.id);
        pushStep({
          fairySlotIndex: slotIdx,
          fairyId: f.id,
          fairyName: f.name,
          action: 'utility',
          addedHeal: healGained,
          description: `${f.name}: +${healGained} Vida (${otherTriggersCount} fadas ativadas)`
        });
      }
    }
  });

  const totalDamage = Math.max(0, currentDamage);
  const totalAddBurst = Math.max(1, currentBurst);
  const totalFinalBurst = Math.max(1, Number((totalAddBurst * finalBurstMultiplier).toFixed(2)));
  const totalScore = Math.max(1, Math.round(totalDamage * totalFinalBurst));

  return {
    baseDamage: cardNominalDamage,
    cardDamage: totalDamage - cardNominalDamage,
    fairyDamage: totalDamage - cardNominalDamage,
    totalDamage,
    baseBurst: 0,
    cardBurst: 0,
    fairyBurst: currentBurst,
    totalAddBurst,
    cardXBurst: 1,
    fairyXBurst: finalBurstMultiplier,
    totalFinalBurst,
    totalScore,
    shieldBonus,
    healBonus,
    coinsBonus,
    triggeredFairyIds,
    steps
  };
}

/**
 * Aplica os ganhos, drenos e acúmulos permanentes de Fadas Escaláveis ao jogar uma mão.
 */
export function applyScalingFairiesOnHandPlayed(
  fairies: FairyItem[],
  handCategory: PokerHandCategory | null,
  cardsPlayed: Card[],
  scoringCards: Card[],
  hasPareidolia: boolean = false,
  previousHandsByCategory: Record<string, number> = {}
): {
  updatedFairies: FairyItem[];
  logs: string[];
  drainedCardIds: string[];
  etchedCardIds: string[];
} {
  const logs: string[] = [];
  const drainedCardIds: string[] = [];
  const etchedCardIds: string[] = [];

  const effectiveFairies = fairies.map((f, idx) => resolveEffectiveFairy(f, idx, fairies));
  const hasMochileiro = effectiveFairies.some((f) => getFairyBehaviorKey(f) === 'mochileiro');

  if (hasMochileiro) {
    for (const c of scoringCards) {
      etchedCardIds.push(c.id);
    }
  }

  const maxCategoryCount = Object.values(previousHandsByCategory).reduce((m, v) => Math.max(m, v), 0);
  const isMostPlayed =
    Boolean(handCategory) &&
    maxCategoryCount > 0 &&
    (previousHandsByCategory[handCategory!] || 0) === maxCategoryCount;

  const scaleFairyHandPlayed = (target: FairyItem): FairyItem => {
    const f = { ...target };
    const key = getFairyBehaviorKey(f);

    if (key === 'corredor' && handCategory && doesHandContainTarget(handCategory, 'Sequência')) {
      const nextDmg = (f.accumulatedDamage || 0) + 15;
      f.accumulatedDamage = nextDmg;
      logs.push(`🏃 CORREDOR INCANSÁVEL: +15 DANO PERMANENTE! (Total: +${nextDmg})`);
    } else if (key === 'cubo' && scoringCards.length === 4) {
      const nextDmg = (f.accumulatedDamage || 0) + 12;
      f.accumulatedDamage = nextDmg;
      logs.push(`🧊 CUBO RÚNICO: +12 DANO PERMANENTE! (Total: +${nextDmg})`);
    } else if (key === 'pequenino') {
      const twosCount = scoringCards.filter((c) => c.order === 2 || c.isJokerCard || c.suit === 'JOKER').length;
      if (twosCount > 0) {
        const gain = twosCount * 8;
        const nextDmg = (f.accumulatedDamage || 0) + gain;
        f.accumulatedDamage = nextDmg;
        logs.push(`⭐ PEQUENINO DUAS ESTRELAS: +${gain} DANO PERMANENTE! (Total: +${nextDmg})`);
      }
    } else if (key === 'andarilho') {
      const hasFace = scoringCards.some(
        (c) => !c.isJokerCard && c.suit !== 'JOKER' && isFaceCard(c, hasPareidolia)
      );
      if (hasFace) {
        if ((f.accumulatedBurst || 0) > 0) {
          f.accumulatedBurst = 0;
          logs.push(`🥾 ANDARILHO DISCIPLINADO: Pontuou Figura! Resetou Burst para +0`);
        }
      } else {
        const nextBurst = (f.accumulatedBurst || 0) + 1;
        f.accumulatedBurst = nextBurst;
        logs.push(`🥾 ANDARILHO DISCIPLINADO: +1 BURST! (Total: +${nextBurst})`);
      }
    } else if (key === 'duende_verde') {
      const nextBurst = (f.accumulatedBurst || 0) + 1;
      f.accumulatedBurst = nextBurst;
      logs.push(`🍏 DUENDE VERDE: +1 BURST! (Total: +${nextBurst})`);
    } else if (key === 'fidelidade') {
      f.triggerCount = (f.triggerCount || 0) + 1;
      if (f.triggerCount % 6 === 0) {
        logs.push(`🎟️ FIDELIDADE DO DESTINO: 6/6 MÃOS! X4 BURST ATIVADO!`);
      }
    } else if (key === 'obelisco' && handCategory) {
      if (isMostPlayed) {
        if ((f.accumulatedXBurst || 1) > 1) {
          f.accumulatedXBurst = 1;
          logs.push(`🗿 OBELISCO DO DESTINO: Repetiu mão mais jogada! Resetou para X1.0`);
        }
      } else {
        const nextX = Number(((f.accumulatedXBurst || 1) + 0.2).toFixed(2));
        f.accumulatedXBurst = nextX;
        logs.push(`🗿 OBELISCO DO DESTINO: +X0.2 BURST! (Total: X${nextX.toFixed(2)})`);
      }
    }

    return f;
  };

  const updatedFairies = fairies.map((rawFairy) => {
    if (getFairyBehaviorKey(rawFairy) === 'mimico' && rawFairy.copiedFairy) {
      return { ...rawFairy, copiedFairy: scaleFairyHandPlayed(rawFairy.copiedFairy) };
    }
    return scaleFairyHandPlayed(rawFairy);
  });

  if (etchedCardIds.length > 0) {
    logs.push(`🎒 MOCHILEIRO VETERANO: +5 de Dano gravado em ${etchedCardIds.length} carta(s)!`);
  }

  return { updatedFairies, logs, drainedCardIds, etchedCardIds };
}

/**
 * Aplica os ganhos ou perdas de Fadas Escaláveis ao descartar cartas.
 */
export function applyScalingFairiesOnDiscard(
  fairies: FairyItem[],
  discardedCards: Card[],
  deckTheme: DeckTheme = 'elfico'
): { updatedFairies: FairyItem[]; logs: string[] } {
  const logs: string[] = [];
  const primarySuit = getDeckPositionalSuits(deckTheme)[0];

  const scaleFairyDiscard = (target: FairyItem): FairyItem => {
    const f = { ...target };
    const key = getFairyBehaviorKey(f);

    if (key === 'fortaleza') {
      const primaryCount = discardedCards.filter((c) => c.isJokerCard || c.suit === 'JOKER' || c.suit === primarySuit).length;
      if (primaryCount > 0) {
        const gain = primaryCount * 3;
        const nextDmg = (f.accumulatedDamage || 0) + gain;
        f.accumulatedDamage = nextDmg;
        logs.push(`🏰 SENTINELA DA FORTALEZA: +${gain} DANO PERMANENTE! (Total: +${nextDmg})`);
      }
    } else if (key === 'alquimista_descarte') {
      const rankCounts = new Map<string, number>();
      for (const c of discardedCards) {
        if (c.isJokerCard || c.suit === 'JOKER') continue;
        rankCounts.set(c.rank, (rankCounts.get(c.rank) || 0) + 1);
      }
      const hasTrips = Array.from(rankCounts.values()).some((cnt) => cnt >= 3);
      if (hasTrips) {
        const nextDmg = (f.accumulatedDamage || 0) + 8;
        f.accumulatedDamage = nextDmg;
        logs.push(`♻️ ALQUIMISTA DO DESCARTE: +8 DANO PERMANENTE! (Total: +${nextDmg})`);
      }
    } else if (key === 'duende_verde') {
      const current = f.accumulatedBurst || 0;
      if (current > 0) {
        f.accumulatedBurst = Math.max(0, current - 1);
        logs.push(`🍏 DUENDE VERDE: -1 BURST no Descarte (Total: +${f.accumulatedBurst})`);
      }
    }

    return f;
  };

  const updatedFairies = fairies.map((rawFairy) => {
    if (getFairyBehaviorKey(rawFairy) === 'mimico' && rawFairy.copiedFairy) {
      return { ...rawFairy, copiedFairy: scaleFairyDiscard(rawFairy.copiedFairy) };
    }
    return scaleFairyDiscard(rawFairy);
  });

  return { updatedFairies, logs };
}

/**
 * Incrementa Holograma Místico (+X0.15 Burst) ao vencer um combate.
 */
export function applyHologramOnCombatWin(fairies: FairyItem[]): FairyItem[] {
  const applyHolo = (target: FairyItem): FairyItem => {
    if (getFairyBehaviorKey(target) !== 'holograma') return target;
    const nextX = Number(((target.accumulatedXBurst || 1) + 0.15).toFixed(2));
    return { ...target, accumulatedXBurst: nextX };
  };
  return fairies.map((f) =>
    getFairyBehaviorKey(f) === 'mimico' && f.copiedFairy
      ? { ...f, copiedFairy: applyHolo(f.copiedFairy) }
      : applyHolo(f)
  );
}

/**
 * Incrementa Fada Vampírica (+X0.1 Burst) ao recuperar Vida em combate.
 */
export function applyVampireOnHeal(fairies: FairyItem[]): FairyItem[] {
  const applyVamp = (target: FairyItem): FairyItem => {
    if (getFairyBehaviorKey(target) !== 'vampiro') return target;
    const nextX = Number(((target.accumulatedXBurst || 1) + 0.1).toFixed(2));
    return { ...target, accumulatedXBurst: nextX };
  };
  return fairies.map((f) =>
    getFairyBehaviorKey(f) === 'mimico' && f.copiedFairy
      ? { ...f, copiedFairy: applyVamp(f.copiedFairy) }
      : applyVamp(f)
  );
}

/**
 * Incrementa Holograma Místico (+X0.25 Burst) quando novas cartas entram no baralho.
 */
export function applyHologramOnCardAdded(fairies: FairyItem[], addedCount: number = 1): FairyItem[] {
  if (addedCount <= 0) return fairies;
  const applyHolo = (target: FairyItem): FairyItem => {
    if (getFairyBehaviorKey(target) !== 'holograma') return target;
    const nextX = Number(((target.accumulatedXBurst || 1) + addedCount * 0.25).toFixed(2));
    return { ...target, accumulatedXBurst: nextX };
  };
  return fairies.map((f) =>
    getFairyBehaviorKey(f) === 'mimico' && f.copiedFairy
      ? { ...f, copiedFairy: applyHolo(f.copiedFairy) }
      : applyHolo(f)
  );
}

/**
 * Reseta Fogueira da Expedição ao derrotar o Chefe do Andar.
 */
export function applyCampfireBossReset(fairies: FairyItem[]): FairyItem[] {
  const resetCampfire = (target: FairyItem): FairyItem =>
    getFairyBehaviorKey(target) === 'fogueira' ? { ...target, accumulatedXBurst: 1.0 } : target;
  return fairies.map((f) =>
    getFairyBehaviorKey(f) === 'mimico' && f.copiedFairy
      ? { ...f, copiedFairy: resetCampfire(f.copiedFairy) }
      : resetCampfire(f)
  );
}
