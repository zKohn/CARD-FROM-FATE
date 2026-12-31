// Eventos Aleatórios entre Andares (Encruzilhadas da Expedição) — Card From Fate
import type { CardEdition } from '../types';

export type ExpeditionEventOutcome =
  | {
      kind: 'heal_and_shield';
      healPct?: number;
      shield?: number;
      coins?: number;
      maxHpBonus?: number;
      permDmgBonus?: number;
      permBurstBonus?: number;
      extraDiscard?: number;
    }
  | {
      kind: 'blood_for_holo_copy';
      hpCostPct: number;
      edition: CardEdition;
    }
  | {
      kind: 'enchant_random_card';
      edition: CardEdition;
      coinCost?: number;
      preferHighRank?: boolean;
    }
  | {
      kind: 'remove_weak_cards';
      count: number;
      coinsBonus?: number;
    }
  | {
      kind: 'blood_for_joker';
      hpCostPct: number;
    }
  | {
      kind: 'gamble_coins_or_hp';
      winChance: number;
      winCoins: number;
      loseHpPct: number;
    }
  | {
      kind: 'buy_random_fairy';
      coinCost: number;
    };

export interface ExpeditionEventChoice {
  id: string;
  label: string;
  effectText: string;
  riskTag?: string;
  outcome: ExpeditionEventOutcome;
}

export interface ExpeditionEventDef {
  id: string;
  title: string;
  subtitle: string;
  narration: string;
  accent: 'amber' | 'emerald' | 'purple' | 'cyan' | 'rose';
  choices: [ExpeditionEventChoice, ExpeditionEventChoice, ExpeditionEventChoice];
}

export const EXPEDITION_EVENTS: ExpeditionEventDef[] = [
  {
    id: 'event-crimson-altar',
    title: 'Altar do Eco Carmesim',
    subtitle: 'Encruzilhada de Sangue e Tinta',
    narration:
      'No centro de uma clareira silenciosa, um altar de obsidiana pulsa ao ritmo do seu grimório. Runas antigas oferecem duplicar sua carta mais forte em troca de parte de sua vitalidade.',
    accent: 'rose',
    choices: [
      {
        id: 'crimson-duplicate',
        label: 'Oferecer Sangue ao Altar',
        effectText: 'Perca 20% da Vida atual e duplique sua carta mais alta com edição Holo (+10 Burst).',
        riskTag: 'RISCO',
        outcome: { kind: 'blood_for_holo_copy', hpCostPct: 0.2, edition: 'holo' }
      },
      {
        id: 'crimson-rest',
        label: 'Dissipar as Runas e Descansar',
        effectText: 'Recupere 25% da Vida Máxima com segurança.',
        outcome: { kind: 'heal_and_shield', healPct: 0.25 }
      },
      {
        id: 'crimson-loot',
        label: 'Recolher Moedas dos Tributos',
        effectText: 'Ganhe +$8 Moedas sem perturbar o altar.',
        outcome: { kind: 'heal_and_shield', coins: 8 }
      }
    ]
  },
  {
    id: 'event-crystal-spring',
    title: 'Fonte da Aurora Cristalina',
    subtitle: 'Santuário Esquecido',
    narration:
      'Águas límpidas vertem de uma estátua élfica intacta. O brilho das profundezas acalma feridas antigas e fortalece a essência arcana de quem bebe.',
    accent: 'cyan',
    choices: [
      {
        id: 'spring-heal',
        label: 'Beber da Fonte',
        effectText: 'Recupere 40% da Vida Máxima e ganhe +35 de Escudo.',
        outcome: { kind: 'heal_and_shield', healPct: 0.4, shield: 35 }
      },
      {
        id: 'spring-vitality',
        label: 'Consagrar o Grimório na Água',
        effectText: 'Aumente permanentemente +35 de Vida Máxima e +15 de Escudo nesta expedição.',
        outcome: { kind: 'heal_and_shield', maxHpBonus: 35, shield: 15 }
      },
      {
        id: 'spring-coins',
        label: 'Recolher Oferendas no Fundo',
        effectText: 'Ganhe +$12 Moedas para o próximo Bazar.',
        outcome: { kind: 'heal_and_shield', coins: 12 }
      }
    ]
  },
  {
    id: 'event-dwarven-forge',
    title: 'Forja Abandonada dos Anões',
    subtitle: 'Brasas Eternas',
    narration:
      'Uma bigorna rúnica ainda brilha com fogo azul sob as rochas. O martelo mágico vibra, pronto para forjar ouro em uma carta nobre ou queimar excessos do seu baralho.',
    accent: 'amber',
    choices: [
      {
        id: 'forge-foil',
        label: 'Forjar Carta Nobre',
        effectText: 'Encante uma carta alta do seu baralho com Foil (+50 Dano).',
        outcome: { kind: 'enchant_random_card', edition: 'foil', preferHighRank: true }
      },
      {
        id: 'forge-thin',
        label: 'Queimar Cartas Fracas',
        effectText: 'Remova permanentemente as 2 cartas mais baixas do seu baralho.',
        outcome: { kind: 'remove_weak_cards', count: 2 }
      },
      {
        id: 'forge-scrap',
        label: 'Vender Sucata Rúnica',
        effectText: 'Ganhe +$9 Moedas e +25 de Escudo.',
        outcome: { kind: 'heal_and_shield', coins: 9, shield: 25 }
      }
    ]
  },
  {
    id: 'event-quartz-mirror',
    title: 'Espelho de John Quartz',
    subtitle: 'Reflexo do Conjurador Transcendente',
    narration:
      'Um espelho rachado reflete seu rosto usando uma máscara brilhante. Uma voz distante pergunta se você ousa canalizar o poder do Coringa em seu baralho.',
    accent: 'purple',
    choices: [
      {
        id: 'mirror-joker',
        label: 'Tocar o Reflexo Mascarado',
        effectText: 'Perca 15% da Vida atual e adicione +1 Carta Joker ao seu baralho nesta expedição.',
        riskTag: 'RISCO',
        outcome: { kind: 'blood_for_joker', hpCostPct: 0.15 }
      },
      {
        id: 'mirror-focus',
        label: 'Meditar diante do Cristal',
        effectText: 'Ganhe +10 de Dano base permanente para o resto da expedição.',
        outcome: { kind: 'heal_and_shield', permDmgBonus: 10 }
      },
      {
        id: 'mirror-ward',
        label: 'Absorver a Barreira do Espelho',
        effectText: 'Ganhe +65 de Escudo e +$6 Moedas.',
        outcome: { kind: 'heal_and_shield', shield: 65, coins: 6 }
      }
    ]
  },
  {
    id: 'event-sunken-library',
    title: 'Biblioteca Submersa',
    subtitle: 'Tomos Selados',
    narration:
      'Estantes inteiras flutuam secas sob uma redoma mágica. Páginas perdidas da Academia ainda guardam segredos de conjuração rápida.',
    accent: 'cyan',
    choices: [
      {
        id: 'library-burst',
        label: 'Decifrar o Manuscrito Proibido',
        effectText: 'Ganhe +2 de Burst base permanente em todos os feitiços desta expedição.',
        outcome: { kind: 'heal_and_shield', permBurstBonus: 2 }
      },
      {
        id: 'library-prune',
        label: 'Reorganizar o Índice do Grimório',
        effectText: 'Remova 1 carta fraca do baralho e ganhe +$6 Moedas.',
        outcome: { kind: 'remove_weak_cards', count: 1, coinsBonus: 6 }
      },
      {
        id: 'library-rest',
        label: 'Repousar sob a Redoma',
        effectText: 'Recupere 30% da Vida Máxima.',
        outcome: { kind: 'heal_and_shield', healPct: 0.3 }
      }
    ]
  },
  {
    id: 'event-wandering-merchant',
    title: 'Mercador Errante das Sombras',
    subtitle: 'Bazar Clandestino',
    narration:
      'Uma figura encapuzada exibe uma gaiola luminescente de fadas perdidas. “Só desta vez, mago — um espírito surpresa por preço de amigo!”',
    accent: 'purple',
    choices: [
      {
        id: 'merchant-fairy',
        label: 'Contratar Fada Misteriosa ($8)',
        effectText: 'Pague $8 Moedas para recrutar imediatamente uma Fada aleatória (Rara ou Épica).',
        riskTag: '$8',
        outcome: { kind: 'buy_random_fairy', coinCost: 8 }
      },
      {
        id: 'merchant-poly',
        label: 'Polir Carta com Pó Estelar ($10)',
        effectText: 'Pague $10 Moedas para encantar uma carta alta com Polychrome (×1,5 Burst).',
        riskTag: '$10',
        outcome: { kind: 'enchant_random_card', edition: 'poly', coinCost: 10, preferHighRank: true }
      },
      {
        id: 'merchant-pass',
        label: 'Agradecer e Seguir Viagem',
        effectText: 'Ganhe +45 de Escudo e +$5 Moedas de cortesia.',
        outcome: { kind: 'heal_and_shield', shield: 45, coins: 5 }
      }
    ]
  },
  {
    id: 'event-sleeping-observer',
    title: 'Estátua do Observador Adormecido',
    subtitle: 'Aposta do Abismo',
    narration:
      'Um monolito com um único olho fechado segura um cofre dourado. Tentar abrir o fecho pode render uma fortuna — ou despertar a fúria do selo.',
    accent: 'amber',
    choices: [
      {
        id: 'observer-gamble',
        label: 'Forçar o Fecho do Cofre',
        effectText: '60% de chance de ganhar +$22 Moedas; 40% de sofrer 20% da Vida em dano.',
        riskTag: 'SORTE',
        outcome: { kind: 'gamble_coins_or_hp', winChance: 0.6, winCoins: 22, loseHpPct: 0.2 }
      },
      {
        id: 'observer-safe',
        label: 'Pegar apenas as Moedas Caídas',
        effectText: 'Ganhe +$8 Moedas sem riscos.',
        outcome: { kind: 'heal_and_shield', coins: 8 }
      },
      {
        id: 'observer-shield',
        label: 'Copiar a Runa de Proteção',
        effectText: 'Ganhe +70 de Escudo para o próximo combate.',
        outcome: { kind: 'heal_and_shield', shield: 70 }
      }
    ]
  },
  {
    id: 'event-alice-shrine',
    title: 'Santuário da Prof.ª Alice',
    subtitle: 'Anotações de Campo',
    narration:
      'Você encontra uma mochila deixada por antigos alunos da Academia de Batalha do Leste, contendo suprimentos frescos e um frasco de tinta holográfica.',
    accent: 'emerald',
    choices: [
      {
        id: 'alice-supplies',
        label: 'Usar os Suprimentos da Academia',
        effectText: 'Recupere 35% da Vida Máxima e ganhe +30 de Escudo.',
        outcome: { kind: 'heal_and_shield', healPct: 0.35, shield: 30 }
      },
      {
        id: 'alice-holo',
        label: 'Aplicar Tinta Holográfica',
        effectText: 'Encante uma carta alta do seu baralho com Holo (+10 Burst).',
        outcome: { kind: 'enchant_random_card', edition: 'holo', preferHighRank: true }
      },
      {
        id: 'alice-stipend',
        label: 'Resgatar Bolsa de Expedição',
        effectText: 'Ganhe +$11 Moedas.',
        outcome: { kind: 'heal_and_shield', coins: 11 }
      }
    ]
  },
  {
    id: 'event-time-rift',
    title: 'Fenda do Tempo',
    subtitle: 'Ecos de Turnos Passados',
    narration:
      'O ar estala ao redor de um relógio suspenso. Estender a mão pela fenda acelera seus reflexos para o restante da masmorra.',
    accent: 'cyan',
    choices: [
      {
        id: 'rift-discard',
        label: 'Acelerar Reflexos de Mão',
        effectText: 'Ganhe +1 Descarte extra em todas as rodadas desta expedição.',
        outcome: { kind: 'heal_and_shield', extraDiscard: 1 }
      },
      {
        id: 'rift-dmg',
        label: 'Condensar Energia Temporal',
        effectText: 'Ganhe +12 de Dano base permanente nesta expedição.',
        outcome: { kind: 'heal_and_shield', permDmgBonus: 12 }
      },
      {
        id: 'rift-gold',
        label: 'Puxar Relíquias da Fenda',
        effectText: 'Ganhe +$10 Moedas e +25 de Escudo.',
        outcome: { kind: 'heal_and_shield', coins: 10, shield: 25 }
      }
    ]
  },
  {
    id: 'event-colosseum-seal',
    title: 'Selo do Coliseu Antigo',
    subtitle: 'Estandarte de Campeões',
    narration:
      'Um pedestal cerimonial ergue-se entre ruínas antigas. Os ecos da plateia abençoam quem honra a tradição dos duelos arcanos.',
    accent: 'amber',
    choices: [
      {
        id: 'colosseum-glory',
        label: 'Erguer o Estandarte',
        effectText: 'Ganhe +$14 Moedas e +40 de Escudo.',
        outcome: { kind: 'heal_and_shield', coins: 14, shield: 40 }
      },
      {
        id: 'colosseum-refine',
        label: 'Lapidar o Baralho',
        effectText: 'Remova 1 carta fraca e ganhe +8 de Dano base permanente.',
        outcome: { kind: 'remove_weak_cards', count: 1, coinsBonus: 4 }
      },
      {
        id: 'colosseum-vigor',
        label: 'Saudar os Campeões',
        effectText: 'Recupere 30% da Vida Máxima e ganhe +25 de Vida Máxima.',
        outcome: { kind: 'heal_and_shield', healPct: 0.3, maxHpBonus: 25 }
      }
    ]
  }
];

export function pickRandomExpeditionEvent(excludeIds: string[] = []): ExpeditionEventDef {
  const pool = EXPEDITION_EVENTS.filter((e) => !excludeIds.includes(e.id));
  const source = pool.length > 0 ? pool : EXPEDITION_EVENTS;
  return source[Math.floor(Math.random() * source.length)];
}
