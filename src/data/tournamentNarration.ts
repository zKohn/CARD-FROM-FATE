export type LuckDuckExpression =
  | 'excited'
  | 'shocked'
  | 'smug'
  | 'cat_love'
  | 'book_nerd'
  | 'sweat'
  | 'victory';

export type LuckDuckCrowdLevel = 'ambient' | 'applause' | 'cheer' | 'wild';

export type TournamentNarrationCategory =
  | 'round_intro'
  | 'player_spell_normal'
  | 'player_spell_huge'
  | 'player_spell_elemental'
  | 'player_joker_transform'
  | 'enemy_spell_cast'
  | 'round_victory'
  | 'tournament_champion'
  | 'defeat';

export interface LuckDuckDialogueLine {
  expression: LuckDuckExpression;
  text: string;
}

export interface LuckDuckDialogueEntry {
  id: string;
  category: TournamentNarrationCategory;
  crowdLevel: LuckDuckCrowdLevel;
  lines: LuckDuckDialogueLine[];
}

export interface LuckDuckTemplateContext {
  player: string;
  enemy: string;
  spell?: string;
  damage?: string;
  round?: string;
  grimoire?: string;
}

/**
 * Catálogo oficial de narração sensacionalista de Luck Duck no Torneio de Magia.
 * 106 falas únicas (curtas e multi-parte) cobrindo Fase de Grupos, Mata-Mata e todos os momentos do duelo.
 */
export const TOURNAMENT_NARRATIONS: LuckDuckDialogueEntry[] = [
  // ================= ROUND INTRO (15) =================
  {
    id: 'ld-intro-1',
    category: 'round_intro',
    crowdLevel: 'ambient',
    lines: [
      {
        expression: 'excited',
        text: 'ALÔ, COLISEU ARCANO! Aqui é Luck Duck, o repórter mais corajoso do jornalismo mágico, trazendo {round}: {player} contra {enemy}!'
      }
    ]
  },
  {
    id: 'ld-intro-2',
    category: 'round_intro',
    crowdLevel: 'cheer',
    lines: [
      {
        expression: 'excited',
        text: 'Segurem seus chapéus pontudos! As arquibancadas estão pegando fogo — e ainda nem saiu o primeiro feitiço!'
      },
      {
        expression: 'smug',
        text: 'Eu até deixei meu gato Sr. Bigodes em casa porque ele tenta pegar as faíscas da transmissão. Que comece {round}!'
      }
    ]
  },
  {
    id: 'ld-intro-3',
    category: 'round_intro',
    crowdLevel: 'ambient',
    lines: [
      {
        expression: 'book_nerd',
        text: 'Conferi três enciclopédias antigas e um almanaque de duelos só para esta luta! {player} empunha {grimoire} diante de {enemy}!'
      },
      {
        expression: 'excited',
        text: 'Se isso não virar capa do Jornal dos Magos amanhã, eu engulo meu próprio bloco de notas!'
      }
    ]
  },
  {
    id: 'ld-intro-4',
    category: 'round_intro',
    crowdLevel: 'applause',
    lines: [
      {
        expression: 'cat_love',
        text: 'Miau — digo, QUACK! Perdoem, acabei de ler um livro sobre gatos familiares antes de entrar no ar! Agora é sério: {player} vs {enemy}!'
      }
    ]
  },
  {
    id: 'ld-intro-5',
    category: 'round_intro',
    crowdLevel: 'cheer',
    lines: [
      {
        expression: 'excited',
        text: 'ATENÇÃO, REDAÇÃO! Liga as câmeras de cristal porque {round} promete estourar o medidor de mana do estádio!'
      }
    ]
  },
  {
    id: 'ld-intro-6',
    category: 'round_intro',
    crowdLevel: 'ambient',
    lines: [
      {
        expression: 'smug',
        text: 'Olhem o brilho nos olhos de {player}! Olhem a postura de {enemy}! E olhem o tamanho do meu microfone novinho!'
      },
      {
        expression: 'excited',
        text: 'As apostas imaginárias já estão à mil! Mostrem magia de verdade, duelistas!'
      }
    ]
  },
  {
    id: 'ld-intro-7',
    category: 'round_intro',
    crowdLevel: 'applause',
    lines: [
      {
        expression: 'book_nerd',
        text: 'Nada aquece mais meu coração de repórter do que o cheiro de grimório recém-aberto... e de pipoca da arquibancada norte!'
      }
    ]
  },
  {
    id: 'ld-intro-8',
    category: 'round_intro',
    crowdLevel: 'cheer',
    lines: [
      {
        expression: 'shocked',
        text: 'URGENTE! A fila para comprar ingressos deu três voltas no Coliseu só para assistir {round}!'
      },
      {
        expression: 'excited',
        text: 'E quem ganha é você, caro telespectador! Vai começar!'
      }
    ]
  },
  {
    id: 'ld-intro-9',
    category: 'round_intro',
    crowdLevel: 'wild',
    lines: [
      {
        expression: 'victory',
        text: 'CHEGOU A HORA SUPREMA! O público já está de pé, os tambores tremem e até os bibliotecários fecharam os livros para ver isso!'
      },
      {
        expression: 'excited',
        text: 'É {player} contra {enemy} em {round}! Que os grimórios decidam o destino!'
      }
    ]
  },
  {
    id: 'ld-intro-10',
    category: 'round_intro',
    crowdLevel: 'cheer',
    lines: [
      {
        expression: 'book_nerd',
        text: 'Tabela de grupos na mão esquerda, café na direita e microfone no talo! {round} vai pegar fogo entre {player} e {enemy}!'
      },
      {
        expression: 'smug',
        text: 'Cada vitória aqui vale ouro na classificação — ninguém quer depender da moeda arcana no desempate!'
      }
    ]
  },
  {
    id: 'ld-intro-11',
    category: 'round_intro',
    crowdLevel: 'applause',
    lines: [
      {
        expression: 'cat_love',
        text: 'Antes de entrar no ar, o Sr. Bigodes sentou bem em cima da minha ficha técnica de {enemy}. Sinal de sorte ou de caos absoluto!'
      },
      {
        expression: 'excited',
        text: 'Vamos descobrir ao vivo em {round}!'
      }
    ]
  },
  {
    id: 'ld-intro-12',
    category: 'round_intro',
    crowdLevel: 'cheer',
    lines: [
      {
        expression: 'excited',
        text: 'PLANTÃO DO COLISEU! Os vendedores de pipoca tiveram que dobrar o estoque para {player} contra {enemy}!'
      }
    ]
  },
  {
    id: 'ld-intro-13',
    category: 'round_intro',
    crowdLevel: 'ambient',
    lines: [
      {
        expression: 'book_nerd',
        text: 'Folheei o «Tratado das 1001 Reviravoltas» no camarim! {grimoire} nas mãos de {player} tem tudo para roubar a cena em {round}!'
      }
    ]
  },
  {
    id: 'ld-intro-14',
    category: 'round_intro',
    crowdLevel: 'cheer',
    lines: [
      {
        expression: 'shocked',
        text: 'O público já escolheu lado, os tambores começaram a rufar e até os guardas da entrada estão espiando!'
      },
      {
        expression: 'excited',
        text: '{player} versus {enemy} — que os feitiços iluminem o céu do Coliseu!'
      }
    ]
  },
  {
    id: 'ld-intro-15',
    category: 'round_intro',
    crowdLevel: 'applause',
    lines: [
      {
        expression: 'smug',
        text: 'Quem disse que jornalismo mágico não dá adrenalina nunca narrou {round} a cinco metros de dois grimórios carregados!'
      }
    ]
  },

  // ================= PLAYER SPELL NORMAL (14) =================
  {
    id: 'ld-norm-1',
    category: 'player_spell_normal',
    crowdLevel: 'applause',
    lines: [
      {
        expression: 'smug',
        text: '{player} manda «{spell}» com {damage} de dano! Aquecimento clássico de campeonato — e a plateia bate palmas!'
      }
    ]
  },
  {
    id: 'ld-norm-2',
    category: 'player_spell_normal',
    crowdLevel: 'applause',
    lines: [
      {
        expression: 'book_nerd',
        text: 'Página certa, mão limpa! «{spell}» rendeu {damage} de dano. Como diria meu livro favorito de estratégia: todo grande combo começa pequeno!'
      }
    ]
  },
  {
    id: 'ld-norm-3',
    category: 'player_spell_normal',
    crowdLevel: 'applause',
    lines: [
      {
        expression: 'excited',
        text: 'E lá vem magia na arena! {damage} de dano com «{spell}»! O público está atento esperando a próxima explosão!'
      }
    ]
  },
  {
    id: 'ld-norm-4',
    category: 'player_spell_normal',
    crowdLevel: 'applause',
    lines: [
      {
        expression: 'cat_love',
        text: 'Elegante como o salto do meu gato Sr. Bigodes em cima da pilha de livros! «{spell}» encaixa {damage} de dano em {enemy}!'
      }
    ]
  },
  {
    id: 'ld-norm-5',
    category: 'player_spell_normal',
    crowdLevel: 'applause',
    lines: [
      {
        expression: 'smug',
        text: 'Toma lá, dá cá! «{spell}» garante {damage} de dano e mantém a pressão firme em {round}!'
      }
    ]
  },
  {
    id: 'ld-norm-6',
    category: 'player_spell_normal',
    crowdLevel: 'applause',
    lines: [
      {
        expression: 'excited',
        text: 'QUACK! Boa conjuração de {player}! {damage} de dano limpo!'
      },
      {
        expression: 'book_nerd',
        text: 'Anotei cada detalhe aqui no meu caderninho de capas douradas!'
      }
    ]
  },
  {
    id: 'ld-norm-7',
    category: 'player_spell_normal',
    crowdLevel: 'applause',
    lines: [
      {
        expression: 'smug',
        text: 'Olha a técnica! «{spell}» acertou {enemy} com {damage} de dano — digno de um verbete no Grande Compêndio de Magias!'
      }
    ]
  },
  {
    id: 'ld-norm-8',
    category: 'player_spell_normal',
    crowdLevel: 'applause',
    lines: [
      {
        expression: 'excited',
        text: 'Não pisca não! {player} já vai desgastando {enemy}: mais {damage} no placar!'
      }
    ]
  },
  {
    id: 'ld-norm-9',
    category: 'player_spell_normal',
    crowdLevel: 'applause',
    lines: [
      {
        expression: 'sweat',
        text: 'Foi suave, mas certeiro! {damage} de dano com «{spell}». Sinto que {player} está preparando algo muito maior...'
      }
    ]
  },
  {
    id: 'ld-norm-10',
    category: 'player_spell_normal',
    crowdLevel: 'applause',
    lines: [
      {
        expression: 'book_nerd',
        text: 'Leitura impecável de mesa! «{spell}» rendeu {damage} de dano — parece até página de manual da Academia do Leste!'
      }
    ]
  },
  {
    id: 'ld-norm-11',
    category: 'player_spell_normal',
    crowdLevel: 'applause',
    lines: [
      {
        expression: 'cat_love',
        text: 'Preciso como uma patada do Sr. Bigodes derrubando uma caneca da estante! {damage} de dano limpinhos em {enemy}!'
      }
    ]
  },
  {
    id: 'ld-norm-12',
    category: 'player_spell_normal',
    crowdLevel: 'applause',
    lines: [
      {
        expression: 'excited',
        text: 'A torcida aplaude o ritmo! {player} emplaca «{spell}» para {damage} de dano e mantém o controle da arena!'
      }
    ]
  },
  {
    id: 'ld-norm-13',
    category: 'player_spell_normal',
    crowdLevel: 'applause',
    lines: [
      {
        expression: 'smug',
        text: 'Devagar e sempre, como colecionar edições raras de grimórios! Mais {damage} de dano no marcador!'
      }
    ]
  },
  {
    id: 'ld-norm-14',
    category: 'player_spell_normal',
    crowdLevel: 'applause',
    lines: [
      {
        expression: 'excited',
        text: 'Belo giro de cartas! «{spell}» belisca {damage} de vida de {enemy}.'
      },
      {
        expression: 'book_nerd',
        text: 'Aposto dois livros raros que a próxima mão vem ainda mais pesada!'
      }
    ]
  },

  // ================= PLAYER SPELL ELEMENTAL / STRONG (13) =================
  {
    id: 'ld-elem-1',
    category: 'player_spell_elemental',
    crowdLevel: 'cheer',
    lines: [
      {
        expression: 'excited',
        text: 'OOOOH! ESSE DOEU! «{spell}» atingiu {enemy} com {damage} de dano e fez a arquibancada inteira rugir!'
      }
    ]
  },
  {
    id: 'ld-elem-2',
    category: 'player_spell_elemental',
    crowdLevel: 'cheer',
    lines: [
      {
        expression: 'shocked',
        text: 'SEGURA A CÂMERA, ESTAGIÁRIO! {player} disparou «{spell}» para {damage} de dano!'
      },
      {
        expression: 'excited',
        text: 'A torcida já está levantando os braços e jogando chapéus para o alto!'
      }
    ]
  },
  {
    id: 'ld-elem-3',
    category: 'player_spell_elemental',
    crowdLevel: 'cheer',
    lines: [
      {
        expression: 'book_nerd',
        text: 'QUE SINERGIA! Em vinte anos lendo grimórios raros, poucas vezes vi «{spell}» bater tão forte: {damage} de dano!'
      }
    ]
  },
  {
    id: 'ld-elem-4',
    category: 'player_spell_elemental',
    crowdLevel: 'cheer',
    lines: [
      {
        expression: 'cat_love',
        text: 'Até os gatinhos da vila vizinha devem ter arrepiado o pelo com esse feitiço! {damage} de dano de {player}!'
      }
    ]
  },
  {
    id: 'ld-elem-5',
    category: 'player_spell_elemental',
    crowdLevel: 'cheer',
    lines: [
      {
        expression: 'excited',
        text: 'MANCHETE CONFIRMADA! «{spell}» racha o piso da arena e crava {damage} de dano em {enemy}!'
      }
    ]
  },
  {
    id: 'ld-elem-6',
    category: 'player_spell_elemental',
    crowdLevel: 'cheer',
    lines: [
      {
        expression: 'smug',
        text: 'É por isso que eu amo o Torneio de Magia! Nada supera um golpe bem construído!'
      },
      {
        expression: 'excited',
        text: 'Palmas quentes para {player} por esses gloriosos {damage} de dano!'
      }
    ]
  },
  {
    id: 'ld-elem-7',
    category: 'player_spell_elemental',
    crowdLevel: 'cheer',
    lines: [
      {
        expression: 'shocked',
        text: 'Olha a fumaça saindo do coliseu! «{spell}» abriu espaço à força com {damage} de dano!'
      }
    ]
  },
  {
    id: 'ld-elem-8',
    category: 'player_spell_elemental',
    crowdLevel: 'cheer',
    lines: [
      {
        expression: 'excited',
        text: 'O comentarista aqui quase engoliu o apito! {damage} de dano vindo direto de {grimoire}!'
      }
    ]
  },
  {
    id: 'ld-elem-9',
    category: 'player_spell_elemental',
    crowdLevel: 'cheer',
    lines: [
      {
        expression: 'excited',
        text: 'OLHA O CLARÃO NA ARENA!! «{spell}» despejou {damage} de dano e levantou a fileira inteira da arquibancada leste!'
      }
    ]
  },
  {
    id: 'ld-elem-10',
    category: 'player_spell_elemental',
    crowdLevel: 'cheer',
    lines: [
      {
        expression: 'book_nerd',
        text: 'Se eu catalogar esse golpe no meu almanaque, vai precisar de duas páginas duplas! {damage} de dano com «{spell}»!'
      }
    ]
  },
  {
    id: 'ld-elem-11',
    category: 'player_spell_elemental',
    crowdLevel: 'cheer',
    lines: [
      {
        expression: 'cat_love',
        text: 'UAU! Esse «{spell}» de {damage} de dano fez até o gato mascote da imprensa pular no meu ombro!'
      },
      {
        expression: 'smug',
        text: 'E ele raramente se impressiona com menos de quatro dígitos!'
      }
    ]
  },
  {
    id: 'ld-elem-12',
    category: 'player_spell_elemental',
    crowdLevel: 'cheer',
    lines: [
      {
        expression: 'shocked',
        text: 'QUE SINCRONIA DE FADAS E CARTAS! {player} cravou {damage} de dano e deixou {enemy} sem palavras!'
      }
    ]
  },
  {
    id: 'ld-elem-13',
    category: 'player_spell_elemental',
    crowdLevel: 'cheer',
    lines: [
      {
        expression: 'excited',
        text: 'Aumenta o volume dos cristais de som! O público canta em coro depois desses {damage} de dano de {player}!'
      }
    ]
  },

  // ================= PLAYER SPELL HUGE / OVERKILL (14) =================
  {
    id: 'ld-huge-1',
    category: 'player_spell_huge',
    crowdLevel: 'wild',
    lines: [
      {
        expression: 'shocked',
        text: 'MEU MICROFONE! MEUS ÓCULOS! MINHA CABINE! «{spell}» EXPLODIU COM INACREDITÁVEIS {damage} DE DANO!!'
      },
      {
        expression: 'excited',
        text: 'A PLATEIA FOI À LOUCURA! ISSO VAI ENTRAR PARA A HISTÓRIA DO COLISEU ARCANO!!'
      }
    ]
  },
  {
    id: 'ld-huge-2',
    category: 'player_spell_huge',
    crowdLevel: 'wild',
    lines: [
      {
        expression: 'shocked',
        text: 'INTERROMPEMOS A PROGRAMAÇÃO NORMAL! {player} ACABOU DE SOLTAR {damage} DE DANO COM «{spell}»!'
      },
      {
        expression: 'book_nerd',
        text: 'Preciso reescrever três capítulos inteiros da história da magia depois de ver isso ao vivo!'
      }
    ]
  },
  {
    id: 'ld-huge-3',
    category: 'player_spell_huge',
    crowdLevel: 'wild',
    lines: [
      {
        expression: 'victory',
        text: 'COLOSSAL!! {damage} DE DANO!! AS ARQUIBANCADAS ESTÃO TREMENDO E TODO MUNDO GRITA O NOME DE {player}!!'
      }
    ]
  },
  {
    id: 'ld-huge-4',
    category: 'player_spell_huge',
    crowdLevel: 'wild',
    lines: [
      {
        expression: 'cat_love',
        text: 'SE O SR. BIGODES VISSE ESSE {damage} DE DANO, DERRUBAVA A ESTANTE DE LIVROS DE TANTA EMOÇÃO!!'
      },
      {
        expression: 'shocked',
        text: 'O Coliseu inteiro virou um mar de aplausos e faíscas! Que espetáculo!'
      }
    ]
  },
  {
    id: 'ld-huge-5',
    category: 'player_spell_huge',
    crowdLevel: 'wild',
    lines: [
      {
        expression: 'shocked',
        text: 'NÃO PODE SER! ISSO É LEGAL EM TORNEIO?! «{spell}» VARREU A ARENA COM {damage} DE DANO!!'
      }
    ]
  },
  {
    id: 'ld-huge-6',
    category: 'player_spell_huge',
    crowdLevel: 'wild',
    lines: [
      {
        expression: 'excited',
        text: 'ESCUTEM ESSE BARULHO! É O MAIOR RUGIDO DE PÚBLICO QUE EU JÁ OUVI NESTE ANO!'
      },
      {
        expression: 'smug',
        text: 'Eu avisei que «{spell}» ia derrubar o telhado — {damage} de dano puros de genialidade!'
      }
    ]
  },
  {
    id: 'ld-huge-7',
    category: 'player_spell_huge',
    crowdLevel: 'wild',
    lines: [
      {
        expression: 'book_nerd',
        text: 'ALGUÉM CHAME UM ARQUIVISTA! Esse {damage} de dano de {player} merece estar em letras de ouro em todos os grimórios do continente!'
      }
    ]
  },
  {
    id: 'ld-huge-8',
    category: 'player_spell_huge',
    crowdLevel: 'wild',
    lines: [
      {
        expression: 'shocked',
        text: 'BOOOOOOM!! MEU ÓCULOS TRINCOU E EU NEM ME IMPORTO!! {damage} DE DANO COM «{spell}»!!'
      }
    ]
  },
  {
    id: 'ld-huge-9',
    category: 'player_spell_huge',
    crowdLevel: 'wild',
    lines: [
      {
        expression: 'shocked',
        text: 'EDIÇÃO EXTRA! IMPRIMAM DEZ MIL CÓPIAS AGORA!! {player} ACERTOU {damage} DE DANO COM «{spell}»!!'
      },
      {
        expression: 'victory',
        text: 'A arquibancada parece um furacão de palmas e gritos!'
      }
    ]
  },
  {
    id: 'ld-huge-10',
    category: 'player_spell_huge',
    crowdLevel: 'wild',
    lines: [
      {
        expression: 'book_nerd',
        text: 'CHAMA A BIBLIOTECA REAL! {grimoire} acabou de reescrever as leis da física arcana com {damage} de dano!'
      }
    ]
  },
  {
    id: 'ld-huge-11',
    category: 'player_spell_huge',
    crowdLevel: 'wild',
    lines: [
      {
        expression: 'excited',
        text: 'ISSO NÃO FOI UM FEITIÇO, FOI UM TERREMOTO COM ASSINATURA DE {player}!! {damage} DE DANO!!'
      },
      {
        expression: 'cat_love',
        text: 'Se eu contar isso pro Sr. Bigodes hoje à noite, ele não vai acreditar nem vendo a foto!'
      }
    ]
  },
  {
    id: 'ld-huge-12',
    category: 'player_spell_huge',
    crowdLevel: 'wild',
    lines: [
      {
        expression: 'shocked',
        text: 'O MEDIDOR DE MANA DO ESTÁDIO ACABOU DE EXPLODIR EM FAÍSCAS!! {damage} DE DANO DE «{spell}»!!'
      }
    ]
  },
  {
    id: 'ld-huge-13',
    category: 'player_spell_huge',
    crowdLevel: 'wild',
    lines: [
      {
        expression: 'victory',
        text: 'DE PÉ, SENHORAS E SENHORES! {player} entregou uma obra-prima de {damage} de dano que vai ecoar por gerações!'
      }
    ]
  },
  {
    id: 'ld-huge-14',
    category: 'player_spell_huge',
    crowdLevel: 'wild',
    lines: [
      {
        expression: 'shocked',
        text: 'PERAÍ, {damage} DE DANO EM UMA ÚNICA CONJURAÇÃO?!'
      },
      {
        expression: 'smug',
        text: 'Eu sempre disse que {round} ia ser lendário — mas {player} exagerou na perfeição!'
      }
    ]
  },

  // ================= JOKER TRANSFORMATION (9) =================
  {
    id: 'ld-joker-1',
    category: 'player_joker_transform',
    crowdLevel: 'wild',
    lines: [
      {
        expression: 'shocked',
        text: 'PAREM AS PRENSAS!! {player} ACABOU DE DESPERTAR A MÁSCARA DO JOKER EM PLENO COLISEU!!'
      },
      {
        expression: 'excited',
        text: 'A plateia está enlouquecida! Eu sabia que ia ter drama hoje, mas ISSO superou qualquer romance da minha biblioteca!'
      }
    ]
  },
  {
    id: 'ld-joker-2',
    category: 'player_joker_transform',
    crowdLevel: 'wild',
    lines: [
      {
        expression: 'shocked',
        text: 'AURA LENDÁRIA DETECTADA! Os livros de lendas não estavam mentindo — a ascensão Joker é REAL!'
      }
    ]
  },
  {
    id: 'ld-joker-3',
    category: 'player_joker_transform',
    crowdLevel: 'wild',
    lines: [
      {
        expression: 'victory',
        text: 'QUE ENTRADA! QUE MÁSCARA! QUE PODER! {player} transformou a arena inteira num palco de milagres!'
      },
      {
        expression: 'cat_love',
        text: 'Vou até comprar uma coleira de Joker pro meu gato quando voltar pra casa!'
      }
    ]
  },
  {
    id: 'ld-joker-4',
    category: 'player_joker_transform',
    crowdLevel: 'wild',
    lines: [
      {
        expression: 'shocked',
        text: 'QUAAACK!! A pressão mágica dessa transformação derrubou meu café na mesa de narração! {enemy} que se segure!'
      }
    ]
  },
  {
    id: 'ld-joker-5',
    category: 'player_joker_transform',
    crowdLevel: 'wild',
    lines: [
      {
        expression: 'book_nerd',
        text: 'As lendas antigas chamavam isso de o ápice de um conjurador! A torcida não para de gritar — é histórico!'
      }
    ]
  },
  {
    id: 'ld-joker-6',
    category: 'player_joker_transform',
    crowdLevel: 'wild',
    lines: [
      {
        expression: 'shocked',
        text: 'A LUZ DO ESTÁDIO MUDOU DE COR!! A MÁSCARA DO JOKER ACABOU DE RESSONAR COM {grimoire}!!'
      },
      {
        expression: 'excited',
        text: 'Todo mundo com os celulares — digo, cristais de captura — apontados para {player}!'
      }
    ]
  },
  {
    id: 'ld-joker-7',
    category: 'player_joker_transform',
    crowdLevel: 'wild',
    lines: [
      {
        expression: 'victory',
        text: 'QUE ESPETÁCULO! Li sete tomos proibidos sobre essa forma, mas ver {player} despertar ao vivo arrepia até a alma!'
      }
    ]
  },
  {
    id: 'ld-joker-8',
    category: 'player_joker_transform',
    crowdLevel: 'wild',
    lines: [
      {
        expression: 'cat_love',
        text: 'A energia dessa transformação é tão selvagem quanto dois gatos correndo pela biblioteca às três da manhã!'
      },
      {
        expression: 'shocked',
        text: 'O Coliseu inteiro treme diante da Ascensão Joker de {player}!!'
      }
    ]
  },
  {
    id: 'ld-joker-9',
    category: 'player_joker_transform',
    crowdLevel: 'wild',
    lines: [
      {
        expression: 'excited',
        text: 'É CAPA DE REVISTA! É QUADRO EM MUSEU! {player} assumiu a forma Joker e a plateia foi à loucura total!'
      }
    ]
  },

  // ================= ENEMY SPELL CAST (11) =================
  {
    id: 'ld-enemy-1',
    category: 'enemy_spell_cast',
    crowdLevel: 'cheer',
    lines: [
      {
        expression: 'sweat',
        text: 'UI!! {enemy} respondeu com «{spell}» ({damage} de dano)! Essa disputa está de tirar o fôlego!'
      }
    ]
  },
  {
    id: 'ld-enemy-2',
    category: 'enemy_spell_cast',
    crowdLevel: 'applause',
    lines: [
      {
        expression: 'shocked',
        text: 'Não dá para piscar nem por um segundo! {enemy} revidou forte com «{spell}»!'
      },
      {
        expression: 'excited',
        text: 'Será que {player} já tem a resposta na ponta dos dedos?'
      }
    ]
  },
  {
    id: 'ld-enemy-3',
    category: 'enemy_spell_cast',
    crowdLevel: 'cheer',
    lines: [
      {
        expression: 'sweat',
        text: 'Opa! Bateu perto da cabine de transmissão! {enemy} trouxe truques pesados para {round}!'
      }
    ]
  },
  {
    id: 'ld-enemy-4',
    category: 'enemy_spell_cast',
    crowdLevel: 'applause',
    lines: [
      {
        expression: 'book_nerd',
        text: 'Interessante! «{spell}» é exatamente o tipo de técnica que os antigos mestres descrevem no volume 7 de Duelos Arcanos!'
      }
    ]
  },
  {
    id: 'ld-enemy-5',
    category: 'enemy_spell_cast',
    crowdLevel: 'applause',
    lines: [
      {
        expression: 'cat_love',
        text: 'Esse contra-ataque foi tão arisco quanto um gato quando vê água fria! Segura firme, {player}!'
      }
    ]
  },
  {
    id: 'ld-enemy-6',
    category: 'enemy_spell_cast',
    crowdLevel: 'cheer',
    lines: [
      {
        expression: 'shocked',
        text: 'E {enemy} mostra por que chegou até aqui! A torcida divide os gritos depois de «{spell}»!'
      }
    ]
  },
  {
    id: 'ld-enemy-7',
    category: 'enemy_spell_cast',
    crowdLevel: 'applause',
    lines: [
      {
        expression: 'sweat',
        text: 'A temperatura subiu! «{spell}» balançou a arena — agora é hora de {player} virar o jogo!'
      }
    ]
  },
  {
    id: 'ld-enemy-8',
    category: 'enemy_spell_cast',
    crowdLevel: 'cheer',
    lines: [
      {
        expression: 'shocked',
        text: 'OPA! {enemy} não veio passear no Coliseu! «{spell}» arrancou {damage} e fez a torcida prender a respiração!'
      }
    ]
  },
  {
    id: 'ld-enemy-9',
    category: 'enemy_spell_cast',
    crowdLevel: 'applause',
    lines: [
      {
        expression: 'book_nerd',
        text: 'Curioso! Esse «{spell}» de {enemy} tem a mesma cadência descrita nas crônicas do antigo torneio! Que nível técnico!'
      }
    ]
  },
  {
    id: 'ld-enemy-10',
    category: 'enemy_spell_cast',
    crowdLevel: 'cheer',
    lines: [
      {
        expression: 'sweat',
        text: 'Ai, essa faísca quase chamuscou minha gravata! {enemy} bateu forte com {damage} de dano!'
      },
      {
        expression: 'excited',
        text: 'Responde na mesma moeda, {player}!'
      }
    ]
  },
  {
    id: 'ld-enemy-11',
    category: 'enemy_spell_cast',
    crowdLevel: 'applause',
    lines: [
      {
        expression: 'cat_love',
        text: 'Uau, {enemy} mostrou as garras! A arena ferve e o próximo turno de {player} promete ser decisivo!'
      }
    ]
  },

  // ================= ROUND VICTORY (12) =================
  {
    id: 'ld-win-1',
    category: 'round_victory',
    crowdLevel: 'wild',
    lines: [
      {
        expression: 'victory',
        text: 'VITÓRIA DE {player}!! {enemy} CAI DIANTE DO COLISEU E O PLACAR DO TORNEIO ACABA DE ATUALIZAR!!'
      },
      {
        expression: 'excited',
        text: 'Escutem essa ovação! Palmas, confetes e o público inteiro em pé!'
      }
    ]
  },
  {
    id: 'ld-win-2',
    category: 'round_victory',
    crowdLevel: 'wild',
    lines: [
      {
        expression: 'excited',
        text: 'ACABOU! ACABOU! {player} carimba a classificação em {round} com estilo de cinema!'
      }
    ]
  },
  {
    id: 'ld-win-3',
    category: 'round_victory',
    crowdLevel: 'wild',
    lines: [
      {
        expression: 'book_nerd',
        text: 'Que final de capítulo digno de best-seller! {player} venceu {enemy} e já pode visitar o Bazar antes do próximo desafio!'
      }
    ]
  },
  {
    id: 'ld-win-4',
    category: 'round_victory',
    crowdLevel: 'wild',
    lines: [
      {
        expression: 'cat_love',
        text: 'Se eu pudesse dar dez sachês de prêmio, eu dava! {player} mandou muito bem e fez o Coliseu rugir!'
      },
      {
        expression: 'smug',
        text: 'Até o próximo confronto, meu caro telespectador — que o chaveamento tá esquentando!'
      }
    ]
  },
  {
    id: 'ld-win-5',
    category: 'round_victory',
    crowdLevel: 'wild',
    lines: [
      {
        expression: 'victory',
        text: 'É ISSO! {player} leva a melhor, ergue seu grimório e a torcida explode em aplausos!'
      }
    ]
  },
  {
    id: 'ld-win-6',
    category: 'round_victory',
    crowdLevel: 'wild',
    lines: [
      {
        expression: 'shocked',
        text: 'INACREDITÁVEL! {enemy} mal teve tempo de fechar o livro e {player} já carimbou a vitória em {round}!'
      }
    ]
  },
  {
    id: 'ld-win-7',
    category: 'round_victory',
    crowdLevel: 'wild',
    lines: [
      {
        expression: 'excited',
        text: 'QUE TORNEIO! Que feitiço final! {player} deixa {round} para trás em meio a uma chuva de aplausos!'
      }
    ]
  },
  {
    id: 'ld-win-8',
    category: 'round_victory',
    crowdLevel: 'wild',
    lines: [
      {
        expression: 'victory',
        text: 'MAIS UM TRIUNFO NA CONTA! {player} vence {enemy} e coloca pressão máxima nos rivais do torneio!'
      },
      {
        expression: 'book_nerd',
        text: 'Já estou atualizando minha tabela de anotações com tinta dourada!'
      }
    ]
  },
  {
    id: 'ld-win-9',
    category: 'round_victory',
    crowdLevel: 'wild',
    lines: [
      {
        expression: 'excited',
        text: 'FIM DE DUELO! O painel do Coliseu brilha com o nome de {player} — e a torcida canta sem parar!'
      }
    ]
  },
  {
    id: 'ld-win-10',
    category: 'round_victory',
    crowdLevel: 'wild',
    lines: [
      {
        expression: 'cat_love',
        text: 'Vitória tão macia quanto cochilo de gato em cima de grimório quentinho! Parabéns, {player}!'
      }
    ]
  },
  {
    id: 'ld-win-11',
    category: 'round_victory',
    crowdLevel: 'wild',
    lines: [
      {
        expression: 'smug',
        text: 'Belo recital com {grimoire}! {enemy} lutou bem, mas hoje a manchete inteira pertence a {player}!'
      },
      {
        expression: 'excited',
        text: 'Hora de passar no Bazar, reforçar as fadas e voltar ainda mais forte!'
      }
    ]
  },
  {
    id: 'ld-win-12',
    category: 'round_victory',
    crowdLevel: 'wild',
    lines: [
      {
        expression: 'shocked',
        text: 'APLAUSOS DE PÉ EM TODAS AS ARQUIBANCADAS! {player} dominou {round} do início ao último feitiço!'
      }
    ]
  },

  // ================= TOURNAMENT CHAMPION (9) =================
  {
    id: 'ld-champ-1',
    category: 'tournament_champion',
    crowdLevel: 'wild',
    lines: [
      {
        expression: 'victory',
        text: 'CAMPEÃO!! CAMPEÃO!! {player} VENCEU A GRANDE FINAL E É O NOVO SOBERANO DO COLISEU ARCANO!!'
      },
      {
        expression: 'shocked',
        text: 'EU ESTOU CHORANDO DE EMOÇÃO! Que final épica! Que domínio absoluto de {grimoire}!'
      },
      {
        expression: 'cat_love',
        text: 'Vou comemorar lendo três grimórios novos com o Sr. Bigodes no colo! Parabéns, lenda viva!!'
      }
    ]
  },
  {
    id: 'ld-champ-2',
    category: 'tournament_champion',
    crowdLevel: 'wild',
    lines: [
      {
        expression: 'victory',
        text: 'CHUVAS DE OURO NO COLISEU! {player} derrubou {enemy} na Grande Final e entrou para a eternidade!'
      },
      {
        expression: 'book_nerd',
        text: 'Minha pena não para de escrever! Esta será a edição especial mais vendida da história da magia!'
      }
    ]
  },
  {
    id: 'ld-champ-3',
    category: 'tournament_champion',
    crowdLevel: 'wild',
    lines: [
      {
        expression: 'shocked',
        text: 'OLHA O TAMANHO DESSA FESTA!! Ninguém no estádio quer ir embora depois da vitória de {player}!!'
      },
      {
        expression: 'victory',
        text: 'Ergue esse troféu! O nome de {player} vai ecoar pelos salões do Torneio por séculos!'
      }
    ]
  },
  {
    id: 'ld-champ-4',
    category: 'tournament_champion',
    crowdLevel: 'wild',
    lines: [
      {
        expression: 'excited',
        text: 'HISTÓRIA FEITA AO VIVO! Luck Duck presenciou a coroação de {player} diante de um Coliseu ensurdecedor!'
      }
    ]
  },
  {
    id: 'ld-champ-5',
    category: 'tournament_champion',
    crowdLevel: 'wild',
    lines: [
      {
        expression: 'victory',
        text: 'DA FASE DE GRUPOS ATÉ A GLÓRIA SUPREMA! {player} superou os seis confrontos do grupo, arrasou no mata-mata e brilhou mais forte que qualquer estrela arcana!'
      },
      {
        expression: 'smug',
        text: 'E pode anotar aí: eu falei desde a primeira rodada dos grupos que esse mago ia erguer a taça!'
      }
    ]
  },
  {
    id: 'ld-champ-6',
    category: 'tournament_champion',
    crowdLevel: 'wild',
    lines: [
      {
        expression: 'shocked',
        text: 'TRINTA E DOIS MAGOS ENTRARAM NOS OITO GRUPOS, MAS SÓ UM SOBROU DE PÉ!! {player} É CAMPEÃO ABSOLUTO!!'
      },
      {
        expression: 'excited',
        text: 'Oitavas, Quartas, Semifinal e Grande Final — uma campanha digna de estátua na entrada do Coliseu!'
      }
    ]
  },
  {
    id: 'ld-champ-7',
    category: 'tournament_champion',
    crowdLevel: 'wild',
    lines: [
      {
        expression: 'book_nerd',
        text: 'Vou escrever uma trilogia inteira sobre a campanha de {player} com {grimoire}! Volume 1: A Fase de Grupos. Volume 2: O Mata-Mata. Volume 3: A Coroa!'
      },
      {
        expression: 'victory',
        text: 'E o Coliseu inteiro assina embaixo com aplausos ensurdecedores!'
      }
    ]
  },
  {
    id: 'ld-champ-8',
    category: 'tournament_champion',
    crowdLevel: 'wild',
    lines: [
      {
        expression: 'cat_love',
        text: 'HOJE TEM BANQUETE DE PEIXE PRO SR. BIGODES E CONFETE DE OURO PARA {player}!!'
      },
      {
        expression: 'victory',
        text: 'Vencer {enemy} na Grande Final depois de uma maratona desde os grupos é simplesmente lendário!'
      }
    ]
  },
  {
    id: 'ld-champ-9',
    category: 'tournament_champion',
    crowdLevel: 'wild',
    lines: [
      {
        expression: 'excited',
        text: 'ACABOU A ESPERA! A TAÇA DO COLISEU ARCANO TEM NOVO DONO — E O NOME GRAVADO NO OURO É {player}!!'
      }
    ]
  },

  // ================= DEFEAT (8) =================
  {
    id: 'ld-defeat-1',
    category: 'defeat',
    crowdLevel: 'applause',
    lines: [
      {
        expression: 'sweat',
        text: 'E o apito soa! {enemy} leva a melhor hoje, mas a plateia ainda aplaude de pé a coragem de {player}!'
      },
      {
        expression: 'smug',
        text: 'Até os maiores magos dos livros tropeçam antes de erguer a taça! Volte mais forte!'
      }
    ]
  },
  {
    id: 'ld-defeat-2',
    category: 'defeat',
    crowdLevel: 'applause',
    lines: [
      {
        expression: 'sweat',
        text: 'Que duelo duro! {player} cai com honra em {round}. Uma salva de palmas pela campanha!'
      }
    ]
  },
  {
    id: 'ld-defeat-3',
    category: 'defeat',
    crowdLevel: 'applause',
    lines: [
      {
        expression: 'book_nerd',
        text: 'Fim da linha por hoje — mas todo grande livro tem uma revanche no próximo volume! O Coliseu espera seu retorno, {player}!'
      }
    ]
  },
  {
    id: 'ld-defeat-4',
    category: 'defeat',
    crowdLevel: 'applause',
    lines: [
      {
        expression: 'cat_love',
        text: 'Não fica triste não! Até meu gato cai do sofá às vezes e levanta fingindo que foi planejado. Palmas para {player}!'
      }
    ]
  },
  {
    id: 'ld-defeat-5',
    category: 'defeat',
    crowdLevel: 'applause',
    lines: [
      {
        expression: 'sweat',
        text: 'Tropeço duro contra {enemy} em {round}, mas cabeça erguida! Todo grande campeão guarda a lição na capa do grimório!'
      }
    ]
  },
  {
    id: 'ld-defeat-6',
    category: 'defeat',
    crowdLevel: 'applause',
    lines: [
      {
        expression: 'book_nerd',
        text: 'Anotei cada detalhe desse duelo! Na próxima vez que {player} pisar nessa arena, o placar vai contar outra história!'
      }
    ]
  },
  {
    id: 'ld-defeat-7',
    category: 'defeat',
    crowdLevel: 'applause',
    lines: [
      {
        expression: 'excited',
        text: 'Apesar do revés contra {enemy}, a arquibancada reconhece a entrega de {player}! Uma salva de palmas de respeito!'
      }
    ]
  },
  {
    id: 'ld-defeat-8',
    category: 'defeat',
    crowdLevel: 'applause',
    lines: [
      {
        expression: 'smug',
        text: 'O drama faz parte do Torneio de Magia! Respire fundo, ajuste sua estratégia e mostre do que {grimoire} é capaz!'
      }
    ]
  }
];

function interpolateLine(text: string, ctx: LuckDuckTemplateContext): string {
  return text
    .replace(/\{player\}/g, ctx.player)
    .replace(/\{enemy\}/g, ctx.enemy)
    .replace(/\{spell\}/g, ctx.spell || 'Feitiço Arcano')
    .replace(/\{damage\}/g, ctx.damage || '0')
    .replace(/\{round\}/g, ctx.round || 'esta rodada')
    .replace(/\{grimoire\}/g, ctx.grimoire || 'seu Grimório');
}

export function pickLuckDuckDialogue(
  category: TournamentNarrationCategory,
  ctx: LuckDuckTemplateContext,
  usedIds: Set<string>
): LuckDuckDialogueEntry {
  const pool = TOURNAMENT_NARRATIONS.filter((e) => e.category === category);
  let candidates = pool.filter((e) => !usedIds.has(e.id));
  if (candidates.length === 0) {
    for (const entry of pool) usedIds.delete(entry.id);
    candidates = pool;
  }
  const chosen = candidates[Math.floor(Math.random() * candidates.length)] || TOURNAMENT_NARRATIONS[0];
  usedIds.add(chosen.id);
  return {
    ...chosen,
    lines: chosen.lines.map((line) => ({
      expression: line.expression,
      text: interpolateLine(line.text, ctx)
    }))
  };
}
