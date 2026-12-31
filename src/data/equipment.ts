import { GrimoireItem, FairyItem, ContractItem, FairySpecialEffect } from '../types';
import { FAIRIES_CATALOG } from './fairies';

const gr = (
  id: string,
  name: string,
  rarity: GrimoireItem['rarity'],
  requiredRank: GrimoireItem['requiredRank'],
  icon: string,
  material: string,
  elementSuit: GrimoireItem['elementSuit'],
  deckTheme: GrimoireItem['deckTheme'],
  maxHandAllowed: GrimoireItem['maxHandAllowed'],
  maxSpells: number,
  discards: number,
  jokersAdded: number,
  costGems: number,
  description: string,
  lore: string,
  extra: Partial<GrimoireItem> = {}
): GrimoireItem => ({
  id,
  name,
  rarity,
  requiredRank,
  icon,
  material,
  description,
  lore,
  elementSuit,
  deckTheme,
  maxHandAllowed,
  maxSpells,
  discards,
  jokersAdded,
  costGems,
  ...extra
});

const ct = (
  id: string,
  name: string,
  type: ContractItem['type'],
  icon: string,
  costCoins: number,
  description: string,
  lore: string,
  action: ContractItem['action']
): ContractItem => ({ id, name, type, icon, description, lore, costCoins, action });

// =========================================================================
// CATÁLOGO DE GRIMÓRIOS CANÔNICOS (17 GRIMÓRIOS)
// =========================================================================
export const GRIMOIRES: GrimoireItem[] = [
  gr("gr-com-elfico", "Grimório Élfico Comum", "common", "APRENDIZ", "📗", "Folhas Prensadas e Madeira de Bétula", "W", "elfico", "Full House", 3, 3, 0, 0, "Grimório Comum: Baralho Élfico dos 4 Elementos. Permite feitiços até Full House. 3 Mãos e 3 Descartes.", "O grimório padrão entregue a todo jovem elfo e mago aprendiz para dominar as 52 cartas dos fluxos fundamentais da natureza."),
  gr("gr-rar-elfico", "Grimório Élfico das Quatro Raízes", "rare", "COMPLETO", "🌿", "Casca de Bordo Sagrado e Linho Verde", "E", "elfico", "Quadra", 3, 3, 0, 80, "Grimório Raro: Baralho Élfico. Permite feitiços elementais até Quadra. 3 Mãos e 3 Descartes.", "Canaliza as raízes profundas dos bosques ancestrais, aprofundando o domínio sobre quartetos elementais."),
  gr("gr-epi-elfico", "Grimório Élfico do Carvalho Ancestral", "epic", "ESPECIALISTA", "🌳", "Cerne de Carvalho Milenar e Runas Élficas", "W", "elfico", "Straight Flush", 4, 3, 4, 180, "Grimório Épico: Baralho Élfico. Permite feitiços até Straight Flush. 4 Mãos, 3 Descartes e 4 Coringas.", "As folhas deste grimório florescem em batalha, introduzindo cartas Coringa para feitiços de transmutação natural."),
  gr("gr-leg-elfico", "Grimório Élfico Verdadeiro", "legendary", "MESTRE", "✨", "Galhos Vivos da Árvore-Mundo e Orvalho de Mana", "A", "elfico", "Royal Flush", 4, 3, 6, 320, "Grimório Lendário: Baralho Élfico. Permite feitiços até Royal Flush. 4 Mãos, 3 Descartes e 6 Coringas.", "Encadernação lendária que contém a memória de todas as florestas élficas. Concede maestria em sequências supremas da natureza."),
  gr("gr-uni-elfico", "Grimório Élfico de John Quartz", "unique", "GRANDE_MESTRE", "🃏", "Essência Cromática Tetradimensional de John Quartz", "W", "elfico", "Royal Flush", 5, 3, 8, 750, "Grimório Único: Baralho Élfico. Permite todas as mãos até Royal Flush. 5 Mãos, 3 Descartes e 8 Coringas.", "O lendário grimório forjado por John Quartz após despertar o Elemental Joker primordial e os três avatares dimensionais (Shadow, Light e Void). Permite transmutar o baralho élfico em perfeição absoluta."),
  gr("gr-rar-sombrio", "Grimório Sombrio Perdido", "rare", "COMPLETO", "🔮", "Couro de Morcego Gigante e Tinta de Obsidiana", "S", "sombrio", "Quadra", 3, 3, 0, 90, "Grimório Raro: Baralho Sombrio (substitui Água por Sombra). Pacto Eco Sombrio inato. Até Quadra. 3 Mãos e 3 Descartes.", "Utilizado por infiltradores e assassinos arcanos para ocultar suas intenções e desferir quartetos fatais sob a noite."),
  gr("gr-epi-sombrio", "Grimório Sombrio da Noite Sem Estrelas", "epic", "ESPECIALISTA", "🌒", "Prata Espectral e Fios de Teia do Submundo", "S", "sombrio", "Straight Flush", 4, 3, 4, 190, "Grimório Épico: Baralho Sombrio. Pacto Eco Sombrio inato. Até Straight Flush. 4 Mãos, 3 Descartes e 4 Coringas.", "Encadernação que extrai a essência de um céu sem astros, manifestando coringas ilusórios que se adaptam a qualquer mão."),
  gr("gr-leg-sombrio", "Grimório Sombrio do Eclipse Final", "legendary", "MESTRE", "🖤", "Placas de Basalto Vulcânico e Cinzas de Estrela Morta", "S", "sombrio", "Royal Flush", 4, 3, 6, 320, "Grimório Lendário: Baralho Sombrio. Pacto Eco Sombrio inato. Até Royal Flush. 4 Mãos, 3 Descartes e 6 Coringas.", "Imbuído com a escuridão do sol tragado no eclipse final, este grimório guia mãos supremas sob o manto da invisibilidade."),
  gr("gr-uni-sombrio", "Grimório Sombrio de Bia Noir", "unique", "GRANDE_MESTRE", "🗝️", "Fragmento da Noite Eterna de Bia Noir", "S", "sombrio", "Royal Flush", 5, 3, 8, 550, "Grimório Único: Baralho Sombrio. Pacto Eco Sombrio inato. Até Royal Flush. 5 Mãos, 3 Descartes e 8 Coringas.", "O grimório pessoal de Bia Noir, a Imperatriz da Noite Eterna, que catalogou os feitiços proibidos das sombras e lutou ao lado de Kohn Zencard."),
  gr("gr-rar-iluminado", "Grimório Iluminado da Aurora", "rare", "COMPLETO", "🔆", "Placas de Alabastro e Seda Luminescente", "L", "iluminado", "Quadra", 3, 3, 0, 90, "Grimório Raro: Baralho Iluminado (substitui Fogo por Luz). Pacto Centelha Luminosa inato. Até Quadra. 3 Mãos e 3 Descartes.", "Refrata a primeira luz da aurora em quatro feixes paralelos, purificando a arena com quartetos resplandecentes."),
  gr("gr-epi-aurora", "Grimório Iluminado da Invencibilidade", "epic", "ESPECIALISTA", "✨", "Papiro Dourado e Seda Luminescente", "L", "iluminado", "Straight Flush", 4, 3, 4, 190, "Grimório Épico: Baralho Iluminado. Pacto Centelha Luminosa inato. Até Straight Flush. 4 Mãos, 3 Descartes e 4 Coringas.", "Abençoado pelos templos da luz eterna, envolve seu portador com coringas sagrados e barreiras inquebráveis."),
  gr("gr-leg-iluminado", "Grimório Iluminado pelos Anjos Celestiais", "legendary", "MESTRE", "☀️", "Ouro Forjado Solar e Cristal dos Arcanjos", "L", "iluminado", "Royal Flush", 4, 3, 6, 320, "Grimório Lendário: Baralho Iluminado. Pacto Centelha Luminosa inato. Até Royal Flush. 4 Mãos, 3 Descartes e 6 Coringas.", "Consagrado pela corte dos anjos celestiais, dissipa qualquer treva circundante e libera feitiços divinos em escala real."),
  gr("gr-uni-iluminado", "Grimório Iluminado de Kairo Sensen", "unique", "GRANDE_MESTRE", "🕊️", "Relíquia Solar Selada da Linhagem Sensen", "L", "iluminado", "Royal Flush", 5, 3, 8, 550, "Grimório Único: Baralho Iluminado. Pacto Centelha Luminosa inato. Até Royal Flush. 5 Mãos, 3 Descartes e 8 Coringas.", "O tomo de luz refinado por Kairo Sensen antes de sua corrupção. Seu brilho absoluto domina o baralho sagrado com 8 Coringas."),
  gr("gr-rar-vazio", "Grimório Vazio Ecoante", "rare", "COMPLETO", "🪐", "Vidro Vulcânico Estelar e Poeira de Cometa", "V", "vazio", "Quadra", 3, 3, 0, 100, "Grimório Raro: Baralho do Vazio (substitui Terra por Vazio). Pacto Eco do Vazio inato. Até Quadra. 3 Mãos e 3 Descartes.", "Ecos do abismo ressoam em suas páginas, atraindo cartas idênticas para formar poderosas quadras do vácuo."),
  gr("gr-epi-vazio", "Grimório Vazio da Singularidade", "epic", "ESPECIALISTA", "🌠", "Fibras Prismáticas de Buraco Negro e Platina Azul", "V", "vazio", "Straight Flush", 4, 3, 4, 200, "Grimório Épico: Baralho do Vazio. Pacto Eco do Vazio inato. Até Straight Flush. 4 Mãos, 3 Descartes e 4 Coringas.", "Sua encadernação gera um campo de atração gravitacional que puxa Coringas dimensionais para o baralho."),
  gr("gr-leg-vazio", "Grimório Vazio do Abismo Gravitacional", "legendary", "MESTRE", "🌀", "Placas de Matéria Escura e Fibras Prismáticas", "V", "vazio", "Royal Flush", 4, 3, 6, 340, "Grimório Lendário: Baralho do Vazio. Pacto Eco do Vazio inato. Até Royal Flush. 4 Mãos, 3 Descartes e 6 Coringas.", "Forjado na fenda dimensional entre o mundo humano e o abismo gravitacional, capaz de distorcer o fluxo temporal das batalhas."),
  gr("gr-uni-kohn", "Grimório Vazio de Kohn Zencard", "unique", "GRANDE_MESTRE", "🌌", "Fragmento do Horizonte de Eventos de Kohn Zencard", "V", "vazio", "Royal Flush", 5, 3, 8, 600, "Grimório Único: Baralho do Vazio. Pacto Eco do Vazio inato. Até Royal Flush. 5 Mãos, 3 Descartes e 8 Coringas.", "O lendário grimório com o qual Kohn Zencard selou Kairo Sensen e estabeleceu conexão com o abismo absoluto.")
];

export const FAIRIES: FairyItem[] = FAIRIES_CATALOG;

/**
 * Instancia uma fada com Efeito Especial aleatório (6% Oculta = +1 slot permanente).
 */
export function instantiateFairyWithRandomEdition(baseFairy: FairyItem): FairyItem {
  const specialEffect: FairySpecialEffect = Math.random() < 0.06 ? 'hidden' : 'none';
  return {
    ...baseFairy,
    costCoins: baseFairy.costCoins + (specialEffect === 'hidden' ? 3 : 0),
    specialEffect
  };
}

/**
 * Rola a raridade de uma oferta de Fada no Bazar:
 * 72% Comum | 20% Rara | 7% Épica | 0.75% Lendária | 0.25% Única (Fada do Caos Final)
 */
export function rollFairyRarity(): FairyItem['rarity'] {
  const roll = Math.random();
  if (roll < 0.72) return 'common';
  if (roll < 0.92) return 'rare';
  if (roll < 0.99) return 'epic';
  if (roll < 0.9975) return 'legendary';
  return 'unique';
}

export function rollShopFairy(unownedFairies: FairyItem[], excludedIds: Set<string> = new Set()): FairyItem | null {
  const available = unownedFairies.filter((f) => !excludedIds.has(f.id));
  if (available.length === 0) return null;

  const targetRarity = rollFairyRarity();
  const fallbackOrder: Record<FairyItem['rarity'], FairyItem['rarity'][]> = {
    unique: ['unique', 'legendary', 'epic', 'rare', 'common'],
    legendary: ['legendary', 'epic', 'rare', 'common', 'unique'],
    epic: ['epic', 'rare', 'common', 'legendary', 'unique'],
    rare: ['rare', 'common', 'epic', 'legendary', 'unique'],
    common: ['common', 'rare', 'epic', 'legendary', 'unique']
  };

  for (const rarity of fallbackOrder[targetRarity]) {
    const pool = available.filter((f) => f.rarity === rarity);
    if (pool.length > 0) {
      return instantiateFairyWithRandomEdition(pool[Math.floor(Math.random() * pool.length)]);
    }
  }

  return instantiateFairyWithRandomEdition(available[Math.floor(Math.random() * available.length)]);
}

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
        (f) => !currentFairies.some((cf) => cf.id === f.id || cf.name === f.name) && !excludedSet.has(f.id)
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

export function rollContractType(): 'common' | 'special' | 'epic' {
  const roll = Math.random();
  if (roll < 0.6) return 'common';
  if (roll < 0.85) return 'special';
  return 'epic';
}

export function generateShopContracts(count: number = 2, excludedIds: string[] = []): ContractItem[] {
  const excludedSet = new Set(excludedIds);
  const chosen: ContractItem[] = [];
  const chosenIds = new Set<string>();

  for (let i = 0; i < count; i++) {
    const targetType = rollContractType();
    const available = CONTRACTS.filter((c) => !chosenIds.has(c.id) && !excludedSet.has(c.id));
    if (available.length === 0) break;

    const typedPool = available.filter((c) => c.type === targetType);
    const pool = typedPool.length > 0 ? typedPool : available;
    const selected = pool[Math.floor(Math.random() * pool.length)];
    if (selected) {
      chosen.push(selected);
      chosenIds.add(selected.id);
    }
  }
  return chosen;
}

export const CONTRACTS: ContractItem[] = [
  ct("contract-primeiro-golpe", "Pacto do Primeiro Golpe", "common", "🗡️", 7, "+15 de Dano base no primeiro feitiço conjurado em cada combate desta aventura.", "Canaliza o ímpeto dos duelistas arcanos para desferir um impacto inicial vigoroso.", {"type":"first_hand_dmg","statBonus":{"damage":15}}),
  ct("contract-escudo-quartzo", "Pacto da Égide Cristalina", "common", "🛡️", 6, "+20 de Escudo protetor concedido no início de cada combate desta aventura.", "Uma camada vítrea de mana condensa em volta do mago ao pressentir o perigo.", {"type":"initial_shield","statBonus":{"shield":20}}),
  ct("contract-vigor-eterno", "Contrato de Vitalidade Menor", "common", "📜", 7, "Ganha +40 de Vida Máxima permanente nesta aventura e restaura 40 de Vida.", "Pacto firmado com espíritos guardiões que reforçam a integridade vital do mago.", {"type":"buff_stats","statBonus":{"maxHp":40}}),
  ct("contract-foco-cinetico", "Contrato do Vento Célere", "common", "🌪️", 7, "Ganha +1 Descarte máximo permanente nesta aventura.", "Uma runa menor de agilidade gravada na luva arcana.", {"type":"buff_stats","statBonus":{"discards":1}}),
  ct("contract-pocao-vital", "Elixir de Restauração Imediata", "common", "🧪", 5, "Restaura 60 de Vida atual imediatamente (não ultrapassa o limite máximo).", "Um tônico revigorante engarrafado por boticários das masmorras.", {"type":"heal","statBonus":{"hp":60}}),
  ct("contract-bolsa-mercador", "Pacto da Pequena Fortuna", "common", "💰", 7, "Recebe +$12 de Ouro imediatamente para investir na sua expedição.", "Um adiantamento concedido pela guilda dos mercadores subterrâneos.", {"type":"coins","statBonus":{"coins":12}}),
  ct("contract-com-maos-arcanas", "Pacto das Mãos Ágeis", "common", "✋", 8, "Concede +1 Mão permanente por combate nesta aventura.", "Acelera o fluxo de conjuração do mago para lançar um feitiço adicional a cada turno.", {"type":"buff_stats","statBonus":{"maxSpells":1}}),
  ct("contract-com-descarte-extra", "Pacto da Renovação Rápida", "common", "🔄", 9, "Concede +1 Descarte permanente e +8 de Dano base em todos os feitiços desta aventura.", "Permite reciclar cartas indesejadas enquanto carrega os próximos golpes com energia extra.", {"type":"buff_stats","statBonus":{"discards":1,"damage":8}}),
  ct("contract-com-foco-duplo", "Pacto do Fluxo Tático", "common", "⚡", 11, "Concede +1 Mão e +1 Descarte permanentes por combate nesta aventura.", "Equilibra ataque e seleção de cartas para manter combos consistentes em masmorras longas.", {"type":"buff_stats","statBonus":{"maxSpells":1,"discards":1}}),
  ct("contract-com-descarte-duplo", "Pacto da Triagem Bruta", "common", "🃏", 10, "Concede +2 Descartes permanentes por combate nesta aventura.", "Abre o leque de possibilidades táticas ao renovar o baralho com maior precisão.", {"type":"buff_stats","statBonus":{"discards":2}}),
  ct("contract-com-maos-e-dano", "Pacto do Conjurador Preciso", "common", "🎯", 11, "Concede +1 Mão permanente e +10 de Dano base em todos os feitiços nesta aventura.", "Cada gesto arcano adicional carrega precisão letal contra guardiões resistentes.", {"type":"buff_stats","statBonus":{"maxSpells":1,"damage":10}}),
  ct("contract-com-dano-base", "Pacto da Lâmina Rúnica", "common", "⚔️", 8, "Concede +12 de Dano base permanente em todos os feitiços desta aventura.", "Impregna as cartas elementais com força bruta constante em cada conjuração.", {"type":"buff_stats","statBonus":{"damage":12}}),
  ct("contract-com-escudo-mao", "Pacto da Guarda Arcana", "common", "🔰", 9, "Concede +1 Descarte permanente e +20 de Escudo inicial em cada combate.", "Ergue uma barreira protetora enquanto reorganiza as cartas na mão.", {"type":"buff_stats","statBonus":{"discards":1,"shield":20}}),
  ct("contract-com-barreira-viva", "Pacto do Bastião Menor", "common", "🧱", 10, "Concede +40 de Escudo inicial permanente e +20 de Vida Máxima nesta aventura.", "Condensa mana defensiva antes do primeiro golpe inimigo e reforça o vigor do conjurador.", {"type":"buff_stats","statBonus":{"shield":40,"maxHp":20}}),
  ct("contract-com-folego-vital", "Pacto do Fôlego Arcano", "common", "💚", 10, "Concede +1 Mão permanente, +30 de Vida Máxima e restaura 30 de Vida.", "Amplia a resistência física e o fôlego mágico do conjurador.", {"type":"buff_stats","statBonus":{"maxSpells":1,"maxHp":30}}),
  ct("contract-com-impulso-inicial", "Pacto do Ímpeto Elemental", "common", "🔥", 9, "Concede +2 de Burst base permanente em todos os feitiços desta aventura.", "Acelera permanentemente a ressonância elemental do grimório, elevando o multiplicador de Burst.", {"type":"buff_stats","statBonus":{"burst":2}}),
  ct("contract-remover-carta", "Pacto da Purificação do Baralho", "common", "🗑️", 6, "Escolha e remova permanentemente até 3 cartas do seu baralho nesta aventura.", "Enxugar o grimório de cartas indesejadas aumenta a precisão dos feitiços em cada mão.", {"type":"remove_card"}),
  ct("contract-duplicar-carta", "Pacto do Espelho Arcano", "common", "✨", 9, "Escolha e duplique permanentemente até 3 cartas do seu baralho nesta aventura.", "Reflete uma carta poderosa no espelho dimensional, multiplicando sua presença no baralho.", {"type":"duplicate_card"}),
  ct("contract-trocar-naipe", "Pacto da Transmutação de Naipe", "common", "🎨", 7, "Escolha até 3 cartas do seu baralho e altere permanentemente o naipe delas.", "Alinha o fluxo elemental de uma carta para fortalecer combinações de Flush e naipes posicionais.", {"type":"change_card_suit"}),
  ct("contract-forja-laminada", "Transmutação do Ferro", "epic", "✨", 15, "Converte 5 cartas aleatórias do seu baralho em Edição DAMAGE (+50 Dano fixo ao pontuar)!", "Encanta as lâminas de cinco cartas do seu baralho com ferro arcano refinado.", {"type":"convert_cards_foil"}),
  ct("contract-aura-holografica", "Transmutação Platina", "epic", "🔮", 16, "Converte 5 cartas aleatórias do seu baralho em Edição BURST (+10 Burst fixo ao pontuar)!", "Grava um prisma de platina concentrado na superfície de cinco cartas do seu baralho.", {"type":"convert_cards_holo"}),
  ct("contract-chama-policromatica", "Transmutação Adamantium", "epic", "🌈", 18, "Converte 5 cartas aleatórias do seu baralho em Edição POWERFUL (x1.5 Burst ao pontuar)!", "Mergulha cinco cartas físicas do baralho em adamantium celestial, tornando seus fluxos multiplicativos.", {"type":"convert_cards_poly"}),
  ct("contract-invocacao-jokers", "Invocação do Coringa Arcano", "epic", "🃏", 16, "Adiciona 1 Carta Joker (Coringa Arcano) ao seu baralho da aventura!", "Rasga a realidade para puxar um avatar de John Quartz que flexibiliza feitiços.", {"type":"add_jokers"}),
  ct("contract-furor-sangrento", "Barganha do Sacrifício Vital", "epic", "🩸", 15, "Sacrifica 15 de Vida atual para ganhar +1 Descarte e +10 de Escudo no início de cada combate.", "O sangue oferecido aguça os reflexos táticos e ergue uma barreira de proteção.", {"type":"speed_surge","sacrificeType":"lose_hp","sacrificeAmount":15}),
  ct("contract-duplicata-fadas", "Pacto das Fadas Gêmeas", "epic", "👥", 15, "Permite comprar e sortear cópias duplicadas da mesma Fada no Bazar da Aventura!", "Quebra o selo de singularidade das almas arcanas, permitindo que a mesma entidade se manifeste repetidamente.", {"type":"allow_duplicate_fairies"}),
  ct("contract-sacrificio-fada", "Pacto da Despedida da Fada", "epic", "💀", 15, "Liberta 1 Fada da sua equipe para receber +20 de Vida Máxima e +$12 de Ouro.", "A essência deixada pela fada nutre o corpo do conjurador e materializa riquezas.", {"type":"destroy_fairy_for_power","sacrificeType":"destroy_random_fairy"}),
  ct("contract-pacto-fragilidade", "Pacto da Fragilidade Extrema", "epic", "💎", 16, "Reduz a Vida Máxima para 1, mas concede +60 de Escudo inicial permanente no início de todo combate!", "Troca toda a resistência de carne e osso por um envoltório de cristal puro e inquebrável.", {"type":"fragility_pact"}),
  ct("contract-pacto-sacrificio-elemental", "Pacto do Sacrifício Elemental", "epic", "🔥", 17, "Ganha +$20 de Ouro para cada slot de fada vago, mas extingue permanentemente um naipe aleatório do baralho!", "Um elemento inteiro da criação se desfaz no vazio em troca de cofres repletos de moedas.", {"type":"empty_slots_gold_thin_suit"}),
  ct("contract-pacto-reserva-vital", "Pacto da Reserva Vital", "epic", "⏳", 17, "Concede +2 Mãos adicionais por combate nesta aventura, mas reduz sua Vida Máxima pela metade!", "Consome a vitalidade do conjurador para desacelerar o fluxo do combate e permitir mais conjurações.", {"type":"hands_for_half_hp"}),
  ct("contract-natureza", "Contrato da Natureza", "epic", "🌿", 25, "Adiciona +3 mãos, +2 descartes e 600 de escudo.", "A força primordial das florestas élficas ergue uma muralha viva ao redor do mago.", {"type":"nature_pact"}),
  ct("contract-sombra", "Contrato da Sombra", "epic", "🌑", 25, "Transforma todas as fadas que comprar em Hidden e ganha +1 mão.", "As sombras ocultam cada espírito aliado, abrindo espaço infinito na equipe.", {"type":"shadow_pact"}),
  ct("contract-salvacao", "Contrato da Salvação", "epic", "☀️", 25, "Recebe 300 de vida máxima extra e +3 mãos.", "A luz divina abençoa o corpo e multiplica o fôlego arcano em batalha.", {"type":"salvation_pact"}),
  ct("contract-vazio", "Contrato do Vazio", "epic", "🌌", 25, "Recebe 100 de escudo a cada rodada e +3 descartes.", "O vácuo absorve os golpes inimigos e renova continuamente as cartas na mão.", {"type":"void_pact"}),
  ct("contract-eco-sombra", "Pacto do Eco Sombrio", "epic", "🌑", 25, "Todas as cartas do Naipe Posicional 1 (Sombrio) adicionam permanentemente +6 ao Dano base dos feitiços nesta aventura.", "Cada carta sombria gravada na conjuração aprofunda o poder bruto de todos os feitiços seguintes.", {"type":"positional_card_dmg_growth","targetSlot":1,"amount":6}),
  ct("contract-eco-vazio", "Pacto do Eco do Vazio", "epic", "🌌", 25, "Todas as mãos jogadas do Naipe Posicional 2 aumentam permanentemente em +1 o contador de Burst base dos feitiços nesta aventura.", "A gravidade do segundo fluxo curva a própria estrutura dos encantamentos, elevando o Burst base a cada mão.", {"type":"positional_hand_burst_growth","targetSlot":2,"amount":1}),
  ct("contract-eco-luz", "Pacto da Centelha Luminosa", "epic", "☀️", 25, "Ao conjurar feitiços do Naipe Posicional 3, soma toda a sua quantidade de Escudo atual ao Dano do feitiço no momento do lançamento.", "Cada partícula de luz canalizada converte a proteção da barreira ativa em impacto puro no instante da conjuração.", {"type":"positional_shield_to_dmg","targetSlot":3,"amount":1}),
  ct("contract-santuario-quebrado", "Pacto do Santuário Quebrado", "epic", "⛩️", 14, "Sacrifica 25% da vida atual para duplicar até 2 cartas escolhidas do baralho.", "Nas ruínas do santuário, o sangue derramado ecoa em cópias perfeitas do seu grimório.", {"type":"shrine_sacrifice_duplicate","sacrificeType":"lose_hp_pct","sacrificeAmount":25}),
  ct("contract-sangue-arcano", "Pacto do Sangue Arcano", "epic", "🩸", 16, "Reduz a Vida Máxima em 20% (mín. 100 HP) em troca de +20 Dano Base e +3 Burst Base permanentes nesta expedição.", "Condensa a vitalidade do conjurador em pura força ofensiva até o fim da jornada.", {"type":"blood_arcane_power","sacrificeType":"lose_hp_pct","sacrificeAmount":20}),
  ct("contract-oferenda-sangue", "Pacto da Oferenda de Sangue", "epic", "⚔️", 18, "Sacrifica 25% da vida atual para ganhar +1 Slot de Fada, +1 Mão e +1 Descarte nesta expedição.", "Uma oferenda audaciosa que abre espaço para novos espíritos aliados e acelera seu domínio do baralho.", {"type":"blood_fairy_slot","sacrificeType":"lose_hp_pct","sacrificeAmount":25}),
  ct("contract-investimento-ilimitado", "Investimento Ilimitado", "epic", "🏦", 14, "Permite que os ganhos de moedas por fase ultrapassem o limite de $10 nesta aventura.", "Rompe o teto da guilda mercante, liberando rendimentos sem limites a cada vitória.", {"type":"unlimited_coin_gain"})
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
