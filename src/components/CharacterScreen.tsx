import React, { useState, useRef, useEffect } from 'react';
import { CardSkinId, CareerStats, CharacterState, GrimoireItem, TournamentDifficulty } from '../types';
import { AvatarConfig } from '../data/avatars';
import { MAGE_RANKS } from '../data/mageRanks';
import { AvatarMage } from './AvatarMage';
import { AvatarCustomizerModal } from './AvatarCustomizerModal';
import { GRIMOIRES } from '../data/equipment';
import { sounds } from '../audio/soundSystem';
import { ArcaneIcon } from './ArcaneIcon';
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
  Download,
  Upload,
  Copy
} from 'lucide-react';

interface CharacterScreenProps {
  player: CharacterState;
  onEquipGrimoire: (grimoire: GrimoireItem) => void;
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
    'Pacto do Eco Sombrio: Todas as mãos jogadas do Naipe Sombra aumentam permanentemente em +1 o Burst base dos feitiços.',
  vazio:
    'Pacto do Eco do Vazio: Todas as mãos jogadas do Naipe Vazio aumentam permanentemente em +1 o Burst base dos feitiços.',
  iluminado:
    'Pacto da Centelha Luminosa: Todas as cartas jogadas e pontuadas do Naipe Luz aumentam permanentemente em +1 o Dano base dos feitiços.'
};

interface GrimoireDetailsCardProps {
  grimoire: GrimoireItem;
  isEquipped: boolean;
  onClose?: () => void;
  className?: string;
}

const GrimoireDetailsCard: React.FC<GrimoireDetailsCardProps> = ({
  grimoire,
  isEquipped,
  onClose,
  className = ''
}) => {
  const rarityStyle = RARITY_STYLES[grimoire.rarity] || RARITY_STYLES.common;
  const suitData = getGrimoireSuitBadge(grimoire);
  const stats = getGrimoireStats(grimoire);
  const innateRule = INNATE_SUIT_RULE_TEXT[grimoire.deckTheme];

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
            <h3 className="ui-title text-amber-300 leading-snug">{grimoire.name}</h3>
            <div className="flex items-center gap-1.5 ui-label mt-1 flex-wrap">
              <span className={`px-1.5 py-0.5 border ${rarityStyle.bg} ${rarityStyle.border}`}>
                {getItemFullTypeLabel('grimoire', grimoire.rarity).toUpperCase()}
              </span>
              <span className={`font-bold flex items-center gap-1 ${suitData.color}`}>
                <SuitIcon suit={getGrimoireThemeIconSuit(grimoire.deckTheme)} size={12} />
                <span>{suitData.name}</span>
              </span>
              {isEquipped && (
                <span className="ui-label bg-amber-400 text-slate-950 px-1.5 py-0.5 font-black">
                  EQUIPADO
                </span>
              )}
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
        {grimoire.description}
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

      {grimoire.lore && (
        <p className="ui-body text-slate-400 italic border-t border-slate-800 pt-2">
          "{grimoire.lore}"
        </p>
      )}
    </div>
  );
};

export const CharacterScreen: React.FC<CharacterScreenProps> = ({
  player,
  onEquipGrimoire,
  onBack,
  onUpdateCharacter,
  onSelectTitle,
  onResetProgress,
  onUnlockAll,
  clearedDungeonIds = [],
  clearedTournamentDifficulties = [],
  careerStats,
  activeCardSkin = 'classic',
  onSelectCardSkin
}) => {
  const isMobileLandscape = useMobileLandscape();
  const [rightTab, setRightTab] = useState<'grimoires' | 'career'>('grimoires');
  const [isCustomizerOpen, setIsCustomizerOpen] = useState(false);
  const [isGrimoireDetailsOpen, setIsGrimoireDetailsOpen] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [isImportOpen, setIsImportOpen] = useState(false);
  const [importText, setImportText] = useState('');
  const [backupFeedback, setBackupFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const importFileInputRef = useRef<HTMLInputElement>(null);
  const equipped = player.equippedGrimoire || GRIMOIRES[0];
  const [selectedGrimoire, setSelectedGrimoire] = useState<GrimoireItem>(equipped);
  const [isDragOverEquip, setIsDragOverEquip] = useState(false);

  // Estado do Tooltip Flutuante Responsivo (nunca é cortado por containers overflow)
  const [hoveredGrimoire, setHoveredGrimoire] = useState<{
    item: GrimoireItem;
    rect: DOMRect;
  } | null>(null);

  const rankInfo = MAGE_RANKS[player.mageRank];
  const activeInspectorGrimoire = hoveredGrimoire?.item || selectedGrimoire || equipped;
  const inspectorRarityStyle = RARITY_STYLES[activeInspectorGrimoire.rarity] || RARITY_STYLES.common;
  const inspectorSuitData = getGrimoireSuitBadge(activeInspectorGrimoire);

  // Drag and Drop para Equipar (Eliminação Total de Glitch e Fricção de Cursor)
  const dragCounter = useRef(0);

  useEffect(() => {
    const handleGlobalDragEnd = () => {
      dragCounter.current = 0;
      setIsDragOverEquip(false);
    };
    window.addEventListener('dragend', handleGlobalDragEnd);
    return () => {
      window.removeEventListener('dragend', handleGlobalDragEnd);
    };
  }, []);

  const handleDragEnter = (e: React.DragEvent) => {
    e.preventDefault();
    dragCounter.current += 1;
    if (!isDragOverEquip) {
      setIsDragOverEquip(true);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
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
    setIsDragOverEquip(false);
    const grimoireId = e.dataTransfer.getData('text/plain');
    if (!grimoireId) return;

    const allGrimoires = player.grimoireInventory?.length ? player.grimoireInventory : GRIMOIRES;
    const targetGrimoire = allGrimoires.find((g) => g.id === grimoireId);
    if (targetGrimoire) {
      sounds.playEquip();
      onEquipGrimoire(targetGrimoire);
      setSelectedGrimoire(targetGrimoire);
    }
  };

  // Salvar Grimório Selecionado ao Fechar Inventário
  const handleCloseAndSave = () => {
    if (selectedGrimoire && selectedGrimoire.id !== player.equippedGrimoire?.id) {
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
          <span className="ui-label px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-none bg-amber-950/80 border-2 border-amber-500 text-amber-300 shadow">
            {rankInfo.title}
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
              ? 'border-amber-400 bg-amber-500/10 ring-4 ring-amber-400/40'
              : ''
          }`}
        >
          {/* Mage Identity Header */}
          <div className={`flex items-center justify-between border-b border-slate-800/80 ${isMobileLandscape ? 'pb-1' : 'pb-2.5'}`}>
            <div className="min-w-0 flex-1">
              <h2 className="ui-title text-white truncate">
                {player.name}
              </h2>
              {player.activeTitle && (
                <p className="ui-body font-semibold text-amber-300 mt-0.5 truncate">
                  {player.activeTitle}
                </p>
              )}
              {onSelectTitle && (
                <select
                  value={player.activeTitle || ''}
                  onChange={(e) => {
                    sounds.playCardSelect();
                    onSelectTitle(e.target.value);
                  }}
                  className={`mt-1 rounded bg-slate-950 border border-slate-700 text-amber-200 ui-label outline-none cursor-pointer w-full max-w-[220px] ${isMobileLandscape ? 'px-1.5 py-0.5' : 'px-2 py-1'}`}
                  title="Selecionar Título Arcano"
                >
                  <option value="">Sem Título</option>
                  {(player.unlockedTitles || []).map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              )}
            </div>
          </div>

          {/* Avatar Graphic aumentado + botão apenas com ícone de paleta (sem texto "PERSONALIZAR") */}
          <div className={`flex items-center justify-center ${isMobileLandscape ? 'py-1' : 'py-3'}`}>
            <button
              type="button"
              onClick={() => setIsCustomizerOpen(true)}
              aria-label="Personalizar Mago"
              title="Personalizar Mago"
              className="relative cursor-pointer transition-transform hover:scale-105 group"
            >
              <AvatarMage
                form={player.form}
                hasTransformed={player.hasTransformed}
                isBurstActive={player.isBurstActive}
                size="large"
                config={player.avatarConfig}
                grimoireRarity={equipped?.rarity}
              />
              <span className="absolute -bottom-1.5 -right-1.5 w-7 h-7 rounded-full bg-slate-900 group-hover:bg-amber-500 text-amber-300 group-hover:text-slate-950 border-2 border-amber-400 flex items-center justify-center shadow-lg transition-colors z-20">
                <Palette className="w-3.5 h-3.5" aria-hidden="true" />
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
                ? 'border-amber-300 ring-4 ring-amber-400/60 bg-amber-500/20'
                : activeInspectorGrimoire.id === equipped.id
                ? 'border-amber-400/90'
                : 'border-indigo-400/80 ring-1 ring-indigo-400/40'
            }`}
          >
            {isDragOverEquip && (
              <div className="absolute inset-0 bg-amber-500/25 backdrop-blur-[2px] flex items-center justify-center z-20 pointer-events-none select-none">
                <span className="ui-label font-black text-amber-300 bg-slate-950/95 border-2 border-amber-400 px-3.5 py-2 rounded-none shadow-2xl animate-pulse pointer-events-none select-none">
                  SOLTE AQUI PARA EQUIPAR
                </span>
              </div>
            )}

            <div className={`transition-opacity duration-150 ${isDragOverEquip ? 'pointer-events-none opacity-30 select-none' : ''}`}>
              <div className={`flex items-center ${isMobileLandscape ? 'gap-2.5' : 'gap-3'}`}>
                <div className={`${isMobileLandscape ? 'p-1.5' : 'p-2'} rounded-none bg-slate-950 border-2 border-amber-400/60 shadow-[0_0_15px_rgba(251,191,36,0.3)] shrink-0`}>
                  <ArcaneIcon id={activeInspectorGrimoire.id} type="grimoire" size={isMobileLandscape ? 'lg' : 'xl'} />
                </div>

                <div className="min-w-0 flex-1">
                  <h3 className="ui-subtitle text-amber-300 leading-snug break-words">
                    {activeInspectorGrimoire.name}
                  </h3>

                  <div className="flex items-center gap-1.5 ui-label mt-1 flex-wrap">
                    <span className={`font-bold flex items-center gap-1 ${inspectorSuitData.color}`}>
                      <SuitIcon suit={getGrimoireThemeIconSuit(activeInspectorGrimoire.deckTheme)} size={12} />
                      <span>{inspectorSuitData.name}</span>
                    </span>
                    <span
                      className={`ui-label px-1.5 py-0.5 rounded-none border ${inspectorRarityStyle.bg} ${inspectorRarityStyle.border}`}
                    >
                      {getItemFullTypeLabel('grimoire', activeInspectorGrimoire.rarity).toUpperCase()}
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
                  setRightTab('career');
                }}
                className={`${isMobileLandscape ? 'px-2.5 py-1' : 'px-3.5 py-1.5'} rounded-none ui-label border-2 flex items-center gap-1.5 cursor-pointer transition-colors ${
                  rightTab === 'career'
                    ? 'bg-amber-400 text-slate-950 border-amber-300 shadow-md'
                    : 'bg-slate-950 text-slate-300 border-slate-700 hover:border-amber-400/60'
                }`}
              >
                <Trophy className="w-3.5 h-3.5" />
                <span>CARREIRA & SKINS</span>
              </button>
            </div>
          </div>

          {rightTab === 'career' ? (
            <div className={`flex-1 min-h-0 overflow-y-auto overflow-x-hidden px-1 scrollbar-thin space-y-4 ${isMobileLandscape ? 'py-2' : 'py-3'}`}>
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
                    { label: 'Runs Sem Contratos', value: String(careerStats?.perfectRunsNoContracts || 0), color: 'text-indigo-300' },
                    { label: 'Recorde Torre Infinita', value: (careerStats?.bestEndlessFloor || 0) > 0 ? `Andar ${careerStats?.bestEndlessFloor}` : '—', color: 'text-violet-300' },
                    { label: 'Torneios Vencidos', value: String(careerStats?.tournamentsWon || 0), color: 'text-amber-300' },
                    { label: 'Mão Mais Jogada', value: topHand ? `${topHand[0]} (${topHand[1]})` : '—', color: 'text-slate-100' }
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

              {/* Coleção de Skins de Carta */}
              <div className="space-y-2">
                <span className="ui-label text-amber-300 uppercase block">
                  Skins de Carta & Baralho
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {CARD_SKINS.map((skin) => {
                    const unlocked = isCardSkinUnlocked(skin.id, clearedDungeonIds, clearedTournamentDifficulties);
                    const isActive = activeCardSkin === skin.id;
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
                            ? 'bg-amber-950/50 border-amber-400 cursor-pointer'
                            : unlocked
                              ? 'bg-slate-950/80 border-slate-700 hover:border-amber-400/70 cursor-pointer'
                              : 'bg-slate-950/50 border-slate-800 opacity-60 cursor-not-allowed'
                        }`}
                      >
                        <div className={`w-10 h-14 shrink-0 border-2 ${skin.deckBackClass} ${skin.deckBorderClass} flex items-center justify-center`}>
                          <span className={`text-sm ${skin.deckEmblemClass.split(' ')[0]}`}>✦</span>
                        </div>
                        <div className="min-w-0 flex-1 space-y-0.5">
                          <div className="flex items-center justify-between gap-1">
                            <span className="ui-subtitle text-slate-100 truncate">{skin.name}</span>
                            {isActive ? (
                              <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                            ) : !unlocked ? (
                              <Lock className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                            ) : null}
                          </div>
                          <span className="ui-body text-slate-300 block leading-snug">{skin.description}</span>
                          <span className={`ui-label block ${unlocked ? 'text-emerald-300' : 'text-amber-300'}`}>
                            {isActive ? 'EQUIPADA' : unlocked ? 'DISPONÍVEL' : skin.unlockLabel}
                          </span>
                        </div>
                      </button>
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
          /* Grid Area: 5 colunas x 4 linhas pré-definidas (Élfico, Sombrio, Vazio, Luz) */
          <div className={`flex-1 min-h-0 overflow-y-auto px-1 scrollbar-thin ${isMobileLandscape ? 'py-1.5' : 'py-2.5'}`}>
            <div className={`grid grid-cols-5 ${isMobileLandscape ? 'gap-1.5' : 'gap-2'} items-start content-start`}>
              {(() => {
                const owned = player.grimoireInventory?.length ? player.grimoireInventory : GRIMOIRES;
                const ownedById = new Map(owned.map((g) => [g.id, g]));
                const fixedIds: (string | null)[] = [
                  // 1. Élfico (Comum, Raro, Épico, Lendário, Único)
                  'gr-com-elfico', 'gr-rar-elfico', 'gr-epi-elfico', 'gr-leg-elfico', 'gr-uni-elfico',
                  // 2. Sombrio (a partir de Raro)
                  null, 'gr-rar-sombrio', 'gr-epi-sombrio', 'gr-leg-sombrio', 'gr-uni-sombrio',
                  // 3. Vazio (a partir de Raro)
                  null, 'gr-rar-vazio', 'gr-epi-vazio', 'gr-leg-vazio', 'gr-uni-kohn',
                  // 4. Iluminado (a partir de Raro)
                  null, 'gr-rar-iluminado', 'gr-epi-aurora', 'gr-leg-iluminado', 'gr-uni-iluminado'
                ];
                const extraOwned = owned.filter((g) => !fixedIds.includes(g.id));
                const renderOwnedGrimoireSlot = (g: GrimoireItem) => (
                  <GrimoireSlot
                    key={g.id}
                    grimoire={g}
                    isEquipped={equipped.id === g.id}
                    isSelected={selectedGrimoire.id === g.id}
                    onSelect={() => setSelectedGrimoire(g)}
                    onDoubleClick={() => {
                      sounds.playEquip();
                      setSelectedGrimoire(g);
                      onEquipGrimoire(g);
                    }}
                    onHover={(item, rect) => {
                      setHoveredGrimoire(item && rect ? { item, rect } : null);
                    }}
                  />
                );

                return [
                  ...fixedIds.map((id, idx) => {
                    if (id === null) {
                      return (
                        <div
                          key={`spacer-${idx}`}
                          aria-hidden="true"
                          className="w-full h-28 sm:h-32 rounded-none border border-dashed border-slate-800/40 bg-slate-950/15"
                        />
                      );
                    }
                    const g = ownedById.get(id);
                    if (!g) {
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
                          className={`w-full h-28 sm:h-32 rounded-none p-2 border-2 border-dashed ${rarityStyle.border} bg-slate-950/40 opacity-50 flex flex-col items-center justify-center gap-1 text-center select-none`}
                        >
                          <Lock className="w-4 h-4 text-slate-500" aria-hidden="true" />
                          <span className={`ui-label ${rarityStyle.text} leading-tight`}>
                            {rarityStyle.name.toUpperCase()}
                          </span>
                          <span className="text-[9px] font-pixel text-slate-400 line-clamp-2 leading-tight">
                            {def?.name || 'Bloqueado'}
                          </span>
                        </div>
                      );
                    }
                    return renderOwnedGrimoireSlot(g);
                  }),
                  ...extraOwned.map(renderOwnedGrimoireSlot)
                ];
              })()}
            </div>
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
              className={`arcade-btn ${isMobileLandscape ? 'px-3 py-1.5 text-[10px]' : 'px-5 py-2.5 text-xs'} rounded-none bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-pixel font-bold border-2 border-amber-300 flex items-center gap-1.5 shadow-[0_0_15px_rgba(245,158,11,0.3)] cursor-pointer transition-all active:translate-y-0.5`}
            >
              <Check className="w-3.5 h-3.5 stroke-[3]" />
              <span>{isMobileLandscape ? 'SALVAR & FECHAR' : `FECHAR E SALVAR (${selectedGrimoire.name})`}</span>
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
            isEquipped={equipped.id === hoveredGrimoire.item.id}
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
              isEquipped={equipped.id === activeInspectorGrimoire.id}
              onClose={() => setIsGrimoireDetailsOpen(false)}
              className="max-h-[90dvh] overflow-y-auto overflow-x-hidden scrollbar-thin"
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
