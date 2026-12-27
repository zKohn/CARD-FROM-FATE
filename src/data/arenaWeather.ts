// Clima Tático de Arena (Buffs Elementais por Ambiente) — Card From Fate
// Conecta o clima atmosférico de cada andar diretamente às decisões táticas de combate.

import { Card, CardSuit } from '../types';
import { FloorWeatherProfile, WeatherEffectType } from './expeditionScenes';
import type { AppLanguage } from '../i18n/translations';
import { localizeArenaWeather } from '../i18n/localize';

export interface ArenaWeatherRule {
  effect: WeatherEffectType;
  namePt: string;
  nameEn: string;
  shortRulePt: string;
  shortRuleEn: string;
  accentSuit: CardSuit;
  accentClass: string;
  // Efeitos mecânicos claros e balanceados
  bonusDamagePerCardSuit?: Partial<Record<CardSuit, number>>;
  penaltyDamagePerCardSuit?: Partial<Record<CardSuit, number>>;
  bonusBurstOnDominantSuit?: Partial<Record<CardSuit, number>>;
  globalBurstBonus?: number;
  bonusShieldOnDominantSuit?: Partial<Record<CardSuit, number>>;
  bonusHealOnDominantSuit?: Partial<Record<CardSuit, number>>;
}

export const ARENA_WEATHER_RULES: Record<WeatherEffectType, ArenaWeatherRule> = {
  fire_embers: {
    effect: 'fire_embers',
    namePt: 'Brasas Vulcânicas',
    nameEn: 'Volcanic Embers',
    shortRulePt: 'Cartas de Fogo +8 Dano • Água -4 Dano',
    shortRuleEn: 'Fire cards +8 DMG • Water -4 DMG',
    accentSuit: 'F',
    accentClass: 'border-orange-400/80 bg-orange-950/75 text-orange-200',
    bonusDamagePerCardSuit: { F: 8 },
    penaltyDamagePerCardSuit: { W: 4 }
  },
  rain_storm: {
    effect: 'rain_storm',
    namePt: 'Tempestade Torrencial',
    nameEn: 'Torrential Storm',
    shortRulePt: 'Cartas de Água +8 Dano • Fogo -4 Dano',
    shortRuleEn: 'Water cards +8 DMG • Fire -4 DMG',
    accentSuit: 'W',
    accentClass: 'border-sky-400/80 bg-sky-950/75 text-sky-200',
    bonusDamagePerCardSuit: { W: 8 },
    penaltyDamagePerCardSuit: { F: 4 }
  },
  water_falls: {
    effect: 'water_falls',
    namePt: 'Cascatas Místicas',
    nameEn: 'Mystic Falls',
    shortRulePt: 'Feitiços de Água concedem +14 Escudo',
    shortRuleEn: 'Water spells grant +14 Shield',
    accentSuit: 'W',
    accentClass: 'border-cyan-400/80 bg-cyan-950/75 text-cyan-200',
    bonusShieldOnDominantSuit: { W: 14 }
  },
  underwater: {
    effect: 'underwater',
    namePt: 'Pressão Abissal',
    nameEn: 'Abyssal Pressure',
    shortRulePt: 'Água +6 Dano/carta • Feitiços de Ar +2 Burst',
    shortRuleEn: 'Water +6 DMG/card • Air spells +2 Burst',
    accentSuit: 'W',
    accentClass: 'border-blue-400/80 bg-blue-950/75 text-blue-200',
    bonusDamagePerCardSuit: { W: 6 },
    bonusBurstOnDominantSuit: { A: 2 }
  },
  sand_wind: {
    effect: 'sand_wind',
    namePt: 'Tempestade de Areia',
    nameEn: 'Sandstorm',
    shortRulePt: 'Cartas de Terra +8 Dano • Ar +6 Dano',
    shortRuleEn: 'Earth cards +8 DMG • Air +6 DMG',
    accentSuit: 'E',
    accentClass: 'border-amber-400/80 bg-amber-950/75 text-amber-200',
    bonusDamagePerCardSuit: { E: 8, A: 6 }
  },
  wind_leaves: {
    effect: 'wind_leaves',
    namePt: 'Brisa da Floresta',
    nameEn: 'Forest Gale',
    shortRulePt: 'Ar +8 Dano/carta • Feitiços de Terra +12 Cura',
    shortRuleEn: 'Air +8 DMG/card • Earth spells +12 Heal',
    accentSuit: 'A',
    accentClass: 'border-emerald-400/80 bg-emerald-950/75 text-emerald-200',
    bonusDamagePerCardSuit: { A: 8 },
    bonusHealOnDominantSuit: { E: 12 }
  },
  spores_drip: {
    effect: 'spores_drip',
    namePt: 'Esporos Antigos',
    nameEn: 'Ancient Spores',
    shortRulePt: 'Cartas de Terra e Sombra +6 Dano',
    shortRuleEn: 'Earth & Shadow cards +6 DMG',
    accentSuit: 'E',
    accentClass: 'border-lime-400/80 bg-lime-950/75 text-lime-200',
    bonusDamagePerCardSuit: { E: 6, S: 6 }
  },
  runes_arcane: {
    effect: 'runes_arcane',
    namePt: 'Ressonância Rúnica',
    nameEn: 'Runic Resonance',
    shortRulePt: 'Todos os feitiços recebem +2 Burst base',
    shortRuleEn: 'All spells gain +2 base Burst',
    accentSuit: 'JOKER',
    accentClass: 'border-fuchsia-400/80 bg-fuchsia-950/75 text-fuchsia-200',
    globalBurstBonus: 2
  },
  void_vortex: {
    effect: 'void_vortex',
    namePt: 'Vórtice do Vazio',
    nameEn: 'Void Vortex',
    shortRulePt: 'Cartas do Vazio +10 Dano • Feitiços de Vazio +2 Burst',
    shortRuleEn: 'Void cards +10 DMG • Void spells +2 Burst',
    accentSuit: 'V',
    accentClass: 'border-indigo-400/80 bg-indigo-950/75 text-indigo-200',
    bonusDamagePerCardSuit: { V: 10 },
    bonusBurstOnDominantSuit: { V: 2 }
  },
  celestial_rays: {
    effect: 'celestial_rays',
    namePt: 'Raios Celestiais',
    nameEn: 'Celestial Rays',
    shortRulePt: 'Cartas de Luz +8 Dano • Feitiços de Luz +12 Cura',
    shortRuleEn: 'Light cards +8 DMG • Light spells +12 Heal',
    accentSuit: 'L',
    accentClass: 'border-yellow-300/85 bg-amber-950/75 text-yellow-200',
    bonusDamagePerCardSuit: { L: 8 },
    bonusHealOnDominantSuit: { L: 12 }
  },
  soul_flames: {
    effect: 'soul_flames',
    namePt: 'Chamas Espectrais',
    nameEn: 'Soul Flames',
    shortRulePt: 'Cartas de Sombra +8 Dano • Feitiços de Sombra +2 Burst',
    shortRuleEn: 'Shadow cards +8 DMG • Shadow spells +2 Burst',
    accentSuit: 'S',
    accentClass: 'border-purple-400/85 bg-purple-950/75 text-purple-200',
    bonusDamagePerCardSuit: { S: 8 },
    bonusBurstOnDominantSuit: { S: 2 }
  }
};

export function resolveArenaWeatherRule(profile: FloorWeatherProfile | null | undefined): ArenaWeatherRule {
  if (!profile) return ARENA_WEATHER_RULES.runes_arcane;
  return ARENA_WEATHER_RULES[profile.primary] || ARENA_WEATHER_RULES.runes_arcane;
}

export function getArenaWeatherDisplay(
  rule: ArenaWeatherRule,
  lang: AppLanguage = 'pt-BR'
): { name: string; shortRule: string } {
  const loc = localizeArenaWeather(lang, rule);
  return { name: loc.name, shortRule: loc.summary };
}

export interface ArenaWeatherSpellBonus {
  damageDelta: number;
  burstDelta: number;
  shieldDelta: number;
  healDelta: number;
  triggered: boolean;
}

export function computeArenaWeatherSpellBonus(
  rule: ArenaWeatherRule | null | undefined,
  dominantSuit: CardSuit | null,
  scoringCards: readonly Card[]
): ArenaWeatherSpellBonus {
  if (!rule || !dominantSuit) {
    return { damageDelta: 0, burstDelta: 0, shieldDelta: 0, healDelta: 0, triggered: false };
  }

  let damageDelta = 0;
  for (const card of scoringCards) {
    const suit = card.suit;
    const bonus = rule.bonusDamagePerCardSuit?.[suit] || 0;
    const penalty = rule.penaltyDamagePerCardSuit?.[suit] || 0;
    damageDelta += bonus - penalty;
  }

  const burstDelta =
    (rule.globalBurstBonus || 0) + (rule.bonusBurstOnDominantSuit?.[dominantSuit] || 0);
  const shieldDelta = rule.bonusShieldOnDominantSuit?.[dominantSuit] || 0;
  const healDelta = rule.bonusHealOnDominantSuit?.[dominantSuit] || 0;

  return {
    damageDelta,
    burstDelta,
    shieldDelta,
    healDelta,
    triggered: damageDelta !== 0 || burstDelta !== 0 || shieldDelta !== 0 || healDelta !== 0
  };
}
