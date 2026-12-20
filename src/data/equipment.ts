import { GrimoireItem, FairyItem, ContractItem, FairySpecialEffect, DungeonDifficulty } from '../types';
import { FAIRIES_CATALOG } from './fairies';

// =========================================================================
// CATÁLOGO DE GRIMÓRIOS CANÔNICOS (17 GRIMÓRIOS)
// =========================================================================
// Regras Canônicas Estritas (alinhadas a getGrimoireStats):
// - Comum (apenas Élfico): até Full House | 3 Mãos | 3 Descartes | 0 Jokers
// - Raro: até Quadra | 3 Mãos | 3 Descartes | 0 Jokers
// - Épico: até Straight Flush | 4 Mãos | 3 Descartes | 4 Jokers
// - Lendário: até Royal Flush | 4 Mãos | 3 Descartes | 6 Jokers
// - Único: até Royal Flush | 5 Mãos | 3 Descartes | 8 Jokers
// * Os grimórios NÃO adicionam atributos extras ao combate (sem Dano, HP ou Agilidade).
// * O efeito é exclusivamente sobre as regras do baralho, mãos permitidas e Jokers!

export const GRIMOIRES: GrimoireItem[] = [
  // =========================================================================
  // 1. TEMA ÉLFICO (Baralho da Natureza: Água W, Terra E, Fogo F, Ar A)
  // =========================================================================
  {
    id: 'gr-com-elfico',
    name: 'Grimório Élfico Comum',
    rarity: 'common',
    requiredRank: 'APRENDIZ',
    icon: '📗',
    material: 'Folhas Prensadas e Madeira de Bétula',
    description: 'Grimório Comum • Baralho Élfico dos 4 Elementos. Permite feitiços até Full House. 3 Mãos e 3 Descartes.',
    lore: 'O grimório padrão entregue a todo jovem elfo e mago aprendiz para dominar as 52 cartas dos fluxos fundamentais da natureza.',
    elementSuit: 'W',
    deckTheme: 'elfico',
    maxHandAllowed: 'Full House',
    maxSpells: 3,
    discards: 3,
    jokersAdded: 0,
    costGems: 0
  },
  {
    id: 'gr-rar-elfico',
    name: 'Grimório Élfico das Quatro Raízes',
    rarity: 'rare',
    requiredRank: 'COMPLETO',
    icon: '🌿',
    material: 'Casca de Bordo Sagrado e Linho Verde',
    description: 'Grimório Raro • Baralho Élfico. Permite feitiços elementais até Quadra. 3 Mãos e 3 Descartes.',
    lore: 'Canaliza as raízes profundas dos bosques ancestrais, aprofundando o domínio sobre quartetos elementais.',
    elementSuit: 'E',
    deckTheme: 'elfico',
    maxHandAllowed: 'Quadra',
    maxSpells: 3,
    discards: 3,
    jokersAdded: 0,
    costGems: 80
  },
  {
    id: 'gr-epi-elfico',
    name: 'Grimório Élfico do Carvalho Ancestral',
    rarity: 'epic',
    requiredRank: 'ESPECIALISTA',
    icon: '🌳',
    material: 'Cerne de Carvalho Milenar e Runas Élficas',
    description: 'Grimório Épico • Baralho Élfico. Permite feitiços até Straight Flush. 4 Mãos, 3 Descartes e 4 Coringas.',
    lore: 'As folhas deste grimório florescem em batalha, introduzindo cartas Coringa para feitiços de transmutação natural.',
    elementSuit: 'W',
    deckTheme: 'elfico',
    maxHandAllowed: 'Straight Flush',
    maxSpells: 4,
    discards: 3,
    jokersAdded: 4,
    costGems: 180
  },
  {
    id: 'gr-leg-elfico',
    name: 'Grimório Élfico Verdadeiro',
    rarity: 'legendary',
    requiredRank: 'MESTRE',
    icon: '✨',
    material: 'Galhos Vivos da Árvore-Mundo e Orvalho de Mana',
    description: 'Grimório Lendário • Baralho Élfico. Permite feitiços até Royal Flush. 4 Mãos, 3 Descartes e 6 Coringas.',
    lore: 'Encadernação lendária que contém a memória de todas as florestas élficas. Concede maestria em sequências supremas da natureza.',
    elementSuit: 'A',
    deckTheme: 'elfico',
    maxHandAllowed: 'Royal Flush',
    maxSpells: 4,
    discards: 3,
    jokersAdded: 6,
    costGems: 320
  },
  {
    id: 'gr-uni-elfico',
    name: 'Grimório Élfico de John Quartz',
    rarity: 'unique',
    requiredRank: 'GRANDE_MESTRE',
    icon: '🃏',
    material: 'Essência Cromática Tetradimensional de John Quartz',
    description: 'Grimório Único • Baralho Élfico. Permite todas as mãos até Royal Flush. 5 Mãos, 3 Descartes e 8 Coringas.',
    lore: 'O lendário grimório forjado por John Quartz após despertar o Elemental Joker primordial e os três avatares dimensionais (Shadow, Light e Void). Permite transmutar o baralho élfico em perfeição absoluta.',
    elementSuit: 'W',
    deckTheme: 'elfico',
    maxHandAllowed: 'Royal Flush',
    maxSpells: 5,
    discards: 3,
    jokersAdded: 8,
    costGems: 750
  },

  // =========================================================================
  // 2. TEMA SOMBRIO (Baralho das Trevas: Sombra S, Terra E, Fogo F, Ar A)
  // =========================================================================
  {
    id: 'gr-rar-sombrio',
    name: 'Grimório Sombrio Perdido',
    rarity: 'rare',
    requiredRank: 'COMPLETO',
    icon: '🔮',
    material: 'Couro de Morcego Gigante e Tinta de Obsidiana',
    description: 'Grimório Raro • Baralho Sombrio (substitui Água por Sombra). Pacto Eco Sombrio inato. Até Quadra. 3 Mãos e 3 Descartes.',
    lore: 'Utilizado por infiltradores e assassinos arcanos para ocultar suas intenções e desferir quartetos fatais sob a noite.',
    elementSuit: 'S',
    deckTheme: 'sombrio',
    maxHandAllowed: 'Quadra',
    maxSpells: 3,
    discards: 3,
    jokersAdded: 0,
    costGems: 90
  },
  {
    id: 'gr-epi-sombrio',
    name: 'Grimório Sombrio da Noite Sem Estrelas',
    rarity: 'epic',
    requiredRank: 'ESPECIALISTA',
    icon: '🌒',
    material: 'Prata Espectral e Fios de Teia do Submundo',
    description: 'Grimório Épico • Baralho Sombrio. Pacto Eco Sombrio inato. Até Straight Flush. 4 Mãos, 3 Descartes e 4 Coringas.',
    lore: 'Encadernação que extrai a essência de um céu sem astros, manifestando coringas ilusórios que se adaptam a qualquer mão.',
    elementSuit: 'S',
    deckTheme: 'sombrio',
    maxHandAllowed: 'Straight Flush',
    maxSpells: 4,
    discards: 3,
    jokersAdded: 4,
    costGems: 190
  },
  {
    id: 'gr-leg-sombrio',
    name: 'Grimório Sombrio do Eclipse Final',
    rarity: 'legendary',
    requiredRank: 'MESTRE',
    icon: '🖤',
    material: 'Placas de Basalto Vulcânico e Cinzas de Estrela Morta',
    description: 'Grimório Lendário • Baralho Sombrio. Pacto Eco Sombrio inato. Até Royal Flush. 4 Mãos, 3 Descartes e 6 Coringas.',
    lore: 'Imbuído com a escuridão do sol tragado no eclipse final, este grimório guia mãos supremas sob o manto da invisibilidade.',
    elementSuit: 'S',
    deckTheme: 'sombrio',
    maxHandAllowed: 'Royal Flush',
    maxSpells: 4,
    discards: 3,
    jokersAdded: 6,
    costGems: 320
  },
  {
    id: 'gr-uni-sombrio',
    name: 'Grimório Sombrio de Bia Noir',
    rarity: 'unique',
    requiredRank: 'GRANDE_MESTRE',
    icon: '🗝️',
    material: 'Fragmento da Noite Eterna de Bia Noir',
    description: 'Grimório Único • Baralho Sombrio. Pacto Eco Sombrio inato. Até Royal Flush. 5 Mãos, 3 Descartes e 8 Coringas.',
    lore: 'O grimório pessoal de Bia Noir, a Imperatriz da Noite Eterna, que catalogou os feitiços proibidos das sombras e lutou ao lado de Kohn Zencard.',
    elementSuit: 'S',
    deckTheme: 'sombrio',
    maxHandAllowed: 'Royal Flush',
    maxSpells: 5,
    discards: 3,
    jokersAdded: 8,
    costGems: 550
  },

  // =========================================================================
  // 3. TEMA ILUMINADO (Baralho Sagrado: Água W, Terra E, Luz L, Ar A)
  // =========================================================================
  {
    id: 'gr-rar-iluminado',
    name: 'Grimório Iluminado da Aurora',
    rarity: 'rare',
    requiredRank: 'COMPLETO',
    icon: '🔆',
    material: 'Placas de Alabastro e Seda Luminescente',
    description: 'Grimório Raro • Baralho Iluminado (substitui Fogo por Luz). Pacto Centelha Luminosa inato. Até Quadra. 3 Mãos e 3 Descartes.',
    lore: 'Refrata a primeira luz da aurora em quatro feixes paralelos, purificando a arena com quartetos resplandecentes.',
    elementSuit: 'L',
    deckTheme: 'iluminado',
    maxHandAllowed: 'Quadra',
    maxSpells: 3,
    discards: 3,
    jokersAdded: 0,
    costGems: 90
  },
  {
    id: 'gr-epi-aurora',
    name: 'Grimório Iluminado da Invencibilidade',
    rarity: 'epic',
    requiredRank: 'ESPECIALISTA',
    icon: '✨',
    material: 'Papiro Dourado e Seda Luminescente',
    description: 'Grimório Épico • Baralho Iluminado. Pacto Centelha Luminosa inato. Até Straight Flush. 4 Mãos, 3 Descartes e 4 Coringas.',
    lore: 'Abençoado pelos templos da luz eterna, envolve seu portador com coringas sagrados e barreiras inquebráveis.',
    elementSuit: 'L',
    deckTheme: 'iluminado',
    maxHandAllowed: 'Straight Flush',
    maxSpells: 4,
    discards: 3,
    jokersAdded: 4,
    costGems: 190
  },
  {
    id: 'gr-leg-iluminado',
    name: 'Grimório Iluminado pelos Anjos Celestiais',
    rarity: 'legendary',
    requiredRank: 'MESTRE',
    icon: '☀️',
    material: 'Ouro Forjado Solar e Cristal dos Arcanjos',
    description: 'Grimório Lendário • Baralho Iluminado. Pacto Centelha Luminosa inato. Até Royal Flush. 4 Mãos, 3 Descartes e 6 Coringas.',
    lore: 'Consagrado pela corte dos anjos celestiais, dissipa qualquer treva circundante e libera feitiços divinos em escala real.',
    elementSuit: 'L',
    deckTheme: 'iluminado',
    maxHandAllowed: 'Royal Flush',
    maxSpells: 4,
    discards: 3,
    jokersAdded: 6,
    costGems: 320
  },
  {
    id: 'gr-uni-iluminado',
    name: 'Grimório Iluminado de Kairo Sensen',
    rarity: 'unique',
    requiredRank: 'GRANDE_MESTRE',
    icon: '🕊️',
    material: 'Relíquia Solar Selada da Linhagem Sensen',
    description: 'Grimório Único • Baralho Iluminado. Pacto Centelha Luminosa inato. Até Royal Flush. 5 Mãos, 3 Descartes e 8 Coringas.',
    lore: 'O tomo de luz refinado por Kairo Sensen antes de sua corrupção. Seu brilho absoluto domina o baralho sagrado com 8 Coringas.',
    elementSuit: 'L',
    deckTheme: 'iluminado',
    maxHandAllowed: 'Royal Flush',
    maxSpells: 5,
    discards: 3,
    jokersAdded: 8,
    costGems: 550
  },

  // =========================================================================
  // 4. TEMA VAZIO (Baralho Cósmico: Água W, Vazio V, Fogo F, Ar A)
  // =========================================================================
  {
    id: 'gr-rar-vazio',
    name: 'Grimório do Vazio Ecoante',
    rarity: 'rare',
    requiredRank: 'COMPLETO',
    icon: '🪐',
    material: 'Vidro Vulcânico Estelar e Poeira de Cometa',
    description: 'Grimório Raro • Baralho do Vazio (substitui Terra por Vazio). Pacto Eco do Vazio inato. Até Quadra. 3 Mãos e 3 Descartes.',
    lore: 'Ecos do abismo ressoam em suas páginas, atraindo cartas idênticas para formar poderosas quadras do vácuo.',
    elementSuit: 'V',
    deckTheme: 'vazio',
    maxHandAllowed: 'Quadra',
    maxSpells: 3,
    discards: 3,
    jokersAdded: 0,
    costGems: 100
  },
  {
    id: 'gr-epi-vazio',
    name: 'Grimório do Vazio da Singularidade',
    rarity: 'epic',
    requiredRank: 'ESPECIALISTA',
    icon: '🌠',
    material: 'Fibras Prismáticas de Buraco Negro e Platina Azul',
    description: 'Grimório Épico • Baralho do Vazio. Pacto Eco do Vazio inato. Até Straight Flush. 4 Mãos, 3 Descartes e 4 Coringas.',
    lore: 'Sua encadernação gera um campo de atração gravitacional que puxa Coringas dimensionais para o baralho.',
    elementSuit: 'V',
    deckTheme: 'vazio',
    maxHandAllowed: 'Straight Flush',
    maxSpells: 4,
    discards: 3,
    jokersAdded: 4,
    costGems: 200
  },
  {
    id: 'gr-leg-vazio',
    name: 'Grimório do Vazio do Abismo Gravitacional',
    rarity: 'legendary',
    requiredRank: 'MESTRE',
    icon: '🌀',
    material: 'Placas de Matéria Escura e Fibras Prismáticas',
    description: 'Grimório Lendário • Baralho do Vazio. Pacto Eco do Vazio inato. Até Royal Flush. 4 Mãos, 3 Descartes e 6 Coringas.',
    lore: 'Forjado na fenda dimensional entre o mundo humano e o abismo gravitacional, capaz de distorcer o fluxo temporal das batalhas.',
    elementSuit: 'V',
    deckTheme: 'vazio',
    maxHandAllowed: 'Royal Flush',
    maxSpells: 4,
    discards: 3,
    jokersAdded: 6,
    costGems: 340
  },
  {
    id: 'gr-uni-kohn',
    name: 'Grimório do Vazio de Kohn Zencard',
    rarity: 'unique',
    requiredRank: 'GRANDE_MESTRE',
    icon: '🌌',
    material: 'Fragmento do Horizonte de Eventos de Kohn Zencard',
    description: 'Grimório Único • Baralho do Vazio. Pacto Eco do Vazio inato. Até Royal Flush. 5 Mãos, 3 Descartes e 8 Coringas.',
    lore: 'O lendário grimório com o qual Kohn Zencard selou Kairo Sensen e estabeleceu conexão com o abismo absoluto.',
    elementSuit: 'V',
    deckTheme: 'vazio',
    maxHandAllowed: 'Royal Flush',
    maxSpells: 5,
    discards: 3,
    jokersAdded: 8,
    costGems: 600
  }
];

// =========================================================================
// CATÁLOGO DE FADAS BASE (Regras Puras: Dano Somado, Burst Multiplicado)
// =========================================================================
// Efeitos especiais extras (Burst 2x, Damage +100, Hidden +1 Slot) são
// sorteados ALEATORIAMENTE ao gerar cada fada na loja (estilo edições do Arcano).

export const FAIRIES: FairyItem[] = FAIRIES_CATALOG;

/**
 * Instancia uma fada com Efeito Especial aleatório estilo Arcano (Edições):
 * - 94% 'none' (Padrão: Apenas as regras canônicas da Fada)
 * - 6% 'hidden' (+1 Fada permitida / Slot extra permanente na run - estilo Negative)
 */
export function instantiateFairyWithRandomEdition(baseFairy: FairyItem): FairyItem {
  const roll = Math.random();
  const specialEffect: FairySpecialEffect = roll < 0.06 ? 'hidden' : 'none';
  const extraCost = specialEffect === 'hidden' ? 3 : 0;

  return {
    ...baseFairy,
    costCoins: baseFairy.costCoins + extraCost,
    specialEffect
  };
}

// =========================================================================
// CATÁLOGO DE CONTRATOS (Pactos e Contratos Arcanos da Aventura)
// =========================================================================
// Tipos:
// - Comum: Aura cinzenta, bônus diretos com pequeno custo
// - Especial: Pactos ancestrais de alto risco e poder extremo


/**
 * Rola a raridade de uma oferta de Fada segundo as probabilidades:
 * - 72% Comum
 * - 20% Rara
 * - 7% Épica
 * - 1% Lendária
 */
export function rollFairyRarity(): 'common' | 'rare' | 'epic' | 'legendary' {
  const roll = Math.random();
  if (roll < 0.72) return 'common';
  if (roll < 0.92) return 'rare';
  if (roll < 0.99) return 'epic';
  return 'legendary';
}

/**
 * Sorteia uma fada da loja respeitando as probabilidades de raridade
 */
export function rollShopFairy(unownedFairies: FairyItem[], excludedIds: Set<string> = new Set()): FairyItem | null {
  const available = unownedFairies.filter((f) => !excludedIds.has(f.id));
  if (available.length === 0) return null;

  const targetRarity = rollFairyRarity();

  const fallbackOrder: Record<'common' | 'rare' | 'epic' | 'legendary', ('common' | 'rare' | 'epic' | 'legendary')[]> = {
    legendary: ['legendary', 'epic', 'rare', 'common'],
    epic: ['epic', 'rare', 'common', 'legendary'],
    rare: ['rare', 'common', 'epic', 'legendary'],
    common: ['common', 'rare', 'epic', 'legendary']
  };

  for (const rarity of fallbackOrder[targetRarity]) {
    const pool = available.filter((f) => f.rarity === rarity);
    if (pool.length > 0) {
      const chosen = pool[Math.floor(Math.random() * pool.length)];
      return instantiateFairyWithRandomEdition(chosen);
    }
  }

  const fallback = available[Math.floor(Math.random() * available.length)];
  return instantiateFairyWithRandomEdition(fallback);
}

/**
 * Gera as ofertas de Fadas da loja (3 fadas distintas ponderadas por raridade).
 * Exclui fadas que o jogador já possui ou já comprou nesta visita, a não ser que haja um contrato que permita (allowDuplicates = true).
 */
export function generateShopFairies(
  currentFairies: FairyItem[],
  count: number = 3,
  allowDuplicates: boolean = false,
  excludedFairyIds: string[] = []
): FairyItem[] {
  const excludedSet = new Set(excludedFairyIds);
  const unowned = allowDuplicates
    ? FAIRIES
    : FAIRIES.filter(
        (f) =>
          !currentFairies.some((cf) => cf.id === f.id || cf.name === f.name) &&
          !excludedSet.has(f.id)
      );
  const chosen: FairyItem[] = [];
  const chosenIds = new Set<string>();

  for (let i = 0; i < count; i++) {
    const fairy = rollShopFairy(unowned, chosenIds);
    if (fairy) {
      chosen.push(fairy);
      chosenIds.add(fairy.id);
    }
  }

  return chosen;
}

/**
 * Rola a raridade de um Contrato segundo as probabilidades:
 * - 60% Comum
 * - 25% Especial
 * - 15% Épico
 */
export function rollContractType(): 'common' | 'special' | 'epic' {
  const roll = Math.random();
  if (roll < 0.60) return 'common';
  if (roll < 0.85) return 'special';
  return 'epic';
}

/**
 * Gera as ofertas de Contratos da loja (2 contratos distintos ponderados por tipo)
 */
export function generateShopContracts(count: number = 2, excludedIds: string[] = []): ContractItem[] {
  const excludedSet = new Set(excludedIds);
  const chosen: ContractItem[] = [];
  const chosenIds = new Set<string>();

  for (let i = 0; i < count; i++) {
    const targetType = rollContractType();
    const available = CONTRACTS.filter((c) => !chosenIds.has(c.id) && !excludedSet.has(c.id));
    if (available.length === 0) break;

    let pool = available.filter((c) => c.type === targetType);
    if (pool.length === 0) {
      pool = available;
    }

    const selected = pool[Math.floor(Math.random() * pool.length)];
    if (selected) {
      chosen.push(selected);
      chosenIds.add(selected.id);
    }
  }

  return chosen;
}

export const CONTRACTS: ContractItem[] = [
  // 1. CONTRATOS COMUNS (Aura cinzenta / Estabilidade equilibrada)
  {
    id: 'contract-primeiro-golpe',
    name: 'Pacto do Primeiro Golpe',
    type: 'common',
    icon: '🗡️',
    description: '+5 de Dano base no primeiro feitiço conjurado em cada combate desta aventura.',
    lore: 'Canaliza o ímpeto dos duelistas arcanos para desferir um impacto inicial vigoroso.',
    costCoins: 8,
    action: {
      type: 'first_hand_dmg',
      statBonus: { damage: 5 }
    }
  },
  {
    id: 'contract-escudo-quartzo',
    name: 'Pacto da Égide Cristalina',
    type: 'common',
    icon: '🛡️',
    description: '+10 de Escudo protetor concedido no início de cada combate desta aventura.',
    lore: 'Uma camada vítrea de mana condensa em volta do mago ao pressentir o perigo.',
    costCoins: 8,
    action: {
      type: 'initial_shield',
      statBonus: { shield: 10 }
    }
  },
  {
    id: 'contract-vigor-eterno',
    name: 'Contrato de Vitalidade Menor',
    type: 'common',
    icon: '📜',
    description: 'Ganha +15 de Vida Máxima permanente nesta aventura e restaura 15 de Vida.',
    lore: 'Pacto firmado com espíritos guardiões que reforçam a integridade vital do mago.',
    costCoins: 8,
    action: {
      type: 'buff_stats',
      statBonus: { maxHp: 15 }
    }
  },
  {
    id: 'contract-foco-cinetico',
    name: 'Contrato do Vento Célere',
    type: 'common',
    icon: '🌪️',
    description: 'Ganha +1 Descarte máximo permanente nesta aventura.',
    lore: 'Uma runa menor de agilidade gravada na luva arcana.',
    costCoins: 8,
    action: {
      type: 'buff_stats',
      statBonus: { discards: 1 }
    }
  },
  {
    id: 'contract-pocao-vital',
    name: 'Elixir de Restauração Imediata',
    type: 'common',
    icon: '🧪',
    description: 'Restaura 20 de Vida atual imediatamente (não ultrapassa o limite máximo).',
    lore: 'Um tônico revigorante engarrafado por boticários das masmorras.',
    costCoins: 7,
    action: {
      type: 'heal',
      statBonus: { hp: 20 }
    }
  },
  {
    id: 'contract-bolsa-mercador',
    name: 'Pacto da Pequena Fortuna',
    type: 'common',
    icon: '💰',
    description: 'Recebe +$12 de Ouro imediatamente para investir na sua expedição.',
    lore: 'Um adiantamento concedido pela guilda dos mercadores subterrâneos.',
    costCoins: 7,
    action: {
      type: 'coins',
      statBonus: { coins: 12 }
    }
  },
  {
    id: 'contract-com-maos-arcanas',
    name: 'Pacto das Mãos Ágeis',
    type: 'common',
    icon: '✋',
    description: 'Concede +1 Mão permanente por combate nesta aventura.',
    lore: 'Acelera o fluxo de conjuração do mago para lançar um feitiço adicional a cada turno.',
    costCoins: 9,
    action: {
      type: 'buff_stats',
      statBonus: { maxSpells: 1 }
    }
  },
  {
    id: 'contract-com-descarte-extra',
    name: 'Pacto da Renovação Rápida',
    type: 'common',
    icon: '🔄',
    description: 'Concede +1 Descarte permanente por combate nesta aventura.',
    lore: 'Permite reciclar cartas indesejadas com mais frequência sem exaurir a mão.',
    costCoins: 8,
    action: {
      type: 'buff_stats',
      statBonus: { discards: 1 }
    }
  },
  {
    id: 'contract-com-foco-duplo',
    name: 'Pacto do Fluxo Tático',
    type: 'common',
    icon: '⚡',
    description: 'Concede +1 Mão e +1 Descarte permanentes por combate nesta aventura.',
    lore: 'Equilibra ataque e seleção de cartas para manter combos consistentes em masmorras longas.',
    costCoins: 10,
    action: {
      type: 'buff_stats',
      statBonus: { maxSpells: 1, discards: 1 }
    }
  },
  {
    id: 'contract-com-descarte-duplo',
    name: 'Pacto da Triagem Bruta',
    type: 'common',
    icon: '🃏',
    description: 'Concede +2 Descartes permanentes por combate nesta aventura.',
    lore: 'Abre o leque de possibilidades táticas ao renovar o baralho com maior precisão.',
    costCoins: 10,
    action: {
      type: 'buff_stats',
      statBonus: { discards: 2 }
    }
  },
  {
    id: 'contract-com-maos-e-dano',
    name: 'Pacto do Conjurador Preciso',
    type: 'common',
    icon: '🎯',
    description: 'Concede +1 Mão permanente e +6 de Dano base em todos os feitiços nesta aventura.',
    lore: 'Cada gesto arcano adicional carrega precisão letal contra guardiões resistentes.',
    costCoins: 10,
    action: {
      type: 'buff_stats',
      statBonus: { maxSpells: 1, damage: 6 }
    }
  },
  {
    id: 'contract-com-dano-base',
    name: 'Pacto da Lâmina Rúnica',
    type: 'common',
    icon: '⚔️',
    description: 'Concede +10 de Dano base permanente em todos os feitiços desta aventura.',
    lore: 'Impregna as cartas elementais com força bruta constante em cada conjuração.',
    costCoins: 8,
    action: {
      type: 'buff_stats',
      statBonus: { damage: 10 }
    }
  },
  {
    id: 'contract-com-escudo-mao',
    name: 'Pacto da Guarda Arcana',
    type: 'common',
    icon: '🔰',
    description: 'Concede +1 Descarte permanente e +15 de Escudo inicial em cada combate.',
    lore: 'Ergue uma barreira protetora enquanto reorganiza as cartas na mão.',
    costCoins: 9,
    action: {
      type: 'buff_stats',
      statBonus: { discards: 1, shield: 15 }
    }
  },
  {
    id: 'contract-com-barreira-viva',
    name: 'Pacto do Bastião Menor',
    type: 'common',
    icon: '🧱',
    description: 'Concede +25 de Escudo inicial permanente no início de cada combate.',
    lore: 'Condensa mana defensiva antes do primeiro golpe inimigo.',
    costCoins: 8,
    action: {
      type: 'buff_stats',
      statBonus: { shield: 25 }
    }
  },
  {
    id: 'contract-com-folego-vital',
    name: 'Pacto do Fôlego Arcano',
    type: 'common',
    icon: '💚',
    description: 'Concede +1 Mão permanente, +25 de Vida Máxima e restaura 25 de Vida.',
    lore: 'Amplia a resistência física e o fôlego mágico do conjurador.',
    costCoins: 9,
    action: {
      type: 'buff_stats',
      statBonus: { maxSpells: 1, maxHp: 25 }
    }
  },
  {
    id: 'contract-com-impulso-inicial',
    name: 'Pacto do Ímpeto Elemental',
    type: 'common',
    icon: '🔥',
    description: '+12 de Dano base no primeiro feitiço conjurado em cada combate desta aventura.',
    lore: 'Canaliza descarga inicial intensa para abrir vantagem logo no primeiro ataque.',
    costCoins: 8,
    action: {
      type: 'first_hand_dmg',
      statBonus: { damage: 12 }
    }
  },
  {
    id: 'contract-remover-carta',
    name: 'Pacto da Purificação do Baralho',
    type: 'common',
    icon: '🗑️',
    description: 'Escolha e remova permanentemente até 3 cartas do seu baralho nesta aventura.',
    lore: 'Enxugar o grimório de cartas indesejadas aumenta a precisão dos feitiços em cada mão.',
    costCoins: 6,
    action: {
      type: 'remove_card'
    }
  },
  {
    id: 'contract-duplicar-carta',
    name: 'Pacto do Espelho Arcano',
    type: 'common',
    icon: '✨',
    description: 'Escolha e duplique permanentemente até 3 cartas do seu baralho nesta aventura.',
    lore: 'Reflete uma carta poderosa no espelho dimensional, multiplicando sua presença no baralho.',
    costCoins: 9,
    action: {
      type: 'duplicate_card'
    }
  },
  {
    id: 'contract-trocar-naipe',
    name: 'Pacto da Transmutação de Naipe',
    type: 'common',
    icon: '🎨',
    description: 'Escolha até 3 cartas do seu baralho e altere permanentemente o naipe delas.',
    lore: 'Alinha o fluxo elemental de uma carta para fortalecer combinações de Flush e naipes posicionais.',
    costCoins: 7,
    action: {
      type: 'change_card_suit'
    }
  },

  // 2. CONTRATOS ÉPICOS (Pactos Ancestrais de Alto Poder — Mínimo de 7 moedas a mais que os comuns)
  {
    id: 'contract-forja-laminada',
    name: 'Transmutação do Ferro',
    type: 'epic',
    icon: '✨',
    description: 'Converte 5 cartas aleatórias do seu baralho em Edição DAMAGE (+50 Dano fixo ao pontuar)!',
    lore: 'Encanta as lâminas de cinco cartas do seu baralho com ferro arcano refinado.',
    costCoins: 15,
    action: {
      type: 'convert_cards_foil'
    }
  },
  {
    id: 'contract-aura-holografica',
    name: 'Transmutação Platina',
    type: 'epic',
    icon: '🔮',
    description: 'Converte 5 cartas aleatórias do seu baralho em Edição BURST (+10 Burst fixo ao pontuar)!',
    lore: 'Grava um prisma de platina concentrado na superfície de cinco cartas do seu baralho.',
    costCoins: 16,
    action: {
      type: 'convert_cards_holo'
    }
  },
  {
    id: 'contract-chama-policromatica',
    name: 'Transmutação Adamantium',
    type: 'epic',
    icon: '🌈',
    description: 'Converte 5 cartas aleatórias do seu baralho em Edição POWERFUL (x1.5 Burst ao pontuar)!',
    lore: 'Mergulha cinco cartas físicas do baralho em adamantium celestial, tornando seus fluxos multiplicativos.',
    costCoins: 18,
    action: {
      type: 'convert_cards_poly'
    }
  },
  {
    id: 'contract-invocacao-jokers',
    name: 'Invocação do Coringa Arcano',
    type: 'epic',
    icon: '🃏',
    description: 'Adiciona 1 Carta Joker (Coringa Arcano) ao seu baralho da aventura!',
    lore: 'Rasga a realidade para puxar um avatar de John Quartz que flexibiliza feitiços.',
    costCoins: 16,
    action: {
      type: 'add_jokers'
    }
  },
  {
    id: 'contract-furor-sangrento',
    name: 'Barganha do Sacrifício Vital',
    type: 'epic',
    icon: '🩸',
    description: 'Sacrifica 15 de Vida atual para ganhar +1 Descarte e +10 de Escudo no início de cada combate.',
    lore: 'O sangue oferecido aguça os reflexos táticos e ergue uma barreira de proteção.',
    costCoins: 15,
    action: {
      type: 'speed_surge',
      sacrificeType: 'lose_hp',
      sacrificeAmount: 15
    }
  },
  {
    id: 'contract-duplicata-fadas',
    name: 'Pacto das Fadas Gêmeas',
    type: 'epic',
    icon: '👥',
    description: 'Permite comprar e sortear cópias duplicadas da mesma Fada no Bazar da Aventura!',
    lore: 'Quebra o selo de singularidade das almas arcanas, permitindo que a mesma entidade se manifeste repetidamente.',
    costCoins: 15,
    action: {
      type: 'allow_duplicate_fairies'
    }
  },
  {
    id: 'contract-sacrificio-fada',
    name: 'Pacto da Despedida da Fada',
    type: 'epic',
    icon: '💀',
    description: 'Liberta 1 Fada da sua equipe para receber +20 de Vida Máxima e +$12 de Ouro.',
    lore: 'A essência deixada pela fada nutre o corpo do conjurador e materializa riquezas.',
    costCoins: 15,
    action: {
      type: 'destroy_fairy_for_power',
      sacrificeType: 'destroy_random_fairy'
    }
  },
  {
    id: 'contract-pacto-fragilidade',
    name: 'Pacto da Fragilidade Extrema',
    type: 'epic',
    icon: '💎',
    description: 'Reduz a Vida Máxima para 1, mas concede +60 de Escudo inicial permanente no início de todo combate!',
    lore: 'Troca toda a resistência de carne e osso por um envoltório de cristal puro e inquebrável.',
    costCoins: 16,
    action: {
      type: 'fragility_pact'
    }
  },
  {
    id: 'contract-pacto-sacrificio-elemental',
    name: 'Pacto do Sacrifício Elemental',
    type: 'epic',
    icon: '🔥',
    description: 'Ganha +$20 de Ouro para cada slot de fada vago, mas extingue permanentemente um naipe aleatório do baralho!',
    lore: 'Um elemento inteiro da criação se desfaz no vazio em troca de cofres repletos de moedas.',
    costCoins: 17,
    action: {
      type: 'empty_slots_gold_thin_suit'
    }
  },
  {
    id: 'contract-pacto-reserva-vital',
    name: 'Pacto da Reserva Vital',
    type: 'epic',
    icon: '⏳',
    description: 'Concede +2 Mãos adicionais por combate nesta aventura, mas reduz sua Vida Máxima pela metade!',
    lore: 'Consome a vitalidade do conjurador para desacelerar o fluxo do combate e permitir mais conjurações.',
    costCoins: 17,
    action: {
      type: 'hands_for_half_hp'
    }
  },
  {
    id: 'contract-natureza',
    name: 'Contrato da Natureza',
    type: 'epic',
    icon: '🌿',
    description: 'Adiciona +3 mãos, +2 descartes e 600 de escudo.',
    lore: 'A força primordial das florestas élficas ergue uma muralha viva ao redor do mago.',
    costCoins: 25,
    action: {
      type: 'nature_pact'
    }
  },
  {
    id: 'contract-sombra',
    name: 'Contrato da Sombra',
    type: 'epic',
    icon: '🌑',
    description: 'Transforma todas as fadas que comprar em Hidden e ganha +1 mão.',
    lore: 'As sombras ocultam cada espírito aliado, abrindo espaço infinito na equipe.',
    costCoins: 25,
    action: {
      type: 'shadow_pact'
    }
  },
  {
    id: 'contract-salvacao',
    name: 'Contrato da Salvação',
    type: 'epic',
    icon: '☀️',
    description: 'Recebe 300 de vida máxima extra e +3 mãos.',
    lore: 'A luz divina abençoa o corpo e multiplica o fôlego arcano em batalha.',
    costCoins: 25,
    action: {
      type: 'salvation_pact'
    }
  },
  {
    id: 'contract-vazio',
    name: 'Contrato do Vazio',
    type: 'epic',
    icon: '🌌',
    description: 'Recebe 100 de escudo a cada rodada e +3 descartes.',
    lore: 'O vácuo absorve os golpes inimigos e renova continuamente as cartas na mão.',
    costCoins: 25,
    action: {
      type: 'void_pact'
    }
  },
  {
    id: 'contract-eco-sombra',
    name: 'Pacto do Eco Sombrio',
    type: 'epic',
    icon: '🌑',
    description: 'Todas as mãos jogadas do Naipe Posicional 1 aumentam permanentemente em +1 o contador de Burst base dos feitiços nesta aventura.',
    lore: 'Cada conjuração do primeiro fluxo grava ecos persistentes no grimório, intensificando os feitiços seguintes.',
    costCoins: 25,
    action: {
      type: 'positional_hand_burst_growth',
      targetSlot: 1,
      amount: 1
    }
  },
  {
    id: 'contract-eco-vazio',
    name: 'Pacto do Eco do Vazio',
    type: 'epic',
    icon: '🌌',
    description: 'Todas as mãos jogadas do Naipe Posicional 2 aumentam permanentemente em +1 o contador de Burst base dos feitiços nesta aventura.',
    lore: 'A gravidade do segundo fluxo curva a própria estrutura dos encantamentos, elevando o Burst base a cada mão.',
    costCoins: 25,
    action: {
      type: 'positional_hand_burst_growth',
      targetSlot: 2,
      amount: 1
    }
  },
  {
    id: 'contract-eco-luz',
    name: 'Pacto da Centelha Luminosa',
    type: 'epic',
    icon: '☀️',
    description: 'Todas as cartas jogadas e pontuadas do Naipe Posicional 3 aumentam permanentemente em +1 o contador de Dano base dos feitiços nesta aventura.',
    lore: 'Cada carta consagrada do terceiro fluxo deposita uma centelha permanente no poder base do mago.',
    costCoins: 25,
    action: {
      type: 'positional_card_dmg_growth',
      targetSlot: 3,
      amount: 1
    }
  },
  {
    id: 'contract-santuario-quebrado',
    name: 'Pacto do Santuário Quebrado',
    type: 'epic',
    icon: '⛩️',
    description: 'Sacrifica 25% da vida atual para duplicar até 2 cartas escolhidas do baralho.',
    lore: 'Nas ruínas do santuário, o sangue derramado ecoa em cópias perfeitas do seu grimório.',
    costCoins: 14,
    action: {
      type: 'shrine_sacrifice_duplicate',
      sacrificeType: 'lose_hp_pct',
      sacrificeAmount: 25
    }
  },
  {
    id: 'contract-sangue-arcano',
    name: 'Pacto do Sangue Arcano',
    type: 'epic',
    icon: '🩸',
    description: 'Reduz a Vida Máxima em 20% (mín. 100 HP) em troca de +20 Dano Base e +3 Burst Base permanentes nesta expedição.',
    lore: 'Condensa a vitalidade do conjurador em pura força ofensiva até o fim da jornada.',
    costCoins: 16,
    action: {
      type: 'blood_arcane_power',
      sacrificeType: 'lose_hp_pct',
      sacrificeAmount: 20
    }
  },
  {
    id: 'contract-oferenda-sangue',
    name: 'Pacto da Oferenda de Sangue',
    type: 'epic',
    icon: '⚔️',
    description: 'Sacrifica 25% da vida atual para ganhar +1 Slot de Fada, +1 Mão e +1 Descarte nesta expedição.',
    lore: 'Uma oferenda audaciosa que abre espaço para novos espíritos aliados e acelera seu domínio do baralho.',
    costCoins: 18,
    action: {
      type: 'blood_fairy_slot',
      sacrificeType: 'lose_hp_pct',
      sacrificeAmount: 25
    }
  }
];

export function getGrimoireById(id: string): GrimoireItem | undefined {
  return GRIMOIRES.find((g) => g.id === id);
}

export function getFairyById(id: string): FairyItem | undefined {
  return FAIRIES.find((f) => f.id === id);
}

export function getContractById(id: string): ContractItem | undefined {
  return CONTRACTS.find((c) => c.id === id);
}

// Rola espólio de grimório pós batalha com base no andar / nível de perigo
export function rollGrimoireLoot(floorOrTier: number): GrimoireItem {
  if (floorOrTier >= 5) {
    const pool = GRIMOIRES.filter((g) => g.rarity === 'legendary' || g.rarity === 'unique');
    return pool[Math.floor(Math.random() * pool.length)] || GRIMOIRES[GRIMOIRES.length - 1];
  } else if (floorOrTier >= 3) {
    const pool = GRIMOIRES.filter((g) => g.rarity === 'epic' || g.rarity === 'rare');
    return pool[Math.floor(Math.random() * pool.length)] || GRIMOIRES[3];
  } else {
    const pool = GRIMOIRES.filter((g) => g.rarity === 'common' || g.rarity === 'rare');
    return pool[Math.floor(Math.random() * pool.length)] || GRIMOIRES[0];
  }
}


const DUNGEON_LOOT_RULES: Partial<
  Record<DungeonDifficulty, { preferredId?: string; rarities: GrimoireItem['rarity'][] }>
> = {
  facil: { preferredId: 'gr-rar-elfico', rarities: ['rare'] },
  medio: { preferredId: 'gr-epi-elfico', rarities: ['epic'] },
  dificil: { preferredId: 'gr-leg-elfico', rarities: ['legendary'] },
  expert: { rarities: ['unique', 'legendary'] },
  supremo: { rarities: ['unique', 'legendary'] }
};

export function rollDungeonCompletionLoot(
  difficulty: DungeonDifficulty,
  playerInventory: GrimoireItem[] = []
): GrimoireItem | null {
  const rule = DUNGEON_LOOT_RULES[difficulty];
  if (!rule) return null;

  const ownedIds = new Set(playerInventory.map((g) => g.id));
  if (rule.preferredId && !ownedIds.has(rule.preferredId)) {
    const preferred = getGrimoireById(rule.preferredId);
    if (preferred) return preferred;
  }

  const unownedPool = GRIMOIRES.filter((g) => rule.rarities.includes(g.rarity) && !ownedIds.has(g.id));
  if (unownedPool.length > 0) {
    return unownedPool[Math.floor(Math.random() * unownedPool.length)];
  }

  const fallbackPool = GRIMOIRES.filter((g) => g.rarity === rule.rarities[0]);
  return fallbackPool[Math.floor(Math.random() * fallbackPool.length)] || null;
}

export const EQUIPMENT_ITEMS = GRIMOIRES;
