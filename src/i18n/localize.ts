import type {
  ContractItem,
  DungeonDefinition,
  DungeonMonster,
  Enemy,
  FairyItem,
  GrimoireItem,
  Spell
} from '../types';
import type { MissionDefinition } from '../data/missions';
import type { AchievementDefinition } from '../data/achievementRegistry';
import type { ExpeditionEventDef } from '../data/expeditionEvents';
import type { RiskSealDef } from '../data/riskSeals';
import type { ArenaWeatherRule } from '../data/arenaWeather';
import type { TournamentDifficultyInfo } from '../data/tournamentMages';
import type { AcademyPuzzleDef } from '../data/academyPuzzles';
import type { BossDialogueEntry } from '../data/bossDialogues';
import type { LuckDuckDialogueEntry } from '../data/tournamentNarration';
import type { AppLanguage, LocalePack } from './types';
import { getLoadedLocalePack } from './localeLoader';

function pickPack(lang: AppLanguage): LocalePack | null {
  if (lang === 'pt-BR') return null;
  return getLoadedLocalePack(lang) ?? getLoadedLocalePack('en-US');
}

function normalizeMonsterKey(id: string): string {
  return id.replace(/-(facil|medio|dificil|expert|supremo)$/, '');
}

export function localizeFairy(
  lang: AppLanguage,
  fairy: FairyItem
): { name: string; title: string; description: string; lore: string } {
  const entry = pickPack(lang)?.gameplay.fairies[fairy.id];
  if (!entry) {
    return {
      name: fairy.name,
      title: fairy.title,
      description: fairy.description,
      lore: fairy.lore
    };
  }
  return {
    name: entry.name || fairy.name,
    title: entry.title || fairy.title,
    description: entry.description || fairy.description,
    lore: entry.lore || fairy.lore
  };
}

export function localizeGrimoire(
  lang: AppLanguage,
  grimoire: GrimoireItem
): { name: string; material: string; description: string; lore: string } {
  const entry = pickPack(lang)?.gameplay.grimoires[grimoire.id];
  if (!entry) {
    return {
      name: grimoire.name,
      material: grimoire.material,
      description: grimoire.description,
      lore: grimoire.lore
    };
  }
  return {
    name: entry.name || grimoire.name,
    material: entry.material || grimoire.material,
    description: entry.description || grimoire.description,
    lore: entry.lore || grimoire.lore
  };
}

export function localizeContract(
  lang: AppLanguage,
  contract: ContractItem
): { name: string; description: string; lore: string } {
  const entry = pickPack(lang)?.gameplay.contracts[contract.id];
  if (!entry) {
    return {
      name: contract.name,
      description: contract.description,
      lore: contract.lore
    };
  }
  return {
    name: entry.name || contract.name,
    description: entry.description || contract.description,
    lore: entry.lore || contract.lore
  };
}

export function localizeSpell(lang: AppLanguage, spell: Spell): Spell {
  const entry = pickPack(lang)?.gameplay.spells[String(spell.id)];
  if (!entry) return spell;
  return {
    ...spell,
    name: entry.name || spell.name,
    cards: entry.cards || spell.cards
  };
}

export function localizeDungeon(lang: AppLanguage, dungeon: DungeonDefinition): DungeonDefinition {
  const entry = pickPack(lang)?.world.dungeons[dungeon.id];
  if (!entry) return dungeon;

  return {
    ...dungeon,
    name: entry.name || dungeon.name,
    subtitle: entry.subtitle || dungeon.subtitle,
    theme: entry.theme || dungeon.theme,
    location: entry.location || dungeon.location,
    description: entry.description || dungeon.description,
    difficultyLabel: entry.difficultyLabel || dungeon.difficultyLabel,
    unlockRequirement: dungeon.unlockRequirement
      ? {
          ...dungeon.unlockRequirement,
          description: entry.unlockDescription || dungeon.unlockRequirement.description
        }
      : undefined,
    completionReward: {
      ...dungeon.completionReward,
      title: entry.rewardTitle || dungeon.completionReward.title
    },
    floors: dungeon.floors.map((fl, idx) => {
      const fEntry = entry.floors[idx];
      if (!fEntry) return fl;
      return {
        ...fl,
        name: fEntry.name || fl.name,
        description: fEntry.description || fl.description,
        monster: {
          ...fl.monster,
          name: fEntry.monster.name || fl.monster.name,
          title: fEntry.monster.title || fl.monster.title,
          roleLabel: fEntry.monster.roleLabel || fl.monster.roleLabel,
          loreDescription: fEntry.monster.loreDescription || fl.monster.loreDescription,
          dialogue: fEntry.monster.dialogue || fl.monster.dialogue,
          currentIntent: {
            ...fl.monster.currentIntent,
            name: fEntry.monster.intentName || fl.monster.currentIntent.name,
            description: fEntry.monster.intentDescription || fl.monster.currentIntent.description
          }
        }
      };
    })
  };
}

/**
 * Localiza um inimigo/monstro em combate ou no Bestiário buscando no catálogo localizado de masmorras.
 */
export function localizeMonster<T extends Enemy | DungeonMonster>(lang: AppLanguage, monster: T): T {
  const pack = pickPack(lang);
  if (!pack) return monster;
  const normId = normalizeMonsterKey(monster.id);

  for (const dEntry of Object.values(pack.world.dungeons)) {
    for (const fl of dEntry.floors) {
      // Mapeamento por nome original não é necessário quando o monstro já vem de localizeDungeon,
      // mas para inimigos em combate ativo buscamos via tabela auxiliar se disponível.
      if (fl.monster.name === monster.name) return monster;
    }
  }
  const direct = (pack.world as { monstersById?: Record<string, {
    name?: string;
    title?: string;
    roleLabel?: string;
    loreDescription?: string;
    dialogue?: string;
    intentName?: string;
    intentDescription?: string;
  }> }).monstersById;
  const found = direct?.[monster.id] || direct?.[normId];
  if (!found) return monster;

  return {
    ...monster,
    name: found.name || monster.name,
    title: found.title || monster.title,
    dialogue: found.dialogue || monster.dialogue,
    ...(found.roleLabel ? { roleLabel: found.roleLabel } : {}),
    ...(found.loreDescription ? { loreDescription: found.loreDescription } : {}),
    currentIntent: {
      ...monster.currentIntent,
      name: found.intentName || monster.currentIntent.name,
      description: found.intentDescription || monster.currentIntent.description
    }
  };
}

export function localizeMission(
  lang: AppLanguage,
  mission: MissionDefinition
): { title: string; description: string } {
  const pack = pickPack(lang);
  if (!pack) return { title: mission.title, description: mission.description };
  const entry = pack.world.missions[mission.id];
  if (entry) {
    return {
      title: entry.title || mission.title,
      description: entry.description || mission.description
    };
  }
  // Templates dinâmicos para as 124 missões geradas por expedição (clear / no-fairies / no-contracts / low-hands)
  const tpl = pack.world.missionTemplates;
  if (tpl && mission.dungeonId) {
    const dEntry = pack.world.dungeons[mission.dungeonId];
    const dName = dEntry?.name || mission.dungeonId;
    const fill = (s: string) =>
      s
        .replace(/\{dungeon\}/g, dName)
        .replace(/\{hands\}/g, String(mission.maxHandsAllowed ?? 0));
    if (mission.id.startsWith('clear-')) {
      return { title: fill(tpl.clearTitle), description: fill(tpl.clearDesc) };
    }
    if (mission.id.startsWith('no-fairies-')) {
      return { title: fill(tpl.noFairiesTitle), description: fill(tpl.noFairiesDesc) };
    }
    if (mission.id.startsWith('no-contracts-')) {
      if (mission.requiresNoJoker && tpl.noJokerTitle && tpl.noJokerDesc) {
        return { title: fill(tpl.noJokerTitle), description: fill(tpl.noJokerDesc) };
      }
      return { title: fill(tpl.noContractsTitle), description: fill(tpl.noContractsDesc) };
    }
    if (mission.id.startsWith('low-hands-')) {
      return { title: fill(tpl.lowHandsTitle), description: fill(tpl.lowHandsDesc) };
    }
  }
  return { title: mission.title, description: mission.description };
}

export function localizeAchievement(
  lang: AppLanguage,
  def: AchievementDefinition
): { title: string; description: string } {
  const entry = pickPack(lang)?.world.achievements[def.id];
  if (!entry) return { title: def.title, description: def.description };
  return {
    title: entry.title || def.title,
    description: entry.description || def.description
  };
}

export function localizeTitle(
  lang: AppLanguage,
  ptTitle: string,
  fallbackDescription = ''
): { label: string; description: string } {
  const entry = pickPack(lang)?.world.titles[ptTitle];
  if (!entry) return { label: ptTitle, description: fallbackDescription };
  return {
    label: entry.label || ptTitle,
    description: entry.description || fallbackDescription
  };
}

export function localizeEvent(lang: AppLanguage, event: ExpeditionEventDef): ExpeditionEventDef {
  const entry = pickPack(lang)?.world.events[event.id];
  if (!entry) return event;
  return {
    ...event,
    title: entry.title || event.title,
    subtitle: entry.subtitle || event.subtitle,
    narration: entry.narration || event.narration,
    choices: event.choices.map((ch, idx) => ({
      ...ch,
      label: entry.choices[idx]?.label || ch.label,
      effectText: entry.choices[idx]?.effectText || ch.effectText
    })) as ExpeditionEventDef['choices']
  };
}

export function localizeRiskSeal(
  lang: AppLanguage,
  seal: RiskSealDef
): { name: string; description: string } {
  if (lang === 'pt-BR') return { name: seal.namePt, description: seal.descPt };
  const entry = pickPack(lang)?.gameplay.riskSeals[seal.id];
  if (!entry) return { name: seal.nameEn, description: seal.descEn };
  return {
    name: entry.name || seal.nameEn,
    description: entry.description || seal.descEn
  };
}

export function localizeArenaWeather(
  lang: AppLanguage,
  weather: ArenaWeatherRule
): { name: string; summary: string } {
  if (lang === 'pt-BR') return { name: weather.namePt, summary: weather.shortRulePt };
  const entry = pickPack(lang)?.gameplay.arenaWeather[weather.effect];
  if (!entry) return { name: weather.nameEn, summary: weather.shortRuleEn };
  return {
    name: entry.name || weather.nameEn,
    summary: entry.summary || weather.shortRuleEn
  };
}

export function localizeTournamentDifficulty(
  lang: AppLanguage,
  info: TournamentDifficultyInfo
): TournamentDifficultyInfo {
  const entry = pickPack(lang)?.world.tournaments[info.id];
  if (!entry) return info;
  return {
    ...info,
    label: entry.label || info.label,
    rewardTitle: entry.rewardTitle || info.rewardTitle,
    description: entry.description || info.description,
    rewardSkinName: entry.rewardSkinName || info.rewardSkinName
  };
}

export function localizePuzzle(lang: AppLanguage, puzzle: AcademyPuzzleDef): AcademyPuzzleDef {
  const entry = pickPack(lang)?.narrative.puzzles[puzzle.id];
  if (!entry) return puzzle;
  return {
    ...puzzle,
    title: entry.title || puzzle.title,
    objective: entry.objective || puzzle.objective,
    hint: entry.hint || puzzle.hint,
    solutionSummary: entry.solutionSummary || puzzle.solutionSummary,
    enemyName: entry.enemyName || puzzle.enemyName
  };
}

export function localizeBossDialogue(
  lang: AppLanguage,
  entry: BossDialogueEntry,
  dialogueKey?: string
): BossDialogueEntry {
  const pack = pickPack(lang);
  if (!pack || !dialogueKey) return entry;
  const loc = pack.narrative.bossDialogues[dialogueKey];
  if (!loc) return entry;
  return {
    ...entry,
    speakerTitle: loc.speakerTitle || entry.speakerTitle,
    lines: entry.lines.map((line, idx) => loc.lines[idx] || line)
  };
}

export function localizeLuckDuck(
  lang: AppLanguage,
  entry: LuckDuckDialogueEntry
): LuckDuckDialogueEntry {
  const loc = pickPack(lang)?.narrative.luckDuck[entry.id];
  if (!loc) return entry;
  return {
    ...entry,
    lines: entry.lines.map((line, idx) => ({
      ...line,
      text: loc[idx] || line.text
    }))
  };
}
