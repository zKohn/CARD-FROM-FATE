// Selos de Risco (Modificadores Opcionais de Expedição — estilo Ascensão/Pacto) — Card From Fate
import type { AppLanguage } from '../i18n/translations';
import { localizeRiskSeal } from '../i18n/localize';

export type RiskSealId = 'less_discard' | 'tough_foes' | 'costly_bazaar' | 'blind_draw';

export interface RiskSealDef {
  id: RiskSealId;
  namePt: string;
  nameEn: string;
  descPt: string;
  descEn: string;
  xpBonusPct: number; // ex.: 20 = +20% XP
  accentClass: string;
}

export const RISK_SEALS: readonly RiskSealDef[] = [
  {
    id: 'less_discard',
    namePt: 'Selo da Escassez',
    nameEn: 'Seal of Scarcity',
    descPt: '-1 Descarte por rodada durante toda a expedição.',
    descEn: '-1 Discard per round for the entire expedition.',
    xpBonusPct: 20,
    accentClass: 'border-amber-500/80 bg-amber-950/40 text-amber-200'
  },
  {
    id: 'tough_foes',
    namePt: 'Selo do Colosso',
    nameEn: 'Seal of the Colossus',
    descPt: 'Todos os oponentes possuem +25% de Vida Máxima.',
    descEn: 'All enemies gain +25% Maximum HP.',
    xpBonusPct: 25,
    accentClass: 'border-rose-500/80 bg-rose-950/40 text-rose-200'
  },
  {
    id: 'costly_bazaar',
    namePt: 'Selo da Ganância',
    nameEn: 'Seal of Greed',
    descPt: 'Fadas, Contratos e Forja do Bazar custam +25% mais caro.',
    descEn: 'Bazaar Fairies, Contracts, and Forge cost +25% more.',
    xpBonusPct: 20,
    accentClass: 'border-purple-500/80 bg-purple-950/40 text-purple-200'
  },
  {
    id: 'blind_draw',
    namePt: 'Selo da Névoa',
    nameEn: 'Seal of Mist',
    descPt: '2 cartas da sua mão inicial em cada combate vêm viradas para baixo.',
    descEn: '2 cards in your opening hand each battle start face-down.',
    xpBonusPct: 25,
    accentClass: 'border-cyan-500/80 bg-cyan-950/40 text-cyan-200'
  }
];

export function getRiskSealById(id: RiskSealId): RiskSealDef | undefined {
  return RISK_SEALS.find((s) => s.id === id);
}

export function getRiskSealLabel(seal: RiskSealDef, lang: AppLanguage = 'pt-BR'): { name: string; desc: string } {
  const loc = localizeRiskSeal(lang, seal);
  return { name: loc.name, desc: loc.description };
}

export function computeRiskXpBonusPct(activeSeals: readonly RiskSealId[] = []): number {
  const unique = new Set(activeSeals);
  let total = 0;
  for (const s of RISK_SEALS) {
    if (unique.has(s.id)) total += s.xpBonusPct;
  }
  return total;
}

export function computeRiskXpMultiplier(activeSeals: readonly RiskSealId[] = []): number {
  return 1 + computeRiskXpBonusPct(activeSeals) / 100;
}

export function computeRiskPriceMultiplier(activeSeals: readonly RiskSealId[] = []): number {
  return activeSeals.includes('costly_bazaar') ? 1.25 : 1;
}

export function computeRiskEnemyHpMultiplier(activeSeals: readonly RiskSealId[] = []): number {
  return activeSeals.includes('tough_foes') ? 1.25 : 1;
}
