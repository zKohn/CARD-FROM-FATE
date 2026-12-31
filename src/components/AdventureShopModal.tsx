import React, { useState, useEffect } from 'react';
import { FairyItem, ContractItem, DeckTheme, Card, CardSuit } from '../types';
import { generateShopFairies, generateShopContracts } from '../data/equipment';
import { DECK_THEMES, SUIT_DEFINITIONS } from '../utils/deck';
import { ArcaneIcon } from './ArcaneIcon';
import { HiddenFairyKiAura } from './HiddenFairyKiAura';
import { CardView } from './CardView';
import { SuitIcon } from './SuitIcon';
import { formatPositionalDescription } from '../utils/positionalSuits';
import { getFairyCounterBadge, getMinAllowedCoins } from '../utils/fairiesEngine';
import { useMobileLandscape } from '../hooks/useMobileLandscape';
import { SavedShopOffer } from '../utils/storage';
import { sounds } from '../audio/soundSystem';
import {
  Coins,
  ArrowRight,
  RefreshCw,
  Trash2,
  CheckCircle2,
  Flame
} from 'lucide-react';
import {
  AppLanguage,
  localizeContract,
  localizeFairy,
  t,
  translateGameMechanicText,
  translateRarity
} from '../i18n/translations';

export interface CardForgeAction {
  kind: 'remove' | 'foil' | 'holo' | 'poly' | 'transmute';
  cardId: string;
  cost: number;
  newSuit?: CardSuit;
}

const CARD_FORGE_SERVICES: ReadonlyArray<{
  kind: CardForgeAction['kind'];
  cost: number;
  labelKey: string;
  desc: string;
  borderClass: string;
}> = [
  {
    kind: 'remove',
    cost: 6,
    labelKey: 'forge.remove',
    desc: 'Remove permanentemente 1 carta fraca do baralho (mín. 20 cartas).',
    borderClass: 'border-rose-500/70 bg-rose-950/30 text-rose-200'
  },
  {
    kind: 'foil',
    cost: 8,
    labelKey: 'forge.foil',
    desc: 'Grava edição Foil (+50 Dano) em 1 carta escolhida.',
    borderClass: 'border-sky-400/70 bg-sky-950/30 text-sky-200'
  },
  {
    kind: 'holo',
    cost: 10,
    labelKey: 'forge.holo',
    desc: 'Grava edição Holo (+10 Burst) em 1 carta escolhida.',
    borderClass: 'border-fuchsia-400/70 bg-fuchsia-950/30 text-fuchsia-200'
  },
  {
    kind: 'poly',
    cost: 15,
    labelKey: 'forge.poly',
    desc: 'Grava edição Polychrome (×1,5 Burst) em 1 carta escolhida.',
    borderClass: 'border-amber-400/80 bg-amber-950/35 text-amber-200'
  },
  {
    kind: 'transmute',
    cost: 7,
    labelKey: 'forge.transmute',
    desc: 'Altera permanentemente o naipe de 1 carta para qualquer naipe do baralho.',
    borderClass: 'border-emerald-400/70 bg-emerald-950/30 text-emerald-200'
  }
];

interface AdventureShopModalProps {
  isOpen: boolean;
  onClose: () => void;
  coins: number;
  currentFairies: FairyItem[];
  maxFairies: number;
  currentFloor?: number;
  totalFloors?: number;
  currentStage?: 1 | 2 | 3;
  nextStageTitle?: string;
  onBuyFairy: (fairy: FairyItem, priceOverride?: number) => void;
  onSellFairy?: (fairy: FairyItem, slotIndex: number) => void;
  onBuyContract: (
    contract: ContractItem,
    options?: { cardIds?: string[]; newSuit?: CardSuit },
    priceOverride?: number
  ) => void;
  onForgeCard?: (action: CardForgeAction) => void;
  onSpendCoins?: (amount: number) => boolean;
  onNextFloor: () => void;
  deckTheme?: DeckTheme;
  signedContractIds?: string[];
  allowDuplicateFairies?: boolean;
  allPurchasedFairiesHidden?: boolean;
  fullDeck?: Card[];
  fixedFairies?: FairyItem[];
  fixedContracts?: ContractItem[];
  persistedOffer?: SavedShopOffer | null;
  onOfferStateChange?: (offer: SavedShopOffer | null) => void;
  language?: AppLanguage;
  priceMultiplier?: number;
  onDiscoverEasterEgg?: (eggId: string) => void;
  academyGuide?: {
    message: string;
    canProceed: boolean;
    proceedLabel?: string;
  };
}

export const AdventureShopModal: React.FC<AdventureShopModalProps> = ({
  isOpen,
  coins,
  currentFairies,
  maxFairies,
  currentFloor = 1,
  totalFloors = 4,
  currentStage = 1,
  nextStageTitle,
  onBuyFairy,
  onSellFairy,
  onBuyContract,
  onForgeCard,
  onSpendCoins,
  onNextFloor,
  deckTheme = 'elfico',
  signedContractIds = [],
  allowDuplicateFairies = false,
  allPurchasedFairiesHidden = false,
  fullDeck = [],
  fixedFairies,
  fixedContracts,
  persistedOffer = null,
  onOfferStateChange,
  language = 'pt-BR',
  priceMultiplier = 1,
  onDiscoverEasterEgg,
  academyGuide
}) => {
  const isMobileLandscape = useMobileLandscape();
  const [bazaarBellTaps, setBazaarBellTaps] = useState(0);
  const [bazaarBellPulse, setBazaarBellPulse] = useState(false);

  const handleBazaarEmblemTap = () => {
    if (!onDiscoverEasterEgg) return;
    const next = bazaarBellTaps + 1;
    if (next >= 5) {
      setBazaarBellTaps(0);
      setBazaarBellPulse(true);
      sounds.playEasterEggSfx('horn');
      onDiscoverEasterEgg('egg-bazaar-bell');
      window.setTimeout(() => setBazaarBellPulse(false), 850);
    } else {
      setBazaarBellTaps(next);
      sounds.playEasterEggSfx('rustle');
    }
  };
  const [mobileTab, setMobileTab] = useState<'fairies' | 'contracts' | 'forge' | 'equipped'>('fairies');
  const [pendingDeckContract, setPendingDeckContract] = useState<ContractItem | null>(null);
  const [selectedDeckCardIds, setSelectedDeckCardIds] = useState<string[]>([]);
  const [targetSuitForService, setTargetSuitForService] = useState<CardSuit | null>(null);
  const [pendingForgeKind, setPendingForgeKind] = useState<CardForgeAction['kind'] | null>(null);
  const [selectedForgeCardId, setSelectedForgeCardId] = useState<string | null>(null);
  const [forgeTargetSuit, setForgeTargetSuit] = useState<CardSuit | null>(null);
  const [forgeUsed, setForgeUsed] = useState(false);

  const [shopFairies, setShopFairies] = useState<FairyItem[]>([]);
  const [purchasedFairyIds, setPurchasedFairyIds] = useState<string[]>([]);
  const [shopContracts, setShopContracts] = useState<ContractItem[]>([]);
  const [purchasedContractIds, setPurchasedContractIds] = useState<string[]>([]);
  const [rerollCount, setRerollCount] = useState(0);

  const persistOffer = (next: {
    fairies: FairyItem[];
    contracts: ContractItem[];
    purchasedFairyIds: string[];
    purchasedContractIds: string[];
    rerollCount: number;
    forgeUsed?: boolean;
  }) => {
    if (fixedFairies || fixedContracts) return;
    onOfferStateChange?.({
      floor: currentFloor,
      stage: currentStage,
      ...next,
      forgeUsed: next.forgeUsed ?? forgeUsed
    });
  };

  const buildFixedContracts = () => {
    const uniqueExcluded = signedContractIds.filter(
      (id) =>
        id === 'contract-eco-sombra' ||
        id === 'contract-eco-vazio' ||
        id === 'contract-eco-luz' ||
        id === 'contract-investimento-ilimitado'
    );
    return generateShopContracts(2, uniqueExcluded);
  };

  useEffect(() => {
    if (!isOpen) return;

    if (fixedFairies || fixedContracts) {
      setRerollCount(0);
      setPurchasedFairyIds([]);
      setPurchasedContractIds([]);
      setShopFairies(fixedFairies || generateShopFairies(currentFairies, 3, allowDuplicateFairies, []));
      setShopContracts(fixedContracts || buildFixedContracts());
      setMobileTab(fixedFairies ? 'fairies' : 'contracts');
      return;
    }

    if (
      persistedOffer &&
      persistedOffer.floor === currentFloor &&
      persistedOffer.stage === currentStage &&
      persistedOffer.fairies.length > 0
    ) {
      setShopFairies(persistedOffer.fairies);
      setShopContracts(persistedOffer.contracts);
      setPurchasedFairyIds(persistedOffer.purchasedFairyIds || []);
      setPurchasedContractIds(persistedOffer.purchasedContractIds || []);
      setRerollCount(persistedOffer.rerollCount || 0);
      setForgeUsed(Boolean(persistedOffer.forgeUsed));
      setMobileTab('fairies');
      return;
    }

    const initialFairies = generateShopFairies(currentFairies, 3, allowDuplicateFairies, []);
    const initialContracts = buildFixedContracts();
    setRerollCount(0);
    setPurchasedFairyIds([]);
    setPurchasedContractIds([]);
    setForgeUsed(false);
    setShopFairies(initialFairies);
    setShopContracts(initialContracts);
    setMobileTab('fairies');
    persistOffer({
      fairies: initialFairies,
      contracts: initialContracts,
      purchasedFairyIds: [],
      purchasedContractIds: [],
      rerollCount: 0,
      forgeUsed: false
    });
  }, [isOpen, currentFloor, currentStage, fixedFairies, fixedContracts]);

  if (!isOpen) return null;

  const minAllowedCoins = getMinAllowedCoins(currentFairies);
  const scalePrice = (base: number) => Math.max(1, Math.ceil(base * priceMultiplier));
  const formatDesc = (text: string) =>
    formatPositionalDescription(text, deckTheme, language);
  const rerollCost = scalePrice(3 + rerollCount * 2);
  const canAffordAmount = (cost: number) => coins - cost >= minAllowedCoins;
  const themeSuits = DECK_THEMES[deckTheme]?.suits || (['W', 'E', 'F', 'A'] as CardSuit[]);
  const nonJokerDeckCards = [...fullDeck]
    .filter((c) => !c.isJokerCard && c.suit !== 'JOKER')
    .sort((a, b) => (b.order !== a.order ? b.order - a.order : a.suit.localeCompare(b.suit)));

  const handleReroll = () => {
    if (!canAffordAmount(rerollCost)) return;
    if (onSpendCoins && !onSpendCoins(rerollCost)) return;
    const nextRerollCount = rerollCount + 1;
    const nextFairies = generateShopFairies(currentFairies, 3, allowDuplicateFairies, purchasedFairyIds);
    setRerollCount(nextRerollCount);
    setShopFairies(nextFairies);
    persistOffer({
      fairies: nextFairies,
      contracts: shopContracts,
      purchasedFairyIds,
      purchasedContractIds,
      rerollCount: nextRerollCount
    });
  };

  const handlePurchaseFairy = (fairy: FairyItem) => {
    const scaledCost = scalePrice(fairy.costCoins);
    const isOwned =
      !allowDuplicateFairies &&
      (currentFairies.some((cf) => cf.id === fairy.id || cf.name === fairy.name) ||
        purchasedFairyIds.includes(fairy.id));
    if (isOwned || !canAffordAmount(scaledCost)) return;
    const isHiddenFairy = fairy.specialEffect === 'hidden' || allPurchasedFairiesHidden;
    if (!isHiddenFairy && currentFairies.length >= maxFairies) return;

    const nextPurchasedFairyIds = allowDuplicateFairies
      ? purchasedFairyIds
      : [...purchasedFairyIds, fairy.id];
    if (!allowDuplicateFairies) {
      setPurchasedFairyIds(nextPurchasedFairyIds);
    }
    persistOffer({
      fairies: shopFairies,
      contracts: shopContracts,
      purchasedFairyIds: nextPurchasedFairyIds,
      purchasedContractIds,
      rerollCount
    });
    // Passa scaledCost como priceOverride para não inflar fairy.costCoins no reembolso de venda
    onBuyFairy(fairy, scaledCost);
  };

  const handlePurchaseContract = (contract: ContractItem) => {
    const scaledCost = scalePrice(contract.costCoins);
    if (!canAffordAmount(scaledCost)) return;
    if (
      contract.action.type === 'remove_card' ||
      contract.action.type === 'duplicate_card' ||
      contract.action.type === 'change_card_suit' ||
      contract.action.type === 'shrine_sacrifice_duplicate'
    ) {
      if (contract.action.type === 'remove_card' && fullDeck.length <= 20) return;
      if (contract.action.type === 'change_card_suit') {
        setTargetSuitForService(themeSuits[0]);
      }
      setSelectedDeckCardIds([]);
      setPendingDeckContract(contract);
      return;
    }
    const nextPurchasedContractIds = [...purchasedContractIds, contract.id];
    setPurchasedContractIds(nextPurchasedContractIds);
    persistOffer({
      fairies: shopFairies,
      contracts: shopContracts,
      purchasedFairyIds,
      purchasedContractIds: nextPurchasedContractIds,
      rerollCount
    });
    onBuyContract(contract, undefined, scaledCost);
  };

  const openForgePicker = (kind: CardForgeAction['kind']) => {
    const svc = CARD_FORGE_SERVICES.find((s) => s.kind === kind);
    if (!svc || forgeUsed || !onForgeCard || !canAffordAmount(scalePrice(svc.cost))) return;
    if (kind === 'remove' && fullDeck.length <= 20) return;
    setPendingForgeKind(kind);
    setSelectedForgeCardId(null);
    setForgeTargetSuit(themeSuits[0]);
  };

  const getDestinationLabel = () => {
    if (nextStageTitle) return nextStageTitle;
    if (currentStage === 1) return t(language, 'bazaar.stage2');
    if (currentStage === 2) return t(language, 'bazaar.stage3');
    if (currentFloor < totalFloors) return t(language, 'bazaar.nextFloor', { floor: currentFloor + 1 });
    return t(language, 'bazaar.finishExpedition');
  };

  // =========================================================================
  // RENDERIZADORES COMPARTILHADOS (MOBILE PAISAGEM + DESKTOP)
  // =========================================================================
  const renderFairyCard = (fairy: FairyItem, compact: boolean) => {
    const locFairy = localizeFairy(language, fairy);
    const isAlreadyOwned =
      !allowDuplicateFairies &&
      (currentFairies.some((cf) => cf.id === fairy.id || cf.name === fairy.name) ||
        purchasedFairyIds.includes(fairy.id));
    const isHiddenFairy = fairy.specialEffect === 'hidden' || allPurchasedFairiesHidden;
    const scaledFairyCost = scalePrice(fairy.costCoins);
    const canAfford = canAffordAmount(scaledFairyCost) && !isAlreadyOwned;
    const canEquip = (currentFairies.length < maxFairies || isHiddenFairy) && !isAlreadyOwned;

    const rarityPillClass = isAlreadyOwned
      ? 'bg-slate-900 border-slate-700 text-slate-300'
      : fairy.rarity === 'legendary'
        ? 'bg-amber-950/90 border-amber-400 text-amber-300 shadow-[0_0_12px_rgba(251,191,36,0.6)] animate-pulse'
        : fairy.rarity === 'epic'
          ? 'bg-purple-950/80 border-purple-500 text-purple-300 shadow-[0_0_8px_rgba(168,85,247,0.4)]'
          : fairy.rarity === 'rare'
            ? 'bg-cyan-950/80 border-cyan-500 text-cyan-300'
            : 'bg-slate-950 border-slate-700 text-slate-300';

    const cardFrameClass = isAlreadyOwned
      ? 'bg-slate-950/70 border-slate-800 opacity-50 grayscale cursor-not-allowed'
      : isHiddenFairy
        ? 'bg-gradient-to-b from-cyan-950/40 via-slate-900 to-slate-950 border-cyan-400 shadow-[0_0_20px_rgba(6,182,212,0.4)]'
        : 'bg-gradient-to-b from-slate-900 via-indigo-950/40 to-slate-950 border-indigo-500/60 hover:border-indigo-400';

    return (
      <div
        key={fairy.id}
        className={`${compact ? 'rounded-xl p-2 h-full' : 'rounded-2xl p-3 min-h-[260px] sm:min-h-[290px] shadow-xl hover:-translate-y-1'} border-2 flex flex-col justify-between items-center text-center relative transition-all duration-200 ${cardFrameClass}`}
      >
        <div className={`w-full flex ${compact ? 'items-center justify-center gap-1' : 'flex-col items-center gap-1 mb-2'}`}>
          <span className={`font-pixel text-[10px] px-2 py-0.5 border font-bold uppercase tracking-wider ${compact ? 'rounded' : 'rounded-full'} ${rarityPillClass}`}>
            {isAlreadyOwned ? t(language, 'bazaar.purchased') : translateRarity(language, fairy.rarity)}
          </span>
          {isHiddenFairy && !isAlreadyOwned && (
            <span className="font-pixel text-[10px] px-1.5 py-0.5 rounded bg-cyan-500/20 border border-cyan-400 text-cyan-300 font-black">
              {compact ? '+1 SLOT' : `🌌 ${t(language, 'bazaar.hiddenSlot')}`}
            </span>
          )}
        </div>

        <div className={`relative ${compact ? 'w-12 h-12 rounded-xl border' : 'w-20 h-20 rounded-2xl border-2 mb-2 shadow-inner'} overflow-hidden flex items-center justify-center shrink-0 ${isAlreadyOwned ? 'bg-slate-950 border-slate-800' : isHiddenFairy ? 'bg-sky-950/95 border-sky-300 shadow-[0_0_14px_rgba(125,211,252,0.5)]' : 'bg-slate-950 border-indigo-500/60'}`}>
          {isHiddenFairy && !isAlreadyOwned && <HiddenFairyKiAura />}
          <div className="relative z-10 w-full h-full flex items-center justify-center">
            <ArcaneIcon id={fairy.id} type="fairy" size={compact ? 'lg' : 'xl'} className="w-full h-full" />
          </div>
        </div>

        <h3 className={`font-header font-black leading-tight w-full ${compact ? 'text-[1.05rem]' : 'text-xs sm:text-base tracking-wide mb-1.5'} ${isAlreadyOwned ? 'text-slate-300' : 'text-slate-100'}`}>
          {locFairy.name}
        </h3>

        <p className={`font-body leading-snug px-1 flex-1 ${compact ? 'text-[0.95rem] overflow-y-auto overflow-x-hidden scrollbar-thin' : 'text-xs sm:leading-relaxed mb-3'} ${isAlreadyOwned ? 'text-slate-300' : 'text-slate-200'}`}>
          {formatPositionalDescription(locFairy.description, deckTheme)}
        </p>

        <div className="w-full">
          {isAlreadyOwned ? (
            <div className={`w-full ${compact ? 'py-1 rounded-lg text-[10px]' : 'py-2 px-3 rounded-xl text-xs'} bg-slate-900 border border-slate-700 text-slate-300 font-header font-bold flex items-center justify-center gap-1.5 cursor-not-allowed`}>
              {!compact && <CheckCircle2 className="w-3.5 h-3.5 text-slate-300" aria-hidden="true" />}
              <span>{t(language, 'bazaar.owned')}</span>
            </div>
          ) : (
            <>
              <button
                onClick={() => handlePurchaseFairy(fairy)}
                disabled={!canAfford || !canEquip}
                className={`w-full ${compact ? 'py-1.5 px-2 rounded-lg text-[10px]' : 'py-2 px-3 rounded-xl text-xs shadow-md hover:scale-105 active:scale-95'} font-header font-black flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                  canAfford && canEquip
                    ? 'bg-amber-500 hover:bg-amber-400 text-slate-950 border border-amber-300'
                    : 'bg-slate-900 text-slate-400 border border-slate-700 cursor-not-allowed'
                }`}
              >
                <Coins className={compact ? 'w-3 h-3' : 'w-3.5 h-3.5 text-amber-950'} />
                <span>{!canEquip && compact ? t(language, 'bazaar.fullShort') : `${t(language, 'bazaar.buy')} ($${scaledFairyCost})`}</span>
              </button>
              {!compact && !canEquip && (
                <span className="text-[10px] text-rose-400 font-pixel block mt-1">{t(language, 'bazaar.slotsFull')}</span>
              )}
              {!compact && currentFairies.length >= maxFairies && isHiddenFairy && canAfford && (
                <span className="text-[10px] text-cyan-400 font-pixel font-bold block mt-1 animate-pulse">
                  ✦ {t(language, 'bazaar.createsSlot')}
                </span>
              )}
            </>
          )}
        </div>
      </div>
    );
  };

  const renderContractCard = (contract: ContractItem, compact: boolean) => {
    const locContract = localizeContract(language, contract);
    const isPurchased = purchasedContractIds.includes(contract.id);
    const scaledContractCost = scalePrice(contract.costCoins);
    const canAfford = canAffordAmount(scaledContractCost) && !isPurchased;
    const isSpectral = contract.type === 'special' || contract.type === 'epic';

    return (
      <div
        key={contract.id}
        className={`${compact ? 'rounded-xl p-2.5 h-full' : 'rounded-2xl p-3 min-h-[260px] sm:min-h-[290px] shadow-xl hover:-translate-y-1'} border-2 flex flex-col justify-between items-center text-center relative transition-all duration-200 ${
          isPurchased
            ? 'bg-slate-950/40 border-slate-800 opacity-60'
            : isSpectral
              ? 'bg-gradient-to-b from-purple-950/50 via-slate-900 to-slate-950 border-purple-500 shadow-[0_0_20px_rgba(168,85,247,0.3)]'
              : 'bg-gradient-to-b from-slate-900 via-slate-950 to-slate-950 border-slate-600 hover:border-slate-400'
        }`}
      >
        <div className={compact ? '' : 'w-full flex items-center justify-center mb-2'}>
          <span
            className={`font-pixel text-[10px] px-2 py-0.5 border font-bold uppercase tracking-wider ${compact ? 'rounded' : 'rounded-full'} ${
              isSpectral ? 'bg-purple-950 border-purple-400 text-purple-300' : 'bg-slate-950 border-slate-700 text-slate-400'
            }`}
          >
            {isSpectral ? t(language, 'bazaar.epicContract') : t(language, 'bazaar.commonContract')}
          </span>
        </div>

        <div
          className={`${compact ? 'w-11 h-11 rounded-lg border' : 'w-16 h-16 rounded-2xl p-2 mb-2 border-2 shadow-inner'} flex items-center justify-center shrink-0 ${
            isSpectral ? 'bg-purple-950/80 border-purple-400' : 'bg-slate-950 border-slate-700'
          }`}
        >
          <ArcaneIcon id={contract.id} type="contract" size={compact ? 'md' : 'lg'} />
        </div>

        <h3 className={`font-header font-black text-slate-100 leading-tight w-full ${compact ? 'text-[1.05rem]' : 'text-xs sm:text-base tracking-wide mb-1.5'}`}>
          {locContract.name}
        </h3>

        <p className={`font-body leading-snug px-1 flex-1 ${compact ? 'text-[0.95rem] text-slate-300 overflow-y-auto overflow-x-hidden scrollbar-thin' : 'text-xs text-slate-200 sm:leading-relaxed mb-3'}`}>
          {formatPositionalDescription(locContract.description, deckTheme)}
        </p>

        <div className="w-full">
          {isPurchased ? (
            <div className={`w-full ${compact ? 'py-1.5 rounded-lg text-[10px]' : 'py-2 px-3 rounded-xl text-xs'} bg-purple-950/50 border border-purple-500/50 text-purple-300 font-header font-bold flex items-center justify-center gap-1.5`}>
              {!compact && <CheckCircle2 className="w-3.5 h-3.5 text-purple-400" />}
              <span>{t(language, 'bazaar.signed')}</span>
            </div>
          ) : (
            <button
              onClick={() => handlePurchaseContract(contract)}
              disabled={!canAfford}
              className={`w-full ${compact ? 'py-1.5 px-3 rounded-lg text-[11px]' : 'py-2 px-3 rounded-xl text-xs shadow-md hover:scale-105 active:scale-95'} font-header font-black flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                canAfford
                  ? 'bg-purple-500 hover:bg-purple-400 text-slate-950 border border-purple-300'
                  : 'bg-slate-900 text-slate-400 border border-slate-700 cursor-not-allowed'
              }`}
            >
              <Coins className={compact ? 'w-3 h-3' : 'w-3.5 h-3.5 text-purple-950'} />
              <span>{t(language, 'bazaar.sign')} (${scaledContractCost})</span>
            </button>
          )}
        </div>
      </div>
    );
  };

  const renderForgeButtons = (compact: boolean) => (
    <div
      className={
        compact
          ? 'h-full overflow-y-auto overflow-x-hidden scrollbar-thin grid grid-cols-2 sm:grid-cols-3 gap-2'
          : 'grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-2.5'
      }
    >
      {CARD_FORGE_SERVICES.map((svc) => {
        const scaledSvcCost = scalePrice(svc.cost);
        const disabled =
          forgeUsed ||
          !canAffordAmount(scaledSvcCost) ||
          (svc.kind === 'remove' && fullDeck.length <= 20);
        return (
          <button
            key={svc.kind}
            type="button"
            disabled={disabled}
            onClick={() => openForgePicker(svc.kind)}
            className={`${compact ? 'p-2 gap-1' : 'p-3 gap-2'} min-w-0 overflow-hidden rounded-xl border-2 text-left flex flex-col justify-between transition-all ${
              disabled
                ? 'bg-slate-950/60 border-slate-800 opacity-45 cursor-not-allowed'
                : `${svc.borderClass} hover:brightness-115 cursor-pointer`
            }`}
          >
            <div className="flex items-start justify-between gap-2 w-full min-w-0">
              <span className="ui-label font-black leading-snug break-words min-w-0 flex-1">
                {t(language, svc.labelKey)}
              </span>
              <span className="ui-num text-amber-300 shrink-0">${scaledSvcCost}</span>
            </div>
            <span className="ui-body text-slate-300 leading-snug break-words">
              {translateGameMechanicText(language, svc.desc)}
            </span>
          </button>
        );
      })}
    </div>
  );

  const renderEquippedSlot = (idx: number, compact: boolean) => {
    const f = currentFairies[idx];
    const isHidden = f?.specialEffect === 'hidden';
    const badge = f ? getFairyCounterBadge(f) : null;
    const sellValue = f ? Math.max(1, Math.floor(f.costCoins / 2)) : 0;

    return (
      <div
        key={idx}
        title={
          f
            ? `${f.name}${isHidden ? ' [Hidden: Slot Extra]' : ''}: ${formatPositionalDescription(f.description, deckTheme)}`
            : undefined
        }
        className={`${
          compact
            ? 'p-1.5 rounded-xl'
            : 'p-2.5 rounded-2xl min-h-[9.5rem] sm:min-h-[10.5rem] w-full sm:w-auto sm:flex-1 sm:min-w-[10.5rem] shadow-md'
        } border-2 flex flex-col justify-between transition-all relative overflow-hidden ${
          f
            ? isHidden
              ? 'bg-gradient-to-b from-sky-950/90 via-slate-900 to-slate-950 border-sky-300/90 shadow-[0_0_16px_rgba(125,211,252,0.35)]'
              : 'bg-gradient-to-b from-indigo-950/90 to-slate-950 border-indigo-400'
            : 'bg-slate-950/60 border-dashed border-slate-700 items-center justify-center text-slate-400'
        }`}
      >
        {f ? (
          <>
            <div className={`flex ${compact ? 'items-center' : 'items-start'} justify-between gap-1 z-10`}>
              <div className="flex items-center gap-1 min-w-0">
                {compact && <span className="font-pixel text-[10px] text-amber-400 shrink-0">#{idx + 1}</span>}
                <div
                  className={`relative overflow-hidden flex items-center justify-center shrink-0 ${
                    compact
                      ? `w-7 h-7 rounded ${isHidden ? 'bg-sky-950 border border-sky-300/90' : ''}`
                      : `w-9 h-9 rounded-lg border ${
                          isHidden ? 'bg-sky-950 border-sky-300/90 shadow-[0_0_10px_rgba(125,211,252,0.45)]' : 'bg-indigo-950 border-indigo-400'
                        }`
                  }`}
                >
                  {isHidden && <HiddenFairyKiAura />}
                  <div className="relative z-10 w-full h-full flex items-center justify-center">
                    <ArcaneIcon id={f.id} type="fairy" size={compact ? 'sm' : 'md'} className={compact ? undefined : 'w-full h-full'} />
                  </div>
                </div>
                {compact && (
                  <span className="font-header font-bold text-[1rem] text-slate-100 truncate">{f.name}</span>
                )}
              </div>
              <div className="flex items-center gap-1 shrink-0">
                {!compact && (
                  <span className="font-pixel text-[10px] px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-400/40 font-bold uppercase">
                    {f.effect?.xBurstMultiplier
                      ? `x${f.effect.xBurstMultiplier} BURST`
                      : f.effect?.burstBonus
                        ? `+${f.effect.burstBonus} BURST`
                        : f.effect?.damageBonus
                          ? `+${f.effect.damageBonus} DANO`
                          : f.rarity}
                  </span>
                )}
                {onSellFairy && (
                  <button
                    onClick={() => onSellFairy(f, idx)}
                    title={`Vender por $${sellValue}`}
                    className="px-1.5 py-0.5 rounded bg-rose-950/90 hover:bg-rose-900 border border-rose-500 text-rose-300 font-pixel text-[10px] flex items-center gap-0.5 cursor-pointer transition-colors"
                  >
                    {!compact && <Trash2 className="w-2.5 h-2.5" />}
                    <span>+${sellValue}</span>
                  </button>
                )}
              </div>
            </div>

            <div className={`z-10 ${compact ? 'my-0.5' : 'mt-1'} flex-1 min-h-0 flex flex-col`}>
              {!compact && (
                <div className="flex items-center gap-1 shrink-0">
                  <span className="font-pixel text-[10px] text-amber-400">#{idx + 1}</span>
                  <span className="font-header font-bold text-xs sm:text-sm text-slate-100 truncate">{f.name}</span>
                </div>
              )}
              <p className={`${compact ? 'text-[0.9rem]' : 'text-xs mt-0.5'} text-slate-200 font-body leading-snug overflow-y-auto overflow-x-hidden scrollbar-thin`}>
                {formatPositionalDescription(f.description, deckTheme)}
              </p>
            </div>

            {badge && (
              <div className={`font-pixel text-[10px] px-1 py-0.5 rounded border text-center font-bold truncate ${badge.color}`}>
                {badge.text}
              </div>
            )}

            {isHidden && (
              <div className={`mt-1 ui-label px-1.5 py-0.5 rounded border text-center bg-cyan-950/85 border-cyan-400/80 text-cyan-200 ${compact ? 'leading-tight' : ''}`}>
                Hidden: Slot Extra
              </div>
            )}
          </>
        ) : compact ? (
          <span className="font-pixel text-[10px]">SLOT #{idx + 1} VAZIO</span>
        ) : (
          <div className="flex flex-col items-center gap-1 text-[11px] font-pixel text-slate-400">
            <span>SLOT #{idx + 1}</span>
            <span className="text-[10px] text-slate-400">Vazio</span>
          </div>
        )}
      </div>
    );
  };

  const renderCardForgePickerModal = () => {
    if (!pendingForgeKind || !onForgeCard) return null;
    const svc = CARD_FORGE_SERVICES.find((s) => s.kind === pendingForgeKind);
    if (!svc) return null;
    const scaledForgeCost = scalePrice(svc.cost);
    const isTransmute = pendingForgeKind === 'transmute';
    const canConfirm = Boolean(selectedForgeCardId) && (!isTransmute || Boolean(forgeTargetSuit));

    return (
      <div className="fixed inset-0 z-[80] flex items-center justify-center bg-slate-950/92 backdrop-blur-md p-2 sm:p-4 select-none">
        <div className="game-bevel w-full max-w-4xl max-h-[calc(var(--app-height,100svh)*0.9)] border-2 border-amber-400 p-3 sm:p-5 flex flex-col gap-3 overflow-y-auto overflow-x-hidden scrollbar-thin">
          <div className="flex items-center justify-between gap-2 border-b border-slate-800 pb-2.5">
            <div>
              <h3 className="ui-title text-amber-300">
                {t(language, svc.labelKey)} (${scaledForgeCost})
              </h3>
              <p className="ui-body text-slate-300">{translateGameMechanicText(language, svc.desc)}</p>
            </div>
            <button
              type="button"
              onClick={() => setPendingForgeKind(null)}
              className="px-3 py-1.5 bg-slate-900 hover:bg-rose-950 border border-slate-700 text-slate-200 ui-label cursor-pointer"
            >
              CANCELAR
            </button>
          </div>

          {isTransmute && (
            <div className="flex items-center gap-2 flex-wrap bg-slate-900/80 border border-slate-800 p-2">
              <span className="ui-label text-emerald-300">NOVO NAIPE:</span>
              {themeSuits.map((suit) => (
                <button
                  key={suit}
                  type="button"
                  onClick={() => setForgeTargetSuit(suit)}
                  className={`px-2.5 py-1 border-2 ui-label flex items-center gap-1.5 cursor-pointer ${
                    forgeTargetSuit === suit
                      ? 'bg-emerald-500 text-slate-950 border-emerald-200 font-black'
                      : 'bg-slate-950 text-slate-200 border-slate-700 hover:border-emerald-400'
                  }`}
                >
                  <SuitIcon suit={suit} size={14} />
                  <span>{SUIT_DEFINITIONS[suit]?.name || suit}</span>
                </button>
              ))}
            </div>
          )}

          <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-2 py-1">
            {nonJokerDeckCards.map((card) => {
              const selected = selectedForgeCardId === card.id;
              return (
                <button
                  key={card.id}
                  type="button"
                  onClick={() => setSelectedForgeCardId(card.id)}
                  className={`p-1 border-2 transition-transform cursor-pointer flex justify-center ${
                    selected ? 'border-amber-300 bg-amber-950/50 scale-105' : 'border-transparent hover:border-slate-600'
                  }`}
                >
                  <CardView card={card} isSelected={selected} selectionOrder={null} disabled={false} compact />
                </button>
              );
            })}
          </div>

          <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-800">
            <button
              type="button"
              disabled={!canConfirm}
              onClick={() => {
                if (!selectedForgeCardId) return;
                setForgeUsed(true);
                persistOffer({
                  fairies: shopFairies,
                  contracts: shopContracts,
                  purchasedFairyIds,
                  purchasedContractIds,
                  rerollCount,
                  forgeUsed: true
                });
                onForgeCard({
                  kind: pendingForgeKind,
                  cardId: selectedForgeCardId,
                  cost: scaledForgeCost,
                  newSuit: isTransmute ? forgeTargetSuit || themeSuits[0] : undefined
                });
                setPendingForgeKind(null);
                setSelectedForgeCardId(null);
              }}
              className={`px-4 py-2 border-2 ui-label font-black cursor-pointer ${
                canConfirm
                  ? 'arcade-btn bg-amber-500 hover:bg-amber-400 border-amber-200 text-slate-950'
                  : 'bg-slate-900 border-slate-700 text-slate-500 cursor-not-allowed'
              }`}
            >
              {language === 'en-US' ? `CONFIRM FORGE ($${scaledForgeCost})` : `CONFIRMAR FORJA ($${scaledForgeCost})`}
            </button>
          </div>
        </div>
      </div>
    );
  };

  const renderDeckContractPickerModal = () => {
    if (!pendingDeckContract) return null;
    const isRemove = pendingDeckContract.action.type === 'remove_card';
    const isSuit = pendingDeckContract.action.type === 'change_card_suit';
    const isShrineDup = pendingDeckContract.action.type === 'shrine_sacrifice_duplicate';
    const scaledCost = scalePrice(pendingDeckContract.costCoins);
    const maxAllowedByDeck = isRemove ? Math.max(0, fullDeck.length - 20) : isShrineDup ? 2 : 3;
    const maxSelectable = Math.min(isShrineDup ? 2 : 3, maxAllowedByDeck);

    const toggleCard = (id: string) => {
      setSelectedDeckCardIds((prev) => {
        if (prev.includes(id)) return prev.filter((item) => item !== id);
        if (prev.length >= maxSelectable) return prev;
        return [...prev, id];
      });
    };

    const confirmDeckContract = () => {
      if (selectedDeckCardIds.length === 0) return;
      onBuyContract(
        pendingDeckContract,
        { cardIds: selectedDeckCardIds, newSuit: targetSuitForService || undefined },
        scaledCost
      );
      const nextPurchasedContractIds = [...purchasedContractIds, pendingDeckContract.id];
      setPurchasedContractIds(nextPurchasedContractIds);
      persistOffer({
        fairies: shopFairies,
        contracts: shopContracts,
        purchasedFairyIds,
        purchasedContractIds: nextPurchasedContractIds,
        rerollCount
      });
      setSelectedDeckCardIds([]);
      setPendingDeckContract(null);
    };

    return (
      <div
        role="dialog"
        aria-modal="true"
        onClick={() => {
          setSelectedDeckCardIds([]);
          setPendingDeckContract(null);
        }}
        className="fixed inset-0 z-[75] flex items-center justify-center bg-slate-950/90 backdrop-blur-sm p-2 sm:p-3"
      >
        <div
          onClick={(e) => e.stopPropagation()}
          className="game-bevel w-full max-w-4xl max-h-[calc(var(--app-height,100svh)*0.92)] flex flex-col border-2 border-amber-400 p-3 sm:p-4 gap-2.5 overflow-hidden"
        >
          <div className="flex items-center justify-between gap-2 border-b border-slate-800 pb-2 shrink-0">
            <div className="min-w-0">
              <h3 className="ui-title text-amber-300 truncate">
                {pendingDeckContract.name.toUpperCase()} (${scaledCost})
              </h3>
              <p className="ui-label text-slate-300">
                {isShrineDup
                  ? `ESCOLHA ATÉ 2 CARTAS PARA DUPLICAR (-25% HP ATUAL): ${selectedDeckCardIds.length}/${maxSelectable}`
                  : `SELECIONE ATÉ ${maxSelectable} CARTA(S): ${selectedDeckCardIds.length}/${maxSelectable}`}
              </p>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                disabled={selectedDeckCardIds.length === 0 || (isSuit && !targetSuitForService)}
                onClick={confirmDeckContract}
                className="px-3 py-1 bg-amber-500 hover:bg-amber-400 disabled:opacity-45 text-slate-950 border border-amber-200 ui-label font-black cursor-pointer"
              >
                CONFIRMAR ({selectedDeckCardIds.length}/{maxSelectable})
              </button>
              <button
                type="button"
                onClick={() => {
                  setSelectedDeckCardIds([]);
                  setPendingDeckContract(null);
                }}
                className="px-2.5 py-1 bg-slate-900 border border-slate-700 text-slate-300 ui-label cursor-pointer"
              >
                FECHAR
              </button>
            </div>
          </div>

          {isSuit && (
            <div className="flex items-center gap-2 flex-wrap shrink-0">
              <span className="ui-label text-slate-300">NOVO NAIPE:</span>
              {themeSuits.map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setTargetSuitForService(st)}
                  className={`px-2.5 py-1 border ui-label flex items-center gap-1.5 cursor-pointer ${
                    targetSuitForService === st
                      ? 'bg-amber-500 text-slate-950 border-amber-200 font-black'
                      : 'bg-slate-900 text-slate-200 border-slate-700'
                  }`}
                >
                  <SuitIcon suit={st} size={12} />
                  <span>{SUIT_DEFINITIONS[st]?.name || st}</span>
                </button>
              ))}
            </div>
          )}

          <div className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden scrollbar-thin grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-2 p-1">
            {nonJokerDeckCards.map((c) => {
              const selIdx = selectedDeckCardIds.indexOf(c.id);
              const isSelected = selIdx !== -1;
              return (
                <div key={c.id} className="flex justify-center">
                  <CardView
                    card={c}
                    isSelected={isSelected}
                    selectionOrder={isSelected ? selIdx + 1 : null}
                    compact={true}
                    disableTooltip={true}
                    onClick={() => toggleCard(c.id)}
                  />
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  };

  if (isMobileLandscape) {
    return (
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Bazar da Aventura"
        className="fixed inset-0 z-50 flex items-center justify-center p-1.5 bg-slate-950/95 backdrop-blur-md animate-fade-in select-none"
      >
        <div className="w-full max-w-5xl h-[calc(var(--app-height,100svh)*0.96)] bg-gradient-to-b from-[#101b2b] via-[#09101d] to-[#040810] border-2 border-amber-500/90 rounded-xl p-2 flex flex-col shadow-[0_0_40px_rgba(245,158,11,0.25)] relative overflow-hidden">
          <div className="flex items-center justify-between gap-2 pb-1.5 border-b border-slate-800 shrink-0">
            <div className="flex items-center gap-1.5 shrink-0">
              <span
                onClick={handleBazaarEmblemTap}
                className={`text-base transition-transform ${bazaarBellPulse ? 'scale-125' : ''}`}
              >
                ⛺
              </span>
              <div className="leading-none">
                <h1 className="font-header font-black text-xs text-amber-300 tracking-wide">BAZAR</h1>
                <span className="font-pixel text-[10px] text-amber-400/80">
                  F{currentStage}/3 - A{currentFloor}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-1 bg-slate-950/90 border border-slate-800 p-0.5 rounded-lg">
              {(
                [
                  { id: 'fairies', label: `🧚 FADAS (${shopFairies.length})`, activeClass: 'bg-indigo-600 text-white shadow' },
                  { id: 'contracts', label: `📜 CONTRATOS (${shopContracts.length})`, activeClass: 'bg-purple-600 text-white shadow' },
                  ...(onForgeCard && !academyGuide
                    ? [{ id: 'forge' as const, label: '🔥 FORJA', activeClass: 'bg-rose-600 text-white shadow' }]
                    : []),
                  { id: 'equipped', label: `🎒 EQUIPADAS (${currentFairies.length}/${maxFairies})`, activeClass: 'bg-amber-500 text-slate-950 font-black shadow' }
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setMobileTab(tab.id)}
                  className={`px-2 py-1 rounded-md font-pixel text-[10px] font-bold cursor-pointer transition-all ${
                    mobileTab === tab.id ? tab.activeClass : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <div className="flex items-center gap-1 px-2 py-1 rounded-lg bg-amber-950/90 border border-amber-400 text-amber-300">
                <Coins className="w-3.5 h-3.5 text-amber-400" />
                <span className="font-header font-black text-sm leading-none">${coins}</span>
              </div>
              {mobileTab === 'fairies' && !academyGuide && (
                <button
                  onClick={handleReroll}
                  disabled={!canAffordAmount(rerollCost)}
                  className={`px-2 py-1 rounded-lg font-header font-black text-[10px] flex items-center gap-1 cursor-pointer ${
                    canAffordAmount(rerollCost)
                      ? 'bg-amber-500 text-slate-950 border border-amber-300'
                      : 'bg-slate-900 text-slate-400 border border-slate-700 cursor-not-allowed'
                  }`}
                >
                  <RefreshCw className="w-3 h-3" />
                  <span>${rerollCost}</span>
                </button>
              )}
              <button
                onClick={onNextFloor}
                disabled={academyGuide ? !academyGuide.canProceed : false}
                className="px-2.5 py-1 rounded-lg bg-emerald-500 hover:bg-emerald-400 disabled:opacity-45 disabled:cursor-not-allowed text-slate-950 font-header font-black text-[10px] flex items-center gap-1 border border-emerald-200 cursor-pointer shrink-0"
              >
                <span>{academyGuide?.proceedLabel || 'AVANÇAR'}</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            </div>
          </div>

          {academyGuide && (
            <div className="my-1 px-2.5 py-1 bg-emerald-950/60 border border-emerald-400/70 ui-label text-emerald-200 shrink-0 truncate">
              {academyGuide.message}
            </div>
          )}

          <div className="flex-1 min-h-0 pt-2 overflow-hidden">
            {mobileTab === 'fairies' && (
              <div className="grid grid-cols-3 gap-2 h-full">{shopFairies.map((f) => renderFairyCard(f, true))}</div>
            )}
            {mobileTab === 'contracts' && (
              <div className="grid grid-cols-2 gap-3 h-full">{shopContracts.map((c) => renderContractCard(c, true))}</div>
            )}
            {mobileTab === 'forge' && onForgeCard && renderForgeButtons(true)}
            {mobileTab === 'equipped' && (
              <div className="grid grid-cols-3 gap-1.5 h-full overflow-y-auto overflow-x-hidden scrollbar-thin pr-0.5">
                {Array.from({ length: maxFairies }).map((_, idx) => renderEquippedSlot(idx, true))}
              </div>
            )}
          </div>
        </div>
        {renderDeckContractPickerModal()}
        {renderCardForgePickerModal()}
      </div>
    );
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Bazar da Aventura"
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-950/92 backdrop-blur-md animate-fade-in select-none overflow-hidden"
    >
      <div className="w-full max-w-6xl max-h-[calc(var(--app-height,100svh)*0.95)] bg-gradient-to-b from-[#101b2b] via-[#09101d] to-[#040810] border-4 border-amber-500/90 rounded-3xl p-3 sm:p-5 flex flex-col shadow-[0_0_60px_rgba(245,158,11,0.25)] relative overflow-y-auto overflow-x-hidden scrollbar-thin my-auto">
        <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-transparent via-amber-400 to-transparent" />

        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pb-3 border-b-2 border-slate-800/80 shrink-0">
          <div className="flex items-center gap-3">
            <div
              onClick={handleBazaarEmblemTap}
              className={`w-12 h-12 rounded-2xl bg-gradient-to-br from-amber-500 to-orange-600 border-2 border-amber-300 flex items-center justify-center text-2xl shadow-[0_0_15px_rgba(245,158,11,0.5)] shrink-0 transition-transform ${
                bazaarBellPulse ? 'scale-110 ring-2 ring-amber-200' : ''
              }`}
            >
              ⛺
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="font-header font-black text-xl sm:text-2xl text-amber-300 tracking-wider drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]">
                  {t(language, 'bazaar.title')}
                </h1>
                <span className="ui-label bg-amber-950/90 border border-amber-400 text-amber-300 px-2.5 py-0.5 rounded-full uppercase shadow">
                  {t(language, 'bazaar.floorStage', { floor: currentFloor, stage: currentStage })}
                </span>
                {priceMultiplier > 1 && (
                  <span className="ui-label bg-rose-950/90 border border-rose-400 text-rose-200 px-2 py-0.5">
                    {t(language, 'bazaar.riskTax', { pct: Math.round((priceMultiplier - 1) * 100) })}
                  </span>
                )}
              </div>
              <p className="ui-body text-slate-400">
                {t(language, 'bazaar.subtitle')}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-end">
            <div className="flex items-center gap-2 px-4 py-2 rounded-2xl bg-amber-950/80 border-2 border-amber-400 shadow-[0_0_15px_rgba(245,158,11,0.3)]">
              <Coins className="w-5 h-5 text-amber-400 animate-pulse" />
              <div className="flex flex-col leading-none">
                <span className="ui-label text-amber-400/80 uppercase">{t(language, 'bazaar.runGold')}</span>
                <span className="font-header font-black text-2xl text-amber-300 drop-shadow">${coins}</span>
              </div>
            </div>

            <button
              onClick={onNextFloor}
              disabled={academyGuide ? !academyGuide.canProceed : false}
              className="arcade-btn px-5 py-3 rounded-2xl bg-gradient-to-r from-emerald-500 via-teal-500 to-emerald-400 hover:brightness-110 disabled:opacity-45 disabled:cursor-not-allowed text-slate-950 font-header font-black text-xs sm:text-sm tracking-wider flex items-center gap-2 shadow-[0_0_20px_rgba(16,185,129,0.4)] border-2 border-emerald-200 cursor-pointer transition-transform hover:scale-105 active:scale-95"
            >
              <span>{academyGuide?.proceedLabel || getDestinationLabel()}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {academyGuide && (
          <div className="mt-2 px-3 py-2 bg-emerald-950/60 border border-emerald-400/70 ui-body text-emerald-100 shrink-0">
            <strong className="text-emerald-300">Professora Alice:</strong> {academyGuide.message}
          </div>
        )}

        <div className="py-2.5 border-b-2 border-slate-800/80 shrink-0">
          <div className="flex items-center justify-between pb-1.5 px-1">
            <span className="ui-label text-amber-300 font-bold">
              🧚 {t(language, 'bazaar.equippedFairies', { count: currentFairies.length, max: maxFairies })}
            </span>
            <span className="ui-label text-slate-400">✦ {t(language, 'bazaar.leftToRight')}</span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2 pb-1">
            {Array.from({ length: maxFairies }).map((_, idx) => renderEquippedSlot(idx, false))}
          </div>
        </div>

        <div className="py-3 space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
            <div className="lg:col-span-7 flex flex-col justify-start rounded-3xl bg-slate-950/60 border-2 border-indigo-900/60 p-3 sm:p-4 shadow-inner">
              <div className="flex items-center justify-between pb-2 mb-3 border-b border-indigo-950 shrink-0">
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-indigo-500 shadow-[0_0_8px_rgba(99,102,241,0.8)]" />
                  <span className="font-header font-black text-sm text-indigo-300 tracking-wider uppercase">
                    {t(language, 'bazaar.fairiesForSale')}
                  </span>
                </div>
                <button
                  onClick={handleReroll}
                  disabled={!canAffordAmount(rerollCost)}
                  className={`px-3 py-1.5 rounded-xl font-header font-black text-xs flex items-center gap-1.5 transition-all shadow-md cursor-pointer ${
                    canAffordAmount(rerollCost)
                      ? 'bg-gradient-to-r from-amber-500 to-orange-500 hover:brightness-110 text-slate-950 border border-amber-300 hover:scale-105 active:scale-95'
                      : 'bg-slate-900 border border-slate-700 text-slate-400 cursor-not-allowed'
                  }`}
                  title={t(language, 'bazaar.reroll', { cost: rerollCost })}
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>{t(language, 'bazaar.reroll', { cost: rerollCost })}</span>
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 flex-1 items-stretch">
                {shopFairies.map((f) => renderFairyCard(f, false))}
              </div>
            </div>

            <div className="lg:col-span-5 flex flex-col justify-start rounded-3xl bg-slate-950/60 border-2 border-purple-900/60 p-3 sm:p-4 shadow-inner">
              <div className="flex items-center justify-between pb-2 mb-3 border-b border-purple-950 shrink-0">
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-purple-500 shadow-[0_0_8px_rgba(168,85,247,0.8)]" />
                  <span className="font-header font-black text-sm text-purple-300 tracking-wider uppercase">
                    {t(language, 'bazaar.contractsFixed')}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 flex-1 items-stretch">
                {shopContracts.map((c) => renderContractCard(c, false))}
              </div>
            </div>
          </div>

          {onForgeCard && !academyGuide && (
            <div className="rounded-3xl bg-slate-950/60 border-2 border-amber-900/60 p-3 sm:p-4 shadow-inner space-y-3">
              <div className="flex items-center justify-between gap-2 flex-wrap border-b border-slate-800/90 pb-2">
                <div className="flex items-center gap-2">
                  <Flame className="w-4 h-4 text-amber-400 shrink-0" aria-hidden="true" />
                  <span className="ui-subtitle text-amber-300">{t(language, 'forge.title')}</span>
                </div>
                <span className="ui-label text-slate-400">
                  {forgeUsed ? t(language, 'forge.used') : t(language, 'forge.subtitle')}
                </span>
              </div>
              {renderForgeButtons(false)}
            </div>
          )}
        </div>
      </div>

      {renderDeckContractPickerModal()}
      {renderCardForgePickerModal()}
    </div>
  );
};
