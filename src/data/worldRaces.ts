import { BeingForm, BeingPower, BeingDimension } from '../types';

export interface WorldDimensionEntry {
  id: string;
  dimension: BeingDimension;
  name: string;
  category: 'Mundo';
  description: string;
  lore: string;
  obtainedAt: string;
}

export interface WorldRaceEntry {
  id: string;
  name: string;
  dimension: BeingDimension;
  typeLabel: string;
  beingForm: BeingForm;
  beingPower: BeingPower;
  description: string;
}

export const DIMENSION_LABELS: Record<BeingDimension, string> = {
  humana: 'Dimensão Humana',
  vazio: 'Dimensão do Vazio',
  espiritual: 'Dimensão Espiritual'
};

export const WORLD_DIMENSIONS: WorldDimensionEntry[] = [
  {
    id: 'dim-humana',
    dimension: 'humana',
    name: 'Dimensão Humana',
    category: 'Mundo',
    description: 'O plano material onde coexistem reinos, cidades muradas, costas marítimas, florestas, pântanos e montanhas dracônicas.',
    lore: 'Rica em minérios arcanos, ervas alquímicas, água pura e cristais de basalto.',
    obtainedAt: 'Masmorras da Dimensão Humana (Bosque, Acampamento, Caverna, Ruínas, Ravina, Pináculo, Laboratório).'
  },
  {
    id: 'dim-vazio',
    dimension: 'vazio',
    name: 'Dimensão do Vazio',
    category: 'Mundo',
    description: 'O reino do nada primordial, gravidade colapsada, singularidades temporais e antimatéria.',
    lore: 'Habitado por Observadores, Rastejantes Abissais, Ceifadores do Vazio e anomalias cósmicas.',
    obtainedAt: 'Vórtice do Vazio Abissal e fendas profundas do Sepulcro das Sombras.'
  },
  {
    id: 'dim-espiritual',
    dimension: 'espiritual',
    name: 'Dimensão Espiritual',
    category: 'Mundo',
    description: 'O plano do éter condensado e da Lei Absoluta que mantém o equilíbrio cósmico e o fluxo de mana.',
    lore: 'Lar de Espectros da Alma, Bestas Guardiãs, Anjos e Divindades.',
    obtainedAt: 'Fenda dos Espectros Vingativos, Sepulcro das Sombras e Cúpula Celestial do Tribunal Divino.'
  }
];

export const WORLD_RACES: WorldRaceEntry[] = [
  // C.1) Seres da Dimensão Humana (11)
  {
    id: 'race-humano',
    name: 'Humano',
    dimension: 'humana',
    typeLabel: 'Humanoide, Mago',
    beingForm: 'Humanoide',
    beingPower: 'Mago',
    description:
      'Podem ser humanos sem poder ou magos, abençoados por um espírito de mana. Podem utilizar do poder de grimórios e equipamentos para lutar, além de transformações (magos de níveis mais avançados).'
  },
  {
    id: 'race-draconiano',
    name: 'Draconiano',
    dimension: 'humana',
    typeLabel: 'Humanoide, Lutador',
    beingForm: 'Humanoide',
    beingPower: 'Lutador',
    description:
      'Nasceram nas montanhas dracônicas, são descendentes de dragões que perderam o tamanho, mas ganharam poder e consciência ao longo da linhagem. Possuem pele de réptil, mas forma humanoide. São os seres mais poderosos de todos, por causa da sua força, podem destruir montanhas com um soco ou incendiar uma cidade inteira dependendo do nível de poder. Vivem pacíficos em geral, sem se envolver nas guerras humanas, a não ser que sejam ameaçados ou possam perder seu território.'
  },
  {
    id: 'race-dragao',
    name: 'Dragão',
    dimension: 'humana',
    typeLabel: 'Fera, Monstro',
    beingForm: 'Fera',
    beingPower: 'Mago',
    description:
      'Fera mágica com poder de fogo. São capazes de usar jatos de fogo em geral, mas algumas linhagens possuem poderes de gelo, manifestação de pedras mágicas ou explosões e jatos de luz ou sombras. São naturais das montanhas, vulcões ou geleiras. Podem viver por milênios, e se tornam anciões ou antigos quanto maior a experiência em batalhas durante a vida. Os mais poderosos podem usar magias e se comunicar em linguagem comum.'
  },
  {
    id: 'race-elfo',
    name: 'Elfo',
    dimension: 'humana',
    typeLabel: 'Humanoide, Mago',
    beingForm: 'Humanoide',
    beingPower: 'Criador',
    description:
      'Linhagem com ancestral comum ao humano, aparência ligeiramente diferente. Vivem como uma espécie derivada da linhagem humana, sendo capazes de viver como humanos. Possuem mana surpreendente e fazem uso de magias da natureza em sua maioria. Dominam magias de criação, domínio de água, terra, fogo e ar. Os mais poderosos são capazes de dominar criação de materiais como metais, couro, polímeros e outros, além de magias de luz. Podem chegar a controlar porções de terra do tamanho de montanhas, fazer ondas colossais e criar equipamentos de batalha para combates longos que demandam muita mana.'
  },
  {
    id: 'race-feras-natureza',
    name: 'Feras da Natureza',
    dimension: 'humana',
    typeLabel: 'Fera, Monstro',
    beingForm: 'Fera',
    beingPower: 'Não-usuário',
    description:
      'Animais e feras comuns do mundo humano, vistas na natureza, como tigres, gorilas, javalis, rinocerontes, ursos, tubarões, grandes peixes, serpentes, cobras e dentre outros. A maioria depende de ataques e atributos físicos nas batalhas, além de venenos em alguns casos.'
  },
  {
    id: 'race-plantas-magicas',
    name: 'Plantas Mágicas',
    dimension: 'humana',
    typeLabel: 'Fera, Monstro',
    beingForm: 'Monstro',
    beingPower: 'Manipulador',
    description:
      'Plantas com poderes de fortificação e consciência própria. São plantas capazes de fortificar o próprio corpo, alongar e estreitar partes e formar ataques físicos com galhos, folhas, flores, mordidas (carnívoras), ataques de espinhos e venenos. Podem usar as raízes e formar armadilhas e prisões que travam oponentes.'
  },
  {
    id: 'race-goblin',
    name: 'Goblin',
    dimension: 'humana',
    typeLabel: 'Humanoide, Bárbaro',
    beingForm: 'Humanoide',
    beingPower: 'Bárbaro',
    description:
      'Descendentes de humanos que foram excluídos pelas linhagens principais. Habitam nos confins da natureza ou das cidades. Vivem à margem da sociedade adaptando-se às condições extremas através da pura força bruta e instinto. Sua principal característica é a fúria em batalha: quanto mais feridos e sangrando, mais sua força, resistência e agressividade se multiplicam exponencialmente.'
  },
  {
    id: 'race-homens-fera',
    name: 'Homens-Fera',
    dimension: 'humana',
    typeLabel: 'Humanoide, Assassino',
    beingForm: 'Humanoide',
    beingPower: 'Assassino',
    description:
      'Tribos nômades e clãs reclusos que possuem características mistas de humanos e predadores selvagens. Vivem nas sombras de densas florestas e vales ocultos. Possuem sentidos aguçados e agilidade formidável, preferindo táticas de guerrilha, emboscadas e assassinatos rápidos com adagas de osso, garras metálicas e venenos naturais.'
  },
  {
    id: 'race-tritao-sereia',
    name: 'Tritão e Sereia',
    dimension: 'humana',
    typeLabel: 'Humanoide, Mago',
    beingForm: 'Humanoide',
    beingPower: 'Mago',
    description:
      'Seres aquáticos que dominam os oceanos e grandes lagos, mantendo-se distantes da superfície. Possuem escamas cintilantes e guelras, mas feições e intelecto humanos. Utilizam grimórios submersos e magias profundas de água, gelo e controle sonoro (canto mágico que desorienta ou hipnotiza).'
  },
  {
    id: 'race-gigante',
    name: 'Gigante',
    dimension: 'humana',
    typeLabel: 'Humanoide, Lutador',
    beingForm: 'Humanoide',
    beingPower: 'Lutador',
    description:
      'Seres de estatura colossal (5 a 15 metros) que habitam picos gélidos, cânions ou desertos. Caminham como montanhas vivas. Apesar de mais lentos, sua força física, resistência e durabilidade são catastróficas; não utilizam magias, mas seus músculos densos e pele endurecida resistem a ataques físicos e mágicos de níveis mais baixos.'
  },
  {
    id: 'race-ogro',
    name: 'Ogro',
    dimension: 'humana',
    typeLabel: 'Humanoide, Bárbaro',
    beingForm: 'Humanoide',
    beingPower: 'Bárbaro',
    description:
      'Seres de grande estatura (2 a 4 metros) que habitam os pântanos, com força física e aparência monstruosa. Possuem grande resistência, poder físico e agressividade, derrotando com facilidade grandes feras da selva e do pântano.'
  },

  // C.2) Seres da Dimensão do Vazio (3)
  {
    id: 'race-observador',
    name: 'Observador',
    dimension: 'vazio',
    typeLabel: 'Humanoide, Mago',
    beingForm: 'Humanoide',
    beingPower: 'Mago',
    description:
      'Vêm ao mundo humano quando escapam do Vazio por meio de brechas em portais, alimentando-se de medo, guerrilhas e batalhas. Seres míticos sem rosto, com olhos perceptíveis ao redor do ambiente, capazes de prever movimentos, provocar alucinações e dominar magia do vazio em nível avassalador.'
  },
  {
    id: 'race-rastejante-abissal',
    name: 'Rastejante Abissal',
    dimension: 'vazio',
    typeLabel: 'Fera, Monstro',
    beingForm: 'Monstro',
    beingPower: 'Manipulador',
    description:
      'Predadores puros do vazio, bestas sem forma definida que distorcem a realidade ao redor. Compostos por matéria escura, tentáculos e incontáveis mandíbulas ou garras, atacam com golpes esmagadores e jatos caóticos de energia do vazio.'
  },
  {
    id: 'race-ceifador-vazio',
    name: 'Ceifador do Vazio',
    dimension: 'vazio',
    typeLabel: 'Humanoide, Assassino',
    beingForm: 'Humanoide',
    beingPower: 'Assassino',
    description:
      'Manifestações sentientes da morte e do silêncio cósmico, encarregados de eliminar anomalias. Envoltos em brumas negras, movem-se na velocidade do pensamento utilizando foices, lâminas e correntes forjadas com matéria do vazio que cortam a carne, o fluxo de mana e a alma do alvo.'
  },

  // C.3) Seres da Dimensão Espiritual (4)
  {
    id: 'race-espectro-alma',
    name: 'Espectro da Alma',
    dimension: 'espiritual',
    typeLabel: 'Fera, Monstro',
    beingForm: 'Monstro',
    beingPower: 'Manipulador',
    description:
      'Almas de criaturas e feras que faleceram, no último estágio após a travessia dimensional. Formas translúcidas que lutam por instinto e memória de suas vidas passadas, desferindo golpes que afetam a aura e explosões primordiais de sombras ou luz.'
  },
  {
    id: 'race-besta-guardia',
    name: 'Besta Guardiã',
    dimension: 'espiritual',
    typeLabel: 'Fera, Monstro',
    beingForm: 'Fera',
    beingPower: 'Criador',
    description:
      'Formas espirituais massivas de antigos animais lendários (leões astrais, lobos celestes ou cervos de luz). Guardiões do templo divino e dos dispositivos de fluxo de mana, capazes de criar escudos impenetráveis e pulverizar intrusos com força espiritual pura.'
  },
  {
    id: 'race-anjo',
    name: 'Anjo',
    dimension: 'espiritual',
    typeLabel: 'Humanoide, Mago',
    beingForm: 'Humanoide',
    beingPower: 'Mago',
    description:
      'Guerreiros e emissários celestiais que protegem a ordem divina e julgam ameaças extremas. Portando múltiplas asas de luz, são magos perfeitos que dominam completamente a magia da luz, espadas sagradas celestes, intangibilidade e bênçãos divinas.'
  },
  {
    id: 'race-divindade',
    name: 'Divindade',
    dimension: 'espiritual',
    typeLabel: 'Humanoide, Mago',
    beingForm: 'Humanoide',
    beingPower: 'Mago',
    description:
      'Governantes absolutos e fontes primárias da vida, ordem e bênçãos do multiverso. Sua própria existência gera e estabiliza a mana entre as dimensões; não usam grimórios físicos, pois seus pensamentos e palavras são a própria magia.'
  }
];
