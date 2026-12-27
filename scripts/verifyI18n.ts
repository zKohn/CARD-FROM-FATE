import fs from 'node:fs';
import path from 'node:path';
import type {
  AppLanguage,
  GameplayLocaleData,
  NarrativeLocaleData,
  UiLocaleData,
  WorldLocaleData
} from '../src/i18n/types';
import { PT_UI_STRINGS } from '../src/i18n/translations';
import { FAIRIES_CATALOG } from '../src/data/fairies';
import { GRIMOIRES, CONTRACTS } from '../src/data/equipment';
import { spells } from '../src/data/combos';
import { RISK_SEALS } from '../src/data/riskSeals';
import { ARENA_WEATHER_RULES } from '../src/data/arenaWeather';
import { DUNGEONS } from '../src/data/dungeons';
import { MISSIONS } from '../src/data/missions';
import { ACHIEVEMENT_REGISTRY } from '../src/data/achievementRegistry';
import { getAllCatalogTitles } from '../src/utils/tierRarity';
import { TOURNAMENT_DIFFICULTIES } from '../src/data/tournamentMages';
import { EXPEDITION_EVENTS } from '../src/data/expeditionEvents';
import { ACADEMY_PUZZLES } from '../src/data/academyPuzzles';

const EXTERNAL_LOCALES: Exclude<AppLanguage, 'pt-BR'>[] = ['en-US', 'es-ES', 'zh-TW', 'ja-JP'];
const LOCALES_ROOT = path.resolve(process.cwd(), 'src/i18n/locales');

function extractPlaceholders(str: string): string[] {
  const matches = str.match(/\{[a-zA-Z0-9_]+\}/g);
  return matches ? [...new Set(matches)].sort() : [];
}

function readJson<T>(filePath: string): T {
  const raw = fs.readFileSync(filePath, 'utf8');
  return JSON.parse(raw) as T;
}

const errors: string[] = [];
const nonAutoMissions = MISSIONS.filter(
  (m) =>
    !(
      m.dungeonId &&
      (m.id.startsWith('clear-') ||
        m.id.startsWith('no-fairies-') ||
        m.id.startsWith('no-contracts-') ||
        m.id.startsWith('low-hands-'))
    )
);
const catalogTitles = getAllCatalogTitles();

for (const lang of EXTERNAL_LOCALES) {
  const dir = path.join(LOCALES_ROOT, lang);
  const ui = readJson<UiLocaleData>(path.join(dir, 'ui.json'));
  const gameplay = readJson<GameplayLocaleData>(path.join(dir, 'gameplay.json'));
  const world = readJson<WorldLocaleData>(path.join(dir, 'world.json'));
  const narrative = readJson<NarrativeLocaleData>(path.join(dir, 'narrative.json'));

  // 1. UI Strings & placeholders + lookup dictionaries
  for (const [key, ptVal] of Object.entries(PT_UI_STRINGS)) {
    const val = ui.strings?.[key];
    if (!val || !val.trim()) {
      errors.push(`[${lang}] Missing/empty ui key: ${key}`);
      continue;
    }
    const ptPh = extractPlaceholders(ptVal);
    const locPh = extractPlaceholders(val);
    if (ptPh.join(',') !== locPh.join(',')) {
      errors.push(`[${lang}] Placeholder mismatch on ui.${key}: expected [${ptPh.join(', ')}], got [${locPh.join(', ')}]`);
    }
  }
  for (const dictKey of [
    'suits',
    'handCategories',
    'ranks',
    'difficulties',
    'rarities',
    'deckThemes',
    'dimensions',
    'beingForms',
    'beingPowers'
  ] as const) {
    const dict = ui[dictKey];
    if (!dict || Object.keys(dict).length === 0) {
      errors.push(`[${lang}] Missing/empty ui dictionary: ${dictKey}`);
    }
  }

  // 2. Fairies (97)
  for (const f of FAIRIES_CATALOG) {
    const entry = gameplay.fairies[f.id];
    if (!entry || !entry.name?.trim() || !entry.description?.trim()) {
      errors.push(`[${lang}] Missing/incomplete fairy: ${f.id}`);
    }
  }

  // 3. Grimoires (17)
  for (const g of GRIMOIRES) {
    const entry = gameplay.grimoires[g.id];
    if (!entry || !entry.name?.trim() || !entry.description?.trim()) {
      errors.push(`[${lang}] Missing/incomplete grimoire: ${g.id}`);
    }
  }

  // 4. Contracts (39)
  for (const c of CONTRACTS) {
    const entry = gameplay.contracts[c.id];
    if (!entry || !entry.name?.trim() || !entry.description?.trim()) {
      errors.push(`[${lang}] Missing/incomplete contract: ${c.id}`);
    }
  }

  // 5. Spells (74)
  for (const s of spells) {
    const entry = gameplay.spells[String(s.id)];
    if (!entry || !entry.name?.trim() || !entry.cards?.trim()) {
      errors.push(`[${lang}] Missing/incomplete spell: ${s.id}`);
    }
  }

  // 6. Risk Seals (4) & Arena Weather (11)
  for (const r of RISK_SEALS) {
    const entry = gameplay.riskSeals[r.id];
    if (!entry || !entry.name?.trim() || !entry.description?.trim()) {
      errors.push(`[${lang}] Missing/incomplete riskSeal: ${r.id}`);
    }
  }
  for (const w of Object.values(ARENA_WEATHER_RULES)) {
    const entry = gameplay.arenaWeather[w.effect];
    if (!entry || !entry.name?.trim() || !entry.summary?.trim()) {
      errors.push(`[${lang}] Missing/incomplete arenaWeather: ${w.effect}`);
    }
  }

  // 7. Dungeons (31) & Floor counts
  for (const d of DUNGEONS) {
    const entry = world.dungeons[d.id];
    if (!entry || !entry.name?.trim() || !entry.description?.trim()) {
      errors.push(`[${lang}] Missing/incomplete dungeon: ${d.id}`);
      continue;
    }
    if (entry.floors.length !== d.floors.length) {
      errors.push(
        `[${lang}] Floor count mismatch on dungeon ${d.id}: expected ${d.floors.length}, got ${entry.floors.length}`
      );
    }
  }

  // 8. Missions (48 fixed + 4 templates)
  for (const m of nonAutoMissions) {
    const entry = world.missions[m.id];
    if (!entry || !entry.title?.trim() || !entry.description?.trim()) {
      errors.push(`[${lang}] Missing/incomplete mission: ${m.id}`);
    }
  }
  const tpl = world.missionTemplates;
  if (!tpl) {
    errors.push(`[${lang}] Missing missionTemplates`);
  } else {
    const checks: Array<[keyof NonNullable<WorldLocaleData['missionTemplates']>, string[]]> = [
      ['clearTitle', ['{dungeon}']],
      ['clearDesc', ['{dungeon}']],
      ['noFairiesTitle', ['{dungeon}']],
      ['noFairiesDesc', ['{dungeon}']],
      ['noContractsTitle', ['{dungeon}']],
      ['noContractsDesc', ['{dungeon}']],
      ['lowHandsTitle', ['{dungeon}']],
      ['lowHandsDesc', ['{dungeon}', '{hands}']]
    ];
    for (const [k, expected] of checks) {
      const val = tpl[k];
      if (!val || !val.trim()) {
        errors.push(`[${lang}] Missing missionTemplates.${k}`);
      } else {
        const ph = extractPlaceholders(val);
        if (ph.join(',') !== [...expected].sort().join(',')) {
          errors.push(`[${lang}] Placeholder mismatch on missionTemplates.${k}: expected [${expected.join(', ')}], got [${ph.join(', ')}]`);
        }
      }
    }
  }

  // 9. Achievements (24) & Titles (52)
  for (const a of ACHIEVEMENT_REGISTRY) {
    const entry = world.achievements[a.id];
    if (!entry || !entry.title?.trim() || !entry.description?.trim()) {
      errors.push(`[${lang}] Missing/incomplete achievement: ${a.id}`);
    }
  }
  for (const t of catalogTitles) {
    const entry = world.titles[t.title];
    if (!entry || !entry.label?.trim() || !entry.description?.trim()) {
      errors.push(`[${lang}] Missing/incomplete title: ${t.title}`);
    }
  }

  // 10. Tournaments (5), Events (10), Puzzles (8)
  for (const td of TOURNAMENT_DIFFICULTIES) {
    const entry = world.tournaments[td.id];
    if (!entry || !entry.label?.trim() || !entry.rewardTitle?.trim() || !entry.description?.trim()) {
      errors.push(`[${lang}] Missing/incomplete tournament: ${td.id}`);
    }
  }
  for (const ev of EXPEDITION_EVENTS) {
    const entry = world.events[ev.id];
    if (!entry || !entry.title?.trim() || !entry.narration?.trim() || entry.choices.length !== ev.choices.length) {
      errors.push(`[${lang}] Missing/incomplete event: ${ev.id}`);
    }
  }
  for (const pz of ACADEMY_PUZZLES) {
    const entry = narrative.puzzles[pz.id];
    if (!entry || !entry.title?.trim() || !entry.objective?.trim() || !entry.hint?.trim()) {
      errors.push(`[${lang}] Missing/incomplete puzzle: ${pz.id}`);
    }
  }
}

if (errors.length > 0) {
  console.error(`❌ i18n verification failed with ${errors.length} error(s):`);
  for (const err of errors.slice(0, 40)) {
    console.error(`  - ${err}`);
  }
  if (errors.length > 40) console.error(`  ... and ${errors.length - 40} more`);
  process.exit(1);
}

console.log(
  `✅ i18n verified 100% across all ${EXTERNAL_LOCALES.length} external locales (${EXTERNAL_LOCALES.join(', ')}) + canonical pt-BR:`
);
console.log(
  `   UI=${Object.keys(PT_UI_STRINGS).length} | Fairies=${FAIRIES_CATALOG.length} | Grimoires=${GRIMOIRES.length} | Contracts=${CONTRACTS.length} | Spells=${spells.length} | RiskSeals=${RISK_SEALS.length} | Weather=${Object.keys(ARENA_WEATHER_RULES).length}`
);
console.log(
  `   Dungeons=${DUNGEONS.length} | Missions=${MISSIONS.length} (${nonAutoMissions.length} fixed + 4 templates) | Achievements=${ACHIEVEMENT_REGISTRY.length} | Titles=${catalogTitles.length} | Tournaments=${TOURNAMENT_DIFFICULTIES.length} | Events=${EXPEDITION_EVENTS.length} | Puzzles=${ACADEMY_PUZZLES.length}`
);
