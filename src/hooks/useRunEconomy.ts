import React from 'react';
import { Card, CharacterState, ContractItem, FairyItem, GrimoireItem } from '../types';
import { FAIRIES } from '../data/equipment';
import { SUIT_NAME_MAP, generateCardId, shuffleDeck } from '../utils/deck';
import {
  applyHologramOnCardAdded,
  getFairyBehaviorKey,
  getMinAllowedCoins,
  getPlayerMaxHandSize
} from '../utils/fairiesEngine';
import { getFormPassives } from '../utils/combatHelpers';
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
  addFloatingText: (text: string, color: string, isEnemy: boolean) => void;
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

  const handleBuyFairy = (fairy: FairyItem) => {
    const adv = player.adventureState;
    const allowDuplicates = adv.allowDuplicateFairies || adv.contractsSigned?.includes('contract-duplicata-fadas');
    if (!allowDuplicates && adv.fairies.some((cf) => cf.id === fairy.id || cf.name === fairy.name)) {
      addFloatingText('⚠️ VOCÊ JÁ POSSUI ESSA FADA!', 'text-amber-400 font-bold', false);
      return;
    }
    const minCoins = getMinAllowedCoins(adv.fairies);
    if (adv.coins - fairy.costCoins < minCoins) return;
    const isHiddenFairy = fairy.specialEffect === 'hidden';
    if (!isHiddenFairy && adv.fairies.length >= adv.maxFairies) {
      addFloatingText('⚠️ SLOTS DE FADA CHEIOS!', 'text-rose-400 font-bold', false);
      return;
    }

    const nextFairies = [...adv.fairies, fairy];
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
        coins: prev.adventureState.coins - fairy.costCoins,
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

  const handleBuyContract = (contract: ContractItem) => {
    const minCoins = getMinAllowedCoins(player.adventureState.fairies);
    if (player.adventureState.coins - contract.costCoins < minCoins) return;

    sounds.playCoinPurchase();

    const actionType = contract.action.type;
    let upgradedCard: Card | null = null;
    let addedJokerCard: Card | null = null;
    let removedSuit: Card['suit'] | null = null;

    if (actionType === 'convert_cards_poly' || actionType === 'convert_cards_foil' || actionType === 'convert_cards_holo') {
      const editionType = actionType === 'convert_cards_poly' ? 'poly' : actionType === 'convert_cards_foil' ? 'foil' : 'holo';
      const availableCards = fullDeck.filter((c) => (!c.edition || c.edition === 'standard') && !c.isJokerCard);
      const pool = availableCards.length > 0 ? availableCards : fullDeck.filter((c) => !c.isJokerCard);
      if (pool.length > 0) {
        const targetCard = pool[Math.floor(Math.random() * pool.length)];
        upgradedCard = { ...targetCard, edition: editionType };
        setFullDeck((d) => d.map((c) => (c.id === targetCard.id ? upgradedCard! : c)));
        setDeck((d) => d.map((c) => (c.id === targetCard.id ? upgradedCard! : c)));
        setHand((h) => h.map((c) => (c.id === targetCard.id ? upgradedCard! : c)));
        setDiscardPile((dp) => dp.map((c) => (c.id === targetCard.id ? upgradedCard! : c)));

        const editionLabel = editionType === 'poly' ? 'POLICROMÁTICA (x1.5 Burst)' : editionType === 'foil' ? 'DAMAGE (+50 Dano)' : 'BURST (+10 Burst)';
        const suitName = SUIT_NAME_MAP[targetCard.suit] || targetCard.suit;
        addFloatingText(`✨ [${targetCard.rank} de ${suitName}] TRANSMUTADA EM ${editionLabel}!`, 'text-cyan-300 font-bold', false);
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
      const presentSuits = Array.from(new Set(fullDeck.filter((c) => c.suit !== 'JOKER').map((c) => c.suit)));
      if (presentSuits.length > 0) {
        removedSuit = presentSuits[Math.floor(Math.random() * presentSuits.length)];
        setFullDeck((d) => d.filter((c) => c.suit !== removedSuit));
        setDeck((d) => d.filter((c) => c.suit !== removedSuit));
        setHand((h) => h.filter((c) => c.suit !== removedSuit));
        setDiscardPile((dp) => dp.filter((c) => c.suit !== removedSuit));
      }
      sounds.playComboChime(false);
    } else if (actionType === 'fragility_pact') {
      sounds.playShieldAdd();
    } else if (actionType === 'hands_for_half_hp') {
      sounds.playLifeAdd();
    }

    let suitExtinctMsg: string | null = null;
    if (actionType === 'empty_slots_gold_thin_suit' && removedSuit) {
      const vacantSlots = Math.max(0, (player.adventureState.maxFairies || 5) - player.adventureState.fairies.length);
      const suitName = SUIT_NAME_MAP[removedSuit] || removedSuit;
      suitExtinctMsg = `🔥 PACTO ELEMENTAL: +$${vacantSlots * 20} Moedas! Naipe ${suitName} extinto!`;
    }

    setPlayer((prev) => {
      const nextAdv = {
        ...prev.adventureState,
        coins: prev.adventureState.coins - contract.costCoins,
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
        nextHp = Math.min(nextMaxHp, nextHp + (contract.action.statBonus?.hp || 20));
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
      } else if (actionType === 'gain_fairy') {
        const remaining = FAIRIES.filter((f) => !nextAdv.fairies.some((cf) => cf.id === f.id));
        if (remaining.length > 0 && nextAdv.fairies.length < nextAdv.maxFairies) {
          nextAdv.fairies = [...nextAdv.fairies, remaining[0]];
        }
      } else if (actionType === 'destroy_fairy_for_power') {
        if (nextAdv.fairies.length > 0) {
          nextAdv.fairies = nextAdv.fairies.slice(1);
          nextMaxHp += 20;
          nextHp += 20;
          nextAdv.coins += 12;
        }
      } else if (upgradedCard) {
        nextAdv.specialCards = [
          ...(nextAdv.specialCards || []).filter(
            (sc) => sc.id !== upgradedCard!.id && !(sc.suit === upgradedCard!.suit && sc.rank === upgradedCard!.rank)
          ),
          upgradedCard
        ];
      } else if (addedJokerCard) {
        nextAdv.specialCards = [...(nextAdv.specialCards || []), addedJokerCard];
        nextAdv.fairies = applyHologramOnCardAdded(nextAdv.fairies, 1);
      } else if (actionType === 'allow_duplicate_fairies') {
        nextAdv.allowDuplicateFairies = true;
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
        nextShield = nextShield * 3;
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
        agility: 100 + getFormPassives(prev.form).bonusAgility,
        adventureState: nextAdv
      };
    });

    if (suitExtinctMsg) addFloatingText(suitExtinctMsg, 'text-amber-300 font-black', false);
    addFloatingText(`📜 CONTRATO ASSINADO: ${contract.name}!`, 'text-purple-300 font-black', false);
  };

  return {
    handleReorderFairies,
    handleSpendCoins,
    handleBuyFairy,
    handleSellFairy,
    handleBuyContract
  };
}
