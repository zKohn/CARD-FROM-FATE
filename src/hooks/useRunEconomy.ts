import React from 'react';
import { Card, CharacterState, ContractItem, FairyItem } from '../types';
import { FAIRIES } from '../data/equipment';
import { SUIT_NAME_MAP, generateCardId, shuffleDeck } from '../utils/deck';
import {
  getFairyBehaviorKey,
  getMinAllowedCoins,
  getPlayerMaxHandSize,
  resolveEffectiveFairy
} from '../utils/fairiesEngine';
import { sounds } from '../audio/soundSystem';

interface UseRunEconomyOptions {
  player: CharacterState;
  playerRef: React.MutableRefObject<CharacterState>;
  playerHpRef: React.MutableRefObject<number>;
  playerSpellsLeftRef: React.MutableRefObject<number>;
  setPlayer: React.Dispatch<React.SetStateAction<CharacterState>>;
  fullDeck: Card[];
  setFullDeck: React.Dispatch<React.SetStateAction<Card[]>>;
  setDeck: React.Dispatch<React.SetStateAction<Card[]>>;
  hand: Card[];
  setHand: React.Dispatch<React.SetStateAction<Card[]>>;
  setDiscardPile: React.Dispatch<React.SetStateAction<Card[]>>;
  setSelectedCardIds: React.Dispatch<React.SetStateAction<string[]>>;
  addFloatingText: (text: string, color: string, isEnemy: boolean, kind?: 'stat' | 'rule') => void;
}

/**
 * Gerencia compras/vendas de Fadas, Contratos Arcanos e gastos na Loja de Aventura.
 */
export function useRunEconomy({
  player,
  playerRef,
  playerHpRef,
  playerSpellsLeftRef,
  setPlayer,
  fullDeck,
  setFullDeck,
  setDeck,
  hand,
  setHand,
  setDiscardPile,
  setSelectedCardIds,
  addFloatingText
}: UseRunEconomyOptions) {
  const handleReorderFairies = (newFairies: FairyItem[]) => {
    setPlayer((prev) => ({
      ...prev,
      adventureState: {
        ...prev.adventureState,
        fairies: newFairies
      }
    }));
  };

  const handleSpendCoins = (amount: number): boolean => {
    const minCoins = getMinAllowedCoins(playerRef.current.adventureState.fairies);
    if (playerRef.current.adventureState.coins - amount < minCoins) return false;
    sounds.playCoinPurchase();
    setPlayer((prev) => ({
      ...prev,
      adventureState: {
        ...prev.adventureState,
        coins: prev.adventureState.coins - amount
      }
    }));
    return true;
  };

  const mapAllDeckPiles = (fn: (c: Card) => Card) => {
    setFullDeck((prev) => prev.map(fn));
    setDeck((prev) => prev.map(fn));
    setHand((prev) => prev.map(fn));
    setDiscardPile((prev) => prev.map(fn));
  };

  const filterAllDeckPiles = (pred: (c: Card) => boolean) => {
    setFullDeck((prev) => prev.filter(pred));
    setDeck((prev) => prev.filter(pred));
    setHand((prev) => prev.filter(pred));
    setDiscardPile((prev) => prev.filter(pred));
  };

  const handleBuyFairy = (fairy: FairyItem, priceOverride?: number) => {
    const adv = playerRef.current.adventureState;
    const effectiveCost = priceOverride ?? fairy.costCoins;
    const allowDuplicates = adv.allowDuplicateFairies || adv.contractsSigned?.includes('contract-duplicata-fadas');
    if (!allowDuplicates && adv.fairies.some((cf) => cf.id === fairy.id || cf.name === fairy.name)) {
      addFloatingText('⚠️ VOCÊ JÁ POSSUI ESSA FADA!', 'text-amber-400 font-bold', false);
      return;
    }
    const minCoins = getMinAllowedCoins(adv.fairies);
    if (adv.coins - effectiveCost < minCoins) return;
    const effectiveFairy: FairyItem = adv.allPurchasedFairiesHidden
      ? { ...fairy, specialEffect: 'hidden' }
      : fairy;
    const isHiddenFairy = effectiveFairy.specialEffect === 'hidden';
    if (!isHiddenFairy && adv.fairies.length >= adv.maxFairies) {
      addFloatingText('⚠️ SLOTS DE FADA CHEIOS!', 'text-rose-400 font-bold', false);
      return;
    }

    const nextFairies = [...adv.fairies, effectiveFairy];
    const newMaxHand = getPlayerMaxHandSize(nextFairies);
    if (hand.length > newMaxHand) {
      const trimmed = hand.slice(0, newMaxHand);
      const discarded = hand.slice(newMaxHand);
      setHand(trimmed);
      setDiscardPile((prev) => [...prev, ...discarded]);
      setSelectedCardIds([]);
    }

    sounds.playCoinPurchase();
    setPlayer((prev) => ({
      ...prev,
      adventureState: {
        ...prev.adventureState,
        coins: prev.adventureState.coins - effectiveCost,
        fairies: nextFairies,
        maxFairies: isHiddenFairy ? prev.adventureState.maxFairies + 1 : prev.adventureState.maxFairies
      }
    }));

    addFloatingText(
      isHiddenFairy
        ? `🌌 FADA OCULTA CONTRATADA! +1 SLOT LIBERADO!`
        : `🧚 CONTRATOU: [${fairy.name}]!`,
      isHiddenFairy ? 'text-cyan-300 font-black' : 'text-amber-400 font-bold',
      false
    );
  };

  const handleSellFairy = (fairy: FairyItem, slotIndex?: number) => {
    const refund = Math.max(1, Math.floor(fairy.costCoins / 2));
    // Impede exploit de vender a fada de crédito enquanto estiver em dívida ativa
    const currentAdv = playerRef.current.adventureState;
    if (getFairyBehaviorKey(fairy) === 'cartao_credito' && currentAdv.coins + refund < 0) {
      sounds.playUnequip();
      addFloatingText('⚠️ Quite sua dívida antes de vender o Cartão de Crédito Arcano!', 'text-rose-400 font-bold', false, 'rule');
      return;
    }
    setPlayer((prev) => {
      const targetIdx = slotIndex !== undefined ? slotIndex : prev.adventureState.fairies.findIndex((f) => f.id === fairy.id);
      if (targetIdx < 0) return prev;
      let maxF = prev.adventureState.maxFairies;
      if (fairy.specialEffect === 'hidden') {
        maxF = Math.max(5, maxF - 1);
      }
      const remainingFairies = prev.adventureState.fairies
        .filter((_, idx) => idx !== targetIdx)
        .map((f) => {
          if (getFairyBehaviorKey(f) === 'fogueira') {
            return { ...f, accumulatedXBurst: Number(((f.accumulatedXBurst || 1) + 0.25).toFixed(2)) };
          }
          if (getFairyBehaviorKey(f) === 'mimico' && f.copiedFairy && getFairyBehaviorKey(f.copiedFairy) === 'fogueira') {
            return {
              ...f,
              copiedFairy: {
                ...f.copiedFairy,
                accumulatedXBurst: Number(((f.copiedFairy.accumulatedXBurst || 1) + 0.25).toFixed(2))
              }
            };
          }
          return f;
        });

      return {
        ...prev,
        adventureState: {
          ...prev.adventureState,
          coins: prev.adventureState.coins + refund,
          fairies: remainingFairies,
          maxFairies: maxF
        }
      };
    });
    sounds.playCoinPurchase();
    addFloatingText(`🪙 VENDEU [${fairy.name}] (+${refund} OURO)!`, 'text-amber-300 font-bold', false);
  };

  const handleBuyContract = (
    contract: ContractItem,
    options?: { cardId?: string; cardIds?: string[]; newSuit?: Card['suit'] },
    priceOverride?: number
  ) => {
    const advSnapshot = playerRef.current.adventureState;
    const effectiveCost = priceOverride ?? contract.costCoins;
    const minCoins = getMinAllowedCoins(advSnapshot.fairies);
    if (advSnapshot.coins - effectiveCost < minCoins) return;

    const actionType = contract.action.type;
    if (actionType === 'destroy_fairy_for_power' && advSnapshot.fairies.length === 0) {
      addFloatingText('⚠️ Você precisa ter ao menos 1 Fada equipada para este contrato!', 'text-rose-400 font-bold', false);
      return;
    }
    if (
      actionType === 'gain_fairy' &&
      !advSnapshot.allPurchasedFairiesHidden &&
      advSnapshot.fairies.length >= (advSnapshot.maxFairies || 5)
    ) {
      addFloatingText('⚠️ SLOTS DE FADA CHEIOS!', 'text-rose-400 font-bold', false);
      return;
    }
    const currentVacantSlots = Math.max(0, (advSnapshot.maxFairies || 5) - advSnapshot.fairies.length);
    if (actionType === 'empty_slots_gold_thin_suit') {
      if (currentVacantSlots === 0) {
        addFloatingText('⚠️ Requer ao menos 1 slot de Fada vago!', 'text-rose-400 font-bold', false);
        return;
      }
      const presentNonJokerSuits = Array.from(new Set(fullDeck.filter((c) => c.suit !== 'JOKER').map((c) => c.suit)));
      const validSuitsToExtinguish = presentNonJokerSuits.filter(
        (s) => fullDeck.filter((c) => c.suit !== s).length >= 15
      );
      if (presentNonJokerSuits.length <= 1 || validSuitsToExtinguish.length === 0) {
        addFloatingText('⚠️ Baralho pequeno demais para extinguir outro naipe!', 'text-rose-400 font-bold', false);
        return;
      }
    }

    const targetCardIds = (
      options?.cardIds && options.cardIds.length > 0
        ? options.cardIds
        : options?.cardId
          ? [options.cardId]
          : []
    ).slice(0, 3);
    const targetIdSet = new Set(targetCardIds);

    if (actionType === 'remove_card') {
      if (targetCardIds.length === 0 || fullDeck.length - targetCardIds.length < 20) return;
      filterAllDeckPiles((c) => !targetIdSet.has(c.id));
      sounds.playDiscard();
      addFloatingText(`🗑️ ${targetCardIds.length} CARTA(S) REMOVIDA(S) DO BARALHO!`, 'text-rose-300 font-bold', false);
    } else if (actionType === 'duplicate_card' || actionType === 'shrine_sacrifice_duplicate') {
      const limit = actionType === 'shrine_sacrifice_duplicate' ? 2 : 3;
      const originals = fullDeck.filter((c) => targetIdSet.has(c.id)).slice(0, limit);
      if (originals.length === 0) return;
      const now = Date.now();
      const clones: Card[] = originals.map((orig, idx) => ({
        ...orig,
        id: `${orig.id}-dup-${now}-${idx}`
      }));
      setFullDeck((prev) => [...prev, ...clones]);
      setDeck((prev) => shuffleDeck([...prev, ...clones]));
      sounds.playComboChime(true);
      addFloatingText(
        actionType === 'shrine_sacrifice_duplicate'
          ? `⛩️ SANTUÁRIO: -25% HP, ${clones.length} CARTA(S) DUPLICADA(S)!`
          : `✨ ${clones.length} CARTA(S) DUPLICADA(S) NO BARALHO!`,
        actionType === 'shrine_sacrifice_duplicate' ? 'text-amber-300 font-bold' : 'text-cyan-300 font-bold',
        false,
        'rule'
      );
    } else if (actionType === 'change_card_suit') {
      if (targetCardIds.length === 0 || !options?.newSuit) return;
      const newSuit = options.newSuit;
      mapAllDeckPiles((c) => (targetIdSet.has(c.id) ? { ...c, suit: newSuit } : c));
      sounds.playEquip();
      addFloatingText(
        `🎨 ${targetCardIds.length} CARTA(S) ALTERADA(S) PARA ${SUIT_NAME_MAP[newSuit] || newSuit}!`,
        'text-amber-300 font-bold',
        false
      );
    }

    sounds.playCoinPurchase();
    let upgradedCards: Card[] = [];
    let addedJokerCard: Card | null = null;
    let removedSuit: Card['suit'] | null = null;

    if (actionType === 'convert_cards_poly' || actionType === 'convert_cards_foil' || actionType === 'convert_cards_holo') {
      const editionType = actionType === 'convert_cards_poly' ? 'poly' : actionType === 'convert_cards_foil' ? 'foil' : 'holo';
      const availableCards = fullDeck.filter((c) => !c.edition || c.edition === 'standard');
      const pool = [...(availableCards.length > 0 ? availableCards : fullDeck)];
      if (pool.length > 0) {
        const picked: Card[] = [];
        while (picked.length < 5 && pool.length > 0) {
          const idx = Math.floor(Math.random() * pool.length);
          const [chosen] = pool.splice(idx, 1);
          picked.push({ ...chosen, edition: editionType });
        }
        upgradedCards = picked;
        const upgradedMap = new Map(picked.map((c) => [c.id, c]));
        mapAllDeckPiles((c) => upgradedMap.get(c.id) || c);

        const editionLabel = editionType === 'poly' ? 'POWERFUL (x1.5 Burst)' : editionType === 'foil' ? 'DAMAGE (+50 Dano)' : 'BURST (+10 Burst)';
        addFloatingText(`✨ ${picked.length} CARTAS TRANSMUTADAS EM ${editionLabel}!`, 'text-cyan-300 font-bold', false);
      }
    } else if (actionType === 'add_jokers') {
      addedJokerCard = {
        id: generateCardId('joker-contract'),
        rank: 'JOKER',
        value: 12,
        suit: 'JOKER',
        order: 15,
        isJokerCard: true,
        edition: 'standard'
      };
      setFullDeck((d) => [...d, addedJokerCard!]);
      setDeck((d) => shuffleDeck([...d, addedJokerCard!]));
    } else if (actionType === 'empty_slots_gold_thin_suit') {
      const presentSuits = Array.from(new Set(fullDeck.filter((c) => c.suit !== 'JOKER').map((c) => c.suit))).filter(
        (s) => fullDeck.filter((c) => c.suit !== s).length >= 15
      );
      if (presentSuits.length > 0) {
        removedSuit = presentSuits[Math.floor(Math.random() * presentSuits.length)];
        filterAllDeckPiles((c) => c.suit !== removedSuit);
      }
      sounds.playComboChime(false);
    } else if (actionType === 'fragility_pact') {
      sounds.playShieldAdd();
    } else if (actionType === 'hands_for_half_hp') {
      sounds.playLifeAdd();
    }

    let suitExtinctMsg: string | null = null;
    if (actionType === 'empty_slots_gold_thin_suit' && removedSuit) {
      const suitName = SUIT_NAME_MAP[removedSuit] || removedSuit;
      suitExtinctMsg = `🔥 PACTO ELEMENTAL: +$${currentVacantSlots * 20} Moedas! Naipe ${suitName} extinto!`;
    }

    setPlayer((prev) => {
      const nextAdv = {
        ...prev.adventureState,
        coins: prev.adventureState.coins - effectiveCost,
        contractsSigned: [...prev.adventureState.contractsSigned, contract.id],
        consumablesUsedCount: (prev.adventureState.consumablesUsedCount || 0) + 1
      };

      nextAdv.fairies = nextAdv.fairies.map((f) => {
        if (getFairyBehaviorKey(f) === 'cartomante') {
          return { ...f, accumulatedBurst: (f.accumulatedBurst || 0) + 1 };
        }
        if (getFairyBehaviorKey(f) === 'mimico' && f.copiedFairy && getFairyBehaviorKey(f.copiedFairy) === 'cartomante') {
          return {
            ...f,
            copiedFairy: { ...f.copiedFairy, accumulatedBurst: (f.copiedFairy.accumulatedBurst || 0) + 1 }
          };
        }
        return f;
      });

      let nextHp = prev.hp;
      let nextMaxHp = prev.maxHp;
      let nextDiscardsLeft = prev.discardsLeft;
      let nextMaxDiscards = prev.maxDiscards;
      let nextShield = prev.shield;
      let nextMaxSpells = prev.maxSpells;
      let nextSpellsLeft = prev.spellsLeft;

      if (actionType === 'first_hand_dmg') {
        nextAdv.firstHandDmgBonus = (nextAdv.firstHandDmgBonus || 0) + (contract.action.statBonus?.damage || 5);
      } else if (actionType === 'initial_shield') {
        const bonus = contract.action.statBonus?.shield || 10;
        nextAdv.initialShieldBonus = (nextAdv.initialShieldBonus || 0) + bonus;
        nextShield += bonus;
      } else if (actionType === 'heal') {
        const healAmt = contract.action.statBonus?.hp || 20;
        const hasOverheal = nextAdv.fairies.some(
          (f, idx) => resolveEffectiveFairy(f, idx, nextAdv.fairies).effect?.allowOverheal
        );
        nextHp = hasOverheal ? nextHp + healAmt : Math.min(nextMaxHp, nextHp + healAmt);
        if (hasOverheal) {
          nextMaxHp = Math.max(nextMaxHp, nextHp);
        }
      } else if (actionType === 'coins') {
        nextAdv.coins += contract.action.statBonus?.coins || 4;
      } else if (actionType === 'buff_stats' && contract.action.statBonus) {
        if (contract.action.statBonus.maxHp) {
          nextMaxHp += contract.action.statBonus.maxHp;
          nextHp += contract.action.statBonus.maxHp;
        }
        if (contract.action.statBonus.discards) {
          nextAdv.bonusDiscards = (nextAdv.bonusDiscards || 0) + contract.action.statBonus.discards;
          nextMaxDiscards += contract.action.statBonus.discards;
          nextDiscardsLeft += contract.action.statBonus.discards;
        }
        if (contract.action.statBonus.maxSpells) {
          nextAdv.extraHandsBonus = (nextAdv.extraHandsBonus || 0) + contract.action.statBonus.maxSpells;
          nextMaxSpells += contract.action.statBonus.maxSpells;
          nextSpellsLeft += contract.action.statBonus.maxSpells;
          playerSpellsLeftRef.current = nextSpellsLeft;
        }
        if (contract.action.statBonus.damage) {
          nextAdv.permanentRunDmg = (nextAdv.permanentRunDmg || 0) + contract.action.statBonus.damage;
        }
        if (contract.action.statBonus.burst) {
          nextAdv.permanentRunBurst = (nextAdv.permanentRunBurst || 0) + contract.action.statBonus.burst;
        }
        if (contract.action.statBonus.shield) {
          nextAdv.initialShieldBonus = (nextAdv.initialShieldBonus || 0) + contract.action.statBonus.shield;
          nextShield += contract.action.statBonus.shield;
        }
      } else if (actionType === 'gain_fairy') {
        const remaining = FAIRIES.filter((f) => !nextAdv.fairies.some((cf) => cf.id === f.id));
        const picked = remaining[Math.floor(Math.random() * remaining.length)];
        if (picked && (nextAdv.allPurchasedFairiesHidden || nextAdv.fairies.length < nextAdv.maxFairies)) {
          const gained = nextAdv.allPurchasedFairiesHidden ? { ...picked, specialEffect: 'hidden' as const } : picked;
          nextAdv.fairies = [...nextAdv.fairies, gained];
          if (gained.specialEffect === 'hidden') {
            nextAdv.maxFairies = (nextAdv.maxFairies || 5) + 1;
          }
        }
      } else if (actionType === 'destroy_fairy_for_power') {
        if (nextAdv.fairies.length > 0) {
          const sacrificed = nextAdv.fairies[0];
          nextAdv.fairies = nextAdv.fairies.slice(1);
          if (sacrificed.specialEffect === 'hidden') {
            nextAdv.maxFairies = Math.max(5, (nextAdv.maxFairies || 5) - 1);
          }
          nextMaxHp += 20;
          nextHp += 20;
          nextAdv.coins += 12;
        }
      } else if (upgradedCards.length > 0) {
        const upgradedIds = new Set(upgradedCards.map((u) => u.id));
        nextAdv.specialCards = [
          ...(nextAdv.specialCards || []).filter((sc) => !upgradedIds.has(sc.id)),
          ...upgradedCards
        ];
      } else if (addedJokerCard) {
        nextAdv.specialCards = [...(nextAdv.specialCards || []), addedJokerCard];
      } else if (actionType === 'allow_duplicate_fairies') {
        nextAdv.allowDuplicateFairies = true;
      } else if (actionType === 'unlimited_coin_gain') {
        nextAdv.unlimitedCoinGain = true;
      } else if (actionType === 'speed_surge') {
        nextAdv.bonusDiscards = (nextAdv.bonusDiscards || 0) + 1;
        nextMaxDiscards += 1;
        nextDiscardsLeft += 1;
        nextAdv.initialShieldBonus = (nextAdv.initialShieldBonus || 0) + 10;
        nextShield += 10;
        nextHp = Math.max(1, nextHp - 15);
      } else if (actionType === 'fragility_pact') {
        nextMaxHp = 1;
        nextHp = 1;
        nextAdv.initialShieldBonus = (nextAdv.initialShieldBonus || 0) + 60;
        nextShield += 60;
      } else if (actionType === 'empty_slots_gold_thin_suit') {
        const vacantSlots = Math.max(0, (nextAdv.maxFairies || 5) - nextAdv.fairies.length);
        nextAdv.coins += vacantSlots * 20;
      } else if (actionType === 'hands_for_half_hp') {
        nextAdv.extraHandsBonus = (nextAdv.extraHandsBonus || 0) + 2;
        nextMaxHp = Math.max(1, Math.floor(nextMaxHp / 2));
        nextHp = Math.min(nextHp, nextMaxHp);
        nextMaxSpells += 2;
        nextSpellsLeft += 2;
        playerSpellsLeftRef.current = nextSpellsLeft;
      } else if (actionType === 'nature_pact') {
        nextAdv.extraHandsBonus = (nextAdv.extraHandsBonus || 0) + 3;
        nextAdv.bonusDiscards = (nextAdv.bonusDiscards || 0) + 2;
        nextMaxSpells += 3;
        nextSpellsLeft += 3;
        nextMaxDiscards += 2;
        nextDiscardsLeft += 2;
        nextShield += 600;
        playerSpellsLeftRef.current = nextSpellsLeft;
      } else if (actionType === 'shadow_pact') {
        nextAdv.allPurchasedFairiesHidden = true;
        nextAdv.extraHandsBonus = (nextAdv.extraHandsBonus || 0) + 1;
        nextMaxSpells += 1;
        nextSpellsLeft += 1;
        playerSpellsLeftRef.current = nextSpellsLeft;
      } else if (actionType === 'salvation_pact') {
        nextMaxHp += 300;
        nextHp += 300;
        nextAdv.extraHandsBonus = (nextAdv.extraHandsBonus || 0) + 3;
        nextMaxSpells += 3;
        nextSpellsLeft += 3;
        playerSpellsLeftRef.current = nextSpellsLeft;
      } else if (actionType === 'void_pact') {
        nextAdv.initialShieldBonus = (nextAdv.initialShieldBonus || 0) + 100;
        nextShield += 100;
        nextAdv.bonusDiscards = (nextAdv.bonusDiscards || 0) + 3;
        nextMaxDiscards += 3;
        nextDiscardsLeft += 3;
      } else if (actionType === 'shrine_sacrifice_duplicate') {
        nextHp = Math.max(1, Math.floor(nextHp * 0.75));
      } else if (actionType === 'blood_arcane_power') {
        nextMaxHp = Math.max(100, Math.floor(nextMaxHp * 0.8));
        nextHp = Math.min(nextHp, nextMaxHp);
        nextAdv.permanentRunDmg = (nextAdv.permanentRunDmg || 0) + 20;
        nextAdv.permanentRunBurst = (nextAdv.permanentRunBurst || 0) + 3;
      } else if (actionType === 'blood_fairy_slot') {
        nextHp = Math.max(1, Math.floor(nextHp * 0.75));
        nextAdv.maxFairies = (nextAdv.maxFairies || 5) + 1;
        nextAdv.extraHandsBonus = (nextAdv.extraHandsBonus || 0) + 1;
        nextAdv.bonusDiscards = (nextAdv.bonusDiscards || 0) + 1;
        nextMaxSpells += 1;
        nextSpellsLeft += 1;
        nextMaxDiscards += 1;
        nextDiscardsLeft += 1;
        playerSpellsLeftRef.current = nextSpellsLeft;
      } else if (
        actionType === 'positional_hand_burst_growth' ||
        actionType === 'positional_card_dmg_growth' ||
        actionType === 'positional_shield_to_dmg'
      ) {
        sounds.playComboChime(false);
      }

      playerHpRef.current = nextHp;

      return {
        ...prev,
        hp: nextHp,
        maxHp: nextMaxHp,
        discardsLeft: nextDiscardsLeft,
        maxDiscards: nextMaxDiscards,
        maxSpells: nextMaxSpells,
        spellsLeft: nextSpellsLeft,
        shield: nextShield,
        baseDamage: 0,
        adventureState: nextAdv
      };
    });

    if (suitExtinctMsg) addFloatingText(suitExtinctMsg, 'text-amber-300 font-black', false, 'rule');
    if (actionType === 'blood_arcane_power') {
      addFloatingText('🩸 -20% VIDA MÁX, +20 DANO BASE & +3 BURST BASE!', 'text-rose-300 font-bold', false, 'rule');
    } else if (actionType === 'blood_fairy_slot') {
      addFloatingText('⚔️ -25% HP, +1 SLOT FADA, +1 MÃO & +1 DESCARTE!', 'text-amber-300 font-bold', false, 'rule');
    } else if (actionType === 'unlimited_coin_gain') {
      addFloatingText('🏦 INVESTIMENTO ILIMITADO: GANHOS DE MOEDAS SEM LIMITE DE $10!', 'text-amber-300 font-bold', false, 'rule');
    }
    addFloatingText(`📜 CONTRATO ASSINADO: ${contract.name}!`, 'text-purple-300 font-black', false, 'rule');
  };

  return {
    handleReorderFairies,
    handleSpendCoins,
    handleBuyFairy,
    handleSellFairy,
    handleBuyContract
  };
}
