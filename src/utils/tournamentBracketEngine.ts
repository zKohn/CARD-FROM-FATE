import {
  BossModifier,
  DeckTheme,
  DungeonMonster,
  TournamentBracketState,
  TournamentDifficulty,
  TournamentGroupLetter,
  TournamentKnockoutMatch,
  TournamentParticipant,
  TournamentPhase
} from '../types';
import { AvatarConfig, DEFAULT_MAGE_AVATAR } from '../data/avatars';
import {
  TOURNAMENT_GROUP_LETTERS,
  TOURNAMENT_ROUND_NAMES,
  getTournamentDifficultyInfo,
  getTournamentRosterForDifficulty
} from '../data/tournamentMages';
import { generateTournamentSpellIntent } from './gameModesEngine';
import { rollBossModifier } from './combatModifiers';

const PLAYER_PARTICIPANT_ID = 'player';

function makeShortName(name: string): string {
  const first = name.trim().split(/\s+/)[0] || name;
  return first.length > 9 ? `${first.slice(0, 8)}.` : first;
}

function createEmptyKnockoutMatches(): TournamentKnockoutMatch[] {
  return [
    // Lado Esquerdo — Oitavas
    { id: 'r16-L1', round: 'oitavas', side: 'L', participantAId: null, participantBId: null, winnerId: null, nextMatchId: 'qf-L1', nextSlot: 'A' },
    { id: 'r16-L2', round: 'oitavas', side: 'L', participantAId: null, participantBId: null, winnerId: null, nextMatchId: 'qf-L1', nextSlot: 'B' },
    { id: 'r16-L3', round: 'oitavas', side: 'L', participantAId: null, participantBId: null, winnerId: null, nextMatchId: 'qf-L2', nextSlot: 'A' },
    { id: 'r16-L4', round: 'oitavas', side: 'L', participantAId: null, participantBId: null, winnerId: null, nextMatchId: 'qf-L2', nextSlot: 'B' },
    // Lado Direito — Oitavas
    { id: 'r16-R1', round: 'oitavas', side: 'R', participantAId: null, participantBId: null, winnerId: null, nextMatchId: 'qf-R1', nextSlot: 'A' },
    { id: 'r16-R2', round: 'oitavas', side: 'R', participantAId: null, participantBId: null, winnerId: null, nextMatchId: 'qf-R1', nextSlot: 'B' },
    { id: 'r16-R3', round: 'oitavas', side: 'R', participantAId: null, participantBId: null, winnerId: null, nextMatchId: 'qf-R2', nextSlot: 'A' },
    { id: 'r16-R4', round: 'oitavas', side: 'R', participantAId: null, participantBId: null, winnerId: null, nextMatchId: 'qf-R2', nextSlot: 'B' },
    // Lado Esquerdo — Quartas
    { id: 'qf-L1', round: 'quartas', side: 'L', participantAId: null, participantBId: null, winnerId: null, nextMatchId: 'sf-L1', nextSlot: 'A' },
    { id: 'qf-L2', round: 'quartas', side: 'L', participantAId: null, participantBId: null, winnerId: null, nextMatchId: 'sf-L1', nextSlot: 'B' },
    // Lado Direito — Quartas
    { id: 'qf-R1', round: 'quartas', side: 'R', participantAId: null, participantBId: null, winnerId: null, nextMatchId: 'sf-R1', nextSlot: 'A' },
    { id: 'qf-R2', round: 'quartas', side: 'R', participantAId: null, participantBId: null, winnerId: null, nextMatchId: 'sf-R1', nextSlot: 'B' },
    // Semifinais
    { id: 'sf-L1', round: 'semifinal', side: 'L', participantAId: null, participantBId: null, winnerId: null, nextMatchId: 'final', nextSlot: 'A' },
    { id: 'sf-R1', round: 'semifinal', side: 'R', participantAId: null, participantBId: null, winnerId: null, nextMatchId: 'final', nextSlot: 'B' },
    // Final
    { id: 'final', round: 'final', side: 'C', participantAId: null, participantBId: null, winnerId: null, nextMatchId: null, nextSlot: null }
  ];
}

/**
 * Retorna os 2 confrontos da rodada (1..6) em turno e returno (2 partidas contra cada adversário do grupo).
 */
export function getGroupRoundPairs(groupIds: string[], roundNumber: number): [string, string][] {
  const [p0, p1, p2, p3] = groupIds;
  switch (((roundNumber - 1) % 3) + 1) {
    case 1:
      return [[p0, p1], [p2, p3]];
    case 2:
      return [[p0, p2], [p1, p3]];
    default:
      return [[p0, p3], [p1, p2]];
  }
}

function deterministicScore(input: string): number {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

/**
 * Cria o chaveamento pré-definido de 32 participantes (Jogador + 31 NPCs):
 * Jogador sempre no Grupo A e Campeão da dificuldade sempre no Grupo H (lados opostos).
 */
export function createTournamentBracketState(
  difficulty: TournamentDifficulty,
  playerName: string,
  playerAvatar?: AvatarConfig
): TournamentBracketState {
  const { champion, roster } = getTournamentRosterForDifficulty(difficulty);
  const others = roster
    .filter((m) => m.id !== champion.id)
    .slice(0, 30)
    .map((m) => ({ mage: m, key: deterministicScore(`${difficulty}:${m.id}`) }))
    .sort((a, b) => a.key - b.key)
    .map((x) => x.mage);

  const participants: Record<string, TournamentParticipant> = {};
  const groupOrder: Record<TournamentGroupLetter, string[]> = {
    A: [], B: [], C: [], D: [], E: [], F: [], G: [], H: []
  };

  participants[PLAYER_PARTICIPANT_ID] = {
    id: PLAYER_PARTICIPANT_ID,
    mageId: 'player',
    name: playerName || 'Mago',
    shortName: makeShortName(playerName || 'Mago'),
    title: 'Desafiante',
    element: 'fire',
    avatarConfig: playerAvatar || DEFAULT_MAGE_AVATAR,
    dialogue: '',
    isPlayer: true,
    group: 'A',
    wins: 0,
    losses: 0,
    prevWins: 0,
    prevLosses: 0,
    eliminated: false
  };
  groupOrder.A.push(PLAYER_PARTICIPANT_ID);

  participants[champion.id] = {
    id: champion.id,
    mageId: champion.id,
    name: champion.name,
    shortName: makeShortName(champion.name),
    title: champion.title,
    element: champion.element,
    avatarConfig: champion.avatarConfig,
    dialogue: champion.dialogue,
    isChampion: true,
    signatureModifier: champion.signatureModifier,
    group: 'H',
    wins: 0,
    losses: 0,
    prevWins: 0,
    prevLosses: 0,
    eliminated: false
  };
  groupOrder.H.push(champion.id);

  let otherIdx = 0;
  for (const letter of TOURNAMENT_GROUP_LETTERS) {
    while (groupOrder[letter].length < 4 && otherIdx < others.length) {
      const mage = others[otherIdx++];
      participants[mage.id] = {
        id: mage.id,
        mageId: mage.id,
        name: mage.name,
        shortName: makeShortName(mage.name),
        title: mage.title,
        element: mage.element,
        avatarConfig: mage.avatarConfig,
        dialogue: mage.dialogue,
        isChampion: mage.isChampion,
        signatureModifier: mage.signatureModifier,
        group: letter,
        wins: 0,
        losses: 0,
        prevWins: 0,
        prevLosses: 0,
        eliminated: false
      };
      groupOrder[letter].push(mage.id);
    }
  }

  return {
    difficulty,
    phase: 'groups',
    currentRoundNumber: 1,
    groupOrder,
    participants,
    knockoutMatches: createEmptyKnockoutMatches(),
    pendingTiebreaker: null,
    justUpdatedRound: false,
    championId: null,
    lastOpponentId: null,
    lastPlayerWon: null
  };
}

export function getSortedGroupStandings(
  state: TournamentBracketState,
  letter: TournamentGroupLetter
): TournamentParticipant[] {
  const ids = state.groupOrder[letter] || [];
  return ids
    .map((id) => state.participants[id])
    .filter(Boolean)
    .sort((a, b) => {
      if (a.qualifiedRank && b.qualifiedRank) return a.qualifiedRank - b.qualifiedRank;
      if (a.qualifiedRank && !b.qualifiedRank) return -1;
      if (!a.qualifiedRank && b.qualifiedRank) return 1;
      if (b.wins !== a.wins) return b.wins - a.wins;
      if (a.losses !== b.losses) return a.losses - b.losses;
      if (a.eliminated !== b.eliminated) return a.eliminated ? 1 : -1;
      return ids.indexOf(a.id) - ids.indexOf(b.id);
    });
}

function populateKnockoutFromGroups(
  state: TournamentBracketState,
  winners: Record<TournamentGroupLetter, [string, string]>
): TournamentKnockoutMatch[] {
  const matches = createEmptyKnockoutMatches();
  const assign = (id: string, a: string, b: string) => {
    const m = matches.find((item) => item.id === id);
    if (m) {
      m.participantAId = a;
      m.participantBId = b;
    }
  };
  // Esquerda: A×B, C×D, E×F, G×H (espelhando o formato de referência da Copa)
  assign('r16-L1', winners.A[0], winners.B[1]);
  assign('r16-L2', winners.C[0], winners.D[1]);
  assign('r16-L3', winners.E[0], winners.F[1]);
  assign('r16-L4', winners.G[0], winners.H[1]);
  // Direita: B×A, D×C, F×E, H×G
  assign('r16-R1', winners.B[0], winners.A[1]);
  assign('r16-R2', winners.D[0], winners.C[1]);
  assign('r16-R3', winners.F[0], winners.E[1]);
  assign('r16-R4', winners.H[0], winners.G[1]);
  return matches;
}

function cloneState(state: TournamentBracketState): TournamentBracketState {
  const participants: Record<string, TournamentParticipant> = {};
  for (const [id, p] of Object.entries(state.participants)) {
    participants[id] = { ...p };
  }
  return {
    ...state,
    groupOrder: {
      A: [...state.groupOrder.A],
      B: [...state.groupOrder.B],
      C: [...state.groupOrder.C],
      D: [...state.groupOrder.D],
      E: [...state.groupOrder.E],
      F: [...state.groupOrder.F],
      G: [...state.groupOrder.G],
      H: [...state.groupOrder.H]
    },
    participants,
    knockoutMatches: state.knockoutMatches.map((m) => ({ ...m })),
    pendingTiebreaker: state.pendingTiebreaker ? { ...state.pendingTiebreaker } : null
  };
}

function resolveGroupWinnersMap(
  participants: Record<string, TournamentParticipant>,
  groupOrder: Record<TournamentGroupLetter, string[]>
): Record<TournamentGroupLetter, [string, string]> {
  const result = {} as Record<TournamentGroupLetter, [string, string]>;
  for (const letter of TOURNAMENT_GROUP_LETTERS) {
    const list = groupOrder[letter].map((id) => participants[id]);
    const q1 = list.find((p) => p.qualifiedRank === 1) || list[0];
    const q2 = list.find((p) => p.qualifiedRank === 2) || list.find((p) => p.id !== q1.id) || list[1];
    result[letter] = [q1.id, q2.id];
  }
  return result;
}

export function getNextPlayerMatch(state: TournamentBracketState): {
  opponent: TournamentParticipant;
  roundNumber: number;
  roundName: string;
  isFinal: boolean;
  isKnockout: boolean;
  knockoutMatchId?: string;
} | null {
  if (state.phase === 'completed' || state.phase === 'eliminated') return null;

  if (state.phase === 'groups') {
    const round = Math.max(1, Math.min(6, state.currentRoundNumber));
    const pairs = getGroupRoundPairs(state.groupOrder.A, round);
    const pair = pairs.find(([a, b]) => a === PLAYER_PARTICIPANT_ID || b === PLAYER_PARTICIPANT_ID);
    if (!pair) return null;
    const oppId = pair[0] === PLAYER_PARTICIPANT_ID ? pair[1] : pair[0];
    const opponent = state.participants[oppId];
    if (!opponent) return null;
    return {
      opponent,
      roundNumber: round,
      roundName: TOURNAMENT_ROUND_NAMES[round - 1],
      isFinal: false,
      isKnockout: false
    };
  }

  const koMatch = state.knockoutMatches.find(
    (m) =>
      m.round === state.phase &&
      !m.winnerId &&
      (m.participantAId === PLAYER_PARTICIPANT_ID || m.participantBId === PLAYER_PARTICIPANT_ID)
  );
  if (!koMatch) return null;
  const oppId = koMatch.participantAId === PLAYER_PARTICIPANT_ID ? koMatch.participantBId : koMatch.participantAId;
  if (!oppId) return null;
  const opponent = state.participants[oppId];
  if (!opponent) return null;

  const roundMap: Record<'oitavas' | 'quartas' | 'semifinal' | 'final', number> = {
    oitavas: 7,
    quartas: 8,
    semifinal: 9,
    final: 10
  };
  const roundNumber = roundMap[koMatch.round];
  return {
    opponent,
    roundNumber,
    roundName: TOURNAMENT_ROUND_NAMES[roundNumber - 1],
    isFinal: koMatch.round === 'final',
    isKnockout: true,
    knockoutMatchId: koMatch.id
  };
}

/**
 * Registra o resultado da partida do jogador e sorteia silenciosamente todos os duelos entre bots da rodada.
 */
export function recordPlayerMatchAndSimulateRound(
  state: TournamentBracketState,
  playerWon: boolean
): TournamentBracketState {
  const next = cloneState(state);

  // Salva placar anterior para a animação de contagem (espera 1s -> anima 0,5s)
  for (const p of Object.values(next.participants)) {
    p.prevWins = p.wins;
    p.prevLosses = p.losses;
  }
  next.justUpdatedRound = true;
  next.lastPlayerWon = playerWon;

  const applyResult = (winnerId: string, loserId: string) => {
    const w = next.participants[winnerId];
    const l = next.participants[loserId];
    if (w) w.wins += 1;
    if (l) l.losses += 1;
  };

  if (next.phase === 'groups') {
    const round = Math.max(1, Math.min(6, next.currentRoundNumber));
    for (const letter of TOURNAMENT_GROUP_LETTERS) {
      const pairs = getGroupRoundPairs(next.groupOrder[letter], round);
      for (const [idA, idB] of pairs) {
        if (idA === PLAYER_PARTICIPANT_ID || idB === PLAYER_PARTICIPANT_ID) {
          const oppId = idA === PLAYER_PARTICIPANT_ID ? idB : idA;
          next.lastOpponentId = oppId;
          if (playerWon) applyResult(PLAYER_PARTICIPANT_ID, oppId);
          else applyResult(oppId, PLAYER_PARTICIPANT_ID);
        } else {
          // Partida entre bots: sorteio sem animação
          if (Math.random() < 0.5) applyResult(idA, idB);
          else applyResult(idB, idA);
        }
      }
    }

    if (round < 6) {
      next.currentRoundNumber = round + 1;
      return next;
    }

    // Fim das 6 rodadas: classifica Grupos B–H e verifica empate 2º/3º no Grupo A (moeda de 3s)
    for (const letter of TOURNAMENT_GROUP_LETTERS) {
      if (letter === 'A') continue;
      const ranked = next.groupOrder[letter]
        .map((id) => next.participants[id])
        .sort((a, b) => (b.wins !== a.wins ? b.wins - a.wins : Math.random() - 0.5));
      ranked[0].qualifiedRank = 1;
      ranked[1].qualifiedRank = 2;
      ranked[2].eliminated = true;
      ranked[3].eliminated = true;
    }

    const groupARanked = next.groupOrder.A
      .map((id) => next.participants[id])
      .sort((a, b) => (b.wins !== a.wins ? b.wins - a.wins : Math.random() - 0.5));

    if (groupARanked[1].wins === groupARanked[2].wins) {
      // Critério de desempate entre 2º e 3º colocados: moeda de 3s
      groupARanked[0].qualifiedRank = 1;
      groupARanked[3].eliminated = true;
      const coinWinner = Math.random() < 0.5 ? groupARanked[1].id : groupARanked[2].id;
      next.pendingTiebreaker = {
        group: 'A',
        contenderAId: groupARanked[1].id,
        contenderBId: groupARanked[2].id,
        winnerId: coinWinner,
        resolved: false
      };
      return next;
    }

    groupARanked[0].qualifiedRank = 1;
    groupARanked[1].qualifiedRank = 2;
    groupARanked[2].eliminated = true;
    groupARanked[3].eliminated = true;

    const winners = resolveGroupWinnersMap(next.participants, next.groupOrder);
    next.knockoutMatches = populateKnockoutFromGroups(next, winners);

    if (next.participants[PLAYER_PARTICIPANT_ID].eliminated) {
      next.phase = 'eliminated';
      next.currentRoundNumber = 7;
    } else {
      next.phase = 'oitavas';
      next.currentRoundNumber = 7;
    }
    return next;
  }

  // ===== FASE CLASSIFICATÓRIA (MATA-MATA) =====
  const currentPhase = next.phase as 'oitavas' | 'quartas' | 'semifinal' | 'final';
  const stageMatches = next.knockoutMatches.filter((m) => m.round === currentPhase);

  for (const m of stageMatches) {
    if (!m.participantAId || !m.participantBId) continue;
    const isPlayerMatch =
      m.participantAId === PLAYER_PARTICIPANT_ID || m.participantBId === PLAYER_PARTICIPANT_ID;
    let winnerId: string;
    let loserId: string;
    if (isPlayerMatch) {
      const oppId = m.participantAId === PLAYER_PARTICIPANT_ID ? m.participantBId : m.participantAId;
      next.lastOpponentId = oppId;
      winnerId = playerWon ? PLAYER_PARTICIPANT_ID : oppId;
      loserId = playerWon ? oppId : PLAYER_PARTICIPANT_ID;
    } else {
      const aWins = Math.random() < 0.5;
      winnerId = aWins ? m.participantAId : m.participantBId;
      loserId = aWins ? m.participantBId : m.participantAId;
    }
    m.winnerId = winnerId;
    next.participants[loserId].eliminated = true;
    if (m.nextMatchId && m.nextSlot) {
      const nextMatch = next.knockoutMatches.find((nm) => nm.id === m.nextMatchId);
      if (nextMatch) {
        if (m.nextSlot === 'A') nextMatch.participantAId = winnerId;
        else nextMatch.participantBId = winnerId;
      }
    }
  }

  if (!playerWon) {
    next.phase = 'eliminated';
    return next;
  }

  const nextPhaseMap: Record<'oitavas' | 'quartas' | 'semifinal' | 'final', { phase: TournamentPhase; round: number }> = {
    oitavas: { phase: 'quartas', round: 8 },
    quartas: { phase: 'semifinal', round: 9 },
    semifinal: { phase: 'final', round: 10 },
    final: { phase: 'completed', round: 10 }
  };
  const adv = nextPhaseMap[currentPhase];
  next.phase = adv.phase;
  next.currentRoundNumber = adv.round;
  if (adv.phase === 'completed') {
    next.championId = PLAYER_PARTICIPANT_ID;
  }
  return next;
}

/**
 * Conclui o sorteio da moeda de 3s entre 2º e 3º colocados do Grupo A e monta as Oitavas.
 */
export function finalizeGroupATiebreaker(state: TournamentBracketState): TournamentBracketState {
  if (!state.pendingTiebreaker || state.pendingTiebreaker.resolved) return state;
  const next = cloneState(state);
  const tb = next.pendingTiebreaker!;
  const loserId = tb.winnerId === tb.contenderAId ? tb.contenderBId : tb.contenderAId;

  next.participants[tb.winnerId].qualifiedRank = 2;
  next.participants[loserId].eliminated = true;
  tb.resolved = true;
  next.justUpdatedRound = false;

  const winners = resolveGroupWinnersMap(next.participants, next.groupOrder);
  next.knockoutMatches = populateKnockoutFromGroups(next, winners);

  if (next.participants[PLAYER_PARTICIPANT_ID].eliminated) {
    next.phase = 'eliminated';
    next.currentRoundNumber = 7;
  } else {
    next.phase = 'oitavas';
    next.currentRoundNumber = 7;
  }
  return next;
}

export function buildTournamentEncounterFromParticipant(
  difficulty: TournamentDifficulty,
  participant: TournamentParticipant,
  roundNumber: number,
  roundName: string,
  deckTheme: DeckTheme = 'elfico'
): {
  monster: DungeonMonster;
  modifier?: BossModifier;
  roundName: string;
  location: string;
} {
  const info = getTournamentDifficultyInfo(difficulty);
  const isFinal = roundNumber >= 10;
  const isBossRound = roundNumber >= 8;

  const roundMult = isFinal
    ? 1.55
    : roundNumber <= 6
      ? 0.72 + (roundNumber - 1) * 0.08
      : 1.15 + (roundNumber - 7) * 0.12;
  const maxHp = Math.max(450, Math.round(info.hpBase * roundMult));
  const baseDamage = Math.max(
    20,
    Math.round(info.dmgBase * (isFinal ? 1.32 : roundNumber <= 6 ? 0.78 + (roundNumber - 1) * 0.05 : 1.05 + (roundNumber - 7) * 0.08))
  );

  const modifier: BossModifier | undefined = isFinal
    ? participant.signatureModifier ||
      rollBossModifier('boss', deckTheme, roundNumber, {
        isFinalFloor: true,
        enemy: { beingPower: 'Mago', dimension: 'humana', powerLevel: info.rankBadge, name: participant.name }
      })
    : isBossRound
      ? rollBossModifier('boss', deckTheme, roundNumber, {
          enemy: { beingPower: 'Mago', dimension: 'humana', powerLevel: info.rankBadge, name: participant.name }
        })
      : undefined;

  const monster: DungeonMonster = {
    id: `tour-${difficulty}-r${roundNumber}-${participant.mageId}`,
    name: participant.name,
    title: participant.title,
    stage: 3,
    floorRole: isBossRound ? 'boss' : 'strong',
    roleLabel: roundName,
    loreDescription: `${roundName} do Torneio de Magia (${info.label}).`,
    maxHp,
    hp: maxHp,
    shield: 0,
    modifier,
    baseDamage,
    element: participant.element,
    dialogue: participant.dialogue,
    avatarIcon: '⚔️',
    avatarConfig: participant.avatarConfig,
    powerLevel: info.rankBadge,
    beingPower: 'Mago',
    dimension: 'humana',
    currentIntent: {
      type: 'attack',
      value: baseDamage,
      name: 'Feitiço de Duelo',
      description: `Atacará causando ${baseDamage} de dano.`
    }
  };

  monster.currentIntent = generateTournamentSpellIntent(monster, difficulty, roundNumber, 1);

  return {
    monster,
    modifier,
    roundName,
    location: `Coliseu Arcano: ${info.label}`
  };
}
