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
  requiresOpenGrimoire?: boolean;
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

export function isAcademyStageUnlocked(stageId: AcademyStageId, completedStages: number[]): boolean {
  return stageId === 1 || completedStages.includes(stageId - 1);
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
    title: 'Fase 1 — Arena, Grimório & Mãos de Pôquer',
    shortTitle: 'Grimório & Mãos',
    summary: 'Conheça a tela de batalha, abra o Grimório para consultar os feitiços e aprenda Par, Trinca, Descarte e Full House.',
    steps: [
      {
        id: 's1-open-grimoire',
        goalLabel: 'Abra o GRIMÓRIO (botão destacado à esquerda)',
        instruction: 'Clique no Grimório Ativo / ícone de livro na barra esquerda para consultar feitiços e mãos de pôquer, depois feche.',
        requiresOpenGrimoire: true,
        hand: [
          mkCard('ac1a-1', '7', 'W'),
          mkCard('ac1a-2', '7', 'F'),
          mkCard('ac1a-3', 'K', 'E'),
          mkCard('ac1a-4', '4', 'A'),
          mkCard('ac1a-5', '9', 'W'),
          mkCard('ac1a-6', '2', 'E'),
          mkCard('ac1a-7', 'J', 'F')
        ],
        hintIds: [],
        introDialogue: [
          {
            expression: 'cordial',
            text: 'Olá, calouro! Seja muito bem-vindo à Academia de Batalha do Leste! Eu sou a Professora Alice Voltia e vou te guiar passo a passo — prometo pegar leve... pelo menos no começo!'
          },
          {
            expression: 'thinking',
            text: 'Em Card From Fate, seu objetivo é vencer monstros e chefes de expedições combinando cartas em mãos de pôquer. Cada combinação conjura um feitiço cujo dano final multiplica Dano × Burst!'
          },
          {
            expression: 'eureka',
            text: 'Vamos nos localizar na tela: na esquerda ficam sua Vida, Escudo, Mãos, Descartes e a caixa «Mão Ativa» com o cálculo do feitiço. No topo direito aparece o Oponente e a próxima ação dele.'
          },
          {
            expression: 'cordial',
            text: 'Aqui embaixo ficam suas cartas, os botões de Jogar, Ordenar e Descartar, e no canto inferior direito está o seu Baralho. Antes de atacar, clique no Grimório (destacado na esquerda) para ver todos os feitiços e mãos de pôquer disponíveis — depois é só fechar!'
          }
        ],
        successDialogue: [
          {
            expression: 'kawaii_cute',
            text: 'Muito bem! Sempre que bater aquela dúvida sobre qual combinação formar ou qual feitiço ela conjura, seu Grimório vai estar ali no canto esquerdo para te salvar!'
          }
        ]
      },
      {
        id: 's1-pair',
        goalLabel: 'Conjure um PAR (7 + 7)',
        instruction: 'Clique nos dois 7 abaixo, confira o feitiço na caixa «Mão Ativa» à esquerda e toque em JOGAR MÃO.',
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
            expression: 'wink_smirk',
            text: 'Agora sim, hora de sujar as mãos de magia! Vamos começar pela combinação clássica mais simples: um Par (duas cartas de mesmo número).'
          },
          {
            expression: 'cordial',
            text: 'Selecione os dois 7 na sua mão aqui embaixo. Observe a caixa «Mão Ativa» na esquerda mostrando Dano × Burst antes de confirmar em «JOGAR MÃO»!'
          }
        ],
        successDialogue: [
          {
            expression: 'eureka',
            text: 'Isso aí! Viu como as cartas pontuaram em sequência e o ataque saiu direto no Espantalho? Quanto maior a soma dos valores e o Burst da mão, mais forte fica o golpe!'
          }
        ]
      },
      {
        id: 's1-three',
        goalLabel: 'Conjure uma TRINCA (K + K + K)',
        instruction: 'Selecione os três Reis (K) abaixo e clique em JOGAR MÃO.',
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
            expression: 'focused',
            text: 'Quanto mais rara a mão de pôquer, mais poderoso é o feitiço! Repare na sua mão que agora temos três Reis (K) — e cartas nobres (J, Q, K) valem 10 de Dano cada!'
          },
          {
            expression: 'cordial',
            text: 'Junte os três Reis (K) para conjurar uma Trinca e sinta a diferença na caixa «Mão Ativa»!'
          }
        ],
        successDialogue: [
          {
            expression: 'kawaii_cute',
            text: 'Uau! Até o Espantalho deu uma balançada forte — e olha que esse coitado aguenta aula há anos sem reclamar!'
          }
        ]
      },
      {
        id: 's1-discard-fullhouse',
        goalLabel: 'DESCARTAR 2 cartas e conjurar FULL HOUSE',
        instruction: 'Selecione o 4 e o 6 e clique em DESCARTAR (abaixo à direita) para puxar o terceiro Q do Baralho. Depois jogue Q+Q+Q+9+9.',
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
            text: 'Ei, não faça essa carinha só porque a mão não veio pronta! Um verdadeiro mago não chora para a sorte — ele usa o Descarte para moldar o próprio Baralho.'
          },
          {
            expression: 'thinking',
            text: 'Na barra esquerda você vê quantos Descartes restam na luta. Selecione as cartas 4 e 6 e toque no botão «DESCARTAR» no canto inferior direito para comprar cartas novas do seu Baralho.'
          },
          {
            expression: 'focused',
            text: 'Quando a terceira Dama (Q) chegar, junte a Trinca de Q com o Par de 9 para lançar um poderoso Full House!'
          }
        ],
        successDialogue: [
          {
            expression: 'cordial',
            text: 'Espetacular! Saber descartar na hora certa transforma qualquer mão difícil em uma vitória brilhante!'
          }
        ]
      }
    ],
    outroDialogue: [
      {
        expression: 'cordial',
        text: 'Fase 1 concluída com nota dez! Você já sabe ler a tela, consultar o Grimório, descartar cartas e conjurar mãos de pôquer.'
      },
      {
        expression: 'wink_smirk',
        text: 'Sem descanso ainda — vamos direto para a Fase 2 descobrir o que cada um dos 4 naipes do Grimório Élfico faz!'
      }
    ]
  },
  {
    id: 2,
    title: 'Fase 2 — Os 4 Naipes Élficos',
    shortTitle: '4 Naipes',
    summary: 'Teste Flush de Água (cura), Terra (escudo pesado), Fogo (maior dano e burst) e Ar (escudo e cura juntos).',
    startHp: 210,
    steps: [
      {
        id: 's2-water',
        goalLabel: 'Conjure FLUSH de ÁGUA (5 cartas 💧)',
        instruction: 'Selecione as 5 cartas azuis de Água (W) para curar bastante Vida.',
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
            text: 'Olha só na barra esquerda: deixei sua Vida um pouquinho abaixo do máximo de propósito — relaxa, é só para a aula ficar prática!'
          },
          {
            expression: 'eureka',
            text: 'O naipe com mais cartas na sua jogada define o elemento do feitiço (em empate, vale a carta mais à esquerda). Um Flush usa 5 cartas do mesmo naipe! Jogue 5 cartas de Água (W) para receber uma grande cura de Vida!'
          }
        ],
        successDialogue: [
          {
            expression: 'kawaii_cute',
            text: 'Viu sua barra verde de Vida subindo lá na esquerda? Água é o naipe mestre em cura — essencial para aguentar expedições compridas!'
          }
        ]
      },
      {
        id: 's2-earth',
        goalLabel: 'Conjure FLUSH de TERRA (5 cartas 🌿)',
        instruction: 'Selecione as 5 cartas verdes/marrons de Terra (E) para erguer um Escudo pesado.',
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
            text: 'Agora conheça a Terra! Quando um chefe anunciar um ataque forte ali no topo direito, o Escudo é sua melhor defesa: ele absorve o golpe antes de tocar na sua Vida.'
          },
          {
            expression: 'cordial',
            text: 'Selecione as 5 cartas de Terra (E) e conjure um Flush para erguer uma muralha sólida!'
          }
        ],
        successDialogue: [
          {
            expression: 'wink_smirk',
            text: 'Que barreira firme! Repare na barra azul de Escudo logo abaixo da sua Vida na esquerda — você ficou protegido de verdade!'
          }
        ]
      },
      {
        id: 's2-fire',
        goalLabel: 'Conjure FLUSH de FOGO (5 cartas 🔥)',
        instruction: 'Selecione as 5 cartas vermelhas de Fogo (F) para sentir o maior Dano e Burst.',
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
            text: 'Atenção redobrada com o Fogo! Ele não cura nem gera Escudo, mas não existe nada mais explosivo entre os 4 naipes élficos.'
          },
          {
            expression: 'fierce',
            text: 'O Fogo entrega o MAIOR Dano e o MAIOR Burst dentre todos os naipes do Grimório Élfico Comum! Selecione as 5 cartas de Fogo (F) e mande ver no Espantalho!'
          }
        ],
        successDialogue: [
          {
            expression: 'surprised',
            text: 'Uooou! Que estouro absurdo! Viu como o Burst disparou lá na esquerda? É com Fogo que se derrete a barra de Vida dos chefes!'
          }
        ]
      },
      {
        id: 's2-air',
        goalLabel: 'Conjure FLUSH de AR (5 cartas 🌪)',
        instruction: 'Selecione as 5 cartas de Ar (A) para proteger com Escudo e curar Vida ao mesmo tempo.',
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
            text: 'Por último, o versátil Ar! Diferente do Fogo (que concentra o maior Dano e Burst), o Ar equilibra ataque com sobrevivência completa.'
          },
          {
            expression: 'cordial',
            text: 'Ele protege com Escudo E cura sua Vida ao mesmo tempo! Selecione as 5 cartas de Ar (A) e veja os dois bônus subindo juntos!'
          }
        ],
        successDialogue: [
          {
            expression: 'cordial',
            text: 'Perfeito! Escudo firme e Vida recuperada numa única jogada! O Ar é ótimo quando você precisa atacar sem baixar a guarda.'
          }
        ]
      }
    ],
    outroDialogue: [
      {
        expression: 'cordial',
        text: 'Resumindo bem certinho: Água cura bastante, Terra ergue um Escudo pesado, Fogo entrega o maior Dano e Burst entre os quatro, e o Ar protege com Escudo e cura ao mesmo tempo!'
      },
      {
        expression: 'eureka',
        text: 'Agora que você domina os naipes élficos, siga comigo para a Fase 3 conhecer as Fadas e o Bazar!'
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
        text: 'Entre as lutas de uma expedição você visita o Bazar! É lá que você gasta o Ouro (mostrado no topo esquerdo como $) para fortalecer sua estratégia.'
      },
      {
        expression: 'cordial',
        text: 'As Fadas são o coração dos combos gigantes em Card From Fate. Deixei $60 de Ouro na sua bolsa — compre todas as 5 Fadas sintonizadas com Água (o 1º naipe do Grimório Élfico) e depois clique em Avançar!'
      }
    ],
    bazarPrompt: 'Compre as 5 fadas de sinergia de Água para ver a corrente completa em combate!',
    steps: [
      {
        id: 's3-synergy-flush',
        goalLabel: 'Conjure FLUSH de ÁGUA com 5 Fadas',
        instruction: 'Selecione as 5 cartas de Água (W) e observe a barra de Fadas no topo disparando em ordem!',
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
            text: 'Olha que belezinhas ali em cima da arena na barra «FADAS (5/5)»! Se quiser ler o efeito de qualquer uma, é só passar o mouse ou tocar sobre ela.'
          },
          {
            expression: 'wink_smirk',
            text: 'Elas sempre disparam da esquerda para a direita — por isso colocar somas de Burst antes de multiplicadores ×Burst faz o dano disparar! Jogue um Flush de Água e acompanhe a reação em cadeia!'
          }
        ],
        successDialogue: [
          {
            expression: 'eureka',
            text: 'BOOOM! Viu como cada fada ligou em sequência com as suas cartas de Água? É assim que você transforma um feitiço simples em um golpe colossal!'
          }
        ]
      }
    ],
    outroDialogue: [
      {
        expression: 'cordial',
        text: 'Dica de veterana: durante as lutas você pode arrastar ou mover as fadas para mudar a ordem de ativação. Agora vamos para a lição final: os Contratos!'
      }
    ]
  },
  {
    id: 4,
    title: 'Fase 4 — Poder dos Contratos',
    shortTitle: 'Contratos',
    summary: 'Assine 2 contratos simples no Bazar e teste os bônus permanentes na batalha final da Academia.',
    startCoins: 60,
    bazarMode: 'contracts',
    bazarContractIds: [
      'contract-escudo-quartzo',
      'contract-primeiro-golpe'
    ],
    bazarIntroDialogue: [
      {
        expression: 'thinking',
        text: 'Diferente das Fadas, Contratos não ocupam nenhum espaço ali no topo! Eles gravam regras e bônus permanentes que valem durante toda a expedição.'
      },
      {
        expression: 'cordial',
        text: 'No Bazar à frente separei $60 de Ouro e 2 Contratos clássicos: um dá Escudo inicial e o outro turbina sua primeira mão de cada combate. Assine os dois e clique em Avançar!'
      }
    ],
    bazarPrompt: 'Assine os 2 contratos de exemplo no Bazar para concluir a lição final!',
    steps: [
      {
        id: 's4-contracts-hand',
        goalLabel: 'Conjure FULL HOUSE (Q+Q+Q+9+9)',
        instruction: 'Repare no Escudo inicial à esquerda e no botão Contratos Ativos abaixo. Selecione Q+Q+Q+9+9 e ataque!',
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
            text: 'Reparou no seu Escudo já cheio ali na barra esquerda? E ali embaixo, no botão roxo «Contratos Ativos», você pode conferir todos os seus pactos e também o seu Baralho completo!'
          },
          {
            expression: 'focused',
            text: 'Como esta é sua primeira conjuração da luta, o Pacto do Primeiro Golpe já vai turbinar o dano. Lance o Full House (Q+Q+Q+9+9) para se formar na Academia!'
          }
        ],
        successDialogue: [
          {
            expression: 'cordial',
            text: 'Sensacional! Contratos, Fadas, Naipes, Grimório e Descarte — você agora entende tudo o que precisa para conquistar as expedições!'
          }
        ]
      }
    ],
    outroDialogue: [
      {
        expression: 'kawaii_cute',
        text: 'Parabéns, meu mais novo Calouro da Academia de Batalha do Leste! Agora sim eu mereço uma fatia enorme de bolo de cenoura com calda de chocolate para comemorar a sua formatura!'
      },
      {
        expression: 'cordial',
        text: 'Quando voltar ao menu principal, abra Missões → Longas para resgatar seu XP e o título «Calouro da Academia». Boa sorte nas expedições — e vê se não queima meu bolo com um Flush de Fogo!'
      }
    ]
  }
];
