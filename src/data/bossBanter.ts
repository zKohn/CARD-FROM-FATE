// Reações Dinâmicas e Diálogos em Batalha — Card From Fate
// Cobertura completa de TODAS as expedições (complexas + iniciantes/médias) e Campeões/Lendas do Torneio,
// com onomatopeias variadas de dano por espécie e respeito à hierarquia dos andares.

import type { AppLanguage } from '../i18n/translations';
import type { DialogueVoiceProfile } from '../audio/soundSystem';
import {
  CharacterDialogueSet,
  EXPANDED_DIALOGUES,
  resolveDamageOnomatopoeiaPool,
  resolveExpandedDialogueKey
} from './bossBanterExpanded';

export type BossBanterTrigger =
  | 'enemy_advantage' // Momento de força do oponente / golpe pesado
  | 'weak_spell' // Jogador lançou um feitiço fraco
  | 'player_low_hp' // Troca para música de Perigo / jogador em desvantagem crítica
  | 'damage_taken' // Dano médio/forte no oponente com onomatopeias variadas por espécie
  | 'half_hp' // Oponente abaixo de 50% / troca de ritmo / Virada
  | 'cataclysm_hit' // Oponente recebeu feitiço poderoso do jogador
  | 'joker_transform' // Troca para música do Joker
  | 'defeat'; // Discurso final na derrota do oponente

export interface CombatDialogueContext {
  enemyId?: string;
  enemyName: string;
  dungeonId?: string;
  isFinalFloor?: boolean;
}

// ============================================================================
// 1) A ASSEMBLEIA DIVINA (Supremo / Expert — 6 Andares)
// ============================================================================
const ASSEMBLEIA_DIALOGUES: Record<string, CharacterDialogueSet> = {
  'm-celestial-sentinela-quartzo': {
    voice: 'divine',
    enemy_advantage: [
      'Sou Cael, Sentinela de Quartzo. Receba o gládio sagrado!',
      'Acha que é páreo para a guarda dos Portões Celestiais?'
    ],
    weak_spell: [
      'Essa centelha faz cócegas no meu quartzo. Vou te mostrar a luz real!',
      'Tão fraco... e ainda ousa pedir audiência à Assembleia Divina?'
    ],
    player_low_hp: [
      'Sua chama vacila. Acabarei com sua heresia agora!',
      'Sabe quantos mortais ousaram cruzar este portal? Nove! Você será o décimo.'
    ],
    half_hp: [
      'Tssc... um mortal rachou meu quartzo?! Não recuarei!',
      'Argh! Eu sou Cael dos Portões Sagrados e não serei vencido!'
    ],
    cataclysm_hit: [
      'Mas... isto não é possível! Que poder profano foi esse?!',
      'Ghh...! Um mago da sua laia não deveria ferir um anjo!'
    ],
    joker_transform: [
      'Essa máscara blasfema diante dos portões celestiais?! Absurdo!',
      'O selo do Coringa?! Preciso detê-lo antes que suba!'
    ],
    defeat: [
      'Eu sou Cael da Assembleia Divina... você jamais vencerá Aureon nem Serafim!',
      'Se atreveu a profanar os portões de Serafim — os céus não te perdoarão!'
    ]
  },

  'm-celestial-arcanjo-balanca': {
    voice: 'divine',
    enemy_advantage: [
      'GROO-AUM!! Krr-lum-zhal!!',
      'RAA-AUM! Vrr-sol-keth!!'
    ],
    weak_spell: [
      'Hrr-aum...? Pff-krr...',
      'Mrr-lum... hmph-aum?'
    ],
    player_low_hp: [
      'GROO-AUM!! Keth-zhal-lum!!',
      'RAAA-AUM! Vrr-keth...!!'
    ],
    half_hp: [
      'GRRR-AAH!! Krr-aum?!',
      'RAA-KGH...! Hrrr-lum!'
    ],
    cataclysm_hit: [
      'SKRAA-AUM!! Kgh-vrr?!',
      'GROOO-AGH!! Lum-krak...!'
    ],
    joker_transform: [
      'GROO-AUM?! Vrr-lum-zhal...?!',
      'HRRR-AUM!! Krr-keth!'
    ],
    damage_taken: [
      'GRR-AUM! Kgh...!',
      'RAA-GHH...! Lum-krr!',
      'HRRR-AGH! Vrr-aum...',
      'KRR-AUM!! Nngh...!'
    ],
    defeat: [
      'Aum... grrr... lum-zhal...',
      'Grrr... aum... krr-aum...!!'
    ]
  },

  'm-celestial-querubim-tronos': {
    voice: 'divine',
    enemy_advantage: [
      'Sou conhecido como a Chama da Criação! Arda na luz branca!',
      'Receba o fogo dos Tronos! Você acha que é páreo para mim?'
    ],
    weak_spell: [
      'Seus feitiços fazem cócegas no fogo solar. Olhe a verdadeira chama!',
      'Chamas tão pálidas... vou te mostrar o que é purificação!'
    ],
    player_low_hp: [
      'Suas cinzas já se anunciam. Acabarei com você agora!',
      'Sou Solariel, e purifiquei centenas de hereges. Você é o próximo!'
    ],
    half_hp: [
      'Argh! Minhas seis asas sangram luz... impossível!',
      'Tssc... eu sou Solariel dos Tronos e não me curvarei!'
    ],
    cataclysm_hit: [
      'Ghh...! Um golpe dessa magnitude de um simples mortal?!',
      'Mas... isto não é possível! A nave celestial inteira tremeu!'
    ],
    joker_transform: [
      'O Coringa ousa acender outra chama diante dos Tronos?!',
      'Purificarei essa máscara maldita no meu inferno branco!'
    ],
    defeat: [
      'Maldito... Kerubim e o Supremo Serafim reduzirão você a pó!',
      'Ousou desafiar os Tronos — seu destino diante de Serafim será a derrota!'
    ]
  },

  'm-kerubim-ministro': {
    voice: 'divine',
    enemy_advantage: [
      'Sou Kerubim, o Ministro da Lei! Receba o decreto de excomunhão!',
      'Sou Kerubim, e já selei mais de cem magos rebeldes. Ajoelhe-se!'
    ],
    weak_spell: [
      'Patético! Seus ataques fazem cócegas na Lei Espiritual!',
      'Isso é tudo? Vou te mostrar como uma divindade conjura!'
    ],
    player_low_hp: [
      'Seu direito à magia acaba aqui. Acabarei com você agora!',
      'Você não passa de um apóstata à beira do silêncio eterno!'
    ],
    half_hp: [
      'Tssc... um humano rasgando os decretos da Assembleia?!',
      'Argh! Eu sou Kerubim, o Ministro, e não serei derrotado!'
    ],
    cataclysm_hit: [
      'Mas... isto não é possível! Meu selo divino se partiu!',
      'Um mago da sua laia não deveria quebrar a Lei Absoluta!'
    ],
    joker_transform: [
      'A heresia máxima: o Coringa de John Quartz na nossa corte!',
      'Essa máscara é a prova de que a humanidade deve ser apagada!'
    ],
    defeat: [
      'Argh...! Arthur, o Juiz, e Serafim jamais perdoarão essa blasfêmia!',
      'Você derrotou o Ministro... mas contra Serafim, o Supremo, seu destino é a ruína!'
    ]
  },

  'm-arthur-juiz': {
    voice: 'divine',
    enemy_advantage: [
      'Sou Arthur, o Juiz da Assembleia! Receba o Pilar da Criação!',
      'Sabe quantos mundos já julguei? Doze! A humanidade será o décimo terceiro!'
    ],
    weak_spell: [
      'Essa magia fraca só confirma o veredito. Vou te mostrar poder real!',
      'Seus ataques fazem cócegas na minha sentença, mortal.'
    ],
    player_low_hp: [
      'O martelo desce sobre a dimensão humana. Acabarei com você agora!',
      'Você acha que é páreo para o Juiz das Três Dimensões?'
    ],
    half_hp: [
      'Tssc...! Minha armadura astral cedeu?! Que teimosia humana!',
      'Eu deveria ser invencível nesta antecâmara! Levante-se, balança!'
    ],
    cataclysm_hit: [
      'Argh! Um veredito devolvido com força cataclísmica?!',
      'Mas... isto não é possível! Nenhum mortal me feriu assim em eras!'
    ],
    joker_transform: [
      'A ascensão do Coringa! Até os anais divinos temem essa máscara!',
      'Mostre se esse poder proibido muda o destino da sua espécie!'
    ],
    defeat: [
      'Eu sou Arthur, o Juiz... caio com honra, mas você jamais vencerá Serafim!',
      'Se atreveu a ir até o trono de Serafim, o Supremo — ele não terá piedade!'
    ]
  },

  'm-boss-serafim-supremo': {
    voice: 'divine',
    enemy_advantage: [
      'Eu sou Serafim, o Supremo — o Alfa e o Ômega! Receba a Gênese!',
      'Você acha que é páreo para quem sustenta a mana das três dimensões?'
    ],
    weak_spell: [
      'Seus ataques fazem cócegas na eternidade. Vou te mostrar a criação!',
      'Tão frágil... e ainda pretende convencer o Trono Supremo?'
    ],
    player_low_hp: [
      'Sua luz se apaga diante do tribunal eterno. Acabarei com você agora!',
      'Ajoelhe-se, mortal — o veredito sobre seu mundo está selado.'
    ],
    half_hp: [
      'Um mortal feriu o Trono Supremo?! Que audácia admirável...',
      'Tssc... há milênios ninguém me forçava a abrir todo o meu esplendor!'
    ],
    cataclysm_hit: [
      'Argh! A cúpula inteira estremeceu... um golpe digno dos antigos arcanos!',
      'Mas... isto não é possível! A centelha mortal supera minha previsão!'
    ],
    joker_transform: [
      'O Coringa profana a Assembleia Divina! Purificarei essa máscara!',
      'A alma de John Quartz ousa desafiar o próprio Alfa e Ômega?!'
    ],
    defeat: [
      'O Trono Supremo cede diante de um mortal... A humanidade provou seu direito de existir. Vá em paz, mago.',
      'Pela primeira vez em milênios, a balança pendeu pelo espírito humano... O veredito está revogado.'
    ]
  }
};

// ============================================================================
// 2) O VÓRTICE DO VAZIO ABISSAL (Expert / Supremo — 5 Andares)
// ============================================================================
const VORTICE_DIALOGUES: Record<string, CharacterDialogueSet> = {
  'm-vazio-tentaculo': {
    voice: 'void',
    enemy_advantage: [
      'KRRRK!! Vzz-grol-shhk!!',
      'SSSHHK! Xzz-krak-vrr!!'
    ],
    weak_spell: [
      'Krr-krr...? Vzz-pff...',
      'Ssshh... grol-krr?'
    ],
    player_low_hp: [
      'KRRRK!! Grol-xzz-shhk!!',
      'VZZ-KRAAK! Ssshhk...!!'
    ],
    half_hp: [
      'SKREEE!! Krr-vzz?!',
      'GRAAHK! Ssshh-krak...!'
    ],
    cataclysm_hit: [
      'SKREEE-AAH!! Brrrok-xzz?!',
      'KRRRK-GHH!! Vzz-shhk...!'
    ],
    joker_transform: [
      'SSSHHK?! Vzz-krr-xzz...?!',
      'KRRRK!! Grol-vzz!'
    ],
    damage_taken: [
      'Krrrk...! Vzz-ghh!',
      'Ssshhk!! Xzz-krk...',
      'Brrrok! Krr-agh...!',
      'Skree...! Vzz-grol!'
    ],
    defeat: [
      'Krrrk... vzz... grol-shhk...',
      'Ssshhk... xzz... krr...!'
    ]
  },

  'm-vazio-arauto-eclipse': {
    voice: 'void',
    enemy_advantage: [
      'SHHHK... Vrr-xal!! Krr-zen!!',
      'SHINGG! Zzz-nyx-vrr!!'
    ],
    weak_spell: [
      'Tss-krr...? Shhh-vrr...',
      'Krr-heh... nyx-pff?'
    ],
    player_low_hp: [
      'SHINGG!! Vrr-xal-nyx!!',
      'SHHHK! Krr-zen...!!'
    ],
    half_hp: [
      'KRR-GHH!! Shhhk-xal?!',
      'TSSC-VRR...! Nyx-krak!'
    ],
    cataclysm_hit: [
      'SHRRRK-AAH!! Xal-vzz?!',
      'KGH-SHHHK!! Zzz-nyx...!'
    ],
    joker_transform: [
      'SHHHK?! Nyx-vrr-xal...?!',
      'SHINGG!! Krr-xal!'
    ],
    damage_taken: [
      'Shhhk...! Kgh-vrr!',
      'Tss-krr!! Nyx-agh...',
      'Zzz-krk! Shingg...!',
      'Vrr-ghh...! Xal-krr!'
    ],
    defeat: [
      'Shhhk... vrr... nyx-zen...',
      'Krr... xal... shhh...!!'
    ]
  },

  'm-vazio-devorador-profundezas': {
    voice: 'void',
    enemy_advantage: [
      'BRRROOOM!! Vrr-vor-krrak!!',
      'GRRRK!! Xzz-brol-vzz!!'
    ],
    weak_spell: [
      'Hrrrk...? Brol-pff...',
      'Grr-krr... vzz?'
    ],
    player_low_hp: [
      'BRRROOOM!! Grrrk-vor!!',
      'GRRRK! Brol-xzz...!!'
    ],
    half_hp: [
      'SKRAAAH!! Brrrok-vzz?!',
      'GRRRK-AGH!! Vor-krak!'
    ],
    cataclysm_hit: [
      'BRRROK-AAH!! Skreee-xzz?!',
      'GRRRK-GHH!! Vzz-brol...!'
    ],
    joker_transform: [
      'BRRROOOM?! Vor-xzz-krr...?!',
      'GRRRK!! Brol-vzz!'
    ],
    damage_taken: [
      'Brrrok...! Grrk-agh!',
      'GRRRK!! Vzz-krak...',
      'Skraah! Brol-ghh...!',
      'Xzz-krrk!! Hrrrk!'
    ],
    defeat: [
      'Brrrok... grrrk... vor-vzz...',
      'Hrrrk... xzz... brrr...!'
    ]
  },

  'm-vazio-comandante-legiao': {
    voice: 'void',
    enemy_advantage: [
      'SHINGG!! Mal-krr-xal!! Vrr-zen!!',
      'KRR-SHHHK!! Zzz-kor-xal!!'
    ],
    weak_spell: [
      'Tss-shhhk...? Mal-pff...',
      'Krr-kor... zzz?'
    ],
    player_low_hp: [
      'SHINGG!! Mal-xal-zen!!',
      'KRR-VRR!! Kor-shhhk...!!'
    ],
    half_hp: [
      'KGH-SHINGG!! Mal-krak?!',
      'VRR-AGH!! Xal-kor...!'
    ],
    cataclysm_hit: [
      'SHRRRK-GHH!! Mal-xal-vzz?!',
      'KRAAK-SHHHK!! Zen-kor...!'
    ],
    joker_transform: [
      'SHINGG?! Mal-vrr-xal...?!',
      'KRR-XAL!! Shhhk-kor!'
    ],
    damage_taken: [
      'Shingg...! Kgh-mal!',
      'Krr-ghh!! Xal-vrr...',
      'Tss-shhhk! Kor-agh...!',
      'Zzz-krak!! Vrr-mal!'
    ],
    defeat: [
      'Shhhk... mal... kor-zen...',
      'Krr... xal... vrr...!!'
    ]
  },

  'm-boss-observador-singularidade': {
    voice: 'void',
    enemy_advantage: [
      'Heh... sou Zo, deus da Singularidade. Adoro ver mortais sangrarem no caos!',
      'Sorria, inseto — sabe quantos futuros já quebrei? Infinitos! Sinta a dor!'
    ],
    weak_spell: [
      'Hahahaha! Seus ataques fazem cócegas! Que brinquedo patético!',
      'Oh, que gracinha... vou te mostrar como um deus do Vazio inflige dor!'
    ],
    player_low_hp: [
      'Adoro esse olhar de desespero! Acabarei com você bem devagar...',
      'Heh... você realmente achou que era páreo para o Olho da Singularidade?'
    ],
    half_hp: [
      'Heh... Argh! Que delícia de caos... até um inseto sabe morder!',
      'Tssc... ainda sorrindo, mortal? Eu deveria ser intocável aqui!'
    ],
    cataclysm_hit: [
      'Ghh...! Hahaha! Mas... isto não é possível — doeu de verdade!',
      'Um mago da sua laia rasgando minha singularidade?! Fascinante e irritante!'
    ],
    joker_transform: [
      'Oh! O Coringa! Hahahaha — finalmente um caos digno do meu olhar!',
      'Essa máscara fede a John Quartz... que prazer vou ter em quebrá-la!'
    ],
    damage_taken: [
      'Heh... Kgh! Que picada deliciosa!',
      'Ghh...! Hahaha — está ficando divertido, inseto!',
      'Tssc... sorrindo mesmo sangrando — bata mais forte!',
      'Argh... heh! O caos responde ao seu golpe!'
    ],
    defeat: [
      'Heh... feche este olho se quiser, mortal. O caos que sangrou aqui já sorri no seu futuro...',
      'Hahaha... argh! Você venceu uma sombra da Singularidade — o Vazio inteiro continua rindo de você!'
    ]
  }
};

// ============================================================================
// 3) O SEPULCRO DAS SOMBRAS (Difícil / Expert — 5 Andares)
// ============================================================================
const SEPULCRO_DIALOGUES: Record<string, CharacterDialogueSet> = {
  'm-sombra-rive': {
    voice: 'shadow',
    enemy_advantage: [
      'Sou Rive, a Quinta Sombra! Nem viu de onde veio o corte, não é?',
      'Os portões da Capital são nossos. Receba a lâmina do véu!'
    ],
    weak_spell: [
      'Heh... seus ataques fazem cócegas! Acertou só a minha sombra!',
      'Tão lento... vou te mostrar como a Organização luta!'
    ],
    player_low_hp: [
      'Você já sangra nos portões. Acabarei com você agora!',
      'Sabe quantos guardas da Capital já caíram para mim? Catorze! Você é o décimo quinto!'
    ],
    half_hp: [
      'Tssc... acertou meu corpo real?! Nada mal para um cão da ordem!',
      'Argh! Eu sou Rive das Sombras e não vou ceder os portões!'
    ],
    cataclysm_hit: [
      'Ghh...! Um feitiço dessa força logo na entrada?!',
      'Mas... isto não é possível! Meu véu índigo evaporou!'
    ],
    joker_transform: [
      'Essa máscara brilhante?! A Organização precisa saber disso!',
      'Tssc... o Coringa aqui?! Preciso cortar sua garganta antes!'
    ],
    defeat: [
      'Eu sou Rive, Sombra 5... Rifour e Ryone vão fazer você pagar caro!',
      'Você não vencerá Ryone nem as Sombras — a Capital já está condenada!'
    ]
  },

  'm-sombra-rifour': {
    voice: 'shadow',
    enemy_advantage: [
      'Sou Rifour, a Quarta Sombra! Queime nas cinzas do Salão de Guildas!',
      'Trezentas eras de humilhação viram fogo agora. Receba meu ataque!'
    ],
    weak_spell: [
      'Seus ataques fazem cócegas! Vou te mostrar o calor do exílio!',
      'Essa faísca ridícula não apaga o incêndio das Sombras!'
    ],
    player_low_hp: [
      'As chamas te cercaram. Acabarei com você agora!',
      'Você acha que é páreo para o Inquisidor das Guildas?'
    ],
    half_hp: [
      'Argh! Um mago da ordem apagando meu fogo sombrio?!',
      'Tssc... eu sou Rifour, Sombra 4, e ainda vou te transformar em brasa!'
    ],
    cataclysm_hit: [
      'Ghh...! Mas... isto não é possível! Que explosão foi essa?!',
      'Um mago da sua laia não deveria resistir à Chama do Exílio!'
    ],
    joker_transform: [
      'A máscara do Coringa?! Vamos ver se ela aguenta minhas chamas!',
      'Hmph! Mesmo transformado, você vai queimar com as guildas!'
    ],
    defeat: [
      'Tssc... Rothree e Ryone vão esmagar sua arrogância lá dentro!',
      'Se atreveu a mexer com a Organização das Sombras — você não vencerá Ryone!'
    ]
  },

  'm-sombra-rothree': {
    voice: 'shadow',
    enemy_advantage: [
      'Sou Rothree, a Terceira Sombra! O Ministério caiu sob minha muralha!',
      'Cada carta sua já foi prevista pela minha estratégia. Receba o golpe!'
    ],
    weak_spell: [
      'Seus ataques fazem cócegas no meu Bastião Esmeralda!',
      'Previsível demais. Vou te mostrar como se quebra uma guarda!'
    ],
    player_low_hp: [
      'Xeque-mate no Ministério da Magia. Acabarei com você agora!',
      'Sabe quantos arquimagos falharam em furar minha muralha? Vinte! Você é o vigésimo primeiro!'
    ],
    half_hp: [
      'Tssc... minhas runas de defesa estão cedendo?!',
      'Argh! Isso não estava nos meus cálculos! Eu sou Rothree!'
    ],
    cataclysm_hit: [
      'Mas... isto não é possível! Você partiu o Bastião Esmeralda!',
      'Ghh...! Que poder absurdo varreu o Ministério inteiro!'
    ],
    joker_transform: [
      'O Coringa?! Uma variável fora de qualquer estratégia rúnica!',
      'Tssc... terei que selar essa máscara antes que chegue a Rutwo!'
    ],
    defeat: [
      'Eu sou Rothree, Sombra 3... Rutwo e Ryone farão seu destino ser a derrota!',
      'Furei a defesa da Capital... e você jamais passará pela maré de Rutwo!'
    ]
  },

  'm-sombra-rutwo': {
    voice: 'shadow',
    enemy_advantage: [
      'Sou Rutwo, a Segunda Sombra — o Lorde das Profundezas! Afogue-se!',
      'Apenas a elite pisa neste salão. Você acha que é páreo para mim?'
    ],
    weak_spell: [
      'Seus ataques fazem cócegas na minha maré abissal!',
      'Fraco! Vou te mostrar como a Segunda Sombra esmaga inimigos!'
    ],
    player_low_hp: [
      'A pressão do abismo vai te partir ao meio. Acabarei com você agora!',
      'Nenhum decreto da Capital vai te salvar da minha lança!'
    ],
    half_hp: [
      'Argh! Você cortou minhas águas negras?!',
      'Tssc... eu deveria ser invencível diante de um invasor sozinho!'
    ],
    cataclysm_hit: [
      'Ghh...! Mas... isto não é possível! O salão inteiro estremeceu!',
      'Um mago da sua laia não deveria ter esse nível de destruição!'
    ],
    joker_transform: [
      'A ascensão do Coringa no Hall do Rei Mago?! Impressionante!',
      'Veremos se essa máscara respira debaixo da minha Maré Abissal!'
    ],
    defeat: [
      'Argh... eu sou Rutwo, Sombra 2 — você nunca vencerá Ryone, Sombra 1!',
      'Se atreveu a subir até a Sala do Rei Mago... Ryone não te perdoará!'
    ]
  },

  'm-sombra-ryone': {
    voice: 'shadow',
    enemy_advantage: [
      'Sou conhecido como Ryone, a Primeira Sombra! Receba o Eclipse Dourado!',
      'O trono da Capital já é meu. Você acha que é páreo para a Sombra 1?'
    ],
    weak_spell: [
      'Seus ataques fazem cócegas na noite eterna. Vou te mostrar poder de verdade!',
      'Tão raso... esperava mais de quem atravessou todas as Sombras!'
    ],
    player_low_hp: [
      'Escute o silêncio do sepulcro... acabarei com você agora!',
      'Sabe quantos campeões da Capital já tombaram diante de mim? Trinta! Você é o trigésimo primeiro!'
    ],
    half_hp: [
      'As sombras recuaram?! Tssc... vou mergulhar esta sala no eclipse absoluto!',
      'Argh! Eu sou Ryone, Sombra 1, e não serei derrotado neste trono!'
    ],
    cataclysm_hit: [
      'Ghh...! Esse feitiço rasgou meu manto sombrio!',
      'Mas... isto não é possível! Que combinação monstruosa foi essa?!'
    ],
    joker_transform: [
      'Uma máscara brilhando no meu sepulcro? Audacioso!',
      'Veremos se esse Coringa sobrevive ao Juízo do Eclipse Dourado!'
    ],
    defeat_subboss: [
      'Argh...! Eu caio, mas abri as portas do trono para Ro, o Olho do Apocalipse! Você jamais o vencerá!',
      'Você não vencerá Ro! Um deus do Vazio já selou sua derrota na Sala do Trono!'
    ],
    defeat: [
      'Ghh... meu eclipse se partiu diante da Capital... Mas o rancor de 300 anos jamais se apagará!',
      'Eu sou Ryone, a Primeira Sombra... o trono sobreviveu hoje, mas a noite sempre retorna!'
    ]
  },

  'm-boss-ro-splus': {
    voice: 'void',
    enemy_advantage: [
      'Heh... sou Ro, o Olho do Apocalipse! Adoro ver a Capital arder em caos!',
      'Já vi sua queda milênios atrás. Sorria enquanto eu quebro sua mente!'
    ],
    weak_spell: [
      'Hahahaha! Seus ataques fazem cócegas! Que desespero adorável!',
      'É isso que a Capital mandou? Vou te mostrar o verdadeiro terror do Vazio!'
    ],
    player_low_hp: [
      'Heh... seus olhos já imploram fim. Acabarei com você com prazer!',
      'Você acha que é páreo para um deus do Vazio? Que piada deliciosa!'
    ],
    half_hp: [
      'Heh... Tssc! Que dor deliciosa — um mortal desafiando minha visão!',
      'Argh! Mesmo sangrando, eu sorrio... o caos só ficou mais divertido!'
    ],
    cataclysm_hit: [
      'Ghh...! Hahaha! Mas... isto não é possível — você distorceu o futuro!',
      'Um inseto humano rasgando minha singularidade?! Vou te fazer sofrer o dobro!'
    ],
    joker_transform: [
      'Oh, a máscara do Coringa! Hahahaha — agora sim quero ver você quebrar!',
      'O legado de John Quartz diante do Apocalipse... que caos magnífico!'
    ],
    damage_taken: [
      'Heh... Ghh! Que ardência deliciosa, mortal!',
      'Kgh...! Hahaha — gostei desse desespero!',
      'Tssc... sorrindo mesmo ferido — é tudo que tem?!',
      'Argh... heh! O caos só me deixa mais alegre!'
    ],
    defeat: [
      'Heh... salvou a Capital por hoje, inseto. Mas enquanto houver medo e caos, meu olhar voltará sorrindo!',
      'Argh... heh! Fui expulso do trono, mas o Apocalipse nunca morre — ele apenas espera você piscar!'
    ]
  }
};

// ============================================================================
// 4) CORRUPÇÃO DO GRANDE MESTRE KAIRO SENSEN (Difícil / Expert — 5 Andares)
// ============================================================================
const KAIRO_DIALOGUES: Record<string, CharacterDialogueSet> = {
  'm-kairo-homunculo': {
    voice: 'shadow',
    enemy_advantage: [
      'A mente de Kairo guia minha mão... receba o Selo de Subjugação!',
      'Resistir é inútil. O Grande Mestre já calculou sua queda!'
    ],
    weak_spell: [
      'Tão fraco... nem arranha o selo mental do Grande Mestre!',
      'Seus ataques fazem cócegas. Vou te mostrar a disciplina de Kairo!'
    ],
    player_low_hp: [
      'Sua mente vacila... logo você também servirá a Kairo Sensen!',
      'Acabarei com você agora em nome da Verdade Absoluta!'
    ],
    half_hp: [
      'Argh...! O controle... não pode falhar agora!',
      'Tssc... minha guarda cedeu! O Mestre não perdoa fraqueza!'
    ],
    cataclysm_hit: [
      'Ghh...! Que impacto brutal — quase quebrou o selo na minha mente!',
      'Mas... isto não é possível! Um intruso tão forte nos subsolos?!'
    ],
    joker_transform: [
      'Essa máscara... a mente do Mestre está gritando em alerta!',
      'Uma anomalia impossível nas equações de Kairo!'
    ],
    defeat: [
      'Argh... Albatraz e o Grande Mestre Kairo Sensen vão destruir você!',
      'Você me derrubou, mas nunca vencerá a mente de Kairo Sensen!'
    ]
  },

  'm-kairo-automato': {
    voice: 'feral',
    enemy_advantage: [
      'GRRR! Orc do pântano esmaga invasores sob a ordem de Kairo!',
      'HRRRGH! O orgulho do pântano não recua — receba minha machadada!'
    ],
    weak_spell: [
      'HRR-HAH! Seus ataques fazem cócegas no couro de um Orc!',
      'GRRR! Só isso?! Vou te mostrar a força que domina os pântanos!'
    ],
    player_low_hp: [
      'GRAAARGH! Já tá cambaleando — acabarei com você pelo Grande Mestre!',
      'Nenhum mago fraco atravessa a vanguarda Orc!'
    ],
    half_hp: [
      'UURGH! Argh... você bate forte, mas um Orc orgulhoso não dobra!',
      'HRRRGH! Tssc... agora vou lutar com toda a fúria do pântano!'
    ],
    cataclysm_hit: [
      'GAAAH! BRRROK! Que pancada absurda me jogou na parede?!',
      'GRRRH! Impossível — um humano batendo com essa força?!'
    ],
    joker_transform: [
      'HRRRGH! Máscara brilhante não intimida um guerreiro Orc!',
      'GRAAARGH! Mesmo transformado, você não passa deste pátio!'
    ],
    damage_taken: [
      'HRRRGH! Isso ardeu no couro!',
      'UURGH! Mago forte... mas Orc aguenta!',
      'GRAAARGH! Vou devolver em dobro!',
      'GAAAH! Tssc... golpe pesado!'
    ],
    defeat: [
      'Uurgh... caí de pé... mas o Gigante, Albatraz e Kairo te esmagarão!',
      'GRRR... mexeu com o exército de Kairo — seu destino é a derrota!'
    ]
  },

  'm-kairo-quimera-trimorfa': {
    voice: 'feral',
    enemy_advantage: [
      'BOOOOM! Mim ser Gigante do exército de Kairo! Mim fazer chão esmagar mago!',
      'HRRRGH! Kairo mandar Gigante parar invasor — mim esmagar você agora!'
    ],
    weak_spell: [
      'HRR-HAH! Golpe pequeno fazer cócegas em Gigante! Mim bater de verdade!',
      'Mim nem sentir! Gigante mostrar força de montanha!'
    ],
    player_low_hp: [
      'BOOOOM! Mago pequeno já cair! Mim acabar com você agora!',
      'Gigante vencer! Mim fazer portão inteiro cair em cima de mago!'
    ],
    half_hp: [
      'GRAAARGH! Joelho de Gigante dobrar?! Mim ficar muito bravo!',
      'HRRRGH! Gigante não falhar com Kairo — mim esmagar mago!'
    ],
    cataclysm_hit: [
      'AAARGH! Subsolo inteiro tremer — como humano bater forte em Gigante?!',
      'BRRROK! Mim não acreditar! Golpe pesado doer no Gigante!'
    ],
    joker_transform: [
      'HRRRGH! Máscara brilhante contra Gigante?! Mim esmagar igual!',
      'BOOOOM! Nem Coringa segurar pisada que mim fazer!'
    ],
    damage_taken: [
      'HRRRGH! Isso doer em Gigante!',
      'UURGH! Mago pequeno fazer Gigante recuar?!',
      'GRAAARGH! Mim sentir essa pancada!',
      'BRRROK! Mim devolver mais forte!'
    ],
    defeat: [
      'HRRRGH... Gigante cair... mas Albatraz e Kairo Sensen esmagar mago!',
      'Uurgh... mim fazer tudo por Kairo... Grande Mestre não perdoar você!'
    ]
  },

  'm-albatraz-sensen': {
    voice: 'shadow',
    enemy_advantage: [
      'Sou Albatraz Sensen! Receba a Dança das Mil Lâminas Etéreas!',
      'Acha que é páreo para o guardião da linhagem Sensen?'
    ],
    weak_spell: [
      'Seus ataques fazem cócegas na minha guarda. Vou te mostrar a arte Sensen!',
      'Com um feitiço fraco desses quer desafiar o Grande Mestre?'
    ],
    player_low_hp: [
      'Sabe quantos enviados da Academia eu já derrubei? Dezoito! Você é o décimo nono!',
      'Acabarei com você agora — ninguém profana o círculo de Kairo!'
    ],
    half_hp: [
      'Tssc... minha lâmina cedeu?! Você é mais perigoso do que pensei!',
      'Argh! Eu sou Albatraz da linhagem Sensen, e não serei derrotado!'
    ],
    cataclysm_hit: [
      'Ghh...! Mas... isto não é possível! Que pressão arcana!',
      'Um mago da sua laia não deveria igualar um Sensen!'
    ],
    joker_transform: [
      'A máscara do Coringa?! O próprio Kairo falou dessa anomalia!',
      'Mesmo com o poder de John Quartz, você não passa desta arena!'
    ],
    defeat: [
      'Eu sou Albatraz Sensen... caio agora, mas você jamais vencerá Kairo Sensen!',
      'Se atreveu a interromper a busca de Kairo — o Grande Mestre não te perdoará!'
    ]
  },

  'm-boss-kairo-sensen-master': {
    voice: 'shadow',
    enemy_advantage: [
      'Sou conhecido como Kairo Sensen, o gênio da Luz! Contemple a verdade absoluta!',
      'Kohn me selou por medo — mas você não passa de uma variável frágil!'
    ],
    weak_spell: [
      'Seus ataques fazem cócegas nas minhas fórmulas. Vou te mostrar magia de verdade!',
      'Patético... é com esse cálculo raso que pretende me deter?'
    ],
    player_low_hp: [
      'Suas cartas tremem. A equação já selou sua queda — renda-se a Kairo!',
      'Acabarei com você agora e provarei que nem Kohn nem a Academia me param!'
    ],
    half_hp: [
      'Impossível! Suas variáveis estão distorcendo minha equação!',
      'Tssc... eu deveria ser invencível! Metade da minha energia... impressionante!'
    ],
    cataclysm_hit: [
      'Argh! Um impacto dessa magnitude não estava previsto!',
      'Mas... isto não é possível! Um mago da sua laia quebrando meu domínio?!'
    ],
    joker_transform: [
      'Essa máscara... a herança de John Quartz?! Fascinante!',
      'Uma variável fora das minhas fórmulas! Mostre o limite desse Coringa!'
    ],
    defeat: [
      'Não... o selo está se fechando outra vez?! Kohn... você não pode me trancar no escuro de novo!',
      'Argh!! As correntes do selo... não! Eu estava a um passo da verdade absoluta — não me sele outra vez!'
    ]
  }
};

// ============================================================================
// 5) O PINÁCULO CINZENTO — DRACONIANOS & DRAGÕES (Médio / Difícil / Expert)
// ============================================================================
const PINACULO_DIALOGUES: Record<string, CharacterDialogueSet> = {
  'm-dragao-encostas': {
    voice: 'draconic',
    enemy_advantage: [
      'GROAAAR! Invasor humano, arda no meu sopro incinerador!',
      'KRAAAH! As encostas pertencem aos dragões — vire cinza!'
    ],
    weak_spell: [
      'Hrrrgh... essa brisa faz cócegas nas minhas escamas!',
      'GROAAR! Fogo fraco — vou te mostrar chamas de dragão!'
    ],
    player_low_hp: [
      'KRAAAH! Cheiro de carne tostada... acabarei com você agora!',
      'GROAAAR! Ninguém invade as Montanhas Dracônicas e sai vivo!'
    ],
    half_hp: [
      'RAAAGH! Minhas escamas sangram?! Humano insolente!',
      'GRRR! Tssc... você despertou a fúria do dragão!'
    ],
    cataclysm_hit: [
      'SKRAAAH! Argh! Um golpe capaz de derrubar um dragão dos céus?!',
      'GROAAR...! Mas... que magia brutal rasgou minhas asas?!'
    ],
    joker_transform: [
      'KRAAAH! Que brilho insolente é essa máscara?! Vou derretê-la!',
      'GROAAAR! Nem o Coringa escapa do fogo das montanhas!'
    ],
    defeat: [
      'GRRR... caio nas encostas... mas Volcano e o Conselho Vulcano vão te incinerar!',
      'Raaagh... você invadiu nossa montanha — os draconianos não te perdoarão!'
    ]
  },

  'm-volcano-draconiano': {
    voice: 'draconic',
    enemy_advantage: [
      'Sou Volcano, o Fogo do Vulcão! Invasores humanos ardem na minha cratera!',
      'Sinta o poder dos dragões nos meus punhos — receba o Soco Solar!'
    ],
    weak_spell: [
      'Hmph! Seus ataques fazem cócegas nas minhas escamas dracônicas!',
      'É só isso? Vou te mostrar como o Conselho Vulcano queima invasores!'
    ],
    player_low_hp: [
      'Você invadiu nossa terra e vai virar cinza aqui. Acabarei com você!',
      'Sabe quantos magos humanos já derreti nesta cratera? Onze! Você será o décimo segundo!'
    ],
    half_hp: [
      'Argh! Um invasor humano me ferindo no meu próprio ninho?!',
      'Tssc... eu sou Volcano do Conselho Vulcano e não recuo um passo!'
    ],
    cataclysm_hit: [
      'Ghh...! Mas... isto não é possível! Minhas chamas recuaram?!',
      'Um mago da sua laia não deveria aguentar o calor da cratera!'
    ],
    joker_transform: [
      'Uma máscara reluzente na minha montanha?! Vou fundi-la no seu rosto!',
      'O Coringa invadindo território dracônico?! Que afronta!'
    ],
    defeat: [
      'Argh... eu sou Volcano do Conselho Vulcano — você jamais vencerá Magmus!',
      'Se atreveu a invadir o Pináculo... o Conselho Vulcano e Igneous não te perdoarão!'
    ]
  },

  'm-magmus-draconiano': {
    voice: 'draconic',
    enemy_advantage: [
      'Sou conhecido como Magmus, o Punho de Magma! Receba o colapso sísmico!',
      'Invasor maldito — o poder dos dragões corre no meu magma!'
    ],
    weak_spell: [
      'Hah! Seus ataques fazem cócegas no meu punho derretido!',
      'Tão fraco... vou te mostrar o que um draconiano faz com invasores!'
    ],
    player_low_hp: [
      'Você acha que é páreo para a Vanguarda Dracônica? Acabarei com você!',
      'Sua invasão termina nos Portões Gênesis — vire cinza agora!'
    ],
    half_hp: [
      'Tssc... meu magma esfriou com esse golpe?! Maldito humano!',
      'Argh! Eu sou Magmus de Vulcano e não serei derrotado!'
    ],
    cataclysm_hit: [
      'Ghh...! Os Portões Gênesis tremeram — que poder absurdo!',
      'Mas... isto não é possível! Como um humano fere um draconiano assim?!'
    ],
    joker_transform: [
      'A máscara do Coringa?! Vamos ver se aguenta o peso do meu magma!',
      'Nenhuma transformação apaga o fogo ancestral dos dragões!'
    ],
    defeat_subboss: [
      'Argh... meus punhos racharam, mas Pyra e Igneous jamais deixarão um invasor sair vivo do Pináculo!',
      'Eu sou Magmus de Vulcano, e te juro: a Forja Viva vai te reduzir a cinza!'
    ],
    defeat: [
      'Ghh... um humano quebrou a guarda dos Portões Gênesis... o Conselho Vulcano ouvirá seu nome!',
      'Argh... você tem força para encarar um draconiano — mas a chama das montanhas ainda arde!'
    ]
  },

  'm-pyra-draconiana': {
    voice: 'draconic',
    enemy_advantage: [
      'Sou Pyra, a Forja Viva! Queime na têmpera da Fornalha Central!',
      'Vocês invadiram nossas montanhas — agora provem o fogo dos dragões!'
    ],
    weak_spell: [
      'Seus ataques fazem cócegas na minha fornalha. Vou te mostrar chamas reais!',
      'Metal impuro derrete rápido — é só isso que você tem, invasor?'
    ],
    player_low_hp: [
      'O calor já consumiu suas forças. Acabarei com você agora!',
      'Sabe quantos invasores já se dobraram na minha fornalha? Vinte e quatro! Você é o vigésimo quinto!'
    ],
    half_hp: [
      'Tssc... você suportou a Forja Viva?! Impressionante para um invasor!',
      'Argh! Eu sou Pyra, Conselheira de Vulcano, e não me apagarei!'
    ],
    cataclysm_hit: [
      'Ghh...! Mas... isto não é possível! A fornalha inteira estremeceu!',
      'Um mago da sua laia não deveria dominar tamanha pressão!'
    ],
    joker_transform: [
      'A chama do Coringa?! Veremos qual fogo sobrevive à Fornalha Central!',
      'Essa máscara arde com poder antigo — mas o sangue dracônico é mais quente!'
    ],
    defeat_subboss: [
      'Argh... eu sou Pyra de Vulcano — o fogo da Fornalha se apaga, mas Igneous vai transformar você em cinza!',
      'Se atreveu a subir ao Altar de Igneous... o líder dracônico não te perdoará!'
    ],
    defeat: [
      'Argh... aço raro! Você suportou a Forja Viva — se os humanos quebrarem a paz, voltaremos a arder!',
      'Minha chama cedeu perante sua têmpera... os draconianos jamais esquecerão seu nome!'
    ]
  },

  'm-boss-igneous-splus': {
    voice: 'draconic',
    enemy_advantage: [
      'Sou Igneous, o Gênio da Ignição — líder supremo de Vulcano! Vire cinza!',
      'O poder de todos os dragões arde em mim. Receba a Supernova Vulcânica!'
    ],
    weak_spell: [
      'Hmph! Seus ataques fazem cócegas no vulcão vivo. Vou te mostrar o inferno!',
      'Ousaram invadir nossas montanhas com uma magia tão fraca?!'
    ],
    player_low_hp: [
      'Você acha que é páreo para o ápice da raça dracônica? Acabarei com você!',
      'Sua arrogância humana derrete agora diante do Altar do Vulcão!'
    ],
    half_hp: [
      'GROAAR! Tssc... um humano feriu o líder supremo de Vulcano?!',
      'Argh! Eu deveria ser invencível neste altar! Agora o vulcão desperta!'
    ],
    cataclysm_hit: [
      'Ghh...! Mas... isto não é possível! A cratera inteira rachou!',
      'Um mago da sua laia igualando o poder dos dragões antigos?!'
    ],
    joker_transform: [
      'O Coringa nas Montanhas Dracônicas! Finalmente um guerreiro digno da minha chama!',
      'Mostre se essa máscara sobrevive ao calor que moldou continentes!'
    ],
    defeat: [
      'Argh... finalmente um humano digno do fogo dos dragões! Selo o tratado de paz — respeite nossas montanhas.',
      'A chama suprema se curva diante da sua força... O Conselho Vulcano honrará a paz enquanto não nos invadirem.'
    ]
  }
};

// ============================================================================
// 6) O ESCAPE DO ANJO ALBAN (Difícil / Expert — 5 Andares)
// ============================================================================
const ALBAN_DIALOGUES: Record<string, CharacterDialogueSet> = {
  'm-espectro-sombrio': {
    voice: 'shadow',
    enemy_advantage: [
      'Ssssh... o frio da fenda atravessa sua alma. Receba meu toque!',
      'Nenhum mago passará vivo por esta estrada de areia!'
    ],
    weak_spell: [
      'Ssssh... seus ataques fazem cócegas no que já morreu!',
      'Fraco... vou te mostrar o rancor das almas esquecidas!'
    ],
    player_low_hp: [
      'Seu calor já se foi... acabarei com você nestas dunas!',
      'Junte-se ao exército de Alban na areia negra!'
    ],
    half_hp: [
      'Ghh...! Ssssh... essa luz rasgou meu manto etéreo!',
      'Tssc... não posso falhar com a revolução do Anjo Caído!'
    ],
    cataclysm_hit: [
      'AAARGH! Que clarão queimou minha essência?!',
      'Mas... isto não é possível! Um mago tão forte já na estrada?!'
    ],
    joker_transform: [
      'Ssssh... a máscara do Coringa?! As almas gritam de terror!',
      'Essa aura não pertence aos mortais — recuem, sombras!'
    ],
    defeat: [
      'Ssssh... minha alma se dissolve, mas Alban destruirá todos os magos!',
      'Você não vencerá o Anjo Caído — seu destino na fenda será a derrota!'
    ]
  },

  'm-espectro-chamas-azuis': {
    voice: 'shadow',
    enemy_advantage: [
      'Queime nas areias da vingança! Receba minha labareda etérea!',
      'O calor do deserto e o ódio de Alban vão consumir sua mana!'
    ],
    weak_spell: [
      'Heh... seus ataques fazem cócegas nas chamas da alma!',
      'Tão fraco... vou te mostrar como o fogo espiritual devora!'
    ],
    player_low_hp: [
      'Suas forças secam nas dunas. Acabarei com você agora!',
      'Você acha que é páreo para a fúria da fenda espiritual?'
    ],
    half_hp: [
      'Argh! Minhas chamas azuis estão vacilando?!',
      'Tssc... eu sou fogo de vingança — não vou me apagar!'
    ],
    cataclysm_hit: [
      'Ghh...! Mas... isto não é possível! Que rajada devastadora!',
      'Um mago da sua laia apagando o fogo espiritual?!'
    ],
    joker_transform: [
      'Essa máscara acendeu as dunas inteiras! O que é você?!',
      'Nem o Coringa escapa das chamas vingativas de Alban!'
    ],
    defeat: [
      'Argh... eu me apago, mas Alban não perdoará nenhum mago!',
      'Se atreveu a marchar contra o Anjo Caído — sua queda é certa!'
    ]
  },

  'm-espirito-goblin-maligno': {
    voice: 'feral',
    enemy_advantage: [
      'Heh! Grrr! Mesmo morto, um goblin tem garra pra te derrubar!',
      'Receba minha emboscada na planície de sal! Hehehe!'
    ],
    weak_spell: [
      'Heh! Só isso?! Seus ataques fazem cócegas — vou te mostrar garra!',
      'Krrr! Achou que goblin era presa fácil?! Agora é minha vez!'
    ],
    player_low_hp: [
      'Hehehe! Acabarei com você agora — Alban prometeu a queda dos magos!',
      'Você já tá caindo! Hoje o espaço na planície é meu!'
    ],
    half_hp: [
      'Grrr! Argh! Bate forte, né?! Mas goblin nunca larga o osso!',
      'Tssc... já me derrubaram em vida — não vou cair fácil agora!'
    ],
    cataclysm_hit: [
      'OOF! Ghh...! Mas que pancada absurda foi essa?!',
      'Krrr! Impossível — quase arrancou minha alma da planície!'
    ],
    joker_transform: [
      'Grrr! Máscara brilhante não assusta minha garra!',
      'Heh! Pode vir com essa cara de Coringa — eu luto até o fim!'
    ],
    defeat: [
      'Grrr... lutei até o fim... mas o Gigante e Alban vão acabar com você!',
      'Você não vencerá Alban, o Anjo Caído! Ele vai vingar todos nós!'
    ]
  },

  'm-espirito-gigante-anciao': {
    voice: 'feral',
    enemy_advantage: [
      'BOOOOM! Mim ser Colosso do Cânion! Mim fazer chão esmagar mago pequeno!',
      'HRRRGH! Gigante ser montanha viva — mim fazer você virar poeira!'
    ],
    weak_spell: [
      'HRR-HAH! Golpe pequeno fazer cócegas em Gigante! Mim mostrar força de verdade!',
      'Mim nem sentir! Gigante fazer mago voar pelo cânion!'
    ],
    player_low_hp: [
      'BOOOOM! Mago pequeno já cair! Mim acabar com você agora!',
      'Gigante vencer! Mim fazer cânion inteiro cair em cima de mago!'
    ],
    half_hp: [
      'GRAAARGH! Joelho de Gigante dobrar?! Mim não gostar disso!',
      'HRRRGH! Gigante ser invencível no cânion — mim levantar mais bravo!'
    ],
    cataclysm_hit: [
      'AAARGH! Cânion inteiro tremer — como humano bater forte em Gigante?!',
      'BRRROK! Mim não acreditar! Golpe pesado doer no Colosso!'
    ],
    joker_transform: [
      'HRRRGH! Máscara brilhante contra Gigante?! Mim esmagar igual!',
      'BOOOOM! Nem Coringa segurar pisada que mim fazer!'
    ],
    damage_taken: [
      'HRRRGH! Isso doer em Gigante!',
      'UURGH! Mago pequeno fazer Gigante recuar?!',
      'GRAAARGH! Mim sentir essa pancada!',
      'BRRROK! Pedra de Gigante rachar... mim devolver!'
    ],
    defeat: [
      'HRRRGH... Gigante cair... mas mago nunca vencer Alban na fenda!',
      'Mim fazer tudo pelo Anjo Caído... Alban não perdoar mago!'
    ]
  },

  'm-boss-alban-anjo-caido': {
    voice: 'shadow',
    enemy_advantage: [
      'Sou Alban, o Anjo Caído! Trezentos anos de ódio caem sobre você agora!',
      'Kohn Zencard e Bia Noir me prenderam — você vai pagar por todos os magos!'
    ],
    weak_spell: [
      'Hah! Seus ataques fazem cócegas! Nem as correntes do selo doíam tão pouco!',
      'Isso é o melhor que a ordem mandou? Vou te mostrar a fúria de um anjo!'
    ],
    player_low_hp: [
      'Já sem fôlego? Sabe quantos magos caíram na minha fenda? Dezesseis! Você é o décimo sétimo!',
      'Acabarei com você agora — minha revolução mal começou!'
    ],
    half_hp: [
      'Hah! Finalmente alguém que luta de verdade! Minhas asas negras despertam!',
      'Tssc... eu sou Alban, o Anjo Caído, e não voltarei às correntes!'
    ],
    cataclysm_hit: [
      'URGH! Argh! Belo golpe — mas anjos caídos não caem fácil!',
      'Mas... isto não é possível! Um golpe digno de Kohn e Bia Noir?!'
    ],
    joker_transform: [
      'A máscara do Coringa! Lembro bem desse poder de trezentos anos atrás!',
      'Agora sim ficou divertido, conjurador — mostre tudo que tem!'
    ],
    defeat: [
      'Não... de novo acorrentado por um mago?! Kohn, Bia... e agora você! Minhas asas negras voltarão!',
      'Argh!! A fenda está fechando... mas 300 anos de ódio não se apagam! Eu voltarei para cobrar cada mago!'
    ]
  }
};

const ALL_CHARACTER_DIALOGUES: Record<string, CharacterDialogueSet> = {
  ...ASSEMBLEIA_DIALOGUES,
  ...VORTICE_DIALOGUES,
  ...SEPULCRO_DIALOGUES,
  ...KAIRO_DIALOGUES,
  ...PINACULO_DIALOGUES,
  ...ALBAN_DIALOGUES,
  ...EXPANDED_DIALOGUES
};

/** Resolve a chave canônica de qualquer personagem (expedições complexas, simples e torneios). */
function resolveCharacterDialogueKey(enemyId?: string, enemyName?: string): string | null {
  const id = (enemyId || '').toLowerCase();
  const name = (enemyName || '').toLowerCase();

  // Correspondência direta por ID
  if (id && ALL_CHARACTER_DIALOGUES[id]) return id;

  // Variantes de dificuldade do Pináculo Cinzento e Dragões genéricos
  if (id.startsWith('m-dragao-') || id.includes('dragao') || name === 'dragão') return 'm-dragao-encostas';
  if (id.startsWith('m-volcano-') || name.includes('volcano')) return 'm-volcano-draconiano';
  if (id.includes('magmus') || name.includes('magmus')) return 'm-magmus-draconiano';
  if (id.includes('pyra') || name.includes('pyra')) return 'm-pyra-draconiana';
  if (id.includes('igneous') || name.includes('igneous')) return 'm-boss-igneous-splus';

  // Fases 2 + Torneio
  const expandedKey = resolveExpandedDialogueKey(enemyId, enemyName);
  if (expandedKey) return expandedKey;

  // Fallback seguro por nome para os chefes das 6 expedições complexas (ex.: Torneio/Infinito)
  if (name.includes('serafim')) return 'm-boss-serafim-supremo';
  if (name.includes('arthur')) return 'm-arthur-juiz';
  if (name.includes('kerubim')) return 'm-kerubim-ministro';
  if (name.includes('solariel')) return 'm-celestial-querubim-tronos';
  if (name.includes('aureon')) return 'm-celestial-arcanjo-balanca';
  if (name.includes('cael')) return 'm-celestial-sentinela-quartzo';
  if (name.includes('zo,') || name.includes('singularidade')) return 'm-boss-observador-singularidade';
  if (name.includes('malakor')) return 'm-vazio-comandante-legiao';
  if (name.includes('vorath')) return 'm-vazio-devorador-profundezas';
  if (name.includes('nyxor')) return 'm-vazio-arauto-eclipse';
  if (name.includes('xaroth')) return 'm-vazio-tentaculo';
  if (name.includes('ro,') || name.includes('apocalipse')) return 'm-boss-ro-splus';
  if (name.includes('ryone')) return 'm-sombra-ryone';
  if (name.includes('rutwo')) return 'm-sombra-rutwo';
  if (name.includes('rothree')) return 'm-sombra-rothree';
  if (name.includes('rifour')) return 'm-sombra-rifour';
  if (name.includes('rive')) return 'm-sombra-rive';
  if (name.includes('kairo')) return 'm-boss-kairo-sensen-master';
  if (name.includes('albatraz')) return 'm-albatraz-sensen';
  if (name.includes('alban')) return 'm-boss-alban-anjo-caido';

  return null;
}

/** Determina o perfil de timbre de digitação para qualquer inimigo (complexo, simples ou torneio). */
export function resolveEnemyVoiceProfile(enemyId?: string, enemyName?: string): DialogueVoiceProfile {
  const key = resolveCharacterDialogueKey(enemyId, enemyName);
  if (key && ALL_CHARACTER_DIALOGUES[key]) {
    return ALL_CHARACTER_DIALOGUES[key].voice;
  }
  const lower = `${enemyId || ''} ${enemyName || ''}`.toLowerCase();
  if (/serafim|arthur|kerubim|solariel|aureon|cael|anjo|celestial|divindade|alice|will|elenari/.test(lower)) return 'divine';
  if (/vazio|observador|zo,|ro,|abissal|singularidade|eclipse|xaroth|nyxor|vorath|malakor|kohn|enguia/.test(lower)) return 'void';
  if (/drag|volcano|magmus|pyra|igneous|dracon|lira/.test(lower)) return 'draconic';
  if (/goblin|grak|ogro|orok|orthak|or’thak|orc|javali|fera|tubar|serpente|gigante|planta|bóris|boris/.test(lower)) return 'feral';
  if (/sombra|espectro|alban|kairo|ryone|rutwo|rothree|rifour|rive|silas|vespera|bia|orin/.test(lower)) return 'shadow';
  return 'default';
}

// Fallback conciso para oponentes genéricos (ex.: participantes comuns de torneio ou modo infinito)
const GENERIC_BANTER_PT: Record<BossBanterTrigger, string[]> = {
  enemy_advantage: ['Receba meu ataque! Você acha que é páreo para mim?', 'Vou te mostrar como se luta!'],
  weak_spell: ['Seus ataques fazem cócegas! Agora é a minha vez!', 'Só isso? Vou te mostrar como se faz!'],
  player_low_hp: ['Você está no limite! Acabarei com você agora!', 'Seu destino será a derrota!'],
  damage_taken: [
    'Argh! Essa pegou em cheio!',
    'Ghh...! Tssc... golpe pesado!',
    'Ugh! Kgh... quase quebrou minha guarda!',
    'Gah! Nngh... belo feitiço!',
    'Tch...! Urgh... não vou recuar!'
  ],
  half_hp: ['Tssc... você é mais forte do que parece!', 'Argh! Não vou cair tão fácil!'],
  cataclysm_hit: ['Mas... isto não é possível! Que feitiço foi esse?!', 'Kgh...! Um golpe dessa força?!'],
  joker_transform: ['Essa máscara... uma Transformação Joker?!', 'Que pressão arcana absurda é essa?!'],
  defeat: ['Argh... você venceu esta batalha, mas desafios piores o aguardam!', 'Tssc... isto ainda não acabou!']
};

const GENERIC_BANTER_EN: Record<BossBanterTrigger, string[]> = {
  enemy_advantage: ['Take my strike! Do you think you can match me?', 'Let me show you how it is done!'],
  weak_spell: ['Your attacks merely tickle! My turn now!', 'Is that all? Watch a real strike!'],
  player_low_hp: ['You are at your limit! I finish you now!', 'Your fate is defeat!'],
  damage_taken: ['Argh! Direct hit!', 'Ghh...! Tch... heavy blow!', 'Ugh! Kgh... felt that!', 'Gah! Not backing down!'],
  half_hp: ['Tch... you are stronger than you look!', 'Argh! I will not fall so easily!'],
  cataclysm_hit: ['Wait... impossible! What spell was that?!', 'Kgh...! A strike of that magnitude?!'],
  joker_transform: ['That mask... a Joker Ascension?!', 'What overwhelming arcane pressure is this?!'],
  defeat: ['Argh... you won this clash, yet far worse awaits!', 'Tch... this is not over!']
};

export interface PickedCombatDialogue {
  text: string;
  voice: DialogueVoiceProfile;
  /** true quando a fala é mais longa (> 64 caracteres) e pode iniciar ~0,3s antes do fim dos efeitos visuais. */
  startBeforeVfxEnd: boolean;
}

const lastPickedLineByScope = new Map<string, string>();

function pickNonRepeating(scopeKey: string, lines: string[]): string {
  if (lines.length === 0) return '';
  if (lines.length === 1) return lines[0];
  const last = lastPickedLineByScope.get(scopeKey);
  const candidates = last ? lines.filter((l) => l !== last) : lines;
  const pool = candidates.length > 0 ? candidates : lines;
  const chosen = pool[Math.floor(Math.random() * pool.length)] || lines[0];
  lastPickedLineByScope.set(scopeKey, chosen);
  return chosen;
}

export function pickCombatDialogue(
  ctx: CombatDialogueContext,
  trigger: BossBanterTrigger,
  lang: AppLanguage = 'pt-BR'
): PickedCombatDialogue | null {
  const key = resolveCharacterDialogueKey(ctx.enemyId, ctx.enemyName);
  const voice = resolveEnemyVoiceProfile(ctx.enemyId, ctx.enemyName);

  let lines: string[] | undefined;

  if (trigger === 'damage_taken') {
    const entry = key ? ALL_CHARACTER_DIALOGUES[key] : undefined;
    if (entry?.damage_taken?.length) {
      lines = entry.damage_taken;
    } else if (lang === 'en-US') {
      lines = GENERIC_BANTER_EN.damage_taken;
    } else {
      lines = resolveDamageOnomatopoeiaPool(voice, ctx.enemyId, ctx.enemyName);
    }
  } else if (key && ALL_CHARACTER_DIALOGUES[key]) {
    const entry = ALL_CHARACTER_DIALOGUES[key];
    if (trigger === 'defeat' && ctx.isFinalFloor === false && entry.defeat_subboss?.length) {
      lines = entry.defeat_subboss;
    } else {
      lines = entry[trigger];
    }
  } else {
    lines = lang === 'en-US' ? GENERIC_BANTER_EN[trigger] : GENERIC_BANTER_PT[trigger];
  }

  if (!lines || lines.length === 0) return null;
  const scopeKey = `${key || ctx.enemyName}:${trigger}`;
  const text = pickNonRepeating(scopeKey, lines);
  if (!text) return null;

  return {
    text,
    voice,
    startBeforeVfxEnd: text.length > 64
  };
}

/** Compatibilidade legada */
export function pickBossBanterLine(
  enemyName: string,
  trigger: BossBanterTrigger,
  lang: AppLanguage = 'pt-BR'
): string {
  return pickCombatDialogue({ enemyName }, trigger, lang)?.text || '';
}
