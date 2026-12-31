import React, { useState, useEffect } from 'react';
import { AvatarConfig, DEFAULT_MAGE_AVATAR } from '../data/avatars';
import {
  CosmeticUnlockContext,
  UNLOCKABLE_ACCESSORIES,
  UNLOCKABLE_EXPRESSIONS,
  UNLOCKABLE_EYE_COLORS,
  UNLOCKABLE_HAIR_COLORS,
  UNLOCKABLE_HAIR_STYLES,
  UNLOCKABLE_ROBES,
  UNLOCKABLE_ROBE_COLORS
} from '../data/cosmeticsAndEasterEggs';
import { AnimePortrait } from './AnimePortrait';
import { sounds } from '../audio/soundSystem';
import { useMobileLandscape } from '../hooks/useMobileLandscape';
import {
  X,
  Check,
  Dices,
  Palette,
  Lock,
  CircleOff,
  Sparkles,
  Moon,
  Sun,
  Orbit
} from 'lucide-react';
import { SuitIcon } from './SuitIcon';
import { CardSuit } from '../types';

interface AvatarCustomizerModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentName: string;
  currentConfig?: AvatarConfig;
  unlockedTitles?: string[];
  currentTitle?: string;
  unlockContext?: CosmeticUnlockContext;
  onSave: (name: string, config: AvatarConfig, title?: string) => void;
}

export const AvatarCustomizerModal: React.FC<AvatarCustomizerModalProps> = ({
  isOpen,
  onClose,
  currentName,
  currentConfig,
  unlockedTitles = [],
  currentTitle = '',
  unlockContext,
  onSave
}) => {
  const isMobileLandscape = useMobileLandscape();
  const [name, setName] = useState(currentName || 'Mago');
  const [selectedTitle, setSelectedTitle] = useState(currentTitle || '');
  const [config, setConfig] = useState<AvatarConfig>(() => {
    const base = currentConfig || DEFAULT_MAGE_AVATAR;
    return base.accessory === 'mask' ? { ...base, accessory: 'none' } : base;
  });

  const ctx: CosmeticUnlockContext = unlockContext || {
    clearedDungeonIds: [],
    clearedTournamentDifficulties: [],
    discoveredEasterEggs: [],
    bestEndlessFloor: 0,
    playerRank: 'APRENDIZ',
    claimedMissionIds: []
  };

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  // Opções de personalização
  const skinOptions = [
    { label: 'Pêssego Claro', color: '#fed7aa', shadow: '#ea580c' },
    { label: 'Dourado Solar', color: '#fef08a', shadow: '#ca8a04' },
    { label: 'Bronze Quente', color: '#d97706', shadow: '#92400e' },
    { label: 'Terracota Escuro', color: '#78350f', shadow: '#451a03' },
    { label: 'Alvo Neve', color: '#f8fafc', shadow: '#cbd5e1' },
    { label: 'Sombrio Noturno', color: '#475569', shadow: '#1e293b' },
    { label: 'Canela Morena', color: '#b45309', shadow: '#78350f' },
    { label: 'Safira Marinha', color: '#0284c7', shadow: '#075985' }
  ];

  const hairStyleOptions: {
    id: AvatarConfig['hairStyle'];
    label: string;
    locked?: boolean;
    unlockHint?: string;
  }[] = [
    // 10 estilos iniciais desbloqueados
    { id: 'spiky', label: 'Espinhos Flamejantes' },
    { id: 'classic_short', label: 'Corte Simples Tradicional' },
    { id: 'short_neat', label: 'Curto Afilado' },
    { id: 'flowing_elf', label: 'Esvoaçante Élfico' },
    { id: 'ponytail', label: 'Rabo de Cavalo Alto' },
    { id: 'bob_bangs', label: 'Chanel com Franja Reta' },
    { id: 'long_wavy', label: 'Ondulado Longo Majestoso' },
    { id: 'messy_curls', label: 'Cachos Completos' },
    { id: 'side_swept', label: 'Franja Lateral Assimétrica' },
    { id: 'short_beard', label: 'Curto + Barba Cerrada' },
    // 14 estilos desbloqueáveis como recompensa de missões
    ...UNLOCKABLE_HAIR_STYLES.map((hs) => ({
      id: hs.id,
      label: hs.label,
      locked: !hs.isUnlocked(ctx),
      unlockHint: hs.unlockLabel
    }))
  ];

  const expressionOptions: {
    id: NonNullable<AvatarConfig['expression']>;
    label: string;
    locked?: boolean;
    unlockHint?: string;
  }[] = [
    // 10 expressões iniciais desbloqueadas
    { id: 'heroic', label: 'Confiante' },
    { id: 'focused', label: 'Focado' },
    { id: 'smiling', label: 'Amigável' },
    { id: 'fierce', label: 'Feroz' },
    { id: 'mysterious', label: 'Misterioso' },
    { id: 'calm', label: 'Sereno' },
    { id: 'glance_left', label: 'Olhar à Esquerda' },
    { id: 'glance_right', label: 'Olhar à Direita' },
    { id: 'cordial', label: 'Cordial' },
    { id: 'surprised', label: 'Surpreso' },
    // 8 expressões desbloqueáveis como recompensa de missões
    ...UNLOCKABLE_EXPRESSIONS.map((ex) => ({
      id: ex.id,
      label: ex.label,
      locked: !ex.isUnlocked(ctx),
      unlockHint: ex.unlockLabel
    }))
  ];

  const hairColorOptions: {
    label: string;
    color: string;
    highlight: string;
    locked?: boolean;
    unlockHint?: string;
  }[] = [
    // 10 cores iniciais desbloqueadas
    { label: 'Fogo Escarlate', color: '#ef4444', highlight: '#fca5a5' },
    { label: 'Loiro Dourado', color: '#eab308', highlight: '#fef9c3' },
    { label: 'Prata Glacial', color: '#cbd5e1', highlight: '#94a3b8' },
    { label: 'Preto Ébano', color: '#0f172a', highlight: '#64748b' },
    { label: 'Castanho Terra', color: '#78350f', highlight: '#b45309' },
    { label: 'Verde Esmeralda', color: '#047857', highlight: '#6ee7b7' },
    { label: 'Azul Celeste', color: '#0284c7', highlight: '#7dd3fc' },
    { label: 'Roxo Vazio', color: '#7c3aed', highlight: '#c084fc' },
    { label: 'Magenta Carmesim', color: '#be123c', highlight: '#f43f5e' },
    { label: 'Cobre Alquímico', color: '#c2410c', highlight: '#fb923c' },
    // 8 cores extras desbloqueáveis por missões
    ...UNLOCKABLE_HAIR_COLORS.map((hc) => ({
      label: hc.label,
      color: hc.color,
      highlight: hc.highlight,
      locked: !hc.isUnlocked(ctx),
      unlockHint: hc.unlockLabel
    }))
  ];

  const eyeColorOptions: {
    label: string;
    color: string;
    locked?: boolean;
    unlockHint?: string;
  }[] = [
    { label: 'Âmbar Flamejante', color: '#f59e0b' },
    { label: 'Safira Celestial', color: '#38bdf8' },
    { label: 'Esmeralda Vital', color: '#10b981' },
    { label: 'Ametista do Vazio', color: '#a855f7' },
    { label: 'Rubi Escarlate', color: '#f43f5e' },
    { label: 'Ouro Radiante', color: '#fbbf24' },
    { label: 'Chama Branca', color: '#cbd5e1' },
    { label: 'Castanho / Marrom', color: '#78350f' },
    { label: 'Preto Ônix', color: '#09090b' },
    // 6 cores extras desbloqueáveis por missões
    ...UNLOCKABLE_EYE_COLORS.map((ec) => ({
      label: ec.label,
      color: ec.color,
      locked: !ec.isUnlocked(ctx),
      unlockHint: ec.unlockLabel
    }))
  ];

  const robeStyleOptions: {
    id: AvatarConfig['robeStyle'];
    label: string;
    locked?: boolean;
    unlockHint?: string;
  }[] = [
    { id: 'archmage', label: 'Manto de Arquimago' },
    { id: 'apprentice', label: 'Túnica de Aprendiz' },
    { id: 'ethereal', label: 'Vestes Etéreas' },
    { id: 'armored', label: 'Peitoral de Batalha' },
    { id: 'draconic', label: 'Armadura Vulcânica' },
    { id: 'shadow_cowl', label: 'Traje das Sombras' },
    { id: 'royal_cloak', label: 'Manto Real Imperial' },
    { id: 'celestial_wings', label: 'Vestes Celestiais Aladas' },
    { id: 'scholar_coat', label: 'Sobretudo da Academia' },
    { id: 'nomad_vest', label: 'Colete de Andarilho' },
    ...UNLOCKABLE_ROBES.map((rb) => ({
      id: rb.id,
      label: rb.label,
      locked: !rb.isUnlocked(ctx),
      unlockHint: rb.unlockLabel
    }))
  ];

  const robeColorOptions: {
    label: string;
    color: string;
    trim: string;
    locked?: boolean;
    unlockHint?: string;
  }[] = [
    // 10 cores iniciais desbloqueadas
    { label: 'Carmesim', color: '#b91c1c', trim: '#fde047' },
    { label: 'Laranja', color: '#ea580c', trim: '#fed7aa' },
    { label: 'Azul Real', color: '#1d4ed8', trim: '#93c5fd' },
    { label: 'Verde Bosque', color: '#14532d', trim: '#86efac' },
    { label: 'Preto Grafite', color: '#27272a', trim: '#a1a1aa' },
    { label: 'Roxo', color: '#6d28d9', trim: '#d8b4fe' },
    { label: 'Bege', color: '#d6c3a5', trim: '#7c5e3c' },
    { label: 'Alvo Puro', color: '#e2e8f0', trim: '#b45309' },
    { label: 'Vinho Real', color: '#881337', trim: '#f43f5e' },
    { label: 'Oceânico', color: '#0e7490', trim: '#67e8f9' },
    // Cores extras desbloqueáveis por missões
    ...UNLOCKABLE_ROBE_COLORS.map((rc) => ({
      label: rc.label,
      color: rc.color,
      trim: rc.trim,
      locked: !rc.isUnlocked(ctx),
      unlockHint: rc.unlockLabel
    }))
  ];

  const accessoryOptions: {
    id: AvatarConfig['accessory'];
    label: string;
    locked?: boolean;
    unlockHint?: string;
  }[] = [
    { id: 'none', label: 'Nenhum' },
    { id: 'pointed_hat', label: 'Chapéu Grande de Arquimago' },
    { id: 'circlet', label: 'Tiara' },
    { id: 'goggles', label: 'Óculos de Alquimista' },
    { id: 'eyepatch', label: 'Tapa-Olho Arcano' },
    { id: 'hood', label: 'Capuz Obscuro' },
    {
      id: 'mask',
      label: 'Máscara do Coringa',
      locked: true,
      unlockHint: 'Exclusivo da Transformação Joker em batalha'
    },
    { id: 'arcane_visor', label: 'Óculos Sombreado' },
    { id: 'round_glasses', label: 'Óculos Redondo' },
    { id: 'halo', label: 'Auréola Celestial' },
    { id: 'arcane_monocle', label: 'Monóculo Rúnico' },
    ...UNLOCKABLE_ACCESSORIES.map((acc) => ({
      id: acc.id,
      label: acc.label,
      locked: !acc.isUnlocked(ctx),
      unlockHint: acc.unlockLabel
    }))
  ];

  const unlockedHairOptions = hairStyleOptions.filter((h) => !h.locked);
  const unlockedHairColorOptions = hairColorOptions.filter((hc) => !hc.locked);
  const unlockedEyeColorOptions = eyeColorOptions.filter((ec) => !ec.locked);
  const unlockedExpressionOptions = expressionOptions.filter((ex) => !ex.locked);
  const unlockedRobeOptions = robeStyleOptions.filter((r) => !r.locked);
  const unlockedRobeColorOptions = robeColorOptions.filter((rc) => !rc.locked);
  const unlockedAccessoryOptions = accessoryOptions.filter((a) => !a.locked);

  const energyOptions: {
    id: AvatarConfig['elementAura'];
    label: string;
    suitCode?: CardSuit;
    locked?: boolean;
  }[] = [
    { id: 'none', label: 'Sem Energia' },
    { id: 'fire', label: 'Ki das Chamas', suitCode: 'F' },
    { id: 'water', label: 'Ki das Marés', suitCode: 'W' },
    { id: 'earth', label: 'Ki da Terra', suitCode: 'E' },
    { id: 'air', label: 'Ki dos Ventos', suitCode: 'A' },
    { id: 'light', label: 'Ki Divino Solar', suitCode: 'L' },
    { id: 'shadow', label: 'Ki das Sombras', suitCode: 'S' },
    { id: 'void', label: 'Ki do Vazio', suitCode: 'V' },
    { id: 'joker_elemental', label: 'Ki Elemental Joker', locked: true },
    { id: 'joker_shadow', label: 'Ki Shadow Joker', locked: true },
    { id: 'joker_light', label: 'Ki Light Joker', locked: true },
    { id: 'joker_void', label: 'Ki Void Joker', locked: true }
  ];

  const unlockedEnergyOptions = energyOptions.filter((e) => !e.locked);

  const renderEnergyIcon = (energy: (typeof energyOptions)[number]) => {
    if (energy.suitCode) {
      return <SuitIcon suit={energy.suitCode} size={14} />;
    }
    switch (energy.id) {
      case 'none':
        return <CircleOff className="w-3.5 h-3.5 text-slate-400 shrink-0" />;
      case 'joker_elemental':
        return <Sparkles className="w-3.5 h-3.5 text-emerald-400 shrink-0" />;
      case 'joker_shadow':
        return <Moon className="w-3.5 h-3.5 text-purple-400 shrink-0" />;
      case 'joker_light':
        return <Sun className="w-3.5 h-3.5 text-amber-400 shrink-0" />;
      case 'joker_void':
        return <Orbit className="w-3.5 h-3.5 text-indigo-400 shrink-0" />;
      default:
        return <CircleOff className="w-3.5 h-3.5 text-slate-400 shrink-0" />;
    }
  };

  const handleRandomize = () => {
    sounds.playCardSelect();
    const randomSkin = skinOptions[Math.floor(Math.random() * skinOptions.length)];
    const randomHair = unlockedHairOptions[Math.floor(Math.random() * unlockedHairOptions.length)];
    const randomHairColor = unlockedHairColorOptions[Math.floor(Math.random() * unlockedHairColorOptions.length)];
    const randomEye = unlockedEyeColorOptions[Math.floor(Math.random() * unlockedEyeColorOptions.length)];
    const randomRobe = unlockedRobeOptions[Math.floor(Math.random() * unlockedRobeOptions.length)];
    const randomRobeColor = unlockedRobeColorOptions[Math.floor(Math.random() * unlockedRobeColorOptions.length)];
    const randomAcc = unlockedAccessoryOptions[Math.floor(Math.random() * unlockedAccessoryOptions.length)];
    const randomAura = unlockedEnergyOptions[Math.floor(Math.random() * unlockedEnergyOptions.length)];
    const randomExpr = unlockedExpressionOptions[Math.floor(Math.random() * unlockedExpressionOptions.length)];

    const races: ('Humano' | 'Elfo')[] = ['Humano', 'Elfo'];
    const randomRace = races[Math.floor(Math.random() * races.length)];

    setConfig({
      id: `custom-${Date.now()}`,
      name: name,
      race: randomRace,
      skinColor: randomSkin.color,
      skinShadow: randomSkin.shadow,
      hairStyle: randomHair.id,
      hairColor: randomHairColor.color,
      hairHighlight: randomHairColor.highlight,
      expression: randomExpr.id,
      eyeColor: randomEye.color,
      robeStyle: randomRobe.id,
      robeColor: randomRobeColor.color,
      robeTrimColor: randomRobeColor.trim,
      accessory: randomAcc.id,
      accessoryColor: randomRobeColor.color,
      elementAura: randomAura.id
    });
  };

  const handleSaveAndApply = () => {
    sounds.playVictory();
    onSave(name.trim() || 'Mago', config, selectedTitle);
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="avatar-customizer-modal-title"
      className={`fixed inset-0 z-50 flex items-center justify-center ${isMobileLandscape ? 'p-1.5' : 'p-2 sm:p-5'} bg-slate-950/85 backdrop-blur-md animate-fade-in select-none overflow-y-auto`}
    >
      <div className={`w-full max-w-5xl bg-slate-900 border-2 border-amber-500/80 rounded-2xl sm:rounded-3xl shadow-[0_0_50px_rgba(245,158,11,0.25)] flex flex-col ${isMobileLandscape ? 'max-h-[calc(var(--app-height,100svh)*0.97)] h-[calc(var(--app-height,100svh)*0.97)] overflow-hidden' : 'max-h-[calc(var(--app-height,100svh)*0.95)] md:h-[calc(var(--app-height,100svh)*0.90)] overflow-y-auto md:overflow-hidden scrollbar-thin'} my-auto`}>
        {/* Top Header */}
        <div className={`flex items-center justify-between border-b border-slate-800 bg-slate-950/80 shrink-0 ${isMobileLandscape ? 'px-3 py-1.5' : 'p-4'}`}>
          <div className="flex items-center gap-2">
            <div className={`${isMobileLandscape ? 'w-7 h-7 rounded-lg' : 'w-9 h-9 rounded-xl'} bg-amber-500/20 border border-amber-400 flex items-center justify-center text-amber-400`}>
              <Palette className={isMobileLandscape ? 'w-4 h-4' : 'w-5 h-5'} />
            </div>
            <div>
              <h2 id="avatar-customizer-modal-title" className="ui-title text-amber-300">
                {isMobileLandscape ? 'ESTÚDIO DE AVATAR' : 'ESTÚDIO DE AVATAR & IDENTIDADE DO MAGO'}
              </h2>
              {!isMobileLandscape && (
                <p className="ui-body text-slate-400">
                  Personalize seu nome e visual para a jornada dimensional
                </p>
              )}
            </div>
          </div>

          <button
            type="button"
            aria-label="Fechar estúdio de avatar"
            onClick={onClose}
            className="p-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {/* Content Body */}
        <div className={`flex-1 grid min-h-0 ${isMobileLandscape ? 'grid-cols-12 overflow-hidden' : 'grid-cols-1 md:grid-cols-12 md:overflow-hidden'}`}>
          {/* LEFT COLUMN: LIVE PREVIEW & NAME EDITOR */}
          <div className={`${isMobileLandscape ? 'col-span-5 p-2.5 gap-2 overflow-y-auto overflow-x-hidden scrollbar-thin border-r' : 'md:col-span-5 p-4 gap-3 border-b md:border-b-0 md:border-r'} border-slate-800 bg-slate-950/50 flex flex-col justify-between items-center text-center min-h-0`}>
            <div className={`w-full flex-1 flex flex-col min-h-0 ${isMobileLandscape ? 'gap-1.5' : 'gap-2.5'}`}>
              {/* Name Input */}
              <div className="text-left shrink-0">
                <label className="ui-label text-amber-400 uppercase tracking-wider block mb-0.5">
                  {isMobileLandscape ? 'NOME' : 'NOME DO PROTAGONISTA'}
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  maxLength={28}
                  className={`w-full rounded-xl bg-slate-900 border-2 border-slate-700 focus:border-amber-400 text-slate-100 font-header font-bold outline-none transition-colors ${isMobileLandscape ? 'px-2 py-1 ui-body' : 'px-3 py-1.5 ui-body'}`}
                  placeholder="Nome do seu Mago..."
                />
              </div>

              {/* Race & Title */}
              <div className={`grid ${isMobileLandscape ? 'grid-cols-2 gap-1.5' : 'grid-cols-1 gap-2'} shrink-0 text-left`}>
                <div>
                  <label className="ui-label text-slate-400 uppercase tracking-wider block mb-0.5">
                    RAÇA
                  </label>
                  <div className="grid grid-cols-2 gap-1">
                    {(['Humano', 'Elfo'] as ('Humano' | 'Elfo')[]).map((r) => (
                      <button
                        key={r}
                        type="button"
                        onClick={() => {
                          sounds.playCardSelect();
                          setConfig((prev) => ({
                            ...prev,
                            race: r
                          }));
                        }}
                        className={`${isMobileLandscape ? 'py-1 px-1.5' : 'py-1.5 px-2'} rounded-xl border ui-label transition-all cursor-pointer ${
                          config.race === r
                            ? 'bg-amber-500 text-slate-950 font-black border-amber-300 shadow'
                            : 'bg-slate-900 text-slate-400 border-slate-800 hover:border-slate-700'
                        }`}
                      >
                        {r}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="ui-label text-amber-300 uppercase tracking-wider block mb-0.5">
                    TÍTULO ARCANO
                  </label>
                  <select
                    value={selectedTitle}
                    onChange={(e) => {
                      sounds.playCardSelect();
                      setSelectedTitle(e.target.value);
                    }}
                    className={`w-full rounded-xl bg-slate-900 border-2 border-slate-700 focus:border-amber-400 text-slate-100 ui-body outline-none transition-colors cursor-pointer ${isMobileLandscape ? 'px-2 py-1' : 'px-3 py-1.5'}`}
                  >
                    <option value="">Sem Título</option>
                    {unlockedTitles.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Big Live Avatar Display (>= 40% da seção esquerda, sem bloco de texto interno) */}
              <div className="flex-1 min-h-[46%] w-full flex items-center justify-center p-2 sm:p-3 rounded-2xl bg-slate-950 border-2 border-slate-800 relative overflow-hidden shadow-2xl">
                <div className={`${isMobileLandscape ? 'h-full max-h-[195px] aspect-square rounded-xl' : 'w-56 h-56 sm:w-64 sm:h-64 rounded-2xl'} relative overflow-hidden p-0 bg-gradient-to-b from-slate-900 via-slate-900 to-slate-950 border-2 border-amber-400/90 shadow-[0_0_28px_rgba(251,191,36,0.28)] flex items-center justify-center`}>
                  <AnimePortrait config={config} size="fill" className="w-full h-full" showEnergyAura={true} />
                </div>
              </div>
            </div>

            {/* Quick Actions */}
            <div className={`w-full shrink-0 ${isMobileLandscape ? 'grid grid-cols-2 gap-1.5' : 'grid grid-cols-2 gap-2'}`}>
              <button
                type="button"
                onClick={handleRandomize}
                className="arcade-btn w-full py-2 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 ui-label border border-slate-600 flex items-center justify-center gap-1.5 cursor-pointer shadow"
              >
                <Dices className="w-4 h-4 text-amber-400 shrink-0" />
                <span>SORTEAR</span>
              </button>

              <button
                type="button"
                onClick={handleSaveAndApply}
                className="arcade-btn w-full py-2 px-3 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:brightness-110 text-slate-950 ui-subtitle uppercase tracking-wider border-2 border-amber-300 flex items-center justify-center gap-1.5 cursor-pointer shadow-lg"
              >
                <Check className="w-4 h-4 shrink-0" />
                <span>SALVAR</span>
              </button>
            </div>
          </div>

          {/* RIGHT COLUMN: CUSTOMIZER BUILDER */}
          <div className={`${isMobileLandscape ? 'col-span-7' : 'md:col-span-7'} flex flex-col min-h-0 overflow-hidden`}>
            <div className="p-4 overflow-y-auto overflow-x-hidden space-y-4 flex-1 scrollbar-thin text-left">
                {/* 1. Tom de Pele */}
                <div>
                  <label className="ui-label text-slate-400 uppercase tracking-wider block mb-1.5">
                    1. TOM DE PELE & CARACTERÍSTICAS
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {skinOptions.map((s, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => {
                          sounds.playCardSelect();
                          setConfig((prev) => ({
                            ...prev,
                            skinColor: s.color,
                            skinShadow: s.shadow
                          }));
                        }}
                        className={`w-9 h-9 rounded-xl border-2 flex items-center justify-center transition-all cursor-pointer ${
                          config.skinColor === s.color
                            ? 'ring-2 ring-amber-400 border-white scale-110'
                            : 'border-slate-700 hover:border-slate-500'
                        }`}
                        style={{ backgroundColor: s.color }}
                        title={s.label}
                      >
                        {config.skinColor === s.color && (
                          <Check className="w-4 h-4 text-slate-950 stroke-[3]" />
                        )}
                      </button>
                    ))}
                  </div>
                </div>

                {/* 2. Estilo de Cabelo */}
                <div>
                  <label className="ui-label text-slate-400 uppercase tracking-wider block mb-1.5">
                    2. ESTILO DE CABELO & BARBA ({unlockedHairOptions.length}/{hairStyleOptions.length})
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {hairStyleOptions.map((h) => (
                      <button
                        key={h.id}
                        type="button"
                        disabled={Boolean(h.locked)}
                        title={h.locked ? h.unlockHint : h.label}
                        onClick={() => {
                          if (h.locked) return;
                          sounds.playCardSelect();
                          setConfig((prev) => ({ ...prev, hairStyle: h.id }));
                        }}
                        className={`p-2 rounded-xl border text-xs font-header text-left transition-all flex items-center justify-between gap-1.5 ${
                          h.locked
                            ? 'bg-slate-950/60 border-slate-800/80 text-slate-500 opacity-60 cursor-not-allowed'
                            : config.hairStyle === h.id
                              ? 'bg-amber-950/80 border-amber-400 text-amber-300 font-bold cursor-pointer'
                              : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700 cursor-pointer'
                        }`}
                      >
                        <span className="truncate">{h.label}</span>
                        {h.locked && <Lock className="w-3.5 h-3.5 text-slate-500 shrink-0" />}
                      </button>
                    ))}
                  </div>
                </div>

                {/* 3. Cor do Cabelo */}
                <div>
                  <label className="ui-label text-slate-400 uppercase tracking-wider block mb-1.5">
                    3. COR DO CABELO ({unlockedHairColorOptions.length}/{hairColorOptions.length})
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {hairColorOptions.map((hc, idx) => (
                      <button
                        key={idx}
                        type="button"
                        disabled={Boolean(hc.locked)}
                        onClick={() => {
                          if (hc.locked) return;
                          sounds.playCardSelect();
                          setConfig((prev) => ({
                            ...prev,
                            hairColor: hc.color,
                            hairHighlight: hc.highlight
                          }));
                        }}
                        className={`relative w-9 h-9 rounded-xl border-2 flex items-center justify-center transition-all ${
                          hc.locked
                            ? 'border-slate-700/90 cursor-not-allowed'
                            : config.hairColor === hc.color
                              ? 'ring-2 ring-amber-400 border-white scale-110 cursor-pointer'
                              : 'border-slate-700 hover:border-slate-500 cursor-pointer'
                        }`}
                        style={{ backgroundColor: hc.color }}
                        title={hc.locked ? hc.unlockHint : hc.label}
                      >
                        {hc.locked ? (
                          <>
                            <span aria-hidden="true" className="absolute inset-0 rounded-[10px] bg-slate-950/45" />
                            <span className="relative z-10 w-5 h-5 rounded-full bg-slate-950/90 border border-slate-300/70 flex items-center justify-center shadow">
                              <Lock className="w-3 h-3 text-white stroke-[2.5]" />
                            </span>
                          </>
                        ) : config.hairColor === hc.color ? (
                          <Check className="w-4 h-4 text-white stroke-[3]" />
                        ) : null}
                      </button>
                    ))}
                  </div>
                </div>

                {/* 4. Expressão Facial & Olhar */}
                <div>
                  <label className="ui-label text-slate-400 uppercase tracking-wider block mb-1.5">
                    4. EXPRESSÃO FACIAL & TEMPERAMENTO ({unlockedExpressionOptions.length}/{expressionOptions.length})
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {expressionOptions.map((ex) => (
                      <button
                        key={ex.id}
                        type="button"
                        disabled={Boolean(ex.locked)}
                        title={ex.locked ? ex.unlockHint : ex.label}
                        onClick={() => {
                          if (ex.locked) return;
                          sounds.playCardSelect();
                          setConfig((prev) => ({ ...prev, expression: ex.id }));
                        }}
                        className={`p-2 rounded-xl border text-xs font-header text-left transition-all flex items-center justify-between gap-1.5 ${
                          ex.locked
                            ? 'bg-slate-950/60 border-slate-800/80 text-slate-500 opacity-60 cursor-not-allowed'
                            : (config.expression || 'heroic') === ex.id
                              ? 'bg-amber-950/80 border-amber-400 text-amber-300 font-bold cursor-pointer'
                              : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700 cursor-pointer'
                        }`}
                      >
                        <span className="truncate">{ex.label}</span>
                        {ex.locked && <Lock className="w-3.5 h-3.5 text-slate-500 shrink-0" />}
                      </button>
                    ))}
                  </div>
                </div>

                {/* 5. Cor dos Olhos */}
                <div>
                  <label className="ui-label text-slate-400 uppercase tracking-wider block mb-1.5">
                    5. COR DOS OLHOS & BRILHO MÁGICO ({unlockedEyeColorOptions.length}/{eyeColorOptions.length})
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {eyeColorOptions.map((ec, idx) => (
                      <button
                        key={idx}
                        type="button"
                        disabled={Boolean(ec.locked)}
                        onClick={() => {
                          if (ec.locked) return;
                          sounds.playCardSelect();
                          setConfig((prev) => ({ ...prev, eyeColor: ec.color }));
                        }}
                        className={`relative w-9 h-9 rounded-xl border-2 flex items-center justify-center transition-all ${
                          ec.locked
                            ? 'border-slate-700/90 cursor-not-allowed'
                            : config.eyeColor === ec.color
                              ? 'ring-2 ring-amber-400 border-white scale-110 cursor-pointer'
                              : 'border-slate-700 hover:border-slate-500 cursor-pointer'
                        }`}
                        style={{ backgroundColor: ec.color }}
                        title={ec.locked ? ec.unlockHint : ec.label}
                      >
                        {ec.locked ? (
                          <>
                            <span aria-hidden="true" className="absolute inset-0 rounded-[10px] bg-slate-950/45" />
                            <span className="relative z-10 w-5 h-5 rounded-full bg-slate-950/90 border border-slate-300/70 flex items-center justify-center shadow">
                              <Lock className="w-3 h-3 text-white stroke-[2.5]" />
                            </span>
                          </>
                        ) : config.eyeColor === ec.color ? (
                          <Check
                            className={`w-4 h-4 stroke-[3] ${
                              ec.color === '#09090b' || ec.color === '#78350f'
                                ? 'text-white'
                                : 'text-slate-950'
                            }`}
                          />
                        ) : null}
                      </button>
                    ))}
                  </div>
                </div>

                {/* 6. Traje / Manto */}
                <div>
                  <label className="ui-label text-slate-400 uppercase tracking-wider block mb-1.5">
                    6. MANTO & TÚNICA ({unlockedRobeOptions.length}/{robeStyleOptions.length})
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {robeStyleOptions.map((rb) => (
                      <button
                        key={rb.id}
                        type="button"
                        disabled={Boolean(rb.locked)}
                        title={rb.locked ? rb.unlockHint : rb.label}
                        onClick={() => {
                          if (rb.locked) return;
                          sounds.playCardSelect();
                          setConfig((prev) => ({ ...prev, robeStyle: rb.id }));
                        }}
                        className={`p-2 rounded-xl border text-xs font-header text-left transition-all flex items-center justify-between gap-1.5 ${
                          rb.locked
                            ? 'bg-slate-950/60 border-slate-800/80 text-slate-500 opacity-60 cursor-not-allowed'
                            : config.robeStyle === rb.id
                              ? 'bg-amber-950/80 border-amber-400 text-amber-300 font-bold cursor-pointer'
                              : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700 cursor-pointer'
                        }`}
                      >
                        <span className="truncate">{rb.label}</span>
                        {rb.locked && <Lock className="w-3.5 h-3.5 text-slate-500 shrink-0" />}
                      </button>
                    ))}
                  </div>
                </div>

                {/* 7. Acessório */}
                <div>
                  <label className="ui-label text-slate-400 uppercase tracking-wider block mb-1.5">
                    7. ACESSÓRIO & CHAPÉU ({unlockedAccessoryOptions.length}/{accessoryOptions.filter((a) => a.id !== 'mask').length})
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {accessoryOptions.map((acc) => (
                      <button
                        key={acc.id}
                        type="button"
                        disabled={Boolean(acc.locked)}
                        title={acc.locked ? acc.unlockHint : acc.label}
                        onClick={() => {
                          if (acc.locked) return;
                          sounds.playCardSelect();
                          setConfig((prev) => ({ ...prev, accessory: acc.id }));
                        }}
                        className={`p-2 rounded-xl border text-xs font-header text-left transition-all flex items-center justify-between gap-1.5 ${
                          acc.locked
                            ? 'bg-slate-950/60 border-slate-800/80 text-slate-500 opacity-60 cursor-not-allowed'
                            : config.accessory === acc.id
                              ? 'bg-amber-950/80 border-amber-400 text-amber-300 font-bold cursor-pointer'
                              : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700 cursor-pointer'
                        }`}
                      >
                        <span className="truncate">{acc.label}</span>
                        {acc.locked && <Lock className="w-3.5 h-3.5 text-slate-500 shrink-0" />}
                      </button>
                    ))}
                  </div>
                </div>

                {/* 8. Cor das Vestimentas (Roupa + Acessório) */}
                <div>
                  <label className="ui-label text-slate-400 uppercase tracking-wider block mb-1.5">
                    8. COR DAS VESTIMENTAS ({unlockedRobeColorOptions.length}/{robeColorOptions.length})
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {robeColorOptions.map((rc, idx) => (
                      <button
                        key={idx}
                        type="button"
                        disabled={Boolean(rc.locked)}
                        onClick={() => {
                          if (rc.locked) return;
                          sounds.playCardSelect();
                          setConfig((prev) => ({
                            ...prev,
                            robeColor: rc.color,
                            robeTrimColor: rc.trim,
                            accessoryColor: rc.color
                          }));
                        }}
                        className={`relative w-9 h-9 rounded-xl border-2 flex items-center justify-center transition-all ${
                          rc.locked
                            ? 'border-slate-700/90 cursor-not-allowed'
                            : config.robeColor === rc.color
                              ? 'ring-2 ring-amber-400 border-white scale-110 cursor-pointer'
                              : 'border-slate-700 hover:border-slate-500 cursor-pointer'
                        }`}
                        style={{ backgroundColor: rc.color }}
                        title={rc.locked ? rc.unlockHint : rc.label}
                      >
                        {rc.locked ? (
                          <>
                            <span aria-hidden="true" className="absolute inset-0 rounded-[10px] bg-slate-950/45" />
                            <span className="relative z-10 w-5 h-5 rounded-full bg-slate-950/90 border border-slate-300/70 flex items-center justify-center shadow">
                              <Lock className="w-3 h-3 text-white stroke-[2.5]" />
                            </span>
                          </>
                        ) : config.robeColor === rc.color ? (
                          <Check className="w-4 h-4 text-white stroke-[3]" />
                        ) : null}
                      </button>
                    ))}
                  </div>
                </div>

                {/* 9. KI */}
                <div>
                  <label className="ui-label text-slate-400 uppercase tracking-wider block">
                    9. KI
                  </label>
                  <p className="ui-body text-amber-300/80 mb-2">
                    Requer grimório épico
                  </p>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {energyOptions.map((energy) => (
                      <button
                        key={energy.id}
                        type="button"
                        disabled={Boolean(energy.locked)}
                        onClick={() => {
                          if (energy.locked) return;
                          sounds.playCardSelect();
                          setConfig((prev) => ({ ...prev, elementAura: energy.id }));
                        }}
                        title={energy.locked ? 'Exclusivo da Transformação Joker em batalha' : energy.label}
                        className={`p-2 rounded-xl border text-xs font-header text-left transition-all flex items-center justify-between gap-1.5 ${
                          energy.locked
                            ? 'bg-slate-950/60 border-slate-800/80 text-slate-500 opacity-60 cursor-not-allowed'
                            : config.elementAura === energy.id
                              ? 'bg-amber-950/80 border-amber-400 text-amber-300 font-bold cursor-pointer'
                              : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700 cursor-pointer'
                        }`}
                      >
                        <span className="flex items-center gap-1.5 min-w-0">
                          {renderEnergyIcon(energy)}
                          <span className="truncate">{energy.label}</span>
                        </span>
                        {energy.locked && <Lock className="w-3.5 h-3.5 text-slate-500 shrink-0" />}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
          </div>
        </div>
      </div>
    </div>
  );
};
