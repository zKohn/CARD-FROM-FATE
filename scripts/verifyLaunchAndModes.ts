// Mock mínimo de localStorage para execução fora do navegador
const store = new Map<string, string>();
const mockLocalStorage = {
  getItem: (key: string) => store.get(key) ?? null,
  setItem: (key: string, value: string) => {
    store.set(key, String(value));
  },
  removeItem: (key: string) => {
    store.delete(key);
  },
  clear: () => {
    store.clear();
  }
};
(globalThis as unknown as { localStorage: typeof mockLocalStorage }).localStorage = mockLocalStorage;

import { DUNGEONS } from '../src/data/dungeons';
import { GRIMOIRES } from '../src/data/equipment';
import {
  ENDLESS_MILESTONES,
  LONG_MISSIONS,
  MISSIONS,
  SCORE_MILESTONE_DEFS,
  SIMPLE_MISSIONS,
  SPECIAL_MISSIONS,
  computeSpeedMissionMaxHands
} from '../src/data/missions';
import {
  getExpeditionCompletionTier,
  getMissionPrestigeTier,
  getTitleMetadata
} from '../src/utils/tierRarity';
import { getTournamentRosterForDifficulty } from '../src/data/tournamentMages';
import { ACADEMY_STAGES, isAcademyStageUnlocked } from '../src/data/academyTutorial';
import { ACADEMY_PUZZLES, getAcademyPuzzleById, PUZZLE_MASTER_TITLE } from '../src/data/academyPuzzles';
import {
  ACHIEVEMENT_REGISTRY,
  getAchievementSummary,
  syncAchievementsToPlatform,
  type AchievementSnapshot
} from '../src/data/achievementRegistry';
import { buildShareableRunSummaryText } from '../src/components/RunSummaryCard';
import { DEFAULT_CAREER_STATS } from '../src/utils/storage';
import { spells } from '../src/data/combos';
import {
  TOURNAMENT_DIFFICULTIES,
  TOURNAMENT_DIFFICULTY_ORDER,
  TOURNAMENT_MAGES,
  TOURNAMENT_ROUND_NAMES
} from '../src/data/tournamentMages';
import {
  createTournamentBracketState,
  finalizeGroupATiebreaker,
  recordPlayerMatchAndSimulateRound
} from '../src/utils/tournamentBracketEngine';
import { resolveBossIntroDialogue } from '../src/data/bossDialogues';
import {
  TOURNAMENT_NARRATIONS,
  TournamentNarrationCategory,
  pickLuckDuckDialogue
} from '../src/data/tournamentNarration';
import { buildVisibleFloorSteps } from '../src/components/BattleEndModal';
import { findSpellForCards } from '../src/utils/deck';
import {
  generateEndlessEncounter,
  generateTournamentOpponent,
  generateTournamentSpellIntent,
  isTournamentDifficultyUnlocked,
  isTournamentUnlocked
} from '../src/utils/gameModesEngine';
import { CARD_SKINS, isCardSkinUnlocked } from '../src/utils/equipmentStyle';
import {
  CAST_STYLES,
  PORTRAIT_FRAMES,
  SCENE_EASTER_EGGS,
  UNLOCKABLE_ACCESSORIES,
  UNLOCKABLE_ROBES
} from '../src/data/cosmeticsAndEasterEggs';
import {
  SAVE_SCHEMA_VERSION,
  SavedShopOffer,
  exportUserDataJson,
  importUserDataJson,
  loadAccountState,
  loadActiveRun,
  loadMageProfile,
  loadUserPreferences,
  saveAccountState,
  saveActiveRun,
  saveMageProfile,
  saveUserPreferences,
  clearActiveRun,
  getActiveSaveSlot,
  setActiveSaveSlot,
  resetSaveSlot,
  getAllSaveSlotSummaries,
  exportSaveSlotCode,
  importSaveSlotCode
} from '../src/utils/storage';
import { EXPEDITION_EVENTS, pickRandomExpeditionEvent } from '../src/data/expeditionEvents';
import {
  RISK_SEALS,
  computeRiskEnemyHpMultiplier,
  computeRiskPriceMultiplier,
  computeRiskXpBonusPct,
  computeRiskXpMultiplier
} from '../src/data/riskSeals';
import { pickBossBanterLine } from '../src/data/bossBanter';
import {
  buildDailyShareText,
  computeDailyScore,
  getDailyChallengeSpec,
  seededShuffle
} from '../src/data/dailyChallenge';
import {
  ARENA_WEATHER_RULES,
  computeArenaWeatherSpellBonus,
  resolveArenaWeatherRule
} from '../src/data/arenaWeather';
import { buildBestHitShareText } from '../src/components/BestHitHallOfFameCard';
import { isHapticsEnabled, setHapticsEnabled, triggerHaptic } from '../src/utils/haptics';
import { ALL_FAIRY_ARCHETYPE_TAGS, getFairyArchetypeTags } from '../src/data/fairyTags';
import {
  t,
  translateDifficulty,
  translateGameMechanicText,
  translateHandCategory,
  translateRankTitle,
  translateSuitName
} from '../src/i18n/translations';
import { applyHologramOnCombatWin, evaluateFairyPipeline } from '../src/utils/fairiesEngine';
import { getFairyById } from '../src/data/fairies';
import { getDungeonById } from '../src/utils/dungeonEngine';
import { getFormPassives } from '../src/utils/combatHelpers';
import { evaluateBossHandConstraint } from '../src/utils/combatModifiers';
import { isDungeonUnlocked } from '../src/utils/dungeonEngine';
import { FAIRIES, CONTRACTS, rollShopFairy } from '../src/data/equipment';
import { DEFAULT_MAGE_AVATAR } from '../src/data/avatars';
import {
  CoreOrchestraTrackId,
  ORCHESTRA_TRACKS,
  OrchestraConductor,
  SPELL_FOCUS_PROFILES
} from '../src/audio/orchestraEngine';
import { EVENT_SCORE_TRACKS, EventTrackId, beatToSeconds } from '../src/audio/orchestraEventScores';
import { freqToMidi, volToVelocity } from '../src/audio/orchestraSampler';
import {
  AudioEngine,
  resolveAdaptiveCombatMusicMode,
  shouldTriggerComebackMusic
} from '../src/audio/AudioEngine';
import { auditAudioCatalog } from '../src/audio/audit';
import {
  ALL_TRACK_PRESETS,
  CLASSICAL_CATALOG,
  ELEMENTAL_SFX_CATALOG,
  PREVIEW_CATALOG
} from '../src/audio/catalog';
import type { AudioStateId, ElementSuit } from '../src/audio/types';
import {
  CUT_IN_MOOD_SPECS,
  SUIT_VFX_PALETTES,
  resolveIntensityFromHand
} from '../src/vfx/suitPalettes';
import { describeMagicCircleGeometry } from '../src/vfx/svg/magicCircle';
import { HAND_GESTURE_VECTORS, resolveGestureAxisPoint } from '../src/vfx/svg/handGestures';
import { splitCutInPhrases } from '../src/vfx/svg/CutInOverlay';
import { ParticlePool } from '../src/vfx/canvas/ParticlePool';
import { SpellVfxEngine } from '../src/vfx/SpellVfxEngine';
import type { CutInMood, HandGestureType, VfxCueName } from '../src/vfx/types';
import { Card } from '../src/types';

let failures = 0;
function check(label: string, cond: boolean, detail?: string): void {
  if (cond) {
    console.log(`[PASS] ${label}`);
  } else {
    failures += 1;
    console.error(`[FAIL] ${label}${detail ? ` — ${detail}` : ''}`);
  }
}

// 1. Save Export / Import + schemaVersion
mockLocalStorage.clear();
saveAccountState({
  mageXp: 700,
  mageRank: 'COMPLETO',
  equippedGrimoire: GRIMOIRES[0],
  grimoireInventory: [GRIMOIRES[0]],
  unlockedTitles: ['Duelista de Prata (Médio)'],
  activeTitle: 'Duelista de Prata (Médio)',
  careerStats: {
    maxSingleHit: 12345,
    totalDamageDealt: 99999,
    totalEnemiesDefeated: 14,
    totalExpeditionsWon: 2,
    currentWinStreak: 2,
    bestWinStreak: 2,
    perfectRunsNoFairies: 0,
    perfectRunsNoContracts: 1,
    handsPlayedByCategory: { Par: 10 },
    bestEndlessFloor: 7,
    tournamentsWon: 1
  },
  clearedTournamentDifficulties: ['facil', 'medio'],
  activeCardSkin: 'colosseum_gold',
  activePortraitFrame: 'arcane_gold',
  activeCastStyle: 'runic_nova',
  discoveredEasterEggs: ['egg-colosseum-banner'],
  tutorialCompletedStages: [1, 3]
});

const exported = exportUserDataJson();
const parsedExport = JSON.parse(exported);
check('Export contém schemaVersion atual', parsedExport.schemaVersion === SAVE_SCHEMA_VERSION);
check('Export contém game = Card From Fate', parsedExport.game === 'Card From Fate');

mockLocalStorage.clear();
const invalidRes1 = importUserDataJson('não é json');
check('Import rejeita JSON inválido', !invalidRes1.ok);
const invalidRes2 = importUserDataJson('{"foo":"bar"}');
check('Import rejeita backup de outro formato', !invalidRes2.ok);
const validRes = importUserDataJson(exported);
check('Import aceita backup válido', validRes.ok);

const restored = loadAccountState();
check('Backup restaura mageRank COMPLETO', restored.mageRank === 'COMPLETO');
check('Backup restaura bestEndlessFloor = 7', restored.careerStats?.bestEndlessFloor === 7);
check('Backup restaura tournamentsWon = 1', restored.careerStats?.tournamentsWon === 1);
check(
  'Backup restaura clearedTournamentDifficulties',
  restored.clearedTournamentDifficulties?.includes('facil') === true &&
    restored.clearedTournamentDifficulties?.includes('medio') === true
);
check('Backup restaura activePortraitFrame e activeCastStyle', restored.activePortraitFrame === 'arcane_gold' && restored.activeCastStyle === 'runic_nova');
check('Backup restaura discoveredEasterEggs', restored.discoveredEasterEggs?.includes('egg-colosseum-banner') === true);
check('Backup restaura tutorialCompletedStages', JSON.stringify(restored.tutorialCompletedStages) === JSON.stringify([1, 3]));

// 2. Desbloqueio de Torneio e Skin
check('Torneio bloqueado sem expedição Média', !isTournamentUnlocked([]));
check('Torneio bloqueado apenas com expedição Fácil', !isTournamentUnlocked(['dungeon-raizes-facil']));
check('Torneio liberado após concluir expedição Média', isTournamentUnlocked(['dungeon-raizes-medio']));
check('Torneio Fácil liberado após expedição Média', isTournamentDifficultyUnlocked('facil', ['dungeon-raizes-medio'], []).unlocked);
check('Torneio Médio exige vencer Fácil', !isTournamentDifficultyUnlocked('medio', ['dungeon-raizes-medio'], []).unlocked);
check('Torneio Médio liberado após vencer Fácil', isTournamentDifficultyUnlocked('medio', ['dungeon-raizes-medio'], ['facil']).unlocked);
check('Grimório gr-rar-sombrio renomeado para Grimório Sombrio Perdido', GRIMOIRES.find((g) => g.id === 'gr-rar-sombrio')?.name === 'Grimório Sombrio Perdido');
check('Skin tournament_champion bloqueada sem Supremo', !isCardSkinUnlocked('tournament_champion', [], ['facil', 'expert']));
check('Skin tournament_champion liberada com Supremo', isCardSkinUnlocked('tournament_champion', [], ['supremo']));

// 3. Endless Mode (escalonamento e chefes)
const e1 = generateEndlessEncounter(1, 1, 'elfico', 'qa');
const e3Boss = generateEndlessEncounter(3, 3, 'elfico', 'qa');
const e5Boss = generateEndlessEncounter(5, 3, 'elfico', 'qa');
const e10Boss = generateEndlessEncounter(10, 3, 'elfico', 'qa');
check('Endless HP cresce de A1 para A3 para A5 para A10', e1.monster.maxHp < e3Boss.monster.maxHp && e3Boss.monster.maxHp < e5Boss.monster.maxHp && e5Boss.monster.maxHp < e10Boss.monster.maxHp);
check('Endless Dano cresce de A1 para A10', e1.monster.baseDamage < e10Boss.monster.baseDamage);
check('Endless Fase 3 sempre gera Chefe com modificador', e3Boss.monster.floorRole === 'boss' && Boolean(e3Boss.modifier));
check('Endless Fase 3 tem diálogo de chefe', Boolean(resolveBossIntroDialogue(e3Boss.monster, { mode: 'endless', isFinalFloor: false, floorNumber: 3 })));
check('Endless A5 invoca chefe nomeado/eco', Boolean(resolveBossIntroDialogue(e5Boss.monster, { mode: 'endless', isFinalFloor: false, floorNumber: 5 })));

// 4. Torneio de Magia (5 dificuldades × 10 rodadas = 50 duelos, 31 NPCs + jogador = 32)
check('Catálogo de magos do Torneio possui 31 NPCs pré-definidos', TOURNAMENT_MAGES.length === 31, `total=${TOURNAMENT_MAGES.length}`);
let tourAllValid = true;
let tourDetail = '';
for (const diff of TOURNAMENT_DIFFICULTY_ORDER) {
  const seenNames = new Set<string>();
  for (let round = 1; round <= 10; round++) {
    const opp = generateTournamentOpponent(diff, round, 'elfico', 'qa-tour');
    if (opp.roundName !== TOURNAMENT_ROUND_NAMES[round - 1]) {
      tourAllValid = false;
      tourDetail = `Rodada errada ${diff} r${round}: ${opp.roundName}`;
    }
    if (opp.monster.avatarConfig?.creatureForm !== 'humanoid') {
      tourAllValid = false;
      tourDetail = `Avatar não-humanoide em ${diff} r${round}`;
    }
    if (seenNames.has(opp.monster.name)) {
      tourAllValid = false;
      tourDetail = `Oponente repetido em ${diff}: ${opp.monster.name}`;
    }
    seenNames.add(opp.monster.name);
    if (round === 10) {
      if (!opp.modifier) {
        tourAllValid = false;
        tourDetail = `Final sem modificador em ${diff}`;
      }
      const dlg = resolveBossIntroDialogue(opp.monster, {
        mode: 'tournament',
        isFinalFloor: true,
        floorNumber: round,
        roundName: opp.roundName
      });
      if (!dlg || dlg.lines.length === 0) {
        tourAllValid = false;
        tourDetail = `Campeão final sem diálogo em ${diff}: ${opp.monster.name}`;
      }
    }
  }
}
check(`Torneio (${TOURNAMENT_DIFFICULTIES.length} dificuldades × 10 rodadas = 50 duelos) válido`, tourAllValid, tourDetail);

// 5. Diálogos de 100% dos chefes finais de expedições
let missingBossDialogues = 0;
let missingDetail = '';
for (const d of DUNGEONS) {
  const finalBoss = d.floors[d.floors.length - 1].monster;
  const dlg = resolveBossIntroDialogue(finalBoss, {
    mode: 'expedition',
    isFinalFloor: true,
    floorNumber: d.totalFloors,
    dungeonName: d.name
  });
  if (!dlg || dlg.lines.length === 0 || !dlg.speakerName) {
    missingBossDialogues += 1;
    missingDetail += `${d.id}:${finalBoss.name}; `;
  }
}
check('100% dos chefes finais de expedições possuem diálogo', missingBossDialogues === 0, missingDetail);

// 6. Regra de desempate de naipes (exclui Jokers, esquerda desempata)
const makeCard = (id: string, suit: Card['suit'], rank: Card['rank'], value: number, order: number, isJokerCard = false): Card => ({
  id,
  suit,
  rank,
  value,
  order,
  isJokerCard
});
const tieCards: Card[] = [
  makeCard('c1', 'JOKER', 'JOKER', 12, 15, true),
  makeCard('c2', 'F', '9', 9, 9),
  makeCard('c3', 'W', '9', 9, 9),
  makeCard('c4', 'E', '5', 5, 5)
];
const tieResult = findSpellForCards(tieCards, GRIMOIRES[0], [], 'elfico', 'W');
check('Desempate ignora Joker e usa naipe mais à esquerda (Fogo)', tieResult.dominantSuit === 'F', `Obtido: ${tieResult.dominantSuit}`);

// 7. Regras canônicas dos Grimórios (17 grimórios, nomes e níveis explícitos, sem comuns de Luz/Sombras/Vazio)
check('Total de grimórios canônicos = 17', GRIMOIRES.length === 17, `Atual: ${GRIMOIRES.length}`);
check(
  'Nenhum grimório comum para sombrio, iluminado ou vazio',
  !GRIMOIRES.some((g) => g.rarity === 'common' && g.deckTheme !== 'elfico')
);
const rarityWordMap: Record<string, string> = {
  common: 'Comum',
  rare: 'Raro',
  epic: 'Épico',
  legendary: 'Lendário',
  unique: 'Único'
};
const grimoireNamingValid = GRIMOIRES.every(
  (g) => g.name.startsWith('Grimório ') && g.description.includes(`Grimório ${rarityWordMap[g.rarity]}`)
);
check(
  '100% dos grimórios começam com "Grimório " e exibem o nível na descrição',
  grimoireNamingValid,
  GRIMOIRES.filter((g) => !g.name.startsWith('Grimório ') || !g.description.includes(`Grimório ${rarityWordMap[g.rarity]}`))
    .map((g) => `${g.id}:${g.name}`)
    .join(', ')
);
const validGrimoireIds = new Set(GRIMOIRES.map((g) => g.id));
const invalidMissionRewards = MISSIONS.filter((m) => m.rewardGrimoireId && !validGrimoireIds.has(m.rewardGrimoireId));
check(
  'Todas as recompensas de grimório em MISSIONS existem em GRIMOIRES',
  invalidMissionRewards.length === 0,
  invalidMissionRewards.map((m) => `${m.id}->${m.rewardGrimoireId}`).join(', ')
);

// Migração de save legado com gr-uni-quartz e gr-com-sombrio
mockLocalStorage.clear();
mockLocalStorage.setItem(
  'card_from_fate_account_v1',
  JSON.stringify({
    equippedGrimoireId: 'gr-uni-quartz',
    grimoireInventoryIds: ['gr-com-elfico', 'gr-com-sombrio', 'gr-uni-quartz']
  })
);
const migrated = loadAccountState();
check('Save legado migra gr-uni-quartz -> gr-uni-elfico', migrated.equippedGrimoire.id === 'gr-uni-elfico');
check('Save legado descarta gr-com-sombrio removido', !migrated.grimoireInventory.some((g) => g.id === 'gr-com-sombrio'));

// 8. Feitiços reais e balanceamento dos magos NPCs do Torneio
const validSpellIds = new Set(spells.map((s) => s.id));
let allTourSpellsValid = true;
let tourSpellDetail = '';
for (const diff of TOURNAMENT_DIFFICULTY_ORDER) {
  for (let round = 1; round <= 6; round++) {
    const opp = generateTournamentOpponent(diff, round, 'elfico', 'qa-spell');
    const intent = opp.monster.currentIntent;
    if (intent.type !== 'spell_cast' || !intent.spellId || !validSpellIds.has(intent.spellId)) {
      allTourSpellsValid = false;
      tourSpellDetail = `${diff} r${round}: type=${intent.type} spellId=${intent.spellId}`;
    }
  }
}
check('Todos os 30 confrontos do Torneio iniciam com spell_cast válido de combos.ts', allTourSpellsValid, tourSpellDetail);

const baseOpp = generateTournamentOpponent('medio', 2, 'elfico', 'qa-balance').monster;
const makeElemMage = (element: typeof baseOpp.element) => ({ ...baseOpp, element, maxHp: 2000, hp: 1500, baseDamage: 50 });

const waterIntent = generateTournamentSpellIntent(makeElemMage('water'), 'medio', 2, 1);
const earthIntent = generateTournamentSpellIntent(makeElemMage('earth'), 'medio', 2, 1);
const lightIntent = generateTournamentSpellIntent(makeElemMage('light'), 'medio', 2, 1);
const voidIntent = generateTournamentSpellIntent(makeElemMage('void'), 'medio', 2, 1);
const fireIntent = generateTournamentSpellIntent(makeElemMage('fire'), 'medio', 2, 1);
const darkIntent = generateTournamentSpellIntent(makeElemMage('dark'), 'medio', 2, 1);

check('Mago de Água aplica cura real (<= 8% maxHp)', (waterIntent.healValue || 0) > 0 && (waterIntent.healValue || 0) <= 2000 * 0.08, `heal=${waterIntent.healValue}`);
check('Mago de Terra aplica escudo real (<= 9% maxHp)', (earthIntent.shieldValue || 0) > 0 && (earthIntent.shieldValue || 0) <= 2000 * 0.09, `shield=${earthIntent.shieldValue}`);
check('Mago de Luz aplica cura e escudo reais', (lightIntent.healValue || 0) > 0 && (lightIntent.shieldValue || 0) > 0, `heal=${lightIntent.healValue}, shield=${lightIntent.shieldValue}`);
check('Mago do Vazio aplica crescimento permanente real', (voidIntent.damageImprove || 0) > 0, `perm=${voidIntent.damageImprove}`);
check(
  'Naipes ofensivos (Fogo/Sombra) superam dano de defensivos (Água/Luz)',
  (fireIntent.value + darkIntent.value) / 2 > (waterIntent.value + lightIntent.value) / 2,
  `off=${(fireIntent.value + darkIntent.value) / 2} def=${(waterIntent.value + lightIntent.value) / 2}`
);

const easyR1Opp = generateTournamentOpponent('facil', 1, 'elfico', 'qa-easy').monster;
check('Balanceamento Fácil R1 justo (<= 60 DMG)', easyR1Opp.currentIntent.value <= 60, `dmg=${easyR1Opp.currentIntent.value}`);

// 5. Cosméticos, Easter Eggs e sanitização da Máscara de Joker
check('Catálogo possui 10 Skins de Carta', CARD_SKINS.length === 10, `count=${CARD_SKINS.length}`);
check('Catálogo possui 8 Easter Eggs de cenário', SCENE_EASTER_EGGS.length === 8, `count=${SCENE_EASTER_EGGS.length}`);
check('Catálogo possui 10 Vestimentas desbloqueáveis', UNLOCKABLE_ROBES.length === 10, `count=${UNLOCKABLE_ROBES.length}`);
check('Catálogo possui 14 Acessórios desbloqueáveis', UNLOCKABLE_ACCESSORIES.length === 14, `count=${UNLOCKABLE_ACCESSORIES.length}`);
check('Catálogo possui 7 Molduras de Retrato', PORTRAIT_FRAMES.length === 7, `count=${PORTRAIT_FRAMES.length}`);
check('Catálogo possui 7 Estilos de Conjuração', CAST_STYLES.length === 7, `count=${CAST_STYLES.length}`);
const thornDiadem = UNLOCKABLE_ACCESSORIES.find((a) => a.id === 'thorn_diadem');
check(
  'Acessório de expedição (Diadema de Espinhos) desbloqueia ao vencer Bosque dos Espinhos',
  Boolean(
    thornDiadem &&
      !thornDiadem.isUnlocked({ clearedDungeonIds: [], clearedTournamentDifficulties: [], discoveredEasterEggs: [], bestEndlessFloor: 0, playerRank: 'APRENDIZ' }) &&
      thornDiadem.isUnlocked({ clearedDungeonIds: ['dungeon-bosque-espinhos-facil'], clearedTournamentDifficulties: [], discoveredEasterEggs: [], bestEndlessFloor: 0, playerRank: 'APRENDIZ' })
  )
);
check('Skin colosseum_gold bloqueada sem Easter Egg', !isCardSkinUnlocked('colosseum_gold', [], [], []));
check('Skin colosseum_gold liberada com egg-colosseum-banner', isCardSkinUnlocked('colosseum_gold', [], [], ['egg-colosseum-banner']));

saveMageProfile('Mago Teste', { ...DEFAULT_MAGE_AVATAR, accessory: 'mask' });
const sanitizedProfile = loadMageProfile();
check('Sanitização remove Máscara de Joker do perfil salvo', sanitizedProfile.avatarConfig.accessory === 'none', `acc=${sanitizedProfile.avatarConfig.accessory}`);

// 6. Progresso de andares (máx. 4 marcadores) e diálogos sem menção a "andar(es)"
const floorCases: Array<[number, number, boolean, string]> = [
  [1, 999, true, '1,2,3,...,∞'],
  [2, 999, true, '1,2,3,...,∞'],
  [4, 999, true, '3,4,5,...,∞'],
  [15, 999, true, '14,15,16,...,∞'],
  [1, 6, false, '1,2,3,...,6'],
  [2, 6, false, '1,2,3,...,6'],
  [3, 6, false, '2,3,4,...,6'],
  [5, 6, false, '4,5,6'],
  [6, 6, false, '4,5,6'],
  [1, 3, false, '1,2,3'],
  [2, 4, false, '1,2,3,4']
];
let floorStepsOk = true;
let floorStepsDetail = '';
for (const [curr, total, isEnd, expected] of floorCases) {
  const steps = buildVisibleFloorSteps(curr, total, isEnd);
  const boxCount = steps.filter((s) => s.type !== 'ellipsis').length;
  const serialized = steps
    .map((s) => (s.type === 'floor' ? String(s.floorNum) : s.type === 'infinity' ? '∞' : '...'))
    .join(',');
  if (boxCount > 4 || serialized !== expected) {
    floorStepsOk = false;
    floorStepsDetail = `(${curr},${total},${isEnd}) -> ${serialized} (esperado ${expected}, boxes=${boxCount})`;
    break;
  }
}
check('Progresso de andares exibe no máximo 4 marcadores com reticências corretas', floorStepsOk, floorStepsDetail);

const floorWordRe = /\bandar(es)?\b/i;
let dialogueClean = true;
let dialogueDetail = '';
for (const d of DUNGEONS) {
  for (const f of d.floors) {
    const isFinal = f.floorNumber === d.totalFloors;
    const dlg = resolveBossIntroDialogue(f.monster, {
      mode: 'expedition',
      isFinalFloor: isFinal,
      floorNumber: f.floorNumber,
      dungeonName: d.name
    });
    if (dlg) {
      const hay = [dlg.speakerTitle, ...dlg.lines].join(' | ');
      if (floorWordRe.test(hay)) {
        dialogueClean = false;
        dialogueDetail = `Expedição ${d.id} ${f.monster.name}: ${hay}`;
      }
    }
  }
}
for (const fl of [1, 3, 5, 10]) {
  const enc = generateEndlessEncounter(fl, 3, 'elfico', 'qa-dlg');
  const dlg = resolveBossIntroDialogue(enc.monster, { mode: 'endless', isFinalFloor: false, floorNumber: fl });
  if (dlg) {
    const hay = [dlg.speakerTitle, ...dlg.lines].join(' | ');
    if (floorWordRe.test(hay)) {
      dialogueClean = false;
      dialogueDetail = `Endless ${fl} ${enc.monster.name}: ${hay}`;
    }
  }
}
for (const diff of TOURNAMENT_DIFFICULTY_ORDER) {
  const opp = generateTournamentOpponent(diff, 6, 'elfico', 'qa-dlg');
  const dlg = resolveBossIntroDialogue(opp.monster, {
    mode: 'tournament',
    isFinalFloor: true,
    floorNumber: 6,
    roundName: opp.roundName
  });
  if (dlg) {
    const hay = [dlg.speakerTitle, ...dlg.lines].join(' | ');
    if (floorWordRe.test(hay)) {
      dialogueClean = false;
      dialogueDetail = `Torneio ${diff} ${opp.monster.name}: ${hay}`;
    }
  }
}
check('Diálogos de chefes não citam "andar" ou "andares"', dialogueClean, dialogueDetail);

// 7. Reorganização de Missões (Longas + Especiais ocultas com runas)
check(
  'LONG_MISSIONS contém Endless 5/10/15/20 e tutorial',
  ENDLESS_MILESTONES.map((m) => m.floor).join(',') === '5,10,15,20' &&
    ENDLESS_MILESTONES.every((m) => LONG_MISSIONS.some((lm) => lm.id === `endless-floor-${m.floor}`)) &&
    LONG_MISSIONS.some((lm) => lm.id === 'long-tutorial-complete')
);
check(
  'SPECIAL_MISSIONS são todas ocultas com runas ilegíveis',
  SPECIAL_MISSIONS.length > 0 && SPECIAL_MISSIONS.every((m) => m.isHidden === true && Boolean(m.hiddenRunes))
);
check(
  'SPECIAL_MISSIONS inclui todos os 9 marcos de pontuação (10k..10M)',
  SCORE_MILESTONE_DEFS.length === 9 &&
    SCORE_MILESTONE_DEFS.every((s) => SPECIAL_MISSIONS.some((m) => m.id === s.id))
);
check(
  'SPECIAL_MISSIONS inclui Easter eggs + Kairo/Kohn/Serafim com títulos exatos',
  SCENE_EASTER_EGGS.every((e) => SPECIAL_MISSIONS.some((m) => m.id === `special-egg-${e.id}`)) &&
    SPECIAL_MISSIONS.some((m) => m.id === 'special-all-easter-eggs') &&
    SPECIAL_MISSIONS.find((m) => m.id === 'special-kairo-with-kairo')?.rewardTitle === 'Novo Gênio da Luz' &&
    SPECIAL_MISSIONS.find((m) => m.id === 'special-kairo-with-kohn')?.rewardTitle === 'Novo Kohn Zencard' &&
    SPECIAL_MISSIONS.some((m) => m.id === 'special-serafim-one-hand-expert') &&
    SPECIAL_MISSIONS.some((m) => m.id === 'special-serafim-one-hand-supremo')
);

// 8. Academia de Batalha, missões simples triplicadas e novas especiais
check('Academia de Batalha possui 4 fases independentes', ACADEMY_STAGES.length === 4);
check('Fase 3 da Academia oferece exatamente 5 fadas no Bazar', ACADEMY_STAGES[2].bazarFairyIds?.length === 5);
check('Fase 4 da Academia oferece exatamente 2 contratos no Bazar', ACADEMY_STAGES[3].bazarContractIds?.length === 2);
check(
  'SIMPLE_MISSIONS com metas duplicadas e arredondadas ao múltiplo de 5 mais próximo',
  SIMPLE_MISSIONS.find((m) => m.id === 'simple-win-dungeon')?.targetCount === 5 &&
    SIMPLE_MISSIONS.find((m) => m.id === 'simple-cast-spells')?.targetCount === 50 &&
    SIMPLE_MISSIONS.find((m) => m.id === 'simple-defeat-enemies')?.targetCount === 20 &&
    SIMPLE_MISSIONS.find((m) => m.id === 'simple-joker-awakening')?.targetCount === 5 &&
    SIMPLE_MISSIONS.find((m) => m.id === 'simple-discard-cards')?.targetCount === 50 &&
    SIMPLE_MISSIONS.find((m) => m.id === 'simple-wake-dragon')?.targetCount === 20
);
check(
  'long-tutorial-complete concede título Calouro da Academia',
  LONG_MISSIONS.find((m) => m.id === 'long-tutorial-complete')?.rewardTitle === 'Calouro da Academia'
);
check(
  'Novas 6 missões especiais ocultas presentes com títulos corretos',
  ['special-lottery-winner', 'special-quad-fours', 'special-three-musketeers', 'special-two-ducks', 'special-circus-clown', 'special-no-aces'].every(
    (id) => SPECIAL_MISSIONS.some((m) => m.id === id && m.isHidden && Boolean(m.rewardTitle))
  ) && SPECIAL_MISSIONS.find((m) => m.id === 'special-lottery-winner')?.targetCount === 7
);

// 9. Regras de Chefe anti-soft-lock (nunca bloqueiam a jogada; anulam/silenciam com 0 pontos)
const sampleTwoCards: Card[] = [
  makeCard('sl1', 'W', 'A', 11, 14),
  makeCard('sl2', 'F', 'K', 10, 13)
];
const lockTypeCheck = evaluateBossHandConstraint(
  { id: 'cadeia_destino', name: 'Cadeia do Destino', description: '', icon: '⛓️', lockFirstHandType: true },
  sampleTwoCards,
  'Carta Alta',
  ['Flush']
);
check(
  'lockFirstHandType não gera soft-lock (permite jogar silenciada com 0 dano)',
  lockTypeCheck.blockedReason === null &&
    Boolean(lockTypeCheck.nullifiedReason) &&
    lockTypeCheck.outgoingMultiplier === 0
);
const forbidRepeatCheck = evaluateBossHandConstraint(
  { id: 'provacao_ilusoes', name: 'Provação das Ilusões', description: '', icon: '🌀', forbidRepeatHands: true },
  sampleTwoCards,
  'Par',
  ['Par']
);
check(
  'forbidRepeatHands não gera soft-lock (permite jogar silenciada com 0 dano)',
  forbidRepeatCheck.blockedReason === null &&
    Boolean(forbidRepeatCheck.nullifiedReason) &&
    forbidRepeatCheck.outgoingMultiplier === 0
);
const exactFiveCheck = evaluateBossHandConstraint(
  { id: 'must_play_five', name: 'Ritual', description: '', icon: '✋' },
  sampleTwoCards,
  'Par',
  []
);
check(
  'must_play_five / exactCards não gera soft-lock (permite jogar silenciada com 0 dano)',
  exactFiveCheck.blockedReason === null &&
    Boolean(exactFiveCheck.nullifiedReason) &&
    exactFiveCheck.outgoingMultiplier === 0
);
const minCardsCheck = evaluateBossHandConstraint(
  { id: 'min_three', name: 'Juramento', description: '', icon: '⚖️', minCards: 3 },
  sampleTwoCards,
  'Par',
  []
);
check(
  'minCards não gera soft-lock (permite jogar silenciada com 0 dano)',
  minCardsCheck.blockedReason === null &&
    Boolean(minCardsCheck.nullifiedReason) &&
    minCardsCheck.outgoingMultiplier === 0
);

// 10. Hierarquia de pré-requisitos de masmorras (dificuldade imediatamente inferior + iniciais)
const findD = (id: string) => DUNGEONS.find((d) => d.id === id)!;
check(
  'Iniciante liberada desde o início',
  isDungeonUnlocked(findD('dungeon-bosque-espinhos'), []).unlocked
);
check(
  'Bosque dos Espinhos Fácil exige vencer Bosque dos Espinhos Iniciante',
  !isDungeonUnlocked(findD('dungeon-bosque-espinhos-facil'), ['dungeon-acampamento-ladroes']).unlocked &&
    isDungeonUnlocked(findD('dungeon-bosque-espinhos-facil'), ['dungeon-bosque-espinhos']).unlocked
);
check(
  'Pináculo Cinzento Difícil exige Pináculo Médio; Expert exige Difícil',
  !isDungeonUnlocked(findD('dungeon-pinaculo-dificil'), ['dungeon-raizes-facil', 'dungeon-raizes-medio']).unlocked &&
    isDungeonUnlocked(findD('dungeon-pinaculo-dificil'), ['dungeon-pinaculo-medio']).unlocked &&
    !isDungeonUnlocked(findD('dungeon-pinaculo-expert'), ['dungeon-pinaculo-medio']).unlocked &&
    isDungeonUnlocked(findD('dungeon-pinaculo-expert'), ['dungeon-pinaculo-dificil']).unlocked
);
check(
  'Assembleia Divina Supremo exige vencer Assembleia Divina Expert',
  !isDungeonUnlocked(findD('dungeon-cupula-celestial'), ['dungeon-vortice-vazio', 'dungeon-vortice-vazio-supremo']).unlocked &&
    isDungeonUnlocked(findD('dungeon-cupula-celestial'), ['dungeon-cupula-celestial-expert']).unlocked
);
check(
  'Ravina dos Ogros (Médio inicial) exige expedições vencidas e dificuldade Fácil+',
  !isDungeonUnlocked(findD('dungeon-ravina-ogros'), ['dungeon-bosque-espinhos', 'dungeon-acampamento-ladroes']).unlocked &&
    isDungeonUnlocked(findD('dungeon-ravina-ogros'), ['dungeon-bosque-espinhos', 'dungeon-bosque-espinhos-facil']).unlocked
);
check(
  'Escape do Anjo Alban (Difícil inicial) exige 5 vencidas incluindo 2 em Médio+',
  !isDungeonUnlocked(findD('dungeon-fenda-espectros'), [
    'dungeon-bosque-espinhos',
    'dungeon-bosque-espinhos-facil',
    'dungeon-acampamento-ladroes',
    'dungeon-acampamento-ladroes-facil',
    'dungeon-raizes-facil'
  ]).unlocked &&
    isDungeonUnlocked(findD('dungeon-fenda-espectros'), [
      'dungeon-bosque-espinhos',
      'dungeon-bosque-espinhos-facil',
      'dungeon-raizes-facil',
      'dungeon-raizes-medio',
      'dungeon-mare-medio'
    ]).unlocked
);

// 11. Persistência das ofertas do Bazar no SavedActiveRun (evita exploit de reload)
const shopOfferFixture: SavedShopOffer = {
  floor: 1,
  stage: 2,
  fairies: FAIRIES.slice(0, 3),
  contracts: CONTRACTS.slice(0, 2),
  purchasedFairyIds: [FAIRIES[0].id],
  purchasedContractIds: [],
  rerollCount: 2
};
saveActiveRun({
  activeDungeon: {
    dungeonId: 'dungeon-bosque-espinhos',
    difficulty: 'iniciante',
    currentFloor: 1,
    currentStage: 2,
    totalFloors: 2,
    clearedFloors: 0,
    isDungeonActive: true
  },
  playerCombat: {
    hp: 300,
    maxHp: 300,
    shield: 0,
    baseDamage: 0,
    form: 'BASIC',
    hasTransformed: false,
    discardsLeft: 3,
    maxDiscards: 3,
    maxSpells: 4,
    spellsLeft: 4,
    burstCharge: 0,
    isBurstActive: false,
    burstTurnsLeft: 0,
    adventureState: {
      isActive: true,
      coins: 12,
      fairies: [],
      maxFairies: 5,
      contractsSigned: [],
      permanentDmgBonus: 0,
      permanentBurstBonus: 0,
      floorNumber: 1,
      currentStage: 2,
      handsPlayedByCategory: {},
      handsPlayedInCurrentCombat: []
    }
  },
  enemy: DUNGEONS[0].floors[0].monster,
  fullDeck: sampleTwoCards,
  deck: sampleTwoCards,
  hand: sampleTwoCards,
  discardPile: [],
  turnCount: 1,
  sortMode: 'rank',
  isAdventureShopOpen: true,
  savedShopOffer: shopOfferFixture
});
const loadedRunWithShop = loadActiveRun();
check(
  'SavedActiveRun persiste savedShopOffer (fadas, contratos, compradas e rerollCount) após reload',
  loadedRunWithShop?.isAdventureShopOpen === true &&
    loadedRunWithShop?.savedShopOffer?.floor === 1 &&
    loadedRunWithShop?.savedShopOffer?.stage === 2 &&
    loadedRunWithShop?.savedShopOffer?.fairies.length === 3 &&
    loadedRunWithShop?.savedShopOffer?.contracts.length === 2 &&
    loadedRunWithShop?.savedShopOffer?.purchasedFairyIds.includes(FAIRIES[0].id) === true &&
    loadedRunWithShop?.savedShopOffer?.rerollCount === 2
);
clearActiveRun();

// 12. Academia de Batalha do Leste (sequencial, grimório, bolo só no final da fase 4 e naipes fiéis)
check(
  'Academia de Batalha do Leste é sequencial (Fase 1 -> 2 -> 3 -> 4)',
  isAcademyStageUnlocked(1, []) &&
    !isAcademyStageUnlocked(2, []) &&
    isAcademyStageUnlocked(2, [1]) &&
    !isAcademyStageUnlocked(3, [1]) &&
    isAcademyStageUnlocked(3, [1, 2]) &&
    !isAcademyStageUnlocked(4, [1, 2]) &&
    isAcademyStageUnlocked(4, [1, 2, 3])
);
check(
  'Fase 1 da Academia exige abrir o Grimório',
  ACADEMY_STAGES[0].steps.some((s) => s.requiresOpenGrimoire === true)
);
const carrotCakeInEarlierStages = ACADEMY_STAGES.slice(0, 3).some((st) =>
  JSON.stringify(st).toLowerCase().includes('bolo de cenoura')
);
const carrotCakeInStage4Steps = ACADEMY_STAGES[3].steps.some((s) =>
  JSON.stringify(s).toLowerCase().includes('bolo de cenoura')
);
const carrotCakeInStage4Outro = ACADEMY_STAGES[3].outroDialogue.some((l) =>
  l.text.toLowerCase().includes('bolo de cenoura')
);
check(
  'Menção a bolo de cenoura aparece exclusivamente no final da Fase 4',
  !carrotCakeInEarlierStages && !carrotCakeInStage4Steps && carrotCakeInStage4Outro
);
const stage2OutroText = ACADEMY_STAGES[1].outroDialogue.map((l) => l.text.toLowerCase()).join(' ');
check(
  'Resumo da Fase 2 descreve Fogo (maior Dano e Burst) e Ar (Escudo e cura)',
  stage2OutroText.includes('maior dano e burst') &&
    stage2OutroText.includes('escudo') &&
    stage2OutroText.includes('cura')
);

// 13. Narração de Luck Duck (Torneio de Magia)
const uniqueLuckIds = new Set(TOURNAMENT_NARRATIONS.map((n) => n.id));
check(
  'Luck Duck possui >= 50 falas únicas',
  TOURNAMENT_NARRATIONS.length >= 50 && uniqueLuckIds.size === TOURNAMENT_NARRATIONS.length,
  `total=${TOURNAMENT_NARRATIONS.length}, únicas=${uniqueLuckIds.size}`
);
check(
  'Luck Duck possui falas curtas (1 parte) e multi-parte (>= 2 partes)',
  TOURNAMENT_NARRATIONS.some((n) => n.lines.length === 1) &&
    TOURNAMENT_NARRATIONS.some((n) => n.lines.length >= 2)
);
const requiredLuckCategories: TournamentNarrationCategory[] = [
  'round_intro',
  'player_spell_normal',
  'player_spell_huge',
  'player_spell_elemental',
  'player_joker_transform',
  'enemy_spell_cast',
  'round_victory',
  'tournament_champion',
  'defeat'
];
check(
  'Luck Duck cobre todas as 9 categorias do Torneio',
  requiredLuckCategories.every((cat) => TOURNAMENT_NARRATIONS.some((n) => n.category === cat))
);
const allLuckText = TOURNAMENT_NARRATIONS.map((n) => n.lines.map((l) => l.text).join(' ')).join(' ').toLowerCase();
check(
  'Luck Duck menciona gatos, livros e grimórios',
  (allLuckText.includes('gato') || allLuckText.includes('bigodes')) &&
    allLuckText.includes('livro') &&
    allLuckText.includes('grimório')
);
check(
  'Luck Duck possui >= 100 falas únicas e nenhuma menção antiga a 32-avos/16-avos',
  TOURNAMENT_NARRATIONS.length >= 100 &&
    !/32[- ]?avos|16[- ]?avos/i.test(allLuckText) &&
    allLuckText.includes('fase de grupos'),
  `total=${TOURNAMENT_NARRATIONS.length}`
);
const samplePicked = pickLuckDuckDialogue(
  'player_spell_huge',
  {
    player: 'Kohn',
    enemy: 'Orin',
    spell: 'Supernova',
    damage: '4500',
    round: 'Grande Final',
    grimoire: 'Grimório Élfico Comum'
  },
  new Set<string>()
);
check(
  'pickLuckDuckDialogue interpola placeholders sem sobrar {token}',
  samplePicked.lines.every((l) => !/\{[a-z]+\}/i.test(l.text))
);

// 14. Contratos comuns distintos e Pacto da Centelha Luminosa (Escudo -> Dano)
const commonContracts = CONTRACTS.filter((c) => c.type === 'common');
const statKeySig = (c: (typeof CONTRACTS)[number]) =>
  `${c.action.type}:${Object.keys(c.action.statBonus || {}).sort().join(',')}`;
let duplicateCommonSignature = '';
for (let i = 0; i < commonContracts.length; i++) {
  for (let j = i + 1; j < commonContracts.length; j++) {
    const a = commonContracts[i];
    const b = commonContracts[j];
    if (statKeySig(a) === statKeySig(b) && a.costCoins === b.costCoins && a.action.type !== 'remove_card') {
      duplicateCommonSignature = `${a.id} vs ${b.id} (${statKeySig(a)} @ $${a.costCoins})`;
    }
  }
}
check('Nenhum par de contratos comuns repete mesma mecânica e preço', duplicateCommonSignature === '', duplicateCommonSignature);
const lightPact = CONTRACTS.find((c) => c.id === 'contract-eco-luz');
check(
  'contract-eco-luz soma o Escudo atual ao Dano do feitiço no lançamento',
  lightPact?.action.type === 'positional_shield_to_dmg' &&
    lightPact.description.toLowerCase().includes('escudo')
);

// 15. Torneio em 2 fases (8 grupos × 4, 6 rodadas turno/returno, desempate moeda, mata-mata L/R)
let simBracket = createTournamentBracketState('facil', 'Teste');
const allParticipants = Object.values(simBracket.participants);
check(
  'Chaveamento inicial cria 32 participantes em 8 grupos de 4 (Jogador em A, Campeão em H)',
  allParticipants.length === 32 &&
    Object.values(simBracket.groupOrder).every((g) => g.length === 4) &&
    simBracket.participants.player.group === 'A' &&
    simBracket.groupOrder.H.some((id) => simBracket.participants[id].isChampion)
);
for (let r = 1; r <= 6; r++) {
  simBracket = recordPlayerMatchAndSimulateRound(simBracket, true);
}
if (simBracket.pendingTiebreaker && !simBracket.pendingTiebreaker.resolved) {
  simBracket = finalizeGroupATiebreaker(simBracket);
}
const afterGroups = Object.values(simBracket.participants);
const elimAfterGroups = afterGroups.filter((p) => p.eliminated).length;
const r16Filled = simBracket.knockoutMatches
  .filter((m) => m.round === 'oitavas')
  .every((m) => Boolean(m.participantAId && m.participantBId));
check(
  'Após 6 rodadas de grupos, todos têm V+D=6, 16 eliminados e Oitavas L/R preenchidas',
  afterGroups.every((p) => p.wins + p.losses === 6) &&
    elimAfterGroups === 16 &&
    r16Filled &&
    simBracket.phase === 'oitavas'
);
for (let k = 0; k < 4; k++) {
  simBracket = recordPlayerMatchAndSimulateRound(simBracket, true);
}
check(
  'Após vencer Oitavas, Quartas, Semi e Final, Jogador é Campeão e 31 estão eliminados',
  simBracket.phase === 'completed' &&
    simBracket.championId === 'player' &&
    Object.values(simBracket.participants).filter((p) => p.eliminated).length === 31
);

// 16. Orquestra Sinfônica Procedural (7 movimentos ativos — vitória usa apenas os toques existentes)
const expectedTrackIds: CoreOrchestraTrackId[] = [
  'menu',
  'battle',
  'boss',
  'comeback',
  'joker',
  'danger',
  'defeat'
];
check(
  'Orquestra possui os 7 movimentos sinfônicos esperados (sem loop de vitória, incluindo Joker e Derrota)',
  expectedTrackIds.every((id) => Boolean(ORCHESTRA_TRACKS[id]))
);
const allSectionsValid = expectedTrackIds.every((id) => {
  const t = ORCHESTRA_TRACKS[id];
  return (
    t.sections.intro[0] === 0 &&
    t.sections.intro[1] < t.sections.middle[0] &&
    t.sections.middle[1] < t.sections.ending[0] &&
    t.sections.ending[1] === t.totalSteps - 1 &&
    t.strings.length === t.totalSteps &&
    t.brass.length === t.totalSteps &&
    t.woodwind.length === t.totalSteps &&
    t.bass.length === t.totalSteps &&
    t.percussion.length === t.totalSteps &&
    (!t.choir || t.choir.length === t.totalSteps) &&
    (!t.lead || t.lead.length === t.totalSteps) &&
    (!t.cellos || t.cellos.length === t.totalSteps) &&
    (!t.horns || t.horns.length === t.totalSteps) &&
    (!t.keys || t.keys.length === t.totalSteps) &&
    (!t.guitar || t.guitar.length === t.totalSteps) &&
    (!t.bells || t.bells.length === t.totalSteps)
  );
});
check(
  'Todos os movimentos possuem início, meio e fim cobrindo 0..totalSteps-1 sem lacunas',
  allSectionsValid
);
const battleTrackIds: CoreOrchestraTrackId[] = ['battle', 'boss', 'comeback', 'joker', 'danger'];
check(
  'Sinfonias de batalha rodam em colcheias reais (64 passos, stepMs <= 300ms)',
  battleTrackIds.every((id) => ORCHESTRA_TRACKS[id].totalSteps === 64 && ORCHESTRA_TRACKS[id].stepMs <= 300)
);
const usedInstrumentLayers = [
  expectedTrackIds.some((id) => ORCHESTRA_TRACKS[id].strings.some(Boolean)),
  expectedTrackIds.some((id) => ORCHESTRA_TRACKS[id].cellos?.some(Boolean)),
  expectedTrackIds.some((id) => ORCHESTRA_TRACKS[id].bass.some(Boolean)),
  expectedTrackIds.some((id) => ORCHESTRA_TRACKS[id].horns?.some(Boolean)),
  expectedTrackIds.some((id) => ORCHESTRA_TRACKS[id].brass.some(Boolean)),
  expectedTrackIds.some((id) => ORCHESTRA_TRACKS[id].woodwind.some(Boolean)),
  expectedTrackIds.some((id) => ORCHESTRA_TRACKS[id].lead?.some(Boolean)),
  expectedTrackIds.some((id) => ORCHESTRA_TRACKS[id].keys?.some(Boolean)),
  expectedTrackIds.some((id) => ORCHESTRA_TRACKS[id].guitar?.some(Boolean)),
  expectedTrackIds.some((id) => ORCHESTRA_TRACKS[id].choir?.some(Boolean)),
  expectedTrackIds.some((id) => ORCHESTRA_TRACKS[id].bells?.some(Boolean)),
  expectedTrackIds.some((id) => ORCHESTRA_TRACKS[id].percussion.some((p) => p.length > 0))
].filter(Boolean).length;
check(
  'Orquestra utiliza pelo menos 8 camadas instrumentais distintas',
  usedInstrumentLayers >= 8,
  `camadas=${usedInstrumentLayers}`
);
check(
  'Mapeamento base (Dvořák, Verdi, Tchaikovsky, Beethoven Sonata ao Luar 3º mov., Vivaldi Concerto No. 2, Beethoven Eroica)',
  /dvořák|novo mundo/i.test(ORCHESTRA_TRACKS.battle.inspiration) &&
    /verdi|dies irae/i.test(ORCHESTRA_TRACKS.boss.inspiration) &&
    /tchaikovsky|concerto para piano/i.test(ORCHESTRA_TRACKS.comeback.inspiration) &&
    /beethoven|luar|moonlight/i.test(ORCHESTRA_TRACKS.joker.inspiration) &&
    /vivaldi|concerto no\. 2/i.test(ORCHESTRA_TRACKS.danger.inspiration) &&
    /beethoven|eroica|marcha fúnebre/i.test(ORCHESTRA_TRACKS.defeat.inspiration) &&
    ORCHESTRA_TRACKS.defeat.bpm <= 80 &&
    ORCHESTRA_TRACKS.defeat.totalSteps === 32
);
check(
  'Pelo menos 5 das 7 faixas destacam Piano de Cauda e todas as 5 de batalha têm tímpanos afinados',
  expectedTrackIds.filter(
    (id) =>
      (ORCHESTRA_TRACKS[id].keysMode || 'piano') === 'piano' &&
      Boolean(ORCHESTRA_TRACKS[id].keys?.some(Boolean))
  ).length >= 5 &&
    battleTrackIds.every(
      (id) =>
        Array.isArray(ORCHESTRA_TRACKS[id].timpaniTuning) &&
        ORCHESTRA_TRACKS[id].timpaniTuning!.length === 2
    )
);
check(
  'Sampler smplr converte frequências em MIDI e aplica clamp de velocity [16..125]',
  freqToMidi(440) === 69 &&
    freqToMidi(261.63) === 60 &&
    freqToMidi(0) === 60 &&
    freqToMidi(10000) === 108 &&
    volToVelocity(0) === 16 &&
    volToVelocity(5) === 125 &&
    volToVelocity(1, 90) === 90
);

// 16B. Motor de Eventos Sinfônicos (Shostakovich 5, Prokofiev, Lacrimosa 12/8, Vivaldi Inverno, Verdi Dies Irae)
const eventTrackIds: EventTrackId[] = [
  'demo_shostakovich',
  'demo_knights',
  'demo_lacrimosa',
  'demo_winter',
  'demo_dies_irae'
];
check(
  'Motor de Eventos possui as 5 obras sinfônicas ordenadas cronologicamente com velocities válidas',
  eventTrackIds.every((id) => {
    const tr = EVENT_SCORE_TRACKS[id];
    if (!tr || tr.events.length === 0 || tr.durationSec <= 0) return false;
    for (let i = 0; i < tr.events.length; i++) {
      const ev = tr.events[i];
      if (ev.velocity < 16 || ev.velocity > 127 || ev.durSec <= 0) return false;
      if (i > 0 && ev.timeSec < tr.events[i - 1].timeSec - 0.0001) return false;
    }
    return true;
  })
);
const shost = EVENT_SCORE_TRACKS.demo_shostakovich;
const shostInsts = new Set(shost.events.map((e) => e.inst));
check(
  'Shostakovich Sinfonia nº 5 (IV) dura ~1:30 (85–100s), tem accelerando, >= 10 instrumentos e semicolcheias',
  shost.durationSec >= 85 &&
    shost.durationSec <= 100 &&
    shost.tempoMap.length >= 3 &&
    shost.tempoMap[shost.tempoMap.length - 1].bpm > shost.tempoMap[0].bpm &&
    shostInsts.size >= 10 &&
    shostInsts.has('trombone') &&
    shostInsts.has('tuba') &&
    shostInsts.has('timpani') &&
    shostInsts.has('snare') &&
    shostInsts.has('piccolo') &&
    shostInsts.has('violins') &&
    shost.events.some((e) => e.duration <= 0.26) &&
    beatToSeconds(0, shost.tempoMap) === 0,
  `dur=${shost.durationSec.toFixed(1)}s insts=${shostInsts.size}`
);
check(
  'Mozart Lacrimosa usa compasso composto 12/8 (tercinas reais de 1/3 de tempo)',
  EVENT_SCORE_TRACKS.demo_lacrimosa.events.some((e) => Math.abs((e.beat % 1) - 1 / 3) < 0.03)
);
const diesOpeningBlows = EVENT_SCORE_TRACKS.demo_dies_irae.events.filter(
  (e) => e.inst === 'timpani' && e.beat < 16
);
check(
  'Verdi Dies Irae preserva silêncio real (>= 2 tempos) entre os 4 golpes iniciais',
  diesOpeningBlows.length === 4 &&
    diesOpeningBlows.every((ev, idx) => idx === 0 || ev.beat - (diesOpeningBlows[idx - 1].beat + diesOpeningBlows[idx - 1].duration) >= 2.0)
);
const knightsInsts = new Set(EVENT_SCORE_TRACKS.demo_knights.events.map((e) => e.inst));
check(
  'Prokofiev Dance of the Knights usa ritmos pontuados (0.75+0.25) e metais graves (trombone/tuba)',
  knightsInsts.has('trombone') &&
    knightsInsts.has('tuba') &&
    EVENT_SCORE_TRACKS.demo_knights.events.some((e) => Math.abs(e.duration - 0.65) < 0.05) &&
    EVENT_SCORE_TRACKS.demo_knights.events.some((e) => Math.abs(e.beat % 1 - 0.75) < 0.02)
);

// 16C. Sistema de Áudio Adaptativo, Curadoria Clássica (Ravel em Batalha), Stems, SFX Elementais e Regras de Virada/Joker
const curatedAdaptiveIds: EventTrackId[] = [
  'menu',
  'exploration',
  'battle',
  'boss',
  'danger',
  'comeback',
  'joker',
  'defeat'
];
check(
  'Curadoria clássica usa Ravel (Quarteto de Cordas 2º mov.) em Batalha e omite loop de Vitória',
  curatedAdaptiveIds.every((id) => Boolean(EVENT_SCORE_TRACKS[id] && EVENT_SCORE_TRACKS[id].events.length > 0)) &&
    /debussy|clair de lune/i.test(EVENT_SCORE_TRACKS.menu.inspiration) &&
    /saint-saëns|danse macabre/i.test(EVENT_SCORE_TRACKS.exploration.inspiration) &&
    /ravel.*quarteto/i.test(EVENT_SCORE_TRACKS.battle.inspiration) &&
    EVENT_SCORE_TRACKS.battle.events.some((e) => e.inst === 'pizzicato') &&
    EVENT_SCORE_TRACKS.battle.events.some((e) => e.inst === 'soloViolin') &&
    /holst|marte/i.test(EVENT_SCORE_TRACKS.boss.inspiration) &&
    /stravinsky|sagração/i.test(EVENT_SCORE_TRACKS.danger.inspiration) &&
    /stravinsky|sagração/i.test(EVENT_SCORE_TRACKS.comeback.inspiration) &&
    /barber|adagio/i.test(EVENT_SCORE_TRACKS.defeat.inspiration) &&
    CLASSICAL_CATALOG.every((p) => !PREVIEW_CATALOG.some((pv) => pv.trackId === p.trackId))
);
check(
  'Batuques militares (snare/timpani) presentes em Chefe (5/4 Marte), Perigo, Virada e Shostakovich',
  (['boss', 'danger', 'comeback', 'demo_shostakovich'] as EventTrackId[]).every((id) =>
    EVENT_SCORE_TRACKS[id].events.some((e) => e.inst === 'snare') &&
    EVENT_SCORE_TRACKS[id].events.some((e) => e.inst === 'timpani')
  ) &&
    !EVENT_SCORE_TRACKS.danger.events.some((e) => e.inst === 'harpsichord')
);
check(
  'Regra de Música de Virada exige jogador < 50% HP, perdendo em %, golpe poderoso e ultrapassar % do oponente',
  shouldTriggerComebackMusic({
    playerHp: 40,
    playerMaxHp: 100,
    enemyHpBefore: 65,
    enemyMaxHp: 100,
    damageDealt: 35,
    isPowerfulBlow: true
  }) === true &&
    shouldTriggerComebackMusic({
      playerHp: 55,
      playerMaxHp: 100,
      enemyHpBefore: 70,
      enemyMaxHp: 100,
      damageDealt: 30,
      isPowerfulBlow: true
    }) === false &&
    shouldTriggerComebackMusic({
      playerHp: 40,
      playerMaxHp: 100,
      enemyHpBefore: 30,
      enemyMaxHp: 100,
      damageDealt: 20,
      isPowerfulBlow: true
    }) === false &&
    shouldTriggerComebackMusic({
      playerHp: 40,
      playerMaxHp: 100,
      enemyHpBefore: 90,
      enemyMaxHp: 100,
      damageDealt: 30,
      isPowerfulBlow: true
    }) === false &&
    shouldTriggerComebackMusic({
      playerHp: 40,
      playerMaxHp: 100,
      enemyHpBefore: 50,
      enemyMaxHp: 100,
      damageDealt: 60,
      isPowerfulBlow: true
    }) === false
);
check(
  'Prioridade adaptativa: Joker tem prioridade máxima em combate (acima de Perigo/Virada) e Vitória silencia loop (off)',
  resolveAdaptiveCombatMusicMode({
    inBattle: true,
    isMenuModalOpen: false,
    battleEndStatus: null,
    isJokerFormActive: true,
    comebackMusicActive: true,
    isLowHpOrResources: true,
    isBossEncounter: true
  }) === 'joker' &&
    resolveAdaptiveCombatMusicMode({
      inBattle: true,
      isMenuModalOpen: false,
      battleEndStatus: 'victory',
      isJokerFormActive: true,
      comebackMusicActive: false,
      isLowHpOrResources: false,
      isBossEncounter: true
    }) === 'off' &&
    resolveAdaptiveCombatMusicMode({
      inBattle: true,
      isMenuModalOpen: false,
      battleEndStatus: 'defeat',
      isJokerFormActive: true,
      comebackMusicActive: false,
      isLowHpOrResources: true,
      isBossEncounter: true
    }) === 'defeat'
);

const auditReport = auditAudioCatalog({ presets: ALL_TRACK_PRESETS });
check(
  'auditAudioCatalog aprova o catálogo completo sem erros fatais e valida normalização LUFS',
  auditReport.ok &&
    auditReport.errors.length === 0 &&
    auditReport.checkedPresets === ALL_TRACK_PRESETS.length &&
    ALL_TRACK_PRESETS.every((p) => p.gainNormalize >= 0.65 && p.gainNormalize <= 1.2)
);
const faultyAudit = auditAudioCatalog({
  presets: [
    {
      ...CLASSICAL_CATALOG[0],
      id: 'faulty-test',
      recordingLicenseStatus: 'pending_audit',
      targetLufs: -5,
      stems: [{ role: 'percussion', gain: 1.5, enabledByDefault: true }]
    }
  ]
});
check(
  'auditAudioCatalog detecta licença pendente, LUFS fora da faixa, risco de clipping e ausência de stem base',
  !faultyAudit.ok &&
    faultyAudit.errors.some((e) => e.code === 'MISSING_BASE_STEM') &&
    faultyAudit.errors.some((e) => e.code === 'LUFS_OUT_OF_RANGE') &&
    faultyAudit.warnings.some((w) => w.code === 'UNVERIFIED_LICENSE') &&
    faultyAudit.warnings.some((w) => w.code === 'CLIPPING_RISK')
);

mockLocalStorage.clear();
const smokeEngine = new AudioEngine();
smokeEngine.setVolumes({ masterGain: 0.72, musicGain: 0.9, sfxGain: 0.65 });
smokeEngine.muteAll();
const mutedSnap = smokeEngine.getSettings();
const silencedOutputs =
  smokeEngine.getEffectiveMasterGain() === 0 &&
  smokeEngine.getEffectiveMusicGain('battle') === 0 &&
  smokeEngine.getEffectiveSfxGain() === 0;
smokeEngine.unmuteAll();
const unmutedSnap = smokeEngine.getSettings();
check(
  'AudioEngine: Volume Geral = 0 silencia saída real preservando sliders relativos e Ativar Som restaura anterior',
  mutedSnap.muted &&
    mutedSnap.masterGain === 0 &&
    mutedSnap.musicGain === 0.9 &&
    mutedSnap.sfxGain === 0.65 &&
    silencedOutputs &&
    !unmutedSnap.muted &&
    Math.abs(unmutedSnap.masterGain - 0.72) < 0.001 &&
    unmutedSnap.musicGain === 0.9 &&
    unmutedSnap.sfxGain === 0.65
);

const allStates: AudioStateId[] = ['auto', 'battle', 'boss', 'comeback', 'joker', 'danger', 'defeat'];
const statesValid = allStates.every((st) => {
  const preset = smokeEngine.setState(st);
  return Boolean(preset.id && preset.stems.length === 4);
});
smokeEngine.setStemEnabled('percussion', false);
const stemCheck = smokeEngine.getStemWeights('boss');
smokeEngine.setStemEnabled('percussion', true);
const all8Suits: ElementSuit[] = ['agua', 'terra', 'fogo', 'ar', 'luz', 'sombra', 'vazio', 'caos'];
smokeEngine.playSpellSfx('caos', 'ultimate');
check(
  'AudioEngine: transições nos 8 estados, controle de stems, 8 naipes elementais e ducking automático',
  statesValid &&
    stemCheck.percussion === 0 &&
    stemCheck.base > 0 &&
    all8Suits.every((s) => Boolean(ELEMENTAL_SFX_CATALOG[s])) &&
    smokeEngine.getDuckMultiplier() < 1.0
);

check(
  'SpellFocus mantém orquestra viva com ducking espectral progressivo (none > scoring > cast > cutin) sem cortar a música',
  SPELL_FOCUS_PROFILES.none.gainScale === 1 &&
    SPELL_FOCUS_PROFILES.none.cutoffHz === null &&
    SPELL_FOCUS_PROFILES.scoring.gainScale < 1 &&
    SPELL_FOCUS_PROFILES.scoring.gainScale > SPELL_FOCUS_PROFILES.cast.gainScale &&
    SPELL_FOCUS_PROFILES.cast.gainScale > SPELL_FOCUS_PROFILES.cutin.gainScale &&
    SPELL_FOCUS_PROFILES.cutin.gainScale > 0 &&
    (SPELL_FOCUS_PROFILES.scoring.cutoffHz ?? 9999) > (SPELL_FOCUS_PROFILES.cast.cutoffHz ?? 9999) &&
    (SPELL_FOCUS_PROFILES.cast.cutoffHz ?? 9999) > (SPELL_FOCUS_PROFILES.cutin.cutoffHz ?? 9999) &&
    (() => {
      const cond = new OrchestraConductor(() => null, () => true, () => 0.8);
      cond.setMode('battle');
      cond.setTransitionLocked(true);
      cond.setSpellFocus('cast');
      cond.setMode('joker');
      // Enquanto o feitiço está em lançamento, a música não troca no meio; fica enfileirada
      const deferredOk =
        !cond.isPaused() &&
        cond.getSpellFocus() === 'cast' &&
        cond.getMode() === 'battle' &&
        cond.getDeferredMode() === 'joker';
      cond.setSpellFocus('none');
      cond.setTransitionLocked(false);
      // Assim que o lançamento termina, a nova música assume imediatamente
      const switchedAfterCast = cond.getMode() === 'joker' && cond.getDeferredMode() === null;
      cond.setMode('off');
      return deferredOk && switchedAfterCast && cond.getSpellFocus() === 'none' && cond.getMode() === 'off';
    })()
);

// 16D. Motor de VFX Procedural (100% Canvas 2D + SVG, Zero Sprites Externos)
const allMoods: CutInMood[] = ['desespero', 'poderio', 'caos', 'abismo'];
const allGestures: HandGestureType[] = ['crushingHand', 'beamPalm', 'snapFingers', 'shadowClaw'];
check(
  'VFX Procedural possui paletas para os 8 naipes, 4 climas (desespero/poderio/caos/abismo) e 4 gestos SVG',
  all8Suits.every((s) => {
    const p = SUIT_VFX_PALETTES[s];
    return Boolean(p && p.primary && p.glow && p.kanji && p.defaultPhrases.length > 0);
  }) &&
    allMoods.every((m) => {
      const mp = CUT_IN_MOOD_SPECS[m];
      return Boolean(mp && mp.maxScale > 0 && mp.durationMs >= 1200 && mp.durationMs <= 2400);
    }) &&
    allGestures.every((g) => {
      const gv = HAND_GESTURE_VECTORS[g];
      const pt = resolveGestureAxisPoint(g, { x: 100, y: 200 }, { x: 900, y: 100 });
      return Boolean(
        gv &&
          gv.primaryPaths.length >= 4 &&
          gv.accentPaths.length >= 2 &&
          gv.axisT > 0 &&
          gv.axisT < 1 &&
          pt.x > 100 &&
          pt.x < 900 &&
          pt.y > 100 &&
          pt.y < 200
      );
    })
);
const voidCircle = describeMagicCircleGeometry('vazio', 100, 4);
const arCircle = describeMagicCircleGeometry('ar', 70, 2);
check(
  'createMagicCircle gera 2–4 anéis concêntricos com direções opostas, polígonos inscritos e glifos rúnicos',
  voidCircle.rings.length === 4 &&
    arCircle.rings.length === 2 &&
    voidCircle.rings[0].direction !== voidCircle.rings[1].direction &&
    voidCircle.polygonPaths.length >= 2 &&
    voidCircle.runeGlyphPaths.length >= 10 &&
    resolveIntensityFromHand('Royal Flush', true) === 'supreme' &&
    resolveIntensityFromHand('Flush', false) === 'high' &&
    resolveIntensityFromHand('Par', false) === 'low'
);
const testPool = new ParticlePool(32);
for (let i = 0; i < 50; i++) {
  testPool.spawn({
    x: i,
    y: i,
    vx: 1,
    vy: 1,
    size: 4,
    maxLife: 1,
    color: '#fff',
    shape: 'polygon',
    sides: 5
  });
}
check(
  'ParticlePool recicla objetos sem exceder a capacidade fixa (object pooling 60 FPS)',
  testPool.getCapacity() === 32 && testPool.activeCount() === 32
);
const twoScreenSplit = splitCutInPhrases('Dilúvio Primordial - Megatsunami');
const singleScreenSplit = splitCutInPhrases('COLAPSO ABSOLUTO');
check(
  'CutInOverlay divide feitiços com " - " em 2 telas pretas (invocação -> comando) e preserva tela única quando sem separador',
  twoScreenSplit.first === 'DILÚVIO PRIMORDIAL' &&
    twoScreenSplit.second === 'MEGATSUNAMI' &&
    singleScreenSplit.first === 'COLAPSO ABSOLUTO' &&
    singleScreenSplit.second === undefined
);
const testVfxEngine = new SpellVfxEngine();
const capturedCues: VfxCueName[] = [];
testVfxEngine.setReducedMotion(true);
await testVfxEngine.playSpellVfx({
  suit: 'vazio',
  intensity: 'supreme',
  cutInPhrase: 'Colapso Gravitacional - Aniquilar',
  onVfxCue: (cue) => capturedCues.push(cue)
});
check(
  'SpellVfxEngine dispara sequência completa de cues (cutInStart/impactFrame/charge/hit/end) e respeita reducedMotion',
  testVfxEngine.isReducedMotion() === true &&
    capturedCues.includes('cutInStart') &&
    capturedCues.includes('impactFrame') &&
    capturedCues.includes('charge') &&
    capturedCues.includes('hit') &&
    capturedCues.includes('end')
);

// 17. Persistência e migração de volumes independentes (geral, música, efeitos)
mockLocalStorage.clear();
saveUserPreferences({
  soundEnabled: true,
  musicEnabled: true,
  masterVolume: 1.5,
  sfxVolume: -0.2,
  musicVolume: 0.65,
  combatSpeed: 2,
  sortMode: 'suit'
});
const loadedPrefs = loadUserPreferences();
check(
  'loadUserPreferences persiste volumes e aplica clamp [0..1] + preserva sortMode/combatSpeed',
  loadedPrefs.masterVolume === 1 &&
    loadedPrefs.sfxVolume === 0 &&
    loadedPrefs.musicVolume === 0.65 &&
    loadedPrefs.soundEnabled === false &&
    loadedPrefs.musicEnabled === true &&
    loadedPrefs.combatSpeed === 2 &&
    loadedPrefs.sortMode === 'suit'
);

mockLocalStorage.clear();
mockLocalStorage.setItem(
  'card_from_fate_prefs_v1',
  JSON.stringify({ soundEnabled: false, musicEnabled: false, combatSpeed: 1 })
);
const migratedLegacyPrefs = loadUserPreferences();
check(
  'Migração legada converte soundEnabled:false e musicEnabled:false em volumes 0',
  migratedLegacyPrefs.masterVolume === 0 &&
    migratedLegacyPrefs.musicVolume === 0 &&
    migratedLegacyPrefs.soundEnabled === false &&
    migratedLegacyPrefs.musicEnabled === false
);

// 18. Sem música no Bazar + Itens 6, 7, 8, 10, 11 e 12 (Puzzles, Run Summary, Conquistas Steam)
check(
  'Bazar silencia completamente a música (resolveAdaptiveCombatMusicMode -> off)',
  resolveAdaptiveCombatMusicMode({
    inBattle: true,
    isBazarOpen: true,
    isMenuModalOpen: true,
    battleEndStatus: null,
    isJokerFormActive: true,
    comebackMusicActive: true,
    isLowHpOrResources: true,
    isBossEncounter: true
  }) === 'off'
);
check(
  'Música de Virada também ativa quando o adversário fica com menos de 25% da vida',
  resolveAdaptiveCombatMusicMode({
    inBattle: true,
    isMenuModalOpen: false,
    battleEndStatus: null,
    isJokerFormActive: false,
    comebackMusicActive: false,
    isEnemyLowHp: true,
    isLowHpOrResources: false,
    isBossEncounter: true
  }) === 'comeback'
);

const validFairyIdSet = new Set(FAIRIES.map((f) => f.id));
const validContractIdSet = new Set(CONTRACTS.map((c) => c.id));
const allPuzzlesIntegrityValid =
  ACADEMY_PUZZLES.length === 8 &&
  ACADEMY_PUZZLES.every(
    (p, idx) =>
      p.number === idx + 1 &&
      Boolean(getAcademyPuzzleById(p.id)) &&
      validGrimoireIds.has(p.grimoireId) &&
      p.fairyIds.every((fid) => validFairyIdSet.has(fid)) &&
      p.contractIds.every((cid) => validContractIdSet.has(cid)) &&
      p.hand.length >= 5 &&
      p.enemyHp > 0 &&
      p.spellsLeft >= 1
  );
check(
  'Desafios Táticos da Academia possuem 8 puzzles com Grimórios, Fadas e Contratos canônicos válidos',
  allPuzzlesIntegrityValid && PUZZLE_MASTER_TITLE === 'Estrategista da Academia'
);

mockLocalStorage.clear();
saveAccountState({
  mageXp: 400,
  mageRank: 'COMPLETO',
  equippedGrimoire: GRIMOIRES[0],
  grimoireInventory: [GRIMOIRES[0]],
  completedPuzzleIds: ['puzzle-01-fairy-order', 'puzzle-02-mirror-right']
});
const restoredPuzzleAcc = loadAccountState();
check(
  'Progresso de Desafios Táticos (completedPuzzleIds) persiste no localStorage',
  restoredPuzzleAcc.completedPuzzleIds?.length === 2 &&
    restoredPuzzleAcc.completedPuzzleIds.includes('puzzle-01-fairy-order')
);

const sampleSummaryText = buildShareableRunSummaryText({
  modeLabel: 'Expedição',
  locationLabel: 'Bosque Élfico',
  resultLabel: 'Vitória Épica',
  isVictory: true,
  grimoire: GRIMOIRES[0],
  fairies: FAIRIES.slice(0, 2),
  contracts: CONTRACTS.slice(0, 1),
  maxSingleHit: 12500,
  totalDamageDealt: 45000,
  handsPlayed: 7,
  mostPlayedHand: 'Flush',
  durationSec: 185,
  floorReached: 3
});
check(
  'RunSummaryCard gera texto compartilhável completo (Grimório, Maior Golpe, Fadas, Contratos, Duração)',
  sampleSummaryText.includes('CARD FROM FATE') &&
    sampleSummaryText.includes(GRIMOIRES[0].name) &&
    sampleSummaryText.includes(FAIRIES[0].name) &&
    sampleSummaryText.includes(CONTRACTS[0].name) &&
    sampleSummaryText.includes('03:05')
);

const uniqueSteamApiNames = new Set(ACHIEVEMENT_REGISTRY.map((a) => a.steamApiName));
const sampleSnap: AchievementSnapshot = {
  mageRank: 'COMPLETO',
  ownedGrimoireIds: GRIMOIRES.slice(0, 5).map((g) => g.id),
  clearedDungeonIds: [DUNGEONS[0].id],
  clearedTournamentDifficulties: ['facil'],
  discoveredMonsterIds: ['slime', 'goblin'],
  discoveredHandCategories: ['Par', 'Flush'],
  discoveredEasterEggs: ['egg-colosseum-banner'],
  completedMissionIds: ['clear-dungeon-raizes-facil'],
  tutorialCompletedStages: [1, 2, 3, 4],
  completedPuzzleIds: ACADEMY_PUZZLES.map((p) => p.id),
  careerStats: { ...DEFAULT_CAREER_STATS, maxSingleHit: 12000, totalEnemiesDefeated: 25, tournamentsWon: 1 }
};
const achSummary = getAchievementSummary(sampleSnap);
const unlockedViaBridge: string[] = [];
const syncedStats: Record<string, number> = {};
syncAchievementsToPlatform(achSummary, sampleSnap, {
  unlockAchievement: (api) => unlockedViaBridge.push(api),
  setStatInt: (k, v) => {
    syncedStats[k] = v;
  }
});
check(
  'Registro de Conquistas (Steam Ready) possui >= 20 conquistas com steamApiName único e sincroniza bridge corretamente',
  ACHIEVEMENT_REGISTRY.length >= 20 &&
    uniqueSteamApiNames.size === ACHIEVEMENT_REGISTRY.length &&
    achSummary.unlockedCount >= 5 &&
    unlockedViaBridge.length === achSummary.unlockedCount &&
    syncedStats.STAT_MAX_SINGLE_HIT === 12000
);

// 19. Raridades Bronze/Ouro/Platina/Diamante, 5 Torneios Temáticos (+ Lendas) e Missões de Velocidade Calibradas
const d0 = DUNGEONS[0].id;
check(
  'Bordas de fases concluídas seguem Bronze (0), Ouro (1), Platina (2) e Diamante (3 requisitos)',
  getExpeditionCompletionTier(d0, [], [], []).tier === null &&
    getExpeditionCompletionTier(d0, [d0], [], []).tier === 'bronze' &&
    getExpeditionCompletionTier(d0, [d0], [`no-fairies-${d0}`], []).tier === 'ouro' &&
    getExpeditionCompletionTier(d0, [d0], [`no-fairies-${d0}`, `low-hands-${d0}`], []).tier === 'platina' &&
    getExpeditionCompletionTier(d0, [d0], [`no-fairies-${d0}`, `no-contracts-${d0}`, `low-hands-${d0}`], []).tier === 'diamante'
);

const titleMeta = getTitleMetadata('Lenda Suprema do Torneio');
check(
  'Títulos e missões possuem raridade Bronze/Ouro/Platina/Diamante, emblema e descrição',
  titleMeta.tier === 'diamante' &&
    titleMeta.description.length > 10 &&
    Boolean(titleMeta.emblem) &&
    MISSIONS.every((m) => ['bronze', 'ouro', 'platina', 'diamante'].includes(getMissionPrestigeTier(m)))
);

const tourNames = TOURNAMENT_DIFFICULTIES.map((t) => t.label);
const legendsRoster = getTournamentRosterForDifficulty('supremo');
const legendNames = legendsRoster.roster.map((m) => m.name);
check(
  '5 Torneios nomeados (Estudantil -> Local -> Regional -> Mundial -> Lendas) com elenco lendário completo',
  tourNames[0] === 'Torneio Estudantil' &&
    tourNames[1] === 'Torneio Local' &&
    tourNames[2] === 'Torneio Regional' &&
    tourNames[3] === 'Torneio Mundial' &&
    tourNames[4] === 'Torneio das Lendas' &&
    legendsRoster.roster.length === 31 &&
    legendNames.includes('Kohn Zencard') &&
    legendNames.includes('Bia Noir') &&
    legendNames.includes('Alice Voltia') &&
    legendNames.includes('John Quartz') &&
    legendNames.includes('Kairo Sensen') &&
    legendNames.includes('Will Sensen')
);

check(
  'Missões de velocidade calibradas (1.35/1.50/1.65/2.00/2.30/2.70 mãos/rodada arredondando para cima)',
  computeSpeedMissionMaxHands(3, 'iniciante') === 13 &&
    computeSpeedMissionMaxHands(3, 'facil') === 14 &&
    computeSpeedMissionMaxHands(4, 'medio') === 20 &&
    computeSpeedMissionMaxHands(5, 'dificil') === 30 &&
    computeSpeedMissionMaxHands(5, 'expert') === 35 &&
    computeSpeedMissionMaxHands(6, 'supremo') === 49
);

// 20. 3 Slots de Conta independentes (estilo Balatro) + Reset isolado
setActiveSaveSlot(1);
saveMageProfile('Mago Slot 1', DEFAULT_MAGE_AVATAR, 1);
saveAccountState({ mageXp: 500, mageRank: 'COMPLETO', equippedGrimoire: GRIMOIRES[0], grimoireInventory: [GRIMOIRES[0]] }, 1);
saveMageProfile('Mago Slot 2', DEFAULT_MAGE_AVATAR, 2);
saveAccountState({ mageXp: 1500, mageRank: 'MESTRE', equippedGrimoire: GRIMOIRES[1], grimoireInventory: [GRIMOIRES[0], GRIMOIRES[1]] }, 2);
saveMageProfile('Mago Slot 3', DEFAULT_MAGE_AVATAR, 3);
saveAccountState({ mageXp: 3200, mageRank: 'SUPERIOR', equippedGrimoire: GRIMOIRES[2], grimoireInventory: [GRIMOIRES[0], GRIMOIRES[2]] }, 3);

resetSaveSlot(2);
const slotSummaries = getAllSaveSlotSummaries();
check(
  '3 Slots de Perfil são independentes e resetar o Slot 2 preserva Slots 1 e 3',
  getActiveSaveSlot() === 1 &&
    slotSummaries.length === 3 &&
    slotSummaries[0].name === 'Mago Slot 1' &&
    slotSummaries[0].mageRank === 'COMPLETO' &&
    slotSummaries[1].isEmpty === true &&
    slotSummaries[1].mageXp === 0 &&
    slotSummaries[2].name === 'Mago Slot 3' &&
    slotSummaries[2].mageRank === 'SUPERIOR'
);
setActiveSaveSlot(1);

// 21. Sentinela do Último Suspiro & Acrobata do Abismo ativam com handsLeft=1 (ex.: Desafio Tático / última mão)
const sentinela = getFairyById('fairy-96-ultimo-suspiro')!;
const acrobata = getFairyById('fairy-46-acrobata-audaz')!;
const testAce = ACADEMY_PUZZLES[3].hand[0];
const lastHandEval = evaluateFairyPipeline({
  cards: [testAce],
  scoringCards: [testAce],
  handCategory: 'Carta Alta',
  dominantSuit: 'F',
  deckTheme: 'elfico',
  playerFairies: [sentinela, acrobata],
  maxFairies: 5,
  discardsLeft: 0,
  handsLeft: 1,
  playerCoins: 0,
  heldCards: ACADEMY_PUZZLES[3].hand.slice(1),
  deckCards: [],
  handsPlayedInCombat: 0,
  handsPlayedInCurrentCombat: [],
  handsPlayedByCategory: {}
});
check(
  'Sentinela do Último Suspiro e Acrobata do Abismo ativam corretamente com handsLeft=1',
  lastHandEval.triggeredFairyIds.includes(sentinela.id) &&
    lastHandEval.triggeredFairyIds.includes(acrobata.id) &&
    lastHandEval.fairyDamage >= 120 &&
    lastHandEval.fairyBurst >= 25 &&
    lastHandEval.fairyXBurst >= 3
);

// 22. Dificuldades típicas dos grimórios nas expedições (Raro=Fácil, Épico=Médio, Lendário=Difícil, Único=Expert)
const expectedDiffByRarity: Record<string, string> = {
  rare: 'facil',
  epic: 'medio',
  legendary: 'dificil',
  unique: 'expert'
};
const grimoireMissions = MISSIONS.filter((m) => m.rewardGrimoireId && m.dungeonId);
const mismatchedGrimoireDiffs = grimoireMissions.filter((m) => {
  const g = GRIMOIRES.find((item) => item.id === m.rewardGrimoireId);
  const d = getDungeonById(m.dungeonId!);
  return !g || !d || expectedDiffByRarity[g.rarity] !== d.difficulty;
});
check(
  'Todos os 16 grimórios de expedição seguem Raro=Fácil, Épico=Médio, Lendário=Difícil e Único=Expert',
  grimoireMissions.length === 16 && mismatchedGrimoireDiffs.length === 0,
  mismatchedGrimoireDiffs.map((m) => `${m.id}->${m.rewardGrimoireId}`).join(', ')
);

// 23. Balanceamento Opção A: Eco Sombrio (+6 dano/carta), Shadow Joker (Execução +25% <40% HP), Light Joker (12% escudo + 5 burst) e Void Joker (6 burst + 8% escudo + Ceifa Abissal/+20% sem escudo)
const ecoSombraContract = CONTRACTS.find((c) => c.id === 'contract-eco-sombra');
const shadowPassives = getFormPassives('SHADOW JOKER');
const lightPassives = getFormPassives('LIGHT JOKER');
const voidPassives = getFormPassives('VOID JOKER');
check(
  'Pacto do Eco Sombrio adiciona +6 de Dano base por carta do Naipe Sombrio',
  ecoSombraContract?.action.type === 'positional_card_dmg_growth' &&
    ecoSombraContract?.action.targetSlot === 1 &&
    ecoSombraContract?.action.amount === 6
);
check(
  'Shadow Joker possui +10 Burst, Vampirismo com teto 12% e Execução (+25% abaixo de 40% HP)',
  shadowPassives.bonusBurstOnCast === 10 &&
    shadowPassives.lifestealRatio === 0.08 &&
    shadowPassives.lifestealMaxHpCapRatio === 0.12 &&
    shadowPassives.executeHpThreshold === 0.4 &&
    shadowPassives.executeBonusMultiplier === 1.25
);
check(
  'Light Joker concede 12% da Vida Máxima em Escudo e +5 de Burst base por feitiço',
  lightPassives.maxHpShieldRatioOnCast === 0.12 &&
    lightPassives.bonusBurstOnCast === 5 &&
    lightPassives.shieldToDamageRatio === 0 &&
    lightPassives.shieldReflectRatio === 0
);
check(
  'Void Joker concede +6 Burst, 8% da Vida Máxima em Escudo e Ceifa Abissal (+20% sem escudo)',
  voidPassives.bonusBurstOnCast === 6 &&
    voidPassives.maxHpShieldRatioOnCast === 0.08 &&
    voidPassives.shieldOnCast === 0 &&
    voidPassives.shatterEnemyShieldBeforeDamage === true &&
    voidPassives.unshieldedBonusMultiplier === 1.2
);

// 24. Itens 4, 5, 7, 9, 10, 11, 12: Eventos de Encruzilhada, Tags de Fadas, i18n PT/EN e Transferência de Slot CFF1
check(
  'Catálogo de Encruzilhadas possui >= 10 eventos com 3 escolhas cada e sorteio respeita exclusão',
  EXPEDITION_EVENTS.length >= 10 &&
    EXPEDITION_EVENTS.every((e) => e.choices.length === 3 && e.title.length > 0) &&
    pickRandomExpeditionEvent(EXPEDITION_EVENTS.slice(0, 9).map((e) => e.id)).id === EXPEDITION_EVENTS[9].id
);

const fairiesWithTags = FAIRIES.filter((f) => getFairyArchetypeTags(f).length > 0);
check(
  'Classificador de arquétipos de Fadas cobre >= 80% das fadas com tags canônicas',
  ALL_FAIRY_ARCHETYPE_TAGS.length >= 10 && fairiesWithTags.length >= Math.floor(FAIRIES.length * 0.8)
);

check(
  'Sistema bilíngue PT-BR / EN-US traduz chaves de UI e mãos de pôquer com interpolação',
  t('pt-BR', 'nav.profileSlot', { slot: 2 }) === 'PERFIL 2' &&
    t('en-US', 'nav.profileSlot', { slot: 2 }) === 'PROFILE 2' &&
    translateHandCategory('en-US', 'Sequência') === 'Straight' &&
    translateHandCategory('pt-BR', 'Sequência') === 'Sequência'
);

saveMageProfile('Viajante Mobile', DEFAULT_MAGE_AVATAR, 1);
saveAccountState({ mageXp: 900, mageRank: 'ESPECIALISTA', equippedGrimoire: GRIMOIRES[0], grimoireInventory: [GRIMOIRES[0]], hasSeenOnboarding: true }, 1);
const transferCode = exportSaveSlotCode(1);
resetSaveSlot(2);
const importCodeRes = importSaveSlotCode(transferCode, 2);
const slot2AfterImport = getAllSaveSlotSummaries()[1];
check(
  'Transferência de slot por código compacto CFF1 exporta e importa entre slots isolados',
  transferCode.startsWith('CFF1:') &&
    importCodeRes.ok === true &&
    slot2AfterImport.name === 'Viajante Mobile' &&
    slot2AfterImport.mageRank === 'ESPECIALISTA' &&
    slot2AfterImport.mageXp === 900
);

// 25. Itens 6, 8, 9, 10, 11, 12: Selos de Risco, Reações dos Chefes, Acessibilidade/3x Turbo, Háptico, OG/PWA e Tradução EN-US
check(
  'Selos de Risco possuem 4 modificadores com multiplicadores de XP, HP e preço coerentes',
  RISK_SEALS.length === 4 &&
    computeRiskXpBonusPct(['less_discard', 'tough_foes', 'costly_bazaar', 'blind_draw']) === 90 &&
    Math.abs(computeRiskXpMultiplier(['less_discard', 'tough_foes']) - 1.45) < 1e-6 &&
    computeRiskEnemyHpMultiplier(['tough_foes']) === 1.25 &&
    computeRiskPriceMultiplier(['costly_bazaar']) === 1.25
);

const kairoBanterPt = pickBossBanterLine('Kairo Sensen', 'joker_transform', 'pt-BR');
const kairoBanterEn = pickBossBanterLine('Kairo Sensen', 'joker_transform', 'en-US');
const genericBanterEn = pickBossBanterLine('Lorde Abissal', 'half_hp', 'en-US');
check(
  'Reações dinâmicas de Chefes retornam falas contextuais em PT-BR e EN-US',
  Boolean(kairoBanterPt && kairoBanterPt.length > 8) &&
    Boolean(kairoBanterEn && kairoBanterEn.length > 8) &&
    kairoBanterPt !== kairoBanterEn &&
    Boolean(genericBanterEn && genericBanterEn.length > 8)
);

saveUserPreferences({
  soundEnabled: true,
  musicEnabled: true,
  masterVolume: 0.9,
  sfxVolume: 0.8,
  musicVolume: 0.85,
  combatSpeed: 3,
  sortMode: 'rank',
  language: 'en-US',
  reducedMotion: true,
  batterySaver: true,
  colorblindSuits: true,
  hapticsEnabled: false
});
const loadedPrefsV2 = loadUserPreferences();
check(
  'Preferências de Acessibilidade e Velocidade 3x Turbo persistem no storage',
  loadedPrefsV2.combatSpeed === 3 &&
    loadedPrefsV2.reducedMotion === true &&
    loadedPrefsV2.batterySaver === true &&
    loadedPrefsV2.colorblindSuits === true &&
    loadedPrefsV2.hapticsEnabled === false
);

setHapticsEnabled(false);
const hapticsOffNoop = !isHapticsEnabled() && triggerHaptic('heavy') === false;
setHapticsEnabled(true);
const hapticsOnSafe = isHapticsEnabled() && triggerHaptic('cast') === false; // Node sem navigator.vibrate -> no-op seguro
check('Feedback tátil respeita toggle e executa no-op seguro fora de dispositivos móveis', hapticsOffNoop && hapticsOnSafe);

const translatedMechanic = translateGameMechanicText('en-US', 'Concede +10 de Dano e +2 de Burst por carta de Sombra.');
check(
  'Expansão EN-US traduz naipes, dificuldades, patamares e textos mecânicos',
  translateSuitName('en-US', 'V') === 'Void' &&
    translateDifficulty('en-US', 'dificil') === 'Hard' &&
    translateRankTitle('en-US', 'SUPERIOR', 'Mago Superior') === 'Superior Mage' &&
    /Damage/i.test(translatedMechanic) &&
    /Shadow/i.test(translatedMechanic)
);

// 26. Itens 1, 6, 11, 12: Desafio Diário (Seed Fixa), Clima Tático de Arena e Hall of Fame (Maior Golpe)
const dailyA = getDailyChallengeSpec('2026-12-26');
const dailyA2 = getDailyChallengeSpec('2026-12-26');
const dailyB = getDailyChallengeSpec('2026-12-28');
const seededDeck1 = seededShuffle(['A', 'K', 'Q', 'J', '10', '9', '8'], dailyA.seedNumber);
const seededDeck2 = seededShuffle(['A', 'K', 'Q', 'J', '10', '9', '8'], dailyA2.seedNumber);
const dailyScoreWin = computeDailyScore({
  floorsCleared: dailyA.dungeon.totalFloors,
  totalFloors: dailyA.dungeon.totalFloors,
  totalDamageDealt: 18500,
  maxHit: 4200,
  handsPlayed: 14,
  remainingHpRatio: 0.8,
  victory: true,
  riskSealsCount: dailyA.riskSeals.length
});
const dailySharePt = buildDailyShareText(
  dailyA,
  {
    dateKey: dailyA.dateKey,
    bestScore: dailyScoreWin,
    victory: true,
    maxHit: 4200,
    floorsCleared: dailyA.dungeon.totalFloors,
    handsPlayed: 14,
    grimoireId: dailyA.grimoire.id,
    dungeonId: dailyA.dungeon.id,
    updatedAtIso: '2026-12-26T17:00:00.000Z'
  },
  'pt-BR'
);
check(
  'Desafio Diário gera spec e embaralhamento 100% determinísticos para a mesma data + fim de semana com 2 selos',
  dailyA.seedNumber === dailyA2.seedNumber &&
    dailyA.grimoire.id === dailyA2.grimoire.id &&
    dailyA.dungeon.id === dailyA2.dungeon.id &&
    dailyA.startingFairy.id === dailyA2.startingFairy.id &&
    dailyA.isWeekendSpecial === true &&
    dailyA.riskSeals.length === 2 &&
    dailyB.isWeekendSpecial === false &&
    dailyB.riskSeals.length === 1 &&
    JSON.stringify(seededDeck1) === JSON.stringify(seededDeck2) &&
    dailyScoreWin >= 2000 &&
    dailySharePt.includes('#CardFromFateDaily')
);

const fireWeather = resolveArenaWeatherRule({
  primary: 'fire_embers',
  intensity: 1,
  accent: '#fb923c',
  secondaryAccent: '#f97316'
});
const sampleFireCard: Card = { id: 'wf1', suit: 'F', rank: 'A', value: 11, order: 14 };
const sampleWaterCard: Card = { id: 'ww1', suit: 'W', rank: 'K', value: 10, order: 13 };
const fireWeatherBonus = computeArenaWeatherSpellBonus(fireWeather, 'F', [sampleFireCard, sampleFireCard, sampleWaterCard]);
const runicWeatherBonus = computeArenaWeatherSpellBonus(ARENA_WEATHER_RULES.runes_arcane, 'V', [sampleFireCard]);
check(
  'Clima Tático de Arena cobre todos os 11 efeitos e aplica bônus/penalidades elementais corretamente',
  Object.keys(ARENA_WEATHER_RULES).length === 11 &&
    fireWeatherBonus.damageDelta === 12 &&
    fireWeatherBonus.triggered === true &&
    runicWeatherBonus.burstDelta === 2
);

const sampleBestHit = {
  damage: 98420,
  spellName: 'Gênesis - O Fim Absoluto',
  handCategory: 'Royal Flush' as const,
  dominantSuit: 'V' as const,
  cards: [
    { rank: 'A' as const, suit: 'V' as const, edition: 'poly' as const },
    { rank: 'K' as const, suit: 'V' as const, edition: 'holo' as const }
  ],
  form: 'VOID JOKER' as const,
  grimoireName: 'Grimório do Vazio de Kohn',
  fairyNames: ['Fada Singularidade'],
  enemyName: 'Kairo Sensen',
  recordedAtIso: '2026-12-26T17:10:00.000Z'
};
saveAccountState({
  mageXp: 1200,
  mageRank: 'MESTRE',
  equippedGrimoire: GRIMOIRES[0],
  grimoireInventory: [GRIMOIRES[0]],
  careerStats: { ...DEFAULT_CAREER_STATS, maxSingleHit: 98420, bestHitRecord: sampleBestHit },
  dailyChallengeRecords: {
    '2026-12-26': {
      dateKey: '2026-12-26',
      bestScore: dailyScoreWin,
      victory: true,
      maxHit: 4200,
      floorsCleared: dailyA.dungeon.totalFloors,
      handsPlayed: 14,
      grimoireId: dailyA.grimoire.id,
      dungeonId: dailyA.dungeon.id,
      updatedAtIso: '2026-12-26T17:10:00.000Z'
    }
  }
});
const reloadedHall = loadAccountState();
const bestHitShareEn = buildBestHitShareText(sampleBestHit, 'en-US');
check(
  'Hall of Fame (BestHitRecord) e DailyChallengeRecords persistem no storage e geram cartão compartilhável',
  reloadedHall.careerStats?.bestHitRecord?.damage === 98420 &&
    reloadedHall.careerStats?.bestHitRecord?.enemyName === 'Kairo Sensen' &&
    reloadedHall.dailyChallengeRecords?.['2026-12-26']?.bestScore === dailyScoreWin &&
    bestHitShareEn.includes('Royal Flush') &&
    bestHitShareEn.includes('Kairo Sensen')
);

// Auditoria de Regressão: Holograma Místico, Fada Única no Bazar e SKILL.md de Masmorras
const holoBase = getFairyById('fairy-35-holograma-ancestral');
const holoScaled = holoBase ? applyHologramOnCombatWin(applyHologramOnCombatWin([holoBase])) : [];
check(
  'Holograma Místico escala +X0.15 Burst por combate vencido',
  holoScaled.length === 1 && Number((holoScaled[0].accumulatedXBurst || 0).toFixed(2)) === 1.3
);

const origRand = Math.random;
Math.random = () => 0.999;
const rolledUnique = rollShopFairy(FAIRIES);
Math.random = origRand;
check(
  'Bazar consegue sortear a fada única Fada do Caos Final (rarity=unique)',
  rolledUnique?.id === 'fairy-70-caos-final' && rolledUnique.rarity === 'unique'
);

const validDimensions = new Set(['humana', 'vazio', 'espiritual']);
const validForms = new Set(['Humanoide', 'Monstro', 'Fera']);
const validPowers = new Set([
  'Mago',
  'Manipulador',
  'Criador',
  'Alquimista',
  'Não-usuário',
  'Lutador',
  'Assassino',
  'Bárbaro',
  'Monstro'
]);
const dungeonSkillViolations: string[] = [];
for (const d of DUNGEONS) {
  for (const fl of d.floors) {
    const m = fl.monster;
    if (!validDimensions.has(m.dimension)) dungeonSkillViolations.push(`${d.id}:dim=${m.dimension}`);
    if (!validForms.has(m.beingForm)) dungeonSkillViolations.push(`${d.id}:form=${m.beingForm}`);
    if (!validPowers.has(m.beingPower)) dungeonSkillViolations.push(`${d.id}:power=${m.beingPower}`);
    if (m.name.toLowerCase().includes('observador') && (fl.floorNumber < 2 || m.floorRole !== 'boss')) {
      dungeonSkillViolations.push(`${d.id}:observer-floor=${fl.floorNumber}`);
    }
  }
}
const clearedSim = new Set<string>();
let progressMade = true;
while (progressMade) {
  progressMade = false;
  for (const d of DUNGEONS) {
    if (clearedSim.has(d.id)) continue;
    if (isDungeonUnlocked(d, Array.from(clearedSim), 'SUPERIOR').unlocked) {
      clearedSim.add(d.id);
      progressMade = true;
    }
  }
}
check(
  'Todas as 31 masmorras obedecem a SKILL.md (dimensões, formas, poderes, Observadores e alcançabilidade)',
  dungeonSkillViolations.length === 0 && clearedSim.size === DUNGEONS.length,
  dungeonSkillViolations.join(', ')
);

if (failures > 0) {
  console.error(`\nTotal de falhas: ${failures}`);
  process.exit(1);
}
console.log('\nTodas as verificações passaram com sucesso!');
