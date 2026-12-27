// Sistema de Internacionalização Multi-Idioma (PT-BR, EN-US, ES-ES, ZH-TW, JA-JP) — Card From Fate
// PT-BR é canônico inline (0 KB extra). Demais idiomas são carregados sob demanda via code-splitting.
import type {
  BeingDimension,
  BeingForm,
  BeingPower,
  CardSuit,
  ContractItem,
  DeckTheme,
  DungeonDifficulty,
  EquipmentRarity,
  FairyItem,
  GrimoireItem,
  MageRank,
  PokerHandCategory
} from '../types';
import {
  SUPPORTED_LANGUAGES,
  isSupportedLanguage,
  type AppLanguage,
  type LanguageMeta
} from './types';
import { getLoadedLocalePack, loadLocale, registerLocalePack } from './localeLoader';
import {
  localizeAchievement,
  localizeArenaWeather,
  localizeBossDialogue,
  localizeContract,
  localizeDungeon,
  localizeEvent,
  localizeFairy,
  localizeGrimoire,
  localizeLuckDuck,
  localizeMission,
  localizeMonster,
  localizePuzzle,
  localizeRiskSeal,
  localizeSpell,
  localizeTitle,
  localizeTournamentDifficulty
} from './localize';

export type { AppLanguage, LanguageMeta };
export {
  SUPPORTED_LANGUAGES,
  isSupportedLanguage,
  loadLocale,
  getLoadedLocalePack,
  registerLocalePack,
  localizeAchievement,
  localizeArenaWeather,
  localizeBossDialogue,
  localizeContract,
  localizeDungeon,
  localizeEvent,
  localizeFairy,
  localizeGrimoire,
  localizeLuckDuck,
  localizeMission,
  localizeMonster,
  localizePuzzle,
  localizeRiskSeal,
  localizeSpell,
  localizeTitle,
  localizeTournamentDifficulty
};

export const PT_UI_STRINGS: Record<string, string> = {
  // Top bar & Menus
  'nav.profileSlot': 'PERFIL {slot}',
  'nav.guide': 'GUIA',
  'nav.audio': 'SONS',
  'nav.settings': 'OPÇÕES',
  'nav.fullscreen': 'TELA CHEIA',
  'nav.exitFullscreen': 'SAIR',
  'nav.patchNotes': 'NOVIDADES',
  'nav.language': 'PT',
  'nav.back': 'VOLTAR',
  'nav.close': 'FECHAR',
  'nav.cancel': 'CANCELAR',
  'nav.confirm': 'CONFIRMAR',
  'nav.loadingLocale': 'Carregando idioma...',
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
  'title.dailyChallenge': 'DESAFIO DIÁRIO',
  'title.dailySub': 'Semente Fixa • Hoje',
  'title.dailyCleared': 'CONCLUÍDO HOJE',
  // Dungeon Modal
  'dungeon.title': 'EXPEDIÇÕES',
  'dungeon.subtitle': 'Escolha uma masmorra para enfrentar seus andares, derrotar o chefe e conquistar tesouros.',
  'dungeon.start': 'INICIAR',
  'dungeon.startExpedition': 'INICIAR EXPEDIÇÃO',
  'dungeon.locked': 'BLOQUEADA',
  'dungeon.completed': 'CONCLUÍDA',
  'dungeon.floors': '{count} Andares',
  'dungeon.floorLabel': 'ANDAR {n}',
  'dungeon.location': 'LOCAL',
  'dungeon.theme': 'TEMA',
  'dungeon.bossRank': 'PATAMAR DO CHEFE',
  'dungeon.enemies': 'INIMIGOS DA EXPEDIÇÃO',
  'dungeon.rewards': 'RECOMPENSAS DE CONCLUSÃO',
  'dungeon.allDifficulties': 'TODAS',
  'dungeon.filterLabel': 'FILTRAR DIFICULDADE',
  'dungeon.unlockRequirement': 'REQUISITO PARA LIBERAR',
  'dungeon.noSelection': 'Selecione uma expedição à esquerda para ver seus detalhes.',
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
  'battle.handPrefix': 'MÃO:',
  'battle.magePrefix': 'MAGO',
  'battle.nextIntent': 'PRÓXIMA AÇÃO',
  'battle.clearSelection': 'LIMPAR',
  'battle.rotatePhone': 'GIRE O CELULAR PARA BATALHAR',
  'battle.trainingArena': 'Arena de Treino • Espaço Arcano',
  'battle.scarecrowField': 'Campo do Espantalho',
  'battle.freeMode': 'Modo Livre',
  'common.floor': 'Andar',
  'common.floors': 'Andares',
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
  // Bazaar / Shop
  'bazaar.title': 'BAZAR DA AVENTURA',
  'bazaar.shortTitle': 'BAZAR',
  'bazaar.subtitle': 'Compre fadas arcanas para sinergias e contratos espectrais permanentes.',
  'bazaar.floorStage': 'ANDAR {floor} • FASE {stage}/3',
  'bazaar.runGold': 'OURO DA RUN',
  'bazaar.riskTax': '+{pct}% TAXA DE RISCO',
  'bazaar.equippedFairies': 'FADAS EQUIPADAS ({count} / {max})',
  'bazaar.leftToRight': 'Ativam rigorosamente da ESQUERDA para a DIREITA',
  'bazaar.fairiesForSale': 'FADAS À VENDA (MÁX. 3)',
  'bazaar.contractsFixed': 'CONTRATOS ARCANOS (2 FIXOS)',
  'bazaar.reroll': 'REROLL (${cost})',
  'bazaar.buy': 'COMPRAR',
  'bazaar.owned': 'JÁ ADQUIRIDA',
  'bazaar.purchased': 'COMPRADA',
  'bazaar.slotsFull': 'Slots Cheios',
  'bazaar.fullShort': 'CHEIO',
  'bazaar.hiddenSlot': 'OCULTA (+1 SLOT)',
  'bazaar.createsSlot': 'Cria seu próprio Slot!',
  'bazaar.sign': 'ASSINAR',
  'bazaar.signed': 'ASSINADO',
  'bazaar.commonContract': 'COMUM',
  'bazaar.epicContract': 'ÉPICO',
  'bazaar.emptySlot': 'SLOT #{n}',
  'bazaar.empty': 'Vazio',
  'bazaar.proceed': 'AVANÇAR',
  'bazaar.stage2': 'FASE 2/3: DESAFIO MAIOR',
  'bazaar.stage3': 'FASE 3/3: CHEFE DO ANDAR',
  'bazaar.nextFloor': 'ANDAR {floor} • FASE 1/3',
  'bazaar.finishExpedition': 'CONCLUIR EXPEDIÇÃO',
  'bazaar.confirmForge': 'CONFIRMAR FORJA (${cost})',
  'bazaar.newSuit': 'NOVO NAIPE:',
  // Battle End
  'battleEnd.victory': 'VITÓRIA!',
  'battleEnd.defeat': 'DERROTA',
  'battleEnd.expeditionClear': 'EXPEDIÇÃO CONCLUÍDA!',
  'battleEnd.stageReward': 'RECOMPENSA DA FASE',
  'battleEnd.baseGold': 'Base da Fase',
  'battleEnd.handsBonus': 'Mãos Restantes',
  'battleEnd.interest': 'Juros (Ouro)',
  'battleEnd.totalGold': 'TOTAL RECEBIDO',
  'battleEnd.enterBazaar': 'IR AO BAZAR DA AVENTURA',
  'battleEnd.returnTitle': 'VOLTAR AO MENU',
  'battleEnd.retry': 'TENTAR NOVAMENTE',
  'battleEnd.noHands': 'Suas mãos acabaram antes de derrotar o oponente.',
  'battleEnd.noCards': 'Seu baralho ficou sem cartas disponíveis.',
  'battleEnd.hpZero': 'Sua vida chegou a zero durante o combate.',
  // Missions & Achievements
  'missions.title': 'MISSÕES & CONQUISTAS',
  'missions.tabSimple': 'Simples',
  'missions.tabExpedition': 'Expedições',
  'missions.tabLong': 'Longas',
  'missions.tabSpecial': 'Especiais',
  'missions.tabAchievements': 'Conquistas',
  'missions.claim': 'RESGATAR',
  'missions.claimAll': 'RESGATAR TUDO ({count})',
  'missions.claimed': 'RESGATADA',
  'missions.inProgress': 'EM ANDAMENTO',
  'missions.progress': 'PROGRESSO',
  'missions.rewards': 'RECOMPENSAS',
  // Character / Grimoire / Deck
  'character.title': 'PERFIL DO MAGO',
  'character.tabGrimoires': 'Grimórios',
  'character.tabAppearance': 'Visual',
  'character.tabTitles': 'Títulos',
  'character.tabStats': 'Carreira',
  'character.equipped': 'USO',
  'character.equip': 'EQUIPAR',
  'character.locked': 'BLOQUEADO',
  'deck.title': 'BARALHO',
  'deck.tabCards': 'CARTAS',
  'deck.tabContracts': 'CONTRATOS',
  'deck.total': 'TOTAL DO BARALHO',
  'deck.drawPile': 'NO MONTE (COMPRA)',
  'deck.all': 'TODAS',
  'deck.available': 'DISPONÍVEIS',
  'deck.played': 'JÁ JOGADAS',
  'deck.allSuits': 'TODOS NAIPES',
  'grimoire.title': 'LIVRO DE FEITIÇOS',
  'grimoire.allowed': 'PERMITIDO',
  'grimoire.blocked': 'EXIGE GRIMÓRIO SUPERIOR',
  // Tournament
  'tournament.title': 'TORNEIO DE MAGIA',
  'tournament.subtitle': '32 Magos • Fase de Grupos (6 rodadas) + Mata-Mata até a Grande Final no Coliseu Arcano.',
  'tournament.start': 'INSCREVER-SE NO TORNEIO',
  'tournament.locked': 'VENÇA O TORNEIO ANTERIOR',
  'tournament.champion': 'CAMPEÃO ATUAL',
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
  'settings.subtitle': 'Personalize idioma, velocidade, conforto visual, desempenho em celulares e vibração tátil.',
  'settings.language': 'Idioma do Jogo',
  'settings.languageDesc': 'Carrega tradução completa sob demanda sem pesar o jogo (PT, EN, ES, 繁中, 日本語).',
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
};

// Fallback síncrono enxuto para EN-US (usado apenas antes do chunk assíncrono terminar de baixar ou em testes síncronos)
const EN_SYNC_FALLBACK: Record<string, string> = {
  'nav.profileSlot': 'PROFILE {slot}',
  'nav.guide': 'GUIDE',
  'nav.audio': 'AUDIO',
  'nav.settings': 'SETTINGS',
  'nav.fullscreen': 'FULLSCREEN',
  'nav.exitFullscreen': 'EXIT',
  'nav.patchNotes': 'PATCH NOTES',
  'nav.language': 'EN',
  'title.expeditions': 'EXPEDITIONS',
  'title.endlessDesc': 'Infinite scaling climb. Best record: Floor {floor}.',
  'hud.playHand': 'PLAY HAND',
  'hud.discard': 'DISCARD',
  'hud.sort': 'SORT',
  'hud.sortRank': 'RANK',
  'hud.sortSuit': 'SUIT',
  'battle.hands': 'HANDS',
  'battle.discards': 'DISCARDS',
  'battle.damage': 'DMG',
  'battle.heal': 'HEAL',
  'battle.shield': 'SHIELD',
  'battle.gold': 'GOLD',
  'battle.activeHand': 'ACTIVE HAND',
  'battle.noHand': 'No Hand',
  'battle.scoring': 'SCORING...',
  'battle.evaluating': 'Evaluating Hand...',
  'battle.activeGrimoire': 'ACTIVE GRIMOIRE',
  'battle.activeContracts': 'ACTIVE CONTRACTS',
  'battle.expeditionsBtn': 'ARCANE EXPEDITIONS',
  'forge.title': 'CARD ENCHANTMENT & REMOVAL FORGE',
  'forge.remove': 'REMOVE CARD',
  'forge.foil': 'FOIL (+50 DMG)',
  'forge.holo': 'HOLO (+10 BURST)',
  'forge.poly': 'POLY (×1.5 BURST)',
  'forge.transmute': 'TRANSMUTE SUIT',
  'settings.title': 'SETTINGS & ACCESSIBILITY',
  'settings.on': 'ON',
  'settings.off': 'OFF'
};

const PT_SUITS: Record<CardSuit, string> = {
  W: 'Água',
  E: 'Terra',
  F: 'Fogo',
  A: 'Ar',
  L: 'Luz',
  S: 'Sombra',
  V: 'Vazio',
  JOKER: 'Joker'
};

const EN_SUITS: Record<CardSuit, string> = {
  W: 'Water',
  E: 'Earth',
  F: 'Fire',
  A: 'Air',
  L: 'Light',
  S: 'Shadow',
  V: 'Void',
  JOKER: 'Joker'
};

const EN_HAND_CATEGORIES: Record<PokerHandCategory, string> = {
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

const EN_RANKS: Record<MageRank, string> = {
  APRENDIZ: 'Apprentice Mage',
  COMPLETO: 'Full Mage',
  ESPECIALISTA: 'Specialist Mage',
  MESTRE: 'Master Mage',
  GRANDE_MESTRE: 'Grand Master Mage',
  SUPERIOR: 'Superior Mage'
};

const PT_DIFFICULTIES: Record<DungeonDifficulty, string> = {
  iniciante: 'Iniciante',
  facil: 'Fácil',
  medio: 'Médio',
  dificil: 'Difícil',
  expert: 'Expert',
  supremo: 'Supremo'
};

const EN_DIFFICULTIES: Record<DungeonDifficulty, string> = {
  iniciante: 'Beginner',
  facil: 'Easy',
  medio: 'Medium',
  dificil: 'Hard',
  expert: 'Expert',
  supremo: 'Supreme'
};

const PT_RARITIES: Record<EquipmentRarity, string> = {
  common: 'Comum',
  rare: 'Raro',
  epic: 'Épico',
  legendary: 'Lendário',
  unique: 'Único'
};

const EN_RARITIES: Record<EquipmentRarity, string> = {
  common: 'Common',
  rare: 'Rare',
  epic: 'Epic',
  legendary: 'Legendary',
  unique: 'Unique'
};

const PT_DECK_THEMES: Record<DeckTheme, string> = {
  elfico: 'Baralho Élfico',
  sombrio: 'Baralho Sombrio',
  iluminado: 'Baralho Iluminado',
  vazio: 'Baralho do Vazio'
};

const EN_DECK_THEMES: Record<DeckTheme, string> = {
  elfico: 'Elvish Deck',
  sombrio: 'Shadow Deck',
  iluminado: 'Radiant Light Deck',
  vazio: 'Void Deck'
};

const PT_DIMENSIONS: Record<BeingDimension, string> = {
  humana: 'Dimensão Humana',
  vazio: 'Dimensão do Vazio',
  espiritual: 'Dimensão Espiritual'
};

const EN_DIMENSIONS: Record<BeingDimension, string> = {
  humana: 'Human Realm',
  vazio: 'Void Realm',
  espiritual: 'Spirit Realm'
};

export function t(
  lang: AppLanguage,
  key: string,
  vars?: Record<string, string | number>
): string {
  let text: string | undefined;
  if (lang === 'pt-BR') {
    text = PT_UI_STRINGS[key];
  } else {
    const pack = getLoadedLocalePack(lang);
    text =
      pack?.ui.strings[key] ??
      getLoadedLocalePack('en-US')?.ui.strings[key] ??
      EN_SYNC_FALLBACK[key] ??
      PT_UI_STRINGS[key];
  }
  let out = text ?? key;
  if (vars) {
    for (const [k, v] of Object.entries(vars)) {
      out = out.replace(new RegExp(`\\{${k}\\}`, 'g'), String(v));
    }
  }
  return out;
}

export function translateHandCategory(
  lang: AppLanguage,
  category: PokerHandCategory | null | undefined
): string {
  if (!category) return '';
  if (lang === 'pt-BR') return category;
  return (
    getLoadedLocalePack(lang)?.ui.handCategories[category] ??
    getLoadedLocalePack('en-US')?.ui.handCategories[category] ??
    EN_HAND_CATEGORIES[category] ??
    category
  );
}

export function translateSuitName(lang: AppLanguage, suit: CardSuit): string {
  if (lang === 'pt-BR') return PT_SUITS[suit] || suit;
  return (
    getLoadedLocalePack(lang)?.ui.suits[suit] ??
    getLoadedLocalePack('en-US')?.ui.suits[suit] ??
    EN_SUITS[suit] ??
    suit
  );
}

export function translateRankTitle(lang: AppLanguage, rank: MageRank, fallbackPt: string): string {
  if (lang === 'pt-BR') return fallbackPt;
  return (
    getLoadedLocalePack(lang)?.ui.ranks[rank] ??
    getLoadedLocalePack('en-US')?.ui.ranks[rank] ??
    EN_RANKS[rank] ??
    fallbackPt
  );
}

export function translateDifficulty(lang: AppLanguage, diff: DungeonDifficulty): string {
  if (lang === 'pt-BR') return PT_DIFFICULTIES[diff] || diff;
  return (
    getLoadedLocalePack(lang)?.ui.difficulties[diff] ??
    getLoadedLocalePack('en-US')?.ui.difficulties[diff] ??
    EN_DIFFICULTIES[diff] ??
    diff
  );
}

export function translateRarity(lang: AppLanguage, rarity: EquipmentRarity): string {
  if (lang === 'pt-BR') return PT_RARITIES[rarity] || rarity;
  return (
    getLoadedLocalePack(lang)?.ui.rarities[rarity] ??
    getLoadedLocalePack('en-US')?.ui.rarities[rarity] ??
    EN_RARITIES[rarity] ??
    rarity
  );
}

export function translateDeckTheme(lang: AppLanguage, theme: DeckTheme): string {
  if (lang === 'pt-BR') return PT_DECK_THEMES[theme] || theme;
  return (
    getLoadedLocalePack(lang)?.ui.deckThemes[theme] ??
    getLoadedLocalePack('en-US')?.ui.deckThemes[theme] ??
    EN_DECK_THEMES[theme] ??
    theme
  );
}

export function translateDimension(lang: AppLanguage, dim: BeingDimension): string {
  if (lang === 'pt-BR') return PT_DIMENSIONS[dim] || dim;
  return (
    getLoadedLocalePack(lang)?.ui.dimensions[dim] ??
    getLoadedLocalePack('en-US')?.ui.dimensions[dim] ??
    EN_DIMENSIONS[dim] ??
    dim
  );
}

export function translateBeingForm(lang: AppLanguage, form: BeingForm): string {
  if (lang === 'pt-BR') return form;
  return getLoadedLocalePack(lang)?.ui.beingForms[form] ?? form;
}

export function translateBeingPower(lang: AppLanguage, power: BeingPower): string {
  if (lang === 'pt-BR') return power;
  return getLoadedLocalePack(lang)?.ui.beingPowers[power] ?? power;
}

/**
 * Fallback mecânico leve (usado apenas se uma string dinâmica ainda não estiver no pacote do idioma).
 * Para todos os itens canônicos, prefira `localizeFairy`, `localizeContract`, `localizeGrimoire`, `localizeDungeon`.
 */
export function translateGameMechanicText(lang: AppLanguage, text: string): string {
  if (lang === 'pt-BR' || !text) return text;
  if (lang !== 'en-US') {
    const pack = getLoadedLocalePack(lang);
    const exact = pack?.ui.strings[`mech.${text}`];
    if (exact) return exact;
  }
  if (lang !== 'en-US') return text;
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
  const loc = localizeFairy(lang, fairy);
  return {
    name: loc.name,
    description: loc.description !== fairy.description ? loc.description : translateGameMechanicText(lang, fairy.description)
  };
}

export function formatContractText(lang: AppLanguage, contract: ContractItem): { name: string; description: string } {
  const loc = localizeContract(lang, contract);
  return {
    name: loc.name,
    description: loc.description !== contract.description ? loc.description : translateGameMechanicText(lang, contract.description)
  };
}

export function formatGrimoireText(lang: AppLanguage, grimoire: GrimoireItem): { name: string; description: string } {
  const loc = localizeGrimoire(lang, grimoire);
  return {
    name: loc.name,
    description: loc.description !== grimoire.description ? loc.description : translateGameMechanicText(lang, grimoire.description)
  };
}
