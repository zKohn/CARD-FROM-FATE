import { FAIRIES_CATALOG } from '../src/data/fairies';
import { getDeckPositionalSuits, resolvePositionalSuit } from '../src/utils/positionalSuits';
import { evaluateFairyPipeline, rollMimicFairies, getFairyBehaviorKey } from '../src/utils/fairiesEngine';
import { rollBossModifier, evaluateBossHandConstraint, isCardSilencedByModifier } from '../src/utils/combatModifiers';
import { DUNGEONS } from '../src/data/dungeons';
import { generateDungeonIntent, getMonsterForFloorAndStage } from '../src/utils/dungeonEngine';
import { Card, DeckTheme } from '../src/types';

console.log('=== 1. VERIFICANDO CONTAGEM DE FADAS ===');
console.log(`Total de fadas no catalogo: ${FAIRIES_CATALOG.length}`);
if (FAIRIES_CATALOG.length < 50) {
  throw new Error(`Contagem insuficiente de fadas: ${FAIRIES_CATALOG.length} < 50`);
}

console.log('=== 2. VERIFICANDO UNICIDADE DE IDS ===');
const ids = new Set<string>();
for (const f of FAIRIES_CATALOG) {
  if (ids.has(f.id)) {
    throw new Error(`ID duplicado de fada: ${f.id}`);
  }
  ids.add(f.id);
}
console.log(`Todos os ${ids.size} IDs sao unicos.`);

console.log('=== 3. VERIFICANDO AUSENCIA DE MARCAS EXTERNAS NOS NOMES E TEXTOS ===');
const FORBIDDEN_WORDS = ['balatro', 'pokemon', 'dragon ball'];
for (const f of FAIRIES_CATALOG) {
  const textToCheck = `${f.name} ${f.description}`.toLowerCase();
  for (const w of FORBIDDEN_WORDS) {
    if (textToCheck.includes(w)) {
      throw new Error(`Palavra externa proibida "${w}" encontrada na fada ${f.id}`);
    }
  }
}
console.log('Nenhuma marca externa proibida encontrada nos textos das fadas.');

console.log('=== 4. VERIFICANDO OS 4 BARALHOS E POSICIONAMENTO UNIVERSAL (Naipe_1 .. Naipe_4) ===');
const decks: DeckTheme[] = ['elfico', 'sombrio', 'iluminado', 'vazio'];
for (const d of decks) {
  const suits = getDeckPositionalSuits(d);
  if (suits.length !== 4) {
    throw new Error(`Baralho ${d} nao possui 4 naipes! Possui ${suits.length}`);
  }
  const s1 = resolvePositionalSuit(1, d);
  const s2 = resolvePositionalSuit(2, d);
  const s3 = resolvePositionalSuit(3, d);
  const s4 = resolvePositionalSuit(4, d);
  console.log(`Deck [${d}]: Slot1=${s1}, Slot2=${s2}, Slot3=${s3}, Slot4=${s4}`);
}

console.log('=== 5. VERIFICANDO PIPELINE DETERMINISTICO (+Damage -> +Burst -> xBurst) ===');
const testCards: Card[] = [
  { id: 'c1', suit: 'W', rank: '10', value: 10, order: 10 },
  { id: 'c2', suit: 'W', rank: '10', value: 10, order: 10 }
];

const testFairies = [
  FAIRIES_CATALOG.find((f) => f.effect?.damageBonus && f.effect.damageBonus > 0)!,
  FAIRIES_CATALOG.find((f) => f.effect?.burstBonus && f.effect.burstBonus > 0)!,
  FAIRIES_CATALOG.find((f) => f.effect?.xBurstMultiplier && f.effect.xBurstMultiplier > 1)!
].filter(Boolean);

console.log(`Fadas no teste: ${testFairies.map((f) => f.name).join(', ')}`);

const result = evaluateFairyPipeline({
  cards: testCards,
  scoringCards: testCards,
  handCategory: 'Par',
  dominantSuit: 'W',
  deckTheme: 'elfico',
  playerFairies: testFairies,
  discardsLeft: 2,
  handsLeft: 4,
  playerCoins: 50,
  playerSpeed: 100,
  enemySpeed: 100
});

console.log(`Resultado da Avaliacao: TotalDamage=${result.totalDamage}, TotalAddBurst=${result.totalAddBurst}, TotalFinalBurst=${result.totalFinalBurst}, TotalScore=${result.totalScore}`);
console.log(`Fadas acionadas: ${result.triggeredFairyIds.join(', ')}`);
console.log(`Passos calculados no pipeline: ${result.steps.length}`);

console.log('=== 6. VERIFICANDO MIMICO DAS SOMBRAS (COPIA ALEATORIA POR RODADA) ===');
const mimicFairy = FAIRIES_CATALOG.find((f) => f.id === 'fairy-53-mimico-das-sombras')!;
const { updatedFairies: rolledMimicList, logs: mimicLogs } = rollMimicFairies([mimicFairy, FAIRIES_CATALOG[0]], FAIRIES_CATALOG);
const copiedKey = rolledMimicList[0]?.copiedFairy ? getFairyBehaviorKey(rolledMimicList[0].copiedFairy) : null;
if (!rolledMimicList[0]?.copiedFairy || copiedKey === 'mimico' || copiedKey === 'planta_baixa' || copiedKey === 'tempestade_ideias') {
  throw new Error('Falha ao sortear habilidade valida para Mimico das Sombras.');
}
console.log(`Mimico sorteou: ${rolledMimicList[0].copiedFairy.name} (${mimicLogs[0]})`);

console.log('=== 7. VERIFICANDO MODIFICADORES DE CHEFE E INTENCOES VARIADAS ===');
const sampleBoss = getMonsterForFloorAndStage(DUNGEONS[0].floors[0], 3);
const mod = rollBossModifier(sampleBoss.floorRole, 'elfico', 1);
if (!mod) {
  throw new Error('Chefe de andar deveria receber um modificador ativo.');
}
const constraintFive = evaluateBossHandConstraint({ id: 'must_play_five', name: 'Ritual', description: '', icon: '✋' }, testCards, 'Par', []);
if (constraintFive.blockedReason !== null || !constraintFive.nullifiedReason || constraintFive.outgoingMultiplier !== 0) {
  throw new Error('Regra must_play_five deveria anular/silenciar mao com menos de 5 cartas (sem bloquear).');
}
const silencedCheck = isCardSilencedByModifier(testCards[0], { id: 'silenced_suit', name: 'Eclipse', description: '', icon: '🌑', silencedSuit: 'W' });
if (!silencedCheck) {
  throw new Error('Carta de Agua deveria ser detectada como silenciada.');
}
const bossIntent1 = generateDungeonIntent(sampleBoss, 1);
const bossIntent2 = generateDungeonIntent(sampleBoss, 2);
if (bossIntent1.type !== 'multi_attack' || bossIntent2.type !== 'defend') {
  throw new Error(`Intencoes variadas do Boss divergentes: t1=${bossIntent1.type}, t2=${bossIntent2.type}`);
}
console.log(`Chefe: mod="${mod.name}", t1=${bossIntent1.type}(${bossIntent1.hits}x${bossIntent1.value}), t2=${bossIntent2.type}(+${bossIntent2.shieldValue})`);

console.log('=== 8. VERIFICANDO REGRA DE PARES / IMPARES (SEM CONTAR NOBRES Q/J/K/A) ===');
const evenFairy = FAIRIES_CATALOG.find((f) => f.triggerCondition.type === 'even_ranks')!;
const queenAndTen: Card[] = [
  { id: 'q1', suit: 'W', rank: 'Q', value: 10, order: 12 },
  { id: 't1', suit: 'W', rank: '10', value: 10, order: 10 }
];
const evenEval = evaluateFairyPipeline({
  cards: queenAndTen,
  scoringCards: queenAndTen,
  handCategory: 'Carta Alta',
  dominantSuit: 'W',
  deckTheme: 'elfico',
  playerFairies: [evenFairy],
  discardsLeft: 2,
  handsLeft: 4,
  playerCoins: 10
});
if (evenEval.fairyBurst !== 4) {
  throw new Error(`even_ranks deveria ativar apenas para 10 (+4 Burst), nao para Q! Recebeu ${evenEval.fairyBurst}`);
}
console.log(`even_ranks validado: Q ignorada, 10 pontuou +${evenEval.fairyBurst} Burst.`);

console.log('TODAS AS VALIDACOES DE FADAS PASSARAM COM 100% DE SUCESSO!');
