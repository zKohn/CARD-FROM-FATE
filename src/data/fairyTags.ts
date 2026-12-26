// Classificador determinístico de arquétipos/tags das Fadas para filtros rápidos no Guia & Códice
import type { FairyItem } from '../types';
import { getFairyBehaviorKey } from '../utils/fairiesEngine';

export type FairyArchetypeTag =
  | 'Par'
  | 'Trinca/Quadra'
  | 'Sequência'
  | 'Flush'
  | 'Naipe'
  | 'Escudo'
  | 'Cura'
  | 'Descarte'
  | 'Última Mão'
  | 'Escalável'
  | 'Cópia'
  | 'Economia'
  | 'Figuras/Números';

export const ALL_FAIRY_ARCHETYPE_TAGS: readonly FairyArchetypeTag[] = [
  'Par',
  'Trinca/Quadra',
  'Sequência',
  'Flush',
  'Naipe',
  'Escudo',
  'Cura',
  'Descarte',
  'Última Mão',
  'Escalável',
  'Cópia',
  'Economia',
  'Figuras/Números'
];

export function getFairyArchetypeTags(fairy: FairyItem): FairyArchetypeTag[] {
  const tags = new Set<FairyArchetypeTag>();
  const key = getFairyBehaviorKey(fairy);
  const cond = fairy.triggerCondition;
  const eff = fairy.effect;

  // Mãos de Pôquer
  if (cond?.type === 'hand_type') {
    if (cond.targetHand === 'Par' || cond.targetHand === 'Dois Pares') tags.add('Par');
    if (cond.targetHand === 'Trinca' || cond.targetHand === 'Quadra' || cond.targetHand === 'Full House') {
      tags.add('Trinca/Quadra');
    }
    if (cond.targetHand === 'Sequência') tags.add('Sequência');
    if (cond.targetHand === 'Flush') tags.add('Flush');
  }
  if (key === 'corredor') tags.add('Sequência');
  if (fairy.id.includes('quatro-dedos') || fairy.id.includes('borrada')) {
    tags.add('Flush');
    tags.add('Sequência');
  }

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

  // Figuras / Números específicos
  if (
    cond?.type === 'face_card' ||
    cond?.type === 'fibonacci' ||
    cond?.type === 'even_ranks' ||
    cond?.type === 'odd_ranks' ||
    cond?.type === 'card_rank' ||
    key === 'barao' ||
    key === 'atirar_lua' ||
    key === 'pareidolia' ||
    key === 'fotografia' ||
    key === 'pequenino'
  ) {
    tags.add('Figuras/Números');
  }

  return Array.from(tags);
}
