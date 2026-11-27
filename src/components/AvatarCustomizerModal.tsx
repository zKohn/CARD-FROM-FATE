import React, { useState } from 'react';
import { AvatarConfig, MAGE_AVATAR_PRESETS } from '../data/avatars';
import { AnimePortrait } from './AnimePortrait';
import { sounds } from '../audio/soundSystem';
import { useIsMobileLandscape } from '../hooks/useIsMobileLandscape';
import {
  X,
  Sparkles,
  Check,
  Dices,
  User,
  Palette,
  Shield,
  Flame,
  Crown,
  Undo2
} from 'lucide-react';

interface AvatarCustomizerModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentName: string;
  currentConfig?: AvatarConfig;
  onSave: (name: string, config: AvatarConfig) => void;
}

export const AvatarCustomizerModal: React.FC<AvatarCustomizerModalProps> = ({
  isOpen,
  onClose,
  currentName,
  currentConfig,
  onSave
}) => {
  const isMobileLandscape = useIsMobileLandscape();
  const [activeTab, setActiveTab] = useState<'presets' | 'builder'>('presets');
  const [name, setName] = useState(currentName || 'Mago de Fogo e Éter');
  const [config, setConfig] = useState<AvatarConfig>(
    currentConfig || MAGE_AVATAR_PRESETS[0]
  );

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

  const hairStyleOptions: { id: AvatarConfig['hairStyle']; label: string }[] = [
    { id: 'spiky', label: 'Espinhos Flamejantes' },
    { id: 'classic_short', label: 'Corte Simples Tradicional' },
    { id: 'mohawk', label: 'Moicano Guerreiro' },
    { id: 'undercut_fade', label: 'Undercut Moderno' },
    { id: 'short_neat', label: 'Curto Afilado' },
    { id: 'flowing_elf', label: 'Esvoaçante Élfico' },
    { id: 'wizard_beard', label: 'Barba de Arquimago' },
    { id: 'ponytail', label: 'Rabo de Cavalo Alto' },
    { id: 'wild_mane', label: 'Juba Selvagem' },
    { id: 'braids', label: 'Tranças Rúnicas' },
    { id: 'bald_runes', label: 'Monge (Runas na Testa)' },
    { id: 'twin_tails', label: 'Maria-Chiquinha Mágica' },
    { id: 'bob_bangs', label: 'Chanel com Franja Reta' },
    { id: 'long_wavy', label: 'Ondulado Longo Majestoso' },
    { id: 'sage_topknot', label: 'Coque Místico' },
    { id: 'messy_curls', label: 'Cachos Completos (Caracóis)' }
  ];

  const expressionOptions: { id: NonNullable<AvatarConfig['expression']>; label: string; icon: string }[] = [
    { id: 'heroic', label: 'Heróico / Confiante', icon: '⚔️' },
    { id: 'focused', label: 'Focado / Conjurador', icon: '🎯' },
    { id: 'smiling', label: 'Sorridente / Amigável', icon: '✨' },
    { id: 'fierce', label: 'Feroz / Combate', icon: '🔥' },
    { id: 'mysterious', label: 'Misterioso / Oculto', icon: '🔮' },
    { id: 'calm', label: 'Sereno / Sábio Zen', icon: '🍃' }
  ];

  const hairColorOptions = [
    { label: 'Fogo Escarlate', color: '#ef4444', highlight: '#fca5a5' },
    { label: 'Loiro Dourado', color: '#eab308', highlight: '#fef9c3' },
    { label: 'Prata Glacial', color: '#cbd5e1', highlight: '#94a3b8' },
    { label: 'Preto Ébano', color: '#0f172a', highlight: '#64748b' },
    { label: 'Castanho Terra', color: '#78350f', highlight: '#b45309' },
    { label: 'Verde Esmeralda', color: '#047857', highlight: '#6ee7b7' },
    { label: 'Azul Celeste', color: '#0284c7', highlight: '#7dd3fc' },
    { label: 'Roxo Vazio', color: '#7c3aed', highlight: '#c084fc' },
    { label: 'Magenta Caos', color: '#be123c', highlight: '#f43f5e' },
    { label: 'Cobre Alquímico', color: '#c2410c', highlight: '#fb923c' }
  ];

  const eyeColorOptions = [
    { label: 'Âmbar Flamejante', color: '#f59e0b' },
    { label: 'Safira Celestial', color: '#38bdf8' },
    { label: 'Esmeralda Vital', color: '#10b981' },
    { label: 'Ametista do Vazio', color: '#a855f7' },
    { label: 'Rubi do Caos', color: '#f43f5e' },
    { label: 'Ouro Radiante', color: '#fbbf24' },
    { label: 'Chama Branca', color: '#cbd5e1' },
    { label: 'Castanho / Marrom', color: '#78350f' },
    { label: 'Preto Ônix', color: '#09090b' }
  ];

  const robeStyleOptions: { id: AvatarConfig['robeStyle']; label: string }[] = [
    { id: 'archmage', label: 'Manto de Arquimago' },
    { id: 'apprentice', label: 'Túnica de Aprendiz' },
    { id: 'ethereal', label: 'Vestes Etéreas' },
    { id: 'armored', label: 'Peitoral de Batalha' },
    { id: 'draconic', label: 'Armadura Vulcânica' },
    { id: 'shadow_cowl', label: 'Traje das Sombras' }
  ];

  const robeColorOptions = [
    { label: 'Carmesim', color: '#b91c1c', trim: '#fde047' },
    { label: 'Azul Real', color: '#1d4ed8', trim: '#93c5fd' },
    { label: 'Verde Bosque', color: '#14532d', trim: '#86efac' },
    { label: 'Manto Negro', color: '#09090b', trim: '#a855f7' },
    { label: 'Alvo Puro', color: '#e2e8f0', trim: '#b45309' },
    { label: 'Vinho do Caos', color: '#881337', trim: '#f43f5e' },
    { label: 'Oceânico', color: '#0e7490', trim: '#67e8f9' },
    { label: 'Basalto', color: '#451a03', trim: '#f97316' }
  ];

  const accessoryOptions: { id: AvatarConfig['accessory']; label: string }[] = [
    { id: 'none', label: 'Nenhum' },
    { id: 'pointed_hat', label: 'Chapéu Grande de Arquimago' },
    { id: 'circlet', label: 'Tiara / Coroa Rúnica' },
    { id: 'goggles', label: 'Óculos de Alquimista' },
    { id: 'eyepatch', label: 'Tapa-Olho Arcano' },
    { id: 'hood', label: 'Capuz Obscuro' },
    { id: 'mask', label: 'Máscara do Coringa' }
  ];

  const energyOptions: { id: AvatarConfig['elementAura']; label: string; icon: string; kiDesc: string }[] = [
    { id: 'none', label: 'Sem Energia', icon: '⚪', kiDesc: 'Aura inativa' },
    { id: 'fire', label: 'Ki das Chamas', icon: '🔥', kiDesc: 'Chamas Vivas Incandescentes' },
    { id: 'water', label: 'Ki das Marés', icon: '💧', kiDesc: 'Plasma Celeste Fluido' },
    { id: 'earth', label: 'Ki Ancestral', icon: '⛰️', kiDesc: 'Aura Esmeralda Sísmica' },
    { id: 'air', label: 'Ki dos Ventos', icon: '💨', kiDesc: 'Vórtice Espiral dos Ventos' },
    { id: 'light', label: 'Ki Divino Solar', icon: '✨', kiDesc: 'Fulgor Dourado Resplandecente' },
    { id: 'shadow', label: 'Ki das Sombras', icon: '🌑', kiDesc: 'Emanação Noturna Crepuscular' },
    { id: 'void', label: 'Ki do Vazio', icon: '🌌', kiDesc: 'Vácuo Cósmico Primordial' },
    { id: 'chaos', label: 'Ki do Caos', icon: '🃏', kiDesc: 'Energia Eruptiva do Caos' }
  ];

  const handleSelectPreset = (preset: AvatarConfig) => {
    sounds.playCardSelect();
    setConfig(preset);
    setName(preset.name);
  };

  const handleRandomize = () => {
    sounds.playCardSelect();
    const randomSkin = skinOptions[Math.floor(Math.random() * skinOptions.length)];
    const randomHair = hairStyleOptions[Math.floor(Math.random() * hairStyleOptions.length)];
    const randomHairColor = hairColorOptions[Math.floor(Math.random() * hairColorOptions.length)];
    const randomEye = eyeColorOptions[Math.floor(Math.random() * eyeColorOptions.length)];
    const randomRobe = robeStyleOptions[Math.floor(Math.random() * robeStyleOptions.length)];
    const randomRobeColor = robeColorOptions[Math.floor(Math.random() * robeColorOptions.length)];
    const randomAcc = accessoryOptions[Math.floor(Math.random() * accessoryOptions.length)];
    const randomAura = energyOptions[Math.floor(Math.random() * energyOptions.length)];
    const randomExpr = expressionOptions[Math.floor(Math.random() * expressionOptions.length)];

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
      elementAura: randomAura.id
    });
  };

  const handleSaveAndApply = () => {
    sounds.playVictory();
    onSave(name.trim() || 'Mago de Fogo e Éter', config);
    onClose();
  };

  return (
    <div className={`fixed inset-0 z-50 flex items-center justify-center ${isMobileLandscape ? 'p-1.5' : 'p-2 sm:p-5'} bg-slate-950/85 backdrop-blur-md animate-fade-in select-none overflow-y-auto`}>
      <div className={`w-full max-w-4xl bg-slate-900 border-2 border-amber-500/80 rounded-2xl sm:rounded-3xl shadow-[0_0_50px_rgba(245,158,11,0.25)] flex flex-col ${isMobileLandscape ? 'max-h-[96dvh] h-[96dvh] overflow-hidden' : 'max-h-[94dvh] overflow-y-auto md:overflow-hidden'} my-auto`}>
        {/* Top Header */}
        <div className={`flex items-center justify-between border-b border-slate-800 bg-slate-950/80 shrink-0 ${isMobileLandscape ? 'p-2' : 'p-4'}`}>
          <div className="flex items-center gap-2">
            <div className={`${isMobileLandscape ? 'w-7 h-7 rounded-lg' : 'w-9 h-9 rounded-xl'} bg-amber-500/20 border border-amber-400 flex items-center justify-center text-amber-400`}>
              <Palette className={isMobileLandscape ? 'w-4 h-4' : 'w-5 h-5'} />
            </div>
            <div>
              <h2 className={`font-header font-black text-amber-300 ${isMobileLandscape ? 'text-sm' : 'text-base sm:text-lg'}`}>
                {isMobileLandscape ? 'ESTÚDIO DE AVATAR' : 'ESTÚDIO DE AVATAR & IDENTIDADE DO MAGO'}
              </h2>
              {!isMobileLandscape && (
                <p className="text-[11px] text-slate-400 font-body">
                  Personalize seu nome e pixel-art para a jornada dimensional
                </p>
              )}
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content Body */}
        <div className={`flex-1 grid min-h-0 ${isMobileLandscape ? 'grid-cols-12 overflow-hidden' : 'grid-cols-1 md:grid-cols-12 md:overflow-hidden'}`}>
          {/* LEFT COLUMN: LIVE PREVIEW & NAME EDITOR */}
          <div className={`${isMobileLandscape ? 'col-span-5 p-2 gap-1.5 overflow-y-auto scrollbar-none border-r' : 'md:col-span-4 p-4 gap-3 border-b md:border-b-0 md:border-r'} border-slate-800 bg-slate-950/50 flex flex-col justify-between items-center text-center`}>
            <div className={`w-full ${isMobileLandscape ? 'space-y-1.5' : 'space-y-3'}`}>
              {/* Name Input */}
              <div className="text-left">
                <label className={`font-pixel text-amber-400 uppercase tracking-wider block ${isMobileLandscape ? 'text-[8px] mb-0.5' : 'text-[10px] mb-1'}`}>
                  {isMobileLandscape ? 'NOME' : 'NOME DO PROTAGONISTA'}
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  maxLength={28}
                  className={`w-full rounded-xl bg-slate-900 border-2 border-slate-700 focus:border-amber-400 text-slate-100 font-header font-bold outline-none transition-colors ${isMobileLandscape ? 'px-2 py-1 text-xs' : 'px-3 py-2 text-sm'}`}
                  placeholder="Nome do seu Mago..."
                />
              </div>

              {/* Race Selector (Apenas Humano e Elfo para o jogador) */}
              <div className="text-left">
                <label className={`font-pixel text-slate-400 uppercase tracking-wider block ${isMobileLandscape ? 'text-[8px] mb-0.5' : 'text-[10px] mb-1'}`}>
                  {isMobileLandscape ? 'RAÇA' : 'ANCESTRALIDADE / RAÇA'}
                </label>
                <div className="grid grid-cols-2 gap-1.5">
                  {(['Humano', 'Elfo'] as ('Humano' | 'Elfo')[]).map((r) => (
                    <button
                      key={r}
                      onClick={() => {
                        sounds.playCardSelect();
                        setConfig((prev) => ({
                          ...prev,
                          race: r
                        }));
                      }}
                      className={`${isMobileLandscape ? 'py-1 px-2 text-[10px]' : 'py-2 px-3 text-xs'} rounded-xl border font-pixel transition-all cursor-pointer font-bold ${
                        config.race === r
                          ? 'bg-amber-500 text-slate-950 font-black border-amber-300 shadow'
                          : 'bg-slate-900 text-slate-400 border-slate-800 hover:border-slate-700'
                      }`}
                    >
                      {r === 'Humano' ? '🧑 Humano' : '🧝 Elfo'}
                    </button>
                  ))}
                </div>
              </div>

              {/* Big Live Pixel Avatar Display */}
              <div className={`flex ${isMobileLandscape ? 'flex-row items-center gap-2 p-2 rounded-2xl' : 'flex-col items-center justify-center p-4 rounded-3xl'} bg-slate-950 border-2 border-slate-800 relative overflow-hidden shadow-2xl`}>
                <div className={`${isMobileLandscape ? 'p-1.5 rounded-xl shrink-0' : 'p-3 rounded-2xl'} bg-gradient-to-b from-slate-900 via-slate-900 to-slate-950 border-2 border-amber-400/90 shadow-[0_0_25px_rgba(251,191,36,0.25)]`}>
                  <AnimePortrait config={config} size={isMobileLandscape ? 'lg' : '2xl'} showEnergyAura={true} />
                </div>

                <div className={isMobileLandscape ? 'text-left min-w-0 flex-1' : 'mt-2 text-center'}>
                  <span className={`font-header font-black text-slate-100 block truncate ${isMobileLandscape ? 'text-xs' : 'text-sm max-w-[200px]'}`}>
                    {name || 'Mago Sem Nome'}
                  </span>
                  <span className="font-pixel text-[9px] text-amber-400 block truncate">
                    {config.race} • Ki: {config.elementAura.toUpperCase()}
                  </span>
                  {!isMobileLandscape && (
                    <span className="text-[8px] font-pixel text-amber-300/80 bg-amber-950/70 px-2 py-0.5 rounded-full border border-amber-600/50 inline-block mt-1">
                      ⚡ Ativa em Batalha com Grimório Épico+
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Quick Actions */}
            <div className={`w-full ${isMobileLandscape ? 'grid grid-cols-2 gap-1.5 shrink-0' : 'space-y-2'}`}>
              <button
                onClick={handleRandomize}
                className={`arcade-btn w-full ${isMobileLandscape ? 'py-1.5 px-2 text-[10px]' : 'py-2.5 px-4 text-xs'} rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-header font-bold border border-slate-600 flex items-center justify-center gap-1 cursor-pointer shadow`}
              >
                <Dices className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                <span>{isMobileLandscape ? 'SORTEAR' : 'SORTEAR APARÊNCIA'}</span>
              </button>

              <button
                onClick={handleSaveAndApply}
                className={`arcade-btn w-full ${isMobileLandscape ? 'py-1.5 px-2 text-[10px]' : 'py-3 px-4 text-xs'} rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:brightness-110 text-slate-950 font-header font-black uppercase tracking-wider border-2 border-amber-300 flex items-center justify-center gap-1 cursor-pointer shadow-lg`}
              >
                <Check className="w-3.5 h-3.5 shrink-0" />
                <span>{isMobileLandscape ? 'SALVAR' : 'SALVAR & APLICAR'}</span>
              </button>
            </div>
          </div>

          {/* RIGHT COLUMN: PRESETS OR BUILDER */}
          <div className={`${isMobileLandscape ? 'col-span-7' : 'md:col-span-8'} flex flex-col min-h-0 overflow-hidden`}>
            {/* Tabs */}
            <div className={`flex border-b border-slate-800 bg-slate-950/60 shrink-0 ${isMobileLandscape ? 'p-1 gap-1' : 'p-2 gap-2'}`}>
              <button
                onClick={() => {
                  sounds.playCardSelect();
                  setActiveTab('presets');
                }}
                className={`flex-1 ${isMobileLandscape ? 'py-1 text-[10px]' : 'py-2 text-xs'} rounded-xl font-header font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                  activeTab === 'presets'
                    ? 'bg-amber-500 text-slate-950 shadow'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Crown className="w-3.5 h-3.5" />
                <span>{isMobileLandscape ? 'GALERIA (16)' : '16 MAGOS PRONTOS (GALERIA)'}</span>
              </button>

              <button
                onClick={() => {
                  sounds.playCardSelect();
                  setActiveTab('builder');
                }}
                className={`flex-1 ${isMobileLandscape ? 'py-1 text-[10px]' : 'py-2 text-xs'} rounded-xl font-header font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                  activeTab === 'builder'
                    ? 'bg-amber-500 text-slate-950 shadow'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Palette className="w-3.5 h-3.5" />
                <span>{isMobileLandscape ? 'AVANÇADO' : 'PERSONALIZADOR AVANÇADO'}</span>
              </button>
            </div>

            {/* TAB 1: PRESET GALLERY */}
            {activeTab === 'presets' && (
              <div className={`${isMobileLandscape ? 'p-2 space-y-2' : 'p-4 space-y-3'} overflow-y-auto flex-1 min-h-0 scrollbar-none`}>
                <div className={`grid ${isMobileLandscape ? 'grid-cols-4 gap-1.5' : 'grid-cols-2 sm:grid-cols-4 gap-3'}`}>
                  {MAGE_AVATAR_PRESETS.map((preset) => {
                    const isSelected = config.id === preset.id;
                    return (
                      <button
                        key={preset.id}
                        onClick={() => handleSelectPreset(preset)}
                        className={`${isMobileLandscape ? 'p-1.5 rounded-xl gap-1' : 'p-3 rounded-2xl gap-2'} border-2 flex flex-col items-center text-center transition-all hover:scale-[1.03] cursor-pointer shadow-md ${
                          isSelected
                            ? 'bg-amber-500/20 border-amber-400 shadow-[0_0_15px_rgba(245,158,11,0.3)]'
                            : 'bg-slate-950/70 border-slate-800 hover:border-slate-700'
                        }`}
                      >
                        <div className="p-1 rounded-xl bg-slate-900 border border-slate-700 shadow-sm">
                          <AnimePortrait config={preset} size={isMobileLandscape ? 'md' : 'lg'} showEnergyAura={false} />
                        </div>
                        <div className="w-full">
                          <span className="font-header font-bold text-xs text-slate-100 block truncate">
                            {preset.name}
                          </span>
                          <span className="font-pixel text-[8px] text-amber-400 block truncate">
                            {preset.title || preset.race}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* TAB 2: ADVANCED BUILDER */}
            {activeTab === 'builder' && (
              <div className="p-4 overflow-y-auto space-y-4 flex-1 scrollbar-none text-left">
                {/* 1. Tom de Pele */}
                <div>
                  <label className="font-pixel text-[10px] text-slate-400 uppercase tracking-wider block mb-1.5">
                    1. TOM DE PELE & CARACTERÍSTICAS
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {skinOptions.map((s, idx) => (
                      <button
                        key={idx}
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
                  <label className="font-pixel text-[10px] text-slate-400 uppercase tracking-wider block mb-1.5">
                    2. ESTILO DE CABELO & BARBA
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {hairStyleOptions.map((h) => (
                      <button
                        key={h.id}
                        onClick={() => {
                          sounds.playCardSelect();
                          setConfig((prev) => ({ ...prev, hairStyle: h.id }));
                        }}
                        className={`p-2 rounded-xl border text-xs font-header text-left transition-all cursor-pointer ${
                          config.hairStyle === h.id
                            ? 'bg-amber-950/80 border-amber-400 text-amber-300 font-bold'
                            : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700'
                        }`}
                      >
                        {h.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* 3. Cor do Cabelo */}
                <div>
                  <label className="font-pixel text-[10px] text-slate-400 uppercase tracking-wider block mb-1.5">
                    3. COR DO CABELO
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {hairColorOptions.map((hc, idx) => (
                      <button
                        key={idx}
                        onClick={() => {
                          sounds.playCardSelect();
                          setConfig((prev) => ({
                            ...prev,
                            hairColor: hc.color,
                            hairHighlight: hc.highlight
                          }));
                        }}
                        className={`w-9 h-9 rounded-xl border-2 flex items-center justify-center transition-all cursor-pointer ${
                          config.hairColor === hc.color
                            ? 'ring-2 ring-amber-400 border-white scale-110'
                            : 'border-slate-700 hover:border-slate-500'
                        }`}
                        style={{ backgroundColor: hc.color }}
                        title={hc.label}
                      >
                        {config.hairColor === hc.color && (
                          <Check className="w-4 h-4 text-white stroke-[3]" />
                        )}
                      </button>
                    ))}
                  </div>
                </div>

                {/* 4. Expressão Facial & Olhar */}
                <div>
                  <label className="font-pixel text-[10px] text-slate-400 uppercase tracking-wider block mb-1.5">
                    4. EXPRESSÃO FACIAL & TEMPERAMENTO
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {expressionOptions.map((ex) => (
                      <button
                        key={ex.id}
                        onClick={() => {
                          sounds.playCardSelect();
                          setConfig((prev) => ({ ...prev, expression: ex.id }));
                        }}
                        className={`p-2 rounded-xl border text-xs font-header text-left transition-all cursor-pointer flex items-center gap-1.5 ${
                          (config.expression || 'heroic') === ex.id
                            ? 'bg-amber-950/80 border-amber-400 text-amber-300 font-bold'
                            : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700'
                        }`}
                      >
                        <span className="text-base">{ex.icon}</span>
                        <span className="truncate">{ex.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* 5. Cor dos Olhos */}
                <div>
                  <label className="font-pixel text-[10px] text-slate-400 uppercase tracking-wider block mb-1.5">
                    5. COR DOS OLHOS & BRILHO MÁGICO
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {eyeColorOptions.map((ec, idx) => (
                      <button
                        key={idx}
                        onClick={() => {
                          sounds.playCardSelect();
                          setConfig((prev) => ({ ...prev, eyeColor: ec.color }));
                        }}
                        className={`w-9 h-9 rounded-xl border-2 flex items-center justify-center transition-all cursor-pointer ${
                          config.eyeColor === ec.color
                            ? 'ring-2 ring-amber-400 border-white scale-110'
                            : 'border-slate-700 hover:border-slate-500'
                        }`}
                        style={{ backgroundColor: ec.color }}
                        title={ec.label}
                      >
                        {config.eyeColor === ec.color && (
                          <Check
                            className={`w-4 h-4 stroke-[3] ${
                              ec.color === '#09090b' || ec.color === '#78350f'
                                ? 'text-white'
                                : 'text-slate-950'
                            }`}
                          />
                        )}
                      </button>
                    ))}
                  </div>
                </div>

                {/* 6. Traje / Manto */}
                <div>
                  <label className="font-pixel text-[10px] text-slate-400 uppercase tracking-wider block mb-1.5">
                    6. MANTO & TÚNICA
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mb-2">
                    {robeStyleOptions.map((rb) => (
                      <button
                        key={rb.id}
                        onClick={() => {
                          sounds.playCardSelect();
                          setConfig((prev) => ({ ...prev, robeStyle: rb.id }));
                        }}
                        className={`p-2 rounded-xl border text-xs font-header text-left transition-all cursor-pointer ${
                          config.robeStyle === rb.id
                            ? 'bg-amber-950/80 border-amber-400 text-amber-300 font-bold'
                            : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700'
                        }`}
                      >
                        {rb.label}
                      </button>
                    ))}
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {robeColorOptions.map((rc, idx) => (
                      <button
                        key={idx}
                        onClick={() => {
                          sounds.playCardSelect();
                          setConfig((prev) => ({
                            ...prev,
                            robeColor: rc.color,
                            robeTrimColor: rc.trim
                          }));
                        }}
                        className={`w-9 h-9 rounded-xl border-2 flex items-center justify-center transition-all cursor-pointer ${
                          config.robeColor === rc.color
                            ? 'ring-2 ring-amber-400 border-white scale-110'
                            : 'border-slate-700 hover:border-slate-500'
                        }`}
                        style={{ backgroundColor: rc.color }}
                        title={rc.label}
                      >
                        {config.robeColor === rc.color && (
                          <Check className="w-4 h-4 text-white stroke-[3]" />
                        )}
                      </button>
                    ))}
                  </div>
                </div>

                {/* 7. Acessório */}
                <div>
                  <label className="font-pixel text-[10px] text-slate-400 uppercase tracking-wider block mb-1.5">
                    7. ACESSÓRIO & CHAPÉU
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {accessoryOptions.map((acc) => (
                      <button
                        key={acc.id}
                        onClick={() => {
                          sounds.playCardSelect();
                          setConfig((prev) => ({ ...prev, accessory: acc.id }));
                        }}
                        className={`p-2 rounded-xl border text-xs font-header text-left transition-all cursor-pointer ${
                          config.accessory === acc.id
                            ? 'bg-amber-950/80 border-amber-400 text-amber-300 font-bold'
                            : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700'
                        }`}
                      >
                        {acc.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* 8. KI */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="font-pixel text-[10px] text-slate-400 uppercase tracking-wider block">
                      8. KI
                    </label>
                    <span className="font-pixel text-[8px] text-amber-400 bg-amber-950/80 px-2 py-0.5 rounded border border-amber-600/50">
                      ⚡ REQUER GRIMÓRIO ÉPICO+
                    </span>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {energyOptions.map((energy) => (
                      <button
                        key={energy.id}
                        onClick={() => {
                          sounds.playCardSelect();
                          setConfig((prev) => ({ ...prev, elementAura: energy.id }));
                        }}
                        className={`p-2 rounded-xl border text-xs font-header flex flex-col items-start gap-0.5 transition-all cursor-pointer ${
                          config.elementAura === energy.id
                            ? 'bg-amber-950/80 border-amber-400 text-amber-300 font-bold shadow-[0_0_12px_rgba(251,191,36,0.25)]'
                            : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700'
                        }`}
                      >
                        <div className="flex items-center gap-1.5 font-bold">
                          <span>{energy.icon}</span>
                          <span className="truncate">{energy.label}</span>
                        </div>
                        <span className="text-[9px] text-slate-400 font-body truncate">
                          {energy.kiDesc}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
