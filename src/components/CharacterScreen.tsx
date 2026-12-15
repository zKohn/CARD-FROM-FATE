import React, { useState, useRef, useEffect } from 'react';
import { CharacterState, GrimoireItem } from '../types';
import { AvatarConfig } from '../data/avatars';
import { MAGE_RANKS } from '../data/mageRanks';
import { AvatarMage } from './AvatarMage';
import { AvatarCustomizerModal } from './AvatarCustomizerModal';
import { GRIMOIRES } from '../data/equipment';
import { sounds } from '../audio/soundSystem';
import { ArcaneIcon } from './ArcaneIcon';
import { GrimoireSlot } from './InventorySlot';
import { RARITY_STYLES } from '../utils/equipmentStyle';
import { getGrimoireSuitBadge } from '../utils/deck';
import { useIsMobileLandscape } from '../hooks/useIsMobileLandscape';
import {
  ArrowLeft,
  BookOpen,
  Palette,
  Check,
  RotateCcw,
  Unlock,
  Lock
} from 'lucide-react';

interface CharacterScreenProps {
  player: CharacterState;
  onEquipGrimoire: (grimoire: GrimoireItem) => void;
  onBack: () => void;
  onUpdateCharacter?: (name: string, config: AvatarConfig) => void;
  onSelectTitle?: (title: string) => void;
  onResetProgress?: () => void;
  onUnlockAll?: () => void;
}

export const CharacterScreen: React.FC<CharacterScreenProps> = ({
  player,
  onEquipGrimoire,
  onBack,
  onUpdateCharacter,
  onSelectTitle,
  onResetProgress,
  onUnlockAll
}) => {
  const isMobileLandscape = useIsMobileLandscape();
  const [isCustomizerOpen, setIsCustomizerOpen] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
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
    const tooltipWidth = Math.min(320, typeof window !== 'undefined' ? window.innerWidth - 32 : 320);
    const tooltipHeight = 240;
    const viewportWidth = typeof window !== 'undefined' ? window.innerWidth : 1280;
    const viewportHeight = typeof window !== 'undefined' ? window.innerHeight : 800;

    const centerX = rect.left + rect.width / 2;
    const left = Math.max(16, Math.min(viewportWidth - tooltipWidth - 16, centerX - tooltipWidth / 2));

    // Se houver espaço abaixo do card, posiciona abaixo; senão, posiciona acima
    let top = rect.bottom + 8;
    if (top + tooltipHeight > viewportHeight - 16) {
      top = Math.max(16, rect.top - tooltipHeight - 8);
    }

    return {
      left: `${left}px`,
      top: `${top}px`
    };
  };

  return (
    <div className={`w-full h-full flex flex-col justify-between ${isMobileLandscape ? 'p-2 overflow-hidden' : 'p-2.5 sm:p-6 overflow-y-auto md:overflow-hidden'} bg-slate-950/45 text-slate-100 select-none relative z-10 animate-fade-in`}>
      {/* Top Header Bar */}
      <div className={`flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 shrink-0 ${isMobileLandscape ? 'pb-1.5' : 'pb-2 sm:pb-3'}`}>
        <button
          onClick={handleCloseAndSave}
          className={`arcade-btn ${isMobileLandscape ? 'px-2.5 py-1 text-[10px]' : 'px-3 py-1.5 sm:px-4 sm:py-2 text-[10px] sm:text-xs'} rounded-none bg-slate-900 hover:bg-slate-800 border-2 border-slate-700 hover:border-amber-400 text-slate-200 hover:text-white font-pixel flex items-center gap-1.5 cursor-pointer transition-colors shadow active:translate-y-1`}
        >
          <ArrowLeft className="w-3.5 h-3.5 text-amber-400" />
          <span>FECHAR</span>
        </button>

        <div className="flex items-center gap-2">
          <span className={`font-header font-black text-amber-300 drop-shadow-[0_2px_8px_rgba(251,191,36,0.3)] ${isMobileLandscape ? 'text-sm' : 'text-sm sm:text-xl'}`}>
            PERFIL & GRIMÓRIOS
          </span>
          <span className={`${isMobileLandscape ? 'text-[9px] px-1.5 py-0.5' : 'text-[10px] sm:text-xs px-2 py-0.5 sm:px-2.5 sm:py-1'} font-pixel rounded-none bg-amber-950/80 border-2 border-amber-500 text-amber-300 font-bold shadow`}>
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
          className={`game-bevel ${isMobileLandscape ? 'col-span-5 p-2 gap-1.5 overflow-y-auto scrollbar-none' : 'md:col-span-5 p-3 sm:p-4 gap-2.5 md:overflow-y-auto scrollbar-none'} flex flex-col justify-between rounded-none transition-colors duration-150 ${
            isDragOverEquip
              ? 'border-amber-400 bg-amber-500/10 ring-4 ring-amber-400/40'
              : ''
          }`}
        >
          {/* Mage Identity Header */}
          <div className={`flex items-center justify-between border-b border-slate-800/80 ${isMobileLandscape ? 'pb-1' : 'pb-2.5'}`}>
            <div>
              <h2 className={`font-header font-black text-white ${isMobileLandscape ? 'text-sm' : 'text-lg sm:text-xl'}`}>
                {player.name}
              </h2>
              {player.activeTitle && (
                <p className={`font-body font-semibold text-amber-300 ${isMobileLandscape ? 'text-[9px]' : 'text-[11px]'} mt-0.5`}>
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
                  className={`mt-1 rounded bg-slate-950 border border-slate-700 text-amber-200 font-pixel outline-none cursor-pointer ${isMobileLandscape ? 'px-1.5 py-0.5 text-[10px]' : 'px-2 py-1 text-[9px]'}`}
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

          {/* Avatar Graphic with Pulsing Aura + Customize Button */}
          <div className={`flex ${isMobileLandscape ? 'flex-row items-center justify-center gap-3 py-1' : 'flex-col items-center justify-center py-3 gap-4'}`}>
            <div
              onClick={() => setIsCustomizerOpen(true)}
              className={`cursor-pointer transition-transform ${isMobileLandscape ? 'scale-90 hover:scale-95 shrink-0' : 'scale-110 sm:scale-125 hover:scale-[1.3] my-2'}`}
            >
              <AvatarMage
                form={player.form}
                hasTransformed={player.hasTransformed}
                isBurstActive={player.isBurstActive}
                size={isMobileLandscape ? 'small' : 'large'}
                config={player.avatarConfig}
                grimoireRarity={equipped?.rarity}
              />
            </div>

            <button
              onClick={() => setIsCustomizerOpen(true)}
              className={`arcade-btn ${isMobileLandscape ? 'px-3 py-1.5 text-[10px]' : 'px-4 py-2 text-xs'} rounded-xl bg-slate-800 hover:bg-amber-500 hover:text-slate-950 text-amber-300 font-pixel border border-amber-500/60 hover:border-amber-300 flex items-center gap-1.5 transition-all cursor-pointer shadow`}
            >
              <Palette className="w-3.5 h-3.5" />
              <span>{isMobileLandscape ? 'PERSONALIZAR' : 'PERSONALIZAR MAGO'}</span>
            </button>
          </div>

          {/* ACTIVE / INSPECTED GRIMOIRE SPOTLIGHT CARD (ALVO DE ARRASTE E PAINEL DE INSPEÇÃO RESPONSIVO) */}
          <div
            className={`bg-gradient-to-br from-indigo-950/80 via-slate-900 to-slate-950 border-2 rounded-none ${isMobileLandscape ? 'p-2' : 'p-3.5'} shadow-2xl relative overflow-hidden transition-colors duration-150 ${
              isDragOverEquip
                ? 'border-amber-300 ring-4 ring-amber-400/60 bg-amber-500/20'
                : activeInspectorGrimoire.id === equipped.id
                ? 'border-amber-400/90'
                : 'border-indigo-400/80 ring-1 ring-indigo-400/40'
            }`}
          >
            {isDragOverEquip && (
              <div className="absolute inset-0 bg-amber-500/25 backdrop-blur-[2px] flex items-center justify-center z-20 pointer-events-none select-none">
                <span className="font-pixel text-xs font-black text-amber-300 bg-slate-950/95 border-2 border-amber-400 px-3.5 py-2 rounded-none shadow-2xl animate-pulse pointer-events-none select-none">
                  SOLTE AQUI PARA EQUIPAR
                </span>
              </div>
            )}

            <div className={`transition-opacity duration-150 ${isDragOverEquip ? 'pointer-events-none opacity-30 select-none' : ''}`}>
              <div className={`flex items-center ${isMobileLandscape ? 'gap-2' : 'gap-3'}`}>
                <div className={`${isMobileLandscape ? 'p-1' : 'p-2'} rounded-none bg-slate-950 border-2 border-amber-400/60 shadow-[0_0_15px_rgba(251,191,36,0.3)] shrink-0`}>
                  <ArcaneIcon id={activeInspectorGrimoire.id} type="grimoire" size={isMobileLandscape ? 'md' : 'xl'} />
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between">
                    <span
                      className={`font-pixel text-[10px] px-1.5 py-0.5 rounded-none font-black ${
                        activeInspectorGrimoire.id === equipped.id
                          ? 'bg-amber-400 text-slate-950'
                          : 'bg-indigo-500 text-white'
                      }`}
                    >
                      {activeInspectorGrimoire.id === equipped.id ? 'ATIVO' : 'INSPECIONANDO'}
                    </span>
                    <span
                      className={`font-pixel text-[10px] px-1.5 py-0.5 rounded-none border ${inspectorRarityStyle.bg} ${inspectorRarityStyle.border}`}
                    >
                      {inspectorRarityStyle.name.toUpperCase()}
                    </span>
                  </div>

                  <h3 className={`font-header font-black text-amber-300 mt-0.5 leading-snug break-words ${isMobileLandscape ? 'text-xs' : 'text-base mt-1'}`}>
                    {activeInspectorGrimoire.name}
                  </h3>

                  <div className={`flex items-center gap-1.5 font-pixel text-slate-300 mt-0.5 ${isMobileLandscape ? 'text-[10px]' : 'text-[10px] gap-2'}`}>
                    <span className={`font-bold ${inspectorSuitData.color}`}>
                      {inspectorSuitData.symbol} {inspectorSuitData.name}
                    </span>
                    <span>•</span>
                    <span className="text-amber-400 font-bold">Máx: {activeInspectorGrimoire.maxHandAllowed}</span>
                  </div>
                </div>
              </div>

              {/* Descrição Completa e Responsiva do Grimório (Sem cortes nem reticências) */}
              <div className={`${isMobileLandscape ? 'mt-1.5 p-1.5 text-[10px] max-h-14' : 'mt-2.5 p-2 text-xs max-h-24'} rounded-none bg-slate-950/70 border border-slate-800 text-slate-200 font-body leading-snug overflow-y-auto scrollbar-thin`}>
                {activeInspectorGrimoire.description}
              </div>

              {/* Quick Stat Highlights */}
              <div className={`grid grid-cols-3 gap-1 ${isMobileLandscape ? 'mt-1.5 pt-1 text-[9px]' : 'mt-2.5 pt-2 text-[10px] gap-1.5'} border-t border-slate-800 font-pixel`}>
                <div className={`bg-slate-950/80 ${isMobileLandscape ? 'p-1' : 'p-1.5'} rounded-none text-center border border-slate-800`}>
                  <span className="text-slate-400 block text-[10px]">MÃOS</span>
                  <span className="text-amber-300 font-bold">{activeInspectorGrimoire.maxSpells}</span>
                </div>
                <div className={`bg-slate-950/80 ${isMobileLandscape ? 'p-1' : 'p-1.5'} rounded-none text-center border border-slate-800`}>
                  <span className="text-slate-400 block text-[10px]">DESC.</span>
                  <span className="text-cyan-300 font-bold">{activeInspectorGrimoire.discards}</span>
                </div>
                <div className={`bg-slate-950/80 ${isMobileLandscape ? 'p-1' : 'p-1.5'} rounded-none text-center border border-slate-800`}>
                  <span className="text-slate-400 block text-[10px]">JOKERS</span>
                  <span className="text-purple-300 font-bold">+{activeInspectorGrimoire.jokersAdded}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Vitalidade Intrínseca do Mago (Apenas Sua Própria Vida) */}
          <div className={`${isMobileLandscape ? 'p-1.5 text-[10px]' : 'p-3 text-xs'} rounded-none bg-slate-950/80 border-2 border-emerald-500/70 shadow flex items-center justify-between`}>
            <span className="text-slate-300 font-pixel flex items-center gap-1.5">
              <span className="text-emerald-400">❤️</span> {isMobileLandscape ? 'VIDA:' : 'VITALIDADE DO MAGO:'}
            </span>
            <span className={`text-emerald-400 font-black font-pixel ${isMobileLandscape ? 'text-xs' : 'text-sm sm:text-base'}`}>{player.maxHp} HP</span>
          </div>
        </div>

        {/* RIGHT COLUMN: MODERN INVENTORY GRID (ICON TILES + DRAG TO EQUIP) */}
        <div className={`${isMobileLandscape ? 'col-span-7 p-2 min-h-0 overflow-hidden' : 'md:col-span-7 p-3 sm:p-4 md:overflow-hidden'} flex flex-col justify-between bg-slate-900/60 border-2 border-slate-800 rounded-none shadow-2xl`}>
          {/* Inventory Header */}
          <div className={`flex items-center justify-between border-b border-slate-800 shrink-0 ${isMobileLandscape ? 'pb-1.5' : 'pb-3'}`}>
            <div className="flex items-center gap-2">
              <div className={`${isMobileLandscape ? 'px-2.5 py-1 text-[10px]' : 'px-4 py-2 text-xs'} rounded-none font-pixel font-bold bg-amber-400 text-slate-950 border-2 border-amber-300 shadow-md flex items-center gap-1.5`}>
                <BookOpen className="w-3.5 h-3.5" />
                <span>{isMobileLandscape ? `GRIMÓRIOS (${player.grimoireInventory?.length || GRIMOIRES.length})` : `BIBLIOTECA DE GRIMÓRIOS (${player.grimoireInventory?.length || GRIMOIRES.length})`}</span>
              </div>
            </div>
          </div>

          {/* Grid Area: 5 colunas x 4 linhas pré-definidas (Élfico, Sombrio, Vazio, Luz) */}
          <div className={`flex-1 min-h-0 overflow-y-auto px-1 scrollbar-thin ${isMobileLandscape ? 'py-1.5' : 'py-2.5'}`}>
            <div className={`grid grid-cols-5 ${isMobileLandscape ? 'gap-1.5' : 'gap-2'} items-start content-start`}>
              {(() => {
                const owned = player.grimoireInventory?.length ? player.grimoireInventory : GRIMOIRES;
                const ownedById = new Map(owned.map((g) => [g.id, g]));
                const fixedIds = [
                  // 1. Élfico
                  'gr-com-elfico', 'gr-rar-elfico', 'gr-epi-elfico', 'gr-leg-elfico', 'gr-uni-elfico',
                  // 2. Sombrio
                  'gr-com-sombrio', 'gr-rar-sombrio', 'gr-epi-sombrio', 'gr-leg-sombrio', 'gr-uni-sombrio',
                  // 3. Vazio
                  'gr-com-vazio', 'gr-rar-vazio', 'gr-epi-vazio', 'gr-leg-vazio', 'gr-uni-kohn',
                  // 4. Luz
                  'gr-com-iluminado', 'gr-rar-iluminado', 'gr-epi-aurora', 'gr-leg-iluminado', 'gr-uni-iluminado'
                ];
                const extraOwned = owned.filter((g) => !fixedIds.includes(g.id));

                return [
                  ...fixedIds.map((id) => {
                    const g = ownedById.get(id);
                    if (!g) {
                      const def = GRIMOIRES.find((item) => item.id === id);
                      const rarityStyle = RARITY_STYLES[def?.rarity || 'common'] || RARITY_STYLES.common;
                      return (
                        <div
                          key={id}
                          title={def ? `${def.name} (Bloqueado)` : 'Bloqueado'}
                          className={`w-full h-28 sm:h-32 rounded-none p-2 border-2 border-dashed ${rarityStyle.border} bg-slate-950/40 opacity-45 flex flex-col items-center justify-center gap-1 text-center select-none`}
                        >
                          <Lock className="w-4 h-4 text-slate-500" aria-hidden="true" />
                          <span className="text-[9px] font-pixel text-slate-400 line-clamp-2 leading-tight">
                            {def?.name || 'Bloqueado'}
                          </span>
                        </div>
                      );
                    }
                    const isEquipped = equipped.id === g.id;
                    const isSelected = selectedGrimoire.id === g.id;
                    return (
                      <GrimoireSlot
                        key={g.id}
                        grimoire={g}
                        isEquipped={isEquipped}
                        isSelected={isSelected}
                        onSelect={() => setSelectedGrimoire(g)}
                        onDoubleClick={() => {
                          sounds.playEquip();
                          setSelectedGrimoire(g);
                          onEquipGrimoire(g);
                        }}
                        onHover={(item, rect) => {
                          if (item && rect) {
                            setHoveredGrimoire({ item, rect });
                          } else {
                            setHoveredGrimoire(null);
                          }
                        }}
                      />
                    );
                  }),
                  ...extraOwned.map((g) => (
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
                        if (item && rect) {
                          setHoveredGrimoire({ item, rect });
                        } else {
                          setHoveredGrimoire(null);
                        }
                      }}
                    />
                  ))
                ];
              })()}
            </div>
          </div>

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
                  title="Desbloquear todas as masmorras, 25 grimórios, patente Mago Superior e títulos"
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

      {/* FLOATING RESPONSIVE TOOLTIP PARA GRIMÓRIOS (RENDERIZADO NO ROOT - NUNCA CORTA) */}
      {hoveredGrimoire && (
        <div
          style={calculateTooltipPosition(hoveredGrimoire.rect)}
          className="fixed z-[100] w-72 sm:w-80 max-w-[calc(100vw-32px)] p-3.5 rounded-none bg-slate-950/98 border-2 border-amber-500/80 shadow-[0_10px_40px_rgba(0,0,0,0.95)] backdrop-blur-xl pointer-events-none animate-scale-in"
        >
          <div className="flex items-start justify-between border-b border-slate-800 pb-2 mb-2">
            <div className="flex items-center gap-2">
              <ArcaneIcon id={hoveredGrimoire.item.id} type="grimoire" size="sm" />
              <div>
                <h4 className="font-header font-black text-sm text-amber-300 leading-tight">
                  {hoveredGrimoire.item.name}
                </h4>
                <div className="flex items-center gap-1.5 text-[9px] font-pixel mt-1 flex-wrap">
                  <span
                    className={`px-1.5 py-0.2 rounded-none border font-bold ${
                      (RARITY_STYLES[hoveredGrimoire.item.rarity] || RARITY_STYLES.common).bg
                    } ${(RARITY_STYLES[hoveredGrimoire.item.rarity] || RARITY_STYLES.common).border}`}
                  >
                    {(RARITY_STYLES[hoveredGrimoire.item.rarity] || RARITY_STYLES.common).name.toUpperCase()}
                  </span>
                  <span className="text-slate-400">•</span>
                  <span className="text-[10px] font-pixel text-emerald-400 font-bold">
                    BARALHO: {hoveredGrimoire.item.deckTheme.toUpperCase()}
                  </span>
                </div>
              </div>
            </div>

            {equipped.id === hoveredGrimoire.item.id && (
              <span className="font-pixel text-[10px] bg-amber-400 text-slate-950 px-1.5 py-0.5 rounded-none font-black shrink-0">
                EQUIPADO
              </span>
            )}
          </div>

          <div className="grid grid-cols-2 gap-1.5 text-[10px] font-pixel">
            <div className="p-1.5 rounded-none bg-slate-900/90 border border-slate-800 flex items-center justify-between">
              <span className="text-slate-400 text-[10px]">MÃO MÁX:</span>
              <span className="text-amber-300 font-bold">{hoveredGrimoire.item.maxHandAllowed}</span>
            </div>
            <div className="p-1.5 rounded-none bg-slate-900/90 border border-slate-800 flex items-center justify-between">
              <span className="text-slate-400 text-[10px]">JOKERS:</span>
              <span className="text-purple-300 font-bold">+{hoveredGrimoire.item.jokersAdded}</span>
            </div>
            <div className="p-1.5 rounded-none bg-slate-900/90 border border-slate-800 flex items-center justify-between">
              <span className="text-slate-400 text-[10px]">MÃOS:</span>
              <span className="text-cyan-300 font-bold">{hoveredGrimoire.item.maxSpells}</span>
            </div>
            <div className="p-1.5 rounded-none bg-slate-900/90 border border-slate-800 flex items-center justify-between">
              <span className="text-slate-400 text-[10px]">DESCARTES:</span>
              <span className="text-teal-300 font-bold">{hoveredGrimoire.item.discards}</span>
            </div>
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
