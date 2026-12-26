// Sistema de Internacionalização Completo (PT-BR / EN-US) — Card From Fate
import type {
  CardSuit,
  ContractItem,
  DungeonDifficulty,
  FairyItem,
  GrimoireItem,
  MageRank,
  PokerHandCategory
} from '../types';

export type AppLanguage = 'pt-BR' | 'en-US';

const TRANSLATIONS: Record<AppLanguage, Record<string, string>> = {
  'pt-BR': {
    // Top bar & Menus
    'nav.profileSlot': 'PERFIL {slot}',
    'nav.guide': 'GUIA',
    'nav.audio': 'SONS',
    'nav.settings': 'OPÇÕES',
    'nav.fullscreen': 'TELA CHEIA',
    'nav.exitFullscreen': 'SAIR',
    'nav.patchNotes': 'NOVIDADES',
    'nav.language': 'PT',
    // Title Screen Modes
    'title.subtitle': 'RPG ROGUELIKE DE CARTAS & FEITIÇOS',
    'title.tagline': 'Crie feitiços através de 7 naipes arcanos e derrote feras, magos e seres ancestrais para salvar o mundo humano da destruição',
    'title.continueRun': 'CONTINUAR AVENTURA',
    'title.continue': 'CONTINUAR',
    'title.playExpedition': 'JOGAR / ESCOLHER EXPEDIÇÃO',
    'title.explore': 'EXPLORAR',
    'title.expeditions': 'EXPEDIÇÕES',
    'title.expeditionsDesc': 'Explore masmorras elementais, derrote chefes e conquiste grimórios raros.',
    'title.tournament': 'TORNEIO DE MAGIA',
    'title.tournamentDesc': 'Fase de grupos e mata-mata no Coliseu Arcano narrado por Luck Duck.',
    'title.tournamentLocked': 'Requer missão de nível Médio',
    'title.endless': 'BATALHA INFINITA',
    'title.endlessSub': 'Escala Infinita • Bazar',
    'title.endlessDesc': 'Escalamento infinito sem limites. Recorde: Andar {floor}.',
    'title.academy': 'ACADEMIA DE BATALHA DO LESTE',
    'title.academySub': '(Tutorial de Jogos)',
    'title.academyDesc': 'Tutorial do jogo e 8 Desafios Táticos de 1 turno com a Prof.ª Alice Voltia.',
    'title.training': 'MODO TREINO',
    'title.trainingSub': 'Espantalho & Fadas',
    'title.trainingDesc': 'Teste combinações de fadas, contratos e grimórios livremente.',
    'title.missions': 'MISSÕES',
    'title.missionsSub': 'Desafios & Grimórios',
    'title.profile': 'PERFIL DO MAGO',
    'title.profileSub': 'Grimórios & Visual',
    'title.character': 'PERFIL & GRIMÓRIOS',
    'title.spells': 'FEITIÇOS',
    'title.spellsSub': '7 Naipes + Poker',
    'title.grimoire': 'LIVRO DE FEITIÇOS',
    'title.legal': 'Privacidade & Termos',
    // Dungeon Modal
    'dungeon.title': 'EXPEDIÇÕES',
    'dungeon.start': 'INICIAR',
    'dungeon.locked': 'BLOQUEADA',
    // Battle HUD
    'battle.hands': 'MÃOS',
    'battle.discards': 'DESCARTES',
    'battle.activeHand': 'MÃO ATIVA',
    'battle.scoring': 'PONTUANDO...',
    'battle.evaluating': 'Avaliando Mão...',
    'battle.noHand': 'Nenhuma Mão',
    'battle.damage': 'DANO',
    'battle.heal': 'VIDA',
    'battle.shield': 'ESCUDO',
    'battle.enemy_shield': 'ESCUDO DO INIMIGO:',
    'battle.gold': 'DINHEIRO',
    'battle.activeGrimoire': 'GRIMÓRIO ATIVO',
    'battle.activeContracts': 'CONTRATOS ATIVOS',
    'battle.expeditionsBtn': 'MASMORRAS ARCANAS',
    'hud.hands': 'MÃOS',
    'hud.discards': 'DESCARTES',
    'hud.activeHand': 'MÃO ATIVA',
    'hud.noHand': 'Nenhuma Mão',
    'hud.damage': 'DANO',
    'hud.burst': 'BURST',
    'hud.coins': 'DINHEIRO',
    'hud.shield': 'ESCUDO ÉGIDE',
    'hud.activeGrimoire': 'GRIMÓRIO ATIVO',
    'hud.contracts': 'CONTRATOS ATIVOS',
    'hud.dungeons': 'MASMORRAS ARCANAS',
    'hud.audioVolumes': 'ÁUDIO & VOLUMES',
    'hud.deck': 'BARALHO',
    'hud.playHand': 'JOGAR MÃO',
    'hud.discard': 'DESCARTAR',
    'hud.sort': 'ORDEM',
    'hud.sortRank': 'VALOR',
    'hud.sortSuit': 'NAIPE',
    // Save Slots & Transfer
    'slots.title': 'SLOTS DE PERFIL (3 CONTAS)',
    'slots.subtitle': 'Cada slot mantém progresso independente. Troque de conta, transfira via código ou resete apenas um slot preservando os demais.',
    'slots.active': 'ATIVO',
    'slots.empty': 'VAZIO',
    'slots.saved': 'SALVO',
    'slots.newJourney': 'Nova Jornada',
    'slots.newJourneyDesc': 'Comece uma conta zerada do nível Aprendiz sem afetar seus outros perfis.',
    'slots.continueProfile': 'CONTINUAR NESTE PERFIL',
    'slots.startNewAccount': 'INICIAR NOVA CONTA',
    'slots.loadProfile': 'CARREGAR PERFIL',
    'slots.resetSlot': 'RESETAR SLOT {slot}',
    'slots.transferBtn': 'TRANSFERIR (CÓDIGO)',
    'slots.copyCode': 'COPIAR CÓDIGO DO PERFIL',
    'slots.copied': 'CÓDIGO COPIADO!',
    'slots.importCode': 'IMPORTAR CÓDIGO NESTE SLOT',
    'slots.importPlaceholder': 'Cole o código CFF1:... exportado de outro dispositivo',
    // Onboarding
    'welcome.badge': 'BEM-VINDO A CARD FROM FATE',
    'welcome.title': 'INICIE SUA JORNADA ARCANA',
    'welcome.quote': '“Olá, jovem conjurador! Sou a Professora Alice Voltia. Escolha como deseja ser chamado na Academia — posso te guiar na sua primeira batalha agora mesmo!”',
    'welcome.nameLabel': 'NOME DO SEU MAGO',
    'welcome.startAcademy': 'COMEÇAR PELA ACADEMIA (RECOMENDADO)',
    'welcome.skipMenu': 'IR DIRETO AO MENU PRINCIPAL',
    // Bazaar Forge
    'forge.tab': 'FORJA DE CARTAS',
    'forge.title': 'FORJA DE ENCANTAMENTO & REMOÇÃO',
    'forge.subtitle': 'Aprimore uma carta do seu baralho ou remova uma carta fraca (1 serviço por visita ao Bazar).',
    'forge.used': 'FORJA JÁ UTILIZADA NESTA VISITA',
    'forge.remove': 'REMOVER CARTA',
    'forge.foil': 'FOIL (+50 DANO)',
    'forge.holo': 'HOLO (+10 BURST)',
    'forge.poly': 'POLY (×1,5 BURST)',
    'forge.transmute': 'TRANSMUTAR NAIPE',
    // Crossroads Event
    'event.badge': 'ENCRUZILHADA DA EXPEDIÇÃO',
    'event.continue': 'SEGUIR ADIANTE',
    // Patch Notes & PWA
    'patch.title': 'NOVIDADES & CRÉDITOS',
    'patch.tabChangelog': 'NOTAS DA VERSÃO',
    'patch.tabCredits': 'CRÉDITOS',
    'pwa.updateAvailable': 'Nova versão disponível!',
    'pwa.updateBtn': 'ATUALIZAR AGORA',
    // Risk Seals
    'risk.title': 'SELOS DE RISCO (OPCIONAIS)',
    'risk.subtitle': 'Ative desafios extras nesta expedição já concluída para multiplicar o XP conquistado.',
    'risk.bonus': '+{pct}% XP EXTRA',
    'risk.none': 'Nenhum selo ativo (Padrão)',
    'risk.bestRecord': 'RECORDE',
    'risk.lockedHint': 'Conclua esta expedição ao menos uma vez para liberar os Selos de Risco (+20% a +90% XP).',
    // Settings & Accessibility
    'settings.title': 'CONFIGURAÇÕES & ACESSIBILIDADE',
    'settings.subtitle': 'Personalize velocidade, conforto visual, desempenho em celulares e vibração tátil.',
    'settings.language': 'Idioma da Interface',
    'settings.languageDesc': 'Alterna textos de menus, combate, guias e eventos entre Português e Inglês.',
    'settings.speed': 'Velocidade de Combate',
    'settings.speedDesc': '1x Padrão • 2x Rápido • 3x Turbo para veteranos.',
    'settings.reducedMotion': 'Movimento Reduzido',
    'settings.reducedMotionDesc': 'Desativa tremores intensos (screen-shake), flashes e animações fortes de Cut-in.',
    'settings.batterySaver': 'Modo Economia de Bateria',
    'settings.batterySaverDesc': 'Reduz partículas atmosféricas de fundo para celulares mais antigos ou economizar bateria.',
    'settings.colorblind': 'Alto Contraste / Daltonismo nos Naipes',
    'settings.colorblindDesc': 'Reforça saturação, contornos e distinção visual entre os 7 naipes elementais.',
    'settings.haptics': 'Vibração Tátil (Celular)',
    'settings.hapticsDesc': 'Pulso leve de vibração em impactos críticos, transformações Joker e vitórias (Android).',
    'settings.on': 'ATIVADO',
    'settings.off': 'DESATIVADO'
  },
  'en-US': {
    // Top bar & Menus
    'nav.profileSlot': 'PROFILE {slot}',
    'nav.guide': 'GUIDE',
    'nav.audio': 'AUDIO',
    'nav.settings': 'SETTINGS',
    'nav.fullscreen': 'FULLSCREEN',
    'nav.exitFullscreen': 'EXIT',
    'nav.patchNotes': 'PATCH NOTES',
    'nav.language': 'EN',
    // Title Screen Modes
    'title.subtitle': 'ARCANE POKER DECKBUILDER ROGUELIKE',
    'title.tagline': 'Weave spells across 7 arcane suits and defeat beasts, mages and ancient bosses to save the human realm',
    'title.continueRun': 'CONTINUE RUN',
    'title.continue': 'CONTINUE',
    'title.playExpedition': 'PLAY / CHOOSE EXPEDITION',
    'title.explore': 'EXPLORE',
    'title.expeditions': 'EXPEDITIONS',
    'title.expeditionsDesc': 'Explore elemental dungeons, defeat bosses and earn rare grimoires.',
    'title.tournament': 'MAGIC TOURNAMENT',
    'title.tournamentDesc': 'Group stage & knockout brackets in the Arcane Colosseum hosted by Luck Duck.',
    'title.tournamentLocked': 'Requires a Medium expedition clear',
    'title.endless': 'ENDLESS TOWER',
    'title.endlessSub': 'Infinite Scaling • Bazaar',
    'title.endlessDesc': 'Infinite scaling climb. Best record: Floor {floor}.',
    'title.academy': 'EASTERN BATTLE ACADEMY',
    'title.academySub': '(Game Tutorial)',
    'title.academyDesc': 'Guided tutorial & 8 single-turn Tactical Puzzles with Prof. Alice Voltia.',
    'title.training': 'TRAINING MODE',
    'title.trainingSub': 'Scarecrow & Fairies',
    'title.trainingDesc': 'Freely experiment with fairies, contracts and grimoires.',
    'title.missions': 'MISSIONS',
    'title.missionsSub': 'Challenges & Grimoires',
    'title.profile': 'MAGE PROFILE',
    'title.profileSub': 'Grimoires & Look',
    'title.character': 'PROFILE & GRIMOIRES',
    'title.spells': 'SPELLS',
    'title.spellsSub': '7 Suits + Poker',
    'title.grimoire': 'SPELLBOOK',
    'title.legal': 'Privacy & Terms',
    // Dungeon Modal
    'dungeon.title': 'EXPEDITIONS',
    'dungeon.start': 'START',
    'dungeon.locked': 'LOCKED',
    // Battle HUD
    'battle.hands': 'HANDS',
    'battle.discards': 'DISCARDS',
    'battle.activeHand': 'ACTIVE HAND',
    'battle.scoring': 'SCORING...',
    'battle.evaluating': 'Evaluating Hand...',
    'battle.noHand': 'No Hand',
    'battle.damage': 'DMG',
    'battle.heal': 'HEAL',
    'battle.shield': 'SHIELD',
    'battle.enemy_shield': 'ENEMY SHIELD:',
    'battle.gold': 'GOLD',
    'battle.activeGrimoire': 'ACTIVE GRIMOIRE',
    'battle.activeContracts': 'ACTIVE CONTRACTS',
    'battle.expeditionsBtn': 'ARCANE EXPEDITIONS',
    'hud.hands': 'HANDS',
    'hud.discards': 'DISCARDS',
    'hud.activeHand': 'ACTIVE HAND',
    'hud.noHand': 'No Hand',
    'hud.damage': 'DAMAGE',
    'hud.burst': 'BURST',
    'hud.coins': 'COINS',
    'hud.shield': 'AEGIS SHIELD',
    'hud.activeGrimoire': 'ACTIVE GRIMOIRE',
    'hud.contracts': 'ACTIVE CONTRACTS',
    'hud.dungeons': 'ARCANE DUNGEONS',
    'hud.audioVolumes': 'AUDIO & VOLUMES',
    'hud.deck': 'DECK',
    'hud.playHand': 'PLAY HAND',
    'hud.discard': 'DISCARD',
    'hud.sort': 'SORT',
    'hud.sortRank': 'RANK',
    'hud.sortSuit': 'SUIT',
    // Save Slots & Transfer
    'slots.title': 'PROFILE SLOTS (3 ACCOUNTS)',
    'slots.subtitle': 'Each slot stores independent progress. Switch profiles, transfer via code, or reset one slot safely.',
    'slots.active': 'ACTIVE',
    'slots.empty': 'EMPTY',
    'slots.saved': 'SAVED',
    'slots.newJourney': 'New Journey',
    'slots.newJourneyDesc': 'Start a fresh Apprentice profile without touching your other slots.',
    'slots.continueProfile': 'CONTINUE THIS PROFILE',
    'slots.startNewAccount': 'START NEW PROFILE',
    'slots.loadProfile': 'LOAD PROFILE',
    'slots.resetSlot': 'RESET SLOT {slot}',
    'slots.transferBtn': 'TRANSFER (CODE)',
    'slots.copyCode': 'COPY PROFILE CODE',
    'slots.copied': 'CODE COPIED!',
    'slots.importCode': 'IMPORT CODE INTO SLOT',
    'slots.importPlaceholder': 'Paste the CFF1:... code exported from another device',
    // Onboarding
    'welcome.badge': 'WELCOME TO CARD FROM FATE',
    'welcome.title': 'BEGIN YOUR ARCANE JOURNEY',
    'welcome.quote': '“Welcome, young spellcaster! I am Professor Alice Voltia. Choose your mage name — I can guide you through your first battle right now!”',
    'welcome.nameLabel': 'YOUR MAGE NAME',
    'welcome.startAcademy': 'START AT THE ACADEMY (RECOMMENDED)',
    'welcome.skipMenu': 'GO STRAIGHT TO MAIN MENU',
    // Bazaar Forge
    'forge.tab': 'CARD FORGE',
    'forge.title': 'CARD ENCHANTMENT & REMOVAL FORGE',
    'forge.subtitle': 'Upgrade a card in your deck or remove a weak card (1 service per Bazaar visit).',
    'forge.used': 'FORGE ALREADY USED THIS VISIT',
    'forge.remove': 'REMOVE CARD',
    'forge.foil': 'FOIL (+50 DMG)',
    'forge.holo': 'HOLO (+10 BURST)',
    'forge.poly': 'POLY (×1.5 BURST)',
    'forge.transmute': 'TRANSMUTE SUIT',
    // Crossroads Event
    'event.badge': 'EXPEDITION CROSSROADS',
    'event.continue': 'PRESS ONWARD',
    // Patch Notes & PWA
    'patch.title': 'PATCH NOTES & CREDITS',
    'patch.tabChangelog': 'CHANGELOG',
    'patch.tabCredits': 'CREDITS',
    'pwa.updateAvailable': 'New version available!',
    'pwa.updateBtn': 'UPDATE NOW',
    // Risk Seals
    'risk.title': 'RISK SEALS (OPTIONAL)',
    'risk.subtitle': 'Enable extra challenges on this cleared expedition to multiply your XP reward.',
    'risk.bonus': '+{pct}% EXTRA XP',
    'risk.none': 'No active seals (Standard)',
    'risk.bestRecord': 'RECORD',
    'risk.lockedHint': 'Clear this expedition at least once to unlock optional Risk Seals (+20% to +90% XP).',
    // Settings & Accessibility
    'settings.title': 'SETTINGS & ACCESSIBILITY',
    'settings.subtitle': 'Customize combat speed, visual comfort, mobile battery performance and haptic feedback.',
    'settings.language': 'Interface Language',
    'settings.languageDesc': 'Switch menus, battle HUD, guides and events between Portuguese and English.',
    'settings.speed': 'Combat Speed',
    'settings.speedDesc': '1x Standard • 2x Fast • 3x Turbo for veterans.',
    'settings.reducedMotion': 'Reduced Motion',
    'settings.reducedMotionDesc': 'Disables intense screen-shake, flashes and heavy Cut-in motion.',
    'settings.batterySaver': 'Battery Saver Mode',
    'settings.batterySaverDesc': 'Reduces background weather particles for older phones or longer battery life.',
    'settings.colorblind': 'High-Contrast / Colorblind Suits',
    'settings.colorblindDesc': 'Boosts suit contrast, outlines and visual separation across all 7 elemental suits.',
    'settings.haptics': 'Haptic Vibration (Mobile)',
    'settings.hapticsDesc': 'Subtle vibration pulse on heavy impacts, Joker ascensions and victories (Android).',
    'settings.on': 'ON',
    'settings.off': 'OFF'
  }
};

const HAND_CATEGORY_EN: Record<PokerHandCategory, string> = {
  'Royal Flush': 'Royal Flush',
  'Straight Flush': 'Straight Flush',
  Quadra: 'Four of a Kind',
  'Full House': 'Full House',
  Flush: 'Flush',
  'Sequência': 'Straight',
  Trinca: 'Three of a Kind',
  'Dois Pares': 'Two Pair',
  Par: 'One Pair',
  'Carta Alta': 'High Card',
  'Transformação Joker': 'Joker Ascension'
};

const SUIT_NAME_EN: Record<CardSuit, string> = {
  W: 'Water',
  E: 'Earth',
  F: 'Fire',
  A: 'Air',
  L: 'Light',
  S: 'Shadow',
  V: 'Void',
  JOKER: 'Joker'
};

const RANK_TITLE_EN: Record<MageRank, string> = {
  APRENDIZ: 'Apprentice Mage',
  COMPLETO: 'Full Mage',
  ESPECIALISTA: 'Specialist Mage',
  MESTRE: 'Master Mage',
  GRANDE_MESTRE: 'Grand Master Mage',
  SUPERIOR: 'Superior Mage'
};

const DIFFICULTY_EN: Record<DungeonDifficulty, string> = {
  iniciante: 'Beginner',
  facil: 'Easy',
  medio: 'Medium',
  dificil: 'Hard',
  expert: 'Expert',
  supremo: 'Supreme'
};

export function t(
  lang: AppLanguage,
  key: string,
  vars?: Record<string, string | number>
): string {
  const dict = TRANSLATIONS[lang] || TRANSLATIONS['pt-BR'];
  let text = dict[key] ?? TRANSLATIONS['pt-BR'][key] ?? key;
  if (vars) {
    for (const [k, v] of Object.entries(vars)) {
      text = text.replace(new RegExp(`\\{${k}\\}`, 'g'), String(v));
    }
  }
  return text;
}

export function translateHandCategory(
  lang: AppLanguage,
  category: PokerHandCategory | null | undefined
): string {
  if (!category) return '';
  if (lang === 'en-US') return HAND_CATEGORY_EN[category] || category;
  return category;
}

export function translateSuitName(lang: AppLanguage, suit: CardSuit): string {
  if (lang === 'en-US') return SUIT_NAME_EN[suit] || suit;
  const pt: Record<CardSuit, string> = {
    W: 'Água',
    E: 'Terra',
    F: 'Fogo',
    A: 'Ar',
    L: 'Luz',
    S: 'Sombra',
    V: 'Vazio',
    JOKER: 'Joker'
  };
  return pt[suit] || suit;
}

export function translateRankTitle(lang: AppLanguage, rank: MageRank, fallbackPt: string): string {
  if (lang === 'en-US') return RANK_TITLE_EN[rank] || fallbackPt;
  return fallbackPt;
}

export function translateDifficulty(lang: AppLanguage, diff: DungeonDifficulty): string {
  if (lang === 'en-US') return DIFFICULTY_EN[diff] || diff;
  const pt: Record<DungeonDifficulty, string> = {
    iniciante: 'Iniciante',
    facil: 'Fácil',
    medio: 'Médio',
    dificil: 'Difícil',
    expert: 'Expert',
    supremo: 'Supremo'
  };
  return pt[diff] || diff;
}

/** Tradução automática limpa de termos mecânicos PT-BR -> EN-US para descrições de Fadas, Contratos e Grimórios. */
export function translateGameMechanicText(lang: AppLanguage, text: string): string {
  if (lang !== 'en-US' || !text) return text;
  const replacements: ReadonlyArray<[RegExp, string]> = [
    [/Grimório Comum/gi, 'Common Grimoire'],
    [/Grimório Raro/gi, 'Rare Grimoire'],
    [/Grimório Épico/gi, 'Epic Grimoire'],
    [/Grimório Lendário/gi, 'Legendary Grimoire'],
    [/Grimório Único/gi, 'Unique Grimoire'],
    [/Baralho Élfico/gi, 'Elvish Deck'],
    [/Baralho Sombrio/gi, 'Shadow Deck'],
    [/Baralho Iluminado/gi, 'Radiant Light Deck'],
    [/Baralho do Vazio/gi, 'Void Deck'],
    [/Vida Máxima/gi, 'Max HP'],
    [/Dano base permanente/gi, 'permanent base Damage'],
    [/Burst base permanente/gi, 'permanent base Burst'],
    [/Dano permanente/gi, 'permanent Damage'],
    [/Burst permanente/gi, 'permanent Burst'],
    [/Dano base/gi, 'base Damage'],
    [/Burst base/gi, 'base Burst'],
    [/Dano Final/gi, 'Final Damage'],
    [/de Dano/gi, 'Damage'],
    [/de Escudo/gi, 'Shield'],
    [/de Vida/gi, 'HP'],
    [/de Cura/gi, 'Healing'],
    [/Escudo/gi, 'Shield'],
    [/Moedas/gi, 'Coins'],
    [/Moeda/gi, 'Coin'],
    [/Descartes/gi, 'Discards'],
    [/Descarte/gi, 'Discard'],
    [/Mãos/gi, 'Hands'],
    [/Mão/gi, 'Hand'],
    [/Cartas pontuadas/gi, 'Scored cards'],
    [/carta pontuada/gi, 'scored card'],
    [/Cartas/gi, 'Cards'],
    [/Carta/gi, 'Card'],
    [/Fadas/gi, 'Fairies'],
    [/Fada/gi, 'Fairy'],
    [/Feitiços/gi, 'Spells'],
    [/Feitiço/gi, 'Spell'],
    [/Naipe Posicional/gi, 'Positional Suit'],
    [/Naipe Sombrio|Naipe Sombra/gi, 'Shadow Suit'],
    [/Naipe Luz/gi, 'Light Suit'],
    [/Naipe Vazio/gi, 'Void Suit'],
    [/Naipe/gi, 'Suit'],
    [/Água/g, 'Water'],
    [/Terra/g, 'Earth'],
    [/Fogo/g, 'Fire'],
    [/\bAr\b/g, 'Air'],
    [/\bLuz\b/g, 'Light'],
    [/Sombra/g, 'Shadow'],
    [/Vazio/g, 'Void'],
    [/Dois Pares/gi, 'Two Pair'],
    [/\bPar\b/g, 'Pair'],
    [/Trinca/gi, 'Three of a Kind'],
    [/Quadra/gi, 'Four of a Kind'],
    [/Sequência/gi, 'Straight'],
    [/Carta Alta/gi, 'High Card'],
    [/Na última mão da rodada/gi, 'On the last hand of the round'],
    [/nesta aventura/gi, 'this run'],
    [/nesta expedição/gi, 'this expedition'],
    [/em todo feitiço conjurado/gi, 'on every cast spell'],
    [/por feitiço/gi, 'per spell'],
    [/Concede/gi, 'Grants'],
    [/Ganha/gi, 'Gains'],
    [/Copia a fada/gi, 'Copies the fairy'],
    [/imediatamente à sua direita/gi, 'immediately to its right'],
    [/na extremidade esquerda/gi, 'on the far left']
  ];
  let out = text;
  for (const [pattern, rep] of replacements) {
    out = out.replace(pattern, rep);
  }
  return out;
}

export function formatFairyText(lang: AppLanguage, fairy: FairyItem): { name: string; description: string } {
  return {
    name: fairy.name,
    description: translateGameMechanicText(lang, fairy.description)
  };
}

export function formatContractText(lang: AppLanguage, contract: ContractItem): { name: string; description: string } {
  return {
    name: contract.name,
    description: translateGameMechanicText(lang, contract.description)
  };
}

export function formatGrimoireText(lang: AppLanguage, grimoire: GrimoireItem): { name: string; description: string } {
  return {
    name: grimoire.name,
    description: translateGameMechanicText(lang, grimoire.description)
  };
}
