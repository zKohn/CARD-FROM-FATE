import React, { useState, useMemo, useEffect } from 'react';
import { FAIRIES_CATALOG } from '../data/fairies';
import {
  ALL_FAIRY_ARCHETYPE_TAGS,
  FairyArchetypeTag,
  getFairyArchetypeTags
} from '../data/fairyTags';
import { CONTRACTS, GRIMOIRES } from '../data/equipment';
import { STORY_CHARACTERS } from '../data/storyCharacters';
import { MAGE_RANKS, RANK_ORDER } from '../data/mageRanks';
import { DIMENSION_LABELS, WORLD_DIMENSIONS, WORLD_RACES } from '../data/worldRaces';
import {
  JOKER_FORM_AVATARS,
  ANCIENT_MAGE_AVATARS,
  AvatarConfig,
  DEFAULT_MAGE_AVATAR,
  getSpeciesBaseAvatar
} from '../data/avatars';
import { getItemFullTypeLabel, RARITY_STYLES } from '../utils/equipmentStyle';
import { getRankStats, getAscendedFormVisuals } from '../utils/combatHelpers';
import { formatPositionalDescription } from '../utils/positionalSuits';
import { useMobileLandscape } from '../hooks/useMobileLandscape';
import { ArcaneIcon } from './ArcaneIcon';
import { AnimePortrait } from './AnimePortrait';
import { sounds } from '../audio/soundSystem';
import { BeingDimension, ContractItem, FairyItem, FormType, GrimoireItem, PokerHandCategory } from '../types';
import { BookOpen, FileText, Sparkles, Users, X, Search, Crown, Award, Globe, Plus, Minus, Trash2, Check, Gamepad2, Lock, ShieldAlert } from 'lucide-react';

export interface TrainingLoadoutConfig {
  activeFairies: FairyItem[];
  activeContractIds: string[];
  innateThemeContractId?: string;
  equippedGrimoire?: GrimoireItem;
  onAddFairy: (fairy: FairyItem) => void;
  onRemoveFairyById: (fairyId: string) => void;
  onClearFairies: () => void;
  onToggleContract: (contract: ContractItem) => void;
  onClearContracts: () => void;
  onSelectGrimoire: (grimoire: GrimoireItem) => void;
}

interface GameGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
  trainingLoadout?: TrainingLoadoutConfig;
  discoveredMonsterIds?: string[];
  discoveredHandCategories?: PokerHandCategory[];
  claimedBestiaryDimensions?: BeingDimension[];
  onClaimBestiaryDimension?: (dimension: BeingDimension, titleReward: string) => void;
}

type GuideTab = 'fairies' | 'contracts' | 'grimoires' | 'characters' | 'jokers' | 'ranks' | 'beings' | 'controls';

const RARITY_LABELS: Record<string, string> = {
  common: 'Comum',
  rare: 'Rara',
  epic: 'Épica',
  legendary: 'Lendária',
  unique: 'Única',
  special: 'Especial'
};

const RARITY_ORDER: Record<string, number> = {
  common: 1,
  rare: 2,
  epic: 3,
  legendary: 4,
  unique: 5,
  special: 6
};

const CONTRACT_RANK_ORDER: Record<string, number> = {
  common: 1,
  epic: 2,
  special: 3
};

const CHARACTER_RANK_ORDER: Record<string, number> = {
  Lendário: 0,
  'Rank F': 1,
  'Rank E': 2,
  'Rank D': 3,
  'Rank C': 4,
  'Rank B': 5,
  'Rank A': 6,
  'Rank A+': 7,
  'Rank S': 8,
  'Rank S+': 9
};

interface JokerGuideEntry {
  id: string;
  form: Exclude<FormType, 'BASIC'>;
  name: string;
  description: string;
  lore: string;
  obtainedAt: string;
  rarity: string;
}

const JOKER_FORMS: JokerGuideEntry[] = [
  {
    id: 'elemental-joker',
    form: 'ELEMENTAL JOKER',
    name: 'Elemental Joker',
    description:
      'Concede +10 de Burst base, amplia o Dano Final em +25% e restaura +2,5% da Vida Máxima em Cura e em Escudo a cada feitiço conjurado.',
    lore: 'O primeiro avatar desperto por John Quartz ao harmonizar os quatro fluxos élficos primordiais (Água, Terra, Fogo e Ar) em uma única consciência elemental.',
    obtainedAt:
      'Em combate (dura até o fim da fase atual): jogue 4 Cartas Joker + 1 Carta Elemental (Água W, Terra E, Fogo F ou Ar A).',
    rarity: 'Ascensão'
  },
  {
    id: 'shadow-joker',
    form: 'SHADOW JOKER',
    name: 'Shadow Joker',
    description:
      'Concede +10 de Burst base por feitiço, Vampirismo de 8% do dano (até 12% da Vida Máxima por golpe) e Execução (+25% de dano contra inimigos abaixo de 40% de vida).',
    lore: 'Fragmento noturno da alma de John Quartz, ligado ao domínio das trevas, drenagem vital e golpes finais impiedosos.',
    obtainedAt:
      'Em combate (dura até o fim da fase atual): jogue 4 Cartas Joker + 1 Carta do Naipe Sombra (S).',
    rarity: 'Ascensão'
  },
  {
    id: 'light-joker',
    form: 'LIGHT JOKER',
    name: 'Light Joker',
    description:
      'Concede Escudo igual a 12% da Vida Máxima em todo feitiço conjurado e +5 de Burst base por feitiço.',
    lore: 'Avatar radiante de John Quartz que ergue muralhas solares inabaláveis a cada conjuração.',
    obtainedAt:
      'Em combate (dura até o fim da fase atual): jogue 4 Cartas Joker + 1 Carta do Naipe Luz (L).',
    rarity: 'Ascensão'
  },
  {
    id: 'void-joker',
    form: 'VOID JOKER',
    name: 'Void Joker',
    description:
      'Concede +6 de Burst base, cria Escudo igual a 8% da Vida Máxima por feitiço e ativa Ceifa Abissal: destrói o Escudo inimigo convertendo-o em dano extra (ou +20% de dano contra alvos sem escudo).',
    lore: 'Manifestação abissal de John Quartz que rasga defesas adversárias e envolve o conjurador em barreiras dimensionais.',
    obtainedAt:
      'Em combate (dura até o fim da fase atual): jogue 4 Cartas Joker + 1 Carta do Naipe Vazio (V).',
    rarity: 'Ascensão'
  }
];

interface BeingGuideEntry {
  id: string;
  name: string;
  category: string;
  description: string;
  lore: string;
  obtainedAt: string;
  avatarConfig?: AvatarConfig;
  icon?: React.ReactNode;
  borderClass?: string;
}

const DIMENSION_VISUALS: Record<string, { icon: React.ReactNode; borderClass: string }> = {
  'dim-humana': {
    icon: <Globe className="w-6 h-6 text-emerald-400 drop-shadow-[0_0_6px_rgba(52,211,153,0.45)]" aria-hidden="true" />,
    borderClass: 'border-emerald-500/60'
  },
  'dim-vazio': {
    icon: (
      <svg viewBox="0 0 36 36" className="w-7 h-7 drop-shadow-[0_0_6px_rgba(148,163,184,0.55)]" aria-hidden="true">
        <circle cx="18" cy="18" r="12" fill="none" stroke="#94a3b8" strokeWidth="2.2" strokeDasharray="5 3" />
        <circle cx="18" cy="18" r="6.5" fill="none" stroke="#cbd5e1" strokeWidth="2" />
        <circle cx="18" cy="18" r="2.2" fill="#e2e8f0" />
      </svg>
    ),
    borderClass: 'border-slate-500/70'
  },
  'dim-espiritual': {
    icon: (
      <svg viewBox="0 0 36 36" className="w-7 h-7 drop-shadow-[0_0_6px_rgba(251,191,36,0.85)]" aria-hidden="true">
        <ellipse cx="18" cy="18" rx="13" ry="5.5" fill="none" stroke="#fde047" strokeWidth="3.2" />
        <ellipse cx="18" cy="18" rx="13" ry="5.5" fill="none" stroke="#fef9c3" strokeWidth="1.1" />
      </svg>
    ),
    borderClass: 'border-amber-400/60'
  }
};

function getRaceAvatar(id: string, name: string): AvatarConfig {
  if (id === 'race-humano') return ANCIENT_MAGE_AVATARS['will-sensen'] || DEFAULT_MAGE_AVATAR;
  return getSpeciesBaseAvatar(id, name);
}

const WORLDS_AND_BEINGS: BeingGuideEntry[] = [
  ...WORLD_DIMENSIONS.map((w) => ({
    id: w.id,
    name: w.name,
    category: w.category,
    description: w.description,
    lore: w.lore,
    obtainedAt: w.obtainedAt,
    icon: DIMENSION_VISUALS[w.id]?.icon || '🌐',
    borderClass: DIMENSION_VISUALS[w.id]?.borderClass || 'border-indigo-500/50'
  })),
  ...WORLD_RACES.map((r) => {
    const dimName = DIMENSION_LABELS[r.dimension];
    return {
      id: r.id,
      name: r.name,
      category: dimName,
      description: r.description,
      lore: `Classificação: ${r.typeLabel}`,
      obtainedAt: `Habita: ${dimName}`,
      avatarConfig: getRaceAvatar(r.id, r.name),
      borderClass:
        r.dimension === 'vazio'
          ? 'border-indigo-500/60'
          : r.dimension === 'espiritual'
            ? 'border-amber-400/60'
            : 'border-emerald-500/50'
    };
  }),
  {
    id: 'form-humanoide',
    name: 'Humanoide / Fera / Monstro',
    category: 'Formas',
    description: 'Humanoide (bípede racional), Fera (bestas e animais elementais) e Monstro (entidades aberrantes, plantas mágicas, espectros e construtos).',
    lore: 'Classificação anatômica base de todos os seres do multiverso.',
    obtainedAt: 'Todas as 3 Dimensões.',
    icon: '🧬',
    borderClass: 'border-cyan-500/50'
  },
  {
    id: 'power-tipos',
    name: 'Tipos de Poder (Mago, Lutador, Bárbaro, Assassino, Criador, Manipulador, Alquimista)',
    category: 'Tipos de Poder',
    description: 'Define como o ser canaliza mana ou combate físico: conjuração arcana, fúria marcial, furtividade, criação de matéria ou transmutação.',
    lore: 'Combinado à forma e à dimensão, define o estilo de combate de cada oponente.',
    obtainedAt: 'Todas as 3 Dimensões.',
    icon: '⚔️',
    borderClass: 'border-rose-500/50'
  }
];

function matchesQuery(query: string, ...fields: (string | undefined)[]): boolean {
  if (!query) return true;
  return fields.some((field) => field?.toLowerCase().includes(query));
}

const GuideMediaBox: React.FC<{ borderClass?: string; children: React.ReactNode }> = ({
  borderClass = 'border-indigo-500/50',
  children
}) => (
  <div className={`w-12 h-12 rounded-xl overflow-hidden border ${borderClass} bg-slate-900 flex items-center justify-center shrink-0`}>
    {children}
  </div>
);

interface GuideCardProps {
  media?: React.ReactNode;
  title: string;
  titleClass: string;
  badge?: React.ReactNode;
  subBadge?: React.ReactNode;
  description: string;
  lore: string;
  footer: React.ReactNode;
}

const GuideCard: React.FC<GuideCardProps> = ({
  media,
  title,
  titleClass,
  badge,
  subBadge,
  description,
  lore,
  footer
}) => (
  <div className="bg-slate-950/85 border border-slate-800 rounded-xl p-3 flex flex-col gap-2 shadow">
    {media ? (
      <div className="flex items-start gap-2.5">
        {media}
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-1.5 flex-wrap">
            <h3 className={`font-header font-black text-sm leading-tight ${titleClass}`}>{title}</h3>
            {badge}
          </div>
          <p className="text-[13px] sm:text-sm text-slate-50 font-body font-medium leading-tight mt-1.5">
            {description}
          </p>
        </div>
      </div>
    ) : (
      <>
        <div>
          <div className="flex items-center justify-between gap-1.5 flex-wrap">
            <h3 className={`font-header font-black text-sm leading-tight ${titleClass}`}>{title}</h3>
            {badge}
          </div>
          {subBadge}
        </div>
        <p className="text-[13px] sm:text-sm text-slate-50 font-body font-medium leading-tight">
          {description}
        </p>
      </>
    )}

    <p className="text-xs text-slate-400 font-body italic leading-snug border-t border-slate-800/80 pt-1.5">
      {lore}
    </p>

    <div className="text-[11px] font-body text-cyan-400/80 leading-tight mt-auto pt-1 border-t border-slate-900">
      {footer}
    </div>
  </div>
);

export const GameGuideModal: React.FC<GameGuideModalProps> = ({
  isOpen,
  onClose,
  trainingLoadout,
  discoveredMonsterIds = [],
  discoveredHandCategories = [],
  claimedBestiaryDimensions = [],
  onClaimBestiaryDimension
}) => {
  const isMobileLandscape = useMobileLandscape();
  const [activeTab, setActiveTab] = useState<GuideTab>('fairies');
  const [search, setSearch] = useState('');
  const [selectedFairyTag, setSelectedFairyTag] = useState<FairyArchetypeTag | 'Todas'>('Todas');

  const isTraining = Boolean(trainingLoadout);
  const currentTab: GuideTab =
    isTraining && activeTab !== 'fairies' && activeTab !== 'contracts' && activeTab !== 'grimoires'
      ? 'fairies'
      : activeTab;

  const fairyCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    trainingLoadout?.activeFairies.forEach((f) => {
      counts[f.id] = (counts[f.id] || 0) + 1;
    });
    return counts;
  }, [trainingLoadout?.activeFairies]);

  const query = search.trim().toLowerCase();

  const filteredFairies = useMemo(
    () =>
      FAIRIES_CATALOG.filter((f) => {
        const tags = getFairyArchetypeTags(f);
        if (selectedFairyTag !== 'Todas' && !tags.includes(selectedFairyTag)) return false;
        return matchesQuery(query, f.name, f.description, f.lore, ...tags);
      }).sort((a, b) => {
        const ra = RARITY_ORDER[a.rarity || 'common'] ?? 99;
        const rb = RARITY_ORDER[b.rarity || 'common'] ?? 99;
        if (ra !== rb) return ra - rb;
        return a.name.localeCompare(b.name, 'pt-BR');
      }),
    [query, selectedFairyTag]
  );

  const filteredContracts = useMemo(
    () =>
      CONTRACTS.filter((c) => matchesQuery(query, c.name, c.description, c.lore)).sort((a, b) => {
        const ra = CONTRACT_RANK_ORDER[a.type] ?? 99;
        const rb = CONTRACT_RANK_ORDER[b.type] ?? 99;
        if (ra !== rb) return ra - rb;
        if (a.costCoins !== b.costCoins) return a.costCoins - b.costCoins;
        return a.name.localeCompare(b.name, 'pt-BR');
      }),
    [query]
  );

  const filteredGrimoires = useMemo(
    () =>
      GRIMOIRES.filter((g) => matchesQuery(query, g.name, g.description, g.lore)).sort((a, b) => {
        const ra = RARITY_ORDER[a.rarity || 'common'] ?? 99;
        const rb = RARITY_ORDER[b.rarity || 'common'] ?? 99;
        if (ra !== rb) return ra - rb;
        return a.name.localeCompare(b.name, 'pt-BR');
      }),
    [query]
  );

  const filteredCharacters = useMemo(
    () =>
      STORY_CHARACTERS.filter((ch) => matchesQuery(query, ch.name, ch.description, ch.lore, ch.obtainedAt)).sort((a, b) => {
        const oa = a.guideOrder ?? 99;
        const ob = b.guideOrder ?? 99;
        if (oa !== ob) return oa - ob;
        const ra = CHARACTER_RANK_ORDER[a.rarity || ''] ?? 99;
        const rb = CHARACTER_RANK_ORDER[b.rarity || ''] ?? 99;
        if (ra !== rb) return ra - rb;
        return a.name.localeCompare(b.name, 'pt-BR');
      }),
    [query]
  );

  const filteredJokers = useMemo(
    () => JOKER_FORMS.filter((j) => matchesQuery(query, j.name, j.description, j.lore)),
    [query]
  );

  const orderedRanks = useMemo(
    () =>
      RANK_ORDER.map((r) => MAGE_RANKS[r])
        .sort((a, b) => a.level - b.level)
        .filter((info) => matchesQuery(query, info.title, info.description, info.rankBonus)),
    [query]
  );

  const filteredBeings = useMemo(
    () => WORLDS_AND_BEINGS.filter((b) => matchesQuery(query, b.name, b.category, b.description, b.lore)),
    [query]
  );

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        sounds.playClick();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const getContractOrigin = (id: string) => {
    switch (id) {
      case 'contract-natureza':
      case 'contract-sombra':
      case 'contract-salvacao':
      case 'contract-vazio':
        return 'Bazar da Aventura ($25)';
      case 'contract-eco-sombra':
        return 'Inato em Grimórios Sombrios ou no Bazar da Aventura ($25)';
      case 'contract-eco-vazio':
        return 'Inato em Grimórios do Vazio ou no Bazar da Aventura ($25)';
      case 'contract-eco-luz':
        return 'Inato em Grimórios Iluminados ou no Bazar da Aventura ($25)';
      default:
        return null;
    }
  };

  const allTabs: { id: GuideTab; label: string; Icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'fairies', label: `Fadas (${FAIRIES_CATALOG.length})`, Icon: Sparkles },
    { id: 'contracts', label: `Contratos (${CONTRACTS.length})`, Icon: FileText },
    { id: 'grimoires', label: `Grimórios (${GRIMOIRES.length})`, Icon: BookOpen },
    { id: 'characters', label: `Personagens (${STORY_CHARACTERS.length})`, Icon: Users },
    { id: 'jokers', label: `Jokers (${JOKER_FORMS.length})`, Icon: Crown },
    { id: 'ranks', label: `Níveis (${RANK_ORDER.length})`, Icon: Award },
    { id: 'beings', label: 'Bestiário & Códice', Icon: Globe },
    { id: 'controls', label: 'Controles', Icon: Gamepad2 }
  ];
  const tabs = isTraining
    ? allTabs.filter((t) => t.id === 'fairies' || t.id === 'contracts' || t.id === 'grimoires')
    : allTabs;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="game-guide-modal-title"
      className={`fixed inset-0 z-50 flex items-center justify-center bg-slate-950/90 backdrop-blur-md animate-fade-in select-none ${isMobileLandscape ? 'p-1.5' : 'p-2 sm:p-5'
        }`}
    >
      <div
        className={`w-full max-w-6xl bg-slate-900 border-2 border-amber-500/80 shadow-[0_0_50px_rgba(0,0,0,0.9)] flex flex-col overflow-hidden ${isMobileLandscape ? 'h-[calc(var(--app-height,100svh)*0.96)] max-h-[calc(var(--app-height,100svh)*0.96)] rounded-xl' : 'h-[calc(var(--app-height,100svh)*0.92)] max-h-[calc(var(--app-height,100svh)*0.92)] rounded-2xl'
          }`}
      >
        {/* Header + Tabs */}
        <div
          className={`flex flex-col gap-2 border-b border-slate-800 bg-slate-950/90 shrink-0 ${isMobileLandscape ? 'p-2' : 'p-3 sm:p-5'
            }`}
        >
          <div className="flex items-center justify-between gap-2">
            <h2
              id="game-guide-modal-title"
              className={`font-header font-black text-amber-300 uppercase tracking-wide ${isMobileLandscape ? 'text-sm' : 'text-base sm:text-xl'
                }`}
            >
              {isTraining ? 'EQUIPAR MODO TREINO' : 'GUIA DO JOGO'}
            </h2>

            <div className="flex items-center gap-2 shrink-0">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
                <input
                  type="text"
                  aria-label="Buscar no guia do jogo"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Buscar..."
                  className={`bg-slate-950 border border-slate-700 focus:border-amber-400 rounded-lg text-slate-100 font-body outline-none pl-7 pr-2 ${isMobileLandscape ? 'py-0.5 text-xs w-28' : 'py-1.5 text-xs sm:text-sm w-36 sm:w-52'
                    }`}
                />
              </div>

              <button
                type="button"
                aria-label="Fechar guia do jogo"
                onClick={() => {
                  sounds.playClick();
                  onClose();
                }}
                className="w-9 h-9 rounded-none bg-slate-900 hover:bg-rose-950 border-2 border-slate-700 hover:border-rose-500 text-slate-300 hover:text-white flex items-center justify-center transition-colors cursor-pointer shrink-0"
                title="Fechar (Esc)"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div className="flex items-center gap-1 flex-wrap">
              {tabs.map(({ id, label, Icon }) => {
                const active = currentTab === id;
                return (
                  <button
                    key={id}
                    onClick={() => {
                      sounds.playCardSelect();
                      setActiveTab(id);
                    }}
                    className={`flex items-center gap-1 rounded-lg font-pixel border transition-all cursor-pointer ${isMobileLandscape ? 'px-2 py-1 text-[0.72rem]' : 'px-2.5 py-1.5 text-[10px] sm:text-xs'
                      } ${active
                        ? 'bg-amber-500 text-slate-950 border-amber-300 font-bold shadow'
                        : 'bg-slate-900 text-slate-300 border-slate-700 hover:border-amber-500/60'
                      }`}
                  >
                    <Icon className="w-3.5 h-3.5 shrink-0" />
                    <span>{label}</span>
                  </button>
                );
              })}
            </div>
            {trainingLoadout && currentTab === 'fairies' && trainingLoadout.activeFairies.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  sounds.playClick();
                  trainingLoadout.onClearFairies();
                }}
                className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-950/70 hover:bg-rose-900 border border-rose-500/60 text-rose-200 font-pixel text-[10px] cursor-pointer"
              >
                <Trash2 className="w-3 h-3" />
                LIMPAR FADAS ({trainingLoadout.activeFairies.length})
              </button>
            )}
            {trainingLoadout && currentTab === 'contracts' && trainingLoadout.activeContractIds.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  sounds.playClick();
                  trainingLoadout.onClearContracts();
                }}
                className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-950/70 hover:bg-rose-900 border border-rose-500/60 text-rose-200 font-pixel text-[10px] cursor-pointer"
              >
                <Trash2 className="w-3 h-3" />
                LIMPAR CONTRATOS ({trainingLoadout.activeContractIds.length})
              </button>
            )}
          </div>

          {/* Filtros rápidos de arquétipo para Fadas */}
          {currentTab === 'fairies' && (
            <div className="flex items-center gap-1 flex-wrap pt-1 border-t border-slate-800/80">
              {(['Todas', ...ALL_FAIRY_ARCHETYPE_TAGS] as const).map((tag) => {
                const isSelected = selectedFairyTag === tag;
                return (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => {
                      sounds.playClick();
                      setSelectedFairyTag(tag);
                    }}
                    className={`px-2 py-0.5 border ui-label transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-cyan-500 text-slate-950 border-cyan-200 font-black'
                        : 'bg-slate-950/90 text-slate-300 border-slate-700 hover:border-cyan-400/70'
                    }`}
                  >
                    {tag}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Content List */}
        <div className={`flex-1 min-h-0 overflow-y-auto scrollbar-thin ${isMobileLandscape ? 'p-2' : 'p-3 sm:p-4'}`}>
          <div
            className={`grid gap-2.5 ${isMobileLandscape ? 'grid-cols-2' : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'
              }`}
          >
            {currentTab === 'fairies' &&
              filteredFairies.map((fairy) => {
                const rarityStyle = RARITY_STYLES[fairy.rarity] || RARITY_STYLES.common;
                const obtainedText = `Bazar da Aventura ($${fairy.costCoins})`;
                const count = fairyCounts[fairy.id] || 0;
                const archetypeTags = getFairyArchetypeTags(fairy);

                return (
                  <GuideCard
                    key={fairy.id}
                    media={
                      <GuideMediaBox borderClass="border-indigo-500/50">
                        <ArcaneIcon id={fairy.id} type="fairy" rarity={fairy.rarity} size="lg" className="w-full h-full" />
                      </GuideMediaBox>
                    }
                    title={fairy.name}
                    titleClass="text-amber-300"
                    badge={
                      <span className={`font-pixel text-[10px] px-1.5 py-0.5 border uppercase ${rarityStyle.bg} ${rarityStyle.border}`}>
                        {RARITY_LABELS[fairy.rarity] || fairy.rarity}
                      </span>
                    }
                    description={
                      archetypeTags.length > 0
                        ? `${fairy.description} [${archetypeTags.join(' • ')}]`
                        : fairy.description
                    }
                    lore={fairy.lore}
                    footer={
                      trainingLoadout ? (
                        <div className="flex items-center justify-between gap-2 pt-0.5">
                          <span className="font-pixel text-[10px] text-cyan-300">
                            {count > 0 ? `ATIVAS (HIDDEN): ${count}x` : 'HIDDEN'}
                          </span>
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              disabled={count === 0}
                              onClick={() => {
                                sounds.playClick();
                                trainingLoadout.onRemoveFairyById(fairy.id);
                              }}
                              className="w-7 h-7 rounded bg-slate-800 hover:bg-rose-900 disabled:opacity-35 border border-slate-600 text-white flex items-center justify-center cursor-pointer disabled:cursor-not-allowed"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                sounds.playCardSelect();
                                trainingLoadout.onAddFairy(fairy);
                              }}
                              className="px-2.5 h-7 rounded bg-cyan-600 hover:bg-cyan-500 border border-cyan-300 text-slate-950 font-pixel text-[10px] font-bold flex items-center gap-1 cursor-pointer"
                            >
                              <Plus className="w-3.5 h-3.5" />
                              ADD
                            </button>
                          </div>
                        </div>
                      ) : (
                        `Onde obter: ${obtainedText}`
                      )
                    }
                  />
                );
              })}

            {currentTab === 'contracts' &&
              filteredContracts.map((contract) => {
                const isEpicOrSpecial = contract.type === 'epic' || contract.type === 'special';
                const rarityStyle = isEpicOrSpecial ? RARITY_STYLES.epic : RARITY_STYLES.common;
                const customOrigin = getContractOrigin(contract.id);
                const isActiveInTraining = Boolean(trainingLoadout?.activeContractIds.includes(contract.id));
                const isInnateInTraining = trainingLoadout?.innateThemeContractId === contract.id;
                const isBazarCardPickerOnly =
                  contract.action.type === 'remove_card' ||
                  contract.action.type === 'duplicate_card' ||
                  contract.action.type === 'change_card_suit' ||
                  contract.action.type === 'empty_slots_gold_thin_suit' ||
                  contract.action.type === 'convert_cards_foil' ||
                  contract.action.type === 'convert_cards_holo' ||
                  contract.action.type === 'convert_cards_poly';
                const resolvedTheme =
                  trainingLoadout?.equippedGrimoire?.deckTheme ||
                  (contract.id === 'contract-eco-sombra'
                    ? 'sombrio'
                    : contract.id === 'contract-eco-vazio'
                      ? 'vazio'
                      : contract.id === 'contract-eco-luz'
                        ? 'iluminado'
                        : 'elfico');

                return (
                  <GuideCard
                    key={contract.id}
                    media={
                      <GuideMediaBox borderClass={isActiveInTraining ? 'border-emerald-400' : 'border-purple-500/50'}>
                        <ArcaneIcon id={contract.id} type="contract" size="lg" />
                      </GuideMediaBox>
                    }
                    title={contract.name}
                    titleClass={isActiveInTraining ? 'text-emerald-300' : 'text-purple-300'}
                    badge={
                      <span className={`font-pixel text-[10px] px-1.5 py-0.5 border uppercase ${rarityStyle.bg} ${rarityStyle.border}`}>
                        {isEpicOrSpecial ? 'Épico' : 'Comum'}
                      </span>
                    }
                    description={formatPositionalDescription(contract.description, resolvedTheme)}
                    lore={contract.lore}
                    footer={
                      trainingLoadout ? (
                        isInnateInTraining ? (
                          <span className="inline-flex items-center gap-1 font-pixel text-[10px] text-emerald-300 font-bold">
                            <Check className="w-3 h-3" />
                            INATO DO GRIMÓRIO
                          </span>
                        ) : isBazarCardPickerOnly ? (
                          <span className="font-pixel text-[9px] text-slate-500">
                            Apenas no Bazar (seleção de cartas)
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              sounds.playClick();
                              trainingLoadout.onToggleContract(contract);
                            }}
                            className={`w-full py-1 px-2 border font-pixel text-[10px] font-bold cursor-pointer flex items-center justify-center gap-1 transition-all ${
                              isActiveInTraining
                                ? 'bg-emerald-950/90 border-emerald-400 text-emerald-200 hover:bg-rose-950 hover:border-rose-400 hover:text-rose-200'
                                : 'bg-slate-900 border-purple-500/60 text-purple-200 hover:bg-purple-950 hover:border-purple-400'
                            }`}
                          >
                            {isActiveInTraining ? (
                              <>
                                <Check className="w-3 h-3" />
                                <span>ATIVO (REMOVER)</span>
                              </>
                            ) : (
                              <>
                                <Plus className="w-3 h-3" />
                                <span>ATIVAR CONTRATO</span>
                              </>
                            )}
                          </button>
                        )
                      ) : (
                        `Onde obter: ${customOrigin || `Bazar da Aventura ($${contract.costCoins})`}`
                      )
                    }
                  />
                );
              })}

            {currentTab === 'grimoires' &&
              filteredGrimoires.map((grimoire) => {
                const rarityStyle = RARITY_STYLES[grimoire.rarity] || RARITY_STYLES.common;
                const obtainedText =
                  grimoire.id === 'gr-com-elfico'
                    ? 'Grimório inicial (já desbloqueado ao iniciar)'
                    : `Baús de tesouro e recompensas de Masmorras (Patamar ${grimoire.requiredRank}+)`;
                const isEquipped = trainingLoadout?.equippedGrimoire?.id === grimoire.id;

                return (
                  <GuideCard
                    key={grimoire.id}
                    media={
                      <GuideMediaBox borderClass="border-indigo-500/50">
                        <ArcaneIcon id={grimoire.id} type="grimoire" size="lg" />
                      </GuideMediaBox>
                    }
                    title={grimoire.name}
                    titleClass="text-indigo-300"
                    badge={
                      <span className={`font-pixel text-[10px] px-1.5 py-0.5 border uppercase ${rarityStyle.bg} ${rarityStyle.border}`}>
                        {getItemFullTypeLabel('grimoire', grimoire.rarity)}
                      </span>
                    }
                    description={grimoire.description}
                    lore={grimoire.lore}
                    footer={
                      trainingLoadout ? (
                        <button
                          type="button"
                          onClick={() => {
                            sounds.playEquip();
                            trainingLoadout.onSelectGrimoire(grimoire);
                          }}
                          className={`w-full py-1.5 rounded font-pixel text-[10px] font-bold flex items-center justify-center gap-1 border cursor-pointer ${
                            isEquipped
                              ? 'bg-emerald-600 border-emerald-300 text-white'
                              : 'bg-indigo-600 hover:bg-indigo-500 border-indigo-300 text-white'
                          }`}
                        >
                          {isEquipped && <Check className="w-3.5 h-3.5" />}
                          {isEquipped ? 'EQUIPADO' : 'EQUIPAR GRIMÓRIO'}
                        </button>
                      ) : (
                        `Onde obter: ${obtainedText}`
                      )
                    }
                  />
                );
              })}

            {currentTab === 'characters' &&
              filteredCharacters.map((char) => (
                <GuideCard
                  key={char.id}
                  media={
                    <GuideMediaBox borderClass="border-amber-500/50">
                      <AnimePortrait config={char.avatarConfig} size="md" showEnergyAura={false} className="w-full h-full" />
                    </GuideMediaBox>
                  }
                  title={char.name}
                  titleClass="text-amber-200"
                  badge={
                    <div className="flex items-center gap-1">
                      {discoveredMonsterIds.includes(char.id) && (
                        <span className="ui-label px-1.5 py-0.5 border border-emerald-500/70 bg-emerald-950/90 text-emerald-300 flex items-center gap-0.5">
                          <Check className="w-3 h-3" /> DESCOBERTO
                        </span>
                      )}
                      {char.rarity ? (
                        <span className="font-pixel text-[10px] px-1.5 py-0.5 border uppercase bg-rose-950 border-rose-500 text-rose-300">
                          {char.rarity}
                        </span>
                      ) : null}
                    </div>
                  }
                  description={char.description}
                  lore={char.lore}
                  footer={`Onde encontrar: ${char.obtainedAt}`}
                />
              ))}

            {activeTab === 'jokers' &&
              filteredJokers.map((joker) => {
                const visuals = getAscendedFormVisuals(joker.form);
                const jokerAvatar = JOKER_FORM_AVATARS[joker.form];
                return (
                  <GuideCard
                    key={joker.id}
                    media={
                      <div className="relative w-14 h-14 sm:w-16 sm:h-16 shrink-0 flex items-center justify-center">
                        <div
                          aria-hidden="true"
                          className={`absolute -inset-1.5 rounded-2xl bg-gradient-to-tr ${visuals.auraGradient} opacity-85 blur-[4px] animate-pulse pointer-events-none`}
                        />
                        <div
                          className={`relative z-10 w-full h-full rounded-xl bg-slate-950/55 border-2 ${visuals.avatarFrameClass} flex items-center justify-center overflow-visible`}
                        >
                          <AnimePortrait
                            config={jokerAvatar}
                            formOverlay={joker.form}
                            size="md"
                            showEnergyAura={true}
                            className="w-full h-full"
                          />
                        </div>
                      </div>
                    }
                    title={joker.name}
                    titleClass={visuals.cornerTextClass}
                    badge={
                      <span className={`font-pixel text-[10px] px-1.5 py-0.5 border uppercase ${visuals.badgeClass}`}>
                        {joker.rarity}
                      </span>
                    }
                    description={joker.description}
                    lore={joker.lore}
                    footer={`Como obter: ${joker.obtainedAt}`}
                  />
                );
              })}

            {activeTab === 'ranks' &&
              orderedRanks.map((info) => {
                const totalStartHp = 200 + getRankStats(info.rank).bonusMaxHp;
                return (
                  <GuideCard
                    key={info.rank}
                    title={`Nível ${info.level} — ${info.title}`}
                    titleClass={info.textColor}
                    subBadge={
                      <div className="mt-1 flex items-center gap-1.5 flex-wrap">
                        <span className={`font-pixel text-[10px] px-1.5 py-0.5 border uppercase ${info.badgeColor} ${info.borderColor} ${info.textColor}`}>
                          Vida: {totalStartHp} HP ({info.rankBonus})
                        </span>
                      </div>
                    }
                    description={info.description}
                    lore={`Raridades permitidas: ${info.allowedRarities.map((r) => RARITY_LABELS[r] || r).join(', ')}.`}
                    footer={`Como obter: ${info.level === 1 ? 'Nível inicial (0 XP)' : `Alcançar ${info.xpNeeded} XP em masmorras`}`}
                  />
                );
              })}

            {activeTab === 'beings' && (
              <>
                <div className="col-span-full game-well p-3 border border-amber-500/40 space-y-2.5">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <span className="ui-subtitle text-amber-300 uppercase">
                      Diário de Descobertas
                    </span>
                    <span className="ui-label text-cyan-300">
                      {discoveredHandCategories.length}/10 Mãos Descobertas
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    {(
                      [
                        { dim: 'humana' as BeingDimension, label: 'Dimensão Humana', titleReward: 'Caçador do Plano Material' },
                        { dim: 'vazio' as BeingDimension, label: 'Dimensão do Vazio', titleReward: 'Vigia do Abismo' },
                        { dim: 'espiritual' as BeingDimension, label: 'Dimensão Espiritual', titleReward: 'Cronista Celestial' }
                      ]
                    ).map(({ dim, label, titleReward }) => {
                      const racesInDim = WORLD_RACES.filter((r) => r.dimension === dim);
                      const foundCount = racesInDim.filter((r) => discoveredMonsterIds.includes(r.id)).length;
                      const totalCount = racesInDim.length;
                      const isComplete = foundCount >= totalCount && totalCount > 0;
                      const isClaimed = claimedBestiaryDimensions.includes(dim);
                      const pct = totalCount > 0 ? Math.min(100, Math.round((foundCount / totalCount) * 100)) : 0;
                      return (
                        <div key={dim} className="p-2 bg-slate-950/80 border border-slate-800 space-y-1.5">
                          <div className="flex items-center justify-between gap-1">
                            <span className="ui-label text-slate-200 truncate">{label}</span>
                            <span className="ui-num text-amber-300 shrink-0">{foundCount}/{totalCount}</span>
                          </div>
                          <div className="w-full h-1.5 bg-slate-900 overflow-hidden">
                            <div
                              className={`h-full transition-all duration-300 ${isComplete ? 'bg-emerald-400' : 'bg-amber-400'}`}
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                          {isClaimed ? (
                            <span className="ui-label text-emerald-300 flex items-center gap-1">
                              <Check className="w-3 h-3" /> {titleReward}
                            </span>
                          ) : isComplete && onClaimBestiaryDimension ? (
                            <button
                              type="button"
                              onClick={() => onClaimBestiaryDimension(dim, titleReward)}
                              className="w-full py-1 bg-amber-500 hover:bg-amber-400 text-slate-950 ui-label uppercase cursor-pointer"
                            >
                              Resgatar Título
                            </button>
                          ) : (
                            <span className="ui-label text-slate-500 block truncate">
                              Título: {titleReward}
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
                {/* Códice de Lore dos Arquimagos & Maldições de Chefe */}
                <div className="col-span-full grid grid-cols-1 lg:grid-cols-2 gap-2.5">
                  <div className="game-well p-3 border border-indigo-500/45 space-y-2">
                    <div className="flex items-center gap-1.5">
                      <BookOpen className="w-4 h-4 text-indigo-300 shrink-0" aria-hidden="true" />
                      <span className="ui-subtitle text-indigo-200 uppercase">Códice dos Quatro Arquimagos</span>
                    </div>
                    <div className="space-y-1.5">
                      {[
                        {
                          name: 'John Quartz — O Primeiro Portador do Joker (Élfico)',
                          text: 'O Primeiro Portador do Joker, mestre dos quatro elementos primordiais que despertou as formas Joker em equilíbrio perfeito.'
                        },
                        {
                          name: 'Bia Noir — Imperatriz da Noite Eterna (Sombrio)',
                          text: 'A Imperatriz da Noite Eterna, que catalogou os feitiços proibidos das sombras e transformou o eclipse no Pacto do Eco Sombrio.'
                        },
                        {
                          name: 'Kohn Zencard — O Arquiteto do Vazio (Vazio)',
                          text: 'O Arquiteto do Vazio, guardião das fendas gravitacionais; selou Kairo Sensen para impedir que o universo colapsasse.'
                        },
                        {
                          name: 'Kairo Sensen — O Gênio Proibido da Luz (Luz)',
                          text: 'O Gênio Proibido da Luz, que contestou as muralhas de Will Sensen em busca da verdade absoluta do universo.'
                        }
                      ].map((arch) => (
                        <div key={arch.name} className="p-2 bg-slate-950/75 border border-slate-800 space-y-0.5">
                          <span className="ui-label text-amber-300 block">{arch.name}</span>
                          <p className="ui-body text-slate-300 leading-snug">{arch.text}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="game-well p-3 border border-rose-500/45 space-y-2">
                    <div className="flex items-center gap-1.5">
                      <ShieldAlert className="w-4 h-4 text-rose-300 shrink-0" aria-hidden="true" />
                      <span className="ui-subtitle text-rose-200 uppercase">Regras &amp; Maldições de Chefes</span>
                    </div>
                    <div className="space-y-1.5">
                      {[
                        {
                          rule: 'Silenciamento Elemental',
                          desc: 'Cartas do naipe afetado não somam Dano/Burst nem ativam fadas de carta.'
                        },
                        {
                          rule: 'Memória Rúnica / Cadeia do Destino',
                          desc: 'Penaliza mãos repetidas ou exige repetir o padrão; mãos inválidas podem ser jogadas silenciadas (0 pts) para evitar travamento.'
                        },
                        {
                          rule: 'Estilhaçar Escudo / Retaliação',
                          desc: 'Reduz barreiras pela metade ou devolve dano quando o mago ataca sem escudo ativo.'
                        },
                        {
                          rule: 'Fúria Crescente & Escudo Pós-Golpe',
                          desc: 'O chefe acumula ataque extra ou ergue escudo novo a cada feitiço que você lança.'
                        }
                      ].map((m) => (
                        <div key={m.rule} className="p-2 bg-slate-950/75 border border-slate-800 space-y-0.5">
                          <span className="ui-label text-rose-300 block">{m.rule}</span>
                          <p className="ui-body text-slate-300 leading-snug">{m.desc}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {filteredBeings.map((being) => {
                  const isDimensionCard = being.id.startsWith('dim-');
                  const isRaceDiscovered = isDimensionCard || discoveredMonsterIds.includes(being.id);
                  return (
                    <GuideCard
                      key={being.id}
                      media={
                        <GuideMediaBox borderClass={isRaceDiscovered ? being.borderClass : 'border-slate-700'}>
                          {being.avatarConfig ? (
                            <div className={isRaceDiscovered ? 'w-full h-full' : 'w-full h-full brightness-0 opacity-55'}>
                              <AnimePortrait config={being.avatarConfig} size="md" showEnergyAura={false} className="w-full h-full" />
                            </div>
                          ) : (
                            <span className="text-2xl leading-none">{being.icon || '🌐'}</span>
                          )}
                        </GuideMediaBox>
                      }
                      title={isRaceDiscovered ? being.name : 'Espécie Desconhecida'}
                      titleClass={isRaceDiscovered ? 'text-amber-300' : 'text-slate-400'}
                      badge={
                        <div className="flex items-center gap-1">
                          {isRaceDiscovered ? (
                            !isDimensionCard && (
                              <span className="ui-label px-1.5 py-0.5 border border-emerald-500/70 bg-emerald-950/90 text-emerald-300 flex items-center gap-0.5">
                                <Check className="w-3 h-3" /> DESCOBERTO
                              </span>
                            )
                          ) : (
                            <span className="ui-label px-1.5 py-0.5 border border-slate-700 bg-slate-950 text-slate-400 flex items-center gap-0.5">
                              <Lock className="w-3 h-3" /> OCULTO
                            </span>
                          )}
                          <span className="ui-label px-1.5 py-0.5 border uppercase bg-slate-900 border-slate-600 text-slate-300">
                            {being.category}
                          </span>
                        </div>
                      }
                      description={
                        isRaceDiscovered
                          ? being.description
                          : 'Enfrente e derrote esta criatura em expedições ou na Batalha Infinita para registrar sua anatomia e segredos no Bestiário.'
                      }
                      lore={isRaceDiscovered ? being.lore : 'Registro ainda selado no Códice.'}
                      footer={`Habitat: ${being.obtainedAt}`}
                    />
                  );
                })}
              </>
            )}

            {activeTab === 'controls' && (
              <div className="col-span-full grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="game-well p-4 border border-amber-500/50 space-y-2.5">
                  <span className="ui-subtitle text-amber-300 block uppercase">Teclado Completo (Combate)</span>
                  <div className="space-y-1.5">
                    {[
                      ['1 – 9', 'Selecionar / desmarcar carta por posição na mão'],
                      ['← / →', 'Mover cursor de foco entre as cartas da mão'],
                      ['↑ ou X', 'Alternar seleção da carta focada'],
                      ['Espaço / Enter', 'Jogar mão selecionada (conjurar feitiço)'],
                      ['D / Backspace', 'Descartar cartas selecionadas'],
                      ['S', 'Alternar ordenação da mão (Valor / Naipe)'],
                      ['G', 'Abrir / fechar Grimório ativo'],
                      ['Tab', 'Alternar velocidade de combate (1x / 2x)'],
                      ['F', 'Alternar tela cheia'],
                      ['Esc', 'Limpar seleção de cartas / fechar modais']
                    ].map(([key, action]) => (
                      <div key={key} className="flex items-center justify-between gap-2 p-2 bg-slate-950/80 border border-slate-800">
                        <span className="ui-label px-2 py-0.5 bg-slate-900 border border-amber-500/60 text-amber-200 shrink-0">
                          {key}
                        </span>
                        <span className="ui-body text-slate-200 text-right">{action}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="game-well p-4 border border-indigo-500/50 space-y-2.5">
                  <span className="ui-subtitle text-indigo-300 block uppercase">Controle / Gamepad (Steam Ready)</span>
                  <p className="ui-body text-slate-300 leading-snug">
                    Conecte qualquer controle Xbox, PlayStation ou genérico (Gamepad API) para jogar diretamente na arena:
                  </p>
                  <div className="space-y-1.5">
                    {[
                      ['D-Pad / Analógico Esq.', 'Navegar pelas cartas da mão'],
                      ['Botão A / Cruz', 'Selecionar / desmarcar carta focada'],
                      ['Botão X / Quadrado', 'Jogar mão selecionada'],
                      ['Botão Y / Triângulo', 'Descartar cartas selecionadas'],
                      ['Botão B / Círculo', 'Limpar seleção atual'],
                      ['LB / L1', 'Alternar ordenação (Valor / Naipe)'],
                      ['RB / R1', 'Alternar velocidade (1x / 2x)'],
                      ['Start / Options', 'Abrir / fechar Grimório']
                    ].map(([btn, action]) => (
                      <div key={btn} className="flex items-center justify-between gap-2 p-2 bg-slate-950/80 border border-slate-800">
                        <span className="ui-label px-2 py-0.5 bg-slate-900 border border-indigo-400/60 text-indigo-200 shrink-0">
                          {btn}
                        </span>
                        <span className="ui-body text-slate-200 text-right">{action}</span>
                      </div>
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
