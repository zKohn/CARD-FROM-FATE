import { Enemy, GameMode } from '../types';

export interface BossDialogueEntry {
  speakerName: string;
  speakerTitle: string;
  lines: string[];
  ruleCallout?: string;
  accentColor: string;
}

interface DialogueTemplate {
  lines: string[];
  accentColor: string;
}

const SPECIFIC_BOSS_DIALOGUES: Record<string, DialogueTemplate> = {
  'Silas, o Traidor': {
    lines: [
      'Aethelgard me pagava migalhas para vigiar esta floresta podre. Agora os espinhos obedecem a mim.',
      'Suas cartas não vão protegê-lo da minha emboscada — quem baixa a guarda neste bosque sangra.'
    ],
    accentColor: 'text-emerald-300'
  },
  'Bóris, Punho de Ferro': {
    lines: [
      'Mais um mago com panos limpos entrando no meu acampamento? Minhas manoplas foram feitas para estilhaçar barreiras.',
      'Cada carta que você lançar aqui vai custar ouro — e o resto eu cobro nos seus ossos.'
    ],
    accentColor: 'text-amber-300'
  },
  'Grak, o Chefe Goblin': {
    lines: [
      'As raízes desta caverna são minhas! Nenhum humano de grimório vai roubar meu trono!',
      'Mostre essas cartas bonitas... vou rasgar todas com meu machado!'
    ],
    accentColor: 'text-lime-300'
  },
  'Grak, o Desalmado': {
    lines: [
      'Você me derrubou uma vez e acha que acabou? O ódio das raízes me costurou de volta.',
      'Cada golpe seu que eu aguentar só vai me deixar mais faminto e mais forte!'
    ],
    accentColor: 'text-emerald-400'
  },
  'Grak, o Destruidor': {
    lines: [
      'A pedra da ravina treme quando eu caminho! Nenhuma muralha ou escudo segura meu avanço.',
      'Vamos ver quanto tempo um mago aguenta antes de cair sob meu peso!'
    ],
    accentColor: 'text-orange-300'
  },
  'Grak, o Rei do Bosque Morto': {
    lines: [
      'Chegou ao coração podre do meu reino. Cada raiz aqui já bebeu o sangue de conjuradores mais fortes que você.',
      'Meu machado não perdoa covardia — sobreviva se for capaz!'
    ],
    accentColor: 'text-emerald-300'
  },
  'Sereia': {
    lines: [
      'Ouça as correntes subterrâneas... elas cantam o nome da carta que você não conseguirá soltar.',
      'Muitos magos vieram buscar silêncio nestas águas. Todos ficaram para sempre.'
    ],
    accentColor: 'text-cyan-300'
  },
  'Tritão': {
    lines: [
      'As águas de Maré-Alta reconhecem apenas a força. Suas runas secas não têm poder aqui.',
      'Prepare-se para a fúria do tridente!'
    ],
    accentColor: 'text-sky-300'
  },
  'Thalassor, o Inflexível': {
    lines: [
      'Guardei estas ruínas por séculos contra saqueadores e tempestades. Não recuarei diante de um forasteiro.',
      'A pressão do oceano vai testar cada descarte que você ainda imagina ter.'
    ],
    accentColor: 'text-cyan-300'
  },
  'Thalassor, o Comandante': {
    lines: [
      'A aliança da costa não se ajoelha! Em nome dos nossos mortos, suas cartas serão afogadas.',
      'Lute com disciplina, mago — pois eu não darei nenhuma abertura.'
    ],
    accentColor: 'text-blue-300'
  },
  'Thalassor, a Fúria Oceânica': {
    lines: [
      'A maré virou abismo. Não há ar, não há trocas, não há piedade sob toneladas de água negra.',
      'Deixe suas cartas submersas afundarem junto com a sua esperança!'
    ],
    accentColor: 'text-cyan-200'
  },
  'Gor’thak, o Patriarca': {
    lines: [
      'Eu ergui meu clã da rocha viva e do basalto. Seu fogo e sua água não passam de brisa na minha pele.',
      'Se quiser o respeito da ravina, quebre meu núcleo de pedra antes que eu quebre você!'
    ],
    accentColor: 'text-stone-300'
  },
  'Volcano, o Fogo do Vulcão': {
    lines: [
      'Sinta o ar queimar seus pulmões! O Pináculo não aceita sangue frio nem hesitação.',
      'Suas cartas virarão cinza antes de tocarem meu peito!'
    ],
    accentColor: 'text-orange-400'
  },
  'Magmus, o Punho de Magma': {
    lines: [
      'Cada soco meu carrega o peso da montanha derretida. Até seu melhor feitiço vai ferver.',
      'Mostre se você resiste à fornalha antes que eu feche a saída!'
    ],
    accentColor: 'text-orange-300'
  },
  'Pyra, a Forja Viva': {
    lines: [
      'As chamas aqui não destroem — elas moldam ou apagam quem não merece arder.',
      'Reduza sua mão ao essencial, pois meu calor vai incinerar todo excesso!'
    ],
    accentColor: 'text-amber-300'
  },
  'Igneous, o Gênio da Ignição': {
    lines: [
      'O ápice do Pináculo Cinzento arde para aqueles que ousam desafiar o fogo primordial.',
      'Reduza suas opções, queime suas sobras e enfrente o núcleo da ignição!'
    ],
    accentColor: 'text-rose-300'
  },
  'Elenari, Alta Sacerdotisa': {
    lines: [
      'Os elfos ancestrais esconderam este bosque por um motivo. A nobreza do seu baralho não enxergará a verdade aqui.',
      'Não repita o mesmo truque duas vezes — minhas ilusões punem a previsibilidade.'
    ],
    accentColor: 'text-emerald-300'
  },
  'Alban, o Anjo Caído': {
    lines: [
      'Trezentos anos preso por culpa de Kohn Zencard e Bia Noir! Você faz ideia de quanto rancor cabe no selo de um anjo?',
      'Quando você escolher sua primeira mão, vou acorrentar seu destino nela até o último suspiro.'
    ],
    accentColor: 'text-amber-200'
  },
  'Rive, Sombra 5': {
    lines: [
      'Sou o quinto degrau do Sepulcro — e o primeiro a testar se você ainda enxerga no escuro.',
      'Tente acertar o que já sumiu.'
    ],
    accentColor: 'text-purple-300'
  },
  'Rifour, Sombra 4': {
    lines: [
      'Você passou por Rive? Sorte de iniciante. Minha lâmina não faz barulho nem deixa aviso.',
      'No Sepulcro, hesitar uma rodada é morrer duas.'
    ],
    accentColor: 'text-purple-300'
  },
  'Rothree, Sombra 3': {
    lines: [
      'Metade das Sombras já caiu, mas a noite fica mais densa a cada andar.',
      'O eclipse não apaga só a luz — apaga a certeza das suas cartas.'
    ],
    accentColor: 'text-indigo-300'
  },
  'Rutwo, Sombra 2': {
    lines: [
      'Apenas Ryone está acima de mim na ordem antiga. Não permitirei que seu nome chegue ao trono.',
      'Prepare-se para ver seus próprios feitiços voltarem contra você!'
    ],
    accentColor: 'text-violet-300'
  },
  'Ryone, Sombra 1': {
    lines: [
      'O trono das Sombras foi coroado no silêncio de mil eclipses. Nobres e reis não valem nada aqui.',
      'Quando sua coroa se apagar nas minhas mãos, o Sepulcro lembrará do meu nome.'
    ],
    accentColor: 'text-purple-200'
  },
  'Ro, o Olho do Apocalipse': {
    lines: [
      'Eu não reajo ao que você joga. Eu já li seu baralho inteiro antes mesmo do primeiro corte.',
      'Seu destino está preso na minha pupila — e uma das suas fadas dormirá enquanto eu decido seu fim.'
    ],
    accentColor: 'text-fuchsia-300'
  },
  'Albatraz Sensen': {
    lines: [
      'A linhagem Sensen sempre pagou o preço da genialidade. Protegerei este laboratório com cada selo restante.',
      'Se quiser confrontar Kairo, primeiro prove que sua mente é mais forte que a minha!'
    ],
    accentColor: 'text-indigo-300'
  },
  'Kairo Sensen': {
    lines: [
      'Eles me chamaram de corrupto por ousar olhar além das muralhas que Will Sensen construiu. Kohn me selou por medo!',
      'Cinco cartas exatas, uma mente presa às minhas fórmulas e fadas silenciadas. Mostre se merece estar diante do meu gênio!'
    ],
    accentColor: 'text-violet-300'
  },
  'Observador': {
    lines: [
      'Contemple o Vórtice. Matéria, tempo e cartas dobram-se diante da Singularidade.',
      'Cada golpe seu alimenta a gravidade do abismo — reduza sua mão e aceite a inevitabilidade.'
    ],
    accentColor: 'text-purple-300'
  },
  'Kerubim, o Ministro': {
    lines: [
      'Em nome da Assembleia Divina, sua presença foi declarada irregular.',
      'Ajoelhe-se diante da lei ou sustente o julgamento dos céus!'
    ],
    accentColor: 'text-yellow-200'
  },
  'Arthur, o Juiz': {
    lines: [
      'Cada feitiço que você conjurou será pesado na balança da justiça celestial.',
      'Nenhum artifício impuro passará pelo veredito deste salão.'
    ],
    accentColor: 'text-amber-200'
  },
  'Serafim, o Supremo': {
    lines: [
      'Alfa e Ômega. Eu sou o princípio da centelha arcana e o silêncio depois da última estrela.',
      'Não repita uma única forma de poder diante de mim. Mostre a grandeza máxima da humanidade — ou seja julgado!'
    ],
    accentColor: 'text-yellow-300'
  },
  // Campeões do Torneio de Magia
  'Lira Valen': {
    lines: [
      'Bem-vindo à Grande Final da Academia! A arquibancada inteira quer fogo — e eu nunca decepciono.',
      'Mostre variedade nas suas mãos, pois minhas chamas queimam feitiços repetidos pela metade!'
    ],
    accentColor: 'text-orange-300'
  },
  'Caelum Ardent': {
    lines: [
      'Você navegou bem até aqui, mas o duelo final de prata não tolera hesitação.',
      'A maré tranca seus descartes — lute apenas com o destino que vier à sua mão!'
    ],
    accentColor: 'text-cyan-300'
  },
  'Isolde Vane': {
    lines: [
      'Sente o silêncio da arena? É o momento em que minhas ilusões escondem o que você mais precisa ver.',
      'Suas cartas nobres estarão sob meu véu. Descubra a verdade antes que o duelo acabe.'
    ],
    accentColor: 'text-emerald-300'
  },
  'Vespera Noir': {
    lines: [
      'O Clã Noir raramente entra em torneios — entramos apenas para lembrar ao continente quem comanda a noite.',
      'Suas fadas ficarão em silêncio e suas cartas sobrantes serão ceifadas a cada rodada.'
    ],
    accentColor: 'text-purple-300'
  },
  'Orin Zencard': {
    lines: [
      'A coroa suprema do Coliseu pertence à minha linhagem há gerações. Chegar aqui já o coloca entre os maiores.',
      'Mas neste palco final, nenhuma mão se repete, nenhuma fada fala fora da hora e o espaço encolhe. Surpreenda-me!'
    ],
    accentColor: 'text-amber-300'
  }
};

export function resolveBossIntroDialogue(
  enemy: Enemy,
  options: {
    mode: GameMode;
    isFinalFloor: boolean;
    floorNumber: number;
    roundName?: string;
    dungeonName?: string;
  }
): BossDialogueEntry | null {
  const floorRole = (enemy as { floorRole?: string }).floorRole;
  const specific = SPECIFIC_BOSS_DIALOGUES[enemy.name];
  const ruleCallout = enemy.modifier
    ? `${enemy.modifier.name}: ${enemy.modifier.description}`
    : undefined;

  if (options.mode === 'tournament') {
    if (options.floorNumber < 4) return null;
    if (specific) {
      return {
        speakerName: enemy.name,
        speakerTitle: options.roundName ? `${options.roundName} • ${enemy.title}` : enemy.title,
        lines: specific.lines,
        ruleCallout,
        accentColor: specific.accentColor
      };
    }
    return {
      speakerName: enemy.name,
      speakerTitle: options.roundName ? `${options.roundName} • ${enemy.title}` : enemy.title,
      lines: [
        enemy.dialogue || 'Este duelo decidirá quem segue para o trono do Coliseu.',
        `Prepare-se para a ${options.roundName || 'batalha decisiva'}!`
      ],
      ruleCallout,
      accentColor: 'text-amber-300'
    };
  }

  if (options.mode === 'endless') {
    if (floorRole !== 'boss') return null;
    if (specific) {
      return {
        speakerName: enemy.name,
        speakerTitle: `Torre Infinita • Andar ${options.floorNumber}`,
        lines: [
          ...specific.lines,
          `Neste Andar ${options.floorNumber}, meu eco é ainda mais implacável.`
        ],
        ruleCallout,
        accentColor: specific.accentColor
      };
    }
    return {
      speakerName: enemy.name,
      speakerTitle: `Guardião da Torre Infinita • Andar ${options.floorNumber}`,
      lines: [
        enemy.dialogue || 'Poucos chegam tão alto na espiral infinita.',
        `Sobreviva ao Andar ${options.floorNumber} se quiser continuar subindo!`
      ],
      ruleCallout,
      accentColor: 'text-violet-300'
    };
  }

  // Modo Expedição: abre diálogo para todo chefe final e para todo chefe nomeado/poderoso de andar
  if (floorRole !== 'boss') return null;
  if (!options.isFinalFloor && !specific) return null;

  if (specific) {
    return {
      speakerName: enemy.name,
      speakerTitle: options.isFinalFloor
        ? `${options.dungeonName || 'Expedição'} • Guardião Final`
        : `${options.dungeonName || 'Expedição'} • Andar ${options.floorNumber}`,
      lines: specific.lines,
      ruleCallout,
      accentColor: specific.accentColor
    };
  }

  return {
    speakerName: enemy.name,
    speakerTitle: options.isFinalFloor
      ? `${options.dungeonName || 'Expedição'} • Guardião Final`
      : `${options.dungeonName || 'Expedição'} • Andar ${options.floorNumber}`,
    lines: [
      enemy.dialogue || 'Seu avanço termina neste salão.',
      'Mostre o verdadeiro poder do seu grimório!'
    ],
    ruleCallout,
    accentColor: 'text-amber-300'
  };
}
