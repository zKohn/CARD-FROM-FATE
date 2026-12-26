// Sistema de Internacionalização (PT-BR / EN-US) — Card From Fate
import type { PokerHandCategory } from '../types';

export type AppLanguage = 'pt-BR' | 'en-US';

const TRANSLATIONS: Record<AppLanguage, Record<string, string>> = {
  'pt-BR': {
    // Top bar & Menus
    'nav.profileSlot': 'PERFIL {slot}',
    'nav.guide': 'GUIA',
    'nav.audio': 'SONS',
    'nav.fullscreen': 'TELA CHEIA',
    'nav.exitFullscreen': 'SAIR',
    'nav.patchNotes': 'NOVIDADES',
    'nav.language': 'PT',
    // Title Screen Modes
    'title.subtitle': 'RPG ROGUELIKE DE CARTAS & FEITIÇOS',
    'title.continueRun': 'CONTINUAR AVENTURA',
    'title.expeditions': 'EXPEDIÇÕES ARCANAS',
    'title.expeditionsDesc': 'Explore masmorras elementais, derrote chefes e conquiste grimórios raros.',
    'title.tournament': 'TORNEIO DE MAGIA',
    'title.tournamentDesc': 'Fase de grupos e mata-mata no Coliseu Arcano narrado por Luck Duck.',
    'title.tournamentLocked': 'Vença 1 expedição de nível Médio para liberar.',
    'title.endless': 'TORRE INFINITA',
    'title.endlessDesc': 'Escalamento infinito sem limites. Recorde: Andar {floor}.',
    'title.academy': 'ACADEMIA DE BATALHA DO LESTE',
    'title.academyDesc': 'Tutorial do jogo e 8 Desafios Táticos de 1 turno com a Prof.ª Alice Voltia.',
    'title.training': 'ARENA DE TREINO',
    'title.trainingDesc': 'Teste combinações de fadas, contratos e grimórios livremente.',
    'title.missions': 'MISSÕES & CONQUISTAS',
    'title.character': 'PERFIL & GRIMÓRIOS',
    'title.grimoire': 'LIVRO DE FEITIÇOS',
    'title.legal': 'Privacidade & Termos',
    // Battle HUD
    'hud.hands': 'MÃOS',
    'hud.discards': 'DESCARTES',
    'hud.activeHand': 'MÃO ATIVA',
    'hud.noHand': 'Nenhuma Mão',
    'hud.damage': 'DANO',
    'hud.burst': 'BURST',
    'hud.coins': 'MOEDAS',
    'hud.shield': 'ESCUDO',
    'hud.activeGrimoire': 'GRIMÓRIO ATIVO',
    'hud.contracts': 'CONTRATOS ATIVOS',
    'hud.dungeons': 'MASMORRAS ARCANAS',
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
    'pwa.updateBtn': 'ATUALIZAR AGORA'
  },
  'en-US': {
    // Top bar & Menus
    'nav.profileSlot': 'PROFILE {slot}',
    'nav.guide': 'GUIDE',
    'nav.audio': 'AUDIO',
    'nav.fullscreen': 'FULLSCREEN',
    'nav.exitFullscreen': 'EXIT',
    'nav.patchNotes': 'PATCH NOTES',
    'nav.language': 'EN',
    // Title Screen Modes
    'title.subtitle': 'ARCANE POKER DECKBUILDER ROGUELIKE',
    'title.continueRun': 'CONTINUE RUN',
    'title.expeditions': 'ARCANE EXPEDITIONS',
    'title.expeditionsDesc': 'Explore elemental dungeons, defeat bosses and earn rare grimoires.',
    'title.tournament': 'MAGIC TOURNAMENT',
    'title.tournamentDesc': 'Group stage & knockout brackets in the Arcane Colosseum hosted by Luck Duck.',
    'title.tournamentLocked': 'Clear 1 Medium expedition to unlock.',
    'title.endless': 'ENDLESS TOWER',
    'title.endlessDesc': 'Infinite scaling climb. Best record: Floor {floor}.',
    'title.academy': 'EASTERN BATTLE ACADEMY',
    'title.academyDesc': 'Guided tutorial & 8 single-turn Tactical Puzzles with Prof. Alice Voltia.',
    'title.training': 'TRAINING ARENA',
    'title.trainingDesc': 'Freely experiment with fairies, contracts and grimoires.',
    'title.missions': 'MISSIONS & ACHIEVEMENTS',
    'title.character': 'PROFILE & GRIMOIRES',
    'title.grimoire': 'SPELLBOOK',
    'title.legal': 'Privacy & Terms',
    // Battle HUD
    'hud.hands': 'HANDS',
    'hud.discards': 'DISCARDS',
    'hud.activeHand': 'ACTIVE HAND',
    'hud.noHand': 'No Hand',
    'hud.damage': 'DAMAGE',
    'hud.burst': 'BURST',
    'hud.coins': 'COINS',
    'hud.shield': 'SHIELD',
    'hud.activeGrimoire': 'ACTIVE GRIMOIRE',
    'hud.contracts': 'ACTIVE CONTRACTS',
    'hud.dungeons': 'ARCANE DUNGEONS',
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
    'pwa.updateBtn': 'UPDATE NOW'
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
