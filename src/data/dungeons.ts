import { DungeonDefinition, DungeonDifficulty, DungeonFloor, DungeonMonster, PowerLevel } from '../types';

const DIFFICULTY_TITLES: Record<DungeonDifficulty, string> = {
  iniciante: 'Iniciante',
  facil: 'Fácil',
  medio: 'Médio',
  dificil: 'Difícil',
  expert: 'Expert',
  supremo: 'Supremo'
};

interface CompactFloorInput {
  name: string;
  description: string;
  gems: number;
  xp: number;
  monster: Omit<DungeonMonster, 'stage' | 'hp' | 'actionGauge'>;
}

function makeDungeon(
  spec: Omit<DungeonDefinition, 'totalFloors' | 'difficultyLabel' | 'floors'> & {
    difficultyLabel?: string;
    floors: CompactFloorInput[];
  }
): DungeonDefinition {
  const floors: DungeonFloor[] = spec.floors.map((item, idx) => ({
    floorNumber: idx + 1,
    name: item.name,
    description: item.description,
    floorRewardGems: item.gems,
    floorRewardXp: item.xp,
    monster: {
      ...item.monster,
      maxHp: Math.max(250, Math.round(item.monster.maxHp * 0.68)),
      baseDamage: Math.max(12, Math.round(item.monster.baseDamage * 0.82)),
      stage: idx + 1,
      hp: Math.max(250, Math.round(item.monster.maxHp * 0.68)),
      actionGauge: 0
    }
  }));

  return {
    ...spec,
    difficultyLabel: spec.difficultyLabel ?? `${DIFFICULTY_TITLES[spec.difficulty]} (${floors.length} Andares)`,
    totalFloors: floors.length,
    floors
  };
}

function makeDifficultyVariant(
  source: DungeonDefinition | undefined,
  opts: {
    id: string;
    difficulty: DungeonDifficulty;
    bossRankDifficulty: PowerLevel;
    hpMult: number;
    dmgMult: number;
    unlockRequirement: DungeonDefinition['unlockRequirement'];
    description?: string;
    xpMult?: number;
    gemsMult?: number;
  }
): DungeonDefinition {
  if (!source) {
    throw new Error(`Base dungeon missing for variant ${opts.id}`);
  }
  const xpMult = opts.xpMult ?? opts.hpMult;
  const gemsMult = opts.gemsMult ?? opts.hpMult;
  const diffLabel = `${DIFFICULTY_TITLES[opts.difficulty]} (${source.totalFloors} Andares)`;
  const prefix = source.subtitle.split('—')[0].trim();

  return {
    ...source,
    id: opts.id,
    difficulty: opts.difficulty,
    difficultyLabel: diffLabel,
    subtitle: `${prefix} — Nível ${DIFFICULTY_TITLES[opts.difficulty]} (${source.totalFloors} Andares)`,
    bossRankDifficulty: opts.bossRankDifficulty,
    description: opts.description ?? source.description,
    unlockRequirement: opts.unlockRequirement,
    completionReward: {
      ...source.completionReward,
      gems: Math.round(source.completionReward.gems * gemsMult),
      xp: Math.round(source.completionReward.xp * xpMult),
      guaranteedChestTier:
        opts.difficulty === 'expert' || opts.difficulty === 'supremo'
          ? 'ancestral'
          : opts.difficulty === 'dificil' || opts.difficulty === 'medio'
            ? 'noble'
            : 'apprentice'
    },
    floors: source.floors.map((floor) => ({
      ...floor,
      floorRewardGems: Math.round(floor.floorRewardGems * gemsMult),
      floorRewardXp: Math.round(floor.floorRewardXp * xpMult),
      monster: {
        ...floor.monster,
        id: `${floor.monster.id}-${opts.difficulty}`,
        powerLevel:
          floor.floorNumber === source.totalFloors
            ? opts.bossRankDifficulty
            : floor.monster.powerLevel,
        maxHp: Math.max(400, Math.round(floor.monster.maxHp * opts.hpMult)),
        hp: Math.max(400, Math.round(floor.monster.maxHp * opts.hpMult)),
        baseDamage: Math.max(10, Math.round(floor.monster.baseDamage * opts.dmgMult)),
        currentIntent: {
          ...floor.monster.currentIntent,
          value: Math.max(10, Math.round(floor.monster.currentIntent.value * opts.dmgMult))
        }
      }
    }))
  };
}

const BASE_DUNGEONS: DungeonDefinition[] = [
  makeDungeon({
    "id": "dungeon-bosque-espinhos",
    "name": "O Bosque dos Espinhos Silenciosos",
    "subtitle": "Arredores de Eldoria — Nível Iniciante (3 Andares)",
    "theme": "Flora Selvagem & Salteadores",
    "location": "Bosque de Eldoria, Dimensão Humana",
    "difficulty": "iniciante",
    "bossRankDifficulty": "E",
    "icon": "🌲",
    "description": "Um bosque outrora pacífico foi tomado por plantas venenosas e desertores de Aethelgard. Os moradores de Eldoria clamam por um mago para salvá-los — derrote as feras e expulse Silas, o Traidor!",
    "completionReward": {
      "gems": 80,
      "xp": 120,
      "guaranteedChestTier": "apprentice",
      "title": "Guardião dos Espinhos"
    },
    "floors": [
      {
        "name": "A Clareira Envenenada",
        "description": "Plantas carnívoras e rastejadores de espinhos infestam a entrada do bosque.",
        "gems": 15,
        "xp": 30,
        "monster": {
          "id": "m-espinhos-rastejador",
          "name": "Planta Mágica",
          "title": "Guardião da Floresta (Comum, F)",
          "powerLevel": "F",
          "beingForm": "Monstro",
          "beingPower": "Manipulador",
          "dimension": "humana",
          "maxHp": 750,
          "baseDamage": 24,
          "agility": 82,
          "floorRole": "initial",
          "roleLabel": "Inimigo Inicial",
          "loreDescription": "Monstro rastejante da flora mortal de Eldoria que ataca em bando cuspindo espinhos afiados.",
          "element": "crystal",
          "dialogue": "Hssss! A seiva da terra não pertence aos humanos!",
          "avatarIcon": "🌿",
          "currentIntent": {
            "type": "attack",
            "value": 24,
            "name": "Picada de Espinho",
            "description": "Dispara farpas vegetais causando 12 de dano."
          }
        }
      },
      {
        "name": "A Trilha da Fera Corrompida",
        "description": "Um javali de cerdas de ferro escavou tocas nas raízes da floresta.",
        "gems": 25,
        "xp": 40,
        "monster": {
          "id": "m-espinhos-javali",
          "name": "Javali",
          "title": "Besta Enfurecida (Ardiloso, E)",
          "powerLevel": "E",
          "beingForm": "Fera",
          "beingPower": "Não-usuário",
          "dimension": "humana",
          "maxHp": 1350,
          "baseDamage": 36,
          "agility": 86,
          "floorRole": "strong",
          "roleLabel": "Inimigo Forte",
          "loreDescription": "Uma fera agressiva cuja couraça foi endurecida por minérios de basalto ingeridos nas encostas.",
          "element": "crystal",
          "dialogue": "GROOOU! *O javali arranha a terra com as patas dianteiras pronto para a investida!*",
          "avatarIcon": "🐗",
          "currentIntent": {
            "type": "heavy_attack",
            "value": 46,
            "name": "Investida Destruidora",
            "description": "Corre em linha reta desferindo 26 de dano de impacto."
          }
        }
      },
      {
        "name": "O Acampamento do Desertor",
        "description": "Silas, o Patrulheiro Traidor, comanda emboscadas a caravanas de suprimentos.",
        "gems": 40,
        "xp": 50,
        "monster": {
          "id": "m-boss-silas-espinhos",
          "name": "Silas, o Traidor",
          "title": "Ex-Guardião de Aethelgard (Ardiloso, E)",
          "powerLevel": "E",
          "beingForm": "Humanoide",
          "beingPower": "Mago",
          "dimension": "humana",
          "maxHp": 2200,
          "baseDamage": 48,
          "agility": 88,
          "floorRole": "boss",
          "roleLabel": "Chefe de Masmorra",
          "loreDescription": "Desertou dos Guardiões após a quebra dos tratados de mana. Utiliza bestas envenenadas e truques ardilosos.",
          "element": "void",
          "dialogue": "Aethelgard não se importa com a fronteira. Seus nobres vão pagar por cada gota de mana roubada!",
          "avatarIcon": "🏹",
          "currentIntent": {
            "type": "heavy_attack",
            "value": 68,
            "name": "Tiro de Besta Perfurante",
            "description": "Dispara um dardo encantado com veneno vegetal causando 36 de dano."
          }
        }
      }
    ]
  }),

  makeDungeon({
    "id": "dungeon-acampamento-ladroes",
    "name": "O Acampamento dos Ladrões da Fenda",
    "subtitle": "Colinas da Fenda Oriental — Nível Iniciante (3 Andares)",
    "theme": "Salteadores & Contrabando de Mana",
    "location": "Colinas da Fenda, Dimensão Humana",
    "difficulty": "iniciante",
    "bossRankDifficulty": "D",
    "icon": "⛺",
    "description": "Contrabandistas de cristais de mana estabeleceram um posto avançado para assaltar comboios da Academia. A guilda convocou magos para retomar as rotas e derrotar Bóris, Punho de Ferro.",
    "completionReward": {
      "gems": 110,
      "xp": 160,
      "guaranteedChestTier": "apprentice",
      "title": "Pacificador das Colinas"
    },
    "floors": [
      {
        "name": "O Ponto de Vigia",
        "description": "Batedores ladinos escondem-se nas escarpas rochosas.",
        "gems": 20,
        "xp": 35,
        "monster": {
          "id": "m-ladroes-batedor",
          "name": "Humano",
          "title": "Batedor Furtivo (Comum, F)",
          "powerLevel": "F",
          "beingForm": "Humanoide",
          "beingPower": "Mago",
          "dimension": "humana",
          "maxHp": 850,
          "baseDamage": 26,
          "agility": 85,
          "floorRole": "initial",
          "roleLabel": "Inimigo Inicial",
          "loreDescription": "Vigia contratado com adagas curvas embebidas em óleo inflamável.",
          "element": "fire",
          "dialogue": "Alto lá, forasteiro! Suas gemas de mana pertencem à nossa guilda!",
          "avatarIcon": "🗡️",
          "currentIntent": {
            "type": "attack",
            "value": 26,
            "name": "Golpe Sorrateiro",
            "description": "Apunhala com adaga curva desferindo 14 de dano."
          }
        }
      },
      {
        "name": "A Tenda de Transmutação",
        "description": "Um alquimista clandestino refina pós explosivos proibidos.",
        "gems": 30,
        "xp": 50,
        "monster": {
          "id": "m-ladroes-alquimista",
          "name": "Homem-Fera",
          "title": "Manipulador de Pólvora (Ardiloso, E)",
          "powerLevel": "E",
          "beingForm": "Humanoide",
          "beingPower": "Assassino",
          "dimension": "humana",
          "maxHp": 1500,
          "baseDamage": 38,
          "agility": 88,
          "floorRole": "strong",
          "roleLabel": "Inimigo Forte",
          "loreDescription": "Expulso da Academia por experiências perigosas com enxofre e éter instável.",
          "element": "fire",
          "dialogue": "Veja o que acontece quando a ciência não se submete à censura dos mestres!",
          "avatarIcon": "🧪",
          "currentIntent": {
            "type": "attack",
            "value": 52,
            "name": "Frasco de Fogo Grego",
            "description": "Arremessa um frasco explosivo causando 22 de dano em chamas."
          }
        }
      },
      {
        "name": "O Pavilhão Central",
        "description": "Bóris Punho de Ferro, o líder dos contrabandistas, guarda os cofres saqueados.",
        "gems": 60,
        "xp": 75,
        "monster": {
          "id": "m-boss-boris-ladroes",
          "name": "Bóris, Punho de Ferro",
          "title": "Líder dos Contrabandistas (Forte, D)",
          "powerLevel": "D",
          "beingForm": "Humanoide",
          "beingPower": "Lutador",
          "dimension": "humana",
          "maxHp": 2500,
          "baseDamage": 52,
          "agility": 90,
          "floorRole": "boss",
          "roleLabel": "Chefe de Masmorra",
          "loreDescription": "Veterano mercenário com manoplas de ferro forjadas com runas de aceleração de impacto.",
          "element": "crystal",
          "dialogue": "Você cruzou o território errado, mago. Minhas manoplas quebram barreiras mágicas como vidro!",
          "avatarIcon": "🥊",
          "currentIntent": {
            "type": "heavy_attack",
            "value": 74,
            "name": "Impacto Sísmico de Ferro",
            "description": "Desfere um murro colossal no chão causando 50 de dano contundente."
          }
        }
      }
    ]
  }),

  makeDungeon({
    "id": "dungeon-raizes-facil",
    "name": "Caverna das Raízes Corrompidas",
    "subtitle": "Montanhas do Sul — Modo Fácil (3 Andares)",
    "theme": "Goblins & Flora Mágica",
    "location": "Montanhas do Sul",
    "difficulty": "facil",
    "bossRankDifficulty": "D",
    "icon": "🌿",
    "description": "Uma colônia de goblins liderada pelo guerreiro Grak invadiu a caverna e começou a desmatar a floresta mágica. Enfrente os invasores nos túneis iniciais e contenha o avanço de Grak antes que a corrupção se espalhe!",
    "completionReward": {
      "gems": 100,
      "xp": 150,
      "guaranteedChestTier": "apprentice",
      "title": "Guardião dos Bosques do Sul"
    },
    "unlockRequirement": {
      "minClearedDungeons": 0,
      "description": "Desbloqueada desde o início."
    },
    "floors": [
      {
        "name": "A Entrada Abafada",
        "description": "Sentinelas goblins armados vigiam a passagem.",
        "gems": 25,
        "xp": 40,
        "monster": {
          "id": "m-goblin-guarda-f",
          "name": "Goblin",
          "title": "Vigia Traiçoeiro",
          "powerLevel": "F",
          "beingForm": "Humanoide",
          "beingPower": "Bárbaro",
          "dimension": "humana",
          "maxHp": 1450,
          "baseDamage": 36,
          "agility": 80,
          "floorRole": "initial",
          "roleLabel": "Guardião Inicial",
          "loreDescription": "Goblin comum (F).",
          "element": "fire",
          "dialogue": "Estranho na caverna!",
          "avatarIcon": "👺",
          "currentIntent": {
            "type": "attack",
            "value": 36,
            "name": "Facada Rústica",
            "description": "Ataca com faca enferrujada."
          }
        }
      },
      {
        "name": "O Salão dos Espinhos",
        "description": "Vegetação mágica enlouquecida bloqueia o caminho.",
        "gems": 35,
        "xp": 55,
        "monster": {
          "id": "m-planta-magica-e",
          "name": "Planta Mágica",
          "title": "Flora Desenfreada",
          "powerLevel": "E",
          "beingForm": "Monstro",
          "beingPower": "Manipulador",
          "dimension": "humana",
          "maxHp": 2600,
          "baseDamage": 48,
          "agility": 85,
          "floorRole": "strong",
          "roleLabel": "Elite / Monstro",
          "loreDescription": "Planta mágica comum (E).",
          "element": "crystal",
          "dialogue": "*Chicoteio estridente de cipós venenosos*",
          "avatarIcon": "🥀",
          "currentIntent": {
            "type": "attack",
            "value": 48,
            "name": "Chicote de Cipó",
            "description": "Ataca chicoteando galhos."
          }
        }
      },
      {
        "name": "O Ninho de Grak",
        "description": "O líder do bando guarda as provisões roubadas.",
        "gems": 50,
        "xp": 80,
        "monster": {
          "id": "m-boss-grak-d",
          "name": "Grak, o Chefe Goblin",
          "title": "Líder dos Saqueadores",
          "powerLevel": "D",
          "beingForm": "Humanoide",
          "beingPower": "Bárbaro",
          "dimension": "humana",
          "maxHp": 4500,
          "baseDamage": 66,
          "agility": 90,
          "floorRole": "boss",
          "roleLabel": "Chefe de Masmorra",
          "loreDescription": "Goblin forte (D).",
          "element": "fire",
          "dialogue": "Eu vou esmagar você com meu tacape!",
          "avatarIcon": "🧌",
          "currentIntent": {
            "type": "heavy_attack",
            "value": 92,
            "name": "Clava Esmagadora",
            "description": "Golpe pesado!"
          }
        }
      }
    ]
  }),

  makeDungeon({
    "id": "dungeon-raizes-medio",
    "name": "Caverna das Raízes Corrompidas",
    "subtitle": "Montanhas do Sul — Modo Médio (4 Andares)",
    "theme": "Goblins & Raízes Profundas",
    "location": "Montanhas do Sul",
    "difficulty": "medio",
    "bossRankDifficulty": "C",
    "icon": "🌿",
    "description": "A colônia de goblins comandada por Grak, agora fortalecida pelas sombras da mata, estendeu ninhos de plantas mágicas espinhosas pela caverna. Avance pelos corredores profundos e detenha Grak, o Desalmado!",
    "completionReward": {
      "gems": 180,
      "xp": 250,
      "guaranteedChestTier": "noble",
      "title": "Exterminador do Ninho"
    },
    "unlockRequirement": {
      "minClearedDungeons": 2,
      "description": "Vença 2 masmorras para o modo Médio."
    },
    "floors": [
      {
        "name": "A Entrada Abafada",
        "description": "Goblins ardilosos armam emboscadas.",
        "gems": 30,
        "xp": 50,
        "monster": {
          "id": "m-goblin-ardiloso-e",
          "name": "Goblin",
          "title": "Emboscador da Fenda",
          "powerLevel": "E",
          "beingForm": "Humanoide",
          "beingPower": "Bárbaro",
          "dimension": "humana",
          "maxHp": 3000,
          "baseDamage": 50,
          "agility": 88,
          "floorRole": "initial",
          "roleLabel": "Guardião Inicial",
          "loreDescription": "Goblin ardiloso (E).",
          "element": "fire",
          "dialogue": "Hihihi! Caia no fosso!",
          "avatarIcon": "👺",
          "currentIntent": {
            "type": "attack",
            "value": 50,
            "name": "Ataque Furtivo",
            "description": "Investida rápida."
          }
        }
      },
      {
        "name": "O Salão dos Espinhos",
        "description": "Plantas com troncos fortificados brotam das paredes rochosas.",
        "gems": 40,
        "xp": 65,
        "monster": {
          "id": "m-planta-magica-d",
          "name": "Planta Mágica",
          "title": "Tronco Vivo das Trevas",
          "powerLevel": "D",
          "beingForm": "Monstro",
          "beingPower": "Manipulador",
          "dimension": "humana",
          "maxHp": 5200,
          "baseDamage": 68,
          "agility": 92,
          "floorRole": "strong",
          "roleLabel": "Elite / Monstro",
          "loreDescription": "Planta mágica forte (D).",
          "element": "crystal",
          "dialogue": "*As pétalas carnívoras se abrem com odor fétido*",
          "avatarIcon": "🥀",
          "currentIntent": {
            "type": "attack",
            "value": 88,
            "name": "Espinhos Tóxicos",
            "description": "Dispara espinhos."
          }
        }
      },
      {
        "name": "O Ninho",
        "description": "Um bando violento de goblins guerreiros cerca os invasores.",
        "gems": 50,
        "xp": 80,
        "monster": {
          "id": "m-bando-goblins-d",
          "name": "Goblin",
          "title": "Matilha Faminta",
          "powerLevel": "D",
          "beingForm": "Humanoide",
          "beingPower": "Bárbaro",
          "dimension": "humana",
          "maxHp": 8000,
          "baseDamage": 88,
          "agility": 94,
          "floorRole": "strong",
          "roleLabel": "Elite / Bando",
          "loreDescription": "Bando de goblins fortes (D).",
          "element": "fire",
          "dialogue": "Matar! Comer o mago!",
          "avatarIcon": "👹",
          "currentIntent": {
            "type": "heavy_attack",
            "value": 88,
            "name": "Ataque Coordenado",
            "description": "Ataque múltiplo."
          }
        }
      },
      {
        "name": "As Profundezas da Raiz",
        "description": "Grak adquiriu armadura forjada em ferro roubado.",
        "gems": 70,
        "xp": 110,
        "monster": {
          "id": "m-boss-grak-c",
          "name": "Grak, o Desalmado",
          "title": "Tirano das Profundezas",
          "powerLevel": "C",
          "beingForm": "Humanoide",
          "beingPower": "Bárbaro",
          "dimension": "humana",
          "maxHp": 14000,
          "baseDamage": 115,
          "agility": 98,
          "floorRole": "boss",
          "roleLabel": "Chefe de Masmorra",
          "loreDescription": "Goblin experiente (C).",
          "element": "fire",
          "dialogue": "Nenhum humano escapará das minhas mãos!",
          "avatarIcon": "🧌",
          "currentIntent": {
            "type": "heavy_attack",
            "value": 150,
            "name": "Golpe Demolidor",
            "description": "Quebra armaduras!"
          }
        }
      }
    ]
  }),

  makeDungeon({
    "id": "dungeon-raizes-dificil",
    "name": "Caverna das Raízes Corrompidas",
    "subtitle": "Montanhas do Sul — Modo Difícil (5 Andares)",
    "theme": "Rei do Bosque Morto & Homens-Fera",
    "location": "Montanhas do Sul",
    "difficulty": "dificil",
    "bossRankDifficulty": "A",
    "icon": "🌿",
    "description": "Na caverna corrompida, Grak se autoproclamou o Rei do Bosque Morto, amplificado por esporos que regeneram ferimentos e cercado por feras aliadas. Rompa todas as defesas da floresta e derrote o Rei Goblin em seu auge!",
    "completionReward": {
      "gems": 300,
      "xp": 450,
      "guaranteedChestTier": "ancestral",
      "title": "Purificador da Floresta Mágica"
    },
    "unlockRequirement": {
      "minClearedDungeons": 4,
      "requiredRank": "COMPLETO",
      "description": "Vença 4 masmorras e Rank Completo para o modo Difícil."
    },
    "floors": [
      {
        "name": "A Entrada Abafada",
        "description": "Goblins com armas reforçadas.",
        "gems": 35,
        "xp": 60,
        "monster": {
          "id": "m-goblin-forte-d",
          "name": "Goblin",
          "title": "Vanguarda Sangrenta",
          "powerLevel": "D",
          "beingForm": "Humanoide",
          "beingPower": "Bárbaro",
          "dimension": "humana",
          "maxHp": 7500,
          "baseDamage": 85,
          "agility": 92,
          "floorRole": "initial",
          "roleLabel": "Guardião Inicial",
          "loreDescription": "Goblin forte (D).",
          "element": "fire",
          "dialogue": "Vou partir seu cajado!",
          "avatarIcon": "👺",
          "currentIntent": {
            "type": "attack",
            "value": 85,
            "name": "Machadada Curva",
            "description": "Golpe cortante."
          }
        }
      },
      {
        "name": "O Salão dos Espinhos",
        "description": "Plantas colossais envenenam o ar.",
        "gems": 50,
        "xp": 80,
        "monster": {
          "id": "m-planta-epica-c",
          "name": "Planta Mágica",
          "title": "Pesadelo Botânico",
          "powerLevel": "C",
          "beingForm": "Monstro",
          "beingPower": "Manipulador",
          "dimension": "humana",
          "maxHp": 13000,
          "baseDamage": 110,
          "agility": 96,
          "floorRole": "strong",
          "roleLabel": "Elite / Monstro",
          "loreDescription": "Planta mágica épica (C).",
          "element": "crystal",
          "dialogue": "*Raízes brotam do piso*",
          "avatarIcon": "🥀",
          "currentIntent": {
            "type": "heavy_attack",
            "value": 145,
            "name": "Aprisionamento Tectônico",
            "description": "Esmaga o alvo."
          }
        }
      },
      {
        "name": "O Ninho Oculto",
        "description": "Homens-Fera assassinos emboscam.",
        "gems": 60,
        "xp": 95,
        "monster": {
          "id": "m-homem-fera-c",
          "name": "Homem-Fera",
          "title": "Assassino dos Vales Ocultos",
          "powerLevel": "C",
          "beingForm": "Humanoide",
          "beingPower": "Assassino",
          "dimension": "humana",
          "maxHp": 21000,
          "baseDamage": 135,
          "agility": 110,
          "floorRole": "strong",
          "roleLabel": "Elite / Assassino",
          "loreDescription": "Homem-Fera forte (C).",
          "element": "dark",
          "dialogue": "Nem sentirá a lâmina passando...",
          "avatarIcon": "🐺",
          "currentIntent": {
            "type": "attack",
            "value": 135,
            "name": "Garras Envenenadas",
            "description": "Cortes velozes."
          }
        }
      },
      {
        "name": "As Profundezas da Raiz",
        "description": "Titã de esporos sombrios.",
        "gems": 75,
        "xp": 120,
        "monster": {
          "id": "m-planta-bestial-b",
          "name": "Planta Mágica",
          "title": "Flora Bestial do Bosque",
          "powerLevel": "B",
          "beingForm": "Monstro",
          "beingPower": "Manipulador",
          "dimension": "humana",
          "maxHp": 34000,
          "baseDamage": 170,
          "agility": 100,
          "floorRole": "strong",
          "roleLabel": "Elite / Bestial",
          "loreDescription": "Planta mágica bestial (B).",
          "element": "crystal",
          "dialogue": "*Ressonância de troncos gigantescos*",
          "avatarIcon": "🌳",
          "currentIntent": {
            "type": "heavy_attack",
            "value": 220,
            "name": "Impacto dos Troncos",
            "description": "Impacto bruto."
          }
        }
      },
      {
        "name": "O Coração Corrompido",
        "description": "Grak em sua forma final coberta de casca mística.",
        "gems": 100,
        "xp": 160,
        "monster": {
          "id": "m-boss-grak-a",
          "name": "Grak, o Rei do Bosque Morto",
          "title": "Soberano Bárbaro Mutante",
          "powerLevel": "A",
          "beingForm": "Humanoide",
          "beingPower": "Bárbaro",
          "dimension": "humana",
          "maxHp": 55000,
          "baseDamage": 225,
          "agility": 108,
          "floorRole": "boss",
          "roleLabel": "Chefe de Masmorra",
          "loreDescription": "Goblin especial (A).",
          "element": "fire",
          "dialogue": "O sangue me deixa mais forte! Ninguém me destrona!",
          "avatarIcon": "👑",
          "currentIntent": {
            "type": "heavy_attack",
            "value": 300,
            "name": "Fúria dos Esporos Ancestrais",
            "description": "Dano supremo!"
          }
        }
      }
    ]
  }),

  makeDungeon({
    "id": "dungeon-cripta-subterranea",
    "name": "A Cripta do Rio Subterrâneo",
    "subtitle": "Aquedutos Subterrâneos de Eldoria — Nível Fácil (3 Andares)",
    "theme": "Água Profunda & Espectros Marinhos",
    "location": "Aquedutos de Eldoria, Dimensão Humana",
    "difficulty": "facil",
    "bossRankDifficulty": "D",
    "icon": "🌊",
    "description": "Os túneis inundados sob a Capital sofreram contaminação mágica e ameaçam envenenar os aquedutos. Desça às profundezas, purifique as águas e derrote a Sereia que domina a cripta.",
    "completionReward": {
      "gems": 140,
      "xp": 220,
      "guaranteedChestTier": "apprentice",
      "title": "Purificador das Águas"
    },
    "unlockRequirement": {
      "minClearedDungeons": 1,
      "description": "Vença pelo menos 1 aventura anterior para obter a chave das catacumbas."
    },
    "floors": [
      {
        "name": "As Galerias Alagadas",
        "description": "Serpentes de água doce contaminadas por miasma tóxico nadam nas correntes.",
        "gems": 30,
        "xp": 50,
        "monster": {
          "id": "m-cripta-serpente",
          "name": "Serpente",
          "title": "Réptil Aquático (Ardiloso, E)",
          "powerLevel": "E",
          "beingForm": "Fera",
          "beingPower": "Não-usuário",
          "dimension": "humana",
          "maxHp": 1800,
          "baseDamage": 40,
          "agility": 88,
          "floorRole": "initial",
          "roleLabel": "Inimigo Inicial",
          "loreDescription": "Predador anfíbio que se oculta sob as águas escuras das canalizações ancestrais.",
          "element": "dark",
          "dialogue": "Sssss... Intrusos em nosso ninho aquático!",
          "avatarIcon": "🐍",
          "currentIntent": {
            "type": "attack",
            "value": 40,
            "name": "Bote Venenoso",
            "description": "Salta da água desferindo 20 de dano com dentes venenosos."
          }
        }
      },
      {
        "name": "A Eclusa Antiga",
        "description": "Enguias carregadas de centelhas elétricas rondam as comportas de ferro.",
        "gems": 40,
        "xp": 70,
        "monster": {
          "id": "m-cripta-enguia",
          "name": "Enguia",
          "title": "Monstro Bioelétrico (Ardiloso, E)",
          "powerLevel": "E",
          "beingForm": "Fera",
          "beingPower": "Não-usuário",
          "dimension": "humana",
          "maxHp": 3200,
          "baseDamage": 55,
          "agility": 92,
          "floorRole": "strong",
          "roleLabel": "Inimigo Forte",
          "loreDescription": "Acumula mana aquática nos órgãos eletrogênicos, disparando relâmpagos de alta voltagem.",
          "element": "crystal",
          "dialogue": "*Zzzzt! Centelhas azuis crepitam na água à sua volta!*",
          "avatarIcon": "⚡",
          "currentIntent": {
            "type": "attack",
            "value": 72,
            "name": "Descarga Voltaica",
            "description": "Libera pulso elétrico na água causando 24 de dano."
          }
        }
      },
      {
        "name": "A Câmara do Espelho D’Água",
        "description": "A Náiade Corrompida guarda o núcleo de canalização dos aquedutos.",
        "gems": 70,
        "xp": 100,
        "monster": {
          "id": "m-boss-naiade-corrompida",
          "name": "Sereia",
          "title": "Rainha das Águas Subterrâneas (Forte, D)",
          "powerLevel": "D",
          "beingForm": "Humanoide",
          "beingPower": "Mago",
          "dimension": "humana",
          "maxHp": 5600,
          "baseDamage": 75,
          "agility": 92,
          "floorRole": "boss",
          "roleLabel": "Chefe de Masmorra",
          "loreDescription": "Espírito elemental protetor da fonte de Eldoria que enlouqueceu após séculos de rejeitos alquímicos.",
          "element": "dark",
          "dialogue": "Afoguem-se nas lágrimas do rio que sua cidade envenenou!",
          "avatarIcon": "🧜‍♀️",
          "currentIntent": {
            "type": "heavy_attack",
            "value": 110,
            "name": "Vórtice Afogador",
            "description": "Invoca um turbilhão esmagador causando 55 de dano de água gélida."
          }
        }
      }
    ]
  }),

  makeDungeon({
    "id": "dungeon-mare-facil",
    "name": "As Ruínas Inundadas de Maré-Alta",
    "subtitle": "Costa de Safira — Modo Fácil (3 Andares)",
    "theme": "Tritões & Mares Revoltos",
    "location": "Costa de Safira",
    "difficulty": "facil",
    "bossRankDifficulty": "B",
    "icon": "🌊",
    "description": "Legiões de tritões comandadas pelo general Thalassor inundaram os distritos externos da cidade portuária humana. Abra caminho pelas docas alagadas, resgate os cidadãos e enfrente os guardiões das marés!",
    "completionReward": {
      "gems": 160,
      "xp": 220,
      "guaranteedChestTier": "noble",
      "title": "Salvador da Costa de Safira"
    },
    "unlockRequirement": {
      "minClearedDungeons": 1,
      "description": "Vença 1 masmorra para desbloquear as ruínas."
    },
    "floors": [
      {
        "name": "As Docas Submersas",
        "description": "Tubarões gigantes patrulham.",
        "gems": 35,
        "xp": 55,
        "monster": {
          "id": "m-tubarao-gigante-e",
          "name": "Tubarão",
          "title": "Predador dos Naufrágios",
          "powerLevel": "E",
          "beingForm": "Fera",
          "beingPower": "Não-usuário",
          "dimension": "humana",
          "maxHp": 1600,
          "baseDamage": 40,
          "agility": 90,
          "floorRole": "initial",
          "roleLabel": "Guardião Inicial",
          "loreDescription": "Fera comum (E).",
          "element": "crystal",
          "dialogue": "*Giro veloz sob as águas*",
          "avatarIcon": "🦈",
          "currentIntent": {
            "type": "attack",
            "value": 40,
            "name": "Mordida Voraz",
            "description": "Mordida profunda."
          }
        }
      },
      {
        "name": "O Mercado de Coral",
        "description": "Sereias e aprendizes lançam feitiços sonoros.",
        "gems": 50,
        "xp": 75,
        "monster": {
          "id": "m-tritao-aprendiz-d",
          "name": "Tritão",
          "title": "Guardião dos Corais",
          "powerLevel": "D",
          "beingForm": "Humanoide",
          "beingPower": "Mago",
          "dimension": "humana",
          "maxHp": 2800,
          "baseDamage": 52,
          "agility": 94,
          "floorRole": "strong",
          "roleLabel": "Elite / Mago",
          "loreDescription": "Tritão aprendiz (D).",
          "element": "crystal",
          "dialogue": "As águas devem permanecer limpas!",
          "avatarIcon": "🧜‍♂️",
          "currentIntent": {
            "type": "attack",
            "value": 68,
            "name": "Rajada Aquática",
            "description": "Dispara água pressurizada."
          }
        }
      },
      {
        "name": "O Templo da Água Salgada",
        "description": "O comandante das forças marítimas.",
        "gems": 75,
        "xp": 110,
        "monster": {
          "id": "m-boss-tritao-cmd-b",
          "name": "Tritão",
          "title": "Lança das Profundezas",
          "powerLevel": "B",
          "beingForm": "Humanoide",
          "beingPower": "Mago",
          "dimension": "humana",
          "maxHp": 5000,
          "baseDamage": 72,
          "agility": 102,
          "floorRole": "boss",
          "roleLabel": "Chefe de Masmorra",
          "loreDescription": "Tritão especialista (B).",
          "element": "crystal",
          "dialogue": "Vocês secarão sob a fúria dos mares!",
          "avatarIcon": "🔱",
          "currentIntent": {
            "type": "heavy_attack",
            "value": 105,
            "name": "Tsunami Concentrado",
            "description": "Onda esmagadora!"
          }
        }
      }
    ]
  }),

  makeDungeon({
    "id": "dungeon-mare-medio",
    "name": "As Ruínas Inundadas de Maré-Alta",
    "subtitle": "Costa de Safira — Modo Médio (4 Andares)",
    "theme": "Thalassor & Domínio das Águas",
    "location": "Costa de Safira",
    "difficulty": "medio",
    "bossRankDifficulty": "A",
    "icon": "🌊",
    "description": "O general tritão Thalassor avançou para o coração da cidade portuária, afundando bairros inteiros enquanto se cura com a força das águas. Rompa o cerco aquático e derrote Thalassor, o Inflexível!",
    "completionReward": {
      "gems": 250,
      "xp": 380,
      "guaranteedChestTier": "noble",
      "title": "Mestre da Maré Reversa"
    },
    "unlockRequirement": {
      "minClearedDungeons": 3,
      "description": "Vença 3 masmorras para o modo Médio."
    },
    "floors": [
      {
        "name": "As Docas Submersas",
        "description": "Tubarões brutais rondam.",
        "gems": 45,
        "xp": 70,
        "monster": {
          "id": "m-tubarao-forte-d",
          "name": "Tubarão",
          "title": "Devorador da Costa",
          "powerLevel": "D",
          "beingForm": "Fera",
          "beingPower": "Não-usuário",
          "dimension": "humana",
          "maxHp": 3500,
          "baseDamage": 55,
          "agility": 95,
          "floorRole": "initial",
          "roleLabel": "Guardião Inicial",
          "loreDescription": "Fera forte (D).",
          "element": "crystal",
          "dialogue": "*Barbatana corta as águas*",
          "avatarIcon": "🦈",
          "currentIntent": {
            "type": "attack",
            "value": 55,
            "name": "Bote Abissal",
            "description": "Investida rápida."
          }
        }
      },
      {
        "name": "O Mercado de Coral",
        "description": "Magos tritões profissionais.",
        "gems": 60,
        "xp": 90,
        "monster": {
          "id": "m-tritao-prof-c",
          "name": "Tritão",
          "title": "Invocador de Torrentes",
          "powerLevel": "C",
          "beingForm": "Humanoide",
          "beingPower": "Mago",
          "dimension": "humana",
          "maxHp": 6200,
          "baseDamage": 75,
          "agility": 98,
          "floorRole": "strong",
          "roleLabel": "Elite / Mago",
          "loreDescription": "Tritão profissional (C).",
          "element": "crystal",
          "dialogue": "Afunde no esquecimento!",
          "avatarIcon": "🧜‍♂️",
          "currentIntent": {
            "type": "attack",
            "value": 95,
            "name": "Correnteza Lacerante",
            "description": "Lâminas de água."
          }
        }
      },
      {
        "name": "O Templo da Água Salgada",
        "description": "Especialistas das marés erguem barreiras.",
        "gems": 75,
        "xp": 110,
        "monster": {
          "id": "m-tritao-esp-b",
          "name": "Tritão",
          "title": "Canalizador do Abismo",
          "powerLevel": "B",
          "beingForm": "Humanoide",
          "beingPower": "Mago",
          "dimension": "humana",
          "maxHp": 9800,
          "baseDamage": 95,
          "agility": 104,
          "floorRole": "strong",
          "roleLabel": "Elite / Especialista",
          "loreDescription": "Tritão especialista (B).",
          "element": "crystal",
          "dialogue": "As canções do mar afogarão você!",
          "avatarIcon": "🧜‍♀️",
          "currentIntent": {
            "type": "heavy_attack",
            "value": 125,
            "name": "Vórtice Hipnótico",
            "description": "Redemoinho desestabilizador."
          }
        }
      },
      {
        "name": "O Trono da Maré",
        "description": "Thalassor levita sobre um vórtice gigante.",
        "gems": 110,
        "xp": 170,
        "monster": {
          "id": "m-boss-thalassor-a",
          "name": "Thalassor, o Inflexível",
          "title": "Mestre da Tempestade Marítima",
          "powerLevel": "A",
          "beingForm": "Humanoide",
          "beingPower": "Mago",
          "dimension": "humana",
          "maxHp": 16500,
          "baseDamage": 125,
          "agility": 108,
          "floorRole": "boss",
          "roleLabel": "Chefe de Masmorra",
          "loreDescription": "Tritão mestre (A).",
          "element": "crystal",
          "dialogue": "A superfície será engolida pelas ondas!",
          "avatarIcon": "🔱",
          "currentIntent": {
            "type": "heavy_attack",
            "value": 175,
            "name": "Prisão Aquática dos Mil Cortes",
            "description": "Pressão abissal!"
          }
        }
      }
    ]
  }),

  makeDungeon({
    "id": "dungeon-mare-dificil",
    "name": "As Ruínas Inundadas de Maré-Alta",
    "subtitle": "Costa de Safira — Modo Difícil (5 Andares)",
    "theme": "Thalassor & A Fúria Oceânica",
    "location": "Costa de Safira",
    "difficulty": "dificil",
    "bossRankDifficulty": "A+",
    "icon": "🌊",
    "description": "Thalassor alcançou o patamar de Grande Mestre nas ruínas submersas da cidade portuária, erguendo marés furiosas para varrer os humanos da costa. Enfrente a fúria oceânica do comandante tritão em seu poder máximo!",
    "completionReward": {
      "gems": 380,
      "xp": 550,
      "guaranteedChestTier": "ancestral",
      "title": "Lenda dos Sete Mares"
    },
    "unlockRequirement": {
      "minClearedDungeons": 5,
      "requiredRank": "ESPECIALISTA",
      "description": "Vença 5 masmorras e Rank Especialista."
    },
    "floors": [
      {
        "name": "As Docas Submersas",
        "description": "Megalodontes do véu noturno.",
        "gems": 50,
        "xp": 80,
        "monster": {
          "id": "m-tubarao-epico-c",
          "name": "Tubarão",
          "title": "Fera Épica dos Mares",
          "powerLevel": "C",
          "beingForm": "Fera",
          "beingPower": "Não-usuário",
          "dimension": "humana",
          "maxHp": 8000,
          "baseDamage": 90,
          "agility": 98,
          "floorRole": "initial",
          "roleLabel": "Guardião Inicial",
          "loreDescription": "Fera épica (C).",
          "element": "crystal",
          "dialogue": "*Rugido submerso*",
          "avatarIcon": "🦈",
          "currentIntent": {
            "type": "attack",
            "value": 90,
            "name": "Mordida Titânica",
            "description": "Quebra armaduras."
          }
        }
      },
      {
        "name": "O Mercado de Coral",
        "description": "Guarda de honra tritão.",
        "gems": 65,
        "xp": 100,
        "monster": {
          "id": "m-tritao-esp-2-b",
          "name": "Tritão",
          "title": "Defensor da Crista",
          "powerLevel": "B",
          "beingForm": "Humanoide",
          "beingPower": "Mago",
          "dimension": "humana",
          "maxHp": 14500,
          "baseDamage": 115,
          "agility": 104,
          "floorRole": "strong",
          "roleLabel": "Elite / Especialista",
          "loreDescription": "Tritão especialista (B).",
          "element": "crystal",
          "dialogue": "Para trás, invasores!",
          "avatarIcon": "🧜‍♂️",
          "currentIntent": {
            "type": "attack",
            "value": 150,
            "name": "Lança de Gelo",
            "description": "Perfura proteções."
          }
        }
      },
      {
        "name": "O Templo da Água Salgada",
        "description": "Espectros de marinheiros afogados.",
        "gems": 80,
        "xp": 125,
        "monster": {
          "id": "m-espectro-marinheiro-b",
          "name": "Espectro da Alma",
          "title": "Alma das Profundezas",
          "powerLevel": "B",
          "beingForm": "Monstro",
          "beingPower": "Manipulador",
          "dimension": "espiritual",
          "maxHp": 23000,
          "baseDamage": 140,
          "agility": 105,
          "floorRole": "strong",
          "roleLabel": "Elite / Espectro",
          "loreDescription": "Espectro especial (B).",
          "element": "dark",
          "dialogue": "Junte-se a nós no fundo...",
          "avatarIcon": "👻",
          "currentIntent": {
            "type": "heavy_attack",
            "value": 185,
            "name": "Grito das Profundezas",
            "description": "Abala a alma mágica."
          }
        }
      },
      {
        "name": "O Trono da Maré",
        "description": "A guarda pessoal de elite.",
        "gems": 95,
        "xp": 145,
        "monster": {
          "id": "m-guarda-elite-tritao-a",
          "name": "Tritão",
          "title": "Mestre Paladino Abissal",
          "powerLevel": "A",
          "beingForm": "Humanoide",
          "beingPower": "Mago",
          "dimension": "humana",
          "maxHp": 36000,
          "baseDamage": 180,
          "agility": 108,
          "floorRole": "strong",
          "roleLabel": "Elite / Mestre",
          "loreDescription": "Tritão mestre (A).",
          "element": "crystal",
          "dialogue": "O Grande Mestre não será interrompido!",
          "avatarIcon": "🛡️",
          "currentIntent": {
            "type": "heavy_attack",
            "value": 235,
            "name": "Impacto dos Sete Mares",
            "description": "Impacto hidráulico maciço."
          }
        }
      },
      {
        "name": "O Abismo das Ruínas",
        "description": "Thalassor ascendeu ao ápice do poder aquático.",
        "gems": 130,
        "xp": 200,
        "monster": {
          "id": "m-boss-thalassor-aplus",
          "name": "Thalassor, a Fúria Oceânica",
          "title": "Grande Mestre dos Oceanos",
          "powerLevel": "A+",
          "beingForm": "Humanoide",
          "beingPower": "Mago",
          "dimension": "humana",
          "maxHp": 62000,
          "baseDamage": 245,
          "agility": 114,
          "floorRole": "boss",
          "roleLabel": "Chefe de Masmorra",
          "loreDescription": "Tritão grande mestre (A+).",
          "element": "crystal",
          "dialogue": "Eu sou o próprio oceano que devorará sua arrogância!",
          "avatarIcon": "🔱",
          "currentIntent": {
            "type": "heavy_attack",
            "value": 330,
            "name": "Megatsunami do Colapso Abissal",
            "description": "Inunda a arena com água pressurizada!"
          }
        }
      }
    ]
  }),

  makeDungeon({
    "id": "dungeon-ravina-ogros",
    "name": "A Ravina dos Ogros da Rocha",
    "subtitle": "Desfiladeiro de Basalto — Nível Médio (4 Andares)",
    "theme": "Terra, Rochas & Força Bruta",
    "location": "Desfiladeiro de Basalto, Dimensão Humana",
    "difficulty": "medio",
    "bossRankDifficulty": "C",
    "icon": "🗿",
    "description": "Um clã de ogros de basalto bloqueou a passagem para as cidades do leste. Os mercadores pedem socorro: abra caminho pela ravina e derrote Gor’thak, o Patriarca.",
    "completionReward": {
      "gems": 200,
      "xp": 350,
      "guaranteedChestTier": "noble",
      "title": "Quebrador de Basalto"
    },
    "unlockRequirement": {
      "minClearedDungeons": 2,
      "description": "Vença pelo menos 2 aventuras para obter resistência contra impactos sísmicos."
    },
    "floors": [
      {
        "name": "A Fenda de Guarda",
        "description": "Batedores ogros patrulham as bordas da ravina arremessando calhaus.",
        "gems": 35,
        "xp": 60,
        "monster": {
          "id": "m-ogro-batedor",
          "name": "Ogro",
          "title": "Guerreiro de Rocha (Ardiloso, E)",
          "powerLevel": "E",
          "beingForm": "Humanoide",
          "beingPower": "Bárbaro",
          "dimension": "humana",
          "maxHp": 3200,
          "baseDamage": 52,
          "agility": 85,
          "floorRole": "initial",
          "roleLabel": "Inimigo Inicial",
          "loreDescription": "Ogro jovem cuja pele já exibe placas de rocha ígnea enrijecida.",
          "element": "crystal",
          "dialogue": "Humanos frágeis não passam da rocha sagrada!",
          "avatarIcon": "🧌",
          "currentIntent": {
            "type": "attack",
            "value": 52,
            "name": "Pancada com Bastão de Pedra",
            "description": "Golpeia com tronco petrificado causando 24 de dano."
          }
        }
      },
      {
        "name": "O Terraço das Pedras Voadoras",
        "description": "Artilharia bruta com pedregulhos gigantes arremessados do alto dos penhascos.",
        "gems": 45,
        "xp": 80,
        "monster": {
          "id": "m-ogro-arremessador",
          "name": "Ogro",
          "title": "Artilheiro do Clã (Forte, D)",
          "powerLevel": "D",
          "beingForm": "Humanoide",
          "beingPower": "Bárbaro",
          "dimension": "humana",
          "maxHp": 5600,
          "baseDamage": 70,
          "agility": 88,
          "floorRole": "strong",
          "roleLabel": "Inimigo Forte",
          "loreDescription": "Ergue monólitos de meia tonelada usando manipulação de peso terrestre.",
          "element": "crystal",
          "dialogue": "GRRR! Cai pedra em cima de mago petulante!",
          "avatarIcon": "🪨",
          "currentIntent": {
            "type": "heavy_attack",
            "value": 90,
            "name": "Arremesso de Monólito",
            "description": "Lança rocha descomunal desferindo 52 de dano esmagador."
          }
        }
      },
      {
        "name": "A Forja dos Martelos",
        "description": "Grak, o Destruidor de Muralhas, comanda a linha de elite com seu martelo titânico.",
        "gems": 55,
        "xp": 100,
        "monster": {
          "id": "m-grak-destruidor",
          "name": "Grak, o Destruidor",
          "title": "Campeão dos Ogros (Forte, D)",
          "powerLevel": "D",
          "beingForm": "Humanoide",
          "beingPower": "Criador",
          "dimension": "humana",
          "maxHp": 8800,
          "baseDamage": 90,
          "agility": 90,
          "floorRole": "strong",
          "roleLabel": "Campeão de Elite",
          "loreDescription": "Veterano temido que demoliu fortificações imperiais com marreta de obsidiana maciça.",
          "element": "crystal",
          "dialogue": "Eu derrubei a muralha de Aethelgard. Você não vai durar dois golpes!",
          "avatarIcon": "🔨",
          "currentIntent": {
            "type": "heavy_attack",
            "value": 120,
            "name": "Marretada Sísmica",
            "description": "Causa 62 de dano estilhaçando armaduras com choque tectônico."
          }
        }
      },
      {
        "name": "O Trono de Magma Petrificado",
        "description": "Gor’thak, o Patriarca Tectônico, repousa no trono esculpido no coração do basalto.",
        "gems": 85,
        "xp": 150,
        "monster": {
          "id": "m-boss-gorthak-patriarca",
          "name": "Gor’thak, o Patriarca",
          "title": "Monarca da Rocha Ancestral (Profissional, C)",
          "powerLevel": "C",
          "beingForm": "Humanoide",
          "beingPower": "Manipulador",
          "dimension": "humana",
          "maxHp": 15000,
          "baseDamage": 120,
          "agility": 94,
          "floorRole": "boss",
          "roleLabel": "Chefe de Masmorra",
          "loreDescription": "Patriarca milenar que fundiu seu coração a um núcleo de terra viva. Seus passos provocam tremores de terra.",
          "element": "crystal",
          "dialogue": "As montanhas estiveram aqui antes dos homens. As montanhas estarão aqui quando vocês virarem pó!",
          "avatarIcon": "👑",
          "currentIntent": {
            "type": "heavy_attack",
            "value": 170,
            "name": "Fissura Cataclísmica",
            "description": "Abre fenda no solo rochoso desferindo 90 de dano devastador."
          }
        }
      }
    ]
  }),

  makeDungeon({
    "id": "dungeon-refugio-costa",
    "name": "O Refúgio da Aliança da Costa",
    "subtitle": "Forte de Safira, Baía de Thalassor — Nível Médio (4 Andares)",
    "theme": "Tritões, Mar Profundo & Guardiões Marinhos",
    "location": "Forte de Safira, Dimensão Humana / Mar Profundo",
    "difficulty": "medio",
    "bossRankDifficulty": "B",
    "icon": "🔱",
    "description": "Piratas marinhos e tritões hostis cercaram o porto de Porto de Safira. Atenda ao chamado da marinha local, rompa o cerco costeiro e derrote Thalassor, o Comandante.",
    "completionReward": {
      "gems": 280,
      "xp": 500,
      "guaranteedChestTier": "noble",
      "title": "Campeão de Safira"
    },
    "unlockRequirement": {
      "minClearedDungeons": 3,
      "description": "Vença pelo menos 3 aventuras para receber salvo-conduto marítimo."
    },
    "floors": [
      {
        "name": "As Muralhas de Coral",
        "description": "Soldados tritões empunhando tridentes de prata vigiam a entrada da fortaleza.",
        "gems": 45,
        "xp": 80,
        "monster": {
          "id": "m-costa-soldado-tritao",
          "name": "Tritão",
          "title": "Guarda da Costa (Forte, D)",
          "powerLevel": "D",
          "beingForm": "Humanoide",
          "beingPower": "Manipulador",
          "dimension": "humana",
          "maxHp": 3600,
          "baseDamage": 56,
          "agility": 92,
          "floorRole": "initial",
          "roleLabel": "Inimigo Inicial",
          "loreDescription": "Guerreiro anfíbio treinado no manejo de armas com pontas de safira canalizadoras de correnteza.",
          "element": "crystal",
          "dialogue": "O Forte de Safira não aceita invasores terrestres sem salvo-conduto!",
          "avatarIcon": "🧜‍♂️",
          "currentIntent": {
            "type": "attack",
            "value": 56,
            "name": "Estocada de Tridente de Prata",
            "description": "Perfura com tridente de prata causando 36 de dano."
          }
        }
      },
      {
        "name": "O Pátio das Marés",
        "description": "Feiticeiras de água canalizam correntes frias para afastar intrusos.",
        "gems": 60,
        "xp": 110,
        "monster": {
          "id": "m-costa-feiticeira-mares",
          "name": "Tritão",
          "title": "Maga Aquática (Forte, D)",
          "powerLevel": "D",
          "beingForm": "Humanoide",
          "beingPower": "Mago",
          "dimension": "humana",
          "maxHp": 6200,
          "baseDamage": 74,
          "agility": 95,
          "floorRole": "strong",
          "roleLabel": "Inimigo Forte",
          "loreDescription": "Erudita das marés que conjura jatos de água pressurizada capazes de cortar carapaças de aço.",
          "element": "crystal",
          "dialogue": "A água é maleável, mas sob pressão corta até o mais forte escudo!",
          "avatarIcon": "💧",
          "currentIntent": {
            "type": "attack",
            "value": 96,
            "name": "Lâmina de Água Pressurizada",
            "description": "Dispara jato cortante causando 40 de dano hidrostático."
          }
        }
      },
      {
        "name": "O Fosso do Sentinela Abissal",
        "description": "Uma tartaruga quelônia gigante com couraça de safira guarda a antecâmara do comando.",
        "gems": 75,
        "xp": 140,
        "monster": {
          "id": "m-costa-quelonio-safira",
          "name": "Tubarão",
          "title": "Quimera dos Oceanos (Profissional, C)",
          "powerLevel": "C",
          "beingForm": "Fera",
          "beingPower": "Não-usuário",
          "dimension": "humana",
          "maxHp": 9800,
          "baseDamage": 95,
          "agility": 90,
          "floorRole": "strong",
          "roleLabel": "Defensor de Elite",
          "loreDescription": "Besta quimérica treinada pela guarnição de Thalassor com casca incrustada de cristais de gelo perene.",
          "element": "crystal",
          "dialogue": "*UUUUUMPH! A enorme carapaça reflete a luz das tochas com brilho azul cobalto!*",
          "avatarIcon": "🐢",
          "currentIntent": {
            "type": "heavy_attack",
            "value": 125,
            "name": "Impacto de Casco Titânico",
            "description": "Gira seu casco esmagador causando 75 de dano massivo."
          }
        }
      },
      {
        "name": "O Salão do Tridente Maior",
        "description": "O Comandante Thalassor da Costa testa pessoalmente o poder de quem ousa desafiar a Aliança.",
        "gems": 100,
        "xp": 200,
        "monster": {
          "id": "m-boss-thalassor-comandante",
          "name": "Thalassor, o Comandante",
          "title": "General das Forças Marítimas (Especialista, B)",
          "powerLevel": "B",
          "beingForm": "Humanoide",
          "beingPower": "Mago",
          "dimension": "humana",
          "maxHp": 17000,
          "baseDamage": 130,
          "agility": 102,
          "floorRole": "boss",
          "roleLabel": "Chefe de Masmorra",
          "loreDescription": "Nobre tritão líder da Aliança da Costa e mestre lendário em combinar lanças de gelo com esferas tempestuosas.",
          "element": "crystal",
          "dialogue": "Mostre seu valor, mago do continente! As marés de Safira não recuam perante meros aprendizes!",
          "avatarIcon": "🔱",
          "currentIntent": {
            "type": "heavy_attack",
            "value": 185,
            "name": "Tsunami de Safira Primordial",
            "description": "Conjura muralha de ondas congelantes causando 135 de dano de gelo."
          }
        }
      }
    ]
  }),

  makeDungeon({
    "id": "dungeon-pinaculo-medio",
    "name": "O Pináculo Cinzento",
    "subtitle": "Montanhas Dracônicas — Modo Médio (3 Andares)",
    "theme": "Grupo Vulcano & Draconianos",
    "location": "Montanhas Dracônicas",
    "difficulty": "medio",
    "bossRankDifficulty": "A+",
    "icon": "🌋",
    "description": "O território dos draconianos foi invadido pelas expansões humanas, e os draconianos, liderados pelos membros do Conselho Vulcano, declararam guerra aos magos. Impeça os draconianos e negocie novos tratados de paz entre as raças.",
    "completionReward": {
      "gems": 300,
      "xp": 450,
      "guaranteedChestTier": "noble",
      "title": "Reconhecido por Vulcano"
    },
    "unlockRequirement": {
      "minClearedDungeons": 3,
      "description": "Vença 3 masmorras para subir o vulcão."
    },
    "floors": [
      {
        "name": "As Encostas de Lava",
        "description": "Dragões guardam as encostas vulcânicas.",
        "gems": 60,
        "xp": 90,
        "monster": {
          "id": "m-dragao-encostas-c",
          "name": "Dragão",
          "title": "Besta Alada Incandescente",
          "powerLevel": "C",
          "beingForm": "Fera",
          "beingPower": "Mago",
          "dimension": "humana",
          "maxHp": 4000,
          "baseDamage": 60,
          "agility": 92,
          "floorRole": "initial",
          "roleLabel": "Guardião Inicial",
          "loreDescription": "Dragão jovem das montanhas vulcânicas.",
          "element": "fire",
          "dialogue": "*Rugido ensurdecedor ecoa pelas encostas*",
          "avatarIcon": "🐉",
          "currentIntent": {
            "type": "attack",
            "value": 60,
            "name": "Sopro Incinerador",
            "description": "Jato de fogo puro."
          }
        }
      },
      {
        "name": "O Ninho de Cinzas",
        "description": "Volcano, o Fogo do Vulcão, bloqueia a passagem.",
        "gems": 80,
        "xp": 120,
        "monster": {
          "id": "m-volcano-draconiano-b",
          "name": "Volcano, o Fogo do Vulcão",
          "title": "Draconiano Guardião da Cratera",
          "powerLevel": "B",
          "beingForm": "Humanoide",
          "beingPower": "Lutador",
          "dimension": "humana",
          "maxHp": 8000,
          "baseDamage": 88,
          "agility": 102,
          "floorRole": "strong",
          "roleLabel": "Elite / Draconiano",
          "loreDescription": "Draconiano guerreiro do Conselho Vulcano.",
          "element": "fire",
          "dialogue": "Os humanos invadiram nossa terra. Não passarão!",
          "avatarIcon": "🐲",
          "currentIntent": {
            "type": "heavy_attack",
            "value": 115,
            "name": "Soco do Dragão Solar",
            "description": "Calor maciço!"
          }
        }
      },
      {
        "name": "Os Portões Gênesis",
        "description": "Magmus aguarda com seus punhos incandescentes.",
        "gems": 120,
        "xp": 190,
        "monster": {
          "id": "m-boss-magmus-aplus",
          "name": "Magmus, o Punho de Magma",
          "title": "Draconiano Guardião (Grupo Vulcano)",
          "powerLevel": "A+",
          "beingForm": "Humanoide",
          "beingPower": "Lutador",
          "dimension": "humana",
          "maxHp": 16500,
          "baseDamage": 125,
          "agility": 112,
          "floorRole": "boss",
          "roleLabel": "Chefe de Masmorra",
          "loreDescription": "Draconiano comum (A+).",
          "element": "fire",
          "dialogue": "Humanos tolos... Provem seu valor!",
          "avatarIcon": "🐲",
          "currentIntent": {
            "type": "heavy_attack",
            "value": 175,
            "name": "Punho do Colapso Sísmico",
            "description": "Impacto destrutivo!"
          }
        }
      }
    ]
  }),

  makeDungeon({
    "id": "dungeon-pinaculo-dificil",
    "name": "O Pináculo Cinzento",
    "subtitle": "Montanhas Dracônicas — Modo Difícil (4 Andares)",
    "theme": "Pyra & A Fornalha Viva",
    "location": "Montanhas Dracônicas",
    "difficulty": "dificil",
    "bossRankDifficulty": "S",
    "icon": "🌋",
    "description": "O território dos draconianos foi invadido pelas expansões humanas, e os draconianos, liderados pelos membros do Conselho Vulcano, declararam guerra aos magos. Impeça os draconianos e negocie novos tratados de paz entre as raças.",
    "completionReward": {
      "gems": 450,
      "xp": 650,
      "guaranteedChestTier": "ancestral",
      "title": "Sobrevivente da Fornalha Dracônica"
    },
    "unlockRequirement": {
      "minClearedDungeons": 5,
      "requiredRank": "ESPECIALISTA",
      "description": "Vença 5 masmorras e Rank Especialista."
    },
    "floors": [
      {
        "name": "As Encostas de Lava",
        "description": "Dragões ancestrais patrulham as encostas.",
        "gems": 70,
        "xp": 100,
        "monster": {
          "id": "m-dragao-dificil-b",
          "name": "Dragão",
          "title": "Dragão das Chamas Profundas",
          "powerLevel": "B",
          "beingForm": "Fera",
          "beingPower": "Mago",
          "dimension": "humana",
          "maxHp": 8500,
          "baseDamage": 92,
          "agility": 98,
          "floorRole": "initial",
          "roleLabel": "Guardião Inicial",
          "loreDescription": "Dragão veterano das montanhas vulcânicas.",
          "element": "fire",
          "dialogue": "*Chamas rasgam o céu cinzento*",
          "avatarIcon": "🐉",
          "currentIntent": {
            "type": "attack",
            "value": 92,
            "name": "Sopro Incinerador",
            "description": "Jato de fogo puro."
          }
        }
      },
      {
        "name": "O Ninho de Cinzas",
        "description": "Volcano, o Fogo do Vulcão, lidera a vanguarda.",
        "gems": 90,
        "xp": 140,
        "monster": {
          "id": "m-volcano-dificil-a",
          "name": "Volcano, o Fogo do Vulcão",
          "title": "Draconiano Guardião da Cratera",
          "powerLevel": "A",
          "beingForm": "Humanoide",
          "beingPower": "Lutador",
          "dimension": "humana",
          "maxHp": 16000,
          "baseDamage": 128,
          "agility": 106,
          "floorRole": "strong",
          "roleLabel": "Elite / Draconiano",
          "loreDescription": "Draconiano guerreiro do Conselho Vulcano.",
          "element": "fire",
          "dialogue": "Vocês não ditarão as regras nas montanhas dracônicas!",
          "avatarIcon": "🐲",
          "currentIntent": {
            "type": "heavy_attack",
            "value": 165,
            "name": "Soco do Dragão Solar",
            "description": "Calor maciço!"
          }
        }
      },
      {
        "name": "Os Portões Gênesis",
        "description": "Magmus defende a entrada da fornalha.",
        "gems": 115,
        "xp": 175,
        "monster": {
          "id": "m-magmus-interm-aplus",
          "name": "Magmus, o Punho de Magma",
          "title": "Comandante da Vanguarda Dracônica",
          "powerLevel": "A+",
          "beingForm": "Humanoide",
          "beingPower": "Lutador",
          "dimension": "humana",
          "maxHp": 28000,
          "baseDamage": 175,
          "agility": 114,
          "floorRole": "strong",
          "roleLabel": "Elite / Draconiano",
          "loreDescription": "Draconiano comum (A+).",
          "element": "fire",
          "dialogue": "Minha lealdade ao Conselho é inabalável!",
          "avatarIcon": "🐲",
          "currentIntent": {
            "type": "heavy_attack",
            "value": 230,
            "name": "Impacto da Falha Sísmica",
            "description": "Impacto violento."
          }
        }
      },
      {
        "name": "A Fornalha Central",
        "description": "Pyra, a Forja Viva, comanda a guerra contra os magos.",
        "gems": 170,
        "xp": 260,
        "monster": {
          "id": "m-boss-pyra-s",
          "name": "Pyra, a Forja Viva",
          "title": "Conselheira de Vulcano (S)",
          "powerLevel": "S",
          "beingForm": "Humanoide",
          "beingPower": "Lutador",
          "dimension": "humana",
          "maxHp": 58000,
          "baseDamage": 245,
          "agility": 120,
          "floorRole": "boss",
          "roleLabel": "Chefe de Masmorra",
          "loreDescription": "Draconiana especial (S).",
          "element": "fire",
          "dialogue": "Enfrentará a fúria da Forja Viva!",
          "avatarIcon": "🔥",
          "currentIntent": {
            "type": "heavy_attack",
            "value": 310,
            "name": "Dança da Forja Incandescente",
            "description": "Queima total!"
          }
        }
      }
    ]
  }),

  makeDungeon({
    "id": "dungeon-pinaculo-expert",
    "name": "O Pináculo Cinzento",
    "subtitle": "Montanhas Dracônicas — Modo Expert (5 Andares)",
    "theme": "Igneous, o Líder de Vulcano",
    "location": "Montanhas Dracônicas",
    "difficulty": "expert",
    "bossRankDifficulty": "S+",
    "icon": "🌋",
    "description": "O território dos draconianos foi invadido pelas expansões humanas, e os draconianos, liderados pelos membros do Conselho Vulcano, declararam guerra aos magos. Impeça os draconianos e negocie novos tratados de paz entre as raças.",
    "completionReward": {
      "gems": 600,
      "xp": 900,
      "guaranteedChestTier": "ancestral",
      "title": "Tratado de Paz Dracônico"
    },
    "unlockRequirement": {
      "minClearedDungeons": 7,
      "requiredRank": "MESTRE",
      "description": "Vença 7 masmorras e Rank Mestre."
    },
    "floors": [
      {
        "name": "As Encostas de Lava",
        "description": "Dragões antigos protegem o acesso ao vulcão.",
        "gems": 75,
        "xp": 110,
        "monster": {
          "id": "m-dragao-exp-b",
          "name": "Dragão",
          "title": "Dragão Ancião da Cratera",
          "powerLevel": "B",
          "beingForm": "Fera",
          "beingPower": "Mago",
          "dimension": "humana",
          "maxHp": 20000,
          "baseDamage": 135,
          "agility": 98,
          "floorRole": "initial",
          "roleLabel": "Guardião Inicial",
          "loreDescription": "Dragão milenar das montanhas vulcânicas.",
          "element": "fire",
          "dialogue": "*Chamas primordiais rugem das alturas*",
          "avatarIcon": "🐉",
          "currentIntent": {
            "type": "attack",
            "value": 135,
            "name": "Sopro Incinerador",
            "description": "Jato de fogo puro."
          }
        }
      },
      {
        "name": "O Ninho de Cinzas",
        "description": "Volcano, o draconiano guerreiro de fogo.",
        "gems": 100,
        "xp": 150,
        "monster": {
          "id": "m-volcano-draconiano-aplus",
          "name": "Volcano, o Fogo do Vulcão",
          "title": "Draconiano Guardião da Cratera",
          "powerLevel": "A+",
          "beingForm": "Humanoide",
          "beingPower": "Lutador",
          "dimension": "humana",
          "maxHp": 40000,
          "baseDamage": 185,
          "agility": 112,
          "floorRole": "strong",
          "roleLabel": "Elite / Draconiano",
          "loreDescription": "Draconiano comum (A+).",
          "element": "fire",
          "dialogue": "Vocês ousam perturbar Igneous?!",
          "avatarIcon": "🐲",
          "currentIntent": {
            "type": "heavy_attack",
            "value": 245,
            "name": "Soco do Dragão Solar",
            "description": "Calor maciço!"
          }
        }
      },
      {
        "name": "Os Portões Gênesis",
        "description": "Magmus defende o caminho.",
        "gems": 120,
        "xp": 180,
        "monster": {
          "id": "m-magmus-expert-aplus",
          "name": "Magmus, o Punho de Magma",
          "title": "Comandante da Vanguarda Dracônica",
          "powerLevel": "A+",
          "beingForm": "Humanoide",
          "beingPower": "Lutador",
          "dimension": "humana",
          "maxHp": 70000,
          "baseDamage": 245,
          "agility": 114,
          "floorRole": "strong",
          "roleLabel": "Elite / Draconiano",
          "loreDescription": "Draconiano comum (A+).",
          "element": "fire",
          "dialogue": "Minha lealdade é inabalável!",
          "avatarIcon": "🐲",
          "currentIntent": {
            "type": "heavy_attack",
            "value": 330,
            "name": "Impacto da Falha Sísmica",
            "description": "Impacto violento."
          }
        }
      },
      {
        "name": "A Fornalha Central",
        "description": "Pyra luta com fervor redobrado.",
        "gems": 150,
        "xp": 220,
        "monster": {
          "id": "m-pyra-expert-s",
          "name": "Pyra, a Forja Viva",
          "title": "Conselheira de Vulcano",
          "powerLevel": "S",
          "beingForm": "Humanoide",
          "beingPower": "Lutador",
          "dimension": "humana",
          "maxHp": 115000,
          "baseDamage": 310,
          "agility": 120,
          "floorRole": "strong",
          "roleLabel": "Elite / Draconiano Superior",
          "loreDescription": "Draconiana especial (S).",
          "element": "fire",
          "dialogue": "Enfrentará o verdadeiro Deus da Chama!",
          "avatarIcon": "🔥",
          "currentIntent": {
            "type": "heavy_attack",
            "value": 415,
            "name": "Queima Espontânea",
            "description": "Incendeia a atmosfera."
          }
        }
      },
      {
        "name": "O Altar do Vulcão",
        "description": "Igneous, o ápice da raça dracônica.",
        "gems": 200,
        "xp": 300,
        "monster": {
          "id": "m-boss-igneous-splus",
          "name": "Igneous, o Gênio da Ignição",
          "title": "Líder Supremo de Vulcano (S+)",
          "powerLevel": "S+",
          "beingForm": "Humanoide",
          "beingPower": "Lutador",
          "dimension": "humana",
          "maxHp": 195000,
          "baseDamage": 410,
          "agility": 125,
          "floorRole": "boss",
          "roleLabel": "Chefe de Masmorra",
          "loreDescription": "Draconiano superior (S+). Força bruta cataclísmica.",
          "element": "fire",
          "dialogue": "Testemunhem o poder que moldou os continentes!",
          "avatarIcon": "👑",
          "currentIntent": {
            "type": "heavy_attack",
            "value": 560,
            "name": "Cataclismo da Supernova Vulcânica",
            "description": "Desintegração total em calor cataclísmico!"
          }
        }
      }
    ]
  }),

  makeDungeon({
    "id": "dungeon-bosque-elfico",
    "name": "O Bosque Proibido dos Elfos Ancestrais",
    "subtitle": "Floresta dos Murmúrios — Nível Médio-Avançado (4 Andares)",
    "theme": "Magia Élfica, Ar & Ilusões",
    "location": "Floresta dos Murmúrios, Dimensão Humana / Fronteira Espiritual",
    "difficulty": "medio",
    "difficultyLabel": "Médio-Avançado (4 Andares)",
    "bossRankDifficulty": "B",
    "icon": "🧝",
    "description": "O Bosque Proibido dos Elfos Ancestrais fechou suas barreiras e ilusões após o avanço das trevas. Prove seu valor mágico aos guardiões élficos e conquiste o respeito de Elenari.",
    "completionReward": {
      "gems": 350,
      "xp": 650,
      "guaranteedChestTier": "noble",
      "title": "Aliado dos Elfos"
    },
    "unlockRequirement": {
      "minClearedDungeons": 4,
      "description": "Vença pelo menos 4 aventuras para demonstrar respeito às tradições élficas."
    },
    "floors": [
      {
        "name": "O Véu das Folhas Suspensas",
        "description": "Sentinelas com mantos camuflados vigiam os galhos mais altos.",
        "gems": 60,
        "xp": 100,
        "monster": {
          "id": "m-elfos-sentinela-ar",
          "name": "Elfo",
          "title": "Vigia Silvestre (Forte, D)",
          "powerLevel": "D",
          "beingForm": "Humanoide",
          "beingPower": "Manipulador",
          "dimension": "humana",
          "maxHp": 4200,
          "baseDamage": 62,
          "agility": 96,
          "floorRole": "initial",
          "roleLabel": "Inimigo Inicial",
          "loreDescription": "Elfo ágil capaz de saltar de copa em copa sem emitir um único ruído no solo.",
          "element": "crystal",
          "dialogue": "O vento nos avisa quando estranhos pisam nas folhas sagradas.",
          "avatarIcon": "🍃",
          "currentIntent": {
            "type": "attack",
            "value": 62,
            "name": "Flecha Sibilante de Vento",
            "description": "Dispara flecha impulsionada por rajada causando 38 de dano."
          }
        }
      },
      {
        "name": "A Clareira dos Espelhos Esmeralda",
        "description": "Feiticeiros élficos projetam miragens para desorientar o senso de direção do invasor.",
        "gems": 75,
        "xp": 130,
        "monster": {
          "id": "m-elfos-ilusionista",
          "name": "Elfo",
          "title": "Tecedor de Miragens (Profissional, C)",
          "powerLevel": "C",
          "beingForm": "Humanoide",
          "beingPower": "Mago",
          "dimension": "humana",
          "maxHp": 7500,
          "baseDamage": 82,
          "agility": 98,
          "floorRole": "strong",
          "roleLabel": "Inimigo Forte",
          "loreDescription": "Mestre na arte de dobrar raios de sol e bruma criando cópias ilusórias de combate.",
          "element": "crystal",
          "dialogue": "Seus olhos só veem o que o bosque permite enxergar.",
          "avatarIcon": "🪞",
          "currentIntent": {
            "type": "attack",
            "value": 110,
            "name": "Rajada de Fótons Esmeralda",
            "description": "Lança feixe de luz mágica concentrada causando 55 de dano."
          }
        }
      },
      {
        "name": "O Círculo dos Menires Élficos",
        "description": "O Arquidruida da Árvore Primordial invoca raízes de retenção cósmica.",
        "gems": 95,
        "xp": 170,
        "monster": {
          "id": "m-elfos-arquidruida",
          "name": "Elfo",
          "title": "Guardião do Teixo Ancestral (Profissional, C)",
          "powerLevel": "C",
          "beingForm": "Humanoide",
          "beingPower": "Criador",
          "dimension": "humana",
          "maxHp": 12000,
          "baseDamage": 105,
          "agility": 96,
          "floorRole": "strong",
          "roleLabel": "Guardião dos Menires",
          "loreDescription": "Canalizador telúrico de quatro séculos de idade ligado simbioticamente às raízes do Teixo Maior.",
          "element": "crystal",
          "dialogue": "O teixo absorveu magias de mil batalhas. Sua energia não me tocará!",
          "avatarIcon": "🌿",
          "currentIntent": {
            "type": "heavy_attack",
            "value": 140,
            "name": "Espinhos da Árvore Mãe",
            "description": "Erompe raízes espinhosas do chão causando 85 de dano contínuo."
          }
        }
      },
      {
        "name": "O Pavilhão da Alta Sacerdotisa",
        "description": "A Alta Sacerdotisa Elenari dos Murmúrios avalia a pureza de espírito do desafiante.",
        "gems": 120,
        "xp": 250,
        "monster": {
          "id": "m-boss-elenari-sacerdotisa",
          "name": "Elenari, Alta Sacerdotisa",
          "title": "Senhora do Bosque Eterno (Especialista, B)",
          "powerLevel": "B",
          "beingForm": "Humanoide",
          "beingPower": "Mago",
          "dimension": "humana",
          "maxHp": 21000,
          "baseDamage": 140,
          "agility": 104,
          "floorRole": "boss",
          "roleLabel": "Chefe de Masmorra",
          "loreDescription": "Matriarca dos elfos que domina o sopro do ar puro e as bênçãos estelares da Dimensão Espiritual.",
          "element": "crystal",
          "dialogue": "Se você busca o poder primordial, primeiro prove que sua mente não se curvará às sombras!",
          "avatarIcon": "👑",
          "currentIntent": {
            "type": "heavy_attack",
            "value": 200,
            "name": "Tempestade de Pétalas Astrais",
            "description": "Conjura ciclone de lâminas astrais causando 140 de dano mágico penetrante."
          }
        }
      }
    ]
  }),

  makeDungeon({
    "id": "dungeon-fenda-espectros",
    "name": "O Escape do Anjo Alban",
    "subtitle": "Deserto Norte & Fenda Espiritual — Nível Difícil (5 Andares)",
    "theme": "Revolução de Alban, Almas Vingativas & Fenda Espiritual",
    "location": "Deserto Norte, Mundo Humano • Fenda Espiritual",
    "difficulty": "dificil",
    "bossRankDifficulty": "A",
    "icon": "🪽",
    "description": "O anjo caído Alban lidera uma revolução que busca exterminar os magos, pois Kohn Zencard e Bia Noir ajudaram a prendê-lo há 300 anos atrás. Alban escapou do selo e criou uma fenda que liga a Dimensão Espiritual ao Deserto Norte, no Mundo Humano, levando consigo um exército de almas vingativas e espíritos amaldiçoados. Uma missão convoca magos experientes das redondezas para conter a ameaça iminente.",
    "completionReward": {
      "gems": 500,
      "xp": 1000,
      "guaranteedChestTier": "ancestral",
      "title": "Contensor de Alban"
    },
    "unlockRequirement": {
      "minClearedDungeons": 5,
      "requiredRank": "ESPECIALISTA",
      "description": "Requer 5 aventuras vencidas e patente de Especialista para enfrentar o exército espiritual de Alban."
    },
    "floors": [
      {
        "name": "Estrada de Areia",
        "description": "Almas vingativas marcham pela rota de dunas rumo às cidades humanas.",
        "gems": 60,
        "xp": 120,
        "monster": {
          "id": "m-espectro-sombrio",
          "name": "Espectro Sombrio",
          "title": "Batedor da Fenda (Profissional, C)",
          "powerLevel": "C",
          "beingForm": "Monstro",
          "beingPower": "Manipulador",
          "dimension": "espiritual",
          "maxHp": 8000,
          "baseDamage": 88,
          "agility": 96,
          "floorRole": "initial",
          "roleLabel": "Inimigo Inicial",
          "loreDescription": "Espectro envolto em areia enegrecida enviado por Alban para patrulhar a entrada do Deserto Norte.",
          "element": "dark",
          "dialogue": "Nenhum mago passará vivo por esta estrada...",
          "avatarIcon": "👤",
          "currentIntent": {
            "type": "attack",
            "value": 88,
            "name": "Toque Espectral Gélido",
            "description": "Drena calor vital causando 88 de dano de sombra."
          }
        }
      },
      {
        "name": "Areias Quentes",
        "description": "Chamas espirituais aquecem as dunas onde os espectros da alma convergem.",
        "gems": 80,
        "xp": 150,
        "monster": {
          "id": "m-espectro-chamas-azuis",
          "name": "Espectro da Alma",
          "title": "Entidade de Chamas Etéreas (Profissional, C)",
          "powerLevel": "C",
          "beingForm": "Monstro",
          "beingPower": "Manipulador",
          "dimension": "espiritual",
          "maxHp": 13500,
          "baseDamage": 110,
          "agility": 98,
          "floorRole": "strong",
          "roleLabel": "Inimigo Forte",
          "loreDescription": "Espírito vingativo nascido do calor sufocante das dunas após a ruptura do selo de Alban.",
          "element": "fire",
          "dialogue": "Queime conosco nas areias da vingança!",
          "avatarIcon": "🔥",
          "currentIntent": {
            "type": "attack",
            "value": 145,
            "name": "Labareda Ectoplásmica",
            "description": "Desfere labareda espiritual que consome a energia do adversário."
          }
        }
      },
      {
        "name": "Planície de Sal",
        "description": "Espíritos amaldiçoados das antigas guerras espreitam sobre a crosta alva do deserto.",
        "gems": 100,
        "xp": 200,
        "monster": {
          "id": "m-espirito-goblin-maligno",
          "name": "Espírito do Goblin Maligno",
          "title": "Saqueador Amaldiçoado (Especialista, B)",
          "powerLevel": "B",
          "beingForm": "Monstro",
          "beingPower": "Assassino",
          "dimension": "espiritual",
          "maxHp": 22000,
          "baseDamage": 135,
          "agility": 102,
          "floorRole": "strong",
          "roleLabel": "Inimigo Forte",
          "loreDescription": "Alma rancorosa de um antigo saqueador goblin reanimada por Alban para emboscar magos na planície.",
          "element": "dark",
          "dialogue": "Alban prometeu a queda dos magos... hoje você cai na planície!",
          "avatarIcon": "👺",
          "currentIntent": {
            "type": "heavy_attack",
            "value": 180,
            "name": "Emboscada Espectral",
            "description": "Golpeia pelas sombras com lâmina amaldiçoada."
          }
        }
      },
      {
        "name": "Grande Cânion do Norte",
        "description": "Um colosso espiritual guarda as paredes do cânion que levam até a fenda aberta.",
        "gems": 120,
        "xp": 240,
        "monster": {
          "id": "m-espirito-gigante-anciao",
          "name": "Espírito do Gigante Ancião",
          "title": "Colosso Ancestral (Especialista, B)",
          "powerLevel": "B",
          "beingForm": "Monstro",
          "beingPower": "Lutador",
          "dimension": "espiritual",
          "maxHp": 35000,
          "baseDamage": 170,
          "agility": 104,
          "floorRole": "strong",
          "roleLabel": "Guardião do Cânion",
          "loreDescription": "Espírito monumental de um gigante antigo convocado por Alban para esmagar os reforços da ordem.",
          "element": "earth",
          "dialogue": "O cânion tremerá sob meus passos antes que alcance o Anjo Caído!",
          "avatarIcon": "🗿",
          "currentIntent": {
            "type": "heavy_attack",
            "value": 230,
            "name": "Esmagamento do Cânion",
            "description": "Impacto tectônico devastador que abala toda a arena."
          }
        }
      },
      {
        "name": "Desfiladeiro da Fenda Espiritual",
        "description": "Diante da fenda que une as dimensões, Alban comanda a revolução contra os magos.",
        "gems": 140,
        "xp": 290,
        "monster": {
          "id": "m-boss-alban-anjo-caido",
          "name": "Alban, o Anjo Caído",
          "title": "Líder da Revolução (Mestre, A)",
          "powerLevel": "A",
          "beingForm": "Humanoide",
          "beingPower": "Mago",
          "dimension": "espiritual",
          "maxHp": 58000,
          "baseDamage": 225,
          "agility": 108,
          "floorRole": "boss",
          "roleLabel": "Chefe de Masmorra",
          "loreDescription": "Preso há 300 anos por Kohn Zencard e Bia Noir, Alban rompeu o selo e abriu a fenda espiritual para liderar uma revolução contra todos os magos.",
          "element": "dark",
          "dialogue": "Trezentos anos acorrentado por Kohn Zencard e Bia Noir... Agora os magos pagarão com a extinção!",
          "avatarIcon": "🪽",
          "currentIntent": {
            "type": "heavy_attack",
            "value": 320,
            "name": "Sentença da Asa Caída",
            "description": "Desfere energia sombria e celestial da fenda espiritual."
          }
        }
      }
    ]
  }),

  makeDungeon({
    "id": "dungeon-sepulcro-dificil",
    "name": "O Sepulcro das Sombras",
    "subtitle": "Cerco à Capital — Modo Difícil (5 Andares)",
    "theme": "Organização das Sombras & Revolta na Capital",
    "location": "Capital do Reino, Dimensão Humana",
    "difficulty": "dificil",
    "bossRankDifficulty": "A+",
    "icon": "🏛️",
    "description": "Magos bárbaros, humanos e elfos, insatisfeitos com a derrota dos grupos bárbaros na batalha de 300 anos atrás, reuniram-se nas ruínas da antiga Academia de Magia do Oeste e marcharam sobre a Capital. Confronte a organização das Sombras e impeça a quebra da ordem!",
    "completionReward": {
      "gems": 500,
      "xp": 750,
      "guaranteedChestTier": "ancestral",
      "title": "Defensor da Capital"
    },
    "unlockRequirement": {
      "minClearedDungeons": 6,
      "requiredRank": "MESTRE",
      "description": "Vença 6 masmorras e Rank Mestre."
    },
    "floors": [
      {
        "name": "Bem-vindo à Capital",
        "description": "Os portões da Capital foram tomados por batedores e por Rive, Sombra 5.",
        "gems": 70,
        "xp": 110,
        "monster": {
          "id": "m-sombra-rive",
          "name": "Rive, Sombra 5",
          "title": "Vanguarda das Sombras (Mestre, A)",
          "powerLevel": "A",
          "beingForm": "Humanoide",
          "beingPower": "Mago",
          "dimension": "humana",
          "maxHp": 11500,
          "baseDamage": 110,
          "agility": 102,
          "floorRole": "boss",
          "roleLabel": "Sombra 5",
          "loreDescription": "Quinto posto da organização das Sombras, especialista em selos ilusórios que fecham os portões da Capital.",
          "element": "dark",
          "dialogue": "A Capital pertence às Sombras agora. Nenhum mago da ordem passará pelos portões!",
          "avatarIcon": "🌑",
          "currentIntent": {
            "type": "attack",
            "value": 110,
            "name": "Lâmina do Véu Índigo",
            "description": "Corta a guarda com magia sombria."
          }
        }
      },
      {
        "name": "Salão de Guildas",
        "description": "Rifour, Sombra 4, lidera a ocupação do Salão de Guildas.",
        "gems": 100,
        "xp": 160,
        "monster": {
          "id": "m-sombra-rifour",
          "name": "Rifour, Sombra 4",
          "title": "Inquisidor das Guildas (Mestre, A)",
          "powerLevel": "A",
          "beingForm": "Humanoide",
          "beingPower": "Mago",
          "dimension": "humana",
          "maxHp": 19500,
          "baseDamage": 145,
          "agility": 105,
          "floorRole": "boss",
          "roleLabel": "Sombra 4",
          "loreDescription": "Quarto posto das Sombras, um elfo renegado que incendeia os registros das guildas.",
          "element": "fire",
          "dialogue": "Trezentas eras de humilhação acabam hoje entre as cinzas deste salão!",
          "avatarIcon": "🔥",
          "currentIntent": {
            "type": "heavy_attack",
            "value": 180,
            "name": "Chama Rubra do Exílio",
            "description": "Dispara fogo sombrio devastador."
          }
        }
      },
      {
        "name": "Ministério da Magia",
        "description": "Rothree, Sombra 3, bloqueia os arquivos do Ministério da Magia.",
        "gems": 130,
        "xp": 210,
        "monster": {
          "id": "m-sombra-rothree",
          "name": "Rothree, Sombra 3",
          "title": "Estrategista das Sombras (Mestre, A)",
          "powerLevel": "A",
          "beingForm": "Humanoide",
          "beingPower": "Mago",
          "dimension": "humana",
          "maxHp": 30000,
          "baseDamage": 175,
          "agility": 107,
          "floorRole": "boss",
          "roleLabel": "Sombra 3",
          "loreDescription": "Terceiro posto das Sombras, mestre em fortificações rúnicas e negação de mana.",
          "element": "earth",
          "dialogue": "O Ministério caiu. Sua magia não encontrará brecha na minha muralha!",
          "avatarIcon": "🛡️",
          "currentIntent": {
            "type": "defend",
            "value": 115,
            "shieldValue": 750,
            "name": "Bastião Esmeralda",
            "description": "Ergue escudo maciço e contra-ataca."
          }
        }
      },
      {
        "name": "Hall do Rei Mago",
        "description": "Rutwo, Sombra 2, aguarda no Hall do Rei Mago.",
        "gems": 160,
        "xp": 260,
        "monster": {
          "id": "m-sombra-rutwo",
          "name": "Rutwo, Sombra 2",
          "title": "Braço Direito da Revolta (Grande Mestre, A+)",
          "powerLevel": "A+",
          "beingForm": "Humanoide",
          "beingPower": "Mago",
          "dimension": "humana",
          "maxHp": 44000,
          "baseDamage": 215,
          "agility": 110,
          "floorRole": "boss",
          "roleLabel": "Sombra 2",
          "loreDescription": "Segundo posto das Sombras, capaz de condensar mares abissais em lanças implacáveis.",
          "element": "water",
          "dialogue": "Apenas os mais fortes pisam no Hall do Rei Mago. Mostre seu valor!",
          "avatarIcon": "🌊",
          "currentIntent": {
            "type": "heavy_attack",
            "value": 265,
            "name": "Maré Abissal",
            "description": "Afoga o campo em pressão esmagadora."
          }
        }
      },
      {
        "name": "Sala do Rei Mago",
        "description": "Ryone, Sombra 1, comanda a tomada da Sala do Rei Mago.",
        "gems": 220,
        "xp": 360,
        "monster": {
          "id": "m-sombra-ryone",
          "name": "Ryone, Sombra 1",
          "title": "Comandante Supremo das Sombras (Grande Mestre, A+)",
          "powerLevel": "A+",
          "beingForm": "Humanoide",
          "beingPower": "Mago",
          "dimension": "humana",
          "maxHp": 68000,
          "baseDamage": 275,
          "agility": 113,
          "floorRole": "boss",
          "roleLabel": "Chefe de Masmorra",
          "loreDescription": "Primeiro posto visível das Sombras, um arquimago renegado que lidera a invasão à Sala do Rei Mago.",
          "element": "dark",
          "dialogue": "O trono do Rei Mago cairá hoje e uma nova era se erguerá sobre a Capital!",
          "avatarIcon": "👑",
          "currentIntent": {
            "type": "heavy_attack",
            "value": 350,
            "name": "Juízo do Eclipse Dourado",
            "description": "Desfere golpe supremo sombrio."
          }
        }
      }
    ]
  }),

  makeDungeon({
    "id": "dungeon-sepulcro-expert",
    "name": "O Sepulcro das Sombras",
    "subtitle": "Cerco à Capital — Modo Expert (5 Andares)",
    "theme": "Organização das Sombras & Observador do Vazio",
    "location": "Capital do Reino, Dimensão Humana",
    "difficulty": "expert",
    "bossRankDifficulty": "S+",
    "icon": "🏛️",
    "description": "Magos bárbaros, humanos e elfos, insatisfeitos com a derrota dos grupos bárbaros na batalha de 300 anos atrás, reuniram-se nas ruínas da antiga Academia de Magia do Oeste e marcharam sobre a Capital. Para a surpresa dos guardas, o líder da revolta é o poderoso Observador que fugiu do Vazio: Ro, o Olho do Apocalipse. Confronte a organização das Sombras e impeça a quebra da ordem!",
    "completionReward": {
      "gems": 800,
      "xp": 1200,
      "guaranteedChestTier": "ancestral",
      "title": "Salvador da Capital"
    },
    "unlockRequirement": {
      "minClearedDungeons": 8,
      "requiredRank": "GRANDE_MESTRE",
      "description": "Vença 8 masmorras e Rank Grande Mestre."
    },
    "floors": [
      {
        "name": "Bem-vindo à Capital",
        "description": "Rifour, Sombra 4, defende a entrada da Capital em chamas.",
        "gems": 90,
        "xp": 150,
        "monster": {
          "id": "m-sombra-rifour",
          "name": "Rifour, Sombra 4",
          "title": "Vanguarda das Sombras (Mestre, A)",
          "powerLevel": "A",
          "beingForm": "Humanoide",
          "beingPower": "Mago",
          "dimension": "humana",
          "maxHp": 38000,
          "baseDamage": 195,
          "agility": 105,
          "floorRole": "boss",
          "roleLabel": "Sombra 4",
          "loreDescription": "Quarto posto das Sombras, responsável pelo cerco inicial aos portões da Capital.",
          "element": "fire",
          "dialogue": "Trezentas eras de espera terminam hoje. A Capital queimará!",
          "avatarIcon": "🔥",
          "currentIntent": {
            "type": "heavy_attack",
            "value": 250,
            "name": "Chama Rubra do Exílio",
            "description": "Dispara fogo sombrio devastador."
          }
        }
      },
      {
        "name": "Salão de Guildas",
        "description": "Rothree, Sombra 3, controla o Salão de Guildas.",
        "gems": 130,
        "xp": 210,
        "monster": {
          "id": "m-sombra-rothree",
          "name": "Rothree, Sombra 3",
          "title": "Estrategista das Sombras (Grande Mestre, A+)",
          "powerLevel": "A+",
          "beingForm": "Humanoide",
          "beingPower": "Mago",
          "dimension": "humana",
          "maxHp": 68000,
          "baseDamage": 265,
          "agility": 108,
          "floorRole": "boss",
          "roleLabel": "Sombra 3",
          "loreDescription": "Terceiro posto das Sombras, mestre em fortificações rúnicas no Salão de Guildas.",
          "element": "earth",
          "dialogue": "As guildas se ajoelharam. Agora é a sua vez!",
          "avatarIcon": "🛡️",
          "currentIntent": {
            "type": "defend",
            "value": 190,
            "shieldValue": 1600,
            "name": "Bastião Esmeralda",
            "description": "Ergue escudo maciço e contra-ataca."
          }
        }
      },
      {
        "name": "Ministério da Magia",
        "description": "Rutwo, Sombra 2, domina o Ministério da Magia.",
        "gems": 170,
        "xp": 280,
        "monster": {
          "id": "m-sombra-rutwo",
          "name": "Rutwo, Sombra 2",
          "title": "Lorde das Profundezas (Grande Mestre, A+)",
          "powerLevel": "A+",
          "beingForm": "Humanoide",
          "beingPower": "Mago",
          "dimension": "humana",
          "maxHp": 115000,
          "baseDamage": 335,
          "agility": 112,
          "floorRole": "boss",
          "roleLabel": "Sombra 2",
          "loreDescription": "Segundo posto das Sombras, que corrompeu os selos do Ministério da Magia.",
          "element": "water",
          "dialogue": "Nenhum decreto do Ministério salvará você agora.",
          "avatarIcon": "🌊",
          "currentIntent": {
            "type": "heavy_attack",
            "value": 420,
            "name": "Maré Abissal",
            "description": "Afoga o campo em pressão esmagadora."
          }
        }
      },
      {
        "name": "Hall do Rei Mago",
        "description": "Ryone, Sombra 1, guarda as portas da Sala do Rei Mago.",
        "gems": 220,
        "xp": 360,
        "monster": {
          "id": "m-sombra-ryone",
          "name": "Ryone, Sombra 1",
          "title": "Primeiro Posto das Sombras (Superior, S)",
          "powerLevel": "S",
          "beingForm": "Humanoide",
          "beingPower": "Mago",
          "dimension": "humana",
          "maxHp": 185000,
          "baseDamage": 430,
          "agility": 116,
          "floorRole": "boss",
          "roleLabel": "Sombra 1",
          "loreDescription": "O mais forte dos Sombras mortais, devoto absoluto à vontade de Ro.",
          "element": "dark",
          "dialogue": "Eu abrirei caminho para o Olho do Apocalipse reinar sobre este mundo!",
          "avatarIcon": "⚔️",
          "currentIntent": {
            "type": "heavy_attack",
            "value": 540,
            "name": "Juízo do Eclipse Dourado",
            "description": "Desfere golpe supremo sombrio."
          }
        }
      },
      {
        "name": "Sala do Rei Mago",
        "description": "Ro, o Olho do Apocalipse, aguarda no trono da Capital.",
        "gems": 320,
        "xp": 550,
        "monster": {
          "id": "m-boss-ro-splus",
          "name": "Ro, o Olho do Apocalipse",
          "title": "Líder das Sombras (Observador, S+)",
          "powerLevel": "S+",
          "beingForm": "Humanoide",
          "beingPower": "Mago",
          "dimension": "vazio",
          "maxHp": 320000,
          "baseDamage": 560,
          "agility": 124,
          "floorRole": "boss",
          "roleLabel": "Chefe de Masmorra",
          "loreDescription": "Observador que escapou da Dimensão do Vazio para liderar a revolta das Sombras e mergulhar a Capital em trevas.",
          "element": "void",
          "dialogue": "Eu já vi a queda desta Capital e a sua derrota milênios antes. Você não pode mudar o futuro.",
          "avatarIcon": "👁️",
          "currentIntent": {
            "type": "heavy_attack",
            "value": 700,
            "name": "Colapso da Singularidade Mental",
            "description": "Destrói a mente com energia do Vazio!"
          }
        }
      }
    ]
  }),

  makeDungeon({
    "id": "dungeon-laboratorio-kairo",
    "name": "Corrupção do Grande Mestre Kairo Sensen",
    "subtitle": "Subsolos Ocultos da Academia Oeste — Nível Difícil/Expert (5 Andares)",
    "theme": "Transmutação, Quimeras & Ciência Arcana Proibida",
    "location": "Subsolos da Academia de Magia do Oeste, Dimensão Humana / Vazio",
    "difficulty": "dificil",
    "difficultyLabel": "Difícil/Expert (5 Andares)",
    "bossRankDifficulty": "S",
    "icon": "⚗️",
    "description": "A humanidade perdeu seu mago mais brilhante da última década para a corrupção das Sombras. Os magos mais poderosos do mundo foram convocados para conter a ameaça iminente. O planeta clama por você — torne-se o salvador e derrote Kairo Sensen!",
    "completionReward": {
      "gems": 800,
      "xp": 1800,
      "guaranteedChestTier": "ancestral",
      "title": "Flagelo da Alquimia"
    },
    "unlockRequirement": {
      "minClearedDungeons": 6,
      "requiredRank": "MESTRE",
      "description": "Requer 6 aventuras vencidas e patente de Mestre para romper as runas de isolamento alquímico."
    },
    "floors": [
      {
        "name": "O Tanque de Quimeras Primitivas",
        "description": "Tubos de vidro quebrados vazam líquido amniótico de homúnculos mutantes.",
        "gems": 100,
        "xp": 250,
        "monster": {
          "id": "m-kairo-homunculo",
          "name": "Humano",
          "title": "Discípulo Mutado de Kairo (Especialista, B)",
          "powerLevel": "B",
          "beingForm": "Humanoide",
          "beingPower": "Mago",
          "dimension": "humana",
          "maxHp": 9500,
          "baseDamage": 98,
          "agility": 100,
          "floorRole": "initial",
          "roleLabel": "Inimigo Inicial",
          "loreDescription": "Criatura sintética combinando órgãos de répteis com núcleos de mana cristalina.",
          "element": "void",
          "dialogue": "Glub... Pai... Dor... Eliminar intrusos!",
          "avatarIcon": "🧬",
          "currentIntent": {
            "type": "attack",
            "value": 98,
            "name": "Garras Ácidas Sintéticas",
            "description": "Rasga com garras embebidas em ácido transmutante causando 85 de dano."
          }
        }
      },
      {
        "name": "A Oficina de Autômatos de Éter",
        "description": "Construtos metálicos movidos por baterias de mana negra marcham em defesa do setor.",
        "gems": 130,
        "xp": 320,
        "monster": {
          "id": "m-kairo-automato",
          "name": "Homem-Fera",
          "title": "Cobaia Caçadora de Kairo (Especialista, B)",
          "powerLevel": "B",
          "beingForm": "Humanoide",
          "beingPower": "Assassino",
          "dimension": "humana",
          "maxHp": 16000,
          "baseDamage": 125,
          "agility": 102,
          "floorRole": "strong",
          "roleLabel": "Inimigo Forte",
          "loreDescription": "Forjado em ligas metálicas resistentes a magias de calor e impulsionado por pistões arcanos.",
          "element": "crystal",
          "dialogue": "*BIP-CLANG! Protocolo de segurança ativado. Intruso detectado para extermínio.*",
          "avatarIcon": "🤖",
          "currentIntent": {
            "type": "heavy_attack",
            "value": 165,
            "name": "Broca de Perfuração Arcana",
            "description": "Dispara broca de alta rotação causando 135 de dano de perfuração."
          }
        }
      },
      {
        "name": "O Viveiro da Besta Trimorfa",
        "description": "Uma quimera alada gigante que combina partes de leão, serpente e gárgula de basalto.",
        "gems": 160,
        "xp": 400,
        "monster": {
          "id": "m-kairo-quimera-trimorfa",
          "name": "Rastejante Abissal",
          "title": "Aberração do Vazio de Kairo (Mestre, A)",
          "powerLevel": "A",
          "beingForm": "Monstro",
          "beingPower": "Manipulador",
          "dimension": "vazio",
          "maxHp": 26000,
          "baseDamage": 155,
          "agility": 106,
          "floorRole": "strong",
          "roleLabel": "Predador Apex",
          "loreDescription": "O ápice da engenharia biológica de Kairo: asas de morcego cósmico e três cabeças independentes.",
          "element": "chaos",
          "dialogue": "ROOOAAAR! *As três cabeças rugem simultaneamente cuspindo chamas e névoa gravitacional!*",
          "avatarIcon": "🐉",
          "currentIntent": {
            "type": "heavy_attack",
            "value": 210,
            "name": "Tríplice Sopro Elemental",
            "description": "Expele fogo, gelo e vazio causando 195 de dano catastrófico."
          }
        }
      },
      {
        "name": "A Arena de Testes de Combate",
        "description": "Albatraz Sensen bloqueia o acesso à câmara principal de Kairo.",
        "gems": 200,
        "xp": 500,
        "monster": {
          "id": "m-albatraz-sensen",
          "name": "Albatraz Sensen",
          "title": "Guardião do Círculo de Kairo (Mestre, A)",
          "powerLevel": "A",
          "beingForm": "Humanoide",
          "beingPower": "Mago",
          "dimension": "humana",
          "maxHp": 40000,
          "baseDamage": 190,
          "agility": 112,
          "floorRole": "strong",
          "roleLabel": "Guardião de Elite",
          "loreDescription": "Mago combatente da linhagem Sensen leal aos experimentos de Kairo, capaz de canalizar lâminas de mana sintonizada.",
          "element": "void",
          "dialogue": "Você chegou longe, mas ninguém atravessará esta arena para interromper os planos de Kairo Sensen!",
          "avatarIcon": "⚔️",
          "currentIntent": {
            "type": "heavy_attack",
            "value": 260,
            "name": "Dança das Mil Lâminas Etéreas",
            "description": "Executa investida em altíssima velocidade causando 215 de dano lacerante."
          }
        }
      },
      {
        "name": "O Sanctum da Singularidade Biológica",
        "description": "Kairo Sensen aguarda diante do núcleo de transmutação universal.",
        "gems": 250,
        "xp": 650,
        "monster": {
          "id": "m-boss-kairo-sensen-master",
          "name": "Kairo Sensen",
          "title": "O Conjurador Corrompido (Superior, S)",
          "powerLevel": "S",
          "beingForm": "Humanoide",
          "beingPower": "Mago",
          "dimension": "humana",
          "maxHp": 68000,
          "baseDamage": 260,
          "agility": 114,
          "floorRole": "boss",
          "roleLabel": "Chefe de Masmorra",
          "loreDescription": "Gênio precoce sem precedentes. Salvou incontáveis metrópoles de infestações colossais de monstros e feras míticas. Contudo, ao mergulhar nos segredos arcanos de controle mental dos monges antigos da família Sensen, sua mente foi corrompida pelo delírio de onipotência antes de ser contido por Kohn Zencard.",
          "element": "void",
          "dialogue": "Os Guardiões chamam minha ciência de heresia. Eu chamo de evolução inescapável. Venha contemplar o futuro!",
          "avatarIcon": "🧙‍♂️",
          "currentIntent": {
            "type": "heavy_attack",
            "value": 370,
            "name": "Transmutação da Matéria Primordial",
            "description": "Reescreve a estrutura molecular do alvo causando 315 de dano devastador!"
          }
        }
      }
    ]
  }),

  makeDungeon({
    "id": "dungeon-vortice-vazio",
    "name": "O Vórtice do Vazio Abissal",
    "subtitle": "Olho do Abismo Cósmico — Nível Expert (5 Andares)",
    "theme": "Gravidade, Singularidade & Matéria Escura",
    "location": "Olho do Abismo, Dimensão Vazio",
    "difficulty": "expert",
    "bossRankDifficulty": "S",
    "icon": "🕳️",
    "description": "Uma singularidade do Vazio ameaça engolir a fronteira dimensional. Apenas os Grandes Mestres mais poderosos foram convocados para atravessar a fenda e abater o Observador supremo que comanda a singularidade.",
    "completionReward": {
      "gems": 1500,
      "xp": 3500,
      "guaranteedChestTier": "ancestral",
      "title": "Flagelo do Vazio"
    },
    "unlockRequirement": {
      "minClearedDungeons": 8,
      "requiredRank": "GRANDE_MESTRE",
      "description": "Requer 8 aventuras vencidas e patente de Grande Mestre para não ser desintegrado pela gravidade cósmica."
    },
    "floors": [
      {
        "name": "O Horizonte de Eventos",
        "description": "Tentáculos de matéria escura emergem de fendas na realidade.",
        "gems": 180,
        "xp": 450,
        "monster": {
          "id": "m-vazio-tentaculo",
          "name": "Rastejante Abissal",
          "title": "Extensão Cósmica (Mestre, A)",
          "powerLevel": "A",
          "beingForm": "Monstro",
          "beingPower": "Manipulador",
          "dimension": "vazio",
          "maxHp": 24000,
          "baseDamage": 145,
          "agility": 106,
          "floorRole": "initial",
          "roleLabel": "Inimigo Inicial",
          "loreDescription": "Membro titânico de uma entidade adormecida nas profundezas do vácuo absoluto.",
          "element": "void",
          "dialogue": "*O espaço se distorce num ruído ensurdecedor de vácuo!*",
          "avatarIcon": "🐙",
          "currentIntent": {
            "type": "attack",
            "value": 145,
            "name": "Constrição Gravitacional",
            "description": "Esmaga o alvo em pressão gravitacional causando 130 de dano."
          }
        }
      },
      {
        "name": "O Eclipse das Estrelas Mortas",
        "description": "Arautos encapuzados flutuam sobre plataformas de antimatéria.",
        "gems": 220,
        "xp": 550,
        "monster": {
          "id": "m-vazio-arauto-eclipse",
          "name": "Ceifador do Vazio",
          "title": "Cultista do Vácuo (Mestre, A)",
          "powerLevel": "A",
          "beingForm": "Humanoide",
          "beingPower": "Assassino",
          "dimension": "vazio",
          "maxHp": 42000,
          "baseDamage": 190,
          "agility": 108,
          "floorRole": "strong",
          "roleLabel": "Inimigo Forte",
          "loreDescription": "Sacerdote que trocou sua carne mortal por pura energia de antimatéria.",
          "element": "void",
          "dialogue": "A luz de suas estrelas já se apagou. Você apenas se recusa a aceitar.",
          "avatarIcon": "🌘",
          "currentIntent": {
            "type": "attack",
            "value": 250,
            "name": "Raio de Antimatéria",
            "description": "Dispara raio de antimatéria causando 140 de dano corrosivo dimensional."
          }
        }
      },
      {
        "name": "A Fossa das Marés Abissais",
        "description": "Um Rastejante Abissal colossal distorce o tecido da gravidade com seus tentáculos de antimatéria.",
        "gems": 280,
        "xp": 700,
        "monster": {
          "id": "m-vazio-devorador-profundezas",
          "name": "Rastejante Abissal",
          "title": "Devorador das Profundezas (Grande Mestre, A+)",
          "powerLevel": "A+",
          "beingForm": "Monstro",
          "beingPower": "Manipulador",
          "dimension": "vazio",
          "maxHp": 72000,
          "baseDamage": 250,
          "agility": 112,
          "floorRole": "strong",
          "roleLabel": "Entidade de Elite",
          "loreDescription": "Colosso gravitacional que consome fragmentos estelares para proteger o santuário dos Observadores.",
          "element": "void",
          "dialogue": "*Múltiplos tentáculos emergem do vácuo comprimindo o espaço ao redor!*",
          "avatarIcon": "🐙",
          "currentIntent": {
            "type": "heavy_attack",
            "value": 330,
            "name": "Pressão do Horizonte Abissal",
            "description": "Colapsa a gravidade local e desfere 310 de dano esmagador."
          }
        }
      },
      {
        "name": "A Vanguarda do Nada",
        "description": "O Comandante da Legião do Vazio avança com armadura forjada em buracos negros.",
        "gems": 340,
        "xp": 850,
        "monster": {
          "id": "m-vazio-comandante-legiao",
          "name": "Ceifador do Vazio",
          "title": "General das Sombras Exteriores (Grande Mestre, A+)",
          "powerLevel": "A+",
          "beingForm": "Humanoide",
          "beingPower": "Assassino",
          "dimension": "vazio",
          "maxHp": 115000,
          "baseDamage": 310,
          "agility": 115,
          "floorRole": "strong",
          "roleLabel": "General do Vazio",
          "loreDescription": "Veterano das guerras interdimensionais que absorveu a essência de cem mundos aniquilados.",
          "element": "void",
          "dialogue": "Mundos inteiros imploraram por misericórdia. O Vazio não tem ouvidos para preces!",
          "avatarIcon": "🛡️",
          "currentIntent": {
            "type": "heavy_attack",
            "value": 415,
            "name": "Golpe do Buraco Negro Estelar",
            "description": "Colapsa campo gravitacional desferindo 330 de dano inescapável."
          }
        }
      },
      {
        "name": "O Olho da Singularidade Suprema",
        "description": "O Soberano Observador ergue-se no núcleo da não-existência, contemplando todas as linhas do tempo.",
        "gems": 500,
        "xp": 1200,
        "monster": {
          "id": "m-boss-observador-singularidade",
          "name": "Observador",
          "title": "Olho Soberano do Vazio (Superior, S)",
          "powerLevel": "S",
          "beingForm": "Humanoide",
          "beingPower": "Mago",
          "dimension": "vazio",
          "maxHp": 195000,
          "baseDamage": 410,
          "agility": 118,
          "floorRole": "boss",
          "roleLabel": "Chefe de Masmorra",
          "loreDescription": "O mais temível comandante da Dimensão do Vazio, cujo olhar ancestral prevê e aniquila futuros inteiros em um piscar.",
          "element": "void",
          "dialogue": "EU CONTEMPLO TODOS OS FUTUROS EM QUE VOCÊ CAI. DESAPAREÇA NA NÃO-EXISTÊNCIA!",
          "avatarIcon": "👁️",
          "currentIntent": {
            "type": "heavy_attack",
            "value": 560,
            "name": "Olhar de Aniquilação Cósmica",
            "description": "Desencadeia singularidade temporal desferindo 500 de dano titânico absoluto!"
          }
        }
      }
    ]
  }),

  makeDungeon({
    "id": "dungeon-cupula-celestial",
    "name": "A Assembleia Divina",
    "subtitle": "Sede das Divindades — Nível Supremo (6 Andares)",
    "theme": "Luz Sagrada, Justiça Cósmica & Divindades",
    "location": "Assembleia Divina, Dimensão Espiritual",
    "difficulty": "supremo",
    "bossRankDifficulty": "S+",
    "icon": "☀️",
    "description": "As principais divindades do mundo espiritual se reuniram na Assembleia Divina para avaliar o estado da mana e decidiram destruir o mundo humano. Sua missão é infiltrar-se na dimensão espiritual pelo portal de Kohn Zencard, enfrentar os guardiões divinos e convencer os deuses — e Serafim, o Supremo — a poupar a dimensão humana antes que seja tarde demais.",
    "completionReward": {
      "gems": 3000,
      "xp": 8000,
      "guaranteedChestTier": "ancestral",
      "title": "Soberano Celestial"
    },
    "unlockRequirement": {
      "minClearedDungeons": 10,
      "requiredRank": "SUPERIOR",
      "description": "Requer 10 aventuras vencidas e patente de Superior para obter direito de audiência perante o Tribunal."
    },
    "floors": [
      {
        "name": "O Portão dos Querubins de Quartzo",
        "description": "Sentinelas esculpidos em cristal puro filtram a entrada com feixes de luz julgadora.",
        "gems": 250,
        "xp": 600,
        "monster": {
          "id": "m-celestial-sentinela-quartzo",
          "name": "Anjo",
          "title": "Guardião dos Portões Sagrados (Grande Mestre, A+)",
          "powerLevel": "A+",
          "beingForm": "Humanoide",
          "beingPower": "Mago",
          "dimension": "espiritual",
          "maxHp": 48000,
          "baseDamage": 230,
          "agility": 114,
          "floorRole": "initial",
          "roleLabel": "Inimigo Inicial",
          "loreDescription": "Guerreiro de luz pura com asas translúcidas de quartzo arcano capaz de refletir ataques impuros.",
          "element": "light",
          "dialogue": "Apenas os puros de coração e invictos em batalha podem cruzar este portal!",
          "avatarIcon": "🪽",
          "currentIntent": {
            "type": "attack",
            "value": 230,
            "name": "Gládio de Luz Cristalina",
            "description": "Desfere corte com lâmina de fótons causando 210 de dano sagrado."
          }
        }
      },
      {
        "name": "A Balança do Éter Puro",
        "description": "O Arcanjo da Balança Cósmica afere os pecados mágicos do desafiante.",
        "gems": 300,
        "xp": 750,
        "monster": {
          "id": "m-celestial-arcanjo-balanca",
          "name": "Besta Guardiã",
          "title": "Pesador das Almas (Grande Mestre, A+)",
          "powerLevel": "A+",
          "beingForm": "Fera",
          "beingPower": "Criador",
          "dimension": "espiritual",
          "maxHp": 88000,
          "baseDamage": 295,
          "agility": 116,
          "floorRole": "strong",
          "roleLabel": "Inimigo Forte",
          "loreDescription": "Entidade de julgamento que calcula o impacto de cada feitiço desferido na ordem dimensional.",
          "element": "light",
          "dialogue": "O peso dos seus atos ecoa nas dimensões. Mostre se você tem poder para sustentar seu destino!",
          "avatarIcon": "⚖️",
          "currentIntent": {
            "type": "heavy_attack",
            "value": 385,
            "name": "Pena do Julgamento Cósmico",
            "description": "Equilibra a balança lançando raio solar concentrado de 340 de dano."
          }
        }
      },
      {
        "name": "O Santuário dos Tronos Flamejantes",
        "description": "Querubins de seis asas com rodas de olhos de fogo patrulham a nave principal.",
        "gems": 380,
        "xp": 950,
        "monster": {
          "id": "m-celestial-querubim-tronos",
          "name": "Anjo",
          "title": "Chama Viva da Criação (Superior, S)",
          "powerLevel": "S",
          "beingForm": "Humanoide",
          "beingPower": "Mago",
          "dimension": "espiritual",
          "maxHp": 155000,
          "baseDamage": 380,
          "agility": 118,
          "floorRole": "strong",
          "roleLabel": "Guardião do Trono",
          "loreDescription": "Ser sagrado rodeado por rodas cintilantes de fogo celestial que purifica com calor absoluto.",
          "element": "fire",
          "dialogue": "SANTO, SANTO, SANTO! Nenhum mortal suportará a visão da glória celestial!",
          "avatarIcon": "☀️",
          "currentIntent": {
            "type": "heavy_attack",
            "value": 500,
            "name": "Inferno Branco Solar",
            "description": "Incendeia a arena com chamas brancas divinas causando 490 de dano purificador."
          }
        }
      },
      {
        "name": "O Tribunal dos Sete Inquisidores",
        "description": "O Inquisidor Supremo do Tribunal Celestial decreta a anulação de toda heresia.",
        "gems": 450,
        "xp": 1200,
        "monster": {
          "id": "m-kerubim-ministro",
          "name": "Kerubim, o Ministro",
          "title": "Divindade da Lei Espiritual (Superior, S)",
          "powerLevel": "S",
          "beingForm": "Humanoide",
          "beingPower": "Mago",
          "dimension": "espiritual",
          "maxHp": 260000,
          "baseDamage": 480,
          "agility": 120,
          "floorRole": "strong",
          "roleLabel": "Ministro Divino",
          "loreDescription": "Divindade responsável pelos decretos da Assembleia Divina que anula feitiços profanos e sela fluxos mágicos.",
          "element": "light",
          "dialogue": "Seu recurso ao Vazio é o ápice da apostasia! Eu revogo o direito da humanidade à magia!",
          "avatarIcon": "📜",
          "currentIntent": {
            "type": "heavy_attack",
            "value": 640,
            "name": "Decreto de Excomunhão Mágica",
            "description": "Dispara selo dourado de 520 de dano que estilhaça defesas arcanas."
          }
        }
      },
      {
        "name": "A Antecâmara do Julgamento",
        "description": "Arthur, o Juiz, impõe a balança implacável da Assembleia Divina.",
        "gems": 550,
        "xp": 1500,
        "monster": {
          "id": "m-arthur-juiz",
          "name": "Arthur, o Juiz",
          "title": "Divindade da Balança Cósmica (Superior, S)",
          "powerLevel": "S",
          "beingForm": "Humanoide",
          "beingPower": "Mago",
          "dimension": "espiritual",
          "maxHp": 400000,
          "baseDamage": 610,
          "agility": 122,
          "floorRole": "strong",
          "roleLabel": "Juiz Divino",
          "loreDescription": "Divindade soberana dos veredictos celestiais que sustenta a ordem imutável do cosmos.",
          "element": "light",
          "dialogue": "A balança já pendeu contra a dimensão humana. Prove por que merece existir!",
          "avatarIcon": "⚖️",
          "currentIntent": {
            "type": "heavy_attack",
            "value": 810,
            "name": "Pilar da Criação Primordial",
            "description": "Invoca monólito de luz sagrada causando 555 de dano colossal!"
          }
        }
      },
      {
        "name": "O Trono Supremo da Assembleia Divina",
        "description": "Serafim, o Supremo, preside o veredicto final sobre o destino do mundo humano.",
        "gems": 1000,
        "xp": 3000,
        "monster": {
          "id": "m-boss-serafim-supremo",
          "name": "Serafim, o Supremo",
          "title": "Divindade Suprema Celestial (S+)",
          "powerLevel": "S+",
          "beingForm": "Humanoide",
          "beingPower": "Mago",
          "dimension": "espiritual",
          "maxHp": 700000,
          "baseDamage": 820,
          "agility": 128,
          "floorRole": "boss",
          "roleLabel": "Chefe de Masmorra",
          "loreDescription": "O ser mais formidável de toda a criação. Comanda as legiões espirituais e canaliza feitiços cósmicos incomparáveis.",
          "element": "light",
          "dialogue": "Mortal... Você cruzou as três dimensões e superou o Vazio. Agora testemunhe a majestade do início e do fim dos tempos!",
          "avatarIcon": "👑",
          "currentIntent": {
            "type": "heavy_attack",
            "value": 1100,
            "name": "Gênese do Julgamento Celestial Supremo",
            "description": "Colapsa a luz primordial da criação desferindo 780 de dano apocalíptico absoluto!"
          }
        }
      }
    ]
  })
];

const byBaseId = (id: string) => BASE_DUNGEONS.find((d) => d.id === id);

export const DUNGEONS: DungeonDefinition[] = [
  ...BASE_DUNGEONS,
  makeDifficultyVariant(byBaseId('dungeon-bosque-espinhos'), {
    id: 'dungeon-bosque-espinhos-facil',
    difficulty: 'facil',
    bossRankDifficulty: 'D',
    hpMult: 1.45,
    dmgMult: 1.35,
    unlockRequirement: {
      minClearedDungeons: 1,
      description: 'Vença ao menos 1 expedição para enfrentar o bosque enfurecido.'
    }
  }),
  makeDifficultyVariant(byBaseId('dungeon-acampamento-ladroes'), {
    id: 'dungeon-acampamento-ladroes-facil',
    difficulty: 'facil',
    bossRankDifficulty: 'D',
    hpMult: 1.45,
    dmgMult: 1.35,
    unlockRequirement: {
      minClearedDungeons: 1,
      description: 'Vença ao menos 1 expedição para invadir o acampamento reforçado.'
    }
  }),
  makeDifficultyVariant(byBaseId('dungeon-cripta-subterranea'), {
    id: 'dungeon-cripta-subterranea-medio',
    difficulty: 'medio',
    bossRankDifficulty: 'B',
    hpMult: 1.5,
    dmgMult: 1.35,
    unlockRequirement: {
      minClearedDungeons: 3,
      description: 'Vença 3 expedições para explorar as catacumbas profundas.'
    }
  }),
  makeDifficultyVariant(byBaseId('dungeon-ravina-ogros'), {
    id: 'dungeon-ravina-ogros-dificil',
    difficulty: 'dificil',
    bossRankDifficulty: 'A',
    hpMult: 1.55,
    dmgMult: 1.4,
    unlockRequirement: {
      minClearedDungeons: 5,
      requiredRank: 'ESPECIALISTA',
      description: 'Vença 5 expedições e Rank Especialista para enfrentar o clã enfurecido.'
    }
  }),
  makeDifficultyVariant(byBaseId('dungeon-refugio-costa'), {
    id: 'dungeon-refugio-costa-dificil',
    difficulty: 'dificil',
    bossRankDifficulty: 'A+',
    hpMult: 1.55,
    dmgMult: 1.4,
    unlockRequirement: {
      minClearedDungeons: 5,
      requiredRank: 'ESPECIALISTA',
      description: 'Vença 5 expedições e Rank Especialista para enfrentar o bloqueio naval completo.'
    }
  }),
  makeDifficultyVariant(byBaseId('dungeon-bosque-elfico'), {
    id: 'dungeon-bosque-elfico-dificil',
    difficulty: 'dificil',
    bossRankDifficulty: 'A+',
    hpMult: 1.55,
    dmgMult: 1.4,
    unlockRequirement: {
      minClearedDungeons: 6,
      requiredRank: 'ESPECIALISTA',
      description: 'Vença 6 expedições e Rank Especialista para a provação maior de Elenari.'
    }
  }),
  makeDifficultyVariant(byBaseId('dungeon-fenda-espectros'), {
    id: 'dungeon-fenda-espectros-expert',
    difficulty: 'expert',
    bossRankDifficulty: 'S',
    hpMult: 1.6,
    dmgMult: 1.4,
    unlockRequirement: {
      minClearedDungeons: 8,
      requiredRank: 'GRANDE_MESTRE',
      description: 'Vença 8 expedições e Rank Grande Mestre para conter a fenda espiritual de Alban em sua força máxima.'
    }
  }),
  makeDifficultyVariant(byBaseId('dungeon-laboratorio-kairo'), {
    id: 'dungeon-laboratorio-kairo-expert',
    difficulty: 'expert',
    bossRankDifficulty: 'S',
    hpMult: 1.55,
    dmgMult: 1.38,
    unlockRequirement: {
      minClearedDungeons: 9,
      requiredRank: 'GRANDE_MESTRE',
      description: 'Vença 9 expedições e Rank Grande Mestre para conter Kairo Sensen em sua transmutação máxima.'
    }
  }),
  makeDifficultyVariant(byBaseId('dungeon-vortice-vazio'), {
    id: 'dungeon-vortice-vazio-supremo',
    difficulty: 'supremo',
    bossRankDifficulty: 'S+',
    hpMult: 1.45,
    dmgMult: 1.35,
    unlockRequirement: {
      minClearedDungeons: 10,
      requiredRank: 'SUPERIOR',
      description: 'Requer 10 aventuras vencidas e patente de Superior para enfrentar o núcleo supremo do Vazio.'
    }
  }),
  makeDifficultyVariant(byBaseId('dungeon-cupula-celestial'), {
    id: 'dungeon-cupula-celestial-expert',
    difficulty: 'expert',
    bossRankDifficulty: 'S',
    hpMult: 0.72,
    dmgMult: 0.78,
    unlockRequirement: {
      minClearedDungeons: 9,
      requiredRank: 'GRANDE_MESTRE',
      description: 'Requer 9 aventuras vencidas e patente de Grande Mestre para adentrar o átrio da Assembleia Divina.'
    }
  })
];
