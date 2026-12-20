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
import { MISSIONS } from '../src/data/missions';
import { spells } from '../src/data/combos';
import {
  TOURNAMENT_DIFFICULTIES,
  TOURNAMENT_DIFFICULTY_ORDER,
  TOURNAMENT_ROUND_NAMES
} from '../src/data/tournamentMages';
import { resolveBossIntroDialogue } from '../src/data/bossDialogues';
import { findSpellForCards } from '../src/utils/deck';
import {
  generateEndlessEncounter,
  generateTournamentOpponent,
  generateTournamentSpellIntent,
  isTournamentDifficultyUnlocked,
  isTournamentUnlocked
} from '../src/utils/gameModesEngine';
import { isCardSkinUnlocked } from '../src/utils/equipmentStyle';
import {
  SAVE_SCHEMA_VERSION,
  exportUserDataJson,
  importUserDataJson,
  loadAccountState,
  saveAccountState
} from '../src/utils/storage';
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
  manaGems: 321,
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
  activeCardSkin: 'classic'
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

// 4. Torneio de Magia (5 dificuldades × 6 rodadas = 30 duelos)
let tourAllValid = true;
let tourDetail = '';
for (const diff of TOURNAMENT_DIFFICULTY_ORDER) {
  const seenNames = new Set<string>();
  for (let round = 1; round <= 6; round++) {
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
    if (round === 6) {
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
check(`Torneio (${TOURNAMENT_DIFFICULTIES.length} dificuldades × 6 rodadas = 30 duelos) válido`, tourAllValid, tourDetail);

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

if (failures > 0) {
  console.error(`\nTotal de falhas: ${failures}`);
  process.exit(1);
}
console.log('\nTodas as verificações passaram com sucesso!');
