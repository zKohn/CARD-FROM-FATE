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

const ld = (
  id: string,
  category: TournamentNarrationCategory,
  crowdLevel: LuckDuckCrowdLevel,
  ...lines: Array<[LuckDuckExpression, string]>
): LuckDuckDialogueEntry => ({
  id,
  category,
  crowdLevel,
  lines: lines.map(([expression, text]) => ({ expression, text }))
});

/**
 * Catálogo oficial de narração sensacionalista de Luck Duck no Torneio de Magia.
 * Todas as 105 falas únicas cobrindo Fase de Grupos, Mata-Mata e momentos do duelo.
 */
export const TOURNAMENT_NARRATIONS: LuckDuckDialogueEntry[] = [
  ld("ld-intro-1", "round_intro", "ambient", ["excited", "ALÔ, COLISEU ARCANO! Aqui é Luck Duck, o repórter mais corajoso do jornalismo mágico, trazendo {round}: {player} contra {enemy}!"]),
  ld("ld-intro-2", "round_intro", "cheer", ["excited", "Segurem seus chapéus pontudos! As arquibancadas estão pegando fogo — e ainda nem saiu o primeiro feitiço!"], ["smug", "Eu até deixei meu gato Sr. Bigodes em casa porque ele tenta pegar as faíscas da transmissão. Que comece {round}!"]),
  ld("ld-intro-3", "round_intro", "ambient", ["book_nerd", "Conferi três enciclopédias antigas e um almanaque de duelos só para esta luta! {player} empunha {grimoire} diante de {enemy}!"], ["excited", "Se isso não virar capa do Jornal dos Magos amanhã, eu engulo meu próprio bloco de notas!"]),
  ld("ld-intro-4", "round_intro", "applause", ["cat_love", "Miau — digo, QUACK! Perdoem, acabei de ler um livro sobre gatos familiares antes de entrar no ar! Agora é sério: {player} vs {enemy}!"]),
  ld("ld-intro-5", "round_intro", "cheer", ["excited", "ATENÇÃO, REDAÇÃO! Liga as câmeras de cristal porque {round} promete estourar o medidor de mana do estádio!"]),
  ld("ld-intro-6", "round_intro", "ambient", ["smug", "Olhem o brilho nos olhos de {player}! Olhem a postura de {enemy}! E olhem o tamanho do meu microfone novinho!"], ["excited", "As apostas imaginárias já estão à mil! Mostrem magia de verdade, duelistas!"]),
  ld("ld-intro-7", "round_intro", "applause", ["book_nerd", "Nada aquece mais meu coração de repórter do que o cheiro de grimório recém-aberto... e de pipoca da arquibancada norte!"]),
  ld("ld-intro-8", "round_intro", "cheer", ["shocked", "URGENTE! A fila para comprar ingressos deu três voltas no Coliseu só para assistir {round}!"], ["excited", "E quem ganha é você, caro telespectador! Vai começar!"]),
  ld("ld-intro-9", "round_intro", "wild", ["victory", "CHEGOU A HORA SUPREMA! O público já está de pé, os tambores tremem e até os bibliotecários fecharam os livros para ver isso!"], ["excited", "É {player} contra {enemy} em {round}! Que os grimórios decidam o destino!"]),
  ld("ld-intro-10", "round_intro", "cheer", ["book_nerd", "Tabela de grupos na mão esquerda, café na direita e microfone no talo! {round} vai pegar fogo entre {player} e {enemy}!"], ["smug", "Cada vitória aqui vale ouro na classificação — ninguém quer depender da moeda arcana no desempate!"]),
  ld("ld-intro-11", "round_intro", "applause", ["cat_love", "Antes de entrar no ar, o Sr. Bigodes sentou bem em cima da minha ficha técnica de {enemy}. Sinal de sorte ou de caos absoluto!"], ["excited", "Vamos descobrir ao vivo em {round}!"]),
  ld("ld-intro-12", "round_intro", "cheer", ["excited", "PLANTÃO DO COLISEU! Os vendedores de pipoca tiveram que dobrar o estoque para {player} contra {enemy}!"]),
  ld("ld-intro-13", "round_intro", "ambient", ["book_nerd", "Folheei o «Tratado das 1001 Reviravoltas» no camarim! {grimoire} nas mãos de {player} tem tudo para roubar a cena em {round}!"]),
  ld("ld-intro-14", "round_intro", "cheer", ["shocked", "O público já escolheu lado, os tambores começaram a rufar e até os guardas da entrada estão espiando!"], ["excited", "{player} versus {enemy} — que os feitiços iluminem o céu do Coliseu!"]),
  ld("ld-intro-15", "round_intro", "applause", ["smug", "Quem disse que jornalismo mágico não dá adrenalina nunca narrou {round} a cinco metros de dois grimórios carregados!"]),
  ld("ld-norm-1", "player_spell_normal", "applause", ["smug", "{player} manda «{spell}» com {damage} de dano! Aquecimento clássico de campeonato — e a plateia bate palmas!"]),
  ld("ld-norm-2", "player_spell_normal", "applause", ["book_nerd", "Página certa, mão limpa! «{spell}» rendeu {damage} de dano. Como diria meu livro favorito de estratégia: todo grande combo começa pequeno!"]),
  ld("ld-norm-3", "player_spell_normal", "applause", ["excited", "E lá vem magia na arena! {damage} de dano com «{spell}»! O público está atento esperando a próxima explosão!"]),
  ld("ld-norm-4", "player_spell_normal", "applause", ["cat_love", "Elegante como o salto do meu gato Sr. Bigodes em cima da pilha de livros! «{spell}» encaixa {damage} de dano em {enemy}!"]),
  ld("ld-norm-5", "player_spell_normal", "applause", ["smug", "Toma lá, dá cá! «{spell}» garante {damage} de dano e mantém a pressão firme em {round}!"]),
  ld("ld-norm-6", "player_spell_normal", "applause", ["excited", "QUACK! Boa conjuração de {player}! {damage} de dano limpo!"], ["book_nerd", "Anotei cada detalhe aqui no meu caderninho de capas douradas!"]),
  ld("ld-norm-7", "player_spell_normal", "applause", ["smug", "Olha a técnica! «{spell}» acertou {enemy} com {damage} de dano — digno de um verbete no Grande Compêndio de Magias!"]),
  ld("ld-norm-8", "player_spell_normal", "applause", ["excited", "Não pisca não! {player} já vai desgastando {enemy}: mais {damage} no placar!"]),
  ld("ld-norm-9", "player_spell_normal", "applause", ["sweat", "Foi suave, mas certeiro! {damage} de dano com «{spell}». Sinto que {player} está preparando algo muito maior..."]),
  ld("ld-norm-10", "player_spell_normal", "applause", ["book_nerd", "Leitura impecável de mesa! «{spell}» rendeu {damage} de dano — parece até página de manual da Academia do Leste!"]),
  ld("ld-norm-11", "player_spell_normal", "applause", ["cat_love", "Preciso como uma patada do Sr. Bigodes derrubando uma caneca da estante! {damage} de dano limpinhos em {enemy}!"]),
  ld("ld-norm-12", "player_spell_normal", "applause", ["excited", "A torcida aplaude o ritmo! {player} emplaca «{spell}» para {damage} de dano e mantém o controle da arena!"]),
  ld("ld-norm-13", "player_spell_normal", "applause", ["smug", "Devagar e sempre, como colecionar edições raras de grimórios! Mais {damage} de dano no marcador!"]),
  ld("ld-norm-14", "player_spell_normal", "applause", ["excited", "Belo giro de cartas! «{spell}» belisca {damage} de vida de {enemy}."], ["book_nerd", "Aposto dois livros raros que a próxima mão vem ainda mais pesada!"]),
  ld("ld-elem-1", "player_spell_elemental", "cheer", ["excited", "OOOOH! ESSE DOEU! «{spell}» atingiu {enemy} com {damage} de dano e fez a arquibancada inteira rugir!"]),
  ld("ld-elem-2", "player_spell_elemental", "cheer", ["shocked", "SEGURA A CÂMERA, ESTAGIÁRIO! {player} disparou «{spell}» para {damage} de dano!"], ["excited", "A torcida já está levantando os braços e jogando chapéus para o alto!"]),
  ld("ld-elem-3", "player_spell_elemental", "cheer", ["book_nerd", "QUE SINERGIA! Em vinte anos lendo grimórios raros, poucas vezes vi «{spell}» bater tão forte: {damage} de dano!"]),
  ld("ld-elem-4", "player_spell_elemental", "cheer", ["cat_love", "Até os gatinhos da vila vizinha devem ter arrepiado o pelo com esse feitiço! {damage} de dano de {player}!"]),
  ld("ld-elem-5", "player_spell_elemental", "cheer", ["excited", "MANCHETE CONFIRMADA! «{spell}» racha o piso da arena e crava {damage} de dano em {enemy}!"]),
  ld("ld-elem-6", "player_spell_elemental", "cheer", ["smug", "É por isso que eu amo o Torneio de Magia! Nada supera um golpe bem construído!"], ["excited", "Palmas quentes para {player} por esses gloriosos {damage} de dano!"]),
  ld("ld-elem-7", "player_spell_elemental", "cheer", ["shocked", "Olha a fumaça saindo do coliseu! «{spell}» abriu espaço à força com {damage} de dano!"]),
  ld("ld-elem-8", "player_spell_elemental", "cheer", ["excited", "O comentarista aqui quase engoliu o apito! {damage} de dano vindo direto de {grimoire}!"]),
  ld("ld-elem-9", "player_spell_elemental", "cheer", ["excited", "OLHA O CLARÃO NA ARENA!! «{spell}» despejou {damage} de dano e levantou a fileira inteira da arquibancada leste!"]),
  ld("ld-elem-10", "player_spell_elemental", "cheer", ["book_nerd", "Se eu catalogar esse golpe no meu almanaque, vai precisar de duas páginas duplas! {damage} de dano com «{spell}»!"]),
  ld("ld-elem-11", "player_spell_elemental", "cheer", ["cat_love", "UAU! Esse «{spell}» de {damage} de dano fez até o gato mascote da imprensa pular no meu ombro!"], ["smug", "E ele raramente se impressiona com menos de quatro dígitos!"]),
  ld("ld-elem-12", "player_spell_elemental", "cheer", ["shocked", "QUE SINCRONIA DE FADAS E CARTAS! {player} cravou {damage} de dano e deixou {enemy} sem palavras!"]),
  ld("ld-elem-13", "player_spell_elemental", "cheer", ["excited", "Aumenta o volume dos cristais de som! O público canta em coro depois desses {damage} de dano de {player}!"]),
  ld("ld-huge-1", "player_spell_huge", "wild", ["shocked", "MEU MICROFONE! MEUS ÓCULOS! MINHA CABINE! «{spell}» EXPLODIU COM INACREDITÁVEIS {damage} DE DANO!!"], ["excited", "A PLATEIA FOI À LOUCURA! ISSO VAI ENTRAR PARA A HISTÓRIA DO COLISEU ARCANO!!"]),
  ld("ld-huge-2", "player_spell_huge", "wild", ["shocked", "INTERROMPEMOS A PROGRAMAÇÃO NORMAL! {player} ACABOU DE SOLTAR {damage} DE DANO COM «{spell}»!"], ["book_nerd", "Preciso reescrever três capítulos inteiros da história da magia depois de ver isso ao vivo!"]),
  ld("ld-huge-3", "player_spell_huge", "wild", ["victory", "COLOSSAL!! {damage} DE DANO!! AS ARQUIBANCADAS ESTÃO TREMENDO E TODO MUNDO GRITA O NOME DE {player}!!"]),
  ld("ld-huge-4", "player_spell_huge", "wild", ["cat_love", "SE O SR. BIGODES VISSE ESSE {damage} DE DANO, DERRUBAVA A ESTANTE DE LIVROS DE TANTA EMOÇÃO!!"], ["shocked", "O Coliseu inteiro virou um mar de aplausos e faíscas! Que espetáculo!"]),
  ld("ld-huge-5", "player_spell_huge", "wild", ["shocked", "NÃO PODE SER! ISSO É LEGAL EM TORNEIO?! «{spell}» VARREU A ARENA COM {damage} DE DANO!!"]),
  ld("ld-huge-6", "player_spell_huge", "wild", ["excited", "ESCUTEM ESSE BARULHO! É O MAIOR RUGIDO DE PÚBLICO QUE EU JÁ OUVI NESTE ANO!"], ["smug", "Eu avisei que «{spell}» ia derrubar o telhado — {damage} de dano puros de genialidade!"]),
  ld("ld-huge-7", "player_spell_huge", "wild", ["book_nerd", "ALGUÉM CHAME UM ARQUIVISTA! Esse {damage} de dano de {player} merece estar em letras de ouro em todos os grimórios do continente!"]),
  ld("ld-huge-8", "player_spell_huge", "wild", ["shocked", "BOOOOOOM!! MEU ÓCULOS TRINCOU E EU NEM ME IMPORTO!! {damage} DE DANO COM «{spell}»!!"]),
  ld("ld-huge-9", "player_spell_huge", "wild", ["shocked", "EDIÇÃO EXTRA! IMPRIMAM DEZ MIL CÓPIAS AGORA!! {player} ACERTOU {damage} DE DANO COM «{spell}»!!"], ["victory", "A arquibancada parece um furacão de palmas e gritos!"]),
  ld("ld-huge-10", "player_spell_huge", "wild", ["book_nerd", "CHAMA A BIBLIOTECA REAL! {grimoire} acabou de reescrever as leis da física arcana com {damage} de dano!"]),
  ld("ld-huge-11", "player_spell_huge", "wild", ["excited", "ISSO NÃO FOI UM FEITIÇO, FOI UM TERREMOTO COM ASSINATURA DE {player}!! {damage} DE DANO!!"], ["cat_love", "Se eu contar isso pro Sr. Bigodes hoje à noite, ele não vai acreditar nem vendo a foto!"]),
  ld("ld-huge-12", "player_spell_huge", "wild", ["shocked", "O MEDIDOR DE MANA DO ESTÁDIO ACABOU DE EXPLODIR EM FAÍSCAS!! {damage} DE DANO DE «{spell}»!!"]),
  ld("ld-huge-13", "player_spell_huge", "wild", ["victory", "DE PÉ, SENHORAS E SENHORES! {player} entregou uma obra-prima de {damage} de dano que vai ecoar por gerações!"]),
  ld("ld-huge-14", "player_spell_huge", "wild", ["shocked", "PERAÍ, {damage} DE DANO EM UMA ÚNICA CONJURAÇÃO?!"], ["smug", "Eu sempre disse que {round} ia ser lendário — mas {player} exagerou na perfeição!"]),
  ld("ld-joker-1", "player_joker_transform", "wild", ["shocked", "PAREM AS PRENSAS!! {player} ACABOU DE DESPERTAR A MÁSCARA DO JOKER EM PLENO COLISEU!!"], ["excited", "A plateia está enlouquecida! Eu sabia que ia ter drama hoje, mas ISSO superou qualquer romance da minha biblioteca!"]),
  ld("ld-joker-2", "player_joker_transform", "wild", ["shocked", "AURA LENDÁRIA DETECTADA! Os livros de lendas não estavam mentindo — a ascensão Joker é REAL!"]),
  ld("ld-joker-3", "player_joker_transform", "wild", ["victory", "QUE ENTRADA! QUE MÁSCARA! QUE PODER! {player} transformou a arena inteira num palco de milagres!"], ["cat_love", "Vou até comprar uma coleira de Joker pro meu gato quando voltar pra casa!"]),
  ld("ld-joker-4", "player_joker_transform", "wild", ["shocked", "QUAAACK!! A pressão mágica dessa transformação derrubou meu café na mesa de narração! {enemy} que se segure!"]),
  ld("ld-joker-5", "player_joker_transform", "wild", ["book_nerd", "As lendas antigas chamavam isso de o ápice de um conjurador! A torcida não para de gritar — é histórico!"]),
  ld("ld-joker-6", "player_joker_transform", "wild", ["shocked", "A LUZ DO ESTÁDIO MUDOU DE COR!! A MÁSCARA DO JOKER ACABOU DE RESSONAR COM {grimoire}!!"], ["excited", "Todo mundo com os celulares — digo, cristais de captura — apontados para {player}!"]),
  ld("ld-joker-7", "player_joker_transform", "wild", ["victory", "QUE ESPETÁCULO! Li sete tomos proibidos sobre essa forma, mas ver {player} despertar ao vivo arrepia até a alma!"]),
  ld("ld-joker-8", "player_joker_transform", "wild", ["cat_love", "A energia dessa transformação é tão selvagem quanto dois gatos correndo pela biblioteca às três da manhã!"], ["shocked", "O Coliseu inteiro treme diante da Ascensão Joker de {player}!!"]),
  ld("ld-joker-9", "player_joker_transform", "wild", ["excited", "É CAPA DE REVISTA! É QUADRO EM MUSEU! {player} assumiu a forma Joker e a plateia foi à loucura total!"]),
  ld("ld-enemy-1", "enemy_spell_cast", "cheer", ["sweat", "UI!! {enemy} respondeu com «{spell}» ({damage} de dano)! Essa disputa está de tirar o fôlego!"]),
  ld("ld-enemy-2", "enemy_spell_cast", "applause", ["shocked", "Não dá para piscar nem por um segundo! {enemy} revidou forte com «{spell}»!"], ["excited", "Será que {player} já tem a resposta na ponta dos dedos?"]),
  ld("ld-enemy-3", "enemy_spell_cast", "cheer", ["sweat", "Opa! Bateu perto da cabine de transmissão! {enemy} trouxe truques pesados para {round}!"]),
  ld("ld-enemy-4", "enemy_spell_cast", "applause", ["book_nerd", "Interessante! «{spell}» é exatamente o tipo de técnica que os antigos mestres descrevem no volume 7 de Duelos Arcanos!"]),
  ld("ld-enemy-5", "enemy_spell_cast", "applause", ["cat_love", "Esse contra-ataque foi tão arisco quanto um gato quando vê água fria! Segura firme, {player}!"]),
  ld("ld-enemy-6", "enemy_spell_cast", "cheer", ["shocked", "E {enemy} mostra por que chegou até aqui! A torcida divide os gritos depois de «{spell}»!"]),
  ld("ld-enemy-7", "enemy_spell_cast", "applause", ["sweat", "A temperatura subiu! «{spell}» balançou a arena — agora é hora de {player} virar o jogo!"]),
  ld("ld-enemy-8", "enemy_spell_cast", "cheer", ["shocked", "OPA! {enemy} não veio passear no Coliseu! «{spell}» arrancou {damage} e fez a torcida prender a respiração!"]),
  ld("ld-enemy-9", "enemy_spell_cast", "applause", ["book_nerd", "Curioso! Esse «{spell}» de {enemy} tem a mesma cadência descrita nas crônicas do antigo torneio! Que nível técnico!"]),
  ld("ld-enemy-10", "enemy_spell_cast", "cheer", ["sweat", "Ai, essa faísca quase chamuscou minha gravata! {enemy} bateu forte com {damage} de dano!"], ["excited", "Responde na mesma moeda, {player}!"]),
  ld("ld-enemy-11", "enemy_spell_cast", "applause", ["cat_love", "Uau, {enemy} mostrou as garras! A arena ferve e o próximo turno de {player} promete ser decisivo!"]),
  ld("ld-win-1", "round_victory", "wild", ["victory", "VITÓRIA DE {player}!! {enemy} CAI DIANTE DO COLISEU E O PLACAR DO TORNEIO ACABA DE ATUALIZAR!!"], ["excited", "Escutem essa ovação! Palmas, confetes e o público inteiro em pé!"]),
  ld("ld-win-2", "round_victory", "wild", ["excited", "ACABOU! ACABOU! {player} carimba a classificação em {round} com estilo de cinema!"]),
  ld("ld-win-3", "round_victory", "wild", ["book_nerd", "Que final de capítulo digno de best-seller! {player} venceu {enemy} e já pode visitar o Bazar antes do próximo desafio!"]),
  ld("ld-win-4", "round_victory", "wild", ["cat_love", "Se eu pudesse dar dez sachês de prêmio, eu dava! {player} mandou muito bem e fez o Coliseu rugir!"], ["smug", "Até o próximo confronto, meu caro telespectador — que o chaveamento tá esquentando!"]),
  ld("ld-win-5", "round_victory", "wild", ["victory", "É ISSO! {player} leva a melhor, ergue seu grimório e a torcida explode em aplausos!"]),
  ld("ld-win-6", "round_victory", "wild", ["shocked", "INACREDITÁVEL! {enemy} mal teve tempo de fechar o livro e {player} já carimbou a vitória em {round}!"]),
  ld("ld-win-7", "round_victory", "wild", ["excited", "QUE TORNEIO! Que feitiço final! {player} deixa {round} para trás em meio a uma chuva de aplausos!"]),
  ld("ld-win-8", "round_victory", "wild", ["victory", "MAIS UM TRIUNFO NA CONTA! {player} vence {enemy} e coloca pressão máxima nos rivais do torneio!"], ["book_nerd", "Já estou atualizando minha tabela de anotações com tinta dourada!"]),
  ld("ld-win-9", "round_victory", "wild", ["excited", "FIM DE DUELO! O painel do Coliseu brilha com o nome de {player} — e a torcida canta sem parar!"]),
  ld("ld-win-10", "round_victory", "wild", ["cat_love", "Vitória tão macia quanto cochilo de gato em cima de grimório quentinho! Parabéns, {player}!"]),
  ld("ld-win-11", "round_victory", "wild", ["smug", "Belo recital com {grimoire}! {enemy} lutou bem, mas hoje a manchete inteira pertence a {player}!"], ["excited", "Hora de passar no Bazar, reforçar as fadas e voltar ainda mais forte!"]),
  ld("ld-win-12", "round_victory", "wild", ["shocked", "APLAUSOS DE PÉ EM TODAS AS ARQUIBANCADAS! {player} dominou {round} do início ao último feitiço!"]),
  ld("ld-champ-1", "tournament_champion", "wild", ["victory", "CAMPEÃO!! CAMPEÃO!! {player} VENCEU A GRANDE FINAL E É O NOVO SOBERANO DO COLISEU ARCANO!!"], ["shocked", "EU ESTOU CHORANDO DE EMOÇÃO! Que final épica! Que domínio absoluto de {grimoire}!"], ["cat_love", "Vou comemorar lendo três grimórios novos com o Sr. Bigodes no colo! Parabéns, lenda viva!!"]),
  ld("ld-champ-2", "tournament_champion", "wild", ["victory", "CHUVAS DE OURO NO COLISEU! {player} derrubou {enemy} na Grande Final e entrou para a eternidade!"], ["book_nerd", "Minha pena não para de escrever! Esta será a edição especial mais vendida da história da magia!"]),
  ld("ld-champ-3", "tournament_champion", "wild", ["shocked", "OLHA O TAMANHO DESSA FESTA!! Ninguém no estádio quer ir embora depois da vitória de {player}!!"], ["victory", "Ergue esse troféu! O nome de {player} vai ecoar pelos salões do Torneio por séculos!"]),
  ld("ld-champ-4", "tournament_champion", "wild", ["excited", "HISTÓRIA FEITA AO VIVO! Luck Duck presenciou a coroação de {player} diante de um Coliseu ensurdecedor!"]),
  ld("ld-champ-5", "tournament_champion", "wild", ["victory", "DA FASE DE GRUPOS ATÉ A GLÓRIA SUPREMA! {player} superou os seis confrontos do grupo, arrasou no mata-mata e brilhou mais forte que qualquer estrela arcana!"], ["smug", "E pode anotar aí: eu falei desde a primeira rodada dos grupos que esse mago ia erguer a taça!"]),
  ld("ld-champ-6", "tournament_champion", "wild", ["shocked", "TRINTA E DOIS MAGOS ENTRARAM NOS OITO GRUPOS, MAS SÓ UM SOBROU DE PÉ!! {player} É CAMPEÃO ABSOLUTO!!"], ["excited", "Oitavas, Quartas, Semifinal e Grande Final — uma campanha digna de estátua na entrada do Coliseu!"]),
  ld("ld-champ-7", "tournament_champion", "wild", ["book_nerd", "Vou escrever uma trilogia inteira sobre a campanha de {player} com {grimoire}! Volume 1: A Fase de Grupos. Volume 2: O Mata-Mata. Volume 3: A Coroa!"], ["victory", "E o Coliseu inteiro assina embaixo com aplausos ensurdecedores!"]),
  ld("ld-champ-8", "tournament_champion", "wild", ["cat_love", "HOJE TEM BANQUETE DE PEIXE PRO SR. BIGODES E CONFETE DE OURO PARA {player}!!"], ["victory", "Vencer {enemy} na Grande Final depois de uma maratona desde os grupos é simplesmente lendário!"]),
  ld("ld-champ-9", "tournament_champion", "wild", ["excited", "ACABOU A ESPERA! A TAÇA DO COLISEU ARCANO TEM NOVO DONO — E O NOME GRAVADO NO OURO É {player}!!"]),
  ld("ld-defeat-1", "defeat", "applause", ["sweat", "E o apito soa! {enemy} leva a melhor hoje, mas a plateia ainda aplaude de pé a coragem de {player}!"], ["smug", "Até os maiores magos dos livros tropeçam antes de erguer a taça! Volte mais forte!"]),
  ld("ld-defeat-2", "defeat", "applause", ["sweat", "Que duelo duro! {player} cai com honra em {round}. Uma salva de palmas pela campanha!"]),
  ld("ld-defeat-3", "defeat", "applause", ["book_nerd", "Fim da linha por hoje — mas todo grande livro tem uma revanche no próximo volume! O Coliseu espera seu retorno, {player}!"]),
  ld("ld-defeat-4", "defeat", "applause", ["cat_love", "Não fica triste não! Até meu gato cai do sofá às vezes e levanta fingindo que foi planejado. Palmas para {player}!"]),
  ld("ld-defeat-5", "defeat", "applause", ["sweat", "Tropeço duro contra {enemy} em {round}, mas cabeça erguida! Todo grande campeão guarda a lição na capa do grimório!"]),
  ld("ld-defeat-6", "defeat", "applause", ["book_nerd", "Anotei cada detalhe desse duelo! Na próxima vez que {player} pisar nessa arena, o placar vai contar outra história!"]),
  ld("ld-defeat-7", "defeat", "applause", ["excited", "Apesar do revés contra {enemy}, a arquibancada reconhece a entrega de {player}! Uma salva de palmas de respeito!"]),
  ld("ld-defeat-8", "defeat", "applause", ["smug", "O drama faz parte do Torneio de Magia! Respire fundo, ajuste sua estratégia e mostre do que {grimoire} é capaz!"])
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
