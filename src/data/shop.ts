import { RelicItem, GrimoireItem } from '../types';
import { GRIMOIRES } from './equipment';

// =========================================================================
// LOJA PERMANENTE DO MENU PRINCIPAL (Grimórios e Relíquias de Conta)
// =========================================================================

export const FEATURED_GRIMOIRES: GrimoireItem[] = GRIMOIRES;

export const RELIC_ITEMS: RelicItem[] = [
  {
    id: 'relic-void-ring',
    name: 'Anel do Vazio Abissal',
    description: 'Feitiços de Vazio aplicam +20% de Confusão extra permanente no chefe!',
    icon: '💍',
    cost: 60,
    rarity: 'rare'
  },
  {
    id: 'relic-shadow-cloak',
    name: 'Manto do Espectro',
    description: 'Aumenta sua chance de esquivar de ataques inimigos em +15%!',
    icon: '🥋',
    cost: 50,
    rarity: 'rare'
  },
  {
    id: 'relic-wind-boots',
    name: 'Botas Aladas de Mercúrio',
    description: 'Concede +25 de Agilidade (Speed) inicial permanente ao entrar em qualquer masmorra!',
    icon: '👢',
    cost: 55,
    rarity: 'rare'
  },
  {
    id: 'relic-solar-amulet',
    name: 'Amuleto Solar da Égide',
    description: 'Todo feitiço de Luz concede +30 de Escudo Sagrado extra!',
    icon: '☀️',
    cost: 50,
    rarity: 'rare'
  },
  {
    id: 'relic-vlad-chalice',
    name: 'Cálice de Sangue de Vlad',
    description: 'Concede 15% de Vampirismo (cura 15% de todo dano que você causar)!',
    icon: '🍷',
    cost: 75,
    rarity: 'legendary'
  },
  {
    id: 'relic-loaded-dice',
    name: 'Dado Viciado do Trapaceiro',
    description: 'Ao jogar um Ás (A) ou Joker, recupera 1 Descarte e ganha +15% de Burst!',
    icon: '🎲',
    cost: 65,
    rarity: 'legendary'
  },
  {
    id: 'relic-fairy-bell',
    name: 'Sino Dourado das Fadas',
    description: 'Inicia toda aventura com 10 Moedas de Ouro extras para a Loja de Aventura!',
    icon: '🔔',
    cost: 70,
    rarity: 'legendary'
  }
];
