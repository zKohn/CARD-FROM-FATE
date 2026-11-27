import { DungeonDefinition, MageRank } from '../types';

export const NEW_DUNGEONS: DungeonDefinition[] = [
  // 1. O Bosque dos Espinhos Silenciosos (Iniciante: F a E)
  {
    id: 'dungeon-bosque-espinhos',
    name: 'O Bosque dos Espinhos Silenciosos',
    subtitle: 'Arredores de Eldoria — Nível Iniciante (3 Andares)',
    theme: 'Flora Selvagem & Salteadores',
    location: 'Bosque de Eldoria, Dimensão Humana',
    difficulty: 'iniciante',
    difficultyLabel: 'Iniciante (3 Andares)',
    bossRankDifficulty: 'E',
    recommendedRank: 'APRENDIZ',
    icon: '🌲',
    description: 'Um bosque outrora pacífico que foi tomado por plantas venenosas e patrulheiros desertores de Aethelgard. Ideal para magos novatos testarem seus primeiros feitiços primordiais.',
    totalFloors: 3,
    completionReward: {
      gems: 80,
      xp: 120,
      guaranteedChestTier: 'apprentice',
      title: 'Guardião dos Espinhos'
    },
    floors: [
      {
        floorNumber: 1,
        name: 'A Clareira Envenenada',
        description: 'Plantas carnívoras e rastejadores de espinhos infestam a entrada do bosque.',
        floorRewardGems: 15,
        floorRewardXp: 30,
        floorRewardCoins: 20,
        chestChance: 0.25,
        monster: {
          id: 'm-espinhos-rastejador',
          name: 'Rastejador de Espinhos',
          title: 'Lacaio da Floresta (Comum, F)',
          stage: 1,
          powerLevel: 'F',
          beingForm: 'Monstro',
          beingPower: 'Criador',
          dimension: 'humana',
          group: 'Monstros da Floresta',
          maxHp: 850,
          hp: 850,
          baseDamage: 30,
          agility: 82,
          actionGauge: 0,
          floorRole: 'initial',
          roleLabel: 'Inimigo Inicial',
          loreDescription: 'Monstro rastejante da flora mortal de Eldoria que ataca em bando cuspindo espinhos afiados.',
          element: 'crystal',
          dialogue: 'Hssss! A seiva da terra não pertence aos humanos!',
          avatarIcon: '🌱',
          currentIntent: {
            type: 'attack',
            value: 30,
            name: 'Picada de Espinho',
            description: 'Dispara farpas vegetais causando 12 de dano.'
          }
        }
      },
      {
        floorNumber: 2,
        name: 'A Trilha da Fera Corrompida',
        description: 'Um javali de cerdas de ferro escavou tocas nas raízes da floresta.',
        floorRewardGems: 25,
        floorRewardXp: 40,
        floorRewardCoins: 30,
        chestChance: 0.35,
        monster: {
          id: 'm-espinhos-javali',
          name: 'Javali de Cerdas Férreas',
          title: 'Besta Enfurecida (Ardiloso, E)',
          stage: 2,
          powerLevel: 'E',
          beingForm: 'Monstro',
          beingPower: 'Não-usuário',
          dimension: 'humana',
          group: 'Monstros da Floresta',
          maxHp: 1600,
          hp: 1600,
          baseDamage: 44,
          agility: 86,
          actionGauge: 0,
          floorRole: 'strong',
          roleLabel: 'Inimigo Forte',
          loreDescription: 'Uma fera agressiva cuja couraça foi endurecida por minérios de basalto ingeridos nas encostas.',
          element: 'crystal',
          dialogue: 'GROOOU! *O javali arranha a terra com as patas dianteiras pronto para a investida!*',
          avatarIcon: '🐗',
          currentIntent: {
            type: 'heavy_attack',
            value: 58,
            name: 'Investida Destruidora',
            description: 'Corre em linha reta desferindo 26 de dano de impacto.'
          }
        }
      },
      {
        floorNumber: 3,
        name: 'O Acampamento do Desertor',
        description: 'Silas, o Patrulheiro Traidor, comanda emboscadas a caravanas de suprimentos.',
        floorRewardGems: 40,
        floorRewardXp: 50,
        floorRewardCoins: 45,
        chestChance: 1.0,
        monster: {
          id: 'm-boss-silas-espinhos',
          name: 'Silas, o Patrulheiro Traidor',
          title: 'Ex-Guardião de Aethelgard (Ardiloso, E)',
          stage: 3,
          powerLevel: 'E',
          beingForm: 'Humanoide',
          beingPower: 'Manipulador',
          dimension: 'humana',
          group: 'Desertores de Aethelgard',
          maxHp: 2800,
          hp: 2800,
          baseDamage: 58,
          agility: 88,
          actionGauge: 0,
          floorRole: 'boss',
          roleLabel: 'Chefe de Masmorra',
          loreDescription: 'Desertou dos Guardiões após a quebra dos tratados de mana. Utiliza bestas envenenadas e truques ardilosos.',
          element: 'void',
          dialogue: 'Aethelgard não se importa com a fronteira. Seus nobres vão pagar por cada gota de mana roubada!',
          avatarIcon: '🏹',
          currentIntent: {
            type: 'heavy_attack',
            value: 85,
            name: 'Tiro de Besta Perfurante',
            description: 'Dispara um dardo encantado com veneno vegetal causando 36 de dano.'
          }
        }
      }
    ]
  },

  // 2. O Acampamento dos Ladrões da Fenda (Iniciante / Fácil: E a D)
  {
    id: 'dungeon-acampamento-ladroes',
    name: 'O Acampamento dos Ladrões da Fenda',
    subtitle: 'Colinas da Fenda Oriental — Nível Iniciante (3 Andares)',
    theme: 'Salteadores & Contrabando de Mana',
    location: 'Colinas da Fenda, Dimensão Humana',
    difficulty: 'iniciante',
    difficultyLabel: 'Iniciante (3 Andares)',
    bossRankDifficulty: 'D',
    recommendedRank: 'APRENDIZ',
    icon: '⛺',
    description: 'Um bando de contrabandistas de cristais de mana estabeleceu um posto avançado nas colinas para assaltar comboios da Academia de Magia do Oeste.',
    totalFloors: 3,
    completionReward: {
      gems: 110,
      xp: 160,
      guaranteedChestTier: 'apprentice',
      title: 'Pacificador das Colinas'
    },
    floors: [
      {
        floorNumber: 1,
        name: 'O Ponto de Vigia',
        description: 'Batedores ladinos escondem-se nas escarpas rochosas.',
        floorRewardGems: 20,
        floorRewardXp: 35,
        floorRewardCoins: 25,
        chestChance: 0.25,
        monster: {
          id: 'm-ladroes-batedor',
          name: 'Sentinela da Fenda',
          title: 'Batedor Furtivo (Comum, F)',
          stage: 1,
          powerLevel: 'F',
          beingForm: 'Humanoide',
          beingPower: 'Não-usuário',
          dimension: 'humana',
          group: 'Ladrões da Fenda',
          maxHp: 980,
          hp: 980,
          baseDamage: 34,
          agility: 85,
          actionGauge: 0,
          floorRole: 'initial',
          roleLabel: 'Inimigo Inicial',
          loreDescription: 'Vigia contratado com adagas curvas embebidas em óleo inflamável.',
          element: 'fire',
          dialogue: 'Alto lá, forasteiro! Suas gemas de mana pertencem à nossa guilda!',
          avatarIcon: '🗡️',
          currentIntent: {
            type: 'attack',
            value: 34,
            name: 'Golpe Sorrateiro',
            description: 'Apunhala com adaga curva desferindo 14 de dano.'
          }
        }
      },
      {
        floorNumber: 2,
        name: 'A Tenda de Transmutação',
        description: 'Um alquimista clandestino refina pós explosivos proibidos.',
        floorRewardGems: 30,
        floorRewardXp: 50,
        floorRewardCoins: 35,
        chestChance: 0.4,
        monster: {
          id: 'm-ladroes-alquimista',
          name: 'Alquimista Clandestino',
          title: 'Manipulador de Pólvora (Ardiloso, E)',
          stage: 2,
          powerLevel: 'E',
          beingForm: 'Humanoide',
          beingPower: 'Alquimista',
          dimension: 'humana',
          group: 'Ladrões da Fenda',
          maxHp: 1850,
          hp: 1850,
          baseDamage: 48,
          agility: 88,
          actionGauge: 0,
          floorRole: 'strong',
          roleLabel: 'Inimigo Forte',
          loreDescription: 'Expulso da Academia por experiências perigosas com enxofre e éter instável.',
          element: 'fire',
          dialogue: 'Veja o que acontece quando a ciência não se submete à censura dos mestres!',
          avatarIcon: '🧪',
          currentIntent: {
            type: 'attack',
            value: 62,
            name: 'Frasco de Fogo Grego',
            description: 'Arremessa um frasco explosivo causando 22 de dano em chamas.'
          }
        }
      },
      {
        floorNumber: 3,
        name: 'O Pavilhão Central',
        description: 'Bóris Punho de Ferro, o líder dos contrabandistas, guarda os cofres saqueados.',
        floorRewardGems: 60,
        floorRewardXp: 75,
        floorRewardCoins: 60,
        chestChance: 1.0,
        monster: {
          id: 'm-boss-boris-ladroes',
          name: 'Bóris Punho de Ferro',
          title: 'Líder dos Contrabandistas (Forte, D)',
          stage: 3,
          powerLevel: 'D',
          beingForm: 'Humanoide',
          beingPower: 'Manipulador',
          dimension: 'humana',
          group: 'Ladrões da Fenda',
          maxHp: 3200,
          hp: 3200,
          baseDamage: 64,
          agility: 90,
          actionGauge: 0,
          floorRole: 'boss',
          roleLabel: 'Chefe de Masmorra',
          loreDescription: 'Veterano mercenário com manoplas de ferro forjadas com runas de aceleração de impacto.',
          element: 'crystal',
          dialogue: 'Você cruzou o território errado, mago. Minhas manoplas quebram barreiras mágicas como vidro!',
          avatarIcon: '🥊',
          currentIntent: {
            type: 'heavy_attack',
            value: 95,
            name: 'Impacto Sísmico de Ferro',
            description: 'Desfere um murro colossal no chão causando 50 de dano contundente.'
          }
        }
      }
    ]
  },

  // 3. A Cripta do Rio Subterrâneo (Fácil: E a D+)
  {
    id: 'dungeon-cripta-subterranea',
    name: 'A Cripta do Rio Subterrâneo',
    subtitle: 'Aquedutos Subterrâneos de Eldoria — Nível Fácil (3 Andares)',
    theme: 'Água Profunda & Espectros Marinhos',
    location: 'Aquedutos de Eldoria, Dimensão Humana',
    difficulty: 'facil',
    difficultyLabel: 'Fácil (3 Andares)',
    bossRankDifficulty: 'D',
    recommendedRank: 'APRENDIZ',
    icon: '🌊',
    description: 'Túneis de pedra inundados sob a cidade capital onde correntes mágicas de água sofreram contaminação necromântica.',
    totalFloors: 3,
    unlockRequirement: {
      minClearedDungeons: 1,
      description: 'Vença pelo menos 1 aventura anterior para obter a chave das catacumbas.'
    },
    completionReward: {
      gems: 140,
      xp: 220,
      guaranteedChestTier: 'apprentice',
      title: 'Purificador das Águas'
    },
    floors: [
      {
        floorNumber: 1,
        name: 'As Galerias Alagadas',
        description: 'Serpentes de água doce contaminadas por miasma tóxico nadam nas correntes.',
        floorRewardGems: 30,
        floorRewardXp: 50,
        floorRewardCoins: 30,
        chestChance: 0.3,
        monster: {
          id: 'm-cripta-serpente',
          name: 'Serpente Fluvial Tóxica',
          title: 'Réptil Aquático (Ardiloso, E)',
          stage: 1,
          powerLevel: 'E',
          beingForm: 'Monstro',
          beingPower: 'Não-usuário',
          dimension: 'humana',
          group: 'Fauna dos Aquedutos',
          maxHp: 1800,
          hp: 1800,
          baseDamage: 40,
          agility: 88,
          actionGauge: 0,
          floorRole: 'initial',
          roleLabel: 'Inimigo Inicial',
          loreDescription: 'Predador anfíbio que se oculta sob as águas escuras das canalizações ancestrais.',
          element: 'dark',
          dialogue: 'Sssss... Intrusos em nosso ninho aquático!',
          avatarIcon: '🐍',
          currentIntent: {
            type: 'attack',
            value: 40,
            name: 'Bote Venenoso',
            description: 'Salta da água desferindo 20 de dano com dentes venenosos.'
          }
        }
      },
      {
        floorNumber: 2,
        name: 'A Eclusa Antiga',
        description: 'Enguias carregadas de centelhas elétricas rondam as comportas de ferro.',
        floorRewardGems: 40,
        floorRewardXp: 70,
        floorRewardCoins: 40,
        chestChance: 0.4,
        monster: {
          id: 'm-cripta-enguia',
          name: 'Enguia Voltaica dos Canais',
          title: 'Monstro Bioelétrico (Ardiloso, E)',
          stage: 2,
          powerLevel: 'E',
          beingForm: 'Monstro',
          beingPower: 'Criador',
          dimension: 'humana',
          group: 'Fauna dos Aquedutos',
          maxHp: 3200,
          hp: 3200,
          baseDamage: 55,
          agility: 92,
          actionGauge: 0,
          floorRole: 'strong',
          roleLabel: 'Inimigo Forte',
          loreDescription: 'Acumula mana aquática nos órgãos eletrogênicos, disparando relâmpagos de alta voltagem.',
          element: 'crystal',
          dialogue: '*Zzzzt! Centelhas azuis crepitam na água à sua volta!*',
          avatarIcon: '⚡',
          currentIntent: {
            type: 'attack',
            value: 72,
            name: 'Descarga Voltaica',
            description: 'Libera pulso elétrico na água causando 24 de dano.'
          }
        }
      },
      {
        floorNumber: 3,
        name: 'A Câmara do Espelho D’Água',
        description: 'A Náiade Corrompida guarda o núcleo de canalização dos aquedutos.',
        floorRewardGems: 70,
        floorRewardXp: 100,
        floorRewardCoins: 70,
        chestChance: 1.0,
        monster: {
          id: 'm-boss-naiade-corrompida',
          name: 'Náiade das Águas Amargas',
          title: 'Espírito Fluvial Afogado (Forte, D)',
          stage: 3,
          powerLevel: 'D',
          beingForm: 'Humanoide',
          beingPower: 'Mago',
          dimension: 'espiritual',
          group: 'Espíritos da Água',
          maxHp: 5600,
          hp: 5600,
          baseDamage: 75,
          agility: 92,
          actionGauge: 0,
          floorRole: 'boss',
          roleLabel: 'Chefe de Masmorra',
          loreDescription: 'Espírito elemental protetor da fonte de Eldoria que enlouqueceu após séculos de rejeitos alquímicos.',
          element: 'dark',
          dialogue: 'Afoguem-se nas lágrimas do rio que sua cidade envenenou!',
          avatarIcon: '🧜‍♀️',
          currentIntent: {
            type: 'heavy_attack',
            value: 110,
            name: 'Vórtice Afogador',
            description: 'Invoca um turbilhão esmagador causando 55 de dano de água gélida.'
          }
        }
      }
    ]
  },

  // 4. A Ravina dos Ogros da Rocha (Médio: D a C)
  {
    id: 'dungeon-ravina-ogros',
    name: 'A Ravina dos Ogros da Rocha',
    subtitle: 'Desfiladeiro de Basalto — Nível Médio (4 Andares)',
    theme: 'Terra, Rochas & Força Bruta',
    location: 'Desfiladeiro de Basalto, Dimensão Humana',
    difficulty: 'medio',
    difficultyLabel: 'Médio (4 Andares)',
    bossRankDifficulty: 'C',
    recommendedRank: 'COMPLETO',
    icon: '🗿',
    description: 'Um cânion íngreme dominado por um clã de ogros de basalto que bloqueiam a passagem para as cidades do leste.',
    totalFloors: 4,
    unlockRequirement: {
      minClearedDungeons: 2,
      description: 'Vença pelo menos 2 aventuras para obter resistência contra impactos sísmicos.'
    },
    completionReward: {
      gems: 200,
      xp: 350,
      guaranteedChestTier: 'noble',
      title: 'Quebrador de Basalto'
    },
    floors: [
      {
        floorNumber: 1,
        name: 'A Fenda de Guarda',
        description: 'Batedores ogros patrulham as bordas da ravina arremessando calhaus.',
        floorRewardGems: 35,
        floorRewardXp: 60,
        floorRewardCoins: 35,
        chestChance: 0.3,
        monster: {
          id: 'm-ogro-batedor',
          name: 'Ogro Batedor de Granito',
          title: 'Guerreiro de Rocha (Ardiloso, E)',
          stage: 1,
          powerLevel: 'E',
          beingForm: 'Humanoide',
          beingPower: 'Criador',
          dimension: 'humana',
          group: 'Clã da Rocha',
          maxHp: 3200,
          hp: 3200,
          baseDamage: 52,
          agility: 85,
          actionGauge: 0,
          floorRole: 'initial',
          roleLabel: 'Inimigo Inicial',
          loreDescription: 'Ogro jovem cuja pele já exibe placas de rocha ígnea enrijecida.',
          element: 'crystal',
          dialogue: 'Humanos frágeis não passam da rocha sagrada!',
          avatarIcon: '🧌',
          currentIntent: {
            type: 'attack',
            value: 52,
            name: 'Pancada com Bastão de Pedra',
            description: 'Golpeia com tronco petrificado causando 24 de dano.'
          }
        }
      },
      {
        floorNumber: 2,
        name: 'O Terraço das Pedras Voadoras',
        description: 'Artilharia bruta com pedregulhos gigantes arremessados do alto dos penhascos.',
        floorRewardGems: 45,
        floorRewardXp: 80,
        floorRewardCoins: 45,
        chestChance: 0.4,
        monster: {
          id: 'm-ogro-arremessador',
          name: 'Arremessador Tectônico',
          title: 'Artilheiro do Clã (Forte, D)',
          stage: 2,
          powerLevel: 'D',
          beingForm: 'Humanoide',
          beingPower: 'Manipulador',
          dimension: 'humana',
          group: 'Clã da Rocha',
          maxHp: 5600,
          hp: 5600,
          baseDamage: 70,
          agility: 88,
          actionGauge: 0,
          floorRole: 'strong',
          roleLabel: 'Inimigo Forte',
          loreDescription: 'Ergue monólitos de meia tonelada usando manipulação de peso terrestre.',
          element: 'crystal',
          dialogue: 'GRRR! Cai pedra em cima de mago petulante!',
          avatarIcon: '🪨',
          currentIntent: {
            type: 'heavy_attack',
            value: 90,
            name: 'Arremesso de Monólito',
            description: 'Lança rocha descomunal desferindo 52 de dano esmagador.'
          }
        }
      },
      {
        floorNumber: 3,
        name: 'A Forja dos Martelos',
        description: 'Grak, o Destruidor de Muralhas, comanda a linha de elite com seu martelo titânico.',
        floorRewardGems: 55,
        floorRewardXp: 100,
        floorRewardCoins: 55,
        chestChance: 0.5,
        monster: {
          id: 'm-grak-destruidor',
          name: 'Grak, o Destruidor de Muralhas',
          title: 'Campeão dos Ogros (Forte, D)',
          stage: 3,
          powerLevel: 'D',
          beingForm: 'Humanoide',
          beingPower: 'Criador',
          dimension: 'humana',
          group: 'Clã da Rocha',
          maxHp: 8800,
          hp: 8800,
          baseDamage: 90,
          agility: 90,
          actionGauge: 0,
          floorRole: 'strong',
          roleLabel: 'Campeão de Elite',
          loreDescription: 'Veterano temido que demoliu fortificações imperiais com marreta de obsidiana maciça.',
          element: 'crystal',
          dialogue: 'Eu derrubei a muralha de Aethelgard. Você não vai durar dois golpes!',
          avatarIcon: '🔨',
          currentIntent: {
            type: 'heavy_attack',
            value: 120,
            name: 'Marretada Sísmica',
            description: 'Causa 62 de dano estilhaçando armaduras com choque tectônico.'
          }
        }
      },
      {
        floorNumber: 4,
        name: 'O Trono de Magma Petrificado',
        description: 'Gor’thak, o Patriarca Tectônico, repousa no trono esculpido no coração do basalto.',
        floorRewardGems: 85,
        floorRewardXp: 150,
        floorRewardCoins: 85,
        chestChance: 1.0,
        monster: {
          id: 'm-boss-gorthak-patriarca',
          name: 'Gor’thak, o Patriarca Tectônico',
          title: 'Monarca da Rocha Ancestral (Profissional, C)',
          stage: 4,
          powerLevel: 'C',
          beingForm: 'Humanoide',
          beingPower: 'Manipulador',
          dimension: 'humana',
          group: 'Clã da Rocha',
          maxHp: 15000,
          hp: 15000,
          baseDamage: 120,
          agility: 94,
          actionGauge: 0,
          floorRole: 'boss',
          roleLabel: 'Chefe de Masmorra',
          loreDescription: 'Patriarca milenar que fundiu seu coração a um núcleo de terra viva. Seus passos provocam tremores de terra.',
          element: 'crystal',
          dialogue: 'As montanhas estiveram aqui antes dos homens. As montanhas estarão aqui quando vocês virarem pó!',
          avatarIcon: '👑',
          currentIntent: {
            type: 'heavy_attack',
            value: 170,
            name: 'Fissura Cataclísmica',
            description: 'Abre fenda no solo rochoso desferindo 90 de dano devastador.'
          }
        }
      }
    ]
  },

  // 5. O Refúgio da Aliança da Costa (Médio: C a B)
  {
    id: 'dungeon-refugio-costa',
    name: 'O Refúgio da Aliança da Costa',
    subtitle: 'Forte de Safira, Baía de Thalassor — Nível Médio (4 Andares)',
    theme: 'Tritões, Mar Profundo & Guardiões Marinhos',
    location: 'Forte de Safira, Dimensão Humana / Mar Profundo',
    difficulty: 'medio',
    difficultyLabel: 'Médio (4 Andares)',
    bossRankDifficulty: 'B',
    recommendedRank: 'COMPLETO',
    icon: '🔱',
    description: 'A fortaleza marítima da Aliança da Costa onde tritões nobres e magos de água protegem as relíquias de pérola contra invasores.',
    totalFloors: 4,
    unlockRequirement: {
      minClearedDungeons: 3,
      description: 'Vença pelo menos 3 aventuras para receber salvo-conduto marítimo.'
    },
    completionReward: {
      gems: 280,
      xp: 500,
      guaranteedChestTier: 'noble',
      title: 'Campeão das Marés de Safira'
    },
    floors: [
      {
        floorNumber: 1,
        name: 'As Muralhas de Coral',
        description: 'Soldados tritões empunhando tridentes de prata vigiam a entrada da fortaleza.',
        floorRewardGems: 45,
        floorRewardXp: 80,
        floorRewardCoins: 40,
        chestChance: 0.35,
        monster: {
          id: 'm-costa-soldado-tritao',
          name: 'Soldado Tritão da Aliança',
          title: 'Guarda da Costa (Forte, D)',
          stage: 1,
          powerLevel: 'D',
          beingForm: 'Humanoide',
          beingPower: 'Manipulador',
          dimension: 'humana',
          group: 'Aliança da Costa',
          maxHp: 3600,
          hp: 3600,
          baseDamage: 56,
          agility: 92,
          actionGauge: 0,
          floorRole: 'initial',
          roleLabel: 'Inimigo Inicial',
          loreDescription: 'Guerreiro anfíbio treinado no manejo de armas com pontas de safira canalizadoras de correnteza.',
          element: 'crystal',
          dialogue: 'O Forte de Safira não aceita invasores terrestres sem salvo-conduto!',
          avatarIcon: '🧜‍♂️',
          currentIntent: {
            type: 'attack',
            value: 56,
            name: 'Estocada de Tridente de Prata',
            description: 'Perfura com tridente de prata causando 36 de dano.'
          }
        }
      },
      {
        floorNumber: 2,
        name: 'O Pátio das Marés',
        description: 'Feiticeiras de água canalizam correntes frias para afastar intrusos.',
        floorRewardGems: 60,
        floorRewardXp: 110,
        floorRewardCoins: 55,
        chestChance: 0.45,
        monster: {
          id: 'm-costa-feiticeira-mares',
          name: 'Feiticeira das Marés de Safira',
          title: 'Maga Aquática (Forte, D)',
          stage: 2,
          powerLevel: 'D',
          beingForm: 'Humanoide',
          beingPower: 'Mago',
          dimension: 'humana',
          group: 'Aliança da Costa',
          maxHp: 6200,
          hp: 6200,
          baseDamage: 74,
          agility: 95,
          actionGauge: 0,
          floorRole: 'strong',
          roleLabel: 'Inimigo Forte',
          loreDescription: 'Erudita das marés que conjura jatos de água pressurizada capazes de cortar carapaças de aço.',
          element: 'crystal',
          dialogue: 'A água é maleável, mas sob pressão corta até o mais forte escudo!',
          avatarIcon: '💧',
          currentIntent: {
            type: 'attack',
            value: 96,
            name: 'Lâmina de Água Pressurizada',
            description: 'Dispara jato cortante causando 40 de dano hidrostático.'
          }
        }
      },
      {
        floorNumber: 3,
        name: 'O Fosso do Sentinela Abissal',
        description: 'Uma tartaruga quelônia gigante com couraça de safira guarda a antecâmara do comando.',
        floorRewardGems: 75,
        floorRewardXp: 140,
        floorRewardCoins: 70,
        chestChance: 0.55,
        monster: {
          id: 'm-costa-quelonio-safira',
          name: 'Sentinela Quelônio Blindado',
          title: 'Quimera dos Oceanos (Profissional, C)',
          stage: 3,
          powerLevel: 'C',
          beingForm: 'Monstro',
          beingPower: 'Criador',
          dimension: 'humana',
          group: 'Aliança da Costa',
          maxHp: 9800,
          hp: 9800,
          baseDamage: 95,
          agility: 90,
          actionGauge: 0,
          floorRole: 'strong',
          roleLabel: 'Defensor de Elite',
          loreDescription: 'Besta quimérica treinada pela guarnição de Thalassor com casca incrustada de cristais de gelo perene.',
          element: 'crystal',
          dialogue: '*UUUUUMPH! A enorme carapaça reflete a luz das tochas com brilho azul cobalto!*',
          avatarIcon: '🐢',
          currentIntent: {
            type: 'heavy_attack',
            value: 125,
            name: 'Impacto de Casco Titânico',
            description: 'Gira seu casco esmagador causando 75 de dano massivo.'
          }
        }
      },
      {
        floorNumber: 4,
        name: 'O Salão do Tridente Maior',
        description: 'O Comandante Thalassor da Costa testa pessoalmente o poder de quem ousa desafiar a Aliança.',
        floorRewardGems: 100,
        floorRewardXp: 200,
        floorRewardCoins: 100,
        chestChance: 1.0,
        monster: {
          id: 'm-boss-thalassor-comandante',
          name: 'Comandante Thalassor da Costa',
          title: 'General das Forças Marítimas (Especialista, B)',
          stage: 4,
          powerLevel: 'B',
          beingForm: 'Humanoide',
          beingPower: 'Mago',
          dimension: 'humana',
          group: 'Aliança da Costa',
          maxHp: 17000,
          hp: 17000,
          baseDamage: 130,
          agility: 102,
          actionGauge: 0,
          floorRole: 'boss',
          roleLabel: 'Chefe de Masmorra',
          loreDescription: 'Nobre tritão líder da Aliança da Costa e mestre lendário em combinar lanças de gelo com esferas tempestuosas.',
          element: 'crystal',
          dialogue: 'Mostre seu valor, mago do continente! As marés de Safira não recuam perante meros aprendizes!',
          avatarIcon: '🔱',
          currentIntent: {
            type: 'heavy_attack',
            value: 185,
            name: 'Tsunami de Safira Primordial',
            description: 'Conjura muralha de ondas congelantes causando 135 de dano de gelo.'
          }
        }
      }
    ]
  },

  // 6. O Bosque Proibido dos Elfos Ancestrais (Médio / Avançado: C+ a B+)
  {
    id: 'dungeon-bosque-elfico',
    name: 'O Bosque Proibido dos Elfos Ancestrais',
    subtitle: 'Floresta dos Murmúrios — Nível Médio-Avançado (4 Andares)',
    theme: 'Magia Élfica, Ar & Ilusões',
    location: 'Floresta dos Murmúrios, Dimensão Humana / Fronteira Espiritual',
    difficulty: 'medio',
    difficultyLabel: 'Médio-Avançado (4 Andares)',
    bossRankDifficulty: 'B',
    recommendedRank: 'COMPLETO',
    icon: '🧝',
    description: 'Santuário milenar dos elfos que mantêm fechados os portais para a Dimensão Espiritual. Apenas magos comprovados são aceitos nos rituais de vento.',
    totalFloors: 4,
    unlockRequirement: {
      minClearedDungeons: 4,
      description: 'Vença pelo menos 4 aventuras para demonstrar respeito às tradições élficas.'
    },
    completionReward: {
      gems: 350,
      xp: 650,
      guaranteedChestTier: 'noble',
      title: 'Amigo dos Elfos Ancestrais'
    },
    floors: [
      {
        floorNumber: 1,
        name: 'O Véu das Folhas Suspensas',
        description: 'Sentinelas com mantos camuflados vigiam os galhos mais altos.',
        floorRewardGems: 60,
        floorRewardXp: 100,
        floorRewardCoins: 50,
        chestChance: 0.35,
        monster: {
          id: 'm-elfos-sentinela-ar',
          name: 'Sentinela do Vento Élfico',
          title: 'Vigia Silvestre (Forte, D)',
          stage: 1,
          powerLevel: 'D',
          beingForm: 'Humanoide',
          beingPower: 'Manipulador',
          dimension: 'humana',
          group: 'Elfos Ancestrais',
          maxHp: 4200,
          hp: 4200,
          baseDamage: 62,
          agility: 96,
          actionGauge: 0,
          floorRole: 'initial',
          roleLabel: 'Inimigo Inicial',
          loreDescription: 'Elfo ágil capaz de saltar de copa em copa sem emitir um único ruído no solo.',
          element: 'crystal',
          dialogue: 'O vento nos avisa quando estranhos pisam nas folhas sagradas.',
          avatarIcon: '🍃',
          currentIntent: {
            type: 'attack',
            value: 62,
            name: 'Flecha Sibilante de Vento',
            description: 'Dispara flecha impulsionada por rajada causando 38 de dano.'
          }
        }
      },
      {
        floorNumber: 2,
        name: 'A Clareira dos Espelhos Esmeralda',
        description: 'Feiticeiros élficos projetam miragens para desorientar o senso de direção do invasor.',
        floorRewardGems: 75,
        floorRewardXp: 130,
        floorRewardCoins: 65,
        chestChance: 0.45,
        monster: {
          id: 'm-elfos-ilusionista',
          name: 'Ilusionista da Bruma Verde',
          title: 'Tecedor de Miragens (Profissional, C)',
          stage: 2,
          powerLevel: 'C',
          beingForm: 'Humanoide',
          beingPower: 'Mago',
          dimension: 'humana',
          group: 'Elfos Ancestrais',
          maxHp: 7500,
          hp: 7500,
          baseDamage: 82,
          agility: 98,
          actionGauge: 0,
          floorRole: 'strong',
          roleLabel: 'Inimigo Forte',
          loreDescription: 'Mestre na arte de dobrar raios de sol e bruma criando cópias ilusórias de combate.',
          element: 'crystal',
          dialogue: 'Seus olhos só veem o que o bosque permite enxergar.',
          avatarIcon: '🪞',
          currentIntent: {
            type: 'attack',
            value: 110,
            name: 'Rajada de Fótons Esmeralda',
            description: 'Lança feixe de luz mágica concentrada causando 55 de dano.'
          }
        }
      },
      {
        floorNumber: 3,
        name: 'O Círculo dos Menires Élficos',
        description: 'O Arquidruida da Árvore Primordial invoca raízes de retenção cósmica.',
        floorRewardGems: 95,
        floorRewardXp: 170,
        floorRewardCoins: 85,
        chestChance: 0.55,
        monster: {
          id: 'm-elfos-arquidruida',
          name: 'Arquidruida das Raízes Primordiais',
          title: 'Guardião do Teixo Ancestral (Profissional, C)',
          stage: 3,
          powerLevel: 'C',
          beingForm: 'Humanoide',
          beingPower: 'Criador',
          dimension: 'humana',
          group: 'Elfos Ancestrais',
          maxHp: 12000,
          hp: 12000,
          baseDamage: 105,
          agility: 96,
          actionGauge: 0,
          floorRole: 'strong',
          roleLabel: 'Guardião dos Menires',
          loreDescription: 'Canalizador telúrico de quatro séculos de idade ligado simbioticamente às raízes do Teixo Maior.',
          element: 'crystal',
          dialogue: 'O teixo absorveu magias de mil batalhas. Sua energia não me tocará!',
          avatarIcon: '🌿',
          currentIntent: {
            type: 'heavy_attack',
            value: 140,
            name: 'Espinhos da Árvore Mãe',
            description: 'Erompe raízes espinhosas do chão causando 85 de dano contínuo.'
          }
        }
      },
      {
        floorNumber: 4,
        name: 'O Pavilhão da Alta Sacerdotisa',
        description: 'A Alta Sacerdotisa Elenari dos Murmúrios avalia a pureza de espírito do desafiante.',
        floorRewardGems: 120,
        floorRewardXp: 250,
        floorRewardCoins: 120,
        chestChance: 1.0,
        monster: {
          id: 'm-boss-elenari-sacerdotisa',
          name: 'Alta Sacerdotisa Elenari dos Murmúrios',
          title: 'Senhora do Bosque Eterno (Especialista, B)',
          stage: 4,
          powerLevel: 'B',
          beingForm: 'Humanoide',
          beingPower: 'Mago',
          dimension: 'humana',
          group: 'Elfos Ancestrais',
          maxHp: 21000,
          hp: 21000,
          baseDamage: 140,
          agility: 104,
          actionGauge: 0,
          floorRole: 'boss',
          roleLabel: 'Chefe de Masmorra',
          loreDescription: 'Matriarca dos elfos que domina o sopro do ar puro e as bênçãos estelares da Dimensão Espiritual.',
          element: 'crystal',
          dialogue: 'Se você busca o poder primordial, primeiro prove que sua mente não se curvará ao caos!',
          avatarIcon: '👑',
          currentIntent: {
            type: 'heavy_attack',
            value: 200,
            name: 'Tempestade de Pétalas Astrais',
            description: 'Conjura ciclone de lâminas astrais causando 140 de dano mágico penetrante.'
          }
        }
      }
    ]
  },

  // 7. A Fenda dos Espectros Vingativos (Difícil: B a A)
  {
    id: 'dungeon-fenda-espectros',
    name: 'A Fenda dos Espectros Vingativos',
    subtitle: 'Deserto de Cinzas Etéreas — Nível Difícil (5 Andares)',
    theme: 'Almas Errantes, Fogo Fátuo & Julgamento',
    location: 'Deserto de Cinzas, Dimensão Espiritual',
    difficulty: 'dificil',
    difficultyLabel: 'Difícil (5 Andares)',
    bossRankDifficulty: 'A',
    recommendedRank: 'ESPECIALISTA',
    icon: '👻',
    description: 'Uma fissura dimensional que liga as ruínas terrenas ao Deserto de Cinzas da Dimensão Espiritual, onde almas aprisionadas buscam vingança.',
    totalFloors: 5,
    unlockRequirement: {
      minClearedDungeons: 5,
      requiredRank: 'ESPECIALISTA',
      description: 'Requer 5 aventuras vencidas e patente de Especialista para suportar a pressão ectoplásmica.'
    },
    completionReward: {
      gems: 500,
      xp: 1000,
      guaranteedChestTier: 'ancestral',
      title: 'Domador dos Espectros'
    },
    floors: [
      {
        floorNumber: 1,
        name: 'O Desfiladeiro de Ectoplasma',
        description: 'Vultos errantes de antigos soldados condenados vagueiam pelas cinzas.',
        floorRewardGems: 60,
        floorRewardXp: 120,
        floorRewardCoins: 50,
        chestChance: 0.3,
        monster: {
          id: 'm-espectro-errante',
          name: 'Espectro Errante de Cinzas',
          title: 'Alma Condenada (Profissional, C)',
          stage: 1,
          powerLevel: 'C',
          beingForm: 'Humanoide',
          beingPower: 'Não-usuário',
          dimension: 'espiritual',
          group: 'Espectros Vingativos',
          maxHp: 8000,
          hp: 8000,
          baseDamage: 88,
          agility: 96,
          actionGauge: 0,
          floorRole: 'initial',
          roleLabel: 'Inimigo Inicial',
          loreDescription: 'Fantasma de guerreiro cujo corpo foi calcinado nas guerras do Crepúsculo.',
          element: 'dark',
          dialogue: 'O frio da morte arde mais que qualquer brasa...',
          avatarIcon: '👤',
          currentIntent: {
            type: 'attack',
            value: 88,
            name: 'Toque Espectral Gélido',
            description: 'Drena calor vital causando 55 de dano de sombra.'
          }
        }
      },
      {
        floorNumber: 2,
        name: 'A Fogueira das Almas',
        description: 'Chamas azuis alimentadas por memórias perdidas crepitam sem cessar.',
        floorRewardGems: 80,
        floorRewardXp: 150,
        floorRewardCoins: 65,
        chestChance: 0.4,
        monster: {
          id: 'm-espectro-chamas-azuis',
          name: 'Aparição de Fogo Fátuo',
          title: 'Entidade de Chamas Etéreas (Profissional, C)',
          stage: 2,
          powerLevel: 'C',
          beingForm: 'Monstro',
          beingPower: 'Mago',
          dimension: 'espiritual',
          group: 'Espectros Vingativos',
          maxHp: 13500,
          hp: 13500,
          baseDamage: 110,
          agility: 98,
          actionGauge: 0,
          floorRole: 'strong',
          roleLabel: 'Inimigo Forte',
          loreDescription: 'Labareda viva formada pela fusão de centenas de espíritos incinerados.',
          element: 'fire',
          dialogue: 'Queime conosco na eternidade cinzenta!',
          avatarIcon: '🔥',
          currentIntent: {
            type: 'attack',
            value: 145,
            name: 'Labareda Ectoplásmica',
            description: 'Causa 60 de dano com labareda que ignora armaduras físicas.'
          }
        }
      },
      {
        floorNumber: 3,
        name: 'O Campo de Batalha Espectral',
        description: 'Bia Noir, a Caçadora de Fantasmas, confronta quem perturbar o sono dos mortos.',
        floorRewardGems: 100,
        floorRewardXp: 200,
        floorRewardCoins: 85,
        chestChance: 0.5,
        monster: {
          id: 'm-bia-noir-cacadora',
          name: 'Bia Noir, a Caçadora de Fantasmas',
          title: 'Exorcista da Ordem do Crepúsculo (Especialista, B)',
          stage: 3,
          powerLevel: 'B',
          beingForm: 'Humanoide',
          beingPower: 'Manipulador',
          dimension: 'humana',
          group: 'Ordem do Crepúsculo',
          maxHp: 22000,
          hp: 22000,
          baseDamage: 135,
          agility: 102,
          actionGauge: 0,
          floorRole: 'strong',
          roleLabel: 'Exorcista de Elite',
          loreDescription: 'Famosa exorcista armada com correntes espectrais que aprisionam demônios e magos rebeldes.',
          element: 'dark',
          dialogue: 'Você não tem noção do que está acordando nestas cinzas. Eu vou selar sua alma antes que o pior aconteça!',
          avatarIcon: '⛓️',
          currentIntent: {
            type: 'heavy_attack',
            value: 180,
            name: 'Correntes de Aprisionamento Etéreo',
            description: 'Arremessa correntes arcanas causando 125 de dano e retardando ações.'
          }
        }
      },
      {
        floorNumber: 4,
        name: 'O Túmulo do Ceifador Negro',
        description: 'O Ceifador das Almas Perdidas ergue sua foice de necrose.',
        floorRewardGems: 120,
        floorRewardXp: 240,
        floorRewardCoins: 100,
        chestChance: 0.6,
        monster: {
          id: 'm-ceifador-almas',
          name: 'Ceifador das Almas Perdidas',
          title: 'Executor Espiritual (Especialista, B)',
          stage: 4,
          powerLevel: 'B',
          beingForm: 'Monstro',
          beingPower: 'Criador',
          dimension: 'espiritual',
          group: 'Espectros Vingativos',
          maxHp: 35000,
          hp: 35000,
          baseDamage: 170,
          agility: 104,
          actionGauge: 0,
          floorRole: 'strong',
          roleLabel: 'Guardião do Sepulcro',
          loreDescription: 'Monstro espectral gerado pelo ressentimento coletivo das almas não sepultadas.',
          element: 'dark',
          dialogue: 'A colheita nunca acaba... Sua alma alimentará a foice!',
          avatarIcon: '☠️',
          currentIntent: {
            type: 'heavy_attack',
            value: 230,
            name: 'Golpe de Foice Necrótica',
            description: 'Causa 138 de dano decepando fluxos vitais do adversário.'
          }
        }
      },
      {
        floorNumber: 5,
        name: 'O Purgatório das Sombras Sagradas',
        description: 'O Arauto do Purgatório Espiritual julga o direito do desafiante de existir em ambas as dimensões.',
        floorRewardGems: 140,
        floorRewardXp: 290,
        floorRewardCoins: 140,
        chestChance: 1.0,
        monster: {
          id: 'm-boss-arauto-purgatorio',
          name: 'O Arauto do Purgatório Espiritual',
          title: 'Juiz dos Desalmados (Mestre, A)',
          stage: 5,
          powerLevel: 'A',
          beingForm: 'Humanoide',
          beingPower: 'Mago',
          dimension: 'espiritual',
          group: 'Espectros Vingativos',
          maxHp: 58000,
          hp: 58000,
          baseDamage: 225,
          agility: 108,
          actionGauge: 0,
          floorRole: 'boss',
          roleLabel: 'Chefe de Masmorra',
          loreDescription: 'Espírito superior que recebeu poderes de tribunal para expurgar invasores com chamas de sombra e luz.',
          element: 'dark',
          dialogue: 'Pesarão na balança sua carne e sua mana. Apenas quem transcender sairá vivo daqui!',
          avatarIcon: '⚖️',
          currentIntent: {
            type: 'heavy_attack',
            value: 320,
            name: 'Sentença da Fogueira Sombria',
            description: 'Desaba julgamento espectral causando 200 de dano massivo de sombra pura.'
          }
        }
      }
    ]
  },

  // 8. O Laboratório Proibido de Kairo Sensen (Difícil / Expert: A a A+)
  {
    id: 'dungeon-laboratorio-kairo',
    name: 'O Laboratório Proibido de Kairo Sensen',
    subtitle: 'Subsolos Ocultos da Academia Oeste — Nível Difícil/Expert (5 Andares)',
    theme: 'Transmutação, Quimeras & Ciência Arcana Proibida',
    location: 'Subsolos da Academia de Magia do Oeste, Dimensão Humana / Vazio',
    difficulty: 'dificil',
    difficultyLabel: 'Difícil/Expert (5 Andares)',
    bossRankDifficulty: 'A+',
    recommendedRank: 'MESTRE',
    icon: '⚗️',
    description: 'As instalações subterrâneas secretas onde Kairo Sensen conduziu experimentos de fusão de seres vivos com mana do Vazio desafiando as leis cósmicas.',
    totalFloors: 5,
    unlockRequirement: {
      minClearedDungeons: 6,
      requiredRank: 'MESTRE',
      description: 'Requer 6 aventuras vencidas e patente de Mestre para romper as runas de isolamento alquímico.'
    },
    completionReward: {
      gems: 800,
      xp: 1800,
      guaranteedChestTier: 'ancestral',
      title: 'Desafiador da Ciência Proibida'
    },
    floors: [
      {
        floorNumber: 1,
        name: 'O Tanque de Quimeras Primitivas',
        description: 'Tubos de vidro quebrados vazam líquido amniótico de homúnculos mutantes.',
        floorRewardGems: 100,
        floorRewardXp: 250,
        floorRewardCoins: 70,
        chestChance: 0.35,
        monster: {
          id: 'm-kairo-homunculo',
          name: 'Homúnculo Transmutado de Quimera',
          title: 'Abominação Biológica (Especialista, B)',
          stage: 1,
          powerLevel: 'B',
          beingForm: 'Monstro',
          beingPower: 'Alquimista',
          dimension: 'humana',
          group: 'Experimentos de Kairo',
          maxHp: 9500,
          hp: 9500,
          baseDamage: 98,
          agility: 100,
          actionGauge: 0,
          floorRole: 'initial',
          roleLabel: 'Inimigo Inicial',
          loreDescription: 'Criatura sintética combinando órgãos de répteis com núcleos de mana cristalina.',
          element: 'void',
          dialogue: 'Glub... Pai... Dor... Eliminar intrusos!',
          avatarIcon: '🧬',
          currentIntent: {
            type: 'attack',
            value: 98,
            name: 'Garras Ácidas Sintéticas',
            description: 'Rasga com garras embebidas em ácido transmutante causando 85 de dano.'
          }
        }
      },
      {
        floorNumber: 2,
        name: 'A Oficina de Autômatos de Éter',
        description: 'Construtos metálicos movidos por baterias de mana negra marcham em defesa do setor.',
        floorRewardGems: 130,
        floorRewardXp: 320,
        floorRewardCoins: 90,
        chestChance: 0.45,
        monster: {
          id: 'm-kairo-automato',
          name: 'Guardião Mecânico de Mana Negra',
          title: 'Autômato de Aço Arcano (Especialista, B)',
          stage: 2,
          powerLevel: 'B',
          beingForm: 'Monstro',
          beingPower: 'Criador',
          dimension: 'humana',
          group: 'Experimentos de Kairo',
          maxHp: 16000,
          hp: 16000,
          baseDamage: 125,
          agility: 102,
          actionGauge: 0,
          floorRole: 'strong',
          roleLabel: 'Inimigo Forte',
          loreDescription: 'Forjado em ligas metálicas resistentes a magias de calor e impulsionado por pistões arcanos.',
          element: 'crystal',
          dialogue: '*BIP-CLANG! Protocolo de segurança ativado. Intruso detectado para extermínio.*',
          avatarIcon: '🤖',
          currentIntent: {
            type: 'heavy_attack',
            value: 165,
            name: 'Broca de Perfuração Arcana',
            description: 'Dispara broca de alta rotação causando 135 de dano de perfuração.'
          }
        }
      },
      {
        floorNumber: 3,
        name: 'O Viveiro da Besta Trimorfa',
        description: 'Uma quimera alada gigante que combina partes de leão, serpente e gárgula de basalto.',
        floorRewardGems: 160,
        floorRewardXp: 400,
        floorRewardCoins: 110,
        chestChance: 0.55,
        monster: {
          id: 'm-kairo-quimera-trimorfa',
          name: 'Quimera Alquímica Trimorfa',
          title: 'Predador Perfeito (Mestre, A)',
          stage: 3,
          powerLevel: 'A',
          beingForm: 'Monstro',
          beingPower: 'Criador',
          dimension: 'vazio',
          group: 'Experimentos de Kairo',
          maxHp: 26000,
          hp: 26000,
          baseDamage: 155,
          agility: 106,
          actionGauge: 0,
          floorRole: 'strong',
          roleLabel: 'Predador Apex',
          loreDescription: 'O ápice da engenharia biológica de Kairo: asas de morcego cósmico e três cabeças independentes.',
          element: 'chaos',
          dialogue: 'ROOOAAAR! *As três cabeças rugem simultaneamente cuspindo chamas e névoa gravitacional!*',
          avatarIcon: '🐉',
          currentIntent: {
            type: 'heavy_attack',
            value: 210,
            name: 'Tríplice Sopro Elemental',
            description: 'Expele fogo, gelo e vazio causando 195 de dano catastrófico.'
          }
        }
      },
      {
        floorNumber: 4,
        name: 'A Arena de Testes de Combate',
        description: 'Kohn Zencard, o Duelista de Mana, bloqueia o acesso à câmara principal de Kairo.',
        floorRewardGems: 200,
        floorRewardXp: 500,
        floorRewardCoins: 140,
        chestChance: 0.7,
        monster: {
          id: 'm-kohn-zencard-duelista',
          name: 'Kohn Zencard, o Duelista de Mana',
          title: 'Prodígio das Artes de Combate (Mestre, A)',
          stage: 4,
          powerLevel: 'A',
          beingForm: 'Humanoide',
          beingPower: 'Manipulador',
          dimension: 'humana',
          group: 'Círculo Íntimo de Kairo',
          maxHp: 40000,
          hp: 40000,
          baseDamage: 190,
          agility: 112,
          actionGauge: 0,
          floorRole: 'strong',
          roleLabel: 'Guardião de Elite',
          loreDescription: 'Duelista genial capaz de rebater feitiços de volta ao conjurador utilizando lâminas sintonizadas.',
          element: 'void',
          dialogue: 'Você chegou longe, mas suas combinações de cartas não têm a velocidade nem a precisão do meu estilo!',
          avatarIcon: '⚔️',
          currentIntent: {
            type: 'heavy_attack',
            value: 260,
            name: 'Dança das Mil Lâminas Etéreas',
            description: 'Executa investida em altíssima velocidade causando 215 de dano lacerante.'
          }
        }
      },
      {
        floorNumber: 5,
        name: 'O Sanctum da Singularidade Biológica',
        description: 'Kairo Sensen aguarda diante do núcleo de transmutação universal.',
        floorRewardGems: 250,
        floorRewardXp: 650,
        floorRewardCoins: 200,
        chestChance: 1.0,
        monster: {
          id: 'm-boss-kairo-sensen-master',
          name: 'Kairo Sensen, o Grão-Mestre das Mutações',
          title: 'Gênio Herege da Alquimia (Grande Mestre, A+)',
          stage: 5,
          powerLevel: 'A+',
          beingForm: 'Humanoide',
          beingPower: 'Alquimista',
          dimension: 'humana',
          group: 'Líderes Arcanos',
          maxHp: 68000,
          hp: 68000,
          baseDamage: 260,
          agility: 114,
          actionGauge: 0,
          floorRole: 'boss',
          roleLabel: 'Chefe de Masmorra',
          loreDescription: 'Alquimista supremo que desafiou os deuses ao demonstrar que a vida biológica pode ser reprogramada com a fórmula de Joker.',
          element: 'void',
          dialogue: 'Os Guardiões chamam minha ciência de heresia. Eu chamo de evolução inescapável. Venha contemplar o futuro!',
          avatarIcon: '🧙‍♂️',
          currentIntent: {
            type: 'heavy_attack',
            value: 370,
            name: 'Transmutação da Matéria Primordial',
            description: 'Reescreve a estrutura molecular do alvo causando 315 de dano devastador!'
          }
        }
      }
    ]
  },

  // 9. O Vórtice do Vazio Abissal (Expert: A+ a S)
  {
    id: 'dungeon-vortice-vazio',
    name: 'O Vórtice do Vazio Abissal',
    subtitle: 'Olho do Abismo Cósmico — Nível Expert (5 Andares)',
    theme: 'Gravidade, Singularidade & Matéria Escura',
    location: 'Olho do Abismo, Dimensão Vazio',
    difficulty: 'expert',
    difficultyLabel: 'Expert (5 Andares)',
    bossRankDifficulty: 'S',
    recommendedRank: 'GRANDE_MESTRE',
    icon: '🕳️',
    description: 'O epicentro do colapso dimensional na Dimensão Vazio, onde entidades primordiais se alimentam de realidades inteiras.',
    totalFloors: 5,
    unlockRequirement: {
      minClearedDungeons: 8,
      requiredRank: 'GRANDE_MESTRE',
      description: 'Requer 8 aventuras vencidas e patente de Grande Mestre para não ser desintegrado pela gravidade cósmica.'
    },
    completionReward: {
      gems: 1500,
      xp: 3500,
      guaranteedChestTier: 'ancestral',
      title: 'Aniquilador do Vazio Cósmico'
    },
    floors: [
      {
        floorNumber: 1,
        name: 'O Horizonte de Eventos',
        description: 'Tentáculos de matéria escura emergem de fendas na realidade.',
        floorRewardGems: 180,
        floorRewardXp: 450,
        floorRewardCoins: 120,
        chestChance: 0.35,
        monster: {
          id: 'm-vazio-tentaculo',
          name: 'Tentáculo das Sombras Abissais',
          title: 'Extensão Cósmica (Mestre, A)',
          stage: 1,
          powerLevel: 'A',
          beingForm: 'Monstro',
          beingPower: 'Criador',
          dimension: 'vazio',
          group: 'Filhos do Vazio',
          maxHp: 24000,
          hp: 24000,
          baseDamage: 145,
          agility: 106,
          actionGauge: 0,
          floorRole: 'initial',
          roleLabel: 'Inimigo Inicial',
          loreDescription: 'Membro titânico de uma entidade adormecida nas profundezas do vácuo absoluto.',
          element: 'void',
          dialogue: '*O espaço se distorce num ruído ensurdecedor de vácuo!*',
          avatarIcon: '🐙',
          currentIntent: {
            type: 'attack',
            value: 145,
            name: 'Constrição Gravitacional',
            description: 'Esmaga o alvo em pressão gravitacional causando 130 de dano.'
          }
        }
      },
      {
        floorNumber: 2,
        name: 'O Eclipse das Estrelas Mortas',
        description: 'Arautos encapuzados flutuam sobre plataformas de antimatéria.',
        floorRewardGems: 220,
        floorRewardXp: 550,
        floorRewardCoins: 150,
        chestChance: 0.45,
        monster: {
          id: 'm-vazio-arauto-eclipse',
          name: 'Arauto do Eclipse Cósmico',
          title: 'Cultista do Vácuo (Mestre, A)',
          stage: 2,
          powerLevel: 'A',
          beingForm: 'Humanoide',
          beingPower: 'Mago',
          dimension: 'vazio',
          group: 'Filhos do Vazio',
          maxHp: 42000,
          hp: 42000,
          baseDamage: 190,
          agility: 108,
          actionGauge: 0,
          floorRole: 'strong',
          roleLabel: 'Inimigo Forte',
          loreDescription: 'Sacerdote que trocou sua carne mortal por pura energia de antimatéria.',
          element: 'void',
          dialogue: 'A luz de suas estrelas já se apagou. Você apenas se recusa a aceitar.',
          avatarIcon: '🌘',
          currentIntent: {
            type: 'attack',
            value: 250,
            name: 'Raio de Antimatéria',
            description: 'Dispara raio de antimatéria causando 140 de dano corrosivo dimensional.'
          }
        }
      },
      {
        floorNumber: 3,
        name: 'A Sala das Singularidades Ópticas',
        description: 'Um Observador Cósmico vigia o tecido do tempo com múltiplos olhos sem pálpebras.',
        floorRewardGems: 280,
        floorRewardXp: 700,
        floorRewardCoins: 190,
        chestChance: 0.55,
        monster: {
          id: 'm-vazio-observador-singularidade',
          name: 'Observador de Singularidades',
          title: 'Olho Ancestral do Caos (Grande Mestre, A+)',
          stage: 3,
          powerLevel: 'A+',
          beingForm: 'Monstro',
          beingPower: 'Manipulador',
          dimension: 'vazio',
          group: 'Filhos do Vazio',
          maxHp: 72000,
          hp: 72000,
          baseDamage: 250,
          agility: 112,
          actionGauge: 0,
          floorRole: 'strong',
          roleLabel: 'Entidade de Elite',
          loreDescription: 'Ser colossal semelhante aos olhos cósmicos da Sombra que distorce a gravidade ao redor.',
          element: 'void',
          dialogue: 'Eu assisto aos futuros em que você perde. Em todos eles você sucumbe.',
          avatarIcon: '👁️',
          currentIntent: {
            type: 'heavy_attack',
            value: 330,
            name: 'Olhar de Singularidade Temporal',
            description: 'Desacelera a percepção e desfere 310 de dano mental absoluto.'
          }
        }
      },
      {
        floorNumber: 4,
        name: 'A Vanguarda do Nada',
        description: 'O Comandante da Legião do Vazio avança com armadura forjada em buracos negros.',
        floorRewardGems: 340,
        floorRewardXp: 850,
        floorRewardCoins: 230,
        chestChance: 0.7,
        monster: {
          id: 'm-vazio-comandante-legiao',
          name: 'Comandante da Legião do Vazio',
          title: 'General das Sombras Exteriores (Grande Mestre, A+)',
          stage: 4,
          powerLevel: 'A+',
          beingForm: 'Humanoide',
          beingPower: 'Alquimista',
          dimension: 'vazio',
          group: 'Filhos do Vazio',
          maxHp: 115000,
          hp: 115000,
          baseDamage: 310,
          agility: 115,
          actionGauge: 0,
          floorRole: 'strong',
          roleLabel: 'General do Vazio',
          loreDescription: 'Veterano das guerras interdimensionais que absorveu a essência de cem mundos aniquilados.',
          element: 'void',
          dialogue: 'Mundos inteiros imploraram por misericórdia. O Vazio não tem ouvidos para preces!',
          avatarIcon: '🛡️',
          currentIntent: {
            type: 'heavy_attack',
            value: 415,
            name: 'Golpe do Buraco Negro Estelar',
            description: 'Colapsa campo gravitacional desferindo 330 de dano inescapável.'
          }
        }
      },
      {
        floorNumber: 5,
        name: 'O Centro da Não-Existência',
        description: 'O Devorador de Dimensões se ergue como uma colossal tempestade negra.',
        floorRewardGems: 500,
        floorRewardXp: 1200,
        floorRewardCoins: 350,
        chestChance: 1.0,
        monster: {
          id: 'm-boss-devorador-dimensoes',
          name: 'O Devorador de Dimensões',
          title: 'Besta Titânica do Caos Absoluto (Superior, S)',
          stage: 5,
          powerLevel: 'S',
          beingForm: 'Monstro',
          beingPower: 'Mago',
          dimension: 'vazio',
          group: 'Filhos do Vazio',
          maxHp: 195000,
          hp: 195000,
          baseDamage: 410,
          agility: 118,
          actionGauge: 0,
          floorRole: 'boss',
          roleLabel: 'Chefe de Masmorra',
          loreDescription: 'Colosso arcano com poder para consumir dimensões inteiras caso não seja contido por magias primordiais combinadas.',
          element: 'void',
          dialogue: 'VOCÊ É APENAS POEIRA NO MEU VÁCUO. DESAPAREÇA NA NÃO-EXISTÊNCIA!',
          avatarIcon: '🌌',
          currentIntent: {
            type: 'heavy_attack',
            value: 560,
            name: 'Aniquilação Cósmica da Realidade',
            description: 'Libera onda de choque universal causando 500 de dano titânico!'
          }
        }
      }
    ]
  },

  // 10. A Cúpula Celestial do Tribunal Divino (Supremo / Lendário: S a S+)
  {
    id: 'dungeon-cupula-celestial',
    name: 'A Cúpula Celestial do Tribunal Divino',
    subtitle: 'Cúpula Celestial dos Julgamentos — Nível Supremo (6 Andares)',
    theme: 'Luz Sagrada, Justiça Cósmica & Serafins',
    location: 'Cúpula Celestial, Dimensão Espiritual',
    difficulty: 'supremo',
    difficultyLabel: 'Supremo (6 Andares)',
    bossRankDifficulty: 'S+',
    recommendedRank: 'SUPERIOR',
    icon: '☀️',
    description: 'A corte suprema onde o Tribunal Celestial decide o destino das três dimensões. Aqui repousam os seres mais poderosos da existência.',
    totalFloors: 6,
    unlockRequirement: {
      minClearedDungeons: 10,
      requiredRank: 'SUPERIOR',
      description: 'Requer 10 aventuras vencidas e patente de Superior para obter direito de audiência perante o Tribunal.'
    },
    completionReward: {
      gems: 3000,
      xp: 8000,
      guaranteedChestTier: 'ancestral',
      title: 'Conquistador do Tribunal Celestial'
    },
    floors: [
      {
        floorNumber: 1,
        name: 'O Portão dos Querubins de Quartzo',
        description: 'Sentinelas esculpidos em cristal puro filtram a entrada com feixes de luz julgadora.',
        floorRewardGems: 250,
        floorRewardXp: 600,
        floorRewardCoins: 160,
        chestChance: 0.35,
        monster: {
          id: 'm-celestial-sentinela-quartzo',
          name: 'Anjo Sentinela de Quartzo',
          title: 'Guardião dos Portões Sagrados (Grande Mestre, A+)',
          stage: 1,
          powerLevel: 'A+',
          beingForm: 'Humanoide',
          beingPower: 'Criador',
          dimension: 'espiritual',
          group: 'Tribunal Celestial',
          maxHp: 48000,
          hp: 48000,
          baseDamage: 230,
          agility: 114,
          actionGauge: 0,
          floorRole: 'initial',
          roleLabel: 'Inimigo Inicial',
          loreDescription: 'Guerreiro de luz pura com asas translúcidas de quartzo arcano capaz de refletir ataques impuros.',
          element: 'light',
          dialogue: 'Apenas os puros de coração e invictos em batalha podem cruzar este portal!',
          avatarIcon: '🪽',
          currentIntent: {
            type: 'attack',
            value: 230,
            name: 'Gládio de Luz Cristalina',
            description: 'Desfere corte com lâmina de fótons causando 210 de dano sagrado.'
          }
        }
      },
      {
        floorNumber: 2,
        name: 'A Balança do Éter Puro',
        description: 'O Arcanjo da Balança Cósmica afere os pecados mágicos do desafiante.',
        floorRewardGems: 300,
        floorRewardXp: 750,
        floorRewardCoins: 190,
        chestChance: 0.45,
        monster: {
          id: 'm-celestial-arcanjo-balanca',
          name: 'Arcanjo da Balança Cósmica',
          title: 'Pesador das Almas (Grande Mestre, A+)',
          stage: 2,
          powerLevel: 'A+',
          beingForm: 'Humanoide',
          beingPower: 'Manipulador',
          dimension: 'espiritual',
          group: 'Tribunal Celestial',
          maxHp: 88000,
          hp: 88000,
          baseDamage: 295,
          agility: 116,
          actionGauge: 0,
          floorRole: 'strong',
          roleLabel: 'Inimigo Forte',
          loreDescription: 'Entidade de julgamento que calcula o impacto de cada feitiço desferido na ordem dimensional.',
          element: 'light',
          dialogue: 'O peso dos seus atos ecoa nas dimensões. Mostre se você tem poder para sustentar seu destino!',
          avatarIcon: '⚖️',
          currentIntent: {
            type: 'heavy_attack',
            value: 385,
            name: 'Pena do Julgamento Cósmico',
            description: 'Equilibra a balança lançando raio solar concentrado de 340 de dano.'
          }
        }
      },
      {
        floorNumber: 3,
        name: 'O Santuário dos Tronos Flamejantes',
        description: 'Querubins de seis asas com rodas de olhos de fogo patrulham a nave principal.',
        floorRewardGems: 380,
        floorRewardXp: 950,
        floorRewardCoins: 240,
        chestChance: 0.55,
        monster: {
          id: 'm-celestial-querubim-tronos',
          name: 'Querubim Guardião dos Tronos',
          title: 'Chama Viva da Criação (Superior, S)',
          stage: 3,
          powerLevel: 'S',
          beingForm: 'Monstro',
          beingPower: 'Mago',
          dimension: 'espiritual',
          group: 'Tribunal Celestial',
          maxHp: 155000,
          hp: 155000,
          baseDamage: 380,
          agility: 118,
          actionGauge: 0,
          floorRole: 'strong',
          roleLabel: 'Guardião do Trono',
          loreDescription: 'Ser sagrado rodeado por rodas cintilantes de fogo celestial que purifica com calor absoluto.',
          element: 'fire',
          dialogue: 'SANTO, SANTO, SANTO! Nenhum mortal suportará a visão da glória celestial!',
          avatarIcon: '☀️',
          currentIntent: {
            type: 'heavy_attack',
            value: 500,
            name: 'Inferno Branco Solar',
            description: 'Incendeia a arena com chamas brancas divinas causando 490 de dano purificador.'
          }
        }
      },
      {
        floorNumber: 4,
        name: 'O Tribunal dos Sete Inquisidores',
        description: 'O Inquisidor Supremo do Tribunal Celestial decreta a anulação de toda heresia.',
        floorRewardGems: 450,
        floorRewardXp: 1200,
        floorRewardCoins: 300,
        chestChance: 0.65,
        monster: {
          id: 'm-celestial-inquisidor-supremo',
          name: 'Inquisidor Supremo do Tribunal',
          title: 'Executor da Lei Divina (Superior, S)',
          stage: 4,
          powerLevel: 'S',
          beingForm: 'Humanoide',
          beingPower: 'Alquimista',
          dimension: 'espiritual',
          group: 'Tribunal Celestial',
          maxHp: 260000,
          hp: 260000,
          baseDamage: 480,
          agility: 120,
          actionGauge: 0,
          floorRole: 'strong',
          roleLabel: 'Inquisidor de Elite',
          loreDescription: 'Magistrado celestial que anula feitiços profanos e sela fluxos mágicos com decretos irrevogáveis.',
          element: 'light',
          dialogue: 'Seu recurso aos Jokers e ao Vazio é o ápice da apostasia! Eu revogo seu direito à magia!',
          avatarIcon: '📜',
          currentIntent: {
            type: 'heavy_attack',
            value: 640,
            name: 'Decreto de Excomunhão Mágica',
            description: 'Dispara selo dourado de 520 de dano que estilhaça defesas arcanas.'
          }
        }
      },
      {
        floorNumber: 5,
        name: 'A Antecâmara da Lei Absoluta',
        description: 'O Avatar da Lei Absoluta personifica a ordem imutável do cosmos.',
        floorRewardGems: 550,
        floorRewardXp: 1500,
        floorRewardCoins: 380,
        chestChance: 0.8,
        monster: {
          id: 'm-celestial-avatar-lei',
          name: 'Avatar da Lei Absoluta',
          title: 'Personificação da Ordem Cósmica (Superior, S)',
          stage: 5,
          powerLevel: 'S',
          beingForm: 'Humanoide',
          beingPower: 'Criador',
          dimension: 'espiritual',
          group: 'Tribunal Celestial',
          maxHp: 400000,
          hp: 400000,
          baseDamage: 610,
          agility: 122,
          actionGauge: 0,
          floorRole: 'strong',
          roleLabel: 'Campeão da Ordem',
          loreDescription: 'Projeção direta dos princípios universais que sustentam a existência física e espiritual.',
          element: 'light',
          dialogue: 'Sem a Lei, o Caos devoraria tudo em segundos. Eu sou o alicerce que mantém você vivo.',
          avatarIcon: '🏛️',
          currentIntent: {
            type: 'heavy_attack',
            value: 810,
            name: 'Pilar da Criação Primordial',
            description: 'Invoca monólito de luz sagrada causando 555 de dano colossal!'
          }
        }
      },
      {
        floorNumber: 6,
        name: 'O Trono Supremo do Julgamento Eterno',
        description: 'O Serafim Supremo, o Olho do Julgamento Eterno, aguarda no ponto culminante de todas as dimensões.',
        floorRewardGems: 1000,
        floorRewardXp: 3000,
        floorRewardCoins: 500,
        chestChance: 1.0,
        monster: {
          id: 'm-boss-serafim-supremo',
          name: 'Serafim Supremo, o Olho do Julgamento Eterno',
          title: 'Entidade Suprema Celestial (Cataclísico/Divino, S+)',
          stage: 6,
          powerLevel: 'S+',
          beingForm: 'Humanoide',
          beingPower: 'Mago',
          dimension: 'espiritual',
          group: 'Tribunal Celestial',
          maxHp: 700000,
          hp: 700000,
          baseDamage: 820,
          agility: 128,
          actionGauge: 0,
          floorRole: 'boss',
          roleLabel: 'Chefe de Masmorra',
          loreDescription: 'O ser mais formidável de toda a criação. Comanda as legiões espirituais e canaliza feitiços cósmicos incomparáveis.',
          element: 'light',
          dialogue: 'Mortal... Você cruzou as três dimensões e superou o Vazio. Agora testemunhe a majestade do início e do fim dos tempos!',
          avatarIcon: '👑',
          currentIntent: {
            type: 'heavy_attack',
            value: 1100,
            name: 'Gênese do Julgamento Celestial Supremo',
            description: 'Colapsa a luz primordial da criação desferindo 780 de dano apocalíptico absoluto!'
          }
        }
      }
    ]
  }
];

export function isDungeonUnlocked(
  dungeon: DungeonDefinition,
  clearedDungeonIds: string[] = [],
  playerRank: MageRank = 'APRENDIZ'
): { unlocked: boolean; reason?: string } {
  if (!dungeon.unlockRequirement) {
    return { unlocked: true };
  }

  const req = dungeon.unlockRequirement;

  // 1. Quantidade mínima de masmorras vencidas
  if (req.minClearedDungeons !== undefined && clearedDungeonIds.length < req.minClearedDungeons) {
    return {
      unlocked: false,
      reason: req.description || `Requer ${req.minClearedDungeons} aventuras vencidas (${clearedDungeonIds.length}/${req.minClearedDungeons}).`
    };
  }

  // 2. Masmorra antecessora obrigatória
  if (req.requiredDungeonId && !clearedDungeonIds.includes(req.requiredDungeonId)) {
    return {
      unlocked: false,
      reason: req.description || `Requer vencer a masmorra antecessora primeiro.`
    };
  }

  // 3. Patente de mago mínima
  if (req.requiredRank) {
    const rankOrder: MageRank[] = [
      'APRENDIZ',
      'COMPLETO',
      'ESPECIALISTA',
      'MESTRE',
      'GRANDE_MESTRE',
      'SUPERIOR'
    ];
    const playerRankIdx = rankOrder.indexOf(playerRank);
    const requiredRankIdx = rankOrder.indexOf(req.requiredRank);
    if (playerRankIdx < requiredRankIdx) {
      return {
        unlocked: false,
        reason: req.description || `Requer patente mágica de ${req.requiredRank}.`
      };
    }
  }

  return { unlocked: true };
}
