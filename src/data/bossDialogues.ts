import { Enemy, GameMode } from '../types';

export interface BossDialogueEntry {
  speakerName: string;
  speakerTitle: string;
  lines: string[];
  ruleCallout?: string;
  accentColor: string;
}

interface DialogueTemplate {
  lines: [string, string];
  accentColor: string;
}

const SPECIFIC_BOSS_DIALOGUES: Record<string, DialogueTemplate> = {
  'Silas, o Traidor': {
    lines: [
      'Aethelgard me pagava migalhas para vigiar o Bosque de Eldoria enquanto eu apodrecia na chuva. Agora cada espinho desta mata reconhece apenas o meu comando — sou Silas, o senhor da emboscada!',
      'Espalho minha peçonha entre as suas cartas ocultas: erga seu escudo se souber o que é bom para você, porque quem ataca de peito aberto neste bosque sangra!'
    ],
    accentColor: 'text-emerald-300'
  },
  'Bóris, Punho de Ferro': {
    lines: [
      'Mais um mago com panos limpos entrando no meu acampamento nas Colinas da Fenda? Minhas manoplas foram feitas para estilhaçar barreiras e arrancar coroas de acadêmicos.',
      'Cada carta que você lançar aqui vai custar ouro — e o resto da dívida eu cobro nos seus ossos.'
    ],
    accentColor: 'text-amber-300'
  },
  'Grak, o Chefe Goblin': {
    lines: [
      'Sou Grak, chefe da Caverna das Raízes Corrompidas! As Montanhas do Sul sempre pertenceram à minha horda antes dos magos chegarem com seus livros cheios de poeira.',
      'Mostre essas cartas bonitas se tiver coragem — vou rasgar uma por uma com o fio do meu machado!'
    ],
    accentColor: 'text-lime-300'
  },
  'Grak, o Desalmado': {
    lines: [
      'Você me derrubou uma vez e achou que a terra ia me segurar? O rancor das raízes me costurou de volta — agora eu sou Grak, o Desalmado!',
      'Cada golpe seu que eu aguentar só alimenta a minha fúria. Venha sentir o que nasce quando um goblin se recusa a morrer!'
    ],
    accentColor: 'text-emerald-400'
  },
  'Orok, o Destruidor': {
    lines: [
      'O Desfiladeiro de Basalto inteiro treme quando eu ergo minha marreta! Eu sou Orok, o Destruidor, campeão dos Ogros da Rocha — e já derrubei muralhas imperiais bem mais duras que a sua guarda.',
      'Sinta o peso da rocha viva: nenhuma barreira frágil aguenta o impacto de quem transforma fortalezas em poeira!'
    ],
    accentColor: 'text-orange-300'
  },
  'Grak, o Rei do Bosque Morto': {
    lines: [
      'Cada raiz desta caverna bebeu o sangue de conjuradores bem mais orgulhosos que você. Sou Grak, o Rei do Bosque Morto — e este reino podre obedece ao meu urro!',
      'A cada ataque meu que você sobreviver, fico mais faminto e arranco cartas direto da sua mão. Meu machado não perdoa covardia!'
    ],
    accentColor: 'text-emerald-300'
  },
  'Náiade, Rainha das Águas': {
    lines: [
      'Os Aquedutos Subterrâneos de Eldoria guardam o eco de todos os viajantes que ousaram olhar para a água negra. Sou Náiade, Rainha das Águas — e o fundo do rio já reservou um lugar para você.',
      'Lanço meu canto hipnótico sobre o seu baralho: uma carta da sua mão agora pertence a mim. Tente se libertar antes que a correnteza o arraste!'
    ],
    accentColor: 'text-cyan-300'
  },
  'Kaelor, Lança das Profundezas': {
    lines: [
      'As águas da Costa de Safira não respeitam túnicas secas nem pergaminhos frágeis. Sou Kaelor, Lança das Profundezas — e nenhuma força terrestre furará nosso bloqueio.',
      'Ergam-se as ondas sob a ponta do meu tridente! Mostre se a sua magia aguenta o peso do oceano.'
    ],
    accentColor: 'text-sky-300'
  },
  'Thalassor, o Inflexível': {
    lines: [
      'Guardei as Ruínas Inundadas de Maré-Alta por séculos contra piratas, tempestades e exércitos inteiros. Sou Thalassor, o Inflexível — e a Costa de Safira não se curva a forasteiros.',
      'A pressão do mar vai testar cada troca que você ainda imagina possuir. Sustente a sua postura diante das águas ou afunde!'
    ],
    accentColor: 'text-cyan-300'
  },
  'Thalassor, o Comandante': {
    lines: [
      'A Aliança da Costa ergueu o Forte de Safira para que nenhum invasor ditasse as leis do mar profundo. Sou Thalassor, Comandante destas águas!',
      'Em nome da nossa frota, imponho disciplina brutal sobre o seu duelo: nenhuma abertura será concedida e nenhuma carta voltará seca à sua mão!'
    ],
    accentColor: 'text-blue-300'
  },
  'Thalassor, a Fúria Oceânica': {
    lines: [
      'A maré deixou de obedecer e virou abismo. Não há ar, não há costa à vista — diante de você ergue-se Thalassor, a Fúria Oceânica!',
      'Selarei seus descartes sob toneladas de água negra e mergulharei cada nova carta sua no escuro. Respire fundo se ainda conseguir!'
    ],
    accentColor: 'text-cyan-200'
  },
  'Or’thak, o Patriarca': {
    lines: [
      'Eu ergui meu clã da rocha viva e do ferro cru do Desfiladeiro de Basalto. Sou Or’thak, Patriarca dos Ogros da Rocha — seu fogo e sua água não passam de brisa na minha pele.',
      'Meu núcleo de basalto corta pela metade o poder dos seus feitiços e ergue nova pedra a cada golpe seu. Quebre a montanha antes que ela caia sobre você!'
    ],
    accentColor: 'text-stone-300'
  },
  'Volcano, o Fogo do Vulcão': {
    lines: [
      'O ar das Montanhas Dracônicas rasga o pulmão de quem entra sem ser convidado. Eu sou Volcano, o braço ardente do Pináculo Cinzento!',
      'Minha fornalha encolhe a sua mão e devora suas sobras em brasas. Mostre se o seu grimório não vira cinza ao primeiro sopro!'
    ],
    accentColor: 'text-orange-400'
  },
  'Magmus, o Punho de Magma': {
    lines: [
      'Forjei cada músculo no coração derretido do Pináculo Cinzento. Sou Magmus, o Punho de Magma — e o Grupo Vulcano nunca deixa um invasor sair inteiro.',
      'Um soco meu carrega o peso inteiro desta cratera: até o seu melhor feitiço vai ferver antes de me arranhar!'
    ],
    accentColor: 'text-orange-300'
  },
  'Pyra, a Forja Viva': {
    lines: [
      'As pessoas temem o incêndio porque não entendem a têmpera. Sou Pyra, a Forja Viva — moldo guerreiros dignos e apago quem não merece arder.',
      'Reduzirei sua mão ao essencial em meio às chamas do Pináculo. Queime os excessos e prove o metal do seu espírito!'
    ],
    accentColor: 'text-amber-300'
  },
  'Igneous, o Gênio da Ignição': {
    lines: [
      'As Montanhas Dracônicas ardem desde o amanhecer do mundo sob a vontade do Grupo Vulcano. Sou Igneous, o Gênio da Ignição — o fogo primordial encarnado!',
      'Jogo a fúria desta fornalha sobre o seu grimório: menos espaço na sua mão, cartas reduzidas a cinzas a cada jogada. Sobrepuje o inferno se conseguir!'
    ],
    accentColor: 'text-rose-300'
  },
  'Elenari, Alta Sacerdotisa': {
    lines: [
      'Os elfos ancestrais esconderam a Floresta dos Murmúrios na fronteira espiritual para protegê-la da ganância mortal. Sou Elenari, Alta Sacerdotisa deste santuário proibido.',
      'Proíbo que você repita a mesma magia e cubro toda a nobreza do seu baralho com o véu das ilusões. Enxergue a verdade além das aparências ou parta!'
    ],
    accentColor: 'text-emerald-300'
  },
  'Alban, o Anjo Caído': {
    lines: [
      'Trezentos anos acorrentado no escuro por culpa de Kohn Zencard e Bia Noir! Rasguei o selo da Dimensão Espiritual no Deserto Norte trazendo toda a fúria das almas esquecidas — sou Alban, o Anjo Caído!',
      'Jogo sobre o seu destino as correntes da minha vingança: a primeira forma de magia que você conjurar prenderá sua mão até o fim. Me derrote se quiser continuar vivo!'
    ],
    accentColor: 'text-amber-200'
  },
  'Rive, Sombra 5': {
    lines: [
      'Enquanto a Capital do Reino sangra sob o nosso cerco, tolos como você ainda acreditam que uma vela vence o Sepulcro. Sou Rive, a Quinta Sombra da Organização.',
      'O meu trabalho é simples: sumir da sua vista antes que você entenda de onde veio o corte. Tente me acertar no escuro!'
    ],
    accentColor: 'text-purple-300'
  },
  'Rifour, Sombra 4': {
    lines: [
      'Você escapou de Rive? Não se ache especial — a minha lâmina dentro do Sepulcro das Sombras não deixa rastro nem aviso. Sou Rifour, a Quarta Sombra.',
      'Basta um único erro no ritmo das suas cartas para a noite inteira cair sobre o seu pescoço. Mostre seus reflexos!'
    ],
    accentColor: 'text-purple-300'
  },
  'Rothree, Sombra 3': {
    lines: [
      'O trono da Capital já balança com a nossa revolta, e você ainda caminha cego para dentro do Sepulcro. Sou Rothree, a Terceira Sombra!',
      'Jogo a penumbra sobre a certeza do seu baralho: quando o eclipse engole a luz, até a sua melhor mão vira dúvida!'
    ],
    accentColor: 'text-indigo-300'
  },
  'Rutwo, Sombra 2': {
    lines: [
      'Em toda a Organização das Sombras, apenas a vontade de Ryone está acima da minha. Sou Rutwo, a Segunda Sombra — e nenhum intruso manchará a antecâmara do nosso trono.',
      'Prepare-se para provar o amargo dos seus próprios feitiços voltando contra você. Daqui você não dá mais um passo!'
    ],
    accentColor: 'text-violet-300'
  },
  'Ryone, Sombra 1': {
    lines: [
      'Eu ergui o cerco à Capital e coroei a noite com mil eclipses silenciosos. Sou Ryone, a Primeira Sombra — o rei absoluto do Sepulcro das Sombras!',
      'Nobres, reis e coroas valem zero diante de mim: calo toda carta nobre do seu baralho e oculto suas jogadas na escuridão. Tente apagar o meu reinado!'
    ],
    accentColor: 'text-purple-200'
  },
  'Ro, o Olho do Apocalipse': {
    lines: [
      'As Sombras acreditavam controlar o abismo quando abriram as portas da Capital — mas eu sou o que espreita além do fim do mundo. Sou Ro, o Olho do Apocalipse!',
      'Já li cada carta do seu futuro antes do primeiro movimento: prendo uma peça da sua mão no meu olhar e silencio sua fada enquanto decido o seu fim.'
    ],
    accentColor: 'text-fuchsia-300'
  },
  'Albatraz Sensen': {
    lines: [
      'Os subsolos da Academia do Oeste guardam os pecados e o gênio da minha linhagem. Sou Albatraz Sensen, o último escudo antes do círculo de invocação de Kairo!',
      'Não entregarei este selo a qualquer aventureiro. Prove que a sua mente suporta a pressão de um Sensen antes de encarar o que há lá dentro!'
    ],
    accentColor: 'text-indigo-300'
  },
  'Kairo Sensen': {
    lines: [
      'Eles me chamaram de corrupto por ousar olhar além das muralhas que Will Sensen construiu. Kohn me selou por puro medo! Sou Kairo Sensen, o gênio da Luz que busca encontrar a verdade absoluta do universo.',
      'Jogo esta maldição sobre o seu grimório! Sua mente presa às minhas fórmulas e suas fadas silenciadas: mostre se merece ficar diante do Grande Kairo!'
    ],
    accentColor: 'text-violet-300'
  },
  'Zo, o Observador Soberano': {
    lines: [
      'Matéria, tempo e memória são apenas poeira girando ao redor da Singularidade. Eu sou Zo, o Observador Soberano — a Ameaça Superior do Vazio que contempla o colapso do universo sem piscar.',
      'Sua própria força só alimenta a gravidade do Vazio: encolho sua mão, calo suas fadas e sugo suas cartas para o nada. Enfrente o inevitável!'
    ],
    accentColor: 'text-purple-300'
  },
  'Kerubim, o Ministro': {
    lines: [
      'A Assembleia Divina rege a ordem da Dimensão Espiritual desde antes dos primeiros magos descobrirem a centelha arcana. Sou Kerubim, o Ministro dos Céus — e sua presença foi declarada heresia.',
      'Ajoelhe-se diante da lei sagrada agora ou sustente todo o rigor do julgamento celestial!'
    ],
    accentColor: 'text-yellow-200'
  },
  'Arthur, o Juiz': {
    lines: [
      'Nenhuma runa gasta em orgulho passa despercebida por esta corte. Sou Arthur, o Juiz da Assembleia Divina — e cada feitiço que você conjurou será pesado na balança eterna.',
      'Nenhum artifício impuro sobrevive ao meu veredito. Defenda sua alma com as melhores cartas que possuir!'
    ],
    accentColor: 'text-amber-200'
  },
  'Serafim, o Supremo': {
    lines: [
      'Eu sou o Alfa e o Ômega, o princípio da centelha arcana e o silêncio depois da última estrela. Sou Serafim, o Supremo — a vontade absoluta da Assembleia Divina!',
      'Não repita uma única forma de poder diante de mim, pois sua base será cortada pela metade e suas fadas emudecidas. Mostre a grandeza máxima dos mortais — ou seja julgado!'
    ],
    accentColor: 'text-yellow-300'
  },
  // Campeões do Torneio de Magia
  'Lira Valen': {
    lines: [
      'Ouviu o rugido do Coliseu? A arquibancada inteira da Academia Real pagou para ver fogo de verdade! Sou Lira Valen, a Piromante que transforma qualquer duelo em espetáculo.',
      'Se repetir a mesma jogada, minha Brasa da Variedade queima seu dano pela metade. Invente algo digno desta Grande Final!'
    ],
    accentColor: 'text-orange-300'
  },
  'Caelum Ardent': {
    lines: [
      'Atravessar a chave costeira não garante o troféu de prata. Sou Caelum Ardent, Duelista das Marés — e minhas correntes já afogaram dezenas de favoritos neste Coliseu.',
      'Minha Maré Sem Retorno tranca seus descartes desde o primeiro segundo. Vença apenas com o destino que vier à sua mão!'
    ],
    accentColor: 'text-cyan-300'
  },
  'Isolde Vane': {
    lines: [
      'Percebeu como a arena ficou silenciosa de repente? É o instante em que a minha magia já venceu metade do duelo. Sou Isolde Vane, Grã-Ilusionista Élfica.',
      'Lanço o meu véu sobre suas cartas nobres dentro deste Coliseu — descubra a verdade antes que o seu baralho se desfaça!'
    ],
    accentColor: 'text-emerald-300'
  },
  'Vespera Noir': {
    lines: [
      'O Clã Noir raramente perde tempo com troféus públicos — só descemos ao Coliseu para lembrar ao continente quem comanda a noite. Sou Vespera Noir.',
      'Suas fadas ficarão em silêncio e suas cartas sobrantes serão ceifadas a cada rodada. Tente quebrar a disciplina das sombras se tiver coragem!'
    ],
    accentColor: 'text-purple-300'
  },
  'Orin Zencard': {
    lines: [
      'A coroa suprema do Coliseu Arcano pertence ao sangue Zencard há gerações. Sou Orin Zencard — e admito que chegar diante de mim já o coloca acima de quase todo mago vivo.',
      'Mas neste palco final, nenhuma mão se repete, suas fadas calam diante da minha linhagem e o espaço encolhe. Tire minha coroa se conseguir!'
    ],
    accentColor: 'text-amber-300'
  }
};

const FLOOR_WORD_RE = /\bandar(es)?\b/i;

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

  const fallbackOrigin =
    options.mode === 'tournament'
      ? `o Coliseu Arcano`
      : options.mode === 'endless'
        ? `a Torre Infinita`
        : options.dungeonName || 'este domínio';

  const cleanTitle = enemy.title && !FLOOR_WORD_RE.test(enemy.title) ? `, ${enemy.title}` : '';

  const lowerIdentity = `${enemy.id || ''} ${enemy.name || ''}`.toLowerCase();
  const isCodedNonSpeaking =
    /enguia|javali|serpente|tubar|planta|rastejante|ceifador|besta guardi|endless-besta|xaroth|nyxor|vorath|malakor|aureon/.test(
      lowerIdentity
    );
  const isGiant = /gigante/.test(lowerIdentity);

  const fallbackFirstLine = isCodedNonSpeaking
    ? enemy.dialogue && !FLOOR_WORD_RE.test(enemy.dialogue)
      ? enemy.dialogue
      : 'KRRRK!! SHHHK...!!'
    : isGiant
      ? 'HRRRGH! Mim ser Gigante! Mim fazer chão inteiro tremer!'
      : enemy.dialogue && !FLOOR_WORD_RE.test(enemy.dialogue)
        ? `${enemy.dialogue} Sou ${enemy.name}${cleanTitle}!`
        : `Poucos chegam tão fundo em ${fallbackOrigin} para testemunhar a minha verdadeira força. Sou ${enemy.name}${cleanTitle}!`;

  const curseLines = isCodedNonSpeaking
    ? [fallbackFirstLine]
    : isGiant
      ? [
          fallbackFirstLine,
          'Gigante não recuar! Mim fazer mago pequeno voar longe!'
        ]
      : enemy.modifier
        ? [
            fallbackFirstLine,
            `Jogo ${enemy.modifier.name} sobre o seu grimório! Mostre se o seu baralho aguenta o peso desta maldição e me derrote se conseguir!`
          ]
        : [
            fallbackFirstLine,
            'Nenhuma misericórdia será concedida neste duelo. Saque suas melhores cartas e prove o seu valor!'
          ];

  if (options.mode === 'tournament') {
    if (options.floorNumber < 4) return null;
    if (specific) {
      return {
        speakerName: enemy.name,
        speakerTitle: options.roundName ? `${options.roundName}, ${enemy.title}` : enemy.title,
        lines: specific.lines,
        ruleCallout,
        accentColor: specific.accentColor
      };
    }
    return {
      speakerName: enemy.name,
      speakerTitle: options.roundName ? `${options.roundName}, ${enemy.title}` : enemy.title,
      lines: curseLines,
      ruleCallout,
      accentColor: 'text-amber-300'
    };
  }

  if (options.mode === 'endless') {
    if (floorRole !== 'boss') return null;
    if (specific) {
      return {
        speakerName: enemy.name,
        speakerTitle: 'Torre Infinita: Eco de Combate',
        lines: specific.lines,
        ruleCallout,
        accentColor: specific.accentColor
      };
    }
    return {
      speakerName: enemy.name,
      speakerTitle: 'Guardião da Torre Infinita',
      lines: curseLines,
      ruleCallout,
      accentColor: 'text-violet-300'
    };
  }

  // Modo Expedição: abre diálogo para todo chefe final e para todo chefe nomeado/poderoso
  if (floorRole !== 'boss') return null;
  if (!options.isFinalFloor && !specific) return null;

  const expeditionTitle = options.isFinalFloor
    ? `${options.dungeonName || 'Expedição'}, Guardião Final`
    : `${options.dungeonName || 'Expedição'}, ${enemy.title || 'Guardião'}`;

  if (specific) {
    return {
      speakerName: enemy.name,
      speakerTitle: expeditionTitle,
      lines: specific.lines,
      ruleCallout,
      accentColor: specific.accentColor
    };
  }

  return {
    speakerName: enemy.name,
    speakerTitle: expeditionTitle,
    lines: curseLines,
    ruleCallout,
    accentColor: 'text-amber-300'
  };
}
