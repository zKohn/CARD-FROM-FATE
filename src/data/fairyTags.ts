// Classificador determinístico de arquétipos/tags das Fadas para filtros rápidos no Guia & Códice
import type { FairyItem } from '../types';
import { getFairyBehaviorKey } from '../utils/fairiesEngine';

export type FairyArchetypeTag =
  | 'Naipe'
  | 'Escudo'
  | 'Cura'
  | 'Descarte'
  | 'Última Mão'
  | 'Escalável'
  | 'Cópia'
  | 'Economia';

export const ALL_FAIRY_ARCHETYPE_TAGS: readonly FairyArchetypeTag[] = [
  'Naipe',
  'Escudo',
  'Cura',
  'Descarte',
  'Última Mão',
  'Escalável',
  'Cópia',
  'Economia'
];

export function getFairyArchetypeTags(fairy: FairyItem): FairyArchetypeTag[] {
  const tags = new Set<FairyArchetypeTag>();
  const key = getFairyBehaviorKey(fairy);
  const cond = fairy.triggerCondition;
  const eff = fairy.effect;

  // Naipes & Polaridade
  if (
    fairy.positionalSlot !== undefined ||
    cond?.type === 'positional_suit' ||
    cond?.type === 'all_four_elements' ||
    cond?.type === 'polarity' ||
    key === 'vaso_quatro' ||
    key === 'visao_dupla' ||
    key === 'quadro_negro'
  ) {
    tags.add('Naipe');
  }

  // Escudo & Cura
  if (
    eff?.shieldBonus ||
    eff?.convertShieldToMaxHpOnRoundEnd ||
    eff?.convertShieldToBurstSingleCard ||
    fairy.bonusShield
  ) {
    tags.add('Escudo');
  }
  if (
    eff?.healBonus ||
    eff?.healOnAnyFairyTrigger ||
    eff?.healPerPositionalSlotPlayed ||
    eff?.convertLifeGainToDamage ||
    eff?.allowOverheal ||
    key === 'vampiro'
  ) {
    tags.add('Cura');
  }

  // Descarte
  if (
    fairy.trigger === 'on_discard' ||
    cond?.type === 'discards_scaling' ||
    cond?.type === 'no_discards' ||
    key === 'fortaleza' ||
    key === 'alquimista_descarte' ||
    key === 'duende_verde'
  ) {
    tags.add('Descarte');
  }

  // Última mão
  if (cond?.type === 'last_hand' || cond?.type === 'last_spell' || key === 'ultimo_suspiro' || key === 'acrobata') {
    tags.add('Última Mão');
  }

  // Escaláveis
  if (
    key === 'corredor' ||
    key === 'cubo' ||
    key === 'fortaleza' ||
    key === 'pequenino' ||
    key === 'andarilho' ||
    key === 'duende_verde' ||
    key === 'cartomante' ||
    key === 'supernova' ||
    key === 'holograma' ||
    key === 'obelisco' ||
    key === 'fogueira' ||
    key === 'vampiro' ||
    key === 'mochileiro' ||
    key === 'alquimista_descarte' ||
    key === 'biblioteca_viva'
  ) {
    tags.add('Escalável');
  }

  // Cópia
  if (key === 'planta_baixa' || key === 'tempestade_ideias' || key === 'mimico' || cond?.type === 'copy_fairy') {
    tags.add('Cópia');
  }

  // Economia
  if (eff?.coinsBonus || cond?.type === 'coins_scaling' || key === 'cartao_credito' || fairy.bonusGold) {
    tags.add('Economia');
  }

  return Array.from(tags);
}
