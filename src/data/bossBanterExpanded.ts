// Diálogos em Batalha — Fase 2 (Expedições Iniciantes/Médias/Intermediárias + Campeões e Lendas do Torneio)
// + Pool variado de onomatopeias de dano por espécie/arquétipo para manter o combate vivo e expressivo.

import type { DialogueVoiceProfile } from '../audio/soundSystem';

export interface CharacterDialogueSet {
  voice: DialogueVoiceProfile;
  enemy_advantage: string[];
  weak_spell: string[];
  player_low_hp: string[];
  half_hp: string[];
  cataclysm_hit: string[];
  joker_transform: string[];
  /** Opcional: falas próprias ao receber dano médio/forte (se omitido, usa pool variado da espécie). */
  damage_taken?: string[];
  /** Usado quando derrotado como andar intermediário (exalta superiores). */
  defeat_subboss?: string[];
  /** Discurso final de derrota. */
  defeat: string[];
}

/** Reações curtas e variadas de dano recebido (onomatopeias + reações rápidas por perfil vocal/espécie). */
export const SPECIES_DAMAGE_ONOMATOPOEIAS: Record<
  DialogueVoiceProfile | 'plant' | 'beast' | 'aquatic' | 'goblin' | 'ogre',
  string[]
> = {
  divine: [
    'Ghh...! Luz impetuosa!',
    'Nngh...! Uma rachadura no manto celestial?!',
    'Hmph... Kgh! Esse golpe teve peso.',
    'Tch...! Ousadia mortal!',
    'Argh! Não desvie o olhar do julgamento!'
  ],
  void: [
    'Krrrk...! Que ardência curiosa!',
    'Ssshhk! Ghh... o vácuo rangeu!',
    'Zzrrk! Heh... doeu mais do que parecia!',
    'Kgh...! Brincadeira perigosa, inseto!',
    'Brrrok...! A gravidade tremeu!'
  ],
  draconic: [
    'GRRRH! Escamas chamuscadas?!',
    'GROAAR! Maldito invasor, isso ardeu!',
    'KRAAGH! Ghh... bate forte para um humano!',
    'HRRRGH! Tssc... você só atiçou a brasa!',
    'RAAAGH! Vou devolver em dobro!'
  ],
  shadow: [
    'Ghh...! Rasgou meu manto!',
    'Tssc...! Kgh... golpe preciso!',
    'Ugh! As sombras recuaram por um instante!',
    'Nngh...! Nada mal, mago!',
    'Tch! Argh... você acertou em cheio!'
  ],
  feral: [
    'Grrr! Ack! Isso ardeu!',
    'RAAAGH! Ugh... boa pancada!',
    'Hrrgh! Gah! Não vai me derrubar assim!',
    'YELP! Grrr... agora fiquei furioso!',
    'Urk! Krrr... vou te rasgar por isso!'
  ],
  goblin: [
    'OOF! Ai! Esse mago bate duro!',
    'Ack! Grrr... quase arrancou meu dente!',
    'Urk! Krrr... goblin aguenta pancada!',
    'Gah! Ui! Mas eu continuo de pé!',
    'Yikes! Hrrr... vou devolver com juros!'
  ],
  ogre: [
    'HRRRGH! Ugh! Isso lascou minha pedra!',
    'GRAAARGH! Gah! Mago pequeno com soco pesado!',
    'UURGH! Brrrok... minha rocha rachou!',
    'GAAAH! Hrrr... doeu, mas não derrubou!',
    'GRRR! Ugh! Agora o ogro vai esmagar!'
  ],
  plant: [
    'HSSSS! CRAAACK...!',
    'SHRRRK!! Sssss-krk!',
    'KRAACK! Frrrsh...!',
    'Hsss-ghh... shrrk!'
  ],
  beast: [
    'GROOOU!! Rrrgh...!',
    'GRAAAH! Krrrgh...!',
    'SHRRRK!! Snrt-aah!',
    'GWRAAAH! Grrr...!'
  ],
  aquatic: [
    'Ghh...! SPLASH! Minha correnteza se partiu!',
    'Tssc...! Ugh... você quebrou minha onda!',
    'Kgh...! A maré recuou com esse golpe!',
    'Argh! Água fervendo — golpe perigoso!'
  ],
  default: [
    'Argh! Essa pegou em cheio!',
    'Ghh...! Tssc... golpe pesado!',
    'Ugh! Kgh... quase quebrou minha guarda!',
    'Gah! Nngh... não subestimei você à toa!',
    'Tch...! Urgh... belo feitiço!'
  ]
};

// ============================================================================
// 7) O BOSQUE DOS ESPINHOS SILENCIOSOS (Iniciante / Fácil — 3 Andares)
// ============================================================================
const BOSQUE_ESPINHOS_DIALOGUES: Record<string, CharacterDialogueSet> = {
  'm-espinhos-rastejador': {
    voice: 'feral',
    enemy_advantage: [
      'HSSSS!! Shrrk-krrak!!',
      'FRRRSH! Sssss-thwip!!'
    ],
    weak_spell: [
      'Hsss-krr...? Frrrsh...',
      'Shhh... sss-pff?'
    ],
    player_low_hp: [
      'HSSSS!! Thwip-shrrk!!',
      'Sssss... krrak-shhh!!'
    ],
    half_hp: [
      'CRAAACK!! Hssss-agh?!',
      'KRAACK! Sssss-shrrk...!'
    ],
    cataclysm_hit: [
      'SHRRRK!! CRAAACK-HSSS!!',
      'KRAACK-GHH!! Frrrsh...!'
    ],
    joker_transform: [
      'HSSSS?! Frrrsh-krk...?!',
      'KRAACK!! Sssss...!'
    ],
    damage_taken: SPECIES_DAMAGE_ONOMATOPOEIAS.plant,
    defeat: [
      'Hssss... shhh... krrk...',
      'Craaack... frrrsh... sss...'
    ]
  },

  'm-espinhos-javali': {
    voice: 'feral',
    enemy_advantage: [
      'GROOOU!! SNORT-SNORT!!',
      'GRAAAH!! Hrrr-snrt!!'
    ],
    weak_spell: [
      'Snort...? Hmph-grr...',
      'Grr-snrt... pff?'
    ],
    player_low_hp: [
      'GRAAAH!! GROOOU!!',
      'SNORT!! Krrrgh-groou!!'
    ],
    half_hp: [
      'SQUEEEAL!! GROOOU!!',
      'GRAAAH!! Krrrgh...!'
    ],
    cataclysm_hit: [
      'SQUEEEAL!! GRRR-AAAH!!',
      'KRRRGH!! Groou-agh...!'
    ],
    joker_transform: [
      'GROOOU?! Snrt-grr...?!',
      'SNORT!! GRAAAH!'
    ],
    damage_taken: SPECIES_DAMAGE_ONOMATOPOEIAS.beast,
    defeat: [
      'Grooou... snrt... grrr...',
      'Squee... hrrr... snrt...'
    ]
  },

  'm-boss-silas-espinhos': {
    voice: 'shadow',
    enemy_advantage: [
      'Sou Silas, o Traidor! Aethelgard me treinou — receba minha besta!',
      'Acha que é páreo para um ex-Guardião da fronteira?'
    ],
    weak_spell: [
      'Hah! Seus ataques fazem cócegas. Vou te mostrar como um desertor luta!',
      'Tão fraco... os recrutas de Eldoria estão cada vez piores!'
    ],
    player_low_hp: [
      'Sabe quantos enviados de Aethelgard já caíram aqui? Sete! Você será o oitavo!',
      'Seu escudo já cedeu. Acabarei com você agora!'
    ],
    half_hp: [
      'Tssc... Urgh! Um aprendiz me encurralando no meu próprio bosque?!',
      'Ghh...! Eu sou Silas, senhor da emboscada — não vou cair assim!'
    ],
    cataclysm_hit: [
      'Argh! Gah! Mas... isto não é possível! Que feitiço foi esse?!',
      'Kgh...! Um mago da sua laia não deveria bater tão forte!'
    ],
    joker_transform: [
      'Essa máscara... um Coringa no Bosque dos Espinhos?!',
      'Tch! Isso não estava no meu plano — vou furar essa máscara!'
    ],
    defeat: [
      'Argh... derrotado no meu próprio bosque! Aethelgard pode rir hoje, mas a fronteira ainda vai sangrar!',
      'Tssc... minha emboscada falhou. Aproveite a vitória, cão da Academia — outros desertores virão!'
    ]
  }
};

// ============================================================================
// 8) O ACAMPAMENTO DOS LADRÕES DA FENDA (Iniciante / Fácil — 3 Andares)
// ============================================================================
const ACAMPAMENTO_LADROES_DIALOGUES: Record<string, CharacterDialogueSet> = {
  'm-ladroes-batedor': {
    voice: 'default',
    enemy_advantage: [
      'Alto lá, mago! Passa as gemas ou prova minha adaga!',
      'Rápido demais pros seus olhos! Receba o corte!'
    ],
    weak_spell: [
      'Hehe! Seus ataques fazem cócegas! Vou te mostrar um golpe de rua!',
      'Só isso? Até um calouro da Academia bate mais forte!'
    ],
    player_low_hp: [
      'Opa, já tá sem fôlego? Acabarei com você e fico com o grimório!',
      'Suas moedas já têm dono — o acampamento agradece!'
    ],
    half_hp: [
      'Ack! Tssc... ei, pega leve com essa magia!',
      'Ugh! Argh... você não é um viajante comum!'
    ],
    cataclysm_hit: [
      'Gah! OOF! Mas... que bomba foi essa?!',
      'Kgh...! Quase me jogou colina abaixo!'
    ],
    joker_transform: [
      'Ei! Que máscara sinistra é essa?! Bóris não me pagou pra isso!',
      'Tch! Um Coringa no posto de vigia?! Tô encrencado!'
    ],
    defeat: [
      'Argh... eu caí, mas Bóris, Punho de Ferro, vai esmagar você!',
      'Tssc... se atreveu a invadir o acampamento de Bóris — ele não te perdoará!'
    ]
  },

  'm-ladroes-alquimista': {
    voice: 'feral',
    enemy_advantage: [
      'Hehehe! Krrr! Sinta o cheiro da minha pólvora proibida!',
      'BOOM! A Academia me expulsou — agora receba minha ciência!'
    ],
    weak_spell: [
      'Krr-heh! Seus ataques fazem cócegas! Olha aqui o que é explosão!',
      'Fraco demais! Vou te mostrar química de verdade!'
    ],
    player_low_hp: [
      'Hehehe! Só mais um frasco e você vira fumaça!',
      'Sabe quantos fiscais da guilda eu já explodi? Cinco! Você é o sexto!'
    ],
    half_hp: [
      'Ack! Grrr! Quase derrubou meus frascos de enxofre!',
      'Urk! Tssc... vou ter que misturar a fórmula pesada!'
    ],
    cataclysm_hit: [
      'GAAAH! OOF! Que detonação foi essa — maior que a minha?!',
      'Kgh...! Mas... isto não é possível! Meu laboratório tá pegando fogo!'
    ],
    joker_transform: [
      'Grrr! Essa máscara brilha como fósforo puro! Fascinante!',
      'Hehehe! Quero ver se o Coringa resiste ao Fogo Grego!'
    ],
    defeat: [
      'Ack... meus frascos... mas Bóris, Punho de Ferro, vai moer seus ossos!',
      'Grrr... você não vencerá Bóris no Pavilhão Central — seu destino é a derrota!'
    ]
  },

  'm-boss-boris-ladroes': {
    voice: 'feral',
    enemy_advantage: [
      'Sou conhecido como Bóris, Punho de Ferro! Sinta minhas manoplas!',
      'Suas barreiras quebram feito vidro. Receba meu soco sísmico!'
    ],
    weak_spell: [
      'Hahahaha! Seus ataques fazem cócegas no meu ferro! Vou te mostrar peso!',
      'É isso que a guilda mandou? Que piada!'
    ],
    player_low_hp: [
      'Sabe quantos magos da Academia já beijaram o chão aqui? Treze! Você é o décimo quarto!',
      'Você acha que é páreo para o Punho de Ferro? Acabarei com você agora!'
    ],
    half_hp: [
      'HRRGH! Ugh! Minhas manoplas trincaram?! Quem é você?!',
      'Tssc... Argh! Eu sou Bóris, líder dos contrabandistas, e não caio fácil!'
    ],
    cataclysm_hit: [
      'GAAAH! OOF! Mas... isto não é possível! Que impacto absurdo!',
      'Kgh...! Um mago da sua laia me fazendo recuar?!'
    ],
    joker_transform: [
      'A máscara do Coringa nas Colinas da Fenda?! Agora a briga ficou boa!',
      'HRRGH! Vamos ver se essa máscara aguenta um soco de ferro!'
    ],
    defeat: [
      'Uurgh... minhas manoplas de ferro estilhaçaram?! Você tem peso nos golpes — o acampamento é seu hoje!',
      'Ghh... derrubou Bóris, o Punho de Ferro, diante da guilda. Na próxima vou forjar aço mais duro!'
    ]
  }
};

// ============================================================================
// 9) CAVERNA DAS RAÍZES CORROMPIDAS (Fácil / Médio / Difícil — Goblins & Grak)
// ============================================================================
const CAVERNA_RAIZES_DIALOGUES: Record<string, CharacterDialogueSet> = {
  'm-goblin-guarda': {
    voice: 'feral',
    enemy_advantage: [
      'Heh! Grrr! Goblin é pequeno, mas tem garra! Toma essa!',
      'Esta caverna agora é nossa! Receba minha lâmina!'
    ],
    weak_spell: [
      'Hehehe! Seus ataques fazem cócegas! Achou que goblin ia fugir?!',
      'Krrr! Só isso?! Vou te mostrar força de sobrevivência!'
    ],
    player_low_hp: [
      'Hehehe! Tá caindo, maguinho! Hoje o espaço aqui é nosso!',
      'Acabarei com você e levo seu grimório pro chefe Grak!'
    ],
    half_hp: [
      'OOF! Grrr! Bate duro, né?! Mas eu não recuo um passo!',
      'Ack! Krrr... quanto mais sangro, mais garra eu tenho!'
    ],
    cataclysm_hit: [
      'GAAAH! OOF! Que pancada gigante foi essa?!',
      'Urk! Mas... isto não é possível! Quase voei na parede!'
    ],
    joker_transform: [
      'Krrr! Máscara brilhante não me faz correr! Grrr!',
      'Heh! Pode virar o que quiser — goblin luta até o fim!'
    ],
    damage_taken: SPECIES_DAMAGE_ONOMATOPOEIAS.goblin,
    defeat: [
      'Grrr... lutei com tudo... mas o chefe Grak vai esmagar você!',
      'Ack... você mexeu com a horda de Grak — ele não te perdoará!'
    ]
  },

  'm-planta-caverna': {
    voice: 'feral',
    enemy_advantage: [
      'HSSSS!! SHRRRK-THWIP!!',
      'CRAAACK!! Frrrsh-krrak!!'
    ],
    weak_spell: [
      'Hsss...? Frrrsh-pff...',
      'Krrsh... sss?'
    ],
    player_low_hp: [
      'SHRRRK!! HSSSS-THWIP!!',
      'CRAAACK!! Sssss...!!'
    ],
    half_hp: [
      'CRAAACK!! Hssss-krk?!',
      'KRAACK! Ssss-shrrk...!'
    ],
    cataclysm_hit: [
      'KRAACK!! BOOOM-HSSS!!',
      'SHRRRK!! Frrrsh-agh...!'
    ],
    joker_transform: [
      'HSSSS?! Krrsh-frrrsh...?!',
      'CRAAACK!! Sssss!'
    ],
    damage_taken: SPECIES_DAMAGE_ONOMATOPOEIAS.plant,
    defeat: [
      'Craaack... shhh... frrrsh...',
      'Hssss... krk... sss...'
    ]
  },

  'm-homem-fera-c': {
    voice: 'feral',
    enemy_advantage: [
      'Grrr... nem viu minhas garras passarem, não é?',
      'Rrrgh! Nos vales ocultos, mago lento vira presa!'
    ],
    weak_spell: [
      'Hrr-heh! Seus ataques fazem cócegas! Vou te mostrar um corte real!',
      'Grrr! Lento e fraco — minha vez de caçar!'
    ],
    player_low_hp: [
      'Sinto o cheiro da sua derrota. Acabarei com você agora!',
      'Suas mãos tremem — mais um bote e acabou!'
    ],
    half_hp: [
      'YELP! Tssc... presa feroz! Você rasgou minha guarda!',
      'GRRR! Argh... agora vou lutar para matar!'
    ],
    cataclysm_hit: [
      'RAAAGH! Ghh...! Que impacto monstruoso me jogou longe?!',
      'Kgh...! Mas... isto não é possível! Um mago tão rápido?!'
    ],
    joker_transform: [
      'GRRR! O cheiro dessa máscara arrepia o pelo inteiro!',
      'Rrrgh! Um Coringa nos túneis?! Que caçada inesquecível!'
    ],
    defeat: [
      'Grrr... caí na emboscada... mas Grak, o Rei do Bosque Morto, te esmagará!',
      'Urk... você não vencerá Grak no Coração Corrompido!'
    ]
  },

  'm-boss-grak-d': {
    voice: 'feral',
    enemy_advantage: [
      'Sou Grak, o Chefe Goblin! Minha horda conquistou esta caverna — toma tacape!',
      'Heh! Grrr! Goblin luta pra sobreviver e vencer! Receba meu golpe!'
    ],
    weak_spell: [
      'Hehehe! Seus ataques fazem cócegas! Vou te mostrar garra de chefe!',
      'Krrr! Só isso, maguinho?! Meu tacape bate dez vezes mais duro!'
    ],
    player_low_hp: [
      'Hehehe! O grimório vai ser do Grak! Acabarei com você agora!',
      'Quase lá! Sabe quantos magos já correram do Grak? Oito! Você é o nono!'
    ],
    half_hp: [
      'OOF! GRAK FICOU BRAVO! Agora acabou a brincadeira!',
      'Grrr! Argh! Bate forte, né?! Quanto mais dói, mais garra Grak tem!'
    ],
    cataclysm_hit: [
      'GAAAH! OOF! Minha coroa quase voou longe!!',
      'Krrr! Mas... isso não vale! Grak vai devolver em dobro!'
    ],
    joker_transform: [
      'QUE CARA BRILHANTE É ESSA?! GRAK ESMAGA IGUAL!',
      'MÁSCARA ESTRANHA NÃO ASSUSTA O CHEFE GOBLIN!'
    ],
    damage_taken: SPECIES_DAMAGE_ONOMATOPOEIAS.goblin,
    defeat: [
      'Grrr... argh! Você me derrubou hoje, mago... mas Grak nunca desiste — vou voltar dez vezes mais forte!',
      'Argh... eu sou Grak da horda goblin! Pode rir agora, mas ainda vou retomar esta caverna!'
    ]
  },

  'm-boss-grak-c': {
    voice: 'feral',
    enemy_advantage: [
      'Sou Grak, o Desalmado! Voltei dos escombros só pra quebrar seu escudo!',
      'GRRR! Meu ferro roubado e minha fúria não perdoam! Receba!'
    ],
    weak_spell: [
      'Heh! Krrr! Seus ataques fazem cócegas na minha armadura nova!',
      'Tão fraco! Vou te mostrar o que o rancor das raízes faz!'
    ],
    player_low_hp: [
      'Hehehe! Nenhum humano sai vivo das profundezas! Acabarei com você!',
      'Você acha que é páreo para Grak, o Desalmado?!'
    ],
    half_hp: [
      'RAAAGH! OOF! Minha armadura amassou?! Agora minha fúria dobra!',
      'Grrr! Argh! Eu sou Grak e não morro fácil!'
    ],
    cataclysm_hit: [
      'GAAAH! Kgh...! Que golpe absurdo partiu meu ferro?!',
      'OOF! Mas... isto não é possível! De novo essa força?!'
    ],
    joker_transform: [
      'O CORINGA DE NOVO?! GRAK NÃO TEM MEDO DE MÁSCARA NENHUMA!',
      'GRRR! Pode brilhar à vontade — meu machado corta tudo!'
    ],
    damage_taken: SPECIES_DAMAGE_ONOMATOPOEIAS.goblin,
    defeat: [
      'Raaagh... minha armadura quebrou! Mas as raízes já me chamam — Grak vai se erguer como Rei!',
      'Grrr... eu sou Grak, o Desalmado — a terra não vai me segurar, mago maldito!'
    ]
  },

  'm-boss-grak-a': {
    voice: 'feral',
    enemy_advantage: [
      'Sou conhecido como Grak, o Rei do Bosque Morto! O sangue me fortalece!',
      'GRAAARGH! Conquistei meu trono com garra — receba os Esporos Ancestrais!'
    ],
    weak_spell: [
      'Hahahaha! Krrr! Seus ataques fazem cócegas na minha casca mística!',
      'É tudo que você tem?! Vou te mostrar a fúria do Rei Goblin!'
    ],
    player_low_hp: [
      'Sabe quantos orgulhosos já alimentaram estas raízes? Quinze! Você é o décimo sexto!',
      'Acabarei com você agora — ninguém destrona o Rei do Bosque Morto!'
    ],
    half_hp: [
      'RAAAGH! OOF! Minha fúria só explode quando sangro!',
      'GRRR! Argh! Eu sou Grak, o Rei, e não vou cair!'
    ],
    cataclysm_hit: [
      'GAAAH! CRAAACK! Mas... isto não é possível! Minha casca rachou!',
      'Urk! Que golpe monstruoso sacudiu o coração da caverna?!'
    ],
    joker_transform: [
      'GRAAARGH! Máscara do Coringa contra a Coroa do Bosque Morto! VENHA!',
      'Krrr! Finalmente uma luta digna do Rei Grak!'
    ],
    damage_taken: SPECIES_DAMAGE_ONOMATOPOEIAS.goblin,
    defeat: [
      'Grrr... argh... caí lutando até o último suspiro! Um goblin nasce fraco, mas morre com garra de Rei!',
      'O Rei do Bosque Morto tombou... mas a fúria e a garra da minha horda jamais serão esquecidas!'
    ]
  }
};

// ============================================================================
// 10) A CRIPTA DO RIO SUBTERRÂNEO (Fácil / Médio — 3 Andares)
// ============================================================================
const CRIPTA_DIALOGUES: Record<string, CharacterDialogueSet> = {
  'm-cripta-serpente': {
    voice: 'feral',
    enemy_advantage: [
      'SSSSS!! Hssss-chhk!!',
      'HSSSS!! Tsss-shrrk!!'
    ],
    weak_spell: [
      'Sss-tsss...? Hsss...',
      'Ssss... pff-sss?'
    ],
    player_low_hp: [
      'SSSSS!! Hssss-krk!!',
      'HSSSS!! Sss-shrrk...!!'
    ],
    half_hp: [
      'HSSSS!! Ssss-agh?!',
      'KRRRSH! Sssss-hsss...!'
    ],
    cataclysm_hit: [
      'SHRRRK!! Sssss-AAH!!',
      'HSSSS-GHH!! Krrrsh...!'
    ],
    joker_transform: [
      'HSSSS?! Sss-tsss...?!',
      'SSSSS!! Hsss...!'
    ],
    damage_taken: ['HSSSS! Sss-agh...!', 'Sssss-ghh! Krrrsh!', 'Tsss-kgh...! Hsss!', 'SHRRRK! Sssss...!'],
    defeat: [
      'Sssss... hsss... sss...',
      'Hsss... shhh... tsss...'
    ]
  },

  'm-cripta-enguia': {
    voice: 'void',
    enemy_advantage: [
      'ZZZ-KRRK!! BZZZT!!',
      'BZZZT!! Zzz-crack!!'
    ],
    weak_spell: [
      'Zzz-bzz...? Krk...',
      'Bzz... zzz?'
    ],
    player_low_hp: [
      'ZZZ-CRACK!! BZZZT!!',
      'BZZZT!! Zzz-krrk...!!'
    ],
    half_hp: [
      'KRRK-ZZZT!! Bzz-agh?!',
      'BZZZ-AAH!! Zzz-krk...!'
    ],
    cataclysm_hit: [
      'ZZZ-BOOOM!! KRRK-AAH!!',
      'BZZZT-GHH!! Zzz-crack...!'
    ],
    joker_transform: [
      'ZZZT?! Bzz-krrk...?!',
      'BZZZT!! Zzz-krk!'
    ],
    damage_taken: ['ZZZ-KRRK!! Bzz...!', 'BZZZ-AGH! Krk...!', 'KRRK-ZZT!! Zzz!', 'Zzz-ghh...! Bzzt!'],
    defeat: [
      'Zzz... krk... bzz...',
      'Krrk... zzz... bzz...'
    ]
  },

  'm-boss-naiade-corrompida': {
    voice: 'default',
    enemy_advantage: [
      'Sou Náiade, Rainha das Águas! Afogue-se no rio que Eldoria envenenou!',
      'Meu canto já prendeu sua mente — receba o Vórtice Afogador!'
    ],
    weak_spell: [
      'Hmph... seus ataques fazem cócegas na correnteza. Vou te mostrar a fúria do rio!',
      'Tão raso quanto as promessas da cidade acima de nós!'
    ],
    player_low_hp: [
      'Sabe quantos viajantes já descansam no meu espelho d’água? Dez! Você será o décimo primeiro!',
      'Respire pela última vez — acabarei com você agora!'
    ],
    half_hp: [
      'Argh! Tssc... minha água negra está se partindo?!',
      'Ghh...! Eu sou Náiade, soberana deste rio — não me calarei!'
    ],
    cataclysm_hit: [
      'Gah! SPLASH! Mas... isto não é possível! Que onda de poder!',
      'Kgh...! Um mago da superfície purificando minha fúria?!'
    ],
    joker_transform: [
      'Essa máscara reflete no espelho d’água... que poder proibido é esse?!',
      'Nem o Coringa escapa do abraço gélido das profundezas!'
    ],
    damage_taken: SPECIES_DAMAGE_ONOMATOPOEIAS.aquatic,
    defeat: [
      'Ah... a água negra finalmente clareou. Você venceu minha fúria — não deixe Eldoria envenenar este rio de novo...',
      'Ghh... meu canto se desfaz na correnteza. Purifique os aquedutos, mago, ou a próxima maré será pior.'
    ]
  }
};

// ============================================================================
// 11) RUÍNAS DE MARÉ-ALTA & REFÚGIO DA ALIANÇA DA COSTA (Tritões & Thalassor)
// ============================================================================
const MARES_DIALOGUES: Record<string, CharacterDialogueSet> = {
  'm-tubarao-mar': {
    voice: 'feral',
    enemy_advantage: [
      'CHOMP!! SHRRRK-GRAAAH!!',
      'SPLASH!! CHOMP-KRRRGH!!'
    ],
    weak_spell: [
      'Blub-grr...? Splash...',
      'Grr-blub... chmp?'
    ],
    player_low_hp: [
      'CHOMP!! GRAAAH-SPLASH!!',
      'SHRRRK!! CHOMP...!!'
    ],
    half_hp: [
      'SHRRRK!! Krrrgh-aah?!',
      'GRAAAH!! Splash-grrr...!'
    ],
    cataclysm_hit: [
      'BOOOM-SPLASH!! SHRRRK-AAH!!',
      'KRRRGH!! Gwraaah...!'
    ],
    joker_transform: [
      'SPLASH?! Grr-blub...?!',
      'GRAAAH!! CHOMP!'
    ],
    damage_taken: ['SHRRRK! Grr-blub...!', 'SPLASH!! Krrrgh...!', 'GRAAAH! Chmp-agh!', 'GWRAAAH! Blub...!'],
    defeat: [
      'Splash... blub... grrr...',
      'Shrrk... blub... blub...'
    ]
  },

  'm-tritao-guerreiro': {
    voice: 'default',
    enemy_advantage: [
      'As águas de Safira não recuam! Receba meu tridente!',
      'Acha que um mago de terra seca é páreo para um tritão?!'
    ],
    weak_spell: [
      'Hmph! Seus ataques fazem cócegas na nossa maré! Vou te mostrar pressão!',
      'Tão fraco... o oceano engole feitiços assim no café da manhã!'
    ],
    player_low_hp: [
      'Sem ar e sem saída! Acabarei com você agora!',
      'Afunde diante da disciplina da Aliança da Costa!'
    ],
    half_hp: [
      'Ghh...! Tssc... minhas correntes foram cortadas?!',
      'Argh! Não recuarei diante de um invasor terrestre!'
    ],
    cataclysm_hit: [
      'Kgh...! SPLASH! Mas... isto não é possível! Que impacto!',
      'Gah! Um mago da superfície com tamanha força?!'
    ],
    joker_transform: [
      'A máscara do Coringa na Costa de Safira?! Alerta máximo!',
      'Tssc... mesmo com essa transformação, as águas não cedem!'
    ],
    damage_taken: SPECIES_DAMAGE_ONOMATOPOEIAS.aquatic,
    defeat: [
      'Argh... eu caio na espuma... mas o Comandante Thalassor vai te afogar!',
      'Tssc... você não vencerá Thalassor — as marés de Safira nunca perdoam!'
    ]
  },

  'm-espectro-marinheiro-b': {
    voice: 'shadow',
    enemy_advantage: [
      'Ssssh... venha fazer companhia aos naufragados no fundo!',
      'O frio do oceano eterno congela sua alma. Receba meu grito!'
    ],
    weak_spell: [
      'Heh... seus ataques fazem cócegas em quem o mar já levou!',
      'Ssssh... tão fraco... vou te puxar para o abismo!'
    ],
    player_low_hp: [
      'Seu navio já afundou, mago. Acabarei com você agora!',
      'Escute o sino submerso — sua hora chegou!'
    ],
    half_hp: [
      'Argh! Ssssh... esse clarão queima minha névoa salgada!',
      'Ghh...! Não voltarei ao silêncio sem te levar junto!'
    ],
    cataclysm_hit: [
      'AAARGH! Mas... que tempestade de poder rasgou o templo?!',
      'Kgh...! Um golpe digno das frotas antigas!'
    ],
    joker_transform: [
      'Ssssh... essa máscara brilha como um farol no fundo do mar!',
      'O Coringa entre os mortos do oceano?! Impossível!'
    ],
    defeat: [
      'Ssssh... volto às profundezas... mas Nerion e Thalassor te afundarão!',
      'Você não vencerá Thalassor, a Fúria Oceânica — seu destino é o abismo!'
    ]
  },

  'm-boss-tritao-cmd-b': {
    voice: 'default',
    enemy_advantage: [
      'Sou Kaelor, Lança das Profundezas! Receba meu Tsunami Concentrado!',
      'Nenhuma força terrestre fura o bloqueio da Costa de Safira!'
    ],
    weak_spell: [
      'Hmph! Seus ataques fazem cócegas no meu tridente. Vou te mostrar o mar!',
      'É isso que o continente mandou? Patético!'
    ],
    player_low_hp: [
      'Sabe quantos invasores já secaram sob minha lança? Nove! Você é o décimo!',
      'Acabarei com você agora — as docas pertencem aos tritões!'
    ],
    half_hp: [
      'Tssc... Argh! Você quebrou minha formação de ondas?!',
      'Ghh...! Eu sou Kaelor, tenente de Thalassor, e não recuo!'
    ],
    cataclysm_hit: [
      'Kgh...! SPLASH! Mas... isto não é possível! Que golpe brutal!',
      'Gah! Um mago da sua laia rasgando minha maré?!'
    ],
    joker_transform: [
      'A máscara do Coringa?! Preciso avisar o General Thalassor!',
      'Mesmo transformado, não passará da ponta do meu tridente!'
    ],
    damage_taken: SPECIES_DAMAGE_ONOMATOPOEIAS.aquatic,
    defeat: [
      'Argh... minha lança se partiu nas docas! Mas o General Thalassor vai engolir toda a costa em vingança!',
      'Ghh... eu sou Kaelor da vanguarda — você venceu hoje, mas jamais sobreviverá à fúria de Thalassor!'
    ]
  },

  'm-guarda-elite-tritao-a': {
    voice: 'default',
    enemy_advantage: [
      'Sou Nerion, Paladino Abissal! Receba o Impacto dos Sete Mares!',
      'Ninguém interrompe o Grande Mestre Thalassor enquanto eu respirar!'
    ],
    weak_spell: [
      'Seus ataques fazem cócegas na minha barreira de safira!',
      'Fraco demais! Vou te mostrar a elite da guarda costeira!'
    ],
    player_low_hp: [
      'Você acha que é páreo para o chefe da guarda de Thalassor? Acabarei com você!',
      'Ajoelhe-se diante das ondas — sua marcha termina aqui!'
    ],
    half_hp: [
      'Tssc...! Minha armadura de safira trincou?!',
      'Argh! Eu sou Nerion, Paladino Abissal, e não serei derrotado!'
    ],
    cataclysm_hit: [
      'Kgh...! Mas... isto não é possível! Meu escudo abissal rachou!',
      'Gah! Que força absurda abalou o Trono da Maré?!'
    ],
    joker_transform: [
      'O Coringa diante do Trono da Maré?! Honrarei minha lança contra você!',
      'Essa máscara é temível — mas minha lealdade é mais forte!'
    ],
    damage_taken: SPECIES_DAMAGE_ONOMATOPOEIAS.aquatic,
    defeat: [
      'Eu sou Nerion da guarda de Thalassor... você jamais vencerá a Fúria Oceânica!',
      'Argh... se atreveu a desafiar Thalassor no auge — o oceano vai te engolir!'
    ]
  },

  'm-boss-thalassor': {
    voice: 'default',
    enemy_advantage: [
      'Sou conhecido como Thalassor, senhor das marés de Safira! Afunde!',
      'O continente não dita as leis do oceano — receba minha tempestade!'
    ],
    weak_spell: [
      'Hmph! Seus ataques fazem cócegas no mar profundo. Vou te mostrar uma onda real!',
      'Com gotas tão fracas pretende enfrentar o comandante dos oceanos?'
    ],
    player_low_hp: [
      'Sabe quantas frotas humanas já afundaram diante de mim? Dezenove! Você será o vigésimo!',
      'Sem ar, sem cartas — acabarei com você agora!'
    ],
    half_hp: [
      'Tssc... Argh! Você partiu a crista do meu vórtice?!',
      'Ghh...! Eu sou Thalassor — as águas se erguem ainda mais altas!'
    ],
    cataclysm_hit: [
      'Kgh...! SPLASH! Mas... isto não é possível! O oceano inteiro estremeceu!',
      'Gah! Um mago da superfície igualando a pressão do abismo?!'
    ],
    joker_transform: [
      'A lendária máscara do Coringa! Enfim um oponente digno de Thalassor!',
      'Veremos se o poder de John Quartz respira sob o Megatsunami!'
    ],
    damage_taken: SPECIES_DAMAGE_ONOMATOPOEIAS.aquatic,
    defeat: [
      'Argh... a maré finalmente recua diante da sua firmeza. A Costa de Safira respeitará seu nome, mago!',
      'Ghh... o comandante dos oceanos dobrado pelo continente. Guarde este respeito, pois o mar nunca esquece!'
    ]
  }
};

// ============================================================================
// 12) A RAVINA DOS OGROS DA ROCHA (Médio / Difícil — 4 Andares — Nomes com "O")
// ============================================================================
const RAVINA_OGROS_DIALOGUES: Record<string, CharacterDialogueSet> = {
  'm-ogro-guerreiro': {
    voice: 'feral',
    enemy_advantage: [
      'GRRR! Rocha dura esmaga mago mole! Toma essa!',
      'HRRRGH! Nenhum humano passa do Desfiladeiro de Basalto!'
    ],
    weak_spell: [
      'HRR-HAH! Seus ataques fazem cócegas na minha pele de pedra!',
      'GRRR! Só isso?! Vou te mostrar o peso de um monólito!'
    ],
    player_low_hp: [
      'GRAAARGH! Tá mole no chão! Vou te esmagar agora!',
      'BOOOOM! Mais uma pedrada e você vira poeira!'
    ],
    half_hp: [
      'UURGH! Minhas placas de rocha racharam?! Mago chato!',
      'HRRRGH! GAAAH! Agora o ogro ficou bravo de verdade!'
    ],
    cataclysm_hit: [
      'BRRROK! GRAAARGH! Que pancada quebrou minha pedra inteira?!',
      'UURGH! Mas... como um mago fino bate tão pesado?!'
    ],
    joker_transform: [
      'GRRR?! Cara brilhante não salva de pedregulho na cabeça!',
      'HRRRGH! Ogro esmaga Coringa também!'
    ],
    damage_taken: SPECIES_DAMAGE_ONOMATOPOEIAS.ogre,
    defeat: [
      'Uurgh... caí... mas Orok e o Patriarca Or’thak vão esmagar você!',
      'GRRR... mexeu com o clã da rocha — Or’thak não vai deixar pedra sobre pedra!'
    ]
  },

  'm-orok-destruidor': {
    voice: 'feral',
    enemy_advantage: [
      'Sou Orok, o Destruidor! Derrubei Aethelgard — receba minha marreta!',
      'HRRRGH! Acha que é páreo para o campeão dos Ogros da Rocha?!'
    ],
    weak_spell: [
      'HRR-HAHAHA! Seus ataques fazem cócegas na minha obsidiana!',
      'Tão fraco! Vou te mostrar como se demole uma muralha!'
    ],
    player_low_hp: [
      'Sabe quantas guardas imperiais já virei pó? Vinte e duas! Você é a vigésima terceira!',
      'BOOOOM! Acabarei com você em dois golpes!'
    ],
    half_hp: [
      'GRAAARGH! Uurgh! Você trincou a marreta de Orok?!',
      'HRRRGH! Tssc... eu sou Orok, o Destruidor, e não dobro o joelho!'
    ],
    cataclysm_hit: [
      'BRRROK! GAAAH! Mas... isto não é possível! O chão inteiro abriu!',
      'UURGH! Que força monstruosa de um mago humano?!'
    ],
    joker_transform: [
      'HRRRGH! O Coringa na Forja dos Martelos?! Agora sim quero esmagar!',
      'GRAAARGH! Vamos ver se essa máscara aguenta minha Marretada Sísmica!'
    ],
    damage_taken: SPECIES_DAMAGE_ONOMATOPOEIAS.ogre,
    defeat: [
      'Uurgh... eu sou Orok, o Destruidor... mas você jamais vencerá Or’thak, o Patriarca!',
      'HRRRGH... se atreveu a subir ao trono de Or’thak — a montanha vai te esmagar!'
    ]
  },

  'm-boss-gorthak-patriarca': {
    voice: 'feral',
    enemy_advantage: [
      'Sou Or’thak, o Patriarca da Rocha! As montanhas esmagam sua arrogância!',
      'BOOOOM! Sinta a Fissura Cataclísmica do coração de basalto!'
    ],
    weak_spell: [
      'HRRR-HAH! Seus ataques fazem cócegas no meu núcleo de terra viva!',
      'Fogo e água viram brisa na minha pele — vou te mostrar força real!'
    ],
    player_low_hp: [
      'Você acha que é páreo para o monarca da ravina? Vire poeira agora!',
      'As montanhas estavam aqui antes dos homens — acabarei com você!'
    ],
    half_hp: [
      'GRAAARGH! BRRROK! Meu núcleo de basalto rachou?!',
      'HRRRGH! Eu deveria ser invencível neste trono! Erga-se, rocha!'
    ],
    cataclysm_hit: [
      'GAAAH! UURGH! Mas... isto não é possível! A ravina inteira tremeu!',
      'BRRROK...! Um mago da sua laia partindo o coração da montanha?!'
    ],
    joker_transform: [
      'HRRRGH! A máscara do Coringa diante do Patriarca?! Que tremor glorioso!',
      'BOOOOM! Prove se o Coringa quebra a montanha viva!'
    ],
    damage_taken: SPECIES_DAMAGE_ONOMATOPOEIAS.ogre,
    defeat: [
      'Uurgh... o coração de basalto cedeu! Você carrega a força de um colosso — a ravina está livre!',
      'HRRRGH... eu sou Or’thak, Patriarca da Rocha. Caio com honra — nenhum ogro bloqueará seu caminho!'
    ]
  }
};

// ============================================================================
// 13) O BOSQUE PROIBIDO DOS ELFOS ANCESTRAIS (Médio-Avançado / Difícil — 4 Andares)
// ============================================================================
const BOSQUE_ELFICO_DIALOGUES: Record<string, CharacterDialogueSet> = {
  'm-elfo-guardiao': {
    voice: 'default',
    enemy_advantage: [
      'O vento nos guia e as folhas nos ocultam. Receba a magia élfica!',
      'Acha que olhos humanos enxergam através das nossas ilusões?'
    ],
    weak_spell: [
      'Hmph... seus ataques fazem cócegas na brisa do bosque.',
      'Tão bruto e impreciso — vou te mostrar a elegância élfica!'
    ],
    player_low_hp: [
      'Sua mente já se perdeu entre os espelhos. Acabarei com o teste agora!',
      'Deite suas cartas sob o musgo — o bosque venceu.'
    ],
    half_hp: [
      'Tssc... Ghh! Um humano atravessando nossas barreiras ancestrais?!',
      'Argh! O Teixo Maior exige que eu não recue!'
    ],
    cataclysm_hit: [
      'Kgh...! Que vendaval arcano rasgou as folhas sagradas?!',
      'Mas... isto não é possível! Quanta pureza e força num só golpe!'
    ],
    joker_transform: [
      'A máscara de John Quartz no santuário élfico?! Inacreditável!',
      'As árvores inteiras sussurram o nome do Coringa!'
    ],
    defeat: [
      'Ghh... você superou nossa guarda, mas a Alta Sacerdotisa Elenari te julgará!',
      'Você tem valor, mago — mas jamais vencerá Elenari sem pureza absoluta!'
    ]
  },

  'm-boss-elenari-sacerdotisa': {
    voice: 'divine',
    enemy_advantage: [
      'Sou Elenari, Alta Sacerdotisa dos Murmúrios! Prove a pureza do seu espírito!',
      'O sopro astral e as pétalas do bosque julgam sua mente agora!'
    ],
    weak_spell: [
      'Hmph... essa magia hesitante mal agita as folhas. Vou te mostrar foco real!',
      'Seus ataques fazem cócegas no véu élfico — concentre sua alma!'
    ],
    player_low_hp: [
      'A floresta exige equilíbrio. Sua provação termina aqui!',
      'Deixe suas cartas descansarem sob o musgo — ainda não está pronto.'
    ],
    half_hp: [
      'Ghh...! O bosque chora — sua magia fere raízes milenares!',
      'Tssc... não recuarei enquanto houver vida em Eldoria!'
    ],
    cataclysm_hit: [
      'Argh! Que vendaval arcano! Os galhos antigos mal resistiram!',
      'Kgh...! Um feitiço de tamanha força... quem é você, conjurador?!'
    ],
    joker_transform: [
      'O espírito de John Quartz desperta novamente entre as árvores!',
      'Essa máscara carrega um pacto que até os elfos ancestrais temem!'
    ],
    defeat: [
      'Ah... sua mente permaneceu pura através de todas as ilusões. O Bosque Proibido o declara aliado dos elfos!',
      'O sopro do Teixo aprova sua vitória, mago. Leve a bênção élfica contra as sombras além da floresta!'
    ]
  }
};

// ============================================================================
// 14) CAMPEÕES & LENDAS DO TORNEIO DE MAGIA (Coliseu Arcano)
// ============================================================================
const TOURNAMENT_DIALOGUES: Record<string, CharacterDialogueSet> = {
  'tour-champ-lira': {
    voice: 'draconic',
    enemy_advantage: [
      'Sou Lira Valen, a Piromante! A arquibancada quer fogo — receba!',
      'É assim que se incendeia uma Grande Final do Coliseu!'
    ],
    weak_spell: [
      'Hah! Seus ataques fazem cócegas! A plateia vai dormir com isso!',
      'Só essa faísca?! Vou te mostrar espetáculo de verdade!'
    ],
    player_low_hp: [
      'O troféu estudantil já tem meu nome! Acabarei com o duelo agora!',
      'Escute a torcida — mais uma brasa e você cai!'
    ],
    half_hp: [
      'Argh! Tssc... você quase apagou minha chama diante da arena!',
      'Ghh...! Ok, agora a final ficou quente de verdade!'
    ],
    cataclysm_hit: [
      'Gah! OOF! Que explosão absurda levantou a arquibancada inteira?!',
      'Kgh...! Mas... isto não é possível! Que combo foi esse?!'
    ],
    joker_transform: [
      'UMA TRANSFORMAÇÃO JOKER NA FINAL?! A plateia enlouqueceu!',
      'Essa máscara brilha demais — vem encarar minha chama!'
    ],
    defeat: [
      'Argh... que duelo incrível! O troféu é seu — o Coliseu aplaude o novo campeão!',
      'Tssc... minhas brasas apagaram. Na próxima final eu recupero minha coroa!'
    ]
  },

  'tour-champ-caelum': {
    voice: 'default',
    enemy_advantage: [
      'Sou Caelum Ardent, Duelista das Marés! Receba minha correnteza!',
      'Acha que é páreo para o campeão do Torneio Local?'
    ],
    weak_spell: [
      'Seus ataques fazem cócegas na minha maré. Vou te mostrar técnica real!',
      'Tão previsível — dezenas de favoritos já afundaram assim!'
    ],
    player_low_hp: [
      'Sem descartes e sem fôlego — acabarei com você agora!',
      'O troféu de prata continua comigo nesta arena!'
    ],
    half_hp: [
      'Tssc... Ghh! Você quebrou o ritmo da minha maré?!',
      'Argh! Não vou entregar o título local sem lutar até o fim!'
    ],
    cataclysm_hit: [
      'Kgh...! SPLASH! Mas... que golpe devastador atravessou minha guarda?!',
      'Gah! A arena inteira tremeu com essa jogada!'
    ],
    joker_transform: [
      'Um Coringa no Torneio Local?! Que reviravolta absurda!',
      'Vamos ver se essa máscara navega contra a Maré Sem Retorno!'
    ],
    damage_taken: SPECIES_DAMAGE_ONOMATOPOEIAS.aquatic,
    defeat: [
      'Argh... você venceu a maré. Merece o troféu local — boa sorte no Regional!',
      'Tssc... Caelum Ardent derrotado. Um dia nos reencontramos na arena!'
    ]
  },

  'tour-champ-isolde': {
    voice: 'default',
    enemy_advantage: [
      'Sou Isolde Vane, Grã-Ilusionista! Você está atacando o meu reflexo!',
      'O silêncio da arena anuncia minha vitória. Receba o golpe!'
    ],
    weak_spell: [
      'Hmph... seus ataques fazem cócegas no meu véu de espelhos.',
      'Que golpe inocente — vou te mostrar a diferença do nível Regional!'
    ],
    player_low_hp: [
      'Suas ilusões acabaram e sua vida também. Acabarei com você agora!',
      'Acha que é páreo para a rainha dos espelhos do Coliseu?'
    ],
    half_hp: [
      'Ghh...! Tssc... você descobriu qual espelho era real?!',
      'Argh! Não permitirei que rasgue meu véu assim!'
    ],
    cataclysm_hit: [
      'Kgh...! CRACK! Todos os meus espelhos estilhaçaram de uma vez?!',
      'Mas... isto não é possível! Que precisão assustadora!'
    ],
    joker_transform: [
      'O Coringa no Torneio Regional?! Nenhuma ilusão esconde essa aura!',
      'Fascinante... vamos ver se essa máscara enxerga no meu labirinto!'
    ],
    defeat: [
      'Ah... você quebrou cada espelho. O título Regional pertence a você, mago.',
      'Ghh... Isolde Vane se curva — mas Vespera Noir no Mundial não terá piedade!'
    ]
  },

  'tour-champ-vespera': {
    voice: 'shadow',
    enemy_advantage: [
      'Sou Vespera Noir! O Clã Noir desceu ao Coliseu para lembrar quem manda na noite!',
      'Sabe quantos campeões mundiais eu já calei? Onze! Você será o décimo segundo!'
    ],
    weak_spell: [
      'Patético. Seus ataques fazem cócegas na disciplina das sombras!',
      'É isso que o Mundial oferece? Vou te mostrar o sangue Noir!'
    ],
    player_low_hp: [
      'Suas fadas emudeceram e sua chama apaga. Acabarei com você agora!',
      'Ajoelhe-se diante da herdeira das sombras!'
    ],
    half_hp: [
      'Tssc...! Ghh... um forasteiro ferindo uma Noir em público?!',
      'Argh! Eu sou Vespera Noir e não serei humilhada neste palco!'
    ],
    cataclysm_hit: [
      'Kgh...! Mas... isto não é possível! Minha sombra foi despedaçada!',
      'Gah! Um mago da sua laia com poder de nível lendário?!'
    ],
    joker_transform: [
      'A máscara do Coringa... Bia Noir me contou histórias sobre isso!',
      'Mostre se o legado de John Quartz sobrevive ao Clã Noir!'
    ],
    defeat: [
      'Argh... você superou a noite do Clã Noir. O título Mundial é seu.',
      'Tssc... guarde essa força — o Torneio das Lendas não perdoa erros!'
    ]
  },

  'tour-champ-orin': {
    voice: 'shadow',
    enemy_advantage: [
      'Sou Orin Zencard! O sangue Zencard reina neste Coliseu há gerações!',
      'Chegar até mim já foi notável — agora receba o peso da nossa linhagem!'
    ],
    weak_spell: [
      'Hmph! Seus ataques fazem cócegas num Zencard. Mostre mais ambição!',
      'Com um feitiço tão modesto não tirará minha coroa!'
    ],
    player_low_hp: [
      'Sua jornada no Coliseu termina diante do trono Zencard!',
      'Acabarei com você agora — honre o espetáculo até o último segundo!'
    ],
    half_hp: [
      'Tssc... Argh! Você realmente ameaça a coroa Zencard?!',
      'Ghh...! Esplêndido — agora lutarei sem reservas!'
    ],
    cataclysm_hit: [
      'Kgh...! Mas... isto não é possível! Que pressão avassaladora!',
      'Gah! Há anos ninguém me empurrava para trás assim!'
    ],
    joker_transform: [
      'A ascensão do Coringa diante de um Zencard! Que cena histórica!',
      'Venha — quero testar minha linhagem contra essa máscara!'
    ],
    defeat: [
      'Argh... magnífico. Você arrancou a coroa de Orin Zencard com mérito absoluto!',
      'O Coliseu tem um novo soberano — a casa Zencard saúda você!'
    ]
  },

  'tour-legend-kohn': {
    voice: 'void',
    enemy_advantage: [
      'Sou Kohn Zencard, o Mago do Vazio Primordial! Contemple o abismo controlado!',
      'Selei Kairo e Alban com estas mãos — receba o meu decreto!'
    ],
    weak_spell: [
      'Hmph... seus ataques fazem cócegas no Vazio Primordial. Tente mais fundo!',
      'Mostre-me a verdadeira centelha — isso ainda não me alcança.'
    ],
    player_low_hp: [
      'O abismo se fecha ao seu redor. Acabarei com o duelo agora!',
      'Ainda falta um passo para igualar as lendas antigas.'
    ],
    half_hp: [
      'Ghh...! Interessante — há séculos ninguém rachava minha barreira do Vazio!',
      'Tssc... digno de estar no Torneio das Lendas! Agora vou a sério!'
    ],
    cataclysm_hit: [
      'Argh! Kgh...! Que impacto absurdo — nem Kairo bateu com essa clareza!',
      'Mas... isto não é possível! O próprio Vazio recuou diante das suas cartas!'
    ],
    joker_transform: [
      'A máscara de John Quartz! Meu velho amigo sorriria vendo você usá-la!',
      'Mostre-me o auge do Coringa contra o Mago do Vazio Primordial!'
    ],
    defeat: [
      'Heh... extraordinário. Você superou Kohn Zencard — nasceu uma nova Lenda!',
      'O futuro da magia está em boas mãos. Erga o troféu das Lendas!'
    ]
  },

  'tour-legend-bia': {
    voice: 'shadow',
    enemy_advantage: [
      'Sou Bia Noir, a Imperatriz da Noite Eterna! Mergulhe na escuridão sem estrelas!',
      'Lutei ao lado de Kohn contra Alban — acha que é páreo para mim?'
    ],
    weak_spell: [
      'Heh... seus ataques fazem cócegas na Noite Eterna.',
      'Tão frágil... vou te mostrar o que o Clã Noir realmente era!'
    ],
    player_low_hp: [
      'A noite te abraçou por inteiro. Acabarei com você agora!',
      'Sua chama não sobrevive à Imperatriz das Sombras!'
    ],
    half_hp: [
      'Tssc... Ghh! Que luz teimosa cortando minha noite eterna?!',
      'Argh! Nada mal — você despertou a verdadeira Bia Noir!'
    ],
    cataclysm_hit: [
      'Kgh...! Mas... isto não é possível! Minhas sombras inteiras tremeram!',
      'Gah! Um golpe digno das eras lendárias!'
    ],
    joker_transform: [
      'John Quartz?! Não — é você carregando a máscara do Coringa!',
      'Veremos se essa máscara sobrevive à Noite Sem Estrelas!'
    ],
    defeat: [
      'Heh... você atravessou minha noite eterna. Uma vitória digna das lendas!',
      'Argh... a Imperatriz reconhece seu valor, mago.'
    ]
  },

  'tour-legend-alice': {
    voice: 'divine',
    enemy_advantage: [
      'Sou Alice Voltia, a Santa da Luz Eterna! Hora do exame prático valendo tudo!',
      'Derrotei o Dragão das Terras Profundas — mostre sua guarda agora!'
    ],
    weak_spell: [
      'Hmph! Essa combinação foi tímida demais! Vou te mostrar como se conjura!',
      'Seus ataques fazem cócegas na Luz Sagrada — você sabe fazer melhor!'
    ],
    player_low_hp: [
      'Atenção à postura! Mais um golpe e a professora encerra a aula!',
      'A Luz Eterna não hesita — firme seu escudo ou cairá!'
    ],
    half_hp: [
      'Ghh...! Oh! Que evolução impressionante, meu aluno!',
      'Argh! Tssc... você me fez levar este duelo completamente a sério!'
    ],
    cataclysm_hit: [
      'Kgh...! Brilhante!! Que feitiço monumental rasgou minha luz!',
      'Argh! Nota máxima — mas a Reitora ainda está de pé!'
    ],
    joker_transform: [
      'A Ascensão do Coringa?! Você dominou até o segredo de John Quartz!',
      'Que orgulho — venha com todo esse esplendor!'
    ],
    defeat: [
      'Heh... aprovado com louvor supremo! O aluno superou a Santa da Luz Eterna!',
      'Que batalha inesquecível — a Academia do Leste se orgulha de você!'
    ]
  },

  'tour-legend-quartz': {
    voice: 'default',
    enemy_advantage: [
      'Sou John Quartz, o Conjurador Transcendente! O baralho inteiro obedece ao riso!',
      'Criei os quatro avatares Joker — receba o meu truque favorito!'
    ],
    weak_spell: [
      'Hahaha! Seus ataques fazem cócegas! Que mão conservadora é essa?!',
      'Faltou ousadia! Olha aqui como o Coringa original joga!'
    ],
    player_low_hp: [
      'As cartas já viraram a meu favor! Acabarei com o espetáculo agora!',
      'Você acha que vence o próprio criador do Joker com a guarda baixa?'
    ],
    half_hp: [
      'Ghh...! Opa! Essa balançou minha cartola — gostei!',
      'Argh! Hahaha... finalmente alguém jogando sem medo!'
    ],
    cataclysm_hit: [
      'Gah! OOF! Mas... isto não é possível! Que jogada genial!',
      'Kgh...! Até eu aplaudo um cataclisma desses!'
    ],
    joker_transform: [
      'HAHAHA! Máscara contra máscara! O meu legado está vivo em você!',
      'Coringa contra Coringa — que comece o verdadeiro show!'
    ],
    defeat: [
      'Hahaha... argh! Você venceu o próprio John Quartz! A máscara está em ótimas mãos!',
      'Que virada cinematográfica — você transcendeu o baralho!'
    ]
  },

  'tour-legend-will': {
    voice: 'divine',
    enemy_advantage: [
      'Sou Will Sensen, o Primeiro Mago do Mundo! Contemple os quatro fluxos originais!',
      'Há quinhentos anos abri este caminho — receba a magia primordial!'
    ],
    weak_spell: [
      'Hmph... seus ataques fazem cócegas na origem da mana. Foque nos fluxos!',
      'Mostre-me como a magia evoluiu em cinco séculos!'
    ],
    player_low_hp: [
      'Os fluxos primordiais prevalecem. Acabarei com este teste agora!',
      'Ainda precisa dominar o fundamento para superar o Primeiro Mago.'
    ],
    half_hp: [
      'Ghh...! Admirável — cinco séculos depois, a chama dos magos brilha ainda mais!',
      'Argh! Tssc... você me obrigou a despertar toda a arte Sensen!'
    ],
    cataclysm_hit: [
      'Kgh...! Mas... isto não é possível! Uma harmonia superior até à minha era!',
      'Argh! O Coliseu inteiro ressoou com os quatro fluxos!'
    ],
    joker_transform: [
      'A lendária máscara de Quartz! Que forma ousada de dobrar a mana!',
      'Mostre ao Primeiro Mago até onde a nova era pode chegar!'
    ],
    defeat: [
      'Heh... magnífico. O futuro superou o Primeiro Mago — minha linhagem descansa em paz.',
      'Você honrou cinco séculos de magia. Siga adiante, lendário conjurador!'
    ]
  }
};

// ============================================================================
// 15) ESPÉCIES GENÉRICAS (Fases 1/2 de Andar `guardian-*` e Torre Infinita `endless-*`)
// ============================================================================
const SPECIES_GUARDIAN_DIALOGUES: Record<string, CharacterDialogueSet> = {
  'species-gigante': {
    voice: 'feral',
    enemy_advantage: [
      'BOOOOM! Mim ser Gigante! Mim fazer chão esmagar mago pequeno!',
      'HRRRGH! Gigante ser forte — mim fazer você voar longe!'
    ],
    weak_spell: [
      'HRR-HAH! Golpe pequeno fazer cócegas em Gigante! Mim bater de verdade!',
      'Mim nem sentir! Gigante mostrar como mim esmagar!'
    ],
    player_low_hp: [
      'BOOOOM! Mago pequeno já cair! Mim acabar com você agora!',
      'Gigante vencer! Mim fazer pedra cair em cima de mago!'
    ],
    half_hp: [
      'GRAAARGH! Joelho de Gigante dobrar?! Mim ficar muito bravo!',
      'HRRRGH! Gigante não cair fácil — mim esmagar mago!'
    ],
    cataclysm_hit: [
      'AAARGH! Mim não acreditar — como humano bater tão forte em Gigante?!',
      'BRRROK! Pancada grande doer no Gigante!'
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
      'HRRRGH... Gigante cair... mas chefes lá em cima esmagar mago!',
      'Uurgh... mim fazer tudo... Gigante descansar agora...'
    ]
  },

  'species-ceifador': {
    voice: 'void',
    enemy_advantage: [
      'SHHHK... Vrr-xal!! Krr-zen!!',
      'SHINGG!! Zzz-vrr-xal!!'
    ],
    weak_spell: [
      'Tss-krr...? Shhh-pff...',
      'Krr-vrr... zzz?'
    ],
    player_low_hp: [
      'SHINGG!! Vrr-xal-zen!!',
      'SHHHK!! Krr-vrr...!!'
    ],
    half_hp: [
      'KRR-GHH!! Shhhk-xal?!',
      'TSSC-VRR...! Zzz-krak!'
    ],
    cataclysm_hit: [
      'SHRRRK-AAH!! Xal-vzz?!',
      'KGH-SHHHK!! Vrr-zen...!'
    ],
    joker_transform: [
      'SHHHK?! Vrr-xal-zzz...?!',
      'SHINGG!! Krr-xal!'
    ],
    damage_taken: ['Shhhk...! Kgh-vrr!', 'Tss-krr!! Xal-agh...', 'Zzz-krk! Shingg...!', 'Vrr-ghh...! Krr!'],
    defeat: [
      'Shhhk... vrr... zen...',
      'Krr... xal... shhh...!!'
    ]
  },

  'species-rastejante': {
    voice: 'void',
    enemy_advantage: [
      'KRRRK!! Vzz-grol-shhk!!',
      'SSSHHK!! Xzz-krak-vrr!!'
    ],
    weak_spell: [
      'Krr-krr...? Vzz-pff...',
      'Ssshh... grol?'
    ],
    player_low_hp: [
      'KRRRK!! Grol-xzz-shhk!!',
      'VZZ-KRAAK!! Ssshhk...!!'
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
    damage_taken: ['Krrrk...! Vzz-ghh!', 'Ssshhk!! Xzz-krk...', 'Brrrok! Krr-agh...!', 'Skree...! Vzz!'],
    defeat: [
      'Krrrk... vzz... grol...',
      'Ssshhk... xzz... krr...!'
    ]
  },

  'species-besta-guardia': {
    voice: 'divine',
    enemy_advantage: [
      'GROO-AUM!! Krr-lum-zhal!!',
      'RAA-AUM!! Vrr-sol-keth!!'
    ],
    weak_spell: [
      'Hrr-aum...? Pff-krr...',
      'Mrr-lum... aum?'
    ],
    player_low_hp: [
      'GROO-AUM!! Keth-zhal-lum!!',
      'RAAA-AUM!! Vrr-keth...!!'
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
    damage_taken: ['GRR-AUM! Kgh...!', 'RAA-GHH...! Lum-krr!', 'HRRR-AGH! Vrr-aum...', 'KRR-AUM!! Nngh...!'],
    defeat: [
      'Aum... grrr... lum-zhal...',
      'Grrr... aum... krr...!'
    ]
  },

  'species-observador': {
    voice: 'void',
    enemy_advantage: [
      'Heh... adoro ver mortais sangrarem no caos! Receba o Vazio!',
      'Sorria, inseto — já previ cada passo da sua dor!'
    ],
    weak_spell: [
      'Hahahaha! Seus ataques fazem cócegas! Que brinquedo patético!',
      'Heh... tão fraco! Vou te mostrar como o Vazio machuca!'
    ],
    player_low_hp: [
      'Adoro esse olhar de desespero! Acabarei com você bem devagar...',
      'Heh... você realmente achou que era páreo para um Observador?'
    ],
    half_hp: [
      'Heh... Argh! Que caos delicioso — até um inseto sabe morder!',
      'Tssc... ainda sorrio — o Vazio só ficou mais divertido!'
    ],
    cataclysm_hit: [
      'Ghh...! Hahaha! Doeu de verdade — vou devolver em dobro!',
      'Kgh...! Que fúria adorável, mortal!'
    ],
    joker_transform: [
      'Oh! O Coringa! Hahahaha — finalmente um caos digno do meu olhar!',
      'Essa máscara é fascinante... vou adorar quebrá-la!'
    ],
    damage_taken: [
      'Heh... Kgh! Que picada divertida!',
      'Ghh...! Hahaha — bata mais forte, inseto!',
      'Tssc... sorrindo mesmo ferido — isso é tudo?!',
      'Argh... heh! O caos responde!'
    ],
    defeat: [
      'Heh... feche este olho hoje, mas o Vazio sempre ri por último...',
      'Argh... mesmo recuando, eu sorrio — outros Olhos observam você!'
    ]
  },

  'species-draconiano': {
    voice: 'draconic',
    enemy_advantage: [
      'Invasor humano! Queime sob o fogo ancestral dos dragões!',
      'Nosso território não se curva — receba a chama dracônica!'
    ],
    weak_spell: [
      'Hmph! Seus ataques fazem cócegas nas minhas escamas!',
      'Tão fraco... vou te mostrar o poder dos dragões!'
    ],
    player_low_hp: [
      'Vire cinza por ousar invadir nossa terra! Acabarei com você!',
      'Você acha que é páreo para o sangue dracônico?!'
    ],
    half_hp: [
      'GROAAR! Um invasor me feriu?! Agora minha chama queima de verdade!',
      'Argh! Tssc... um draconiano jamais recua!'
    ],
    cataclysm_hit: [
      'GRRRH! Ghh...! Mas... isto não é possível! Que calor absurdo!',
      'KRAAGH! Minhas escamas ardem com esse golpe!'
    ],
    joker_transform: [
      'Essa máscara insolente diante do fogo dracônico?! Vou derretê-la!',
      'GROAAR! Nem o Coringa apaga o poder dos dragões!'
    ],
    defeat: [
      'Argh... caio em chamas, mas o Conselho Vulcano não perdoará sua invasão!',
      'Grrrh... os draconianos jamais esquecem quem invade seu território!'
    ]
  },

  'species-homem-fera': {
    voice: 'feral',
    enemy_advantage: [
      'GRRR! Você entrou no território de caça errado — receba minhas garras!',
      'Rrrgh! Presa lenta demais!'
    ],
    weak_spell: [
      'Hrr-heh! Seus ataques fazem cócegas! Agora é minha vez de caçar!',
      'Grrr! Só isso?! Vou te mostrar um corte de verdade!'
    ],
    player_low_hp: [
      'Sinto cheiro de sangue... acabarei com você agora!',
      'Grrr! Sem fuga para a presa!'
    ],
    half_hp: [
      'YELP! Argh... presa teimosa, você sabe morder!',
      'GRRR! Tssc... agora vou lutar a sério!'
    ],
    cataclysm_hit: [
      'RAAAGH! Ghh...! Que pancada brutal me jogou longe?!',
      'Kgh...! Mas... que força absurda foi essa?!'
    ],
    joker_transform: [
      'GRRR! O cheiro dessa máscara arrepia cada pelo!',
      'Rrrgh! Mesmo brilhando, você continua sendo caça!'
    ],
    defeat: [
      'Grrr... caí na caçada... mas predadores maiores esperam lá na frente!',
      'Urk... você escapou das minhas garras hoje...'
    ]
  },

  'species-sereia': {
    voice: 'default',
    enemy_advantage: [
      'Meu canto já envolveu sua mente — afunde nas águas!',
      'Sinta o abraço gélido das profundezas!'
    ],
    weak_spell: [
      'Hmph... seus ataques fazem cócegas na maré.',
      'Tão fraco... o canto das águas vence sem esforço!'
    ],
    player_low_hp: [
      'Respire pela última vez — acabarei com você agora!',
      'As profundezas reclamam sua alma!'
    ],
    half_hp: [
      'Argh! Tssc... você quebrou o ritmo do meu canto?!',
      'Ghh...! As águas se erguem em fúria!'
    ],
    cataclysm_hit: [
      'Kgh...! SPLASH! Que golpe brutal rasgou minha correnteza?!',
      'Gah! Mas... isto não é possível!'
    ],
    joker_transform: [
      'Essa máscara rompe meu encanto?! Que poder estranho!',
      'Nem o Coringa resiste às marés profundas!'
    ],
    damage_taken: SPECIES_DAMAGE_ONOMATOPOEIAS.aquatic,
    defeat: [
      'Ghh... minha voz se apaga nas ondas... mas as profundezas não perdoam!',
      'Ah... você resistiu ao canto — siga se tiver coragem!'
    ]
  },

  'species-espectro': {
    voice: 'shadow',
    enemy_advantage: [
      'Ssssh... o frio do além atravessa sua alma!',
      'Sinta o peso das almas esquecidas!'
    ],
    weak_spell: [
      'Ssssh... seus ataques fazem cócegas no que já morreu!',
      'Heh... chama fraca não ilumina a névoa!'
    ],
    player_low_hp: [
      'Seu calor se apaga agora... junte-se às almas!',
      'Ssssh... sua hora chegou!'
    ],
    half_hp: [
      'Ghh...! Ssssh... essa magia rasgou minha névoa!',
      'Argh! Não voltarei ao silêncio tão fácil!'
    ],
    cataclysm_hit: [
      'AAARGH! Que clarão queimou minha essência?!',
      'Kgh...! Mas... isto não é possível!'
    ],
    joker_transform: [
      'Ssssh... a máscara do Coringa?! As almas tremem!',
      'Essa luz profana atravessa o véu espiritual!'
    ],
    defeat: [
      'Ssssh... retorno à névoa... mas presenças maiores aguardam você!',
      'Argh... o frio espiritual ainda vai te alcançar...'
    ]
  },

  'species-anjo': {
    voice: 'divine',
    enemy_advantage: [
      'Pela Lei Absoluta, receba a lâmina da luz sagrada!',
      'Acha que um mortal pode desafiar a guarda celestial?'
    ],
    weak_spell: [
      'Seus ataques fazem cócegas na luz divina. Mostre mais devoção!',
      'Tão fraco... e ainda ousa subir mais alto?'
    ],
    player_low_hp: [
      'O julgamento se encerra agora. Ajoelhe-se!',
      'Sua centelha se apaga diante dos céus!'
    ],
    half_hp: [
      'Tssc...! Um mortal ferindo asas sagradas?!',
      'Argh! Não recuarei diante da heresia!'
    ],
    cataclysm_hit: [
      'Ghh...! Que golpe colossal estremeceu o salão!',
      'Mas... isto não é possível! Que poder mortal é esse?!'
    ],
    joker_transform: [
      'A máscara do Coringa nos salões celestiais?! Blasfêmia!',
      'Purificarei essa aura proibida agora!'
    ],
    defeat: [
      'Ghh... você superou minha luz, mas a ordem celestial jamais perdoa!',
      'Argh... forças divinas muito maiores julgarão sua audácia!'
    ]
  },

  'species-orc': {
    voice: 'feral',
    enemy_advantage: [
      'GRRR! Orc domina o pântano — receba minha força bruta!',
      'HRRRGH! Orgulho do clã do pântano vai te esmagar!'
    ],
    weak_spell: [
      'HRR-HAH! Seus ataques fazem cócegas num Orc!',
      'GRRR! Só isso?! Vou te mostrar quem manda no pântano!'
    ],
    player_low_hp: [
      'GRAAARGH! Já tá no chão — acabarei com você agora!',
      'Nenhum mago fraco sai vivo do meu pântano!'
    ],
    half_hp: [
      'UURGH! Bate forte, né?! Mas o orgulho de um Orc não dobra!',
      'HRRRGH! Agora vou lutar com sangue nos olhos!'
    ],
    cataclysm_hit: [
      'GAAAH! BRRROK! Que pancada absurda me jogou pra trás?!',
      'GRRRH! Mas... como um mago tem tanta força?!'
    ],
    joker_transform: [
      'HRRRGH! Máscara brilhante não intimida um guerreiro Orc!',
      'GRAAARGH! Venha, Coringa — vamos ver quem aguenta mais!'
    ],
    damage_taken: SPECIES_DAMAGE_ONOMATOPOEIAS.ogre,
    defeat: [
      'Uurgh... caí de pé... o clã do pântano jamais esquece uma derrota!',
      'GRRR... você ganhou hoje, mas um Orc sempre volta mais forte!'
    ]
  }
};

export const EXPANDED_DIALOGUES: Record<string, CharacterDialogueSet> = {
  ...BOSQUE_ESPINHOS_DIALOGUES,
  ...ACAMPAMENTO_LADROES_DIALOGUES,
  ...CAVERNA_RAIZES_DIALOGUES,
  ...CRIPTA_DIALOGUES,
  ...MARES_DIALOGUES,
  ...RAVINA_OGROS_DIALOGUES,
  ...BOSQUE_ELFICO_DIALOGUES,
  ...TOURNAMENT_DIALOGUES,
  ...SPECIES_GUARDIAN_DIALOGUES
};

/** Resolve o ID canônico de diálogo para qualquer inimigo da Fase 2, Torneio, Fases 1/2 (`guardian-*`) ou Torre Infinita (`endless-*`). */
export function resolveExpandedDialogueKey(enemyId?: string, enemyName?: string): string | null {
  const id = (enemyId || '').toLowerCase();
  const name = (enemyName || '').toLowerCase();

  if (id && EXPANDED_DIALOGUES[id]) return id;

  // Feras, Plantas, Ceifadores e Bestas — SEMPRE linguagem codificada (inclui guardian-* e endless-*)
  if (id.includes('enguia') || name.includes('enguia')) return 'm-cripta-enguia';
  if (id.includes('javali') || name.includes('javali')) return 'm-espinhos-javali';
  if (id.includes('serpente') || name.includes('serpente')) return 'm-cripta-serpente';
  if (id.includes('tubarao') || name.includes('tubar')) return 'm-tubarao-mar';
  if (id.startsWith('m-planta-') || id.includes('planta-magica') || name.includes('planta')) return 'm-planta-caverna';
  if (id.includes('ceifador') || name.includes('ceifador')) return 'species-ceifador';
  if (id.includes('rastejante') || name.includes('rastejante')) return 'species-rastejante';
  if (id.includes('besta-guardia') || id === 'endless-besta' || name.includes('besta guardi')) return 'species-besta-guardia';

  // Caverna das Raízes (variantes de dificuldade)
  if (id.startsWith('m-goblin-') || id === 'm-bando-goblins-d' || id.includes('goblin') || name === 'goblin') {
    return 'm-goblin-guarda';
  }
  if (name.includes('grak, o rei')) return 'm-boss-grak-a';
  if (name.includes('grak, o desalmado')) return 'm-boss-grak-c';
  if (name.includes('grak')) return 'm-boss-grak-d';

  // Maré-Alta & Refúgio da Aliança da Costa
  if (id.startsWith('m-tritao-') || id.startsWith('m-costa-soldado') || id.startsWith('m-costa-feiticeira') || id.includes('tritao') || name === 'tritão') {
    return 'm-tritao-guerreiro';
  }
  if (id.startsWith('m-boss-thalassor') || name.includes('thalassor')) return 'm-boss-thalassor';
  if (name.includes('kaelor')) return 'm-boss-tritao-cmd-b';
  if (name.includes('nerion')) return 'm-guarda-elite-tritao-a';
  if (name.includes('náiade') || name.includes('naiade')) return 'm-boss-naiade-corrompida';
  if (id.includes('sereia') || name === 'sereia') return 'species-sereia';

  // Ravina dos Ogros / Gigantes / Orcs
  if (id.includes('gigante') || name.includes('gigante')) return 'species-gigante';
  if (id.includes('orc') || name.includes('orc')) return 'species-orc';
  if (id === 'm-ogro-batedor' || id === 'm-ogro-arremessador' || id.includes('ogro') || name === 'ogro') {
    return 'm-ogro-guerreiro';
  }
  if (name.includes('orok')) return 'm-orok-destruidor';
  if (name.includes('or’thak') || name.includes("or'thak") || name.includes('orthak')) return 'm-boss-gorthak-patriarca';

  // Bosque Élfico
  if (id === 'm-elfos-sentinela-ar' || id === 'm-elfos-ilusionista' || id === 'm-elfos-arquidruida' || id.includes('elfo') || name === 'elfo') {
    return 'm-elfo-guardiao';
  }
  if (name.includes('elenari')) return 'm-boss-elenari-sacerdotisa';

  // Bosque dos Espinhos / Acampamento
  if (name.includes('silas')) return 'm-boss-silas-espinhos';
  if (name.includes('bóris') || name.includes('boris')) return 'm-boss-boris-ladroes';

  // Espécies genéricas restantes (guardian-* e endless-*)
  if (id.includes('observador') || name === 'observador') return 'species-observador';
  if (id.includes('draconiano') || name === 'draconiano') return 'species-draconiano';
  if (id.includes('homem-fera') || name === 'homem-fera') return 'species-homem-fera';
  if (id.includes('espectro') || name.includes('espectro')) return 'species-espectro';
  if (id.includes('anjo') || name === 'anjo') return 'species-anjo';

  // Torneio — Campeões e Lendas
  if (name.includes('lira valen')) return 'tour-champ-lira';
  if (name.includes('caelum ardent')) return 'tour-champ-caelum';
  if (name.includes('isolde vane')) return 'tour-champ-isolde';
  if (name.includes('vespera noir')) return 'tour-champ-vespera';
  if (name.includes('orin zencard')) return 'tour-champ-orin';
  if (name.includes('kohn zencard')) return 'tour-legend-kohn';
  if (name.includes('bia noir')) return 'tour-legend-bia';
  if (name.includes('alice voltia')) return 'tour-legend-alice';
  if (name.includes('john quartz')) return 'tour-legend-quartz';
  if (name.includes('will sensen')) return 'tour-legend-will';

  return null;
}

/** Resolve o pool mais expressivo de onomatopeias de dano para qualquer inimigo. */
export function resolveDamageOnomatopoeiaPool(
  voice: DialogueVoiceProfile,
  enemyId?: string,
  enemyName?: string
): string[] {
  const lower = `${enemyId || ''} ${enemyName || ''}`.toLowerCase();
  if (/planta|espinhos-rastejador|tronco|flora/.test(lower)) return SPECIES_DAMAGE_ONOMATOPOEIAS.plant;
  if (/javali|tubar|serpente/.test(lower)) return SPECIES_DAMAGE_ONOMATOPOEIAS.beast;
  if (/enguia/.test(lower)) return ['ZZZ-KRRK!! Bzz...!', 'BZZZ-AGH! Krk...!', 'KRRK-ZZT!! Zzz!', 'Zzz-ghh...! Bzzt!'];
  if (/goblin|grak/.test(lower)) return SPECIES_DAMAGE_ONOMATOPOEIAS.goblin;
  if (/ogro|orok|orthak|or’thak|gigante|orc/.test(lower)) return SPECIES_DAMAGE_ONOMATOPOEIAS.ogre;
  if (/trit|thalassor|kaelor|nerion|náiade|naiade|caelum|sereia/.test(lower)) return SPECIES_DAMAGE_ONOMATOPOEIAS.aquatic;
  return SPECIES_DAMAGE_ONOMATOPOEIAS[voice] || SPECIES_DAMAGE_ONOMATOPOEIAS.default;
}
