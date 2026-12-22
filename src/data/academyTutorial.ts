import { Card, CardRank, CardSuit, PokerHandCategory } from '../types';
import { AvatarConfig } from './avatars';

export type AcademyStageId = 1 | 2 | 3 | 4;

export interface AcademyDialogueLine {
  expression: NonNullable<AvatarConfig['expression']>;
  text: string;
}

export interface AcademyCombatStep {
  id: string;
  goalLabel: string;
  instruction: string;
  targetCategory?: PokerHandCategory;
  targetSuit?: CardSuit;
  requiresDiscardFirst?: boolean;
  discardIds?: string[];
  replacementCards?: Card[];
  hand: Card[];
  hintIds: string[];
  introDialogue: AcademyDialogueLine[];
  successDialogue: AcademyDialogueLine[];
}

export interface AcademyStageDef {
  id: AcademyStageId;
  title: string;
  shortTitle: string;
  summary: string;
  startHp?: number;
  startCoins?: number;
  bazarMode?: 'fairies' | 'contracts';
  bazarFairyIds?: string[];
  bazarContractIds?: string[];
  bazarIntroDialogue?: AcademyDialogueLine[];
  bazarPrompt?: string;
  steps: AcademyCombatStep[];
  outroDialogue: AcademyDialogueLine[];
}

const mkCard = (id: string, rank: CardRank, suit: CardSuit): Card => {
  const orderMap: Record<string, number> = { J: 11, Q: 12, K: 13, A: 14 };
  const valMap: Record<string, number> = { J: 10, Q: 10, K: 10, A: 11 };
  const num = Number(rank);
  return {
    id,
    rank,
    suit,
    order: Number.isNaN(num) ? (orderMap[rank] ?? 10) : num,
    value: Number.isNaN(num) ? (valMap[rank] ?? 10) : num,
    edition: 'standard'
  };
};

export const ACADEMY_STAGES: AcademyStageDef[] = [
  {
    id: 1,
    title: 'Fase 1 — Movimentos & Combos',
    shortTitle: 'Movimentos',
    summary: 'Aprenda Par, Trinca, Descarte e Full House na arena real com a Professora Alice.',
    steps: [
      {
        id: 's1-pair',
        goalLabel: 'Conjure um PAR (7 + 7)',
        instruction: 'Selecione os dois 7 e clique em JOGAR MÃO.',
        targetCategory: 'Par',
        hand: [
          mkCard('ac1a-1', '7', 'W'),
          mkCard('ac1a-2', '7', 'F'),
          mkCard('ac1a-3', 'K', 'E'),
          mkCard('ac1a-4', '4', 'A'),
          mkCard('ac1a-5', '9', 'W'),
          mkCard('ac1a-6', '2', 'E'),
          mkCard('ac1a-7', 'J', 'F')
        ],
        hintIds: ['ac1a-1', 'ac1a-2'],
        introDialogue: [
          {
            expression: 'cordial',
            text: 'Olá, calouro! Sou a Professora Alice Voltia! Prometo que esta aula vai ser mais gostosa que bolo de cenoura com calda de chocolate — e bem mais explosiva!'
          },
          {
            expression: 'thinking',
            text: 'Todo ataque em Card From Fate multiplica Dano × Burst. Vamos começar com o movimento mais simples: forme um Par com os dois 7 e dispare!'
          }
        ],
        successDialogue: [
          {
            expression: 'eureka',
            text: 'Isso aí! Viu como Dano e Burst se multiplicam? Você já pegou o ritmo mais rápido que eu consigo esconder meu bolo dos outros professores!'
          }
        ]
      },
      {
        id: 's1-three',
        goalLabel: 'Conjure uma TRINCA (K + K + K)',
        instruction: 'Selecione os três Reis (K) e ataque.',
        targetCategory: 'Trinca',
        hand: [
          mkCard('ac1b-1', 'K', 'W'),
          mkCard('ac1b-2', 'K', 'E'),
          mkCard('ac1b-3', 'K', 'F'),
          mkCard('ac1b-4', '8', 'A'),
          mkCard('ac1b-5', '5', 'W'),
          mkCard('ac1b-6', '3', 'E'),
          mkCard('ac1b-7', '2', 'A')
        ],
        hintIds: ['ac1b-1', 'ac1b-2', 'ac1b-3'],
        introDialogue: [
          {
            expression: 'wink_smirk',
            text: 'Quanto mais rara a mão de poker, maior o feitiço! Agora junte os três Reis (K) para lançar uma Trinca de verdade.'
          }
        ],
        successDialogue: [
          {
            expression: 'kawaii_cute',
            text: 'Uau! Até o Espantalho quase pediu arrego — e olha que ele já levou surras de anos de aula!'
          }
        ]
      },
      {
        id: 's1-discard-fullhouse',
        goalLabel: 'DESCARTAR 2 cartas e conjurar FULL HOUSE',
        instruction: 'Descarte o 4 e o 6 para puxar o terceiro Q, depois jogue Q+Q+Q+9+9.',
        targetCategory: 'Full House',
        requiresDiscardFirst: true,
        discardIds: ['ac1c-5', 'ac1c-6'],
        replacementCards: [
          mkCard('ac1c-draw-q', 'Q', 'F'),
          mkCard('ac1c-draw-3', '3', 'A')
        ],
        hand: [
          mkCard('ac1c-1', 'Q', 'W'),
          mkCard('ac1c-2', 'Q', 'E'),
          mkCard('ac1c-3', '9', 'F'),
          mkCard('ac1c-4', '9', 'A'),
          mkCard('ac1c-5', '4', 'W'),
          mkCard('ac1c-6', '6', 'E'),
          mkCard('ac1c-7', '2', 'A')
        ],
        hintIds: ['ac1c-1', 'ac1c-2', 'ac1c-draw-q', 'ac1c-3', 'ac1c-4'],
        introDialogue: [
          {
            expression: 'annoyed',
            text: 'Ei, não me olhe assim só porque a mão não veio pronta! Magos experientes usam o Descarte para transformar o destino a favor deles.'
          },
          {
            expression: 'focused',
            text: 'Primeiro descarte o 4 e o 6! Depois una a Trinca de Damas (Q) com o Par de 9 para soltar um Full House!'
          }
        ],
        successDialogue: [
          {
            expression: 'cordial',
            text: 'Perfeito! Descartar na hora certa salva expedições inteiras. Você está aprovado com louvor na Fase 1!'
          }
        ]
      }
    ],
    outroDialogue: [
      {
        expression: 'sleepy',
        text: 'Aii, nada como um feitiço bem feito... agora eu bem que aceitava uma soneca e uma fatia de bolo de cenoura com chocolate!'
      },
      {
        expression: 'cordial',
        text: 'Mas nada de moleza ainda! Quando quiser, siga para a Fase 2 para conhecer os 4 naipes do Grimório Élfico Comum.'
      }
    ]
  },
  {
    id: 2,
    title: 'Fase 2 — Os 4 Naipes Élficos',
    shortTitle: '4 Naipes',
    summary: 'Use Flush de Água, Terra, Fogo e Ar para sentir cura, escudo, dano e burst.',
    startHp: 210,
    steps: [
      {
        id: 's2-water',
        goalLabel: 'Conjure FLUSH de ÁGUA (5 cartas 💧)',
        instruction: 'Selecione as 5 cartas de Água (W) para ver a cura em ação.',
        targetCategory: 'Flush',
        targetSuit: 'W',
        hand: [
          mkCard('ac2w-1', '2', 'W'),
          mkCard('ac2w-2', '5', 'W'),
          mkCard('ac2w-3', '8', 'W'),
          mkCard('ac2w-4', 'J', 'W'),
          mkCard('ac2w-5', 'K', 'W'),
          mkCard('ac2w-6', '4', 'F'),
          mkCard('ac2w-7', '7', 'E')
        ],
        hintIds: ['ac2w-1', 'ac2w-2', 'ac2w-3', 'ac2w-4', 'ac2w-5'],
        introDialogue: [
          {
            expression: 'cordial',
            text: 'Deixei sua vida um pouquinho reduzida de propósito — calma, não vou te nocautear! Quero que veja a magia da Água ao vivo.'
          },
          {
            expression: 'eureka',
            text: 'O naipe dominante da sua jogada define o elemento do feitiço! Jogue um Flush de Água (5 cartas W) para recuperar Vida!'
          }
        ],
        successDialogue: [
          {
            expression: 'kawaii_cute',
            text: 'Viu sua barra de HP subindo? Água é a salvação de quem quer sobreviver a expedições longas!'
          }
        ]
      },
      {
        id: 's2-earth',
        goalLabel: 'Conjure FLUSH de TERRA (5 cartas 🌿)',
        instruction: 'Selecione as 5 cartas de Terra (E) para erguer seu Escudo Égide.',
        targetCategory: 'Flush',
        targetSuit: 'E',
        hand: [
          mkCard('ac2e-1', '3', 'E'),
          mkCard('ac2e-2', '6', 'E'),
          mkCard('ac2e-3', '8', 'E'),
          mkCard('ac2e-4', '10', 'E'),
          mkCard('ac2e-5', 'Q', 'E'),
          mkCard('ac2e-6', '2', 'A'),
          mkCard('ac2e-7', '9', 'F')
        ],
        hintIds: ['ac2e-1', 'ac2e-2', 'ac2e-3', 'ac2e-4', 'ac2e-5'],
        introDialogue: [
          {
            expression: 'focused',
            text: 'Agora é a vez da Terra! Em batalhas duras, segurar um golpe com Escudo Égide vale ouro. Lance um Flush de Terra (5 cartas E)!'
          }
        ],
        successDialogue: [
          {
            expression: 'wink_smirk',
            text: 'Muralha firme como casquinha crocante! Escudo absorve o dano antes de encostar na sua Vida.'
          }
        ]
      },
      {
        id: 's2-fire',
        goalLabel: 'Conjure FLUSH de FOGO (5 cartas 🔥)',
        instruction: 'Selecione as 5 cartas de Fogo (F) para sentir o dano puro.',
        targetCategory: 'Flush',
        targetSuit: 'F',
        hand: [
          mkCard('ac2f-1', '2', 'F'),
          mkCard('ac2f-2', '4', 'F'),
          mkCard('ac2f-3', '7', 'F'),
          mkCard('ac2f-4', '10', 'F'),
          mkCard('ac2f-5', 'A', 'F'),
          mkCard('ac2f-6', '5', 'W'),
          mkCard('ac2f-7', '8', 'E')
        ],
        hintIds: ['ac2f-1', 'ac2f-2', 'ac2f-3', 'ac2f-4', 'ac2f-5'],
        introDialogue: [
          {
            expression: 'annoyed',
            text: 'Cuidado com o Fogo! Um aluno distraído já queimou a cobertura do meu bolo de cenoura com um Flush desses...'
          },
          {
            expression: 'fierce',
            text: 'Fogo foca em Dano bruto devastador! Solte um Flush de Fogo (5 cartas F) no Espantalho!'
          }
        ],
        successDialogue: [
          {
            expression: 'surprised',
            text: 'Eita! Quase torrou a arena inteira! É assim que se abre buraco na defesa dos chefes.'
          }
        ]
      },
      {
        id: 's2-air',
        goalLabel: 'Conjure FLUSH de AR (5 cartas 🌪)',
        instruction: 'Selecione as 5 cartas de Ar (A) para disparar o Burst.',
        targetCategory: 'Flush',
        targetSuit: 'A',
        hand: [
          mkCard('ac2a-1', '3', 'A'),
          mkCard('ac2a-2', '5', 'A'),
          mkCard('ac2a-3', '7', 'A'),
          mkCard('ac2a-4', 'J', 'A'),
          mkCard('ac2a-5', 'K', 'A'),
          mkCard('ac2a-6', '4', 'F'),
          mkCard('ac2a-7', '6', 'W')
        ],
        hintIds: ['ac2a-1', 'ac2a-2', 'ac2a-3', 'ac2a-4', 'ac2a-5'],
        introDialogue: [
          {
            expression: 'thinking',
            text: 'Por último, o Ar! Enquanto o Fogo aumenta o Dano base, o Ar acelera o multiplicador de Burst — deixando qualquer combo gigante!'
          }
        ],
        successDialogue: [
          {
            expression: 'knocked_out',
            text: 'Ai... só de olhar essa rajada de Burst meu chapéu rodou! Excelente domínio dos 4 naipes élficos!'
          }
        ]
      }
    ],
    outroDialogue: [
      {
        expression: 'cordial',
        text: 'Água cura, Terra protege, Fogo explode em Dano e Ar multiplica o Burst! Você dominou a base do Grimório Élfico Comum.'
      }
    ]
  },
  {
    id: 3,
    title: 'Fase 3 — Sinergia das Fadas',
    shortTitle: 'Fadas',
    summary: 'Compre 5 fadas no Bazar real e veja uma reação em cadeia de Dano, Burst e ×Burst.',
    startCoins: 60,
    bazarMode: 'fairies',
    bazarFairyIds: [
      'fairy-01-mares-primordiais',
      'fairy-06-pedra-sangue-vital',
      'fairy-07-ponta-flecha-runica-s1',
      'fairy-05-rubi-elemental-s1',
      'fairy-08-agata-onix-abissal-s1'
    ],
    bazarIntroDialogue: [
      {
        expression: 'eureka',
        text: 'Chegou a hora das Fadas! Elas são o coração das estratégias mais absurdas do jogo. Dei $60 de Ouro para você ir às compras!'
      },
      {
        expression: 'cordial',
        text: 'No Bazar real logo à frente, compre todas as 5 Fadas do 1º Naipe Posicional (Água no Grimório Élfico) e clique em Avançar!'
      }
    ],
    bazarPrompt: 'Compre as 5 fadas de sinergia de Água para ver a corrente completa em combate!',
    steps: [
      {
        id: 's3-synergy-flush',
        goalLabel: 'Conjure FLUSH de ÁGUA com 5 Fadas',
        instruction: 'Selecione as 5 cartas de Água (W) e veja suas 5 Fadas dispararem em sequência!',
        targetCategory: 'Flush',
        targetSuit: 'W',
        hand: [
          mkCard('ac3-1', '4', 'W'),
          mkCard('ac3-2', '6', 'W'),
          mkCard('ac3-3', '8', 'W'),
          mkCard('ac3-4', '10', 'W'),
          mkCard('ac3-5', 'Q', 'W'),
          mkCard('ac3-6', '3', 'F'),
          mkCard('ac3-7', '5', 'E')
        ],
        hintIds: ['ac3-1', 'ac3-2', 'ac3-3', 'ac3-4', 'ac3-5'],
        introDialogue: [
          {
            expression: 'kawaii_cute',
            text: 'Olha que belezinhas lá em cima na barra! Todas as 5 fadas sintonizadas com Água!'
          },
          {
            expression: 'wink_smirk',
            text: 'Jogue um Flush de Água agora e observe como cada fada ativa em ordem: +Dano, +Burst, ×Burst e até +Ouro!'
          }
        ],
        successDialogue: [
          {
            expression: 'eureka',
            text: 'BOOOM! É por isso que montar fadas que conversam com o mesmo naipe multiplica seu poder em dezenas de vezes!'
          }
        ]
      }
    ],
    outroDialogue: [
      {
        expression: 'cordial',
        text: 'Quando quiser um truque extra, lembre: na batalha você também pode reorganizar a ordem das fadas para otimizar o combo!'
      }
    ]
  },
  {
    id: 4,
    title: 'Fase 4 — Poder dos Contratos',
    shortTitle: 'Contratos',
    summary: 'Assine 2 contratos simples no Bazar e teste os bônus permanentes em ação.',
    startCoins: 60,
    bazarMode: 'contracts',
    bazarContractIds: [
      'contract-escudo-quartzo',
      'contract-primeiro-golpe'
    ],
    bazarIntroDialogue: [
      {
        expression: 'thinking',
        text: 'Diferente das fadas, Contratos gravam regras e bônus permanentes na sua expedição inteira — como Escudo inicial e Dano reforçado na primeira mão!'
      },
      {
        expression: 'cordial',
        text: 'Separei $60 de Ouro e 2 Contratos clássicos no Bazar. Assine os dois e volte para sentir a diferença na pele!'
      }
    ],
    bazarPrompt: 'Assine os 2 contratos de exemplo no Bazar para concluir a lição final!',
    steps: [
      {
        id: 's4-contracts-hand',
        goalLabel: 'Conjure qualquer mão (ex.: FULL HOUSE)',
        instruction: 'Use o bônus da Primeira Mão! Selecione Q+Q+Q+9+9 e ataque.',
        targetCategory: 'Full House',
        hand: [
          mkCard('ac4-1', 'Q', 'F'),
          mkCard('ac4-2', 'Q', 'E'),
          mkCard('ac4-3', 'Q', 'A'),
          mkCard('ac4-4', '9', 'W'),
          mkCard('ac4-5', '9', 'E'),
          mkCard('ac4-6', '4', 'W'),
          mkCard('ac4-7', '6', 'A')
        ],
        hintIds: ['ac4-1', 'ac4-2', 'ac4-3', 'ac4-4', 'ac4-5'],
        introDialogue: [
          {
            expression: 'eureka',
            text: 'Reparou no seu Escudo inicial ali na esquerda? Isso veio direto do Pacto da Égide Cristalina!'
          },
          {
            expression: 'focused',
            text: 'E o Pacto do Primeiro Golpe turbina sua primeira conjuração! Lance o Full House e conclua a Academia de Batalha!'
          }
        ],
        successDialogue: [
          {
            expression: 'cordial',
            text: 'Maravilha! Escudo garantido e dano turbinado sem ocupar nenhum slot de fada — contratos fecham qualquer build!'
          }
        ]
      }
    ],
    outroDialogue: [
      {
        expression: 'kawaii_cute',
        text: 'Parabéns, meu novo Calouro da Academia! Você completou todas as lições — e eu sobrevivi para comer meu bolo de cenoura com calda de chocolate em paz!'
      },
      {
        expression: 'cordial',
        text: 'Não esqueça de resgatar sua missão em Missões → Longas para ganhar seu XP e o título «Calouro da Academia»!'
      }
    ]
  }
];
