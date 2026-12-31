import React, { useState, useRef, useEffect } from 'react';
import { CardSkinId, CareerStats, CastStyleId, CharacterState, GrimoireItem, PortraitFrameId, TournamentDifficulty } from '../types';
import { BestHitHallOfFameCard } from './BestHitHallOfFameCard';
import type { AppLanguage } from '../i18n/translations';
import { translateDeckTheme, translateHandCategory, translateRankTitle, translateRarity } from '../i18n/translations';
import { localizeAchievement, localizeGrimoire, localizeTitle } from '../i18n/localize';
import { AvatarConfig } from '../data/avatars';
import {
  ALL_EASTER_EGGS,
  CAST_STYLES,
  CosmeticUnlockContext,
  PORTRAIT_FRAMES
} from '../data/cosmeticsAndEasterEggs';
import { getAchievementSummary } from '../data/achievementRegistry';
import {
  getAchievementPrestigeTier,
  getAllCatalogTitles,
  getMageRankPrestigeTier,
  getPrestigeTierStyle,
  getTitleMetadata
} from '../utils/tierRarity';
import { TitleBadge, TitleEmblemSvg } from './TitleBadge';
import { PokerHandCategory } from '../types';
import { MAGE_RANKS } from '../data/mageRanks';
import { AvatarMage } from './AvatarMage';
import { AvatarCustomizerModal } from './AvatarCustomizerModal';
import { GRIMOIRES } from '../data/equipment';
import { sounds } from '../audio/soundSystem';
import { ArcaneIcon } from './ArcaneIcon';
import { CosmeticPreviewThumbnail } from './CosmeticPreviewThumbnail';
import { GrimoireSlot } from './InventorySlot';
import { SuitIcon } from './SuitIcon';
import { CARD_SKINS, getItemFullTypeLabel, isCardSkinUnlocked, RARITY_STYLES } from '../utils/equipmentStyle';
import { exportUserDataJson, importUserDataJson } from '../utils/storage';
import { formatGameNumber } from '../utils/numberFormat';
import { getGrimoireSuitBadge } from '../utils/deck';
import { getGrimoireStats } from '../utils/combatHelpers';
import { useMobileLandscape } from '../hooks/useMobileLandscape';
import {
  ArrowLeft,
  BookOpen,
  Palette,
  Check,
  RotateCcw,
  Unlock,
  Lock,
  Trophy,
  Sparkles,
  Download,
  Upload,
  Copy
} from 'lucide-react';

interface CharacterScreenProps {
  player: CharacterState;
  onEquipGrimoire: (grimoire: GrimoireItem) => void;
  isGrimoireLocked?: boolean;
  onBlockedGrimoireSwap?: () => void;
  onBack: () => void;
  onUpdateCharacter?: (name: string, config: AvatarConfig) => void;
  onSelectTitle?: (title: string) => void;
  onResetProgress?: () => void;
  onUnlockAll?: () => void;
  clearedDungeonIds?: string[];
  clearedTournamentDifficulties?: TournamentDifficulty[];
  careerStats?: CareerStats;
  activeCardSkin?: CardSkinId;
  onSelectCardSkin?: (skinId: CardSkinId) => void;
  discoveredEasterEggs?: string[];
  onDiscoverEasterEgg?: (eggId: string) => void;
  discoveredMonsterIds?: string[];
  discoveredHandCategories?: PokerHandCategory[];
  completedMissionIds?: string[];
  claimedMissionIds?: string[];
  tutorialCompletedStages?: number[];
  completedPuzzleIds?: string[];
  activePortraitFrame?: PortraitFrameId;
  onSelectPortraitFrame?: (frameId: PortraitFrameId) => void;
  activeCastStyle?: CastStyleId;
  onSelectCastStyle?: (styleId: CastStyleId) => void;
  language?: AppLanguage;
}

const getGrimoireThemeIconSuit = (theme: GrimoireItem['deckTheme']): 'ELFICO' | 'S' | 'L' | 'V' => {
  switch (theme) {
    case 'sombrio':
      return 'S';
    case 'iluminado':
      return 'L';
    case 'vazio':
      return 'V';
    case 'elfico':
    default:
      return 'ELFICO';
  }
};

const INNATE_SUIT_RULE_TEXT: Partial<Record<GrimoireItem['deckTheme'], string>> = {
  sombrio:
    'Pacto do Eco Sombrio: Todas as cartas do Naipe Sombrio adicionam permanentemente +6 ao Dano base dos feitiços.',
  vazio:
    'Pacto do Eco do Vazio: Todas as mãos jogadas do Naipe Vazio aumentam permanentemente em +1 o Burst base dos feitiços.',
  iluminado:
    'Pacto da Centelha Luminosa: Ao conjurar feitiços do Naipe Luz, soma toda a sua quantidade de Escudo atual ao Dano do feitiço no momento do lançamento.'
};

interface GrimoireDetailsCardProps {
  grimoire: GrimoireItem;
  language?: AppLanguage;
  onClose?: () => void;
  className?: string;
}

const GrimoireDetailsCard: React.FC<GrimoireDetailsCardProps> = ({
  grimoire,
  language = 'pt-BR',
  onClose,
  className = ''
}) => {
  const rarityStyle = RARITY_STYLES[grimoire.rarity] || RARITY_STYLES.common;
  const suitData = getGrimoireSuitBadge(grimoire);
  const stats = getGrimoireStats(grimoire);
  const innateRule = INNATE_SUIT_RULE_TEXT[grimoire.deckTheme];
  const locGrimoire = localizeGrimoire(language, grimoire);
  const locRarity = translateRarity(language, grimoire.rarity);
  const locDeckTheme = translateDeckTheme(language, grimoire.deckTheme);

  return (
    <div
      className={`game-bevel w-full max-w-md border-2 ${rarityStyle.border} p-4 space-y-3 ${className}`}
    >
      <div className="flex items-start justify-between gap-2 border-b border-slate-800 pb-2.5">
        <div className="flex items-center gap-3 min-w-0">
          <div className="p-2 bg-slate-950 border border-amber-500/60 shrink-0">
            <ArcaneIcon id={grimoire.id} type="grimoire" size="lg" />
          </div>
          <div className="min-w-0">
            <h3 className="ui-title text-amber-300 leading-snug">{locGrimoire.name}</h3>
            <div className="flex items-center gap-1.5 ui-label mt-1 flex-wrap">
              <span className={`px-1.5 py-0.5 border ${rarityStyle.bg} ${rarityStyle.border}`}>
                {locRarity.toUpperCase()}
              </span>
              <span className={`font-bold flex items-center gap-1 ${suitData.color}`}>
                <SuitIcon suit={getGrimoireThemeIconSuit(grimoire.deckTheme)} size={12} />
                <span>{locDeckTheme}</span>
              </span>
            </div>
          </div>
        </div>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className="px-2.5 py-1 bg-slate-900 border border-slate-700 hover:border-rose-400 text-slate-300 ui-label cursor-pointer shrink-0"
          >
            FECHAR
          </button>
        )}
      </div>

      <p className="ui-body text-slate-200 bg-slate-950/75 border border-slate-800 p-2.5">
        {locGrimoire.description}
      </p>

      {innateRule && (
        <div className="p-2 bg-purple-950/50 border border-purple-500/60 text-purple-200 ui-body">
          <span className="ui-label text-purple-300 block">REGRA DO NAIPE (CONTRATO INATO):</span>
          {innateRule}
        </div>
      )}

      <div className="grid grid-cols-2 gap-2">
        <div className="p-2 bg-slate-950/90 border border-slate-800 flex items-center justify-between">
          <span className="ui-label text-slate-400">MÃO MÁX:</span>
          <span className="ui-num text-amber-300">{grimoire.maxHandAllowed}</span>
        </div>
        <div className="p-2 bg-slate-950/90 border border-slate-800 flex items-center justify-between">
          <span className="ui-label text-slate-400">JOKERS:</span>
          <span className="ui-num text-purple-300">+{grimoire.jokersAdded}</span>
        </div>
        <div className="p-2 bg-slate-950/90 border border-slate-800 flex items-center justify-between">
          <span className="ui-label text-slate-400">MÃOS:</span>
          <span className="ui-num text-cyan-300">{stats.maxSpells}</span>
        </div>
        <div className="p-2 bg-slate-950/90 border border-slate-800 flex items-center justify-between">
          <span className="ui-label text-slate-400">DESCARTES:</span>
          <span className="ui-num text-teal-300">{stats.discards}</span>
        </div>
      </div>

      {locGrimoire.lore && (
        <p className="ui-body text-slate-400 italic border-t border-slate-800 pt-2">
          "{locGrimoire.lore}"
        </p>
      )}
    </div>
  );
};

export const CharacterScreen: React.FC<CharacterScreenProps> = ({
  player,
  onEquipGrimoire,
  isGrimoireLocked = false,
  onBlockedGrimoireSwap,
  onBack,
  onUpdateCharacter,
  onSelectTitle,
  onResetProgress,
  onUnlockAll,
  clearedDungeonIds = [],
  clearedTournamentDifficulties = [],
  careerStats,
  activeCardSkin = 'classic',
  onSelectCardSkin,
  discoveredEasterEggs = [],
  onDiscoverEasterEgg,
  discoveredMonsterIds = [],
  discoveredHandCategories = [],
  completedMissionIds = [],
  claimedMissionIds = [],
  tutorialCompletedStages = [],
  completedPuzzleIds = [],
  activePortraitFrame = 'classic',
  onSelectPortraitFrame,
  activeCastStyle = 'standard',
  onSelectCastStyle,
  language = 'pt-BR'
}) => {
  const unlockContext: CosmeticUnlockContext = {
    clearedDungeonIds,
    clearedTournamentDifficulties,
    discoveredEasterEggs,
    bestEndlessFloor: careerStats?.bestEndlessFloor || 0,
    playerRank: player.mageRank,
    claimedMissionIds
  };
  const isMobileLandscape = useMobileLandscape();
  const [rightTab, setRightTab] = useState<'grimoires' | 'equipables' | 'titles' | 'career'>('grimoires');
  const [titleTierFilter, setTitleTierFilter] = useState<'all' | 'bronze' | 'ouro' | 'platina' | 'diamante'>('all');
  const [isCustomizerOpen, setIsCustomizerOpen] = useState(false);
  const [isGrimoireDetailsOpen, setIsGrimoireDetailsOpen] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [isImportOpen, setIsImportOpen] = useState(false);
  const [importText, setImportText] = useState('');
  const [backupFeedback, setBackupFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const importFileInputRef = useRef<HTMLInputElement>(null);
  const equipped = player.equippedGrimoire || GRIMOIRES[0];
  const [selectedGrimoire, setSelectedGrimoire] = useState<GrimoireItem>(equipped);
  const [isDraggingGrimoire, setIsDraggingGrimoire] = useState(false);
  const [isDragOverEquip, setIsDragOverEquip] = useState(false);
  const [rankTapCount, setRankTapCount] = useState(0);
  const [rankShimmer, setRankShimmer] = useState(false);

  const handleRankSecretTap = () => {
    if (!onDiscoverEasterEgg) return;
    const next = rankTapCount + 1;
    if (next >= 5) {
      setRankTapCount(0);
      setRankShimmer(true);
      sounds.playEasterEggSfx('metal');
      onDiscoverEasterEgg('egg-profile-mirror');
      window.setTimeout(() => setRankShimmer(false), 900);
    } else {
      setRankTapCount(next);
      sounds.playEasterEggSfx('rustle');
    }
  };

  // Estado do Tooltip Flutuante Responsivo (nunca é cortado por containers overflow)
  const [hoveredGrimoire, setHoveredGrimoire] = useState<{
    item: GrimoireItem;
    rect: DOMRect;
  } | null>(null);

  const rankInfo = MAGE_RANKS[player.mageRank];
  const rankTierStyle = getPrestigeTierStyle(getMageRankPrestigeTier(player.mageRank));
  const activeInspectorGrimoire = hoveredGrimoire?.item || selectedGrimoire || equipped;
  const locInspectorGrimoire = localizeGrimoire(language, activeInspectorGrimoire);
  const inspectorRarityStyle = RARITY_STYLES[activeInspectorGrimoire.rarity] || RARITY_STYLES.common;
  const inspectorSuitData = getGrimoireSuitBadge(activeInspectorGrimoire);

  // Drag and Drop para Equipar (Eliminação Total de Glitch e Fricção de Cursor)
  const dragCounter = useRef(0);

  useEffect(() => {
    const handleGlobalDragEnd = () => {
      dragCounter.current = 0;
      setIsDraggingGrimoire(false);
      setIsDragOverEquip(false);
    };
    window.addEventListener('dragend', handleGlobalDragEnd);
    return () => {
      window.removeEventListener('dragend', handleGlobalDragEnd);
    };
  }, []);

  const handleDragEnter = (e: React.DragEvent) => {
    if (isGrimoireLocked) return;
    e.preventDefault();
    dragCounter.current += 1;
    if (!isDragOverEquip) {
      setIsDragOverEquip(true);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    if (isGrimoireLocked) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (!isDragOverEquip) {
      setIsDragOverEquip(true);
    }
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    // Se o cursor estiver ainda dentro dos limites do container, ignora eventos internos
    if (e.relatedTarget && e.currentTarget.contains(e.relatedTarget as Node)) {
      return;
    }
    dragCounter.current -= 1;
    if (dragCounter.current <= 0) {
      dragCounter.current = 0;
      setIsDragOverEquip(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    dragCounter.current = 0;
    setIsDraggingGrimoire(false);
    setIsDragOverEquip(false);
    if (isGrimoireLocked) {
      sounds.playUnequip();
      onBlockedGrimoireSwap?.();
      return;
    }
    const grimoireId = e.dataTransfer.getData('text/plain');
    if (!grimoireId) return;

    const allGrimoires = player.grimoireInventory?.length ? player.grimoireInventory : GRIMOIRES;
    const targetGrimoire = allGrimoires.find((g) => g.id === grimoireId);
    if (targetGrimoire) {
      sounds.playEquip();
      setHoveredGrimoire(null);
      setIsGrimoireDetailsOpen(false);
      onEquipGrimoire(targetGrimoire);
      setSelectedGrimoire(targetGrimoire);
    }
  };

  // Salvar Grimório Selecionado ao Fechar Inventário (bloqueado durante partida ativa)
  const handleCloseAndSave = () => {
    if (!isGrimoireLocked && selectedGrimoire && selectedGrimoire.id !== player.equippedGrimoire?.id) {
      sounds.playEquip();
      onEquipGrimoire(selectedGrimoire);
    }
    onBack();
  };

  // Cálculo Dinâmico de Posição Responsiva do Tooltip (Proteção Total Contra Cortes)
  const calculateTooltipPosition = (rect: DOMRect): React.CSSProperties => {
    const viewportWidth = typeof window !== 'undefined' ? window.innerWidth : 1280;
    const viewportHeight = typeof window !== 'undefined' ? window.innerHeight : 800;
    const margin = 12;
    const gap = 12;
    const tooltipWidth = Math.min(416, viewportWidth - margin * 2);
    const tooltipHeight = 390;

    // Prioriza à esquerda do slot (a grade de grimórios fica na coluna direita)
    let left: number;
    if (rect.left - tooltipWidth - gap >= margin) {
      left = rect.left - tooltipWidth - gap;
    } else if (rect.right + tooltipWidth + gap <= viewportWidth - margin) {
      left = rect.right + gap;
    } else {
      const centerX = rect.left + rect.width / 2;
      left = Math.max(margin, Math.min(viewportWidth - tooltipWidth - margin, centerX - tooltipWidth / 2));
    }

    const centeredTop = rect.top + rect.height / 2 - tooltipHeight / 2;
    const top = Math.max(margin, Math.min(viewportHeight - tooltipHeight - margin, centeredTop));

    return {
      left: `${left}px`,
      top: `${top}px`,
      width: `${tooltipWidth}px`
    };
  };

  return (
    <div className={`w-full h-full flex flex-col justify-between ${isMobileLandscape ? 'p-2 overflow-hidden' : 'p-2.5 sm:p-6 overflow-y-auto md:overflow-hidden'} bg-slate-950/45 text-slate-100 select-none relative z-10 animate-fade-in`}>
      {/* Top Header Bar */}
      <div className={`flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 shrink-0 ${isMobileLandscape ? 'pb-1.5' : 'pb-2 sm:pb-3'}`}>
        <button
          onClick={handleCloseAndSave}
          className={`arcade-btn ${isMobileLandscape ? 'px-2.5 py-1' : 'px-3 py-1.5 sm:px-4 sm:py-2'} ui-label rounded-none bg-slate-900 hover:bg-slate-800 border-2 border-slate-700 hover:border-amber-400 text-slate-200 hover:text-white flex items-center gap-1.5 cursor-pointer transition-colors shadow active:translate-y-1`}
        >
          <ArrowLeft className="w-3.5 h-3.5 text-amber-400" />
          <span>FECHAR</span>
        </button>

        <div className="flex items-center gap-2">
          <span className="ui-title text-amber-300 drop-shadow-[0_2px_8px_rgba(251,191,36,0.3)]">
            PERFIL & GRIMÓRIOS
          </span>
          <span
            onClick={handleRankSecretTap}
            className={`ui-label px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-none border-2 ${rankTierStyle.bg} ${rankTierStyle.border} ${rankTierStyle.glow} ${rankTierStyle.text} transition-all ${
              rankShimmer ? 'ring-2 ring-cyan-300 brightness-125' : ''
            }`}
          >
            {translateRankTitle(language, player.mageRank, rankInfo.title)}
          </span>
        </div>
      </div>

      {/* Main Layout: Left Mage Spotlight | Right Modern Inventory Grid */}
      <div className={`flex-1 grid min-h-0 ${isMobileLandscape ? 'grid-cols-12 gap-2 py-1.5 overflow-hidden' : 'grid-cols-1 md:grid-cols-12 gap-3 sm:gap-4 py-2 sm:py-3 md:overflow-hidden'}`}>
        {/* LEFT COLUMN: MAGE AVATAR & CURRENTLY EQUIPPED GRIMOIRE SPOTLIGHT (ZONA DE DROP) */}
        <div
          onDragEnter={handleDragEnter}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={`game-bevel ${isMobileLandscape ? 'col-span-5 p-2 gap-1.5' : 'md:col-span-5 p-3 sm:p-4 gap-2.5'} overflow-y-auto overflow-x-hidden scrollbar-thin flex flex-col justify-between rounded-none transition-colors duration-150 ${
            isDragOverEquip
              ? 'border-amber-400 bg-amber-500/15 ring-4 ring-amber-400/50'
              : isDraggingGrimoire
                ? 'border-amber-400/80 bg-amber-500/5 ring-2 ring-amber-400/35'
                : ''
          }`}
        >
          {/* Mage Identity Header */}
          <div className={`flex items-center justify-between border-b border-slate-800/80 ${isMobileLandscape ? 'pb-1' : 'pb-2.5'}`}>
            <div className="min-w-0 flex-1">
              <h2 className="ui-title text-white truncate">
                {player.name}
              </h2>
              {player.activeTitle ? (
                <div className="mt-1 flex items-center gap-1.5 flex-wrap">
                  <TitleBadge title={player.activeTitle} compact />
                </div>
              ) : (
                <p className="ui-label text-slate-500 mt-1">Sem Título Equipado</p>
              )}
              {onSelectTitle && (
                <button
                  type="button"
                  onClick={() => {
                    sounds.playCardSelect();
                    setRightTab('titles');
                  }}
                  className="mt-1.5 px-2.5 py-1 bg-slate-950 hover:bg-slate-900 border border-slate-700 hover:border-amber-400 text-amber-200 ui-label cursor-pointer transition-colors"
                >
                  ESCOLHER TÍTULO ({(player.unlockedTitles || []).length})
                </button>
              )}
            </div>
          </div>

          {/* Avatar Graphic aumentado + botão apenas com ícone de paleta (sem texto "PERSONALIZAR") */}
          <div className={`flex items-center justify-center ${isMobileLandscape ? 'py-1.5' : 'py-4'}`}>
            <button
              type="button"
              onClick={() => setIsCustomizerOpen(true)}
              aria-label="Personalizar Mago"
              title="Personalizar Mago"
              className="relative cursor-pointer transition-[filter] hover:brightness-110 group"
            >
              <AvatarMage
                form={player.form}
                hasTransformed={player.hasTransformed}
                isBurstActive={player.isBurstActive}
                size="large"
                config={player.avatarConfig}
                grimoireRarity={equipped?.rarity}
                portraitFrame={activePortraitFrame}
              />
              <span className="absolute -bottom-2 -right-2 w-8 h-8 rounded-full bg-slate-900 group-hover:bg-amber-500 text-amber-300 group-hover:text-slate-950 border-2 border-amber-400 flex items-center justify-center shadow-lg transition-colors z-40">
                <Palette className="w-4 h-4" aria-hidden="true" />
              </span>
            </button>
          </div>

          {/* ACTIVE / INSPECTED GRIMOIRE SPOTLIGHT CARD (apenas imagem, nome, tipo e raridade; clique abre detalhes) */}
          <div
            role="button"
            tabIndex={0}
            onClick={() => {
              sounds.playCardSelect();
              setIsGrimoireDetailsOpen(true);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                sounds.playCardSelect();
                setIsGrimoireDetailsOpen(true);
              }
            }}
            title="Clique para ver detalhes completos do grimório"
            className={`bg-gradient-to-br from-indigo-950/80 via-slate-900 to-slate-950 border-2 rounded-none ${isMobileLandscape ? 'p-2' : 'p-3.5'} shadow-2xl relative overflow-hidden transition-all duration-150 cursor-pointer hover:border-amber-300 ${
              isDragOverEquip
                ? 'border-amber-300 ring-4 ring-amber-400/70 bg-amber-500/25'
                : isDraggingGrimoire
                  ? 'border-amber-400 ring-2 ring-amber-400/60 bg-amber-500/15'
                  : activeInspectorGrimoire.id === equipped.id
                    ? 'border-amber-400/90'
                    : 'border-indigo-400/80 ring-1 ring-indigo-400/40'
            }`}
          >
            {(isDraggingGrimoire || isDragOverEquip) && (
              <div className="absolute inset-0 bg-amber-500/25 backdrop-blur-[2px] flex items-center justify-center z-20 pointer-events-none select-none">
                <span className="ui-label font-black text-amber-300 bg-slate-950/95 border-2 border-amber-400 px-3.5 py-2 rounded-none shadow-2xl animate-pulse pointer-events-none select-none">
                  SOLTE AQUI PARA EQUIPAR
                </span>
              </div>
            )}

            <div className={`transition-opacity duration-150 ${isDraggingGrimoire || isDragOverEquip ? 'pointer-events-none opacity-30 select-none' : ''}`}>
              <div className={`flex items-center ${isMobileLandscape ? 'gap-2.5' : 'gap-3'}`}>
                <div className={`${isMobileLandscape ? 'p-1.5' : 'p-2'} rounded-none bg-slate-950 border-2 border-amber-400/60 shadow-[0_0_15px_rgba(251,191,36,0.3)] shrink-0`}>
                  <ArcaneIcon id={activeInspectorGrimoire.id} type="grimoire" size={isMobileLandscape ? 'lg' : 'xl'} />
                </div>

                <div className="min-w-0 flex-1">
                  <h3 className="ui-subtitle text-amber-300 leading-snug break-words">
                    {locInspectorGrimoire.name}
                  </h3>

                  <div className="flex items-center gap-1.5 ui-label mt-1 flex-wrap">
                    <span className={`font-bold flex items-center gap-1 ${inspectorSuitData.color}`}>
                      <SuitIcon suit={getGrimoireThemeIconSuit(activeInspectorGrimoire.deckTheme)} size={12} />
                      <span>{translateDeckTheme(language, activeInspectorGrimoire.deckTheme)}</span>
                    </span>
                    <span
                      className={`ui-label px-1.5 py-0.5 rounded-none border ${inspectorRarityStyle.bg} ${inspectorRarityStyle.border}`}
                    >
                      {translateRarity(language, activeInspectorGrimoire.rarity).toUpperCase()}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Vitalidade Intrínseca do Mago */}
          <div className={`${isMobileLandscape ? 'p-1.5' : 'p-3'} rounded-none bg-slate-950/80 border-2 border-emerald-500/70 shadow flex items-center justify-between`}>
            <span className="text-slate-300 ui-label flex items-center gap-1.5">
              {isMobileLandscape ? 'VIDA:' : 'VITALIDADE DO MAGO:'}
            </span>
            <span className="text-emerald-400 ui-num">{player.maxHp} HP</span>
          </div>
        </div>

        {/* RIGHT COLUMN: MODERN INVENTORY GRID (ICON TILES + DRAG TO EQUIP) */}
        <div className={`${isMobileLandscape ? 'col-span-7 p-2 min-h-0 overflow-hidden' : 'md:col-span-7 p-3 sm:p-4 md:overflow-hidden'} flex flex-col justify-between bg-slate-900/60 border-2 border-slate-800 rounded-none shadow-2xl`}>
          {/* Inventory Header with Tabs */}
          <div className={`flex items-center justify-between border-b border-slate-800 shrink-0 ${isMobileLandscape ? 'pb-1.5' : 'pb-3'}`}>
            <div className="flex items-center gap-2 flex-wrap">
              <button
                type="button"
                onClick={() => {
                  sounds.playCardSelect();
                  setRightTab('grimoires');
                }}
                className={`${isMobileLandscape ? 'px-2.5 py-1' : 'px-3.5 py-1.5'} rounded-none ui-label border-2 flex items-center gap-1.5 cursor-pointer transition-colors ${
                  rightTab === 'grimoires'
                    ? 'bg-amber-400 text-slate-950 border-amber-300 shadow-md'
                    : 'bg-slate-950 text-slate-300 border-slate-700 hover:border-amber-400/60'
                }`}
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>GRIMÓRIOS ({player.grimoireInventory?.length || GRIMOIRES.length})</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  sounds.playCardSelect();
                  setRightTab('equipables');
                }}
                className={`${isMobileLandscape ? 'px-2.5 py-1' : 'px-3.5 py-1.5'} rounded-none ui-label border-2 flex items-center gap-1.5 cursor-pointer transition-colors ${
                  rightTab === 'equipables'
                    ? 'bg-amber-400 text-slate-950 border-amber-300 shadow-md'
                    : 'bg-slate-950 text-slate-300 border-slate-700 hover:border-amber-400/60'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>EQUIPÁVEIS</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  sounds.playCardSelect();
                  setRightTab('titles');
                }}
                className={`${isMobileLandscape ? 'px-2.5 py-1' : 'px-3.5 py-1.5'} rounded-none ui-label border-2 flex items-center gap-1.5 cursor-pointer transition-colors ${
                  rightTab === 'titles'
                    ? 'bg-amber-400 text-slate-950 border-amber-300 shadow-md'
                    : 'bg-slate-950 text-slate-300 border-slate-700 hover:border-amber-400/60'
                }`}
              >
                <Unlock className="w-3.5 h-3.5" />
                <span>TÍTULOS ({(player.unlockedTitles || []).length})</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  sounds.playCardSelect();
                  setRightTab('career');
                }}
                className={`${isMobileLandscape ? 'px-2.5 py-1' : 'px-3.5 py-1.5'} rounded-none ui-label border-2 flex items-center gap-1.5 cursor-pointer transition-colors ${
                  rightTab === 'career'
                    ? 'bg-amber-400 text-slate-950 border-amber-300 shadow-md'
                    : 'bg-slate-950 text-slate-300 border-slate-700 hover:border-amber-400/60'
                }`}
              >
                <Trophy className="w-3.5 h-3.5" />
                <span>CARREIRA &amp; CONQUISTAS</span>
              </button>
            </div>
          </div>

          {rightTab === 'titles' ? (
            <div className={`flex-1 min-h-0 overflow-y-auto overflow-x-hidden px-1 scrollbar-thin space-y-4 ${isMobileLandscape ? 'py-2' : 'py-3'}`}>
              {/* Cabeçalho da Aba de Títulos + Filtros Interativos de Raridade */}
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <span className="ui-label text-amber-300 uppercase">
                    Seleção de Títulos Arcanos
                  </span>
                  <div className="flex items-center gap-1.5 flex-wrap" role="group" aria-label="Filtrar títulos por raridade">
                    <button
                      type="button"
                      onClick={() => {
                        sounds.playCardSelect();
                        setTitleTierFilter('all');
                      }}
                      aria-pressed={titleTierFilter === 'all'}
                      className={`ui-label px-2 py-0.5 border cursor-pointer transition-all ${
                        titleTierFilter === 'all'
                          ? 'bg-amber-400 text-slate-950 border-amber-200 font-black ring-1 ring-amber-200'
                          : 'bg-slate-950 text-slate-300 border-slate-700 hover:border-amber-400/70'
                      }`}
                    >
                      TODOS
                    </button>
                    {(['bronze', 'ouro', 'platina', 'diamante'] as const).map((tier) => {
                      const st = getPrestigeTierStyle(tier);
                      const isSelected = titleTierFilter === tier;
                      return (
                        <button
                          key={tier}
                          type="button"
                          onClick={() => {
                            sounds.playCardSelect();
                            setTitleTierFilter((prev) => (prev === tier ? 'all' : tier));
                          }}
                          aria-pressed={isSelected}
                          className={`ui-label px-2 py-0.5 border cursor-pointer transition-all ${st.badge} ${
                            isSelected
                              ? 'ring-2 ring-white scale-[1.04] brightness-115 font-black'
                              : titleTierFilter === 'all'
                                ? 'opacity-90 hover:opacity-100 hover:brightness-110'
                                : 'opacity-45 hover:opacity-90'
                          }`}
                        >
                          {st.shortLabel}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Botão para remover título */}
                {onSelectTitle && (
                  <button
                    type="button"
                    onClick={() => {
                      sounds.playCardSelect();
                      onSelectTitle('');
                    }}
                    className={`w-full p-2.5 border-2 text-left flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                      !player.activeTitle
                        ? 'bg-amber-950/40 border-amber-400 text-amber-200'
                        : 'bg-slate-950/70 border-slate-800 hover:border-slate-600 text-slate-300'
                    }`}
                  >
                    <span className="ui-subtitle">Sem Título Equipado</span>
                    {!player.activeTitle && <Check className="w-4 h-4 text-emerald-400 shrink-0" />}
                  </button>
                )}
              </div>

              {/* Títulos Desbloqueados */}
              {(() => {
                const unlockedList = Array.from(new Set(player.unlockedTitles || []));
                const allUnlockedMetas = unlockedList.map((t) => getTitleMetadata(t));
                const catalog = getAllCatalogTitles();
                const allLockedMetas = catalog.filter((m) => !unlockedList.includes(m.title));
                const unlockedMetas =
                  titleTierFilter === 'all'
                    ? allUnlockedMetas
                    : allUnlockedMetas.filter((m) => m.tier === titleTierFilter);
                const lockedMetas =
                  titleTierFilter === 'all'
                    ? allLockedMetas
                    : allLockedMetas.filter((m) => m.tier === titleTierFilter);

                return (
                  <>
                    <div className="space-y-2">
                      <span className="ui-label text-emerald-300 uppercase block">
                        Desbloqueados ({unlockedMetas.length}{titleTierFilter !== 'all' ? `/${allUnlockedMetas.length}` : ''})
                      </span>
                      {unlockedMetas.length === 0 ? (
                        <div className="game-well p-4 text-center ui-body text-slate-400">
                          {titleTierFilter !== 'all'
                            ? `Nenhum título ${getPrestigeTierStyle(titleTierFilter).shortLabel} desbloqueado ainda.`
                            : 'Conclua expedições, missões, desafios táticos ou torneios para desbloquear títulos!'}
                        </div>
                      ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          {unlockedMetas.map((meta) => {
                            const style = getPrestigeTierStyle(meta.tier);
                            const isActive = player.activeTitle === meta.title;
                            const locTitle = localizeTitle(language, meta.title, meta.description);
                            return (
                              <button
                                key={meta.title}
                                type="button"
                                onClick={() => {
                                  if (!onSelectTitle) return;
                                  sounds.playEquip();
                                  onSelectTitle(meta.title);
                                }}
                                className={`p-3 border-2 text-left flex items-start gap-3 transition-all cursor-pointer ${style.border} ${style.bg} ${style.glow} ${
                                  isActive ? 'ring-2 ring-emerald-400' : style.borderHover
                                }`}
                              >
                                <TitleEmblemSvg emblem={meta.emblem} tier={meta.tier} size={42} />
                                <div className="min-w-0 flex-1 space-y-1">
                                  <div className="flex items-center justify-between gap-1.5">
                                    <span className={`ui-subtitle leading-tight truncate ${style.text}`}>
                                      {locTitle.label}
                                    </span>
                                    {isActive && <Check className="w-4 h-4 text-emerald-400 shrink-0" />}
                                  </div>
                                  <div className="flex items-center gap-1.5 flex-wrap">
                                    <span className={`ui-label px-1.5 py-0.5 border ${style.badge}`}>
                                      {style.shortLabel}
                                    </span>
                                    <span className="ui-label text-slate-400 truncate">
                                      {meta.sourceLabel}
                                    </span>
                                  </div>
                                  <p className="ui-body text-slate-200 leading-snug">
                                    {locTitle.description}
                                  </p>
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>

                    {/* Catálogo de Títulos Bloqueados */}
                    {lockedMetas.length > 0 && (
                      <div className="space-y-2 border-t border-slate-800 pt-3">
                        <span className="ui-label text-slate-400 uppercase block">
                          Bloqueados ({lockedMetas.length})
                        </span>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {lockedMetas.map((meta) => {
                            const style = getPrestigeTierStyle(meta.tier);
                            const locTitle = localizeTitle(language, meta.title, meta.description);
                            return (
                              <div
                                key={meta.title}
                                className={`p-2.5 border-2 border-dashed ${style.border} bg-slate-950/60 opacity-65 flex items-start gap-2.5`}
                              >
                                <div className="grayscale opacity-75">
                                  <TitleEmblemSvg emblem={meta.emblem} tier={meta.tier} size={36} />
                                </div>
                                <div className="min-w-0 flex-1 space-y-0.5">
                                  <div className="flex items-center justify-between gap-1.5">
                                    <span className={`ui-subtitle leading-tight truncate ${style.text}`}>
                                      {locTitle.label}
                                    </span>
                                    <Lock className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                                  </div>
                                  <div className="flex items-center gap-1.5 flex-wrap">
                                    <span className={`ui-label px-1.5 py-0.5 border ${style.badge}`}>
                                      {style.shortLabel}
                                    </span>
                                    <span className="ui-label text-slate-500 truncate">
                                      {meta.sourceLabel}
                                    </span>
                                  </div>
                                  <p className="ui-body text-slate-400 leading-snug">
                                    {locTitle.description}
                                  </p>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </>
                );
              })()}
            </div>
          ) : rightTab === 'equipables' ? (
            <div className={`flex-1 min-h-0 overflow-y-auto overflow-x-hidden px-1 scrollbar-thin space-y-5 ${isMobileLandscape ? 'py-2' : 'py-3'}`}>
              {/* 1. Coleção de Skins de Carta & Baralho */}
              {(() => {
                const unlockedSkinsCount = CARD_SKINS.filter((s) =>
                  isCardSkinUnlocked(
                    s.id,
                    clearedDungeonIds,
                    clearedTournamentDifficulties,
                    discoveredEasterEggs,
                    claimedMissionIds
                  )
                ).length;
                return (
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="ui-label text-amber-300 uppercase">
                        Skins de Carta &amp; Baralho
                      </span>
                      <span className="ui-num text-emerald-300">
                        {unlockedSkinsCount}/{CARD_SKINS.length}
                      </span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {CARD_SKINS.map((skin) => {
                        const unlocked = isCardSkinUnlocked(
                          skin.id,
                          clearedDungeonIds,
                          clearedTournamentDifficulties,
                          discoveredEasterEggs,
                          claimedMissionIds
                        );
                        const isActive = activeCardSkin === skin.id;
                        const rStyle = RARITY_STYLES[skin.rarity] || RARITY_STYLES.common;
                        return (
                          <button
                            key={skin.id}
                            type="button"
                            disabled={!unlocked}
                            onClick={() => {
                              if (!unlocked || !onSelectCardSkin) return;
                              sounds.playEquip();
                              onSelectCardSkin(skin.id);
                            }}
                            className={`p-2.5 border-2 text-left flex items-center gap-3 transition-all ${
                              isActive
                                ? `${rStyle.bg} ${rStyle.border} ${rStyle.glow} ring-2 ring-emerald-400 cursor-pointer`
                                : unlocked
                                  ? `bg-slate-950/85 ${rStyle.border} hover:brightness-110 cursor-pointer`
                                  : 'bg-slate-950/50 border-slate-800 opacity-60 cursor-not-allowed'
                            }`}
                          >
                            <CosmeticPreviewThumbnail
                              preview={{ kind: 'cardSkin', id: skin.id }}
                              size="md"
                              className={`border-2 ${rStyle.border}`}
                            />
                            <div className="min-w-0 flex-1 space-y-1">
                              <div className="flex items-center justify-between gap-1.5">
                                <span className={`ui-subtitle truncate ${unlocked ? rStyle.text : 'text-slate-300'}`}>
                                  {skin.name}
                                </span>
                                {isActive ? (
                                  <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                                ) : !unlocked ? (
                                  <Lock className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                                ) : null}
                              </div>
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <span className={`ui-label px-1.5 py-0.5 border ${rStyle.bg} ${rStyle.border}`}>
                                  {translateRarity(language, skin.rarity).toUpperCase()}
                                </span>
                                <span className={`ui-label truncate ${isActive ? 'text-emerald-300' : unlocked ? 'text-slate-300' : 'text-amber-300'}`}>
                                  {isActive ? 'EQUIPADA' : unlocked ? 'DISPONÍVEL' : skin.unlockLabel}
                                </span>
                              </div>
                              <span className="ui-body text-slate-300 block leading-snug">{skin.description}</span>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })()}

              {/* 2. Molduras de Retrato */}
              {(() => {
                const unlockedFramesCount = PORTRAIT_FRAMES.filter((f) => f.isUnlocked(unlockContext)).length;
                return (
                  <div className="space-y-2.5 border-t border-slate-800 pt-4">
                    <div className="flex items-center justify-between gap-2">
                      <span className="ui-label text-amber-300 uppercase">
                        Molduras de Retrato
                      </span>
                      <span className="ui-num text-emerald-300">
                        {unlockedFramesCount}/{PORTRAIT_FRAMES.length}
                      </span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {PORTRAIT_FRAMES.map((frame) => {
                        const unlocked = frame.isUnlocked(unlockContext);
                        const isActive = activePortraitFrame === frame.id;
                        const rStyle = RARITY_STYLES[frame.rarity] || RARITY_STYLES.common;
                        return (
                          <button
                            key={frame.id}
                            type="button"
                            disabled={!unlocked}
                            onClick={() => {
                              if (!unlocked || !onSelectPortraitFrame) return;
                              sounds.playEquip();
                              onSelectPortraitFrame(frame.id);
                            }}
                            className={`p-2.5 border-2 text-left flex items-center gap-3 transition-all ${
                              isActive
                                ? `${rStyle.bg} ${rStyle.border} ${rStyle.glow} ring-2 ring-emerald-400 cursor-pointer`
                                : unlocked
                                  ? `bg-slate-950/85 ${rStyle.border} hover:brightness-110 cursor-pointer`
                                  : 'bg-slate-950/50 border-slate-800 opacity-60 cursor-not-allowed'
                            }`}
                          >
                            <CosmeticPreviewThumbnail
                              preview={{ kind: 'portraitFrame', id: frame.id }}
                              size="md"
                            />
                            <div className="min-w-0 flex-1 space-y-1">
                              <div className="flex items-center justify-between gap-1.5">
                                <span className={`ui-subtitle truncate ${unlocked ? rStyle.text : 'text-slate-300'}`}>
                                  {frame.name}
                                </span>
                                {isActive ? (
                                  <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                                ) : !unlocked ? (
                                  <Lock className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                                ) : null}
                              </div>
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <span className={`ui-label px-1.5 py-0.5 border ${rStyle.bg} ${rStyle.border}`}>
                                  {translateRarity(language, frame.rarity).toUpperCase()}
                                </span>
                                <span className={`ui-label truncate ${isActive ? 'text-emerald-300' : unlocked ? 'text-slate-300' : 'text-amber-300'}`}>
                                  {isActive ? 'EQUIPADA' : unlocked ? 'DISPONÍVEL' : frame.unlockLabel}
                                </span>
                              </div>
                              <span className="ui-body text-slate-300 block leading-snug">{frame.description}</span>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })()}

              {/* 3. Círculos de Conjuração */}
              {(() => {
                const unlockedCastCount = CAST_STYLES.filter((s) => s.isUnlocked(unlockContext)).length;
                return (
                  <div className="space-y-2.5 border-t border-slate-800 pt-4">
                    <div className="flex items-center justify-between gap-2">
                      <span className="ui-label text-amber-300 uppercase">
                        Círculos de Conjuração
                      </span>
                      <span className="ui-num text-emerald-300">
                        {unlockedCastCount}/{CAST_STYLES.length}
                      </span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {CAST_STYLES.map((style) => {
                        const unlocked = style.isUnlocked(unlockContext);
                        const isActive = activeCastStyle === style.id;
                        const rStyle = RARITY_STYLES[style.rarity] || RARITY_STYLES.common;
                        return (
                          <button
                            key={style.id}
                            type="button"
                            disabled={!unlocked}
                            onClick={() => {
                              if (!unlocked || !onSelectCastStyle) return;
                              sounds.playEquip();
                              onSelectCastStyle(style.id);
                            }}
                            className={`p-2.5 border-2 text-left flex items-center gap-3 transition-all ${
                              isActive
                                ? `${rStyle.bg} ${rStyle.border} ${rStyle.glow} ring-2 ring-emerald-400 cursor-pointer`
                                : unlocked
                                  ? `bg-slate-950/85 ${rStyle.border} hover:brightness-110 cursor-pointer`
                                  : 'bg-slate-950/50 border-slate-800 opacity-60 cursor-not-allowed'
                            }`}
                          >
                            <CosmeticPreviewThumbnail
                              preview={{ kind: 'castStyle', id: style.id }}
                              size="md"
                              className={`border-2 ${rStyle.border}`}
                            />
                            <div className="min-w-0 flex-1 space-y-1">
                              <div className="flex items-center justify-between gap-1.5">
                                <span className={`ui-subtitle truncate ${unlocked ? rStyle.text : 'text-slate-300'}`}>
                                  {style.name}
                                </span>
                                {isActive ? (
                                  <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                                ) : !unlocked ? (
                                  <Lock className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                                ) : null}
                              </div>
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <span className={`ui-label px-1.5 py-0.5 border ${rStyle.bg} ${rStyle.border}`}>
                                  {translateRarity(language, style.rarity).toUpperCase()}
                                </span>
                                <span className={`ui-label truncate ${isActive ? 'text-emerald-300' : unlocked ? 'text-slate-300' : 'text-amber-300'}`}>
                                  {isActive ? 'EQUIPADO' : unlocked ? 'DISPONÍVEL' : style.unlockLabel}
                                </span>
                              </div>
                              <span className="ui-body text-slate-300 block leading-snug">{style.description}</span>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })()}
            </div>
          ) : rightTab === 'career' ? (
            <div className={`flex-1 min-h-0 overflow-y-auto overflow-x-hidden px-1 scrollbar-thin space-y-4 ${isMobileLandscape ? 'py-2' : 'py-3'}`}>
              {/* Hall da Fama — Maior Golpe da Carreira (Item 12) */}
              <BestHitHallOfFameCard record={careerStats?.bestHitRecord} language={language} />

              {/* Estatísticas de Carreira */}
              <div className="space-y-2">
                <span className="ui-label text-amber-300 uppercase block">
                  Estatísticas de Carreira
                </span>
                {(() => {
                  const handEntries = Object.entries(careerStats?.handsPlayedByCategory || {});
                  const topHand = handEntries.sort((a, b) => (b[1] || 0) - (a[1] || 0))[0];
                  const statItems = [
                    { label: 'Maior Golpe', value: formatGameNumber(careerStats?.maxSingleHit || 0), color: 'text-amber-300' },
                    { label: 'Dano Total', value: formatGameNumber(careerStats?.totalDamageDealt || 0), color: 'text-cyan-300' },
                    { label: 'Expedições Vencidas', value: String(careerStats?.totalExpeditionsWon || 0), color: 'text-emerald-300' },
                    { label: 'Inimigos Derrotados', value: String(careerStats?.totalEnemiesDefeated || 0), color: 'text-rose-300' },
                    { label: 'Sequência Atual', value: String(careerStats?.currentWinStreak || 0), color: 'text-sky-300' },
                    { label: 'Melhor Sequência', value: String(careerStats?.bestWinStreak || 0), color: 'text-amber-200' },
                    { label: 'Runs Sem Fadas', value: String(careerStats?.perfectRunsNoFairies || 0), color: 'text-purple-300' },
                    { label: 'Runs Sem Contr. / Joker', value: String(careerStats?.perfectRunsNoContracts || 0), color: 'text-indigo-300' },
                    { label: 'Recorde Torre Infinita', value: (careerStats?.bestEndlessFloor || 0) > 0 ? `Andar ${careerStats?.bestEndlessFloor}` : '—', color: 'text-violet-300' },
                    { label: 'Torneios Vencidos', value: String(careerStats?.tournamentsWon || 0), color: 'text-amber-300' },
                    { label: 'Mão Mais Jogada', value: topHand ? `${translateHandCategory(language, topHand[0] as PokerHandCategory)} (${topHand[1]})` : '—', color: 'text-slate-100' }
                  ];
                  return (
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                      {statItems.map((item) => (
                        <div key={item.label} className="game-well p-2.5 border border-slate-800">
                          <span className="ui-label text-slate-400 block truncate">{item.label}</span>
                          <span className={`ui-num block mt-0.5 truncate ${item.color}`}>{item.value}</span>
                        </div>
                      ))}
                    </div>
                  );
                })()}
              </div>

              {/* Conquistas Integradas (Registro Unificado — Steamworks Ready) */}
              {(() => {
                const achSummary = getAchievementSummary({
                  mageRank: player.mageRank,
                  ownedGrimoireIds: (player.grimoireInventory || []).map((g) => g.id),
                  clearedDungeonIds,
                  clearedTournamentDifficulties,
                  discoveredMonsterIds,
                  discoveredHandCategories,
                  discoveredEasterEggs,
                  completedMissionIds,
                  tutorialCompletedStages,
                  completedPuzzleIds,
                  careerStats: careerStats || {
                    maxSingleHit: 0,
                    totalDamageDealt: 0,
                    totalEnemiesDefeated: 0,
                    totalExpeditionsWon: 0,
                    currentWinStreak: 0,
                    bestWinStreak: 0,
                    perfectRunsNoFairies: 0,
                    perfectRunsNoContracts: 0,
                    handsPlayedByCategory: {},
                    bestEndlessFloor: 0,
                    tournamentsWon: 0
                  }
                });

                return (
                  <div className="space-y-2.5 border-t border-slate-800 pt-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="ui-label text-amber-300 uppercase">
                        Conquistas da Conta (Steam Ready)
                      </span>
                      <span className="ui-num text-emerald-300">
                        {achSummary.unlockedCount}/{achSummary.totalCount} ({achSummary.percent}%)
                      </span>
                    </div>
                    <div className="w-full h-2 bg-slate-900 border border-slate-800 overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-amber-400 via-yellow-300 to-emerald-400 transition-all duration-500"
                        style={{ width: `${achSummary.percent}%` }}
                      />
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {achSummary.items.map((item) => {
                        const isMaskedSecret = Boolean(item.def.hidden && !item.unlocked);
                        const achTier = getAchievementPrestigeTier(item.def);
                        const tierStyle = getPrestigeTierStyle(achTier);
                        const locAch = localizeAchievement(language, item.def);
                        return (
                          <div
                            key={item.def.id}
                            className={`p-2.5 border-2 space-y-1 ${
                              item.unlocked
                                ? `${tierStyle.bg} ${tierStyle.border} ${tierStyle.glow}`
                                : `bg-slate-950/60 ${tierStyle.border} opacity-65`
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span
                                className={`ui-subtitle truncate ${
                                  item.unlocked ? tierStyle.text : 'text-slate-300'
                                }`}
                              >
                                {isMaskedSecret ? '???' : locAch.title}
                              </span>
                              <div className="flex items-center gap-1.5 shrink-0">
                                <span className={`ui-label px-1.5 py-0.5 border ${tierStyle.badge}`}>
                                  {tierStyle.shortLabel}
                                </span>
                                {item.unlocked ? (
                                  <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                                ) : (
                                  <Lock className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                                )}
                              </div>
                            </div>
                            <p className="ui-body text-slate-300 leading-snug">
                              {isMaskedSecret
                                ? '??? — Descubra este feito oculto durante suas batalhas.'
                                : locAch.description}
                            </p>
                            {!isMaskedSecret && item.target > 1 && (
                              <div className="space-y-1 pt-0.5">
                                <div className="flex items-center justify-between ui-label text-slate-400">
                                  <span>Progresso</span>
                                  <span className="ui-num text-slate-200">
                                    {item.current.toLocaleString('pt-BR')}/{item.target.toLocaleString('pt-BR')}
                                  </span>
                                </div>
                                <div className="w-full h-1.5 bg-slate-900 overflow-hidden">
                                  <div
                                    className={`h-full ${item.unlocked ? 'bg-emerald-400' : 'bg-indigo-400'}`}
                                    style={{ width: `${item.percent}%` }}
                                  />
                                </div>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })()}

              {/* Segredos (Easter Eggs) */}
              <div className="space-y-2 border-t border-slate-800 pt-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="ui-label text-amber-300 uppercase">
                    Segredos (Easter Eggs)
                  </span>
                  <span className="ui-num text-emerald-300">
                    {ALL_EASTER_EGGS.filter((egg) => discoveredEasterEggs.includes(egg.id)).length}/{ALL_EASTER_EGGS.length}
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {ALL_EASTER_EGGS.map((egg) => {
                    const found = discoveredEasterEggs.includes(egg.id);
                    return (
                      <div
                        key={egg.id}
                        className={`p-2.5 border ${
                          found
                            ? 'bg-emerald-950/25 border-emerald-500/60'
                            : 'bg-slate-950/50 border-slate-800'
                        } space-y-1`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className={`ui-subtitle truncate ${found ? 'text-emerald-200' : 'text-slate-400'}`}>
                            {found ? egg.name : 'Segredo Oculto'}
                          </span>
                          {found ? (
                            <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                          ) : (
                            <Lock className="w-3.5 h-3.5 text-slate-600 shrink-0" />
                          )}
                        </div>
                        {found ? (
                          <>
                            <span className="ui-label text-amber-300 block">
                              Título: {egg.achievementTitle}
                            </span>
                            <span className="ui-body text-slate-200 block leading-snug">
                              {egg.rewardSummary}
                            </span>
                          </>
                        ) : (
                          <span className="ui-body text-slate-400 block leading-snug">
                            {egg.hint}
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Backup & Portabilidade do Save */}
              <div className="space-y-2 border-t border-slate-800 pt-3">
                <span className="ui-label text-amber-300 uppercase block">
                  Backup &amp; Portabilidade do Save
                </span>
                <p className="ui-body text-slate-300 leading-snug">
                  Exporte seu progresso local para trocar de aparelho ou guardar uma cópia de segurança.
                </p>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      sounds.playClick();
                      const json = exportUserDataJson();
                      const blob = new Blob([json], { type: 'application/json' });
                      const url = URL.createObjectURL(blob);
                      const a = document.createElement('a');
                      a.href = url;
                      a.download = 'card-from-fate-save.json';
                      a.click();
                      URL.revokeObjectURL(url);
                      setBackupFeedback({ ok: true, text: 'Arquivo card-from-fate-save.json baixado!' });
                    }}
                    className="px-3 py-1.5 bg-sky-950 hover:bg-sky-900 border border-sky-400 text-sky-100 ui-label flex items-center gap-1.5 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>EXPORTAR SAVE (.JSON)</span>
                  </button>

                  <button
                    type="button"
                    onClick={async () => {
                      sounds.playClick();
                      try {
                        await navigator.clipboard.writeText(exportUserDataJson());
                        setBackupFeedback({ ok: true, text: 'Código de backup copiado para a área de transferência!' });
                      } catch {
                        setBackupFeedback({ ok: false, text: 'Não foi possível copiar automaticamente. Use Exportar Save (.JSON).' });
                      }
                    }}
                    className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 border border-slate-600 hover:border-amber-400 text-slate-100 ui-label flex items-center gap-1.5 cursor-pointer"
                  >
                    <Copy className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>COPIAR CÓDIGO</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      sounds.playCardSelect();
                      setIsImportOpen((prev) => !prev);
                      setBackupFeedback(null);
                    }}
                    className="px-3 py-1.5 bg-emerald-950 hover:bg-emerald-900 border border-emerald-400 text-emerald-100 ui-label flex items-center gap-1.5 cursor-pointer"
                  >
                    <Upload className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>IMPORTAR SAVE</span>
                  </button>
                </div>

                {isImportOpen && (
                  <div className="game-well p-3 border border-slate-700 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="ui-label text-slate-300">Cole o código JSON ou carregue o arquivo:</span>
                      <input
                        ref={importFileInputRef}
                        type="file"
                        accept=".json,application/json"
                        className="hidden"
                        onChange={async (e) => {
                          const file = e.target.files?.[0];
                          e.target.value = '';
                          if (!file) return;
                          try {
                            const content = await file.text();
                            setImportText(content);
                            const res = importUserDataJson(content);
                            if (res.ok) {
                              setBackupFeedback({ ok: true, text: 'Save importado com sucesso! Recarregando...' });
                              window.setTimeout(() => window.location.reload(), 650);
                            } else {
                              setBackupFeedback({ ok: false, text: res.error });
                            }
                          } catch {
                            setBackupFeedback({ ok: false, text: 'Falha ao ler o arquivo selecionado.' });
                          }
                        }}
                      />
                      <button
                        type="button"
                        onClick={() => importFileInputRef.current?.click()}
                        className="px-2.5 py-1 bg-slate-900 hover:bg-slate-800 border border-slate-600 text-amber-300 ui-label cursor-pointer"
                      >
                        Carregar arquivo .json
                      </button>
                    </div>

                    <textarea
                      value={importText}
                      onChange={(e) => setImportText(e.target.value)}
                      placeholder='{"game":"Card From Fate", ...}'
                      rows={3}
                      className="w-full p-2 bg-slate-950 border border-slate-700 text-slate-100 ui-body font-mono focus:outline-none focus:border-amber-400"
                    />

                    <div className="flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setIsImportOpen(false);
                          setImportText('');
                        }}
                        className="px-3 py-1 bg-slate-900 border border-slate-700 text-slate-300 ui-label cursor-pointer"
                      >
                        Cancelar
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const res = importUserDataJson(importText);
                          if (res.ok) {
                            setBackupFeedback({ ok: true, text: 'Save restaurado com sucesso! Recarregando...' });
                            window.setTimeout(() => window.location.reload(), 650);
                          } else {
                            setBackupFeedback({ ok: false, text: res.error });
                          }
                        }}
                        className="px-3 py-1 bg-emerald-600 hover:bg-emerald-500 text-slate-950 border border-emerald-300 ui-label font-black cursor-pointer"
                      >
                        RESTAURAR BACKUP
                      </button>
                    </div>
                  </div>
                )}

                {backupFeedback && (
                  <p className={`ui-body font-semibold ${backupFeedback.ok ? 'text-emerald-300' : 'text-rose-300'}`}>
                    {backupFeedback.text}
                  </p>
                )}
              </div>
            </div>
          ) : (
          /* Área de Grimórios: Placa Inicial (Comum) + Matriz Simétrica 4x4 por Linhagem */
          <div className={`flex-1 min-h-0 overflow-y-auto overflow-x-hidden px-1 scrollbar-thin space-y-3 ${isMobileLandscape ? 'py-1.5' : 'py-2.5'}`}>
            {(() => {
              const owned = player.grimoireInventory?.length ? player.grimoireInventory : GRIMOIRES;
              const ownedById = new Map(owned.map((g) => [g.id, g]));
              const starterId = 'gr-com-elfico';
              const starterGrimoire = ownedById.get(starterId) || GRIMOIRES.find((g) => g.id === starterId);

              const lineages: {
                key: string;
                label: string;
                suit: 'ELFICO' | 'S' | 'L' | 'V';
                accentClass: string;
                ids: string[];
              }[] = [
                {
                  key: 'elfico',
                  label: 'Linhagem Élfica',
                  suit: 'ELFICO',
                  accentClass: 'text-emerald-300 border-emerald-500/40 bg-emerald-950/25',
                  ids: ['gr-rar-elfico', 'gr-epi-elfico', 'gr-leg-elfico', 'gr-uni-elfico']
                },
                {
                  key: 'sombrio',
                  label: 'Linhagem Sombria',
                  suit: 'S',
                  accentClass: 'text-purple-300 border-purple-500/40 bg-purple-950/25',
                  ids: ['gr-rar-sombrio', 'gr-epi-sombrio', 'gr-leg-sombrio', 'gr-uni-sombrio']
                },
                {
                  key: 'vazio',
                  label: 'Linhagem do Vazio',
                  suit: 'V',
                  accentClass: 'text-indigo-300 border-indigo-500/40 bg-indigo-950/25',
                  ids: ['gr-rar-vazio', 'gr-epi-vazio', 'gr-leg-vazio', 'gr-uni-kohn']
                },
                {
                  key: 'iluminado',
                  label: 'Linhagem Iluminada',
                  suit: 'L',
                  accentClass: 'text-amber-300 border-amber-500/40 bg-amber-950/25',
                  ids: ['gr-rar-iluminado', 'gr-epi-aurora', 'gr-leg-iluminado', 'gr-uni-iluminado']
                }
              ];

              const fixedIds = new Set<string>([starterId, ...lineages.flatMap((l) => l.ids)]);
              const extraOwned = owned.filter((g) => !fixedIds.has(g.id));

              const renderOwnedGrimoireSlot = (g: GrimoireItem) => (
                <GrimoireSlot
                  key={g.id}
                  grimoire={g}
                  isEquipped={equipped.id === g.id}
                  isSelected={selectedGrimoire.id === g.id}
                  disabled={isGrimoireLocked}
                  onSelect={() => {
                    if (isGrimoireLocked && g.id !== equipped.id) {
                      sounds.playUnequip();
                      onBlockedGrimoireSwap?.();
                      return;
                    }
                    setSelectedGrimoire(g);
                  }}
                  onDoubleClick={() => {
                    if (isGrimoireLocked) {
                      if (g.id !== equipped.id) {
                        sounds.playUnequip();
                        onBlockedGrimoireSwap?.();
                      }
                      return;
                    }
                    sounds.playEquip();
                    setHoveredGrimoire(null);
                    setIsGrimoireDetailsOpen(false);
                    setSelectedGrimoire(g);
                    onEquipGrimoire(g);
                  }}
                  onDragStart={() => {
                    setHoveredGrimoire(null);
                    setIsDraggingGrimoire(true);
                  }}
                  onDragEnd={() => {
                    setIsDraggingGrimoire(false);
                    setIsDragOverEquip(false);
                  }}
                  onBlockedDrag={() => {
                    if (g.id !== equipped.id) {
                      sounds.playUnequip();
                      onBlockedGrimoireSwap?.();
                    }
                  }}
                  onHover={(item, rect) => {
                    setHoveredGrimoire(item && rect ? { item, rect } : null);
                  }}
                />
              );

              const renderLockedSlot = (id: string) => {
                const def = GRIMOIRES.find((item) => item.id === id);
                const rarityStyle = RARITY_STYLES[def?.rarity || 'common'] || RARITY_STYLES.common;
                return (
                  <div
                    key={id}
                    onMouseEnter={(e) => {
                      if (def) setHoveredGrimoire({ item: def, rect: e.currentTarget.getBoundingClientRect() });
                    }}
                    onMouseLeave={() => setHoveredGrimoire(null)}
                    title={def ? `${def.name} — ${getItemFullTypeLabel('grimoire', def.rarity)} (Bloqueado)` : 'Bloqueado'}
                    className={`w-full h-28 sm:h-32 rounded-none p-2 border-2 border-dashed ${rarityStyle.border} bg-slate-950/40 opacity-55 flex flex-col items-center justify-center gap-1 text-center select-none`}
                  >
                    <Lock className="w-4 h-4 text-slate-400 shrink-0" aria-hidden="true" />
                    <span className={`ui-label ${rarityStyle.text} leading-tight`}>
                      {rarityStyle.name.toUpperCase()}
                    </span>
                    <span className="ui-label text-slate-400 line-clamp-2 leading-tight">
                      {def?.name || 'Bloqueado'}
                    </span>
                  </div>
                );
              };

              const starterEquipped = starterGrimoire ? equipped.id === starterGrimoire.id : false;
              const starterSelected = starterGrimoire ? selectedGrimoire.id === starterGrimoire.id : false;
              const starterOwned = ownedById.has(starterId);

              return (
                <>
                  {/* Placa dedicada para o único Grimório Comum (Inicial) */}
                  {starterGrimoire && (
                    <div className="space-y-1.5">
                      <span className="ui-label text-slate-400 uppercase block px-0.5">
                        Grimório Inicial: Comum
                      </span>
                      <div
                        draggable={starterOwned}
                        onDragStart={(e) => {
                          if (!starterOwned || isGrimoireLocked) {
                            e.preventDefault();
                            if (starterOwned && isGrimoireLocked && starterGrimoire.id !== equipped.id) {
                              sounds.playUnequip();
                              onBlockedGrimoireSwap?.();
                            }
                            return;
                          }
                          setHoveredGrimoire(null);
                          setIsDraggingGrimoire(true);
                          e.dataTransfer.setData('text/plain', starterGrimoire.id);
                          e.dataTransfer.effectAllowed = 'move';
                        }}
                        onDragEnd={() => {
                          setHoveredGrimoire(null);
                          setIsDraggingGrimoire(false);
                          setIsDragOverEquip(false);
                        }}
                        onMouseEnter={(e) =>
                          setHoveredGrimoire({ item: starterGrimoire, rect: e.currentTarget.getBoundingClientRect() })
                        }
                        onMouseLeave={() => setHoveredGrimoire(null)}
                        onClick={() => {
                          if (!starterOwned) return;
                          if (isGrimoireLocked && starterGrimoire.id !== equipped.id) {
                            sounds.playUnequip();
                            onBlockedGrimoireSwap?.();
                            return;
                          }
                          sounds.playCardSelect();
                          setSelectedGrimoire(starterGrimoire);
                        }}
                        onDoubleClick={() => {
                          if (!starterOwned) return;
                          if (isGrimoireLocked) {
                            if (starterGrimoire.id !== equipped.id) {
                              sounds.playUnequip();
                              onBlockedGrimoireSwap?.();
                            }
                            return;
                          }
                          sounds.playEquip();
                          setHoveredGrimoire(null);
                          setIsGrimoireDetailsOpen(false);
                          setSelectedGrimoire(starterGrimoire);
                          onEquipGrimoire(starterGrimoire);
                        }}
                        className={`w-full p-2.5 sm:p-3 border-2 flex items-center justify-between gap-3 transition-all select-none ${
                          starterOwned
                            ? isGrimoireLocked
                              ? 'cursor-pointer'
                              : 'cursor-grab active:cursor-grabbing'
                            : 'opacity-55 border-dashed border-slate-600'
                        } ${
                          starterEquipped
                            ? 'bg-gradient-to-r from-indigo-950/95 via-slate-900 to-slate-950 border-amber-400 shadow-[0_0_18px_rgba(251,191,36,0.35)] ring-1 ring-amber-400/50'
                            : starterSelected
                              ? 'bg-slate-900 border-indigo-400 ring-1 ring-indigo-400/40'
                              : 'bg-slate-950/85 border-slate-600 hover:border-amber-400/70'
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-12 h-12 shrink-0 bg-slate-950/90 border border-slate-700 flex items-center justify-center">
                            <ArcaneIcon id={starterGrimoire.id} type="grimoire" size="md" />
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span className="ui-label px-1.5 py-0.5 bg-slate-800 border border-slate-500 text-slate-200">
                                COMUM, INICIAL
                              </span>
                              <span className="ui-label text-emerald-300 flex items-center gap-1">
                                <SuitIcon suit="ELFICO" size={12} />
                                <span>ÉLFICO</span>
                              </span>
                            </div>
                            <span className="ui-subtitle text-slate-100 block truncate mt-0.5">
                              {starterGrimoire.name}
                            </span>
                          </div>
                        </div>

                        <div className="shrink-0">
                          {starterEquipped ? (
                            <span className="flex items-center gap-1 px-2 py-1 bg-amber-400 text-slate-950 ui-label font-black">
                              <Check className="w-3.5 h-3.5 stroke-[3]" />
                              <span>EM USO</span>
                            </span>
                          ) : starterOwned ? (
                            <span className="ui-label text-slate-400">
                              2x equipar
                            </span>
                          ) : (
                            <Lock className="w-4 h-4 text-slate-500" aria-hidden="true" />
                          )}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Cabeçalho das 4 colunas de raridade (zero espaços vazios) */}
                  <div className="space-y-2.5 pt-1 border-t border-slate-800/80">
                    <div className={`grid grid-cols-4 ${isMobileLandscape ? 'gap-1.5' : 'gap-2'} text-center`}>
                      <span className="ui-label py-1 border border-emerald-500/40 bg-emerald-950/35 text-emerald-300">
                        RARO
                      </span>
                      <span className="ui-label py-1 border border-sky-500/40 bg-sky-950/35 text-sky-300">
                        ÉPICO
                      </span>
                      <span className="ui-label py-1 border border-rose-500/40 bg-rose-950/35 text-rose-300">
                        LENDÁRIO
                      </span>
                      <span className="ui-label py-1 border border-purple-500/40 bg-purple-950/35 text-purple-300">
                        ÚNICO
                      </span>
                    </div>

                    {/* 4 Linhagens Elementais x 4 Raridades */}
                    {lineages.map((lineage) => {
                      const unlockedCount = lineage.ids.filter((id) => ownedById.has(id)).length;
                      return (
                        <div key={lineage.key} className="space-y-1.5">
                          <div className={`flex items-center justify-between px-2 py-1 border ${lineage.accentClass}`}>
                            <span className="ui-label flex items-center gap-1.5 uppercase">
                              <SuitIcon suit={lineage.suit} size={13} />
                              <span>{lineage.label}</span>
                            </span>
                            <span className="ui-num text-slate-200">
                              {unlockedCount}/{lineage.ids.length}
                            </span>
                          </div>
                          <div className={`grid grid-cols-4 ${isMobileLandscape ? 'gap-1.5' : 'gap-2'} items-start`}>
                            {lineage.ids.map((id) => {
                              const g = ownedById.get(id);
                              return g ? renderOwnedGrimoireSlot(g) : renderLockedSlot(id);
                            })}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Grimórios extras inesperados (fallback) */}
                  {extraOwned.length > 0 && (
                    <div className="space-y-1.5 pt-2 border-t border-slate-800">
                      <span className="ui-label text-slate-400 uppercase block">
                        Outros Grimórios
                      </span>
                      <div className={`grid grid-cols-4 ${isMobileLandscape ? 'gap-1.5' : 'gap-2'} items-start`}>
                        {extraOwned.map(renderOwnedGrimoireSlot)}
                      </div>
                    </div>
                  )}
                </>
              );
            })()}
          </div>
          )}

          {/* Bottom Bar: Clean Controls, Reset & Close/Save Button */}
          <div className={`${isMobileLandscape ? 'pt-1.5 gap-1.5 flex-nowrap' : 'pt-3 gap-2 flex-wrap'} border-t border-slate-800 flex items-center justify-between shrink-0`}>
            <div className="flex items-center gap-1.5">
              {!isMobileLandscape && (
                <span className="text-[10px] font-pixel text-slate-400">
                  Total: {(player.grimoireInventory?.length || GRIMOIRES.length)} grimórios
                </span>
              )}
              {onUnlockAll && (
                <button
                  type="button"
                  onClick={onUnlockAll}
                  className={`${isMobileLandscape ? 'px-2 py-1 text-[9px]' : 'px-2.5 py-1 text-[9px]'} rounded-none bg-emerald-950/90 hover:bg-emerald-900 border border-emerald-500/80 text-emerald-300 hover:text-white font-pixel flex items-center gap-1 cursor-pointer transition-colors`}
                  title="Desbloquear todas as masmorras, todos os grimórios, patente Mago Superior e títulos"
                >
                  <Unlock className="w-3 h-3" aria-hidden="true" />
                  <span>{isMobileLandscape ? 'LIBERAR' : 'LIBERAR TUDO'}</span>
                </button>
              )}
              {onResetProgress && (
                confirmReset ? (
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => {
                        onResetProgress();
                        setConfirmReset(false);
                      }}
                      className="px-2 py-1 rounded-none bg-rose-600 hover:bg-rose-500 text-white font-pixel text-[9px] font-bold cursor-pointer"
                    >
                      CONFIRMAR
                    </button>
                    <button
                      onClick={() => setConfirmReset(false)}
                      className="px-2 py-1 rounded-none bg-slate-800 hover:bg-slate-700 text-slate-300 font-pixel text-[9px] cursor-pointer"
                    >
                      CANCELAR
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => setConfirmReset(true)}
                    className={`${isMobileLandscape ? 'px-2 py-1 text-[9px]' : 'px-2.5 py-1 text-[9px]'} rounded-none bg-slate-900 hover:bg-rose-950 border border-slate-700 hover:border-rose-500 text-slate-400 hover:text-rose-300 font-pixel flex items-center gap-1 cursor-pointer transition-colors`}
                    title="Apagar progresso salvo (XP, grimórios e masmorras)"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>{isMobileLandscape ? 'RESETAR' : 'RESETAR CONTA'}</span>
                  </button>
                )
              )}
            </div>

            <button
              onClick={handleCloseAndSave}
              className={`arcade-btn ${isMobileLandscape ? 'px-3 py-1.5' : 'px-5 py-2.5'} ui-label rounded-none bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold border-2 border-amber-300 flex items-center gap-1.5 shadow-[0_0_15px_rgba(245,158,11,0.3)] cursor-pointer transition-all active:translate-y-0.5`}
            >
              <Check className="w-3.5 h-3.5 stroke-[3]" />
              <span>
                {isGrimoireLocked
                  ? 'VOLTAR À PARTIDA'
                  : isMobileLandscape
                    ? 'SALVAR & FECHAR'
                    : `FECHAR E SALVAR (${selectedGrimoire.name})`}
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Card completo reutilizado no Hover (tooltip flutuante) e no Clique (modal) */}
      {hoveredGrimoire && (
        <div
          style={calculateTooltipPosition(hoveredGrimoire.rect)}
          className="fixed z-[100] pointer-events-none"
        >
          <GrimoireDetailsCard
            grimoire={hoveredGrimoire.item}
            language={language}
            className="shadow-[0_10px_40px_rgba(0,0,0,0.95)] backdrop-blur-xl animate-scale-in"
          />
        </div>
      )}

      {/* Modal de Detalhes Completos do Grimório (mesmo card ao clicar no grimório selecionado) */}
      {isGrimoireDetailsOpen && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setIsGrimoireDetailsOpen(false)}
          className="fixed inset-0 z-[95] flex items-center justify-center bg-slate-950/85 backdrop-blur-sm p-3 animate-fade-in"
        >
          <div onClick={(e) => e.stopPropagation()} className="w-full max-w-md">
            <GrimoireDetailsCard
              grimoire={activeInspectorGrimoire}
              language={language}
              onClose={() => setIsGrimoireDetailsOpen(false)}
              className="max-h-[calc(var(--app-height,100svh)*0.90)] overflow-y-auto overflow-x-hidden scrollbar-thin"
            />
          </div>
        </div>
      )}

      {/* Avatar & Name Customizer Studio Modal */}
      <AvatarCustomizerModal
        isOpen={isCustomizerOpen}
        onClose={() => setIsCustomizerOpen(false)}
        currentName={player.name}
        currentConfig={player.avatarConfig}
        unlockedTitles={player.unlockedTitles || []}
        currentTitle={player.activeTitle || ''}
        unlockContext={unlockContext}
        onSave={(newName, newConfig, newTitle) => {
          if (onUpdateCharacter) {
            onUpdateCharacter(newName, newConfig);
          }
          if (onSelectTitle && newTitle !== undefined) {
            onSelectTitle(newTitle);
          }
        }}
      />
    </div>
  );
};
