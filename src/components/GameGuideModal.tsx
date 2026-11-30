import React, { useState, useMemo } from 'react';
import { FAIRIES_CATALOG } from '../data/fairies';
import { CONTRACTS, GRIMOIRES } from '../data/equipment';
import { STORY_CHARACTERS } from '../data/storyCharacters';
import { MAGE_RANKS, RANK_ORDER } from '../data/mageRanks';
import { DIMENSION_LABELS, WORLD_DIMENSIONS, WORLD_RACES } from '../data/worldRaces';
import { RARITY_STYLES } from '../utils/equipmentStyle';
import { getRankStats } from '../utils/combatHelpers';
import { useIsMobileLandscape } from '../hooks/useIsMobileLandscape';
import { ArcaneIcon } from './ArcaneIcon';
import { AnimePortrait } from './AnimePortrait';
import { sounds } from '../audio/soundSystem';
import { FormType } from '../types';
import { BookOpen, FileText, Sparkles, Users, X, Search, Crown, Award, Globe } from 'lucide-react';

interface GameGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type GuideTab = 'fairies' | 'contracts' | 'grimoires' | 'characters' | 'jokers' | 'ranks' | 'beings';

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
    id: 'shadow-joker',
    form: 'SHADOW JOKER',
    name: 'Shadow Joker',
    description: 'Concede +20 de Burst extra por feitiço conjurado e Vampirismo de 10% do dano causado.',
    lore: 'Fragmento noturno da alma de John Quartz, ligado ao domínio das trevas e drenagem vital.',
    obtainedAt: 'Em combate: jogue 4 Cartas Joker + 1 Carta do Naipe Sombra (S).',
    rarity: 'Ascensão'
  },
  {
    id: 'light-joker',
    form: 'LIGHT JOKER',
    name: 'Light Joker',
    description: 'Reflete 40% do dano recebido quando há Escudo ativo e amplia toda cura recebida em +25%.',
    lore: 'Avatar radiante de John Quartz que canaliza proteção sagrada e retribuição solar.',
    obtainedAt: 'Em combate: jogue 4 Cartas Joker + 1 Carta do Naipe Luz (L).',
    rarity: 'Ascensão'
  },
  {
    id: 'void-joker',
    form: 'VOID JOKER',
    name: 'Void Joker',
    description: 'Reduz em 25% todo dano recebido e concede +25 de Escudo a cada feitiço conjurado.',
    lore: 'Manifestação abissal de John Quartz que distorce o espaço ao redor para erguer barreiras e mitigar impactos.',
    obtainedAt: 'Em combate: jogue 4 Cartas Joker + 1 Carta do Naipe Vazio (V).',
    rarity: 'Ascensão'
  },
  {
    id: 'chaotic-joker',
    form: 'CHAOTIC JOKER',
    name: 'Chaotic Joker',
    description: 'Amplia todo dano causado em +35% e concede +15 de Burst extra em todo feitiço.',
    lore: 'Forma caótica pura de John Quartz, ligada diretamente ao baralho do Caos para feitiços explosivos.',
    obtainedAt: 'Em combate: jogue 4 Cartas Joker + 1 Carta do Naipe Caos (C).',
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
}

const WORLDS_AND_BEINGS: BeingGuideEntry[] = [
  ...WORLD_DIMENSIONS.map((w) => ({
    id: w.id,
    name: w.name,
    category: w.category,
    description: w.description,
    lore: w.lore,
    obtainedAt: w.obtainedAt
  })),
  ...WORLD_RACES.map((r) => {
    const dimName = DIMENSION_LABELS[r.dimension];
    return {
      id: r.id,
      name: r.name,
      category: dimName,
      description: r.description,
      lore: `Classificação: ${r.typeLabel}`,
      obtainedAt: `Habita: ${dimName}`
    };
  }),
  {
    id: 'form-humanoide',
    name: 'Humanoide / Fera / Monstro',
    category: 'Formas',
    description: 'Humanoide (bípede racional), Fera (bestas e animais elementais) e Monstro (entidades aberrantes, plantas mágicas, espectros e construtos).',
    lore: 'Classificação anatômica base de todos os seres do multiverso.',
    obtainedAt: 'Todas as 3 Dimensões.'
  },
  {
    id: 'power-tipos',
    name: 'Tipos de Poder (Mago, Lutador, Bárbaro, Assassino, Criador, Manipulador, Alquimista)',
    category: 'Tipos de Poder',
    description: 'Define como o ser canaliza mana ou combate físico: conjuração arcana, fúria marcial, furtividade, criação de matéria ou transmutação.',
    lore: 'Combinado à forma e à dimensão, define o estilo de combate de cada oponente.',
    obtainedAt: 'Todas as 3 Dimensões.'
  }
];

function matchesQuery(query: string, ...fields: (string | undefined)[]): boolean {
  if (!query) return true;
  return fields.some((field) => field?.toLowerCase().includes(query));
}

interface GuideCardProps {
  media?: React.ReactNode;
  title: string;
  titleClass: string;
  badge?: React.ReactNode;
  subBadge?: React.ReactNode;
  description: string;
  lore: string;
  footer: string;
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

export const GameGuideModal: React.FC<GameGuideModalProps> = ({ isOpen, onClose }) => {
  const isMobileLandscape = useIsMobileLandscape();
  const [activeTab, setActiveTab] = useState<GuideTab>('fairies');
  const [search, setSearch] = useState('');

  const query = search.trim().toLowerCase();

  const filteredFairies = useMemo(
    () =>
      FAIRIES_CATALOG.filter((f) => matchesQuery(query, f.name, f.description, f.lore)).sort((a, b) => {
        const ra = RARITY_ORDER[a.rarity || 'common'] ?? 99;
        const rb = RARITY_ORDER[b.rarity || 'common'] ?? 99;
        if (ra !== rb) return ra - rb;
        return a.name.localeCompare(b.name, 'pt-BR');
      }),
    [query]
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
        if (a.costGems !== b.costGems) return a.costGems - b.costGems;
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

  if (!isOpen) return null;

  const getContractOrigin = (id: string) => {
    switch (id) {
      case 'contract-natureza':
        return 'Bazar da Aventura ($25) ou início de expedição com Grimório Lendário/Único Élfico';
      case 'contract-sombra':
        return 'Bazar da Aventura ($25) ou início de expedição com Grimório Lendário/Único Sombrio';
      case 'contract-salvacao':
        return 'Bazar da Aventura ($25) ou início de expedição com Grimório Lendário/Único Divino';
      case 'contract-vazio':
        return 'Bazar da Aventura ($25) ou início de expedição com Grimório Lendário/Único do Vazio';
      case 'contract-caotico':
        return 'Bazar da Aventura ($25) ou início de expedição com Grimório Lendário/Único Caótico';
      default:
        return null;
    }
  };

  const tabs: { id: GuideTab; label: string; Icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'fairies', label: `Fadas (${FAIRIES_CATALOG.length})`, Icon: Sparkles },
    { id: 'contracts', label: `Contratos (${CONTRACTS.length})`, Icon: FileText },
    { id: 'grimoires', label: `Grimórios (${GRIMOIRES.length})`, Icon: BookOpen },
    { id: 'characters', label: `Personagens (${STORY_CHARACTERS.length})`, Icon: Users },
    { id: 'jokers', label: `Jokers (${JOKER_FORMS.length})`, Icon: Crown },
    { id: 'ranks', label: `Níveis (${RANK_ORDER.length})`, Icon: Award },
    { id: 'beings', label: '3 Mundos & Seres', Icon: Globe }
  ];

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center bg-slate-950/90 backdrop-blur-md animate-fade-in select-none ${isMobileLandscape ? 'p-1.5' : 'p-2 sm:p-5'
        }`}
    >
      <div
        className={`w-full max-w-6xl bg-slate-900 border-2 border-amber-500/80 shadow-[0_0_50px_rgba(0,0,0,0.9)] flex flex-col overflow-hidden ${isMobileLandscape ? 'h-[96dvh] max-h-[96dvh] rounded-xl' : 'h-[92dvh] max-h-[92dvh] rounded-2xl'
          }`}
      >
        {/* Header + Tabs */}
        <div
          className={`flex flex-col gap-2 border-b border-slate-800 bg-slate-950/90 shrink-0 ${isMobileLandscape ? 'p-2' : 'p-3 sm:p-5'
            }`}
        >
          <div className="flex items-center justify-between gap-2">
            <h2
              className={`font-header font-black text-amber-300 uppercase tracking-wide ${isMobileLandscape ? 'text-sm' : 'text-base sm:text-xl'
                }`}
            >
              GUIA DO JOGO
            </h2>

            <div className="flex items-center gap-2 shrink-0">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Buscar..."
                  className={`bg-slate-950 border border-slate-700 focus:border-amber-400 rounded-lg text-slate-100 font-body outline-none pl-7 pr-2 ${isMobileLandscape ? 'py-0.5 text-xs w-28' : 'py-1.5 text-xs sm:text-sm w-36 sm:w-52'
                    }`}
                />
              </div>

              <button
                onClick={() => {
                  sounds.playClick();
                  onClose();
                }}
                className="w-9 h-9 rounded-none bg-slate-900 hover:bg-rose-950 border-2 border-slate-700 hover:border-rose-500 text-slate-400 hover:text-white flex items-center justify-center transition-colors cursor-pointer shrink-0"
                title="Fechar"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          <div className="flex items-center gap-1 flex-wrap">
            {tabs.map(({ id, label, Icon }) => {
              const active = activeTab === id;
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
        </div>

        {/* Content List */}
        <div className={`flex-1 min-h-0 overflow-y-auto scrollbar-thin ${isMobileLandscape ? 'p-2' : 'p-3 sm:p-4'}`}>
          <div
            className={`grid gap-2.5 ${isMobileLandscape ? 'grid-cols-2' : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'
              }`}
          >
            {activeTab === 'fairies' &&
              filteredFairies.map((fairy) => {
                const rarityStyle = RARITY_STYLES[fairy.rarity] || RARITY_STYLES.common;
                const obtainedText =
                  fairy.id === 'fairy-70-caos-final'
                    ? `Bazar da Aventura ($${fairy.costCoins}) ou Contrato do Caótico`
                    : `Bazar da Aventura ($${fairy.costCoins})`;

                return (
                  <GuideCard
                    key={fairy.id}
                    media={
                      <div className="w-12 h-12 rounded-xl overflow-hidden border border-indigo-500/50 bg-slate-900 shrink-0">
                        <ArcaneIcon id={fairy.id} type="fairy" rarity={fairy.rarity} size="lg" className="w-full h-full" />
                      </div>
                    }
                    title={fairy.name}
                    titleClass="text-amber-300"
                    badge={
                      <span className={`font-pixel text-[10px] px-1.5 py-0.5 border uppercase ${rarityStyle.bg} ${rarityStyle.border}`}>
                        {RARITY_LABELS[fairy.rarity] || fairy.rarity}
                      </span>
                    }
                    description={fairy.description}
                    lore={fairy.lore}
                    footer={`Onde obter: ${obtainedText}`}
                  />
                );
              })}

            {activeTab === 'contracts' &&
              filteredContracts.map((contract) => {
                const isEpicOrSpecial = contract.type === 'epic' || contract.type === 'special';
                const rarityStyle = isEpicOrSpecial ? RARITY_STYLES.epic : RARITY_STYLES.common;
                const customOrigin = getContractOrigin(contract.id);

                return (
                  <GuideCard
                    key={contract.id}
                    media={
                      <div className="w-12 h-12 rounded-xl border border-purple-500/50 bg-slate-900 flex items-center justify-center shrink-0">
                        <ArcaneIcon id={contract.id} type="contract" size="lg" />
                      </div>
                    }
                    title={contract.name}
                    titleClass="text-purple-300"
                    badge={
                      <span className={`font-pixel text-[10px] px-1.5 py-0.5 border uppercase ${rarityStyle.bg} ${rarityStyle.border}`}>
                        {isEpicOrSpecial ? 'Épico' : 'Comum'}
                      </span>
                    }
                    description={contract.description}
                    lore={contract.lore}
                    footer={`Onde obter: ${customOrigin || `Bazar da Aventura ($${contract.costCoins})`}`}
                  />
                );
              })}

            {activeTab === 'grimoires' &&
              filteredGrimoires.map((grimoire) => {
                const rarityStyle = RARITY_STYLES[grimoire.rarity] || RARITY_STYLES.common;
                const obtainedText =
                  grimoire.id === 'gr-com-elfico'
                    ? 'Grimório inicial (já desbloqueado ao iniciar)'
                    : `Baús de tesouro e recompensas de Masmorras (Patamar ${grimoire.requiredRank}+)`;

                return (
                  <GuideCard
                    key={grimoire.id}
                    media={
                      <div className="w-12 h-12 rounded-xl border border-indigo-500/50 bg-slate-900 flex items-center justify-center shrink-0">
                        <ArcaneIcon id={grimoire.id} type="grimoire" size="lg" />
                      </div>
                    }
                    title={grimoire.name}
                    titleClass="text-indigo-300"
                    badge={
                      <span className={`font-pixel text-[10px] px-1.5 py-0.5 border uppercase ${rarityStyle.bg} ${rarityStyle.border}`}>
                        {RARITY_LABELS[grimoire.rarity] || grimoire.rarity}
                      </span>
                    }
                    description={grimoire.description}
                    lore={grimoire.lore}
                    footer={`Onde obter: ${obtainedText}`}
                  />
                );
              })}

            {activeTab === 'characters' &&
              filteredCharacters.map((char) => (
                <GuideCard
                  key={char.id}
                  media={
                    <div className="w-12 h-12 rounded-xl overflow-hidden border border-amber-500/50 bg-slate-900 flex items-center justify-center shrink-0">
                      <AnimePortrait config={char.avatarConfig} size="md" showEnergyAura={false} className="w-full h-full" />
                    </div>
                  }
                  title={char.name}
                  titleClass="text-amber-200"
                  badge={
                    char.rarity ? (
                      <span className="font-pixel text-[10px] px-1.5 py-0.5 border uppercase bg-rose-950 border-rose-500 text-rose-300">
                        {char.rarity}
                      </span>
                    ) : undefined
                  }
                  description={char.description}
                  lore={char.lore}
                  footer={`Onde encontrar: ${char.obtainedAt}`}
                />
              ))}

            {activeTab === 'jokers' &&
              filteredJokers.map((joker) => (
                <GuideCard
                  key={joker.id}
                  media={
                    <div className="w-12 h-12 rounded-xl overflow-hidden border border-purple-500/60 bg-slate-900 flex items-center justify-center shrink-0">
                      <AnimePortrait formOverlay={joker.form} size="md" showEnergyAura={false} className="w-full h-full" />
                    </div>
                  }
                  title={joker.name}
                  titleClass="text-purple-300"
                  badge={
                    <span className="font-pixel text-[10px] px-1.5 py-0.5 border uppercase bg-purple-950 border-purple-400 text-purple-200">
                      {joker.rarity}
                    </span>
                  }
                  description={joker.description}
                  lore={joker.lore}
                  footer={`Como obter: ${joker.obtainedAt}`}
                />
              ))}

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

            {activeTab === 'beings' &&
              filteredBeings.map((being) => (
                <GuideCard
                  key={being.id}
                  title={being.name}
                  titleClass="text-amber-300"
                  badge={
                    <span className="font-pixel text-[10px] px-1.5 py-0.5 border uppercase bg-slate-900 border-slate-600 text-slate-300">
                      {being.category}
                    </span>
                  }
                  description={being.description}
                  lore={being.lore}
                  footer={`Onde encontrar: ${being.obtainedAt}`}
                />
              ))}
          </div>
        </div>
      </div>
    </div>
  );
};
