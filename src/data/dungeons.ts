import {
  BeingDimension,
  BeingPower,
  DungeonDefinition,
  DungeonDifficulty,
  DungeonFloor,
  DungeonMonster,
  EnemyIntent,
  PowerLevel
} from '../types';

const DIFFICULTY_TITLES: Record<DungeonDifficulty, string> = {
  iniciante: 'Iniciante',
  facil: 'Fácil',
  medio: 'Médio',
  dificil: 'Difícil',
  expert: 'Expert',
  supremo: 'Supremo'
};

type CompactIntent = [
  EnemyIntent['type'],
  number,
  string,
  string,
  number?
];

type CompactMonster = Omit<DungeonMonster, 'stage' | 'hp'>;

interface CompactFloorInput {
  name: string;
  description: string;
  xp: number;
  monster: CompactMonster;
}

const mob = (
  id: string,
  name: string,
  title: string,
  powerLevel: PowerLevel,
  beingPower: BeingPower,
  dimension: BeingDimension,
  maxHp: number,
  baseDamage: number,
  floorRole: NonNullable<DungeonMonster['floorRole']>,
  roleLabel: string,
  element: DungeonMonster['element'],
  avatarIcon: string,
  loreDescription: string,
  dialogue: string,
  intent: CompactIntent,
  extra: Partial<CompactMonster> = {}
): CompactMonster => {
  const currentIntent: EnemyIntent = {
    type: intent[0],
    value: intent[1],
    name: intent[2],
    description: intent[3],
    ...(intent[4] !== undefined ? { shieldValue: intent[4] } : {})
  };
  return {
    id,
    name,
    title,
    powerLevel,
    beingPower,
    dimension,
    maxHp,
    baseDamage,
    floorRole,
    roleLabel,
    loreDescription,
    element,
    dialogue,
    avatarIcon,
    currentIntent,
    ...extra
  };
};

const fl = (
  name: string,
  description: string,
  xp: number,
  monster: CompactMonster
): CompactFloorInput => ({ name, description, xp, monster });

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
    floorRewardXp: item.xp,
    monster: {
      ...item.monster,
      stage: idx + 1,
      hp: item.monster.maxHp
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
  }
): DungeonDefinition {
  if (!source) {
    throw new Error(`Base dungeon missing for variant ${opts.id}`);
  }
  const xpMult = opts.xpMult ?? opts.hpMult;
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
        baseDamage: Math.max(34, Math.round(floor.monster.baseDamage * opts.dmgMult)),
        currentIntent: {
          ...floor.monster.currentIntent,
          value: Math.max(34, Math.round(floor.monster.currentIntent.value * opts.dmgMult))
        }
      }
    }))
  };
}

const BASE_DUNGEONS: DungeonDefinition[] = [
  makeDungeon({
    id: "dungeon-bosque-espinhos",
    name: "O Bosque dos Espinhos Silenciosos",
    subtitle: "Arredores de Eldoria — Nível Iniciante (3 Andares)",
    theme: "Flora Selvagem & Salteadores",
    location: "Bosque de Eldoria, Dimensão Humana",
    difficulty: "iniciante",
    bossRankDifficulty: "E",
    icon: "🌲",
    description: "Um bosque outrora pacífico foi tomado por plantas venenosas e desertores de Aethelgard. Os moradores de Eldoria clamam por um mago para salvá-los — derrote as feras e expulse Silas, o Traidor!",
    completionReward: {"gems":80,"xp":120,"guaranteedChestTier":"apprentice","title":"Guardião dos Espinhos"},
    floors: [
      fl("A Clareira Envenenada", "Plantas carnívoras e rastejadores de espinhos infestam a entrada do bosque.", 30, mob("m-espinhos-rastejador", "Planta Mágica", "Guardião da Floresta", "F", "Manipulador", "humana", 480, 34, "initial", "Inimigo Inicial", "crystal", "🌿", "Monstro rastejante da flora mortal de Eldoria que ataca em bando cuspindo espinhos afiados.", "Hssss! A seiva da terra não pertence aos humanos!", ["attack", 24, "Picada de Espinho", "Dispara farpas vegetais causando 12 de dano."])),
      fl("A Trilha da Fera Corrompida", "Um javali de cerdas de ferro escavou tocas nas raízes da floresta.", 40, mob("m-espinhos-javali", "Javali", "Besta Enfurecida", "E", "Não-usuário", "humana", 864, 50, "strong", "Inimigo Forte", "crystal", "🐗", "Uma fera agressiva cuja couraça foi endurecida por minérios de basalto ingeridos nas encostas.", "GROOOU! *O javali arranha a terra com as patas dianteiras pronto para a investida!*", ["heavy_attack", 46, "Investida Destruidora", "Corre em linha reta desferindo 26 de dano de impacto."])),
      fl("O Acampamento do Desertor", "Silas, o Traidor, comanda emboscadas a caravanas de suprimentos.", 50, mob("m-boss-silas-espinhos", "Silas, o Traidor", "Ex-Guardião de Aethelgard", "E", "Mago", "humana", 1408, 66, "boss", "Chefe de Masmorra", "void", "🏹", "Desertou dos Guardiões após a quebra dos tratados de mana. Utiliza bestas envenenadas e truques ardilosos.", "Aethelgard não se importa com a fronteira. Seus nobres vão pagar por cada gota de mana roubada!", ["heavy_attack", 68, "Tiro de Besta Perfurante", "Dispara um dardo encantado com veneno vegetal causando 36 de dano."]))
    ]
  }),
  makeDungeon({
    id: "dungeon-acampamento-ladroes",
    name: "O Acampamento dos Ladrões da Fenda",
    subtitle: "Colinas da Fenda Oriental — Nível Iniciante (3 Andares)",
    theme: "Salteadores & Contrabando de Mana",
    location: "Colinas da Fenda, Dimensão Humana",
    difficulty: "iniciante",
    bossRankDifficulty: "E",
    icon: "⛺",
    description: "Contrabandistas de cristais de mana estabeleceram um posto avançado para assaltar comboios da Academia. A guilda convocou magos para retomar as rotas e derrotar Bóris, Punho de Ferro.",
    completionReward: {"gems":110,"xp":160,"guaranteedChestTier":"apprentice","title":"Pacificador das Colinas"},
    floors: [
      fl("O Ponto de Vigia", "Batedores ladinos escondem-se nas escarpas rochosas.", 35, mob("m-ladroes-batedor", "Humano", "Batedor Furtivo", "F", "Mago", "humana", 544, 36, "initial", "Inimigo Inicial", "fire", "🗡️", "Vigia contratado com adagas curvas embebidas em óleo inflamável.", "Alto lá, forasteiro! Suas gemas de mana pertencem à nossa guilda!", ["attack", 26, "Golpe Sorrateiro", "Apunhala com adaga curva desferindo 14 de dano."])),
      fl("A Tenda de Transmutação", "Um alquimista clandestino refina pós explosivos proibidos.", 50, mob("m-ladroes-alquimista", "Homem-Fera", "Manipulador de Pólvora", "E", "Assassino", "humana", 960, 52, "strong", "Inimigo Forte", "fire", "🧪", "Expulso da Academia por experiências perigosas com enxofre e éter instável.", "Veja o que acontece quando a ciência não se submete à censura dos mestres!", ["attack", 52, "Frasco de Fogo Grego", "Arremessa um frasco explosivo causando 22 de dano em chamas."])),
      fl("O Pavilhão Central", "Bóris Punho de Ferro, o líder dos contrabandistas, guarda os cofres saqueados.", 75, mob("m-boss-boris-ladroes", "Bóris, Punho de Ferro", "Líder dos Contrabandistas", "E", "Lutador", "humana", 1600, 72, "boss", "Chefe de Masmorra", "crystal", "🥊", "Veterano mercenário com manoplas de ferro forjadas com runas de aceleração de impacto.", "Você cruzou o território errado, mago. Minhas manoplas quebram barreiras mágicas como vidro!", ["heavy_attack", 74, "Impacto Sísmico de Ferro", "Desfere um murro colossal no chão causando 50 de dano contundente."]))
    ]
  }),
  makeDungeon({
    id: "dungeon-raizes-facil",
    name: "Caverna das Raízes Corrompidas",
    subtitle: "Montanhas do Sul — Modo Fácil (3 Andares)",
    theme: "Goblins & Flora Mágica",
    location: "Montanhas do Sul",
    difficulty: "facil",
    bossRankDifficulty: "D",
    icon: "🌿",
    description: "Uma colônia de goblins liderada pelo guerreiro Grak invadiu a caverna e começou a desmatar a floresta mágica. Enfrente os invasores nos túneis iniciais e contenha o avanço de Grak antes que a corrupção se espalhe!",
    unlockRequirement: {"minClearedDungeons":0,"description":"Desbloqueada desde o início."},
    completionReward: {"gems":100,"xp":150,"guaranteedChestTier":"apprentice","title":"Guardião dos Bosques do Sul"},
    floors: [
      fl("A Entrada Abafada", "Sentinelas goblins armados vigiam a passagem.", 40, mob("m-goblin-guarda-f", "Goblin", "Vigia Traiçoeiro", "F", "Bárbaro", "humana", 928, 50, "initial", "Guardião Inicial", "fire", "👺", "Vigia da colônia invasora de Grak que guarda os túneis externos da caverna com facas enferrujadas.", "Estranho na caverna!", ["attack", 36, "Facada Rústica", "Ataca com faca enferrujada."])),
      fl("O Salão dos Espinhos", "Vegetação mágica enlouquecida bloqueia o caminho.", 55, mob("m-planta-magica-e", "Planta Mágica", "Flora Desenfreada", "E", "Manipulador", "humana", 1664, 66, "strong", "Elite / Monstro", "crystal", "🥀", "Flora mágica irritada pelo desmatamento dos goblins, chicoteando qualquer invasor com cipós venenosos.", "*Chicoteio estridente de cipós venenosos*", ["attack", 48, "Chicote de Cipó", "Ataca chicoteando galhos."])),
      fl("O Ninho de Grak", "O líder do bando guarda as provisões roubadas.", 80, mob("m-boss-grak-d", "Grak, o Chefe Goblin", "Líder dos Saqueadores", "D", "Bárbaro", "humana", 2880, 91, "boss", "Chefe de Masmorra", "fire", "🧌", "Líder guerreiro da colônia goblin que invadiu as Montanhas do Sul e começou a devastar a floresta mágica.", "Eu vou esmagar você com meu tacape!", ["heavy_attack", 92, "Clava Esmagadora", "Golpe pesado!"]))
    ]
  }),
  makeDungeon({
    id: "dungeon-raizes-medio",
    name: "Caverna das Raízes Corrompidas",
    subtitle: "Montanhas do Sul — Modo Médio (4 Andares)",
    theme: "Goblins & Raízes Profundas",
    location: "Montanhas do Sul",
    difficulty: "medio",
    bossRankDifficulty: "C",
    icon: "🌿",
    description: "A colônia de goblins comandada por Grak, agora fortalecida pelas sombras da mata, estendeu ninhos de plantas mágicas espinhosas pela caverna. Avance pelos corredores profundos e detenha Grak, o Desalmado!",
    unlockRequirement: {"minClearedDungeons":2,"description":"Vença 2 masmorras para o modo Médio."},
    completionReward: {"gems":180,"xp":250,"guaranteedChestTier":"noble","title":"Exterminador do Ninho"},
    floors: [
      fl("A Entrada Abafada", "Goblins ardilosos armam emboscadas.", 50, mob("m-goblin-ardiloso-e", "Goblin", "Emboscador da Fenda", "E", "Bárbaro", "humana", 1920, 69, "initial", "Guardião Inicial", "fire", "👺", "Batedor goblin fortalecido pela mana sombria da caverna, especialista em armadilhas de fosso.", "Hihihi! Caia no fosso!", ["attack", 50, "Ataque Furtivo", "Investida rápida."])),
      fl("O Salão dos Espinhos", "Plantas com troncos fortificados brotam das paredes rochosas.", 65, mob("m-planta-magica-d", "Planta Mágica", "Tronco Vivo das Trevas", "D", "Manipulador", "humana", 3328, 94, "strong", "Elite / Monstro", "crystal", "🥀", "Planta carnívora de tronco endurecido pela corrupção subterrânea, capaz de disparar rajadas de espinhos tóxicos.", "*As pétalas carnívoras se abrem com odor fétido*", ["attack", 88, "Espinhos Tóxicos", "Dispara espinhos."])),
      fl("O Ninho", "Um bando violento de goblins guerreiros cerca os invasores.", 80, mob("m-bando-goblins-d", "Goblin", "Matilha Faminta", "D", "Bárbaro", "humana", 5120, 121, "strong", "Elite / Bando", "fire", "👹", "Grupo veterano da horda de Grak que ataca em formação frenética nos corredores profundos.", "Matar! Comer o mago!", ["heavy_attack", 88, "Ataque Coordenado", "Ataque múltiplo."])),
      fl("As Profundezas da Raiz", "Grak adquiriu armadura forjada em ferro roubado.", 110, mob("m-boss-grak-c", "Grak, o Desalmado", "Tirano das Profundezas", "C", "Bárbaro", "humana", 8960, 159, "boss", "Chefe de Masmorra", "fire", "🧌", "Retornando ainda mais brutal após a primeira derrota, Grak veste ferro saqueado e canaliza o rancor das raízes corrompidas.", "Nenhum humano escapará das minhas mãos!", ["heavy_attack", 150, "Golpe Demolidor", "Quebra armaduras!"]))
    ]
  }),
  makeDungeon({
    id: "dungeon-raizes-dificil",
    name: "Caverna das Raízes Corrompidas",
    subtitle: "Montanhas do Sul — Modo Difícil (5 Andares)",
    theme: "Rei do Bosque Morto & Homens-Fera",
    location: "Montanhas do Sul",
    difficulty: "dificil",
    bossRankDifficulty: "A",
    icon: "🌿",
    description: "Na caverna corrompida, Grak se autoproclamou o Rei do Bosque Morto, amplificado por esporos que regeneram ferimentos e cercado por feras aliadas. Rompa todas as defesas da floresta e derrote o Rei Goblin em seu auge!",
    unlockRequirement: {"minClearedDungeons":4,"requiredRank":"COMPLETO","description":"Vença 4 masmorras e Rank Completo para o modo Difícil."},
    completionReward: {"gems":300,"xp":450,"guaranteedChestTier":"ancestral","title":"Purificador da Floresta Mágica"},
    floors: [
      fl("A Entrada Abafada", "Goblins com armas reforçadas.", 60, mob("m-goblin-forte-d", "Goblin", "Vanguarda Sangrenta", "D", "Bárbaro", "humana", 4800, 117, "initial", "Guardião Inicial", "fire", "👺", "Guerreiro de linha de frente da guarda pessoal de Grak, equipado com machados forjados no subsolo.", "Vou partir seu cajado!", ["attack", 85, "Machadada Curva", "Golpe cortante."])),
      fl("O Salão dos Espinhos", "Plantas colossais envenenam o ar.", 80, mob("m-planta-epica-c", "Planta Mágica", "Pesadelo Botânico", "C", "Manipulador", "humana", 8320, 152, "strong", "Elite / Monstro", "crystal", "🥀", "Colônia vegetal gigantesca tomada por esporos sombrios que aprisiona invasores com raízes tectônicas.", "*Raízes brotam do piso*", ["heavy_attack", 145, "Aprisionamento Tectônico", "Esmaga o alvo."])),
      fl("O Ninho Oculto", "Homens-Fera assassinos emboscam.", 95, mob("m-homem-fera-c", "Homem-Fera", "Assassino dos Vales Ocultos", "C", "Assassino", "humana", 13440, 186, "strong", "Elite / Assassino", "dark", "🐺", "Caçador nômade aliado à horda do Bosque Morto, mestre em emboscadas silenciosas com garras envenenadas.", "Nem sentirá a lâmina passando...", ["attack", 135, "Garras Envenenadas", "Cortes velozes."])),
      fl("As Profundezas da Raiz", "Titã de esporos sombrios.", 120, mob("m-planta-bestial-b", "Planta Mágica", "Flora Bestial do Bosque", "B", "Manipulador", "humana", 21760, 235, "strong", "Elite / Bestial", "crystal", "🌳", "Árvore-sentinela corrompida que protege o coração da caverna com impactos brutais de troncos ancestrais.", "*Ressonância de troncos gigantescos*", ["heavy_attack", 220, "Impacto dos Troncos", "Impacto bruto."])),
      fl("O Coração Corrompido", "Grak em sua forma final coberta de casca mística.", 160, mob("m-boss-grak-a", "Grak, o Rei do Bosque Morto", "Soberano Bárbaro Mutante", "A", "Bárbaro", "humana", 35200, 311, "boss", "Chefe de Masmorra", "fire", "👑", "No auge da corrupção vegetal, Grak fundiu sua fúria bárbara aos esporos regenerativos da caverna, coroando-se Rei do Bosque Morto.", "O sangue me deixa mais forte! Ninguém me destrona!", ["heavy_attack", 300, "Fúria dos Esporos Ancestrais", "Dano supremo!"]))
    ]
  }),
  makeDungeon({
    id: "dungeon-cripta-subterranea",
    name: "A Cripta do Rio Subterrâneo",
    subtitle: "Aquedutos Subterrâneos de Eldoria — Nível Fácil (3 Andares)",
    theme: "Água Profunda & Espectros Marinhos",
    location: "Aquedutos de Eldoria, Dimensão Humana",
    difficulty: "facil",
    bossRankDifficulty: "D",
    icon: "🌊",
    description: "Os túneis inundados sob a Capital sofreram contaminação mágica e ameaçam envenenar os aquedutos. Desça às profundezas, purifique as águas e derrote Náiade, a Sereia que domina a cripta.",
    unlockRequirement: {"minClearedDungeons":1,"description":"Vença pelo menos 1 aventura anterior para obter a chave das catacumbas."},
    completionReward: {"gems":140,"xp":220,"guaranteedChestTier":"apprentice","title":"Purificador das Águas"},
    floors: [
      fl("As Galerias Alagadas", "Serpentes de água doce contaminadas por miasma tóxico nadam nas correntes.", 50, mob("m-cripta-serpente", "Serpente", "Réptil Aquático", "E", "Não-usuário", "humana", 1152, 55, "initial", "Inimigo Inicial", "dark", "🐍", "Predador anfíbio que se oculta sob as águas escuras das canalizações ancestrais.", "Sssss... Intrusos em nosso ninho aquático!", ["attack", 40, "Bote Venenoso", "Salta da água desferindo dano com dentes venenosos."])),
      fl("A Eclusa Antiga", "Enguias carregadas de centelhas elétricas rondam as comportas de ferro.", 70, mob("m-cripta-enguia", "Enguia", "Monstro Bioelétrico", "E", "Não-usuário", "humana", 2048, 76, "strong", "Inimigo Forte", "crystal", "⚡", "Acumula mana aquática nos órgãos eletrogênicos, disparando relâmpagos de alta voltagem.", "*Zzzzt! Centelhas azuis crepitam na água à sua volta!*", ["attack", 72, "Descarga Voltaica", "Libera pulso elétrico na água."])),
      fl("A Câmara do Espelho D’Água", "Náiade, Rainha das Águas, guarda o núcleo de canalização dos aquedutos.", 100, mob("m-boss-naiade-corrompida", "Náiade, Rainha das Águas", "Soberana das Águas Subterrâneas", "D", "Mago", "humana", 3584, 103, "boss", "Chefe de Masmorra", "dark", "🧜‍♀️", "Nobre sereia dos lagos subterrâneos de Eldoria que enlouqueceu após séculos de rejeitos alquímicos despejados em seu domínio.", "Afoguem-se nas lágrimas do rio que sua cidade envenenou!", ["heavy_attack", 110, "Vórtice Afogador", "Invoca um turbilhão esmagador de água gélida."]))
    ]
  }),
  makeDungeon({
    id: "dungeon-mare-facil",
    name: "As Ruínas Inundadas de Maré-Alta",
    subtitle: "Costa de Safira — Modo Fácil (3 Andares)",
    theme: "Tritões & Mares Revoltos",
    location: "Costa de Safira",
    difficulty: "facil",
    bossRankDifficulty: "D",
    icon: "🌊",
    description: "Legiões de tritões comandadas pelo general Thalassor inundaram os distritos externos da cidade portuária humana. Abra caminho pelas docas alagadas, resgate os cidadãos e enfrente os guardiões das marés!",
    unlockRequirement: {"minClearedDungeons":1,"description":"Vença 1 masmorra para desbloquear as ruínas."},
    completionReward: {"gems":160,"xp":220,"guaranteedChestTier":"noble","title":"Salvador da Costa de Safira"},
    floors: [
      fl("As Docas Submersas", "Tubarões gigantes patrulham.", 55, mob("m-tubarao-gigante-e", "Tubarão", "Predador dos Naufrágios", "E", "Não-usuário", "humana", 1024, 55, "initial", "Guardião Inicial", "crystal", "🦈", "Predador marinho atraído pelas marés erguidas pelos tritões nas docas alagadas da Costa de Safira.", "*Giro veloz sob as águas*", ["attack", 40, "Mordida Voraz", "Mordida profunda."])),
      fl("O Mercado de Coral", "Tritões aprendizes lançam feitiços aquáticos entre as bancas submersas.", 75, mob("m-tritao-aprendiz-d", "Tritão", "Guardião dos Corais", "D", "Mago", "humana", 1792, 72, "strong", "Elite / Mago", "crystal", "🧜‍♂️", "Jovem conjurador tritão da vanguarda costeira que controla correntes pressurizadas entre os corais.", "As águas devem permanecer limpas!", ["attack", 68, "Rajada Aquática", "Dispara água pressurizada."])),
      fl("O Templo da Água Salgada", "Kaelor, tenente de Thalassor, comanda a ocupação dos distritos externos.", 110, mob("m-boss-tritao-cmd-b", "Kaelor, Lança das Profundezas", "Comandante da Vanguarda Marítima", "D", "Mago", "humana", 3200, 99, "boss", "Chefe de Masmorra", "crystal", "🔱", "Oficial tritão encarregado por Thalassor de manter o bloqueio das docas inundadas da Costa de Safira.", "Vocês secarão sob a fúria dos mares!", ["heavy_attack", 105, "Tsunami Concentrado", "Onda esmagadora!"]))
    ]
  }),
  makeDungeon({
    id: "dungeon-mare-medio",
    name: "As Ruínas Inundadas de Maré-Alta",
    subtitle: "Costa de Safira — Modo Médio (4 Andares)",
    theme: "Thalassor & Domínio das Águas",
    location: "Costa de Safira",
    difficulty: "medio",
    bossRankDifficulty: "C",
    icon: "🌊",
    description: "O general tritão Thalassor avançou para o coração da cidade portuária, afundando bairros inteiros enquanto se cura com a força das águas. Rompa o cerco aquático e derrote Thalassor, o Inflexível!",
    unlockRequirement: {"minClearedDungeons":3,"description":"Vença 3 masmorras para o modo Médio."},
    completionReward: {"gems":250,"xp":380,"guaranteedChestTier":"noble","title":"Mestre da Maré Reversa"},
    floors: [
      fl("As Docas Submersas", "Tubarões brutais rondam.", 70, mob("m-tubarao-forte-d", "Tubarão", "Devorador da Costa", "D", "Não-usuário", "humana", 2240, 76, "initial", "Guardião Inicial", "crystal", "🦈", "Fera oceânica de mandíbulas reforçadas que ronda os canais profundos da cidade submersa.", "*Barbatana corta as águas*", ["attack", 55, "Bote Abissal", "Investida rápida."])),
      fl("O Mercado de Coral", "Magos tritões profissionais.", 90, mob("m-tritao-prof-c", "Tritão", "Invocador de Torrentes", "C", "Mago", "humana", 3968, 103, "strong", "Elite / Mago", "crystal", "🧜‍♂️", "Mago veterano da legião tritã especializado em lâminas hidráulicas de alta pressão.", "Afunde no esquecimento!", ["attack", 95, "Correnteza Lacerante", "Lâminas de água."])),
      fl("O Templo da Água Salgada", "Especialistas das marés erguem barreiras.", 110, mob("m-tritao-esp-b", "Tritão", "Canalizador do Abismo", "C", "Mago", "humana", 6272, 131, "strong", "Elite / Especialista", "crystal", "🧜‍♀️", "Conjurador de elite das profundezas que manipula redemoinhos hipnóticos para proteger o trono de Thalassor.", "As canções do mar afogarão você!", ["heavy_attack", 125, "Vórtice Hipnótico", "Redemoinho desestabilizador."])),
      fl("O Trono da Maré", "Thalassor levita sobre um vórtice gigante.", 170, mob("m-boss-thalassor-a", "Thalassor, o Inflexível", "Mestre da Tempestade Marítima", "C", "Mago", "humana", 10560, 173, "boss", "Chefe de Masmorra", "crystal", "🔱", "General tritão da Costa de Safira que ergueu marés implacáveis sobre a cidade portuária, regenerando-se no fluxo do oceano.", "A superfície será engolida pelas ondas!", ["heavy_attack", 175, "Prisão Aquática dos Mil Cortes", "Pressão abissal!"]))
    ]
  }),
  makeDungeon({
    id: "dungeon-mare-dificil",
    name: "As Ruínas Inundadas de Maré-Alta",
    subtitle: "Costa de Safira — Modo Difícil (5 Andares)",
    theme: "Thalassor & A Fúria Oceânica",
    location: "Costa de Safira",
    difficulty: "dificil",
    bossRankDifficulty: "A",
    icon: "🌊",
    description: "Thalassor alcançou o patamar de Grande Mestre nas ruínas submersas da cidade portuária, erguendo marés furiosas para varrer os humanos da costa. Enfrente a fúria oceânica do comandante tritão em seu poder máximo!",
    unlockRequirement: {"minClearedDungeons":5,"requiredRank":"ESPECIALISTA","description":"Vença 5 masmorras e Rank Especialista."},
    completionReward: {"gems":380,"xp":550,"guaranteedChestTier":"ancestral","title":"Lenda dos Sete Mares"},
    floors: [
      fl("As Docas Submersas", "Megalodontes do véu noturno.", 80, mob("m-tubarao-epico-c", "Tubarão", "Fera Épica dos Mares", "C", "Não-usuário", "humana", 5120, 124, "initial", "Guardião Inicial", "crystal", "🦈", "Tubarão titânico das fossas abissais trazido à superfície pelas marés furiosas de Thalassor.", "*Rugido submerso*", ["attack", 90, "Mordida Titânica", "Quebra armaduras."])),
      fl("O Mercado de Coral", "Guarda de honra tritão.", 100, mob("m-tritao-esp-2-b", "Tritão", "Defensor da Crista", "B", "Mago", "humana", 9280, 159, "strong", "Elite / Especialista", "crystal", "🧜‍♂️", "Lanceiro de honra da frota costeira que empunha lanças de gelo capazes de perfurar escudos arcanos.", "Para trás, invasores!", ["attack", 150, "Lança de Gelo", "Perfura proteções."])),
      fl("O Templo da Água Salgada", "Espectros de marinheiros afogados.", 125, mob("m-espectro-marinheiro-b", "Espectro da Alma", "Alma das Profundezas", "B", "Manipulador", "espiritual", 14720, 193, "strong", "Elite / Espectro", "dark", "👻", "Espírito rancoroso de um antigo almirante naufragado que assombra o templo submerso.", "Junte-se a nós no fundo...", ["heavy_attack", 185, "Grito das Profundezas", "Abala a alma mágica."])),
      fl("O Trono da Maré", "Nerion, paladino abissal da guarda pessoal de Thalassor, barra o acesso ao abismo.", 145, mob("m-guarda-elite-tritao-a", "Nerion, Paladino Abissal", "Mestre da Guarda de Thalassor", "A", "Mago", "humana", 23040, 248, "strong", "Elite / Mestre", "crystal", "🛡️", "Chefe da guarda pessoal de Thalassor, mestre em barreiras de safira e golpes hidráulicos devastadores.", "O Grande Mestre não será interrompido!", ["heavy_attack", 235, "Impacto dos Sete Mares", "Impacto hidráulico maciço."])),
      fl("O Abismo das Ruínas", "Thalassor ascendeu ao ápice do poder aquático.", 200, mob("m-boss-thalassor-aplus", "Thalassor, a Fúria Oceânica", "Grande Mestre dos Oceanos", "A", "Mago", "humana", 39680, 338, "boss", "Chefe de Masmorra", "crystal", "🔱", "Em seu auge nas ruínas submersas, Thalassor canaliza a pressão absoluta dos oceanos para varrer os invasores humanos da costa.", "Eu sou o próprio oceano que devorará sua arrogância!", ["heavy_attack", 330, "Megatsunami do Colapso Abissal", "Inunda a arena com água pressurizada!"]))
    ]
  }),
  makeDungeon({
    id: "dungeon-ravina-ogros",
    name: "A Ravina dos Ogros da Rocha",
    subtitle: "Desfiladeiro de Basalto — Nível Médio (4 Andares)",
    theme: "Terra, Rochas & Força Bruta",
    location: "Desfiladeiro de Basalto, Dimensão Humana",
    difficulty: "medio",
    bossRankDifficulty: "C",
    icon: "🗿",
    description: "Um clã de ogros de basalto bloqueou a passagem para as cidades do leste. Os mercadores pedem socorro: abra caminho pela ravina e derrote Or’thak, o Patriarca.",
    unlockRequirement: {"minClearedDungeons":2,"description":"Vença pelo menos 2 aventuras para obter resistência contra impactos sísmicos."},
    completionReward: {"gems":200,"xp":350,"guaranteedChestTier":"noble","title":"Quebrador de Basalto"},
    floors: [
      fl("A Fenda de Guarda", "Batedores ogros patrulham as bordas da ravina arremessando calhaus.", 60, mob("m-ogro-batedor", "Ogro", "Guerreiro de Rocha", "E", "Bárbaro", "humana", 2048, 72, "initial", "Inimigo Inicial", "crystal", "🧌", "Ogro jovem cuja pele já exibe placas de rocha ígnea enrijecida.", "Humanos frágeis não passam da rocha sagrada!", ["attack", 52, "Pancada com Bastão de Pedra", "Golpeia com tronco petrificado."])),
      fl("O Terraço das Pedras Voadoras", "Artilharia bruta com pedregulhos gigantes arremessados do alto dos penhascos.", 80, mob("m-ogro-arremessador", "Ogro", "Artilheiro do Clã", "D", "Bárbaro", "humana", 3584, 97, "strong", "Inimigo Forte", "crystal", "🪨", "Ergue monólitos de meia tonelada usando manipulação de peso terrestre.", "GRRR! Cai pedra em cima de mago petulante!", ["heavy_attack", 90, "Arremesso de Monólito", "Lança rocha descomunal."])),
      fl("A Forja dos Martelos", "Orok, o Destruidor de Muralhas, comanda a linha de elite com seu martelo titânico.", 100, mob("m-orok-destruidor", "Orok, o Destruidor", "Campeão dos Ogros", "D", "Criador", "humana", 5632, 124, "strong", "Campeão de Elite", "crystal", "🔨", "Veterano ogro temido que demoliu fortificações imperiais com marreta de obsidiana maciça.", "Eu derrubei a muralha de Aethelgard. Você não vai durar dois golpes!", ["heavy_attack", 120, "Marretada Sísmica", "Estilhaça armaduras com choque tectônico."])),
      fl("O Trono de Magma Petrificado", "Or’thak, o Patriarca Tectônico, repousa no trono esculpido no coração do basalto.", 150, mob("m-boss-gorthak-patriarca", "Or’thak, o Patriarca", "Monarca da Rocha Ancestral", "C", "Manipulador", "humana", 9600, 166, "boss", "Chefe de Masmorra", "crystal", "👑", "Patriarca milenar que fundiu seu coração a um núcleo de terra viva. Seus passos provocam tremores de terra.", "As montanhas estiveram aqui antes dos homens. As montanhas estarão aqui quando vocês virarem pó!", ["heavy_attack", 170, "Fissura Cataclísmica", "Abre fenda devastadora no solo rochoso."]))
    ]
  }),
  makeDungeon({
    id: "dungeon-refugio-costa",
    name: "O Refúgio da Aliança da Costa",
    subtitle: "Forte de Safira, Baía de Thalassor — Nível Médio (4 Andares)",
    theme: "Tritões, Mar Profundo & Guardiões Marinhos",
    location: "Forte de Safira, Dimensão Humana / Mar Profundo",
    difficulty: "medio",
    bossRankDifficulty: "C",
    icon: "🔱",
    description: "A Aliança da Costa fechou as rotas marítimas da Baía de Thalassor e ergueu um bloqueio naval diante de Porto de Safira. Rompa as defesas do Forte de Safira e enfrente Thalassor, o Comandante.",
    unlockRequirement: {"minClearedDungeons":3,"description":"Vença pelo menos 3 aventuras para receber salvo-conduto marítimo."},
    completionReward: {"gems":280,"xp":500,"guaranteedChestTier":"noble","title":"Campeão de Safira"},
    floors: [
      fl("As Muralhas de Coral", "Soldados tritões empunhando tridentes de prata vigiam a entrada da fortaleza.", 80, mob("m-costa-soldado-tritao", "Tritão", "Guarda da Costa", "D", "Manipulador", "humana", 2304, 77, "initial", "Inimigo Inicial", "crystal", "🧜‍♂️", "Guerreiro anfíbio treinado no manejo de armas com pontas de safira canalizadoras de correnteza.", "O Forte de Safira não aceita invasores terrestres sem salvo-conduto!", ["attack", 56, "Estocada de Tridente de Prata", "Perfura com tridente de prata."])),
      fl("O Pátio das Marés", "Feiticeiras de água canalizam correntes frias para afastar intrusos.", 110, mob("m-costa-feiticeira-mares", "Tritão", "Maga Aquática", "D", "Mago", "humana", 3968, 102, "strong", "Inimigo Forte", "crystal", "💧", "Erudita das marés que conjura jatos de água pressurizada capazes de cortar carapaças de aço.", "A água é maleável, mas sob pressão corta até o mais forte escudo!", ["attack", 96, "Lâmina de Água Pressurizada", "Dispara jato cortante hidrostático."])),
      fl("O Fosso do Sentinela Abissal", "Um tubarão abissal gigante com escamas de safira ronda a antecâmara do comando.", 140, mob("m-costa-tubarao-safira", "Tubarão", "Predador dos Oceanos", "C", "Não-usuário", "humana", 6272, 131, "strong", "Defensor de Elite", "crystal", "🦈", "Tubarão colossal treinado pela guarnição de Thalassor com barbatanas endurecidas por cristais de gelo perene.", "*Mandíbulas serrilhadas cortam a correnteza com um brilho azul cobalto!*", ["heavy_attack", 125, "Mordida Abissal", "Investe com suas mandíbulas serrilhadas causando dano massivo."])),
      fl("O Salão do Tridente Maior", "O Comandante Thalassor da Costa testa pessoalmente o poder de quem ousa desafiar a Aliança.", 200, mob("m-boss-thalassor-comandante", "Thalassor, o Comandante", "General das Forças Marítimas", "C", "Mago", "humana", 10880, 179, "boss", "Chefe de Masmorra", "crystal", "🔱", "Nobre tritão líder da Aliança da Costa e mestre lendário em combinar lanças de gelo com esferas tempestuosas.", "Mostre seu valor, mago do continente! As marés de Safira não recuam perante meros aprendizes!", ["heavy_attack", 185, "Tsunami de Safira Primordial", "Conjura muralha de ondas congelantes."]))
    ]
  }),
  makeDungeon({
    id: "dungeon-pinaculo-medio",
    name: "O Pináculo Cinzento",
    subtitle: "Montanhas Dracônicas — Modo Médio (3 Andares)",
    theme: "Grupo Vulcano & Draconianos",
    location: "Montanhas Dracônicas",
    difficulty: "medio",
    bossRankDifficulty: "C",
    icon: "🌋",
    description: "O território dos draconianos foi invadido pelas expansões humanas, e os draconianos, liderados pelos membros do Conselho Vulcano, declararam guerra aos magos. Impeça os draconianos e negocie novos tratados de paz entre as raças.",
    unlockRequirement: {"minClearedDungeons":3,"description":"Vença 3 masmorras para subir o vulcão."},
    completionReward: {"gems":300,"xp":450,"guaranteedChestTier":"noble","title":"Reconhecido por Vulcano"},
    floors: [
      fl("As Encostas de Lava", "Dragões guardam as encostas vulcânicas.", 90, mob("m-dragao-encostas-c", "Dragão", "Besta Alada Incandescente", "C", "Mago", "humana", 2560, 83, "initial", "Guardião Inicial", "fire", "🐉", "Dragão jovem das Montanhas Dracônicas que protege as encostas vulcânicas contra o avanço humano.", "*Rugido ensurdecedor ecoa pelas encostas*", ["attack", 60, "Sopro Incinerador", "Jato de fogo puro."])),
      fl("O Ninho de Cinzas", "Volcano, o Fogo do Vulcão, bloqueia a passagem.", 120, mob("m-volcano-draconiano-b", "Volcano, o Fogo do Vulcão", "Draconiano Guardião da Cratera", "C", "Lutador", "humana", 5120, 121, "strong", "Elite / Draconiano", "fire", "🐲", "Draconiano guerreiro do Conselho Vulcano que defende o território ancestral de sua raça nas Montanhas Dracônicas.", "Os humanos invadiram nossa terra. Não passarão!", ["heavy_attack", 115, "Soco do Dragão Solar", "Calor maciço!"])),
      fl("Os Portões Gênesis", "Magmus aguarda com seus punhos incandescentes.", 190, mob("m-boss-magmus-aplus", "Magmus, o Punho de Magma", "Draconiano Guardião do Grupo Vulcano", "C", "Lutador", "humana", 10560, 173, "boss", "Chefe de Masmorra", "fire", "🐲", "Membro do Conselho Vulcano e guardião dos Portões Gênesis, testando a força dos magos que tentam cruzar as Montanhas Dracônicas.", "Humanos tolos... Provem seu valor!", ["heavy_attack", 175, "Punho do Colapso Sísmico", "Impacto destrutivo!"]))
    ]
  }),
  makeDungeon({
    id: "dungeon-pinaculo-dificil",
    name: "O Pináculo Cinzento",
    subtitle: "Montanhas Dracônicas — Modo Difícil (4 Andares)",
    theme: "Pyra & A Fornalha Viva",
    location: "Montanhas Dracônicas",
    difficulty: "dificil",
    bossRankDifficulty: "A",
    icon: "🌋",
    description: "O território dos draconianos foi invadido pelas expansões humanas, e os draconianos, liderados pelos membros do Conselho Vulcano, declararam guerra aos magos. Impeça os draconianos e negocie novos tratados de paz entre as raças.",
    unlockRequirement: {"minClearedDungeons":5,"requiredRank":"ESPECIALISTA","description":"Vença 5 masmorras e Rank Especialista."},
    completionReward: {"gems":450,"xp":650,"guaranteedChestTier":"ancestral","title":"Sobrevivente da Fornalha Dracônica"},
    floors: [
      fl("As Encostas de Lava", "Dragões ancestrais patrulham as encostas.", 100, mob("m-dragao-dificil-b", "Dragão", "Dragão das Chamas Profundas", "B", "Mago", "humana", 5440, 127, "initial", "Guardião Inicial", "fire", "🐉", "Dragão veterano das Montanhas Dracônicas mobilizado pelo Conselho Vulcano durante a guerra contra os magos.", "*Chamas rasgam o céu cinzento*", ["attack", 92, "Sopro Incinerador", "Jato de fogo puro."])),
      fl("O Ninho de Cinzas", "Volcano, o Fogo do Vulcão, lidera a vanguarda.", 140, mob("m-volcano-dificil-a", "Volcano, o Fogo do Vulcão", "Draconiano Guardião da Cratera", "A", "Lutador", "humana", 10240, 177, "strong", "Elite / Draconiano", "fire", "🐲", "Draconiano guerreiro do Conselho Vulcano que lidera a vanguarda dracônica contra as expansões humanas.", "Vocês não ditarão as regras nas montanhas dracônicas!", ["heavy_attack", 165, "Soco do Dragão Solar", "Calor maciço!"])),
      fl("Os Portões Gênesis", "Magmus defende a entrada da fornalha.", 175, mob("m-magmus-interm-aplus", "Magmus, o Punho de Magma", "Comandante da Vanguarda Dracônica", "A", "Lutador", "humana", 17920, 241, "strong", "Elite / Draconiano", "fire", "🐲", "Comandante da vanguarda do Conselho Vulcano, cuja lealdade ao povo draconiano é forjada no magma da cratera.", "Minha lealdade ao Conselho é inabalável!", ["heavy_attack", 230, "Impacto da Falha Sísmica", "Impacto violento."])),
      fl("A Fornalha Central", "Pyra, a Forja Viva, comanda a guerra contra os magos.", 260, mob("m-boss-pyra-s", "Pyra, a Forja Viva", "Conselheira de Vulcano", "A", "Lutador", "humana", 37120, 338, "boss", "Chefe de Masmorra", "fire", "🔥", "Conselheira draconiana do Conselho Vulcano que lidera a ofensiva da Fornalha Central na guerra contra os magos.", "Enfrentará a fúria da Forja Viva!", ["heavy_attack", 310, "Dança da Forja Incandescente", "Queima total!"]))
    ]
  }),
  makeDungeon({
    id: "dungeon-pinaculo-expert",
    name: "O Pináculo Cinzento",
    subtitle: "Montanhas Dracônicas — Modo Expert (5 Andares)",
    theme: "Igneous, o Líder de Vulcano",
    location: "Montanhas Dracônicas",
    difficulty: "expert",
    bossRankDifficulty: "S",
    icon: "🌋",
    description: "O território dos draconianos foi invadido pelas expansões humanas, e os draconianos, liderados pelos membros do Conselho Vulcano, declararam guerra aos magos. Impeça os draconianos e negocie novos tratados de paz entre as raças.",
    unlockRequirement: {"minClearedDungeons":7,"requiredRank":"MESTRE","description":"Vença 7 masmorras e Rank Mestre."},
    completionReward: {"gems":600,"xp":900,"guaranteedChestTier":"ancestral","title":"Tratado de Paz Dracônico"},
    floors: [
      fl("As Encostas de Lava", "Dragões antigos protegem o acesso ao vulcão.", 110, mob("m-dragao-exp-b", "Dragão", "Dragão Ancião da Cratera", "B", "Mago", "humana", 12800, 186, "initial", "Guardião Inicial", "fire", "🐉", "Dragão milenar das Montanhas Dracônicas que guarda os caminhos rumo ao Altar do Vulcão.", "*Chamas primordiais rugem das alturas*", ["attack", 135, "Sopro Incinerador", "Jato de fogo puro."])),
      fl("O Ninho de Cinzas", "Volcano, o draconiano guerreiro de fogo.", 150, mob("m-volcano-draconiano-aplus", "Volcano, o Fogo do Vulcão", "Draconiano Guardião da Cratera", "A+", "Lutador", "humana", 25600, 255, "strong", "Elite / Draconiano", "fire", "🐲", "Draconiano guardião da cratera que luta sem descanso para impedir que invasores cheguem até Igneous.", "Vocês ousam perturbar Igneous?!", ["heavy_attack", 245, "Soco do Dragão Solar", "Calor maciço!"])),
      fl("Os Portões Gênesis", "Magmus defende o caminho.", 180, mob("m-magmus-expert-aplus", "Magmus, o Punho de Magma", "Comandante da Vanguarda Dracônica", "A", "Lutador", "humana", 44800, 338, "strong", "Elite / Draconiano", "fire", "🐲", "Comandante da vanguarda do Conselho Vulcano que ergue os Portões Gênesis como última barreira antes da fornalha.", "Minha lealdade é inabalável!", ["heavy_attack", 330, "Impacto da Falha Sísmica", "Impacto violento."])),
      fl("A Fornalha Central", "Pyra luta com fervor redobrado.", 220, mob("m-pyra-expert-s", "Pyra, a Forja Viva", "Conselheira de Vulcano", "S", "Lutador", "humana", 73600, 428, "strong", "Elite / Draconiano Superior", "fire", "🔥", "Conselheira draconiana de poder colossal que guarda a Fornalha Central para o líder supremo do Conselho Vulcano.", "Enfrentará o verdadeiro Deus da Chama!", ["heavy_attack", 415, "Queima Espontânea", "Incendeia a atmosfera."])),
      fl("O Altar do Vulcão", "Igneous, o ápice da raça dracônica.", 300, mob("m-boss-igneous-splus", "Igneous, o Gênio da Ignição", "Líder Supremo de Vulcano", "S", "Lutador", "humana", 124800, 566, "boss", "Chefe de Masmorra", "fire", "👑", "Líder supremo do Conselho Vulcano e ápice da raça dracônica, cuja força bruta cataclísmica decide o destino da guerra nas montanhas.", "Testemunhem o poder que moldou os continentes!", ["heavy_attack", 560, "Cataclismo da Supernova Vulcânica", "Desintegração total em calor cataclísmico!"]))
    ]
  }),
  makeDungeon({
    id: "dungeon-bosque-elfico",
    name: "O Bosque Proibido dos Elfos Ancestrais",
    subtitle: "Floresta dos Murmúrios — Nível Médio-Avançado (4 Andares)",
    theme: "Magia Élfica, Ar & Ilusões",
    location: "Floresta dos Murmúrios, Dimensão Humana / Fronteira Espiritual",
    difficulty: "medio",
    bossRankDifficulty: "B",
    icon: "🧝",
    description: "O Bosque Proibido dos Elfos Ancestrais fechou suas barreiras e ilusões após o avanço das trevas. Prove seu valor mágico aos guardiões élficos e conquiste o respeito de Elenari.",
    unlockRequirement: {"minClearedDungeons":4,"description":"Vença pelo menos 4 aventuras para demonstrar respeito às tradições élficas."},
    difficultyLabel: "Médio-Avançado (4 Andares)",
    completionReward: {"gems":350,"xp":650,"guaranteedChestTier":"noble","title":"Aliado dos Elfos"},
    floors: [
      fl("O Véu das Folhas Suspensas", "Sentinelas com mantos camuflados vigiam os galhos mais altos.", 100, mob("m-elfos-sentinela-ar", "Elfo", "Vigia Silvestre", "D", "Manipulador", "humana", 2688, 86, "initial", "Inimigo Inicial", "crystal", "🍃", "Elfo ágil capaz de saltar de copa em copa sem emitir um único ruído no solo.", "O vento nos avisa quando estranhos pisam nas folhas sagradas.", ["attack", 62, "Flecha Sibilante de Vento", "Dispara flecha impulsionada por rajada causando 38 de dano."])),
      fl("A Clareira dos Espelhos Esmeralda", "Feiticeiros élficos projetam miragens para desorientar o senso de direção do invasor.", 130, mob("m-elfos-ilusionista", "Elfo", "Tecedor de Miragens", "C", "Mago", "humana", 4800, 113, "strong", "Inimigo Forte", "crystal", "🪞", "Mestre na arte de dobrar raios de sol e bruma criando cópias ilusórias de combate.", "Seus olhos só veem o que o bosque permite enxergar.", ["attack", 110, "Rajada de Fótons Esmeralda", "Lança feixe de luz mágica concentrada causando 55 de dano."])),
      fl("O Círculo dos Menires Élficos", "O Arquidruida da Árvore Primordial invoca raízes de retenção cósmica.", 170, mob("m-elfos-arquidruida", "Elfo", "Guardião do Teixo Ancestral", "C", "Criador", "humana", 7680, 145, "strong", "Guardião dos Menires", "crystal", "🌿", "Canalizador telúrico de quatro séculos de idade ligado simbioticamente às raízes do Teixo Maior.", "O teixo absorveu magias de mil batalhas. Sua energia não me tocará!", ["heavy_attack", 140, "Espinhos da Árvore Mãe", "Erompe raízes espinhosas do chão causando 85 de dano contínuo."])),
      fl("O Pavilhão da Alta Sacerdotisa", "A Alta Sacerdotisa Elenari dos Murmúrios avalia a pureza de espírito do desafiante.", 250, mob("m-boss-elenari-sacerdotisa", "Elenari, Alta Sacerdotisa", "Senhora do Bosque Eterno", "B", "Mago", "humana", 13440, 193, "boss", "Chefe de Masmorra", "crystal", "👑", "Matriarca dos elfos que domina o sopro do ar puro e as bênçãos estelares da Dimensão Espiritual.", "Se você busca o poder primordial, primeiro prove que sua mente não se curvará às sombras!", ["heavy_attack", 200, "Tempestade de Pétalas Astrais", "Conjura ciclone de lâminas astrais causando 140 de dano mágico penetrante."]))
    ]
  }),
  makeDungeon({
    id: "dungeon-fenda-espectros",
    name: "O Escape do Anjo Alban",
    subtitle: "Deserto Norte & Fenda Espiritual — Nível Difícil (5 Andares)",
    theme: "Revolução de Alban, Almas Vingativas & Fenda Espiritual",
    location: "Deserto Norte, Mundo Humano, Fenda Espiritual",
    difficulty: "dificil",
    bossRankDifficulty: "A",
    icon: "🪽",
    description: "O anjo caído Alban lidera uma revolução que busca exterminar os magos, pois Kohn Zencard e Bia Noir ajudaram a prendê-lo há 300 anos atrás. Alban escapou do selo e criou uma fenda que liga a Dimensão Espiritual ao Deserto Norte, no Mundo Humano, levando consigo um exército de almas vingativas e espíritos amaldiçoados. Uma missão convoca magos experientes das redondezas para conter a ameaça iminente.",
    unlockRequirement: {"minClearedDungeons":5,"requiredRank":"ESPECIALISTA","description":"Requer 5 aventuras vencidas e patente de Especialista para enfrentar o exército espiritual de Alban."},
    completionReward: {"gems":500,"xp":1000,"guaranteedChestTier":"ancestral","title":"Contensor de Alban"},
    floors: [
      fl("Estrada de Areia", "Almas vingativas marcham pela rota de dunas rumo às cidades humanas.", 120, mob("m-espectro-sombrio", "Espectro Sombrio", "Batedor da Fenda", "C", "Manipulador", "espiritual", 5120, 121, "initial", "Inimigo Inicial", "dark", "👤", "Espectro envolto em areia enegrecida enviado por Alban para patrulhar a entrada do Deserto Norte.", "Nenhum mago passará vivo por esta estrada...", ["attack", 88, "Toque Espectral Gélido", "Drena calor vital causando 88 de dano de sombra."])),
      fl("Areias Quentes", "Chamas espirituais aquecem as dunas onde os espectros da alma convergem.", 150, mob("m-espectro-chamas-azuis", "Espectro da Alma", "Entidade de Chamas Etéreas", "C", "Manipulador", "espiritual", 8640, 152, "strong", "Inimigo Forte", "fire", "🔥", "Espírito vingativo nascido do calor sufocante das dunas após a ruptura do selo de Alban.", "Queime conosco nas areias da vingança!", ["attack", 145, "Labareda Ectoplásmica", "Desfere labareda espiritual que consome a energia do adversário."])),
      fl("Planície de Sal", "Espíritos amaldiçoados das antigas guerras espreitam sobre a crosta alva do deserto.", 200, mob("m-espirito-goblin-maligno", "Espírito do Goblin Maligno", "Saqueador Amaldiçoado", "B", "Assassino", "espiritual", 14080, 186, "strong", "Inimigo Forte", "dark", "👺", "Alma rancorosa de um antigo saqueador goblin reanimada por Alban para emboscar magos na planície.", "Alban prometeu a queda dos magos... hoje você cai na planície!", ["heavy_attack", 180, "Emboscada Espectral", "Golpeia pelas sombras com lâmina amaldiçoada."])),
      fl("Grande Cânion do Norte", "Um colosso espiritual guarda as paredes do cânion que levam até a fenda aberta.", 240, mob("m-espirito-gigante-anciao", "Espírito do Gigante Ancião", "Colosso Ancestral", "B", "Lutador", "espiritual", 22400, 235, "strong", "Guardião do Cânion", "earth", "🗿", "Espírito monumental de um gigante antigo convocado por Alban para esmagar os reforços da ordem.", "Mim ser Gigante! Mim fazer cânion tremer antes de mago chegar em Alban!", ["heavy_attack", 230, "Esmagamento do Cânion", "Impacto tectônico devastador que abala toda a arena."])),
      fl("Desfiladeiro da Fenda Espiritual", "Diante da fenda que une as dimensões, Alban comanda a revolução contra os magos.", 290, mob("m-boss-alban-anjo-caido", "Alban, o Anjo Caído", "Líder da Revolução", "A", "Mago", "espiritual", 37120, 311, "boss", "Chefe de Masmorra", "dark", "🪽", "Preso há 300 anos por Kohn Zencard e Bia Noir, Alban rompeu o selo e abriu a fenda espiritual para liderar uma revolução contra todos os magos.", "Trezentos anos acorrentado por Kohn Zencard e Bia Noir... Agora os magos pagarão com a extinção!", ["heavy_attack", 320, "Sentença da Asa Caída", "Desfere energia sombria e celestial da fenda espiritual."]))
    ]
  }),
  makeDungeon({
    id: "dungeon-sepulcro-dificil",
    name: "O Sepulcro das Sombras",
    subtitle: "Cerco à Capital — Modo Difícil (5 Andares)",
    theme: "Organização das Sombras & Revolta na Capital",
    location: "Capital do Reino, Dimensão Humana",
    difficulty: "dificil",
    bossRankDifficulty: "A+",
    icon: "🏛️",
    description: "Magos bárbaros, humanos e elfos, insatisfeitos com a derrota dos grupos bárbaros na batalha de 300 anos atrás, reuniram-se nas ruínas da antiga Academia de Magia do Oeste e marcharam sobre a Capital. Confronte a organização das Sombras e impeça a quebra da ordem!",
    unlockRequirement: {"minClearedDungeons":6,"requiredRank":"MESTRE","description":"Vença 6 masmorras e Rank Mestre."},
    completionReward: {"gems":500,"xp":750,"guaranteedChestTier":"ancestral","title":"Defensor da Capital"},
    floors: [
      fl("Bem-vindo à Capital", "Os portões da Capital foram tomados por batedores e por Rive, Sombra 5.", 110, mob("m-sombra-rive", "Rive, Sombra 5", "Vanguarda das Sombras", "A", "Mago", "humana", 7360, 152, "boss", "Sombra 5", "dark", "🌑", "Quinto posto da organização das Sombras, especialista em selos ilusórios que fecham os portões da Capital.", "A Capital pertence às Sombras agora. Nenhum mago da ordem passará pelos portões!", ["attack", 110, "Lâmina do Véu Índigo", "Corta a guarda com magia sombria."])),
      fl("Salão de Guildas", "Rifour, Sombra 4, lidera a ocupação do Salão de Guildas.", 160, mob("m-sombra-rifour", "Rifour, Sombra 4", "Inquisidor das Guildas", "A", "Mago", "humana", 12480, 200, "boss", "Sombra 4", "fire", "🔥", "Quarto posto das Sombras, um elfo renegado que incendeia os registros das guildas.", "Trezentas eras de humilhação acabam hoje entre as cinzas deste salão!", ["heavy_attack", 180, "Chama Rubra do Exílio", "Dispara fogo sombrio devastador."])),
      fl("Ministério da Magia", "Rothree, Sombra 3, bloqueia os arquivos do Ministério da Magia.", 210, mob("m-sombra-rothree", "Rothree, Sombra 3", "Estrategista das Sombras", "A", "Mago", "humana", 19200, 241, "boss", "Sombra 3", "earth", "🛡️", "Terceiro posto das Sombras, mestre em fortificações rúnicas e negação de mana.", "O Ministério caiu. Sua magia não encontrará brecha na minha muralha!", ["defend", 115, "Bastião Esmeralda", "Ergue escudo maciço e contra-ataca.", 750])),
      fl("Hall do Rei Mago", "Rutwo, Sombra 2, aguarda no Hall do Rei Mago.", 260, mob("m-sombra-rutwo", "Rutwo, Sombra 2", "Lorde das Profundezas", "A+", "Mago", "humana", 28160, 297, "boss", "Sombra 2", "water", "🌊", "Segundo posto das Sombras, capaz de condensar mares abissais em lanças implacáveis.", "Apenas os mais fortes pisam no Hall do Rei Mago. Mostre seu valor!", ["heavy_attack", 265, "Maré Abissal", "Afoga o campo em pressão esmagadora."])),
      fl("Sala do Rei Mago", "Ryone, Sombra 1, comanda a tomada da Sala do Rei Mago.", 360, mob("m-sombra-ryone", "Ryone, Sombra 1", "Comandante Supremo das Sombras", "A+", "Mago", "humana", 43520, 379, "boss", "Chefe de Masmorra", "dark", "👑", "Primeiro posto visível das Sombras, um arquimago renegado que lidera a invasão à Sala do Rei Mago.", "O trono do Rei Mago cairá hoje e uma nova era se erguerá sobre a Capital!", ["heavy_attack", 350, "Juízo do Eclipse Dourado", "Desfere golpe supremo sombrio."]))
    ]
  }),
  makeDungeon({
    id: "dungeon-sepulcro-expert",
    name: "O Sepulcro das Sombras",
    subtitle: "Cerco à Capital — Modo Expert (5 Andares)",
    theme: "Organização das Sombras & Observador do Vazio",
    location: "Capital do Reino, Dimensão Humana",
    difficulty: "expert",
    bossRankDifficulty: "S",
    icon: "🏛️",
    description: "Magos bárbaros, humanos e elfos, insatisfeitos com a derrota dos grupos bárbaros na batalha de 300 anos atrás, reuniram-se nas ruínas da antiga Academia de Magia do Oeste e marcharam sobre a Capital. Para a surpresa dos guardas, o líder da revolta é o poderoso Observador que fugiu do Vazio: Ro, o Olho do Apocalipse. Confronte a organização das Sombras e impeça a quebra da ordem!",
    unlockRequirement: {"minClearedDungeons":8,"requiredRank":"GRANDE_MESTRE","description":"Vença 8 masmorras e Rank Grande Mestre."},
    completionReward: {"gems":800,"xp":1200,"guaranteedChestTier":"ancestral","title":"Salvador da Capital"},
    floors: [
      fl("Bem-vindo à Capital", "Rifour, Sombra 4, defende a entrada da Capital em chamas.", 150, mob("m-sombra-rifour", "Rifour, Sombra 4", "Inquisidor das Guildas", "A", "Mago", "humana", 24320, 269, "boss", "Sombra 4", "fire", "🔥", "Quarto posto das Sombras, responsável pelo cerco inicial aos portões da Capital.", "Trezentas eras de espera terminam hoje. A Capital queimará!", ["heavy_attack", 250, "Chama Rubra do Exílio", "Dispara fogo sombrio devastador."])),
      fl("Salão de Guildas", "Rothree, Sombra 3, controla o Salão de Guildas.", 210, mob("m-sombra-rothree", "Rothree, Sombra 3", "Estrategista das Sombras", "A+", "Mago", "humana", 43520, 366, "boss", "Sombra 3", "earth", "🛡️", "Terceiro posto das Sombras, mestre em fortificações rúnicas no Salão de Guildas.", "As guildas se ajoelharam. Agora é a sua vez!", ["defend", 190, "Bastião Esmeralda", "Ergue escudo maciço e contra-ataca.", 1600])),
      fl("Ministério da Magia", "Rutwo, Sombra 2, domina o Ministério da Magia.", 280, mob("m-sombra-rutwo", "Rutwo, Sombra 2", "Lorde das Profundezas", "A+", "Mago", "humana", 73600, 462, "boss", "Sombra 2", "water", "🌊", "Segundo posto das Sombras, que corrompeu os selos do Ministério da Magia.", "Nenhum decreto do Ministério salvará você agora.", ["heavy_attack", 420, "Maré Abissal", "Afoga o campo em pressão esmagadora."])),
      fl("Hall do Rei Mago", "Ryone, Sombra 1, guarda as portas da Sala do Rei Mago.", 360, mob("m-sombra-ryone", "Ryone, Sombra 1", "Comandante Supremo das Sombras", "S", "Mago", "humana", 118400, 593, "boss", "Sombra 1", "dark", "⚔️", "O mais forte dos Sombras mortais, devoto absoluto à vontade de Ro.", "Eu abrirei caminho para o Olho do Apocalipse reinar sobre este mundo!", ["heavy_attack", 540, "Juízo do Eclipse Dourado", "Desfere golpe supremo sombrio."])),
      fl("Sala do Rei Mago", "Ro, o Olho do Apocalipse, aguarda no trono da Capital.", 550, mob("m-boss-ro-splus", "Ro, o Olho do Apocalipse", "Líder das Sombras", "S", "Mago", "vazio", 204800, 773, "boss", "Chefe de Masmorra", "void", "👁️", "Observador que escapou da Dimensão do Vazio para liderar a revolta das Sombras e mergulhar a Capital em trevas.", "Eu já vi a queda desta Capital e a sua derrota milênios antes. Você não pode mudar o futuro.", ["heavy_attack", 700, "Colapso da Singularidade Mental", "Destrói a mente com energia do Vazio!"]))
    ]
  }),
  makeDungeon({
    id: "dungeon-laboratorio-kairo",
    name: "Corrupção do Grande Mestre Kairo Sensen",
    subtitle: "Subsolos Ocultos da Academia Oeste — Nível Difícil/Expert (5 Andares)",
    theme: "Exército Terrestre de Kairo, Dominação Mental & Magia Proibida",
    location: "Subsolos da Academia de Magia do Oeste, Dimensão Humana",
    difficulty: "dificil",
    bossRankDifficulty: "A+",
    icon: "👁️",
    description: "A humanidade perdeu seu mago mais brilhante da última década para a corrupção das Sombras. Kairo reuniu um exército terrestre de humanos, orcs, ogros, gigantes e feras sob seu domínio mental. Torne-se o salvador e derrote Kairo Sensen!",
    unlockRequirement: {"minClearedDungeons":6,"requiredRank":"MESTRE","description":"Requer 6 aventuras vencidas e patente de Mestre para romper os selos mentais de Kairo."},
    difficultyLabel: "Difícil/Expert (5 Andares)",
    completionReward: {"gems":800,"xp":1800,"guaranteedChestTier":"ancestral","title":"Flagelo da Alquimia"},
    floors: [
      fl("O Círculo de Invocação Menor", "Magos humanos sob o domínio mental de Kairo guardam a entrada de seu santuário oculto.", 250, mob("m-kairo-homunculo", "Humano", "Discípulo Dominado de Kairo", "B", "Mago", "humana", 6080, 135, "initial", "Inimigo Inicial", "void", "🧙", "Mago humano subjugado pela magia de controle mental de Kairo Sensen, obrigado a compor a vanguarda de seu exército.", "A vontade de Kairo é absoluta... Nenhum intruso perturbará a busca pela verdade!", ["attack", 98, "Selo de Subjugação", "Dispara runas mentais que cortam o fluxo de mana."])),
      fl("O Pátio da Vanguarda Orc", "Orcs orgulhosos dos pântanos, subjugados pela mente de Kairo, bloqueiam os corredores subterrâneos.", 320, mob("m-kairo-automato", "Orc", "Guerreiro do Pântano Subjugado", "B", "Bárbaro", "humana", 10240, 173, "strong", "Inimigo Forte", "earth", "🧌", "Guerreiro orc forte e orgulhoso arrancado dos pântanos pela magia mental de Kairo para liderar a linha de frente terrestre.", "GRRR! O Grande Mestre ordenou esmagar invasores — ninguém passa da força de um Orc!", ["heavy_attack", 165, "Machadada Brutal do Pântano", "Golpe devastador carregado de fúria bárbara."])),
      fl("O Portão do Colosso Terrestre", "Um Gigante colossal trazido das montanhas serve como muralha viva do exército terrestre de Kairo.", 400, mob("m-kairo-quimera-trimorfa", "Gigante", "Colosso Terrestre Subjugado", "A", "Lutador", "humana", 16640, 214, "strong", "Colosso de Elite", "earth", "🗿", "Gigante monumental submetido ao controle mental de Kairo Sensen para esmagar os magos que avançam pelos subsolos.", "HRRRGH! Mim ser Gigante do exército de Kairo! Mim fazer chão esmagar mago!", ["heavy_attack", 210, "Esmagamento Tectônico Subjugado", "Abala toda a câmara subterrânea com impacto colossal."])),
      fl("A Arena de Defesa da Linhagem", "Albatraz Sensen bloqueia o acesso à câmara principal de Kairo.", 500, mob("m-albatraz-sensen", "Albatraz Sensen", "Guardião do Círculo de Kairo", "A", "Mago", "humana", 25600, 262, "strong", "Guardião de Elite", "void", "⚔️", "Mago combatente da linhagem Sensen leal à cruzada de Kairo pela verdade absoluta, capaz de canalizar lâminas de mana sintonizada.", "Você chegou longe, mas ninguém atravessará esta arena para interromper os planos de Kairo Sensen!", ["heavy_attack", 260, "Dança das Mil Lâminas Etéreas", "Executa investida lacerante em altíssima velocidade."])),
      fl("O Sanctum da Verdade Absoluta", "Kairo Sensen aguarda no centro de seu círculo de invocação, comandando seu exército terrestre em busca da verdade.", 650, mob("m-boss-kairo-sensen-master", "Kairo Sensen", "O Conjurador Corrompido", "A+", "Mago", "humana", 43520, 359, "boss", "Chefe de Masmorra", "void", "🧙‍♂️", "Na juventude, ficou conhecido como o Gênio Proibido da Luz, salvando metrópoles inteiras antes de mergulhar nas artes proibidas de controle mental da família Sensen. Consumido pelo delírio de onipotência, convocou humanos, orcs, ogros, gigantes e feras terrestres para formar seu exército na busca pela verdade absoluta.", "Os Guardiões chamam minha busca de heresia. Eu chamo de verdade absoluta. Venha contemplar o futuro!", ["heavy_attack", 370, "Domínio da Verdade Absoluta", "Canaliza magia proibida de controle e luz corrompida causando dano devastador!"]))
    ]
  }),
  makeDungeon({
    id: "dungeon-vortice-vazio",
    name: "O Vórtice do Vazio Abissal",
    subtitle: "Olho do Abismo Cósmico — Nível Expert (5 Andares)",
    theme: "Gravidade, Singularidade & Matéria Escura",
    location: "Olho do Abismo, Dimensão Vazio",
    difficulty: "expert",
    bossRankDifficulty: "S",
    icon: "🕳️",
    description: "Uma singularidade do Vazio ameaça engolir a fronteira dimensional. Apenas os Grandes Mestres mais poderosos foram convocados para atravessar a fenda e abater Zo, o Observador supremo que comanda a singularidade.",
    unlockRequirement: {"minClearedDungeons":8,"requiredRank":"GRANDE_MESTRE","description":"Requer 8 aventuras vencidas e patente de Grande Mestre para não ser desintegrado pela gravidade cósmica."},
    completionReward: {"gems":1500,"xp":3500,"guaranteedChestTier":"ancestral","title":"Flagelo do Vazio"},
    floors: [
      fl("O Horizonte de Eventos", "Xaroth estende seus tentáculos de matéria escura através das fendas da realidade.", 450, mob("m-vazio-tentaculo", "Xaroth, Tentáculo do Horizonte", "Extensão Cósmica", "A", "Manipulador", "vazio", 15360, 200, "initial", "Inimigo Inicial", "void", "🐙", "Rastejante Abissal que guarda a fronteira do Horizonte de Eventos com tentáculos gravitacionais titânicos.", "*O espaço se distorce num ruído ensurdecedor de vácuo!*", ["attack", 145, "Constrição Gravitacional", "Esmaga o alvo em pressão gravitacional."])),
      fl("O Eclipse das Estrelas Mortas", "Nyxor, arauto encapuzado do vácuo, flutua sobre plataformas de antimatéria.", 550, mob("m-vazio-arauto-eclipse", "Nyxor, Arauto do Eclipse", "Cultista do Vácuo", "A", "Assassino", "vazio", 26880, 262, "strong", "Inimigo Forte", "void", "🌘", "Ceifador do Vazio que trocou qualquer forma tangível por pura energia de antimatéria para anunciar o fim das estrelas.", "A luz de suas estrelas já se apagou. Você apenas se recusa a aceitar.", ["attack", 250, "Raio de Antimatéria", "Dispara raio corrosivo dimensional."])),
      fl("A Fossa das Marés Abissais", "Vorath, um Rastejante Abissal colossal, distorce o tecido da gravidade com seus tentáculos de antimatéria.", 700, mob("m-vazio-devorador-profundezas", "Vorath, Devorador das Profundezas", "Colosso Gravitacional", "A+", "Manipulador", "vazio", 46080, 345, "strong", "Entidade de Elite", "void", "🐙", "Colosso gravitacional que consome fragmentos estelares para proteger o santuário de Zo, o Observador soberano.", "*Múltiplos tentáculos emergem do vácuo comprimindo o espaço ao redor!*", ["heavy_attack", 330, "Pressão do Horizonte Abissal", "Colapsa a gravidade local com impacto esmagador."])),
      fl("A Vanguarda do Nada", "Malakor, comandante da Legião do Vazio, avança com armadura forjada em buracos negros.", 850, mob("m-vazio-comandante-legiao", "Malakor, General do Nada", "General das Sombras Exteriores", "A+", "Assassino", "vazio", 73600, 428, "strong", "General do Vazio", "void", "🛡️", "Ceifador veterano das guerras interdimensionais que absorveu a essência de cem mundos aniquilados.", "Mundos inteiros imploraram por misericórdia. O Vazio não tem ouvidos para preces!", ["heavy_attack", 415, "Golpe do Buraco Negro Estelar", "Colapsa campo gravitacional em impacto inescapável."])),
      fl("O Olho da Singularidade Suprema", "Zo, o Soberano Observador, ergue-se no núcleo da não-existência contemplando todas as linhas do tempo.", 1200, mob("m-boss-observador-singularidade", "Zo, o Olho da Singularidade", "Olho Soberano do Vazio", "S", "Mago", "vazio", 124800, 566, "boss", "Chefe de Masmorra", "void", "👁️", "O mais temível comandante da Dimensão do Vazio, cujo olhar ancestral prevê e aniquila futuros inteiros em um piscar.", "EU CONTEMPLO TODOS OS FUTUROS EM QUE VOCÊ CAI. DESAPAREÇA NA NÃO-EXISTÊNCIA!", ["heavy_attack", 560, "Olhar de Aniquilação Cósmica", "Desencadeia singularidade temporal de poder titânico absoluto!"]))
    ]
  }),
  makeDungeon({
    id: "dungeon-cupula-celestial",
    name: "A Assembleia Divina",
    subtitle: "Sede das Divindades — Nível Supremo (6 Andares)",
    theme: "Luz Sagrada, Justiça Cósmica & Divindades",
    location: "Assembleia Divina, Dimensão Espiritual",
    difficulty: "supremo",
    bossRankDifficulty: "S+",
    icon: "☀️",
    description: "As principais divindades do mundo espiritual se reuniram na Assembleia Divina para avaliar o estado da mana e decidiram destruir o mundo humano. Sua missão é infiltrar-se na dimensão espiritual pelo portal de Kohn Zencard, enfrentar os guardiões divinos e convencer os deuses — e Serafim, o Supremo — a poupar a dimensão humana antes que seja tarde demais.",
    unlockRequirement: {"minClearedDungeons":10,"requiredRank":"SUPERIOR","description":"Requer 10 aventuras vencidas e patente de Superior para obter direito de audiência perante o Tribunal."},
    completionReward: {"gems":3000,"xp":8000,"guaranteedChestTier":"ancestral","title":"Soberano Celestial"},
    floors: [
      fl("O Portão dos Querubins de Quartzo", "Cael, sentinela angelical de cristal puro, filtra a entrada da Assembleia Divina com feixes de luz julgadora.", 600, mob("m-celestial-sentinela-quartzo", "Cael, Sentinela de Quartzo", "Guardião dos Portões Sagrados", "A+", "Mago", "espiritual", 30720, 317, "initial", "Inimigo Inicial", "light", "🪽", "Anjo guerreiro de luz pura com asas translúcidas de quartzo arcano encarregado de barrar mortais nos portões da Assembleia Divina.", "Apenas os puros de coração e invictos em batalha podem cruzar este portal!", ["attack", 230, "Gládio de Luz Cristalina", "Desfere corte sagrado com lâmina de fótons."])),
      fl("A Balança do Éter Puro", "Aureon, a Besta Guardiã da Balança Cósmica, afere o equilíbrio da mana e os pecados mágicos do desafiante.", 750, mob("m-celestial-arcanjo-balanca", "Aureon, Pesador das Almas", "Guardião da Balança Cósmica", "A+", "Criador", "espiritual", 56320, 407, "strong", "Inimigo Forte", "light", "⚖️", "Besta Guardiã sagrada da Assembleia Divina que pesa o impacto de cada feitiço mortal sobre a ordem dimensional.", "O peso dos seus atos ecoa nas dimensões. Mostre se a humanidade tem poder para sustentar seu destino!", ["heavy_attack", 385, "Pena do Julgamento Cósmico", "Equilibra a balança lançando raio solar concentrado."])),
      fl("O Santuário dos Tronos Flamejantes", "Solariel patrulha a nave principal rodeado por seis asas e rodas de fogo celestial.", 950, mob("m-celestial-querubim-tronos", "Solariel, Chama da Criação", "Guardião dos Tronos Flamejantes", "S", "Mago", "espiritual", 99200, 524, "strong", "Guardião do Trono", "fire", "☀️", "Anjo de fogo sagrado da Assembleia Divina que purifica com calor absoluto qualquer ameaça ao trono celestial.", "SANTO, SANTO, SANTO! Nenhum mortal suportará a visão da glória celestial!", ["heavy_attack", 500, "Inferno Branco Solar", "Incendeia a arena com chamas brancas divinas purificadoras."])),
      fl("O Tribunal dos Sete Inquisidores", "Kerubim, o Ministro da Assembleia Divina, decreta a anulação de toda heresia mortal.", 1200, mob("m-kerubim-ministro", "Kerubim, o Ministro", "Divindade da Lei Espiritual", "S", "Mago", "espiritual", 166400, 662, "strong", "Ministro Divino", "light", "📜", "Divindade responsável pelos decretos da Assembleia Divina que anula feitiços profanos e sela fluxos mágicos.", "Seu recurso ao Vazio é o ápice da apostasia! Eu revogo o direito da humanidade à magia!", ["heavy_attack", 640, "Decreto de Excomunhão Mágica", "Dispara selo dourado que estilhaça defesas arcanas."])),
      fl("A Antecâmara do Julgamento", "Arthur, o Juiz, impõe a balança implacável da Assembleia Divina.", 1500, mob("m-arthur-juiz", "Arthur, o Juiz", "Divindade da Balança Cósmica", "S", "Mago", "espiritual", 256000, 842, "strong", "Juiz Divino", "light", "⚖️", "Divindade soberana dos veredictos celestiais que sustenta a ordem imutável do cosmos.", "A balança já pendeu contra a dimensão humana. Prove por que merece existir!", ["heavy_attack", 810, "Pilar da Criação Primordial", "Invoca monólito colossal de luz sagrada!"])),
      fl("O Trono Supremo da Assembleia Divina", "Serafim, o Supremo, preside o veredicto final sobre o destino do mundo humano.", 3000, mob("m-boss-serafim-supremo", "Serafim, o Supremo", "Divindade Suprema Celestial", "S+", "Mago", "espiritual", 448000, 1132, "boss", "Chefe de Masmorra", "light", "👑", "O ser mais formidável de toda a criação. Comanda as legiões espirituais e canaliza feitiços cósmicos incomparáveis.", "Mortal... Você cruzou as três dimensões e superou o Vazio. Agora testemunhe a majestade do início e do fim dos tempos!", ["heavy_attack", 1100, "Gênese do Julgamento Celestial Supremo", "Colapsa a luz primordial da criação em impacto apocalíptico absoluto!"]))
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
    bossRankDifficulty: 'C',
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
    bossRankDifficulty: 'B',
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
    bossRankDifficulty: 'B',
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
    bossRankDifficulty: 'B',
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
    bossRankDifficulty: 'A+',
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
      description: 'Vença 9 expedições e Rank Grande Mestre para conter Kairo Sensen e seu exército invocado em poder máximo.'
    }
  }),
  makeDifficultyVariant(byBaseId('dungeon-vortice-vazio'), {
    id: 'dungeon-vortice-vazio-supremo',
    difficulty: 'supremo',
    bossRankDifficulty: 'S',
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
    bossRankDifficulty: 'S+',
    hpMult: 0.72,
    dmgMult: 0.78,
    unlockRequirement: {
      minClearedDungeons: 9,
      requiredRank: 'GRANDE_MESTRE',
      description: 'Requer 9 aventuras vencidas e patente de Grande Mestre para adentrar o átrio da Assembleia Divina.'
    }
  })
];
