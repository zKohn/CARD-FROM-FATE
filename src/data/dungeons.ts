import {
  DungeonDefinition,
  DungeonFloor,
  DungeonMonster,
  EnemyIntent,
  DungeonDifficulty,
  PowerLevel
} from '../types';
import { NEW_DUNGEONS, isDungeonUnlocked } from './newDungeons';

export { isDungeonUnlocked };

// Multiplicador e status base escalonados progressivamente por patamares arcanos (F até S+)
export const POWER_LEVEL_STATS: Record<
  PowerLevel,
  { hpBase: number; dmgBase: number; agilityBase: number; label: string; badgeColor: string }
> = {
  F: { hpBase: 900, dmgBase: 30, agilityBase: 80, label: 'Nível F (Comum)', badgeColor: 'bg-zinc-800 text-zinc-300' },
  E: { hpBase: 1800, dmgBase: 45, agilityBase: 85, label: 'Nível E (Ardiloso)', badgeColor: 'bg-stone-800 text-stone-300' },
  D: { hpBase: 3800, dmgBase: 65, agilityBase: 90, label: 'Nível D (Forte)', badgeColor: 'bg-emerald-950 text-emerald-300' },
  C: { hpBase: 8500, dmgBase: 95, agilityBase: 95, label: 'Nível C (Profissional/Épico)', badgeColor: 'bg-blue-950 text-blue-300' },
  B: { hpBase: 18000, dmgBase: 140, agilityBase: 100, label: 'Nível B (Especialista/Bestial)', badgeColor: 'bg-purple-950 text-purple-300' },
  A: { hpBase: 42000, dmgBase: 200, agilityBase: 105, label: 'Nível A (Mestre/Épico)', badgeColor: 'bg-amber-950 text-amber-300' },
  'A+': { hpBase: 90000, dmgBase: 290, agilityBase: 110, label: 'Nível A+ (Grande Mestre/Lendário)', badgeColor: 'bg-orange-950 text-orange-300' },
  S: { hpBase: 200000, dmgBase: 420, agilityBase: 115, label: 'Nível S (Superior/Ascendido)', badgeColor: 'bg-rose-950 text-rose-300' },
  'S+': { hpBase: 450000, dmgBase: 650, agilityBase: 125, label: 'Nível S+ (Único/Divino/Cataclísmico)', badgeColor: 'bg-violet-950 text-fuchsia-300 border border-fuchsia-500' }
};

export function generateDungeonIntent(monster: DungeonMonster, turnCount: number): EnemyIntent {
  const baseDmg = monster.baseDamage;
  const cycle = turnCount % 4;
  const hpRatio = monster.maxHp > 0 ? monster.hp / monster.maxHp : 1;

  if (monster.floorRole === 'boss') {
    if (cycle === 0) {
      return {
        type: 'heavy_attack',
        value: Math.round(baseDmg * 1.45),
        name: `Golpe Supremo de ${monster.name.split(',')[0]}`,
        description: `PREPARANDO GOLPE DEVASTADOR: Causará ${Math.round(baseDmg * 1.45)} de dano massivo!`
      };
    }
    if (cycle === 1) {
      const hitVal = Math.max(8, Math.round(baseDmg * 0.55));
      return {
        type: 'multi_attack',
        value: hitVal,
        hits: 2,
        name: 'Combo Duplo Sombrio',
        description: `Desferirá 2 golpes consecutivos de ${hitVal} de dano (${hitVal * 2} total)!`
      };
    }
    if (cycle === 2) {
      const shieldVal = Math.max(30, Math.round(monster.maxHp * 0.07));
      return {
        type: 'defend',
        value: Math.round(baseDmg * 0.6),
        shieldValue: shieldVal,
        name: 'Postura de Bastião',
        description: `Ganha +${shieldVal} de Escudo e contra-ataca com ${Math.round(baseDmg * 0.6)} de dano.`
      };
    }
    if (hpRatio < 0.75) {
      const healVal = Math.max(40, Math.round(monster.maxHp * 0.06));
      return {
        type: 'heal',
        value: 0,
        healValue: healVal,
        name: 'Regeneração Arcana',
        description: `Canaliza mana vital e recupera ${healVal} de HP!`
      };
    }
    return {
      type: 'attack',
      value: baseDmg,
      name: 'Rajada Elemental',
      description: `Atacará concentrando ${baseDmg} de dano.`
    };
  }

  if (monster.floorRole === 'strong') {
    if (cycle === 0) {
      return {
        type: 'heavy_attack',
        value: Math.round(baseDmg * 1.25),
        name: 'Impacto Brutal',
        description: `Atacará com força de elite causando ${Math.round(baseDmg * 1.25)} de dano pesado!`
      };
    }
    if (cycle === 2) {
      const hitVal = Math.max(8, Math.round(baseDmg * 0.55));
      return {
        type: 'multi_attack',
        value: hitVal,
        hits: 2,
        name: 'Estocadas Rápidas',
        description: `Desferirá 2 golpes de ${hitVal} de dano (${hitVal * 2} total)!`
      };
    }
    if (cycle === 3 && hpRatio < 0.75) {
      const healVal = Math.max(25, Math.round(monster.maxHp * 0.05));
      return {
        type: 'heal',
        value: 0,
        healValue: healVal,
        name: 'Fôlego de Elite',
        description: `Recupera ${healVal} de HP.`
      };
    }
    return {
      type: 'attack',
      value: baseDmg,
      name: 'Golpe Ameaçador',
      description: `Atacará causando ${baseDmg} de dano.`
    };
  }

  if (turnCount % 3 === 0) {
    const shieldVal = Math.max(20, Math.round(monster.maxHp * 0.06));
    return {
      type: 'defend',
      value: 0,
      shieldValue: shieldVal,
      name: 'Guarda Fechada',
      description: `Ergue +${shieldVal} de Escudo protetor neste turno.`
    };
  }

  return {
    type: 'attack',
    value: baseDmg,
    name: 'Golpe Direto',
    description: `Atacará desferindo ${baseDmg} de dano.`
  };
}

/**
 * Retorna o Monstro para cada uma das 3 Fases do Andar (Estilo Blinds do Balatro):
 * - Fase 1: Desafio Menor (Small Blind) - ~50% do poder do chefe
 * - Fase 2: Desafio Maior (Big Blind) - ~75% do poder do chefe
 * - Fase 3: Chefe do Andar (Boss Blind) - 100% poder, diálogo e status de Boss
 */
export function getMonsterForFloorAndStage(
  floor: DungeonFloor,
  stageNumber: 1 | 2 | 3
): DungeonMonster {
  const boss = floor.monster;
  if (stageNumber === 3) {
    return {
      ...boss,
      stage: 3,
      floorRole: 'boss',
      roleLabel: 'Chefe do Andar'
    };
  }

  if (stageNumber === 1) {
    const hp = Math.max(500, Math.round(boss.maxHp * 0.60));
    const dmg = Math.max(22, Math.round(boss.baseDamage * 0.65));
    const agi = Math.max(75, Math.round(boss.agility * 0.9));
    return {
      ...boss,
      id: `${boss.id}-fase1`,
      name: `Sentinela de ${boss.name.split(',')[0]}`,
      title: 'Desafio Menor (Fase 1/3)',
      stage: 1,
      maxHp: hp,
      hp: hp,
      baseDamage: dmg,
      agility: agi,
      floorRole: 'initial',
      roleLabel: 'Desafio Menor',
      dialogue: 'Você não perturbará as câmaras do nosso líder!',
      currentIntent: {
        type: 'attack',
        value: dmg,
        name: 'Investida de Sentinela',
        description: `Atacará causando ${dmg} de dano.`
      }
    };
  }

  // Fase 2: Desafio Maior
  const hp = Math.max(720, Math.round(boss.maxHp * 0.80));
  const dmg = Math.max(28, Math.round(boss.baseDamage * 0.85));
  const agi = Math.max(80, Math.round(boss.agility * 0.95));
  return {
    ...boss,
    id: `${boss.id}-fase2`,
    name: `Guardião de Elite de ${boss.name.split(',')[0]}`,
    title: 'Desafio Maior (Fase 2/3)',
    stage: 2,
    maxHp: hp,
    hp: hp,
    baseDamage: dmg,
    agility: agi,
    floorRole: 'strong',
    roleLabel: 'Desafio Maior',
    dialogue: 'Apenas os magos mais destemidos alcançam o chefe!',
    currentIntent: {
      type: 'heavy_attack',
      value: Math.round(dmg * 1.25),
      name: 'Impacto Implacável',
      description: `Atacará com fúria causando ${Math.round(dmg * 1.25)} de dano pesado!`
    }
  };
}

// 1. Caverna das Raízes Corrompidas
function buildCavernaRaizes(diff: 'facil' | 'medio' | 'dificil'): DungeonDefinition {
  if (diff === 'facil') {
    return {
      id: 'dungeon-raizes-facil',
      name: 'Caverna das Raízes Corrompidas',
      subtitle: 'Montanhas do Sul — Modo Fácil (3 Andares)',
      theme: 'Goblins & Flora Mágica',
      location: 'Montanhas do Sul',
      difficulty: 'facil',
      difficultyLabel: 'Fácil (3 Andares)',
      bossRankDifficulty: 'D',
      recommendedRank: 'APRENDIZ',
      icon: '🌿',
      description: 'Uma caverna invadida por colônia de goblins que começou a desmatar a floresta mágica.',
      totalFloors: 3,
      completionReward: { gems: 100, xp: 150, guaranteedChestTier: 'apprentice', title: 'Guardião dos Bosques do Sul' },
      floors: [
        {
          floorNumber: 1,
          name: 'A Entrada Abafada',
          description: 'Sentinelas goblins armados vigiam a passagem.',
          floorRewardGems: 25,
          floorRewardXp: 40,
          floorRewardCoins: 6,
          chestChance: 0.35,
          monster: {
            id: 'm-goblin-guarda-f',
            name: 'Goblin Guarda',
            title: 'Vigia Traiçoeiro',
            stage: 1,
            powerLevel: 'F',
            beingForm: 'Humanoide',
            beingPower: 'Bárbaro',
            dimension: 'humana',
            maxHp: 900,
            hp: 900,
            baseDamage: 30,
            agility: 80,
            actionGauge: 0,
            floorRole: 'initial',
            roleLabel: 'Lacaio Inicial',
            loreDescription: 'Goblin comum (F).',
            element: 'fire',
            dialogue: 'Estranho na caverna!',
            avatarIcon: '👺',
            currentIntent: { type: 'attack', value: 30, name: 'Facada Rústica', description: 'Ataca com faca enferrujada.' }
          }
        },
        {
          floorNumber: 2,
          name: 'O Salão dos Espinhos',
          description: 'Vegetação mágica enlouquecida bloqueia o caminho.',
          floorRewardGems: 35,
          floorRewardXp: 55,
          floorRewardCoins: 8,
          chestChance: 0.45,
          monster: {
            id: 'm-planta-magica-e',
            name: 'Planta Mágica Espinhosa',
            title: 'Flora Desenfreada',
            stage: 2,
            powerLevel: 'E',
            beingForm: 'Fera',
            beingPower: 'Monstro',
            dimension: 'humana',
            maxHp: 1650,
            hp: 1650,
            baseDamage: 44,
            agility: 85,
            actionGauge: 0,
            floorRole: 'strong',
            roleLabel: 'Elite / Monstro',
            loreDescription: 'Planta mágica comum (E).',
            element: 'crystal',
            dialogue: '*Chicoteio estridente de cipós venenosos*',
            avatarIcon: '🥀',
            currentIntent: { type: 'attack', value: 44, name: 'Chicote de Cipó', description: 'Ataca chicoteando galhos.' }
          }
        },
        {
          floorNumber: 3,
          name: 'O Ninho de Grak',
          description: 'O líder do bando guarda as provisões roubadas.',
          floorRewardGems: 50,
          floorRewardXp: 80,
          floorRewardCoins: 12,
          chestChance: 1.0,
          monster: {
            id: 'm-boss-grak-d',
            name: 'Grak, o Chefe Goblin',
            title: 'Líder dos Saqueadores',
            stage: 3,
            powerLevel: 'D',
            beingForm: 'Humanoide',
            beingPower: 'Bárbaro',
            dimension: 'humana',
            maxHp: 2900,
            hp: 2900,
            baseDamage: 58,
            agility: 90,
            actionGauge: 0,
            floorRole: 'boss',
            roleLabel: 'Chefe de Masmorra',
            loreDescription: 'Goblin forte (D).',
            element: 'fire',
            dialogue: 'Eu vou esmagar você com meu tacape!',
            avatarIcon: '🧌',
            currentIntent: { type: 'heavy_attack', value: 75, name: 'Clava Esmagadora', description: 'Golpe pesado!' }
          }
        }
      ]
    };
  } else if (diff === 'medio') {
    return {
      id: 'dungeon-raizes-medio',
      name: 'Caverna das Raízes Corrompidas',
      subtitle: 'Montanhas do Sul — Modo Médio (4 Andares)',
      theme: 'Goblins & Raízes Profundas',
      location: 'Montanhas do Sul',
      difficulty: 'medio',
      difficultyLabel: 'Médio (4 Andares)',
      bossRankDifficulty: 'C',
      recommendedRank: 'COMPLETO',
      icon: '🌿',
      description: 'Goblins mais ardilosos e um ninho profundo de plantas mágicas espinhosas ameaçam a província.',
      totalFloors: 4,
      completionReward: { gems: 180, xp: 250, guaranteedChestTier: 'noble', title: 'Exterminador do Ninho' },
      floors: [
        {
          floorNumber: 1,
          name: 'A Entrada Abafada',
          description: 'Goblins ardilosos armam emboscadas.',
          floorRewardGems: 30,
          floorRewardXp: 50,
          floorRewardCoins: 8,
          chestChance: 0.35,
          monster: {
            id: 'm-goblin-ardiloso-e',
            name: 'Goblin Ardiloso',
            title: 'Emboscador da Fenda',
            stage: 1,
            powerLevel: 'E',
            beingForm: 'Humanoide',
            beingPower: 'Bárbaro',
            dimension: 'humana',
            maxHp: 3000,
            hp: 3000,
            baseDamage: 50,
            agility: 88,
            actionGauge: 0,
            floorRole: 'initial',
            roleLabel: 'Lacaio Inicial',
            loreDescription: 'Goblin ardiloso (E).',
            element: 'fire',
            dialogue: 'Hihihi! Caia no fosso!',
            avatarIcon: '👺',
            currentIntent: { type: 'attack', value: 50, name: 'Ataque Furtivo', description: 'Investida rápida.' }
          }
        },
        {
          floorNumber: 2,
          name: 'O Salão dos Espinhos',
          description: 'Plantas com troncos fortificados brotam das paredes rochosas.',
          floorRewardGems: 40,
          floorRewardXp: 65,
          floorRewardCoins: 10,
          chestChance: 0.45,
          monster: {
            id: 'm-planta-magica-d',
            name: 'Planta Carnívora Anciã',
            title: 'Tronco Vivo das Trevas',
            stage: 2,
            powerLevel: 'D',
            beingForm: 'Fera',
            beingPower: 'Monstro',
            dimension: 'humana',
            maxHp: 5200,
            hp: 5200,
            baseDamage: 68,
            agility: 92,
            actionGauge: 0,
            floorRole: 'strong',
            roleLabel: 'Elite / Monstro',
            loreDescription: 'Planta mágica forte (D).',
            element: 'crystal',
            dialogue: '*As pétalas carnívoras se abrem com odor fétido*',
            avatarIcon: '🥀',
            currentIntent: { type: 'attack', value: 88, name: 'Espinhos Tóxicos', description: 'Dispara espinhos.' }
          }
        },
        {
          floorNumber: 3,
          name: 'O Ninho',
          description: 'Um bando violento de goblins guerreiros cerca os invasores.',
          floorRewardGems: 50,
          floorRewardXp: 80,
          floorRewardCoins: 12,
          chestChance: 0.5,
          monster: {
            id: 'm-bando-goblins-d',
            name: 'Bando de Goblins Guerreiros',
            title: 'Matilha Faminta',
            stage: 3,
            powerLevel: 'D',
            beingForm: 'Humanoide',
            beingPower: 'Bárbaro',
            dimension: 'humana',
            maxHp: 8000,
            hp: 8000,
            baseDamage: 88,
            agility: 94,
            actionGauge: 0,
            floorRole: 'strong',
            roleLabel: 'Elite / Bando',
            loreDescription: 'Bando de goblins fortes (D).',
            element: 'fire',
            dialogue: 'Matar! Comer o mago!',
            avatarIcon: '👹',
            currentIntent: { type: 'heavy_attack', value: 88, name: 'Ataque Coordenado', description: 'Ataque múltiplo.' }
          }
        },
        {
          floorNumber: 4,
          name: 'As Profundezas da Raiz',
          description: 'Grak adquiriu armadura forjada em ferro roubado.',
          floorRewardGems: 70,
          floorRewardXp: 110,
          floorRewardCoins: 18,
          chestChance: 1.0,
          monster: {
            id: 'm-boss-grak-c',
            name: 'Grak, o Desalmado',
            title: 'Tirano das Profundezas',
            stage: 4,
            powerLevel: 'C',
            beingForm: 'Humanoide',
            beingPower: 'Bárbaro',
            dimension: 'humana',
            maxHp: 14000,
            hp: 14000,
            baseDamage: 115,
            agility: 98,
            actionGauge: 0,
            floorRole: 'boss',
            roleLabel: 'Chefe de Masmorra',
            loreDescription: 'Goblin experiente (C).',
            element: 'fire',
            dialogue: 'Nenhum humano escapará das minhas mãos!',
            avatarIcon: '🧌',
            currentIntent: { type: 'heavy_attack', value: 150, name: 'Golpe Demolidor', description: 'Quebra armaduras!' }
          }
        }
      ]
    };
  } else {
    return {
      id: 'dungeon-raizes-dificil',
      name: 'Caverna das Raízes Corrompidas',
      subtitle: 'Montanhas do Sul — Modo Difícil (5 Andares)',
      theme: 'Rei do Bosque Morto & Homens-Fera',
      location: 'Montanhas do Sul',
      difficulty: 'dificil',
      difficultyLabel: 'Difícil (5 Andares)',
      bossRankDifficulty: 'A',
      recommendedRank: 'ESPECIALISTA',
      icon: '🌿',
      description: 'Grak se autoproclamou o Rei do Bosque Morto, amplificado por esporos que regeneram ferimentos.',
      totalFloors: 5,
      completionReward: { gems: 300, xp: 450, guaranteedChestTier: 'ancestral', title: 'Purificador da Floresta Mágica' },
      floors: [
        {
          floorNumber: 1,
          name: 'A Entrada Abafada',
          description: 'Goblins com armas reforçadas.',
          floorRewardGems: 35,
          floorRewardXp: 60,
          floorRewardCoins: 10,
          chestChance: 0.35,
          monster: {
            id: 'm-goblin-forte-d',
            name: 'Goblin Guerreiro Brutal',
            title: 'Vanguarda Sangrenta',
            stage: 1,
            powerLevel: 'D',
            beingForm: 'Humanoide',
            beingPower: 'Bárbaro',
            dimension: 'humana',
            maxHp: 7500,
            hp: 7500,
            baseDamage: 85,
            agility: 92,
            actionGauge: 0,
            floorRole: 'initial',
            roleLabel: 'Lacaio Inicial',
            loreDescription: 'Goblin forte (D).',
            element: 'fire',
            dialogue: 'Vou partir seu cajado!',
            avatarIcon: '👺',
            currentIntent: { type: 'attack', value: 85, name: 'Machadada Curva', description: 'Golpe cortante.' }
          }
        },
        {
          floorNumber: 2,
          name: 'O Salão dos Espinhos',
          description: 'Plantas colossais envenenam o ar.',
          floorRewardGems: 50,
          floorRewardXp: 80,
          floorRewardCoins: 12,
          chestChance: 0.45,
          monster: {
            id: 'm-planta-epica-c',
            name: 'Dríade de Raízes Negras',
            title: 'Pesadelo Botânico',
            stage: 2,
            powerLevel: 'C',
            beingForm: 'Fera',
            beingPower: 'Monstro',
            dimension: 'humana',
            maxHp: 13000,
            hp: 13000,
            baseDamage: 110,
            agility: 96,
            actionGauge: 0,
            floorRole: 'strong',
            roleLabel: 'Elite / Monstro',
            loreDescription: 'Planta mágica épica (C).',
            element: 'crystal',
            dialogue: '*Raízes brotam do piso*',
            avatarIcon: '🥀',
            currentIntent: { type: 'heavy_attack', value: 145, name: 'Aprisionamento Tectônico', description: 'Esmaga o alvo.' }
          }
        },
        {
          floorNumber: 3,
          name: 'O Ninho Oculto',
          description: 'Homens-Fera assassinos emboscam.',
          floorRewardGems: 60,
          floorRewardXp: 95,
          floorRewardCoins: 15,
          chestChance: 0.5,
          monster: {
            id: 'm-homem-fera-c',
            name: 'Homem-Fera Caçador',
            title: 'Assassino dos Vales Ocultos',
            stage: 3,
            powerLevel: 'C',
            beingForm: 'Humanoide',
            beingPower: 'Assassino',
            dimension: 'humana',
            maxHp: 21000,
            hp: 21000,
            baseDamage: 135,
            agility: 110,
            actionGauge: 0,
            floorRole: 'strong',
            roleLabel: 'Elite / Assassino',
            loreDescription: 'Homem-Fera forte (C).',
            element: 'dark',
            dialogue: 'Nem sentirá a lâmina passando...',
            avatarIcon: '🐺',
            currentIntent: { type: 'attack', value: 135, name: 'Garras Envenenadas', description: 'Cortes velozes.' }
          }
        },
        {
          floorNumber: 4,
          name: 'As Profundezas da Raiz',
          description: 'Titã de esporos sombrios.',
          floorRewardGems: 75,
          floorRewardXp: 120,
          floorRewardCoins: 20,
          chestChance: 0.6,
          monster: {
            id: 'm-planta-bestial-b',
            name: 'Plantas Mágicas Corrompidas',
            title: 'Flora Bestial do Bosque',
            stage: 4,
            powerLevel: 'B',
            beingForm: 'Fera',
            beingPower: 'Monstro',
            dimension: 'humana',
            maxHp: 34000,
            hp: 34000,
            baseDamage: 170,
            agility: 100,
            actionGauge: 0,
            floorRole: 'strong',
            roleLabel: 'Elite / Bestial',
            loreDescription: 'Planta mágica bestial (B).',
            element: 'crystal',
            dialogue: '*Ressonância de troncos gigantescos*',
            avatarIcon: '🌳',
            currentIntent: { type: 'heavy_attack', value: 220, name: 'Impacto dos Troncos', description: 'Impacto bruto.' }
          }
        },
        {
          floorNumber: 5,
          name: 'O Coração Corrompido',
          description: 'Grak em sua forma final coberta de casca mística.',
          floorRewardGems: 100,
          floorRewardXp: 160,
          floorRewardCoins: 30,
          chestChance: 1.0,
          monster: {
            id: 'm-boss-grak-a',
            name: 'Grak, o Rei do Bosque Morto',
            title: 'Soberano Bárbaro Mutante',
            stage: 5,
            powerLevel: 'A',
            beingForm: 'Humanoide',
            beingPower: 'Bárbaro',
            dimension: 'humana',
            maxHp: 55000,
            hp: 55000,
            baseDamage: 225,
            agility: 108,
            actionGauge: 0,
            floorRole: 'boss',
            roleLabel: 'Chefe de Masmorra',
            loreDescription: 'Goblin especial (A).',
            element: 'fire',
            dialogue: 'O sangue me deixa mais forte! Ninguém me destrona!',
            avatarIcon: '👑',
            currentIntent: { type: 'heavy_attack', value: 300, name: 'Fúria dos Esporos Ancestrais', description: 'Dano supremo!' }
          }
        }
      ]
    };
  }
}

// 2. As Ruínas Inundadas de Maré-Alta
function buildRuinasInundadas(diff: 'facil' | 'medio' | 'dificil'): DungeonDefinition {
  if (diff === 'facil') {
    return {
      id: 'dungeon-mare-facil',
      name: 'As Ruínas Inundadas de Maré-Alta',
      subtitle: 'Costa de Safira — Modo Fácil (3 Andares)',
      theme: 'Tritões & Mares Revoltos',
      location: 'Costa de Safira',
      difficulty: 'facil',
      difficultyLabel: 'Fácil (3 Andares)',
      bossRankDifficulty: 'B',
      recommendedRank: 'COMPLETO',
      icon: '🌊',
      description: 'Tritões inundaram a cidade portuária humana. Resgate os cidadãos.',
      totalFloors: 3,
      completionReward: { gems: 160, xp: 220, guaranteedChestTier: 'noble', title: 'Salvador da Costa de Safira' },
      floors: [
        {
          floorNumber: 1,
          name: 'As Docas Submersas',
          description: 'Tubarões gigantes patrulham.',
          floorRewardGems: 35,
          floorRewardXp: 55,
          floorRewardCoins: 10,
          chestChance: 0.35,
          monster: {
            id: 'm-tubarao-gigante-e',
            name: 'Tubarão Gigante das Fendas',
            title: 'Predador dos Naufrágios',
            stage: 1,
            powerLevel: 'E',
            beingForm: 'Fera',
            beingPower: 'Monstro',
            dimension: 'humana',
            maxHp: 1600,
            hp: 1600,
            baseDamage: 40,
            agility: 90,
            actionGauge: 0,
            floorRole: 'initial',
            roleLabel: 'Lacaio Inicial',
            loreDescription: 'Fera comum (E).',
            element: 'crystal',
            dialogue: '*Giro veloz sob as águas*',
            avatarIcon: '🦈',
            currentIntent: { type: 'attack', value: 40, name: 'Mordida Voraz', description: 'Mordida profunda.' }
          }
        },
        {
          floorNumber: 2,
          name: 'O Mercado de Coral',
          description: 'Sereias e aprendizes lançam feitiços sonoros.',
          floorRewardGems: 50,
          floorRewardXp: 75,
          floorRewardCoins: 14,
          chestChance: 0.45,
          monster: {
            id: 'm-tritao-aprendiz-d',
            name: 'Tritão Conjurador Menor',
            title: 'Guardião dos Corais',
            stage: 2,
            powerLevel: 'D',
            beingForm: 'Humanoide',
            beingPower: 'Mago',
            dimension: 'humana',
            maxHp: 2800,
            hp: 2800,
            baseDamage: 52,
            agility: 94,
            actionGauge: 0,
            floorRole: 'strong',
            roleLabel: 'Elite / Mago',
            loreDescription: 'Tritão aprendiz (D).',
            element: 'crystal',
            dialogue: 'As águas devem permanecer limpas!',
            avatarIcon: '🧜‍♂️',
            currentIntent: { type: 'attack', value: 68, name: 'Rajada Aquática', description: 'Dispara água pressurizada.' }
          }
        },
        {
          floorNumber: 3,
          name: 'O Templo da Água Salgada',
          description: 'O comandante das forças marítimas.',
          floorRewardGems: 75,
          floorRewardXp: 110,
          floorRewardCoins: 20,
          chestChance: 1.0,
          monster: {
            id: 'm-boss-tritao-cmd-b',
            name: 'Tritão Comandante',
            title: 'Lança das Profundezas',
            stage: 3,
            powerLevel: 'B',
            beingForm: 'Humanoide',
            beingPower: 'Mago',
            dimension: 'humana',
            maxHp: 5000,
            hp: 5000,
            baseDamage: 72,
            agility: 102,
            actionGauge: 0,
            floorRole: 'boss',
            roleLabel: 'Chefe de Masmorra',
            loreDescription: 'Tritão especialista (B).',
            element: 'crystal',
            dialogue: 'Vocês secarão sob a fúria dos mares!',
            avatarIcon: '🔱',
            currentIntent: { type: 'heavy_attack', value: 105, name: 'Tsunami Concentrado', description: 'Onda esmagadora!' }
          }
        }
      ]
    };
  } else if (diff === 'medio') {
    return {
      id: 'dungeon-mare-medio',
      name: 'As Ruínas Inundadas de Maré-Alta',
      subtitle: 'Costa de Safira — Modo Médio (4 Andares)',
      theme: 'Thalassor & Domínio das Águas',
      location: 'Costa de Safira',
      difficulty: 'medio',
      difficultyLabel: 'Médio (4 Andares)',
      bossRankDifficulty: 'A',
      recommendedRank: 'ESPECIALISTA',
      icon: '🌊',
      description: 'O general tritão Thalassor afunda bairros inteiros e se cura continuamente.',
      totalFloors: 4,
      completionReward: { gems: 250, xp: 380, guaranteedChestTier: 'noble', title: 'Mestre da Maré Reversa' },
      floors: [
        {
          floorNumber: 1,
          name: 'As Docas Submersas',
          description: 'Tubarões brutais rondam.',
          floorRewardGems: 45,
          floorRewardXp: 70,
          floorRewardCoins: 12,
          chestChance: 0.35,
          monster: {
            id: 'm-tubarao-forte-d',
            name: 'Tubarão Brutal das Trincheiras',
            title: 'Devorador da Costa',
            stage: 1,
            powerLevel: 'D',
            beingForm: 'Fera',
            beingPower: 'Monstro',
            dimension: 'humana',
            maxHp: 3500,
            hp: 3500,
            baseDamage: 55,
            agility: 95,
            actionGauge: 0,
            floorRole: 'initial',
            roleLabel: 'Lacaio Inicial',
            loreDescription: 'Fera forte (D).',
            element: 'crystal',
            dialogue: '*Barbatana corta as águas*',
            avatarIcon: '🦈',
            currentIntent: { type: 'attack', value: 55, name: 'Bote Abissal', description: 'Investida rápida.' }
          }
        },
        {
          floorNumber: 2,
          name: 'O Mercado de Coral',
          description: 'Magos tritões profissionais.',
          floorRewardGems: 60,
          floorRewardXp: 90,
          floorRewardCoins: 16,
          chestChance: 0.45,
          monster: {
            id: 'm-tritao-prof-c',
            name: 'Tritão Conjurador Profissional',
            title: 'Invocador de Torrentes',
            stage: 2,
            powerLevel: 'C',
            beingForm: 'Humanoide',
            beingPower: 'Mago',
            dimension: 'humana',
            maxHp: 6200,
            hp: 6200,
            baseDamage: 75,
            agility: 98,
            actionGauge: 0,
            floorRole: 'strong',
            roleLabel: 'Elite / Mago',
            loreDescription: 'Tritão profissional (C).',
            element: 'crystal',
            dialogue: 'Afunde no esquecimento!',
            avatarIcon: '🧜‍♂️',
            currentIntent: { type: 'attack', value: 95, name: 'Correnteza Lacerante', description: 'Lâminas de água.' }
          }
        },
        {
          floorNumber: 3,
          name: 'O Templo da Água Salgada',
          description: 'Especialistas das marés erguem barreiras.',
          floorRewardGems: 75,
          floorRewardXp: 110,
          floorRewardCoins: 20,
          chestChance: 0.5,
          monster: {
            id: 'm-tritao-esp-b',
            name: 'Tritão Sacerdote dos Mares',
            title: 'Canalizador do Abismo',
            stage: 3,
            powerLevel: 'B',
            beingForm: 'Humanoide',
            beingPower: 'Mago',
            dimension: 'humana',
            maxHp: 9800,
            hp: 9800,
            baseDamage: 95,
            agility: 104,
            actionGauge: 0,
            floorRole: 'strong',
            roleLabel: 'Elite / Especialista',
            loreDescription: 'Tritão especialista (B).',
            element: 'crystal',
            dialogue: 'As canções do mar afogarão você!',
            avatarIcon: '🧜‍♀️',
            currentIntent: { type: 'heavy_attack', value: 125, name: 'Vórtice Hipnótico', description: 'Redemoinho desestabilizador.' }
          }
        },
        {
          floorNumber: 4,
          name: 'O Trono da Maré',
          description: 'Thalassor levita sobre um vórtice gigante.',
          floorRewardGems: 110,
          floorRewardXp: 170,
          floorRewardCoins: 30,
          chestChance: 1.0,
          monster: {
            id: 'm-boss-thalassor-a',
            name: 'Thalassor, o Inflexível',
            title: 'Mestre da Tempestade Marítima',
            stage: 4,
            powerLevel: 'A',
            beingForm: 'Humanoide',
            beingPower: 'Mago',
            dimension: 'humana',
            maxHp: 16500,
            hp: 16500,
            baseDamage: 125,
            agility: 108,
            actionGauge: 0,
            floorRole: 'boss',
            roleLabel: 'Chefe de Masmorra',
            loreDescription: 'Tritão mestre (A).',
            element: 'crystal',
            dialogue: 'A superfície será engolida pelas ondas!',
            avatarIcon: '🔱',
            currentIntent: { type: 'heavy_attack', value: 175, name: 'Prisão Aquática dos Mil Cortes', description: 'Pressão abissal!' }
          }
        }
      ]
    };
  } else {
    return {
      id: 'dungeon-mare-dificil',
      name: 'As Ruínas Inundadas de Maré-Alta',
      subtitle: 'Costa de Safira — Modo Difícil (5 Andares)',
      theme: 'Thalassor & A Fúria Oceânica',
      location: 'Costa de Safira',
      difficulty: 'dificil',
      difficultyLabel: 'Difícil (5 Andares)',
      bossRankDifficulty: 'A+',
      recommendedRank: 'MESTRE',
      icon: '🌊',
      description: 'Thalassor alcançou o patamar de Grande Mestre.',
      totalFloors: 5,
      completionReward: { gems: 380, xp: 550, guaranteedChestTier: 'ancestral', title: 'Lenda dos Sete Mares' },
      floors: [
        {
          floorNumber: 1,
          name: 'As Docas Submersas',
          description: 'Megalodontes do véu noturno.',
          floorRewardGems: 50,
          floorRewardXp: 80,
          floorRewardCoins: 15,
          chestChance: 0.35,
          monster: {
            id: 'm-tubarao-epico-c',
            name: 'Megalodonte do Véu Noturno',
            title: 'Fera Épica dos Mares',
            stage: 1,
            powerLevel: 'C',
            beingForm: 'Fera',
            beingPower: 'Monstro',
            dimension: 'humana',
            maxHp: 8000,
            hp: 8000,
            baseDamage: 90,
            agility: 98,
            actionGauge: 0,
            floorRole: 'initial',
            roleLabel: 'Lacaio Inicial',
            loreDescription: 'Fera épica (C).',
            element: 'crystal',
            dialogue: '*Rugido submerso*',
            avatarIcon: '🦈',
            currentIntent: { type: 'attack', value: 90, name: 'Mordida Titânica', description: 'Quebra armaduras.' }
          }
        },
        {
          floorNumber: 2,
          name: 'O Mercado de Coral',
          description: 'Guarda de honra tritão.',
          floorRewardGems: 65,
          floorRewardXp: 100,
          floorRewardCoins: 20,
          chestChance: 0.45,
          monster: {
            id: 'm-tritao-esp-2-b',
            name: 'Tritão Guarda de Honra',
            title: 'Defensor da Crista',
            stage: 2,
            powerLevel: 'B',
            beingForm: 'Humanoide',
            beingPower: 'Mago',
            dimension: 'humana',
            maxHp: 14500,
            hp: 14500,
            baseDamage: 115,
            agility: 104,
            actionGauge: 0,
            floorRole: 'strong',
            roleLabel: 'Elite / Especialista',
            loreDescription: 'Tritão especialista (B).',
            element: 'crystal',
            dialogue: 'Para trás, invasores!',
            avatarIcon: '🧜‍♂️',
            currentIntent: { type: 'attack', value: 150, name: 'Lança de Gelo', description: 'Perfura proteções.' }
          }
        },
        {
          floorNumber: 3,
          name: 'O Templo da Água Salgada',
          description: 'Espectros de marinheiros afogados.',
          floorRewardGems: 80,
          floorRewardXp: 125,
          floorRewardCoins: 25,
          chestChance: 0.5,
          monster: {
            id: 'm-espectro-marinheiro-b',
            name: 'Espectro do Almirante Afogado',
            title: 'Alma das Profundezas',
            stage: 3,
            powerLevel: 'B',
            beingForm: 'Fera',
            beingPower: 'Monstro',
            dimension: 'espiritual',
            maxHp: 23000,
            hp: 23000,
            baseDamage: 140,
            agility: 105,
            actionGauge: 0,
            floorRole: 'strong',
            roleLabel: 'Elite / Espectro',
            loreDescription: 'Espectro especial (B).',
            element: 'dark',
            dialogue: 'Junte-se a nós no fundo...',
            avatarIcon: '👻',
            currentIntent: { type: 'heavy_attack', value: 185, name: 'Grito das Profundezas', description: 'Abala a alma mágica.' }
          }
        },
        {
          floorNumber: 4,
          name: 'O Trono da Maré',
          description: 'A guarda pessoal de elite.',
          floorRewardGems: 95,
          floorRewardXp: 145,
          floorRewardCoins: 30,
          chestChance: 0.6,
          monster: {
            id: 'm-guarda-elite-tritao-a',
            name: 'Guarda de Elite dos Mares',
            title: 'Mestre Paladino Abissal',
            stage: 4,
            powerLevel: 'A',
            beingForm: 'Humanoide',
            beingPower: 'Mago',
            dimension: 'humana',
            maxHp: 36000,
            hp: 36000,
            baseDamage: 180,
            agility: 108,
            actionGauge: 0,
            floorRole: 'strong',
            roleLabel: 'Elite / Mestre',
            loreDescription: 'Tritão mestre (A).',
            element: 'crystal',
            dialogue: 'O Grande Mestre não será interrompido!',
            avatarIcon: '🛡️',
            currentIntent: { type: 'heavy_attack', value: 235, name: 'Impacto dos Sete Mares', description: 'Impacto hidráulico maciço.' }
          }
        },
        {
          floorNumber: 5,
          name: 'O Abismo das Ruínas',
          description: 'Thalassor ascendeu ao ápice do poder aquático.',
          floorRewardGems: 130,
          floorRewardXp: 200,
          floorRewardCoins: 45,
          chestChance: 1.0,
          monster: {
            id: 'm-boss-thalassor-aplus',
            name: 'Thalassor, a Fúria Oceânica',
            title: 'Grande Mestre dos Oceanos',
            stage: 5,
            powerLevel: 'A+',
            beingForm: 'Humanoide',
            beingPower: 'Mago',
            dimension: 'humana',
            maxHp: 62000,
            hp: 62000,
            baseDamage: 245,
            agility: 114,
            actionGauge: 0,
            floorRole: 'boss',
            roleLabel: 'Chefe de Masmorra',
            loreDescription: 'Tritão grande mestre (A+).',
            element: 'crystal',
            dialogue: 'Eu sou o próprio oceano que devorará sua arrogância!',
            avatarIcon: '🔱',
            currentIntent: { type: 'heavy_attack', value: 330, name: 'Megatsunami do Colapso Abissal', description: 'Inunda a arena com água pressurizada!' }
          }
        }
      ]
    };
  }
}

// 3. O Pináculo Cinzento (Montanhas Dracônicas - Vulcano)
function buildPinaculoCinzento(diff: 'medio' | 'dificil' | 'expert'): DungeonDefinition {
  if (diff === 'medio') {
    return {
      id: 'dungeon-pinaculo-medio',
      name: 'O Pináculo Cinzento',
      subtitle: 'Montanhas Dracônicas — Modo Médio (3 Andares)',
      theme: 'Grupo Vulcano & Draconianos',
      location: 'Montanhas Dracônicas',
      difficulty: 'medio',
      difficultyLabel: 'Médio (3 Andares)',
      bossRankDifficulty: 'A+',
      recommendedRank: 'ESPECIALISTA',
      icon: '🌋',
      description: 'Humanos invadiram o território do conselho Vulcano. Enfrente o teste contra Magmus.',
      totalFloors: 3,
      completionReward: { gems: 300, xp: 450, guaranteedChestTier: 'noble', title: 'Reconhecido por Vulcano' },
      floors: [
        {
          floorNumber: 1,
          name: 'As Encostas de Lava',
          description: 'Gigantes moldados em pedra vulcânica.',
          floorRewardGems: 60,
          floorRewardXp: 90,
          floorRewardCoins: 15,
          chestChance: 0.35,
          monster: {
            id: 'm-gigante-magma-c',
            name: 'Gigante de Magma',
            title: 'Montanha Ambulante',
            stage: 1,
            powerLevel: 'C',
            beingForm: 'Humanoide',
            beingPower: 'Lutador',
            dimension: 'humana',
            maxHp: 4000,
            hp: 4000,
            baseDamage: 60,
            agility: 90,
            actionGauge: 0,
            floorRole: 'initial',
            roleLabel: 'Lacaio Inicial',
            loreDescription: 'Gigante de magma (C).',
            element: 'fire',
            dialogue: '*O chão treme sob seus passos*',
            avatarIcon: '🪨',
            currentIntent: { type: 'attack', value: 60, name: 'Pisada Tectônica', description: 'Tremores na arena.' }
          }
        },
        {
          floorNumber: 2,
          name: 'O Ninho de Cinzas',
          description: 'Dragões ancestrais.',
          floorRewardGems: 80,
          floorRewardXp: 120,
          floorRewardCoins: 20,
          chestChance: 0.45,
          monster: {
            id: 'm-dragao-forte-b',
            name: 'Dragão de Fogo Carmesim',
            title: 'Besta Alada Incandescente',
            stage: 2,
            powerLevel: 'B',
            beingForm: 'Fera',
            beingPower: 'Monstro',
            dimension: 'humana',
            maxHp: 8000,
            hp: 8000,
            baseDamage: 88,
            agility: 102,
            actionGauge: 0,
            floorRole: 'strong',
            roleLabel: 'Elite / Dragão',
            loreDescription: 'Dragão forte (B).',
            element: 'fire',
            dialogue: '*Rugido ensurdecedor*',
            avatarIcon: '🐉',
            currentIntent: { type: 'heavy_attack', value: 115, name: 'Sopro Incinerador', description: 'Jato de fogo puro.' }
          }
        },
        {
          floorNumber: 3,
          name: 'Os Portões Gênesis',
          description: 'Magmus aguarda com seus punhos incandescentes.',
          floorRewardGems: 120,
          floorRewardXp: 190,
          floorRewardCoins: 35,
          chestChance: 1.0,
          monster: {
            id: 'm-boss-magmus-aplus',
            name: 'Magmus, o Punho de Magma',
            title: 'Draconiano Guardião (Grupo Vulcano)',
            stage: 3,
            powerLevel: 'A+',
            beingForm: 'Humanoide',
            beingPower: 'Lutador',
            dimension: 'humana',
            group: 'Vulcano',
            maxHp: 16500,
            hp: 16500,
            baseDamage: 125,
            agility: 112,
            actionGauge: 0,
            floorRole: 'boss',
            roleLabel: 'Chefe de Masmorra',
            loreDescription: 'Draconiano comum (A+).',
            element: 'fire',
            dialogue: 'Humanos tolos... Provem seu valor!',
            avatarIcon: '🐲',
            currentIntent: { type: 'heavy_attack', value: 175, name: 'Punho do Colapso Sísmico', description: 'Impacto destrutivo!' }
          }
        }
      ]
    };
  } else if (diff === 'dificil') {
    return {
      id: 'dungeon-pinaculo-dificil',
      name: 'O Pináculo Cinzento',
      subtitle: 'Montanhas Dracônicas — Modo Difícil (4 Andares)',
      theme: 'Pyra & A Fornalha Viva',
      location: 'Montanhas Dracônicas',
      difficulty: 'dificil',
      difficultyLabel: 'Difícil (4 Andares)',
      bossRankDifficulty: 'S',
      recommendedRank: 'MESTRE',
      icon: '🌋',
      description: 'Enfrente Pyra na Fornalha Central.',
      totalFloors: 4,
      completionReward: { gems: 450, xp: 650, guaranteedChestTier: 'ancestral', title: 'Sobrevivente da Fornalha Dracônica' },
      floors: [
        {
          floorNumber: 1,
          name: 'As Encostas de Lava',
          description: 'Gigantes bestiais.',
          floorRewardGems: 70,
          floorRewardXp: 100,
          floorRewardCoins: 18,
          chestChance: 0.35,
          monster: {
            id: 'm-gigante-bestial-b',
            name: 'Gigantes de Magma',
            title: 'Guardião Bestial de Lava',
            stage: 1,
            powerLevel: 'B',
            beingForm: 'Humanoide',
            beingPower: 'Lutador',
            dimension: 'humana',
            maxHp: 8500,
            hp: 8500,
            baseDamage: 92,
            agility: 96,
            actionGauge: 0,
            floorRole: 'initial',
            roleLabel: 'Lacaio Inicial',
            loreDescription: 'Gigante bestial (B).',
            element: 'fire',
            dialogue: '*Pedras estalam*',
            avatarIcon: '🪨',
            currentIntent: { type: 'attack', value: 92, name: 'Golpe de Basalto', description: 'Impacto de rocha.' }
          }
        },
        {
          floorNumber: 2,
          name: 'O Ninho de Cinzas',
          description: 'Dragões épicos.',
          floorRewardGems: 90,
          floorRewardXp: 130,
          floorRewardCoins: 24,
          chestChance: 0.45,
          monster: {
            id: 'm-dragao-epico-a',
            name: 'Dragão Titânico do Fogo Estelar',
            title: 'Fera Épica Dracônica',
            stage: 2,
            powerLevel: 'A',
            beingForm: 'Fera',
            beingPower: 'Monstro',
            dimension: 'humana',
            maxHp: 16000,
            hp: 16000,
            baseDamage: 125,
            agility: 106,
            actionGauge: 0,
            floorRole: 'strong',
            roleLabel: 'Elite / Dragão Épico',
            loreDescription: 'Dragão épico (A).',
            element: 'fire',
            dialogue: '*Chamas douradas rugem*',
            avatarIcon: '🐉',
            currentIntent: { type: 'heavy_attack', value: 165, name: 'Inferno Incandescente', description: 'Queima em área.' }
          }
        },
        {
          floorNumber: 3,
          name: 'Os Portões Gênesis',
          description: 'Magmus testa a resistência do herói.',
          floorRewardGems: 110,
          floorRewardXp: 160,
          floorRewardCoins: 30,
          chestChance: 0.5,
          monster: {
            id: 'm-magmus-interm-aplus',
            name: 'Magmus, o Punho de Magma',
            title: 'Guardião de Vulcano',
            stage: 3,
            powerLevel: 'A+',
            beingForm: 'Humanoide',
            beingPower: 'Lutador',
            dimension: 'humana',
            group: 'Vulcano',
            maxHp: 28000,
            hp: 28000,
            baseDamage: 160,
            agility: 112,
            actionGauge: 0,
            floorRole: 'strong',
            roleLabel: 'Elite / Draconiano',
            loreDescription: 'Draconiano comum (A+).',
            element: 'fire',
            dialogue: 'Não passará por nós!',
            avatarIcon: '🐲',
            currentIntent: { type: 'heavy_attack', value: 220, name: 'Impacto Sísmico de Magma', description: 'Esmaga o solo.' }
          }
        },
        {
          floorNumber: 4,
          name: 'A Fornalha Central',
          description: 'Pyra na fornalha incandescente.',
          floorRewardGems: 160,
          floorRewardXp: 240,
          floorRewardCoins: 50,
          chestChance: 1.0,
          monster: {
            id: 'm-boss-pyra-s',
            name: 'Pyra, a Forja Viva',
            title: 'Guerreira Ancestral de Vulcano',
            stage: 4,
            powerLevel: 'S',
            beingForm: 'Humanoide',
            beingPower: 'Lutador',
            dimension: 'humana',
            group: 'Vulcano',
            maxHp: 58000,
            hp: 58000,
            baseDamage: 225,
            agility: 118,
            actionGauge: 0,
            floorRole: 'boss',
            roleLabel: 'Chefe de Masmorra',
            loreDescription: 'Draconiana especial (S).',
            element: 'fire',
            dialogue: 'O ar que você respira agora pertence às minhas chamas!',
            avatarIcon: '🔥',
            currentIntent: { type: 'heavy_attack', value: 310, name: 'Dança da Forja Incandescente', description: 'Queima total!' }
          }
        }
      ]
    };
  } else {
    return {
      id: 'dungeon-pinaculo-expert',
      name: 'O Pináculo Cinzento',
      subtitle: 'Montanhas Dracônicas — Modo Expert (5 Andares)',
      theme: 'Igneous, o Líder de Vulcano',
      location: 'Montanhas Dracônicas',
      difficulty: 'expert',
      difficultyLabel: 'Expert (5 Andares)',
      bossRankDifficulty: 'S+',
      recommendedRank: 'GRANDE_MESTRE',
      icon: '🌋',
      description: 'O confronto supremo contra Igneous, o ser mais poderoso dos draconianos.',
      totalFloors: 5,
      completionReward: { gems: 600, xp: 900, guaranteedChestTier: 'ancestral', title: 'Tratado de Paz Dracônico' },
      floors: [
        {
          floorNumber: 1,
          name: 'As Encostas de Lava',
          description: 'Gigantes bestiais.',
          floorRewardGems: 75,
          floorRewardXp: 110,
          floorRewardCoins: 20,
          chestChance: 0.35,
          monster: {
            id: 'm-gigante-bestial-exp-b',
            name: 'Gigantes de Magma',
            title: 'Guardião Primordial de Lava',
            stage: 1,
            powerLevel: 'B',
            beingForm: 'Humanoide',
            beingPower: 'Lutador',
            dimension: 'humana',
            maxHp: 20000,
            hp: 20000,
            baseDamage: 135,
            agility: 96,
            actionGauge: 0,
            floorRole: 'initial',
            roleLabel: 'Lacaio Inicial',
            loreDescription: 'Gigante bestial (B).',
            element: 'fire',
            dialogue: '*Pedras estalam*',
            avatarIcon: '🪨',
            currentIntent: { type: 'attack', value: 135, name: 'Esmagamento Vulcânico', description: 'Soco de pedra fundida.' }
          }
        },
        {
          floorNumber: 2,
          name: 'O Ninho de Cinzas',
          description: 'Volcano, o draconiano guerreiro de fogo.',
          floorRewardGems: 100,
          floorRewardXp: 150,
          floorRewardCoins: 28,
          chestChance: 0.45,
          monster: {
            id: 'm-volcano-draconiano-aplus',
            name: 'Volcano, o Fogo do Vulcão',
            title: 'Draconiano Guardião da Cratera',
            stage: 2,
            powerLevel: 'A+',
            beingForm: 'Humanoide',
            beingPower: 'Lutador',
            dimension: 'humana',
            group: 'Vulcano',
            maxHp: 40000,
            hp: 40000,
            baseDamage: 185,
            agility: 112,
            actionGauge: 0,
            floorRole: 'strong',
            roleLabel: 'Elite / Draconiano',
            loreDescription: 'Draconiano comum (A+).',
            element: 'fire',
            dialogue: 'Vocês ousam perturbar Igneous?!',
            avatarIcon: '🐲',
            currentIntent: { type: 'heavy_attack', value: 245, name: 'Soco do Dragão Solar', description: 'Calor maciço!' }
          }
        },
        {
          floorNumber: 3,
          name: 'Os Portões Gênesis',
          description: 'Magmus defende o caminho.',
          floorRewardGems: 120,
          floorRewardXp: 180,
          floorRewardCoins: 35,
          chestChance: 0.5,
          monster: {
            id: 'm-magmus-expert-aplus',
            name: 'Magmus, o Punho de Magma',
            title: 'Comandante da Vanguarda Dracônica',
            stage: 3,
            powerLevel: 'A+',
            beingForm: 'Humanoide',
            beingPower: 'Lutador',
            dimension: 'humana',
            group: 'Vulcano',
            maxHp: 70000,
            hp: 70000,
            baseDamage: 245,
            agility: 114,
            actionGauge: 0,
            floorRole: 'strong',
            roleLabel: 'Elite / Draconiano',
            loreDescription: 'Draconiano comum (A+).',
            element: 'fire',
            dialogue: 'Minha lealdade é inabalável!',
            avatarIcon: '🐲',
            currentIntent: { type: 'heavy_attack', value: 330, name: 'Impacto da Falha Sísmica', description: 'Impacto violento.' }
          }
        },
        {
          floorNumber: 4,
          name: 'A Fornalha Central',
          description: 'Pyra luta com fervor redobrado.',
          floorRewardGems: 150,
          floorRewardXp: 220,
          floorRewardCoins: 50,
          chestChance: 0.6,
          monster: {
            id: 'm-pyra-expert-s',
            name: 'Pyra, a Forja Viva',
            title: 'Conselheira de Vulcano',
            stage: 4,
            powerLevel: 'S',
            beingForm: 'Humanoide',
            beingPower: 'Lutador',
            dimension: 'humana',
            group: 'Vulcano',
            maxHp: 115000,
            hp: 115000,
            baseDamage: 310,
            agility: 120,
            actionGauge: 0,
            floorRole: 'strong',
            roleLabel: 'Elite / Draconiano Superior',
            loreDescription: 'Draconiana especial (S).',
            element: 'fire',
            dialogue: 'Enfrentará o verdadeiro Deus da Chama!',
            avatarIcon: '🔥',
            currentIntent: { type: 'heavy_attack', value: 415, name: 'Queima Espontânea', description: 'Incendeia a atmosfera.' }
          }
        },
        {
          floorNumber: 5,
          name: 'O Altar do Vulcão',
          description: 'Igneous, o ápice da raça dracônica.',
          floorRewardGems: 200,
          floorRewardXp: 300,
          floorRewardCoins: 80,
          chestChance: 1.0,
          monster: {
            id: 'm-boss-igneous-splus',
            name: 'Igneous, o Gênio da Ignição',
            title: 'Líder Supremo de Vulcano (S+)',
            stage: 5,
            powerLevel: 'S+',
            beingForm: 'Humanoide',
            beingPower: 'Lutador',
            dimension: 'humana',
            group: 'Vulcano',
            maxHp: 195000,
            hp: 195000,
            baseDamage: 410,
            agility: 125,
            actionGauge: 0,
            floorRole: 'boss',
            roleLabel: 'Chefe de Masmorra',
            loreDescription: 'Draconiano superior (S+). Força bruta cataclísmica.',
            element: 'fire',
            dialogue: 'Testemunhem o poder que moldou os continentes!',
            avatarIcon: '👑',
            currentIntent: { type: 'heavy_attack', value: 560, name: 'Cataclismo da Supernova Vulcânica', description: 'Desintegração total em calor cataclísmico!' }
          }
        }
      ]
    };
  }
}

// 4. O Sepulcro das Sombras
function buildSepulcroSombras(diff: 'dificil' | 'expert'): DungeonDefinition {
  if (diff === 'dificil') {
    return {
      id: 'dungeon-sepulcro-dificil',
      name: 'O Sepulcro das Sombras',
      subtitle: 'Antiga Academia do Oeste — Modo Difícil (5 Andares)',
      theme: 'Grupo Sombra & Necromancia Primordial',
      location: 'Ruínas da Antiga Academia de Magia do Oeste',
      difficulty: 'dificil',
      difficultyLabel: 'Difícil (5 Andares)',
      bossRankDifficulty: 'A+',
      recommendedRank: 'MESTRE',
      icon: '🏛️',
      description: 'O grupo Sombra realiza rituais para reviver divindades caídas.',
      totalFloors: 5,
      completionReward: { gems: 500, xp: 750, guaranteedChestTier: 'ancestral', title: 'Inquisidor do Véu Negro' },
      floors: [
        {
          floorNumber: 1,
          name: 'Os Corredores Esquecidos',
          description: 'Espectros corrompidos de antigos magos.',
          floorRewardGems: 70,
          floorRewardXp: 110,
          floorRewardCoins: 18,
          chestChance: 0.35,
          monster: {
            id: 'm-espectro-corrompido-c',
            name: 'Espectros da Alma Corrompidos',
            title: 'Almas Vagantes das Ruínas',
            stage: 1,
            powerLevel: 'C',
            beingForm: 'Fera',
            beingPower: 'Monstro',
            dimension: 'espiritual',
            maxHp: 8500,
            hp: 8500,
            baseDamage: 90,
            agility: 98,
            actionGauge: 0,
            floorRole: 'initial',
            roleLabel: 'Lacaio Inicial',
            loreDescription: 'Espectro da alma épico (C).',
            element: 'dark',
            dialogue: '*Uivos fantasmagóricos*',
            avatarIcon: '👻',
            currentIntent: { type: 'attack', value: 90, name: 'Garras Espectrais', description: 'Corta o fluxo de mana.' }
          }
        },
        {
          floorNumber: 2,
          name: 'A Biblioteca Obscura',
          description: 'Risix e Rive atacam com feitiços de controle mental.',
          floorRewardGems: 90,
          floorRewardXp: 140,
          floorRewardCoins: 24,
          chestChance: 0.45,
          monster: {
            id: 'm-sombra-5-6-a',
            name: 'Risix & Rive (Sombra 6 & 5)',
            title: 'Mestres das Sombras Duplas',
            stage: 2,
            powerLevel: 'A',
            beingForm: 'Humanoide',
            beingPower: 'Mago',
            dimension: 'humana',
            group: 'Sombra',
            maxHp: 16000,
            hp: 16000,
            baseDamage: 125,
            agility: 106,
            actionGauge: 0,
            floorRole: 'strong',
            roleLabel: 'Elite / Dupla Sombra',
            loreDescription: 'Mestres das sombras (A).',
            element: 'dark',
            dialogue: 'O ritual não será perturbado!',
            avatarIcon: '👥',
            currentIntent: { type: 'heavy_attack', value: 165, name: 'Fenda de Controle Sombrio', description: 'Ataque sincronizado.' }
          }
        },
        {
          floorNumber: 3,
          name: 'O Laboratório de Sangue',
          description: 'Rifour e Rothree manipulam alquimia necromântica.',
          floorRewardGems: 110,
          floorRewardXp: 170,
          floorRewardCoins: 30,
          chestChance: 0.5,
          monster: {
            id: 'm-sombra-3-4-a',
            name: 'Rifour & Rothree (Sombra 4 & 3)',
            title: 'Senhores da Fortificação Sombria',
            stage: 3,
            powerLevel: 'A',
            beingForm: 'Humanoide',
            beingPower: 'Mago',
            dimension: 'humana',
            group: 'Sombra',
            maxHp: 26000,
            hp: 26000,
            baseDamage: 155,
            agility: 107,
            actionGauge: 0,
            floorRole: 'strong',
            roleLabel: 'Elite / Dupla Sombra',
            loreDescription: 'Especialistas em resiliência (A).',
            element: 'dark',
            dialogue: 'Seu sangue fortalecerá as divindades!',
            avatarIcon: '👥',
            currentIntent: { type: 'heavy_attack', value: 210, name: 'Lança de Sangue Abissal', description: 'Perfura armaduras mágicas.' }
          }
        },
        {
          floorNumber: 4,
          name: 'O Salão dos Caídos',
          description: 'Rotwo e Rone.',
          floorRewardGems: 140,
          floorRewardXp: 210,
          floorRewardCoins: 40,
          chestChance: 0.6,
          monster: {
            id: 'm-sombra-1-2-dificil-aplus',
            name: 'Rotwo & Rone (Sombra 2 & 1)',
            title: 'Grandes Mestres do Círculo Negro',
            stage: 4,
            powerLevel: 'A+',
            beingForm: 'Humanoide',
            beingPower: 'Mago',
            dimension: 'humana',
            group: 'Sombra',
            maxHp: 40000,
            hp: 40000,
            baseDamage: 195,
            agility: 114,
            actionGauge: 0,
            floorRole: 'boss',
            roleLabel: 'Chefe de Masmorra',
            loreDescription: 'Grandes mestres das trevas (A+).',
            element: 'dark',
            dialogue: 'Chegamos ao limiar do novo mundo!',
            avatarIcon: '👥',
            currentIntent: { type: 'heavy_attack', value: 265, name: 'Eclipse Primordial da Morte', description: 'Dano de matéria sombria pura!' }
          }
        },
        {
          floorNumber: 5,
          name: 'O Altar do Império das Trevas',
          description: 'Altar ritualístico onde as almas antigas ressoam.',
          floorRewardGems: 180,
          floorRewardXp: 270,
          floorRewardCoins: 55,
          chestChance: 1.0,
          monster: {
            id: 'm-boss-sombra-1-2-final-aplus',
            name: 'Rotwo & Rone — Altar Desperto',
            title: 'Comandantes Supremos do Ritual',
            stage: 5,
            powerLevel: 'A+',
            beingForm: 'Humanoide',
            beingPower: 'Mago',
            dimension: 'humana',
            group: 'Sombra',
            maxHp: 62000,
            hp: 62000,
            baseDamage: 245,
            agility: 116,
            actionGauge: 0,
            floorRole: 'boss',
            roleLabel: 'Chefe de Masmorra',
            loreDescription: 'Canalizando o foco total do ritual.',
            element: 'dark',
            dialogue: 'Nem a memória dos antigos heróis te salvará!',
            avatarIcon: '👥',
            currentIntent: { type: 'heavy_attack', value: 335, name: 'Aniquilação da Alma Humana', description: 'Dano supremo!' }
          }
        }
      ]
    };
  } else {
    return {
      id: 'dungeon-sepulcro-expert',
      name: 'O Sepulcro das Sombras',
      subtitle: 'Antiga Academia do Oeste — Modo Expert (6 Andares)',
      theme: 'Ro, o Olho do Caos & O Vazio Primordial',
      location: 'Ruínas da Antiga Academia de Magia do Oeste',
      difficulty: 'expert',
      difficultyLabel: 'Expert (6 Andares)',
      bossRankDifficulty: 'S+',
      recommendedRank: 'GRANDE_MESTRE',
      icon: '🏛️',
      description: 'Confronte toda a organização Sombra até atingir Ro, o Observador do Vazio (S+).',
      totalFloors: 6,
      completionReward: { gems: 800, xp: 1200, guaranteedChestTier: 'ancestral', title: 'Salvador do Multiverso Mágico' },
      floors: [
        {
          floorNumber: 1,
          name: 'Os Corredores Esquecidos',
          description: 'Tempestades espirituais.',
          floorRewardGems: 80,
          floorRewardXp: 120,
          floorRewardCoins: 20,
          chestChance: 0.35,
          monster: {
            id: 'm-espectros-exp-c',
            name: 'Tempestade de Espectros Caídos',
            title: 'Almas Agonizantes',
            stage: 1,
            powerLevel: 'C',
            beingForm: 'Fera',
            beingPower: 'Monstro',
            dimension: 'espiritual',
            maxHp: 22000,
            hp: 22000,
            baseDamage: 140,
            agility: 100,
            actionGauge: 0,
            floorRole: 'initial',
            roleLabel: 'Lacaio Inicial',
            loreDescription: 'Espectros épicos (C).',
            element: 'dark',
            dialogue: '*Gritos de desespero*',
            avatarIcon: '👻',
            currentIntent: { type: 'attack', value: 140, name: 'Sopro Gélido das Sombras', description: 'Gela o sangue.' }
          }
        },
        {
          floorNumber: 2,
          name: 'A Biblioteca Obscura',
          description: 'Risix e Rive.',
          floorRewardGems: 100,
          floorRewardXp: 150,
          floorRewardCoins: 28,
          chestChance: 0.45,
          monster: {
            id: 'm-sombra-5-6-exp-a',
            name: 'Risix & Rive (Sombra 6 & 5)',
            title: 'Mestres de Controle Mágico',
            stage: 2,
            powerLevel: 'A',
            beingForm: 'Humanoide',
            beingPower: 'Mago',
            dimension: 'humana',
            group: 'Sombra',
            maxHp: 42000,
            hp: 42000,
            baseDamage: 190,
            agility: 108,
            actionGauge: 0,
            floorRole: 'strong',
            roleLabel: 'Elite / Dupla Sombra',
            loreDescription: 'Mestres de magia negra (A).',
            element: 'dark',
            dialogue: 'Vocês não alcançarão o mestre Ro!',
            avatarIcon: '👥',
            currentIntent: { type: 'heavy_attack', value: 250, name: 'Correntes de Ilusão', description: 'Prende e corrompe.' }
          }
        },
        {
          floorNumber: 3,
          name: 'O Laboratório de Sangue',
          description: 'Rifour e Rothree.',
          floorRewardGems: 120,
          floorRewardXp: 180,
          floorRewardCoins: 35,
          chestChance: 0.5,
          monster: {
            id: 'm-sombra-3-4-exp-a',
            name: 'Rifour & Rothree (Sombra 4 & 3)',
            title: 'Mestres da Necromancia',
            stage: 3,
            powerLevel: 'A',
            beingForm: 'Humanoide',
            beingPower: 'Mago',
            dimension: 'humana',
            group: 'Sombra',
            maxHp: 72000,
            hp: 72000,
            baseDamage: 250,
            agility: 110,
            actionGauge: 0,
            floorRole: 'strong',
            roleLabel: 'Elite / Dupla Sombra',
            loreDescription: 'Mestres em resiliência (A).',
            element: 'dark',
            dialogue: 'O abismo está faminto!',
            avatarIcon: '👥',
            currentIntent: { type: 'heavy_attack', value: 330, name: 'Vórtice Cadavérico', description: 'Espinhos negros.' }
          }
        },
        {
          floorNumber: 4,
          name: 'O Salão dos Caídos',
          description: 'Rotwo e Rone.',
          floorRewardGems: 150,
          floorRewardXp: 220,
          floorRewardCoins: 45,
          chestChance: 0.6,
          monster: {
            id: 'm-sombra-1-2-exp-aplus',
            name: 'Rotwo & Rone (Sombra 2 & 1)',
            title: 'Pilares do Círculo Negro',
            stage: 4,
            powerLevel: 'A+',
            beingForm: 'Humanoide',
            beingPower: 'Mago',
            dimension: 'humana',
            group: 'Sombra',
            maxHp: 120000,
            hp: 120000,
            baseDamage: 320,
            agility: 115,
            actionGauge: 0,
            floorRole: 'strong',
            roleLabel: 'Elite / Grande Mestre',
            loreDescription: 'Grandes mestres (A+).',
            element: 'dark',
            dialogue: 'Pelo advento do Olho do Caos!',
            avatarIcon: '👥',
            currentIntent: { type: 'heavy_attack', value: 430, name: 'Julgamento dos Deuses Caídos', description: 'Feitiço proibido.' }
          }
        },
        {
          floorNumber: 5,
          name: 'A Antecâmara do Abismo',
          description: 'Ceifador do Vazio.',
          floorRewardGems: 180,
          floorRewardXp: 260,
          floorRewardCoins: 60,
          chestChance: 0.6,
          monster: {
            id: 'm-ceifador-vazio-s',
            name: 'Ceifador do Vazio (Guardião de Ro)',
            title: 'Assassino Dimensional',
            stage: 5,
            powerLevel: 'S',
            beingForm: 'Humanoide',
            beingPower: 'Assassino',
            dimension: 'vazio',
            maxHp: 185000,
            hp: 185000,
            baseDamage: 400,
            agility: 122,
            actionGauge: 0,
            floorRole: 'strong',
            roleLabel: 'Elite / Assassino Cósmico',
            loreDescription: 'Ceifador do Vazio (S).',
            element: 'void',
            dialogue: 'O silêncio absoluto aguarda seu fim...',
            avatarIcon: '🥷',
            currentIntent: { type: 'heavy_attack', value: 540, name: 'Foice do Vazio Absoluto', description: 'Corta carne e mana!' }
          }
        },
        {
          floorNumber: 6,
          name: 'O Altar do Império das Trevas',
          description: 'Ro, o Observador do Vazio.',
          floorRewardGems: 250,
          floorRewardXp: 400,
          floorRewardCoins: 100,
          chestChance: 1.0,
          monster: {
            id: 'm-boss-ro-splus',
            name: 'Ro, o Olho do Caos',
            title: 'Líder da Sombra (Observador do Vazio, S+)',
            stage: 6,
            powerLevel: 'S+',
            beingForm: 'Humanoide',
            beingPower: 'Mago',
            dimension: 'vazio',
            group: 'Sombra',
            maxHp: 320000,
            hp: 320000,
            baseDamage: 520,
            agility: 128,
            actionGauge: 0,
            floorRole: 'boss',
            roleLabel: 'Chefe de Masmorra',
            loreDescription: 'Observador (Único, S+). Controle mental e confusão temporal.',
            element: 'void',
            dialogue: 'Eu já vi o desfecho desta batalha milênios antes. Você não é nada.',
            avatarIcon: '👁️',
            currentIntent: { type: 'heavy_attack', value: 700, name: 'Colapso da Singularidade Mental', description: 'Destrói a mente!' }
          }
        }
      ]
    };
  }
}

const originalCavernaFacil = buildCavernaRaizes('facil');
originalCavernaFacil.unlockRequirement = { minClearedDungeons: 0, description: 'Desbloqueada desde o início.' };

const originalCavernaMedio = buildCavernaRaizes('medio');
originalCavernaMedio.unlockRequirement = { minClearedDungeons: 2, description: 'Vença 2 masmorras para o modo Médio.' };

const originalCavernaDificil = buildCavernaRaizes('dificil');
originalCavernaDificil.unlockRequirement = { minClearedDungeons: 4, requiredRank: 'COMPLETO', description: 'Vença 4 masmorras e Rank Completo para o modo Difícil.' };

const originalRuinasFacil = buildRuinasInundadas('facil');
originalRuinasFacil.unlockRequirement = { minClearedDungeons: 1, description: 'Vença 1 masmorra para desbloquear as ruínas.' };

const originalRuinasMedio = buildRuinasInundadas('medio');
originalRuinasMedio.unlockRequirement = { minClearedDungeons: 3, description: 'Vença 3 masmorras para o modo Médio.' };

const originalRuinasDificil = buildRuinasInundadas('dificil');
originalRuinasDificil.unlockRequirement = { minClearedDungeons: 5, requiredRank: 'ESPECIALISTA', description: 'Vença 5 masmorras e Rank Especialista.' };

const originalPinaculoMedio = buildPinaculoCinzento('medio');
originalPinaculoMedio.unlockRequirement = { minClearedDungeons: 3, description: 'Vença 3 masmorras para subir o vulcão.' };

const originalPinaculoDificil = buildPinaculoCinzento('dificil');
originalPinaculoDificil.unlockRequirement = { minClearedDungeons: 5, requiredRank: 'ESPECIALISTA', description: 'Vença 5 masmorras e Rank Especialista.' };

const originalPinaculoExpert = buildPinaculoCinzento('expert');
originalPinaculoExpert.unlockRequirement = { minClearedDungeons: 7, requiredRank: 'MESTRE', description: 'Vença 7 masmorras e Rank Mestre.' };

const originalSepulcroDificil = buildSepulcroSombras('dificil');
originalSepulcroDificil.unlockRequirement = { minClearedDungeons: 6, requiredRank: 'MESTRE', description: 'Vença 6 masmorras e Rank Mestre.' };

const originalSepulcroExpert = buildSepulcroSombras('expert');
originalSepulcroExpert.unlockRequirement = { minClearedDungeons: 8, requiredRank: 'GRANDE_MESTRE', description: 'Vença 8 masmorras e Rank Grande Mestre.' };

export const DIFFICULTY_WEIGHT: Record<DungeonDifficulty, number> = {
  iniciante: 1,
  facil: 2,
  medio: 3,
  dificil: 4,
  expert: 5,
  supremo: 6
};

export function getDungeonBaseName(name: string): string {
  return name
    .trim()
    .replace(/^(o|a|os|as)\s+/i, '')
    .replace(/\s*[-–—]?\s*(modo\s+)?(iniciante|fácil|facil|médio|medio|difícil|dificil|expert|supremo).*$/i, '')
    .replace(/\s*\((iniciante|fácil|facil|médio|medio|difícil|dificil|expert|supremo).*\)/i, '')
    .trim()
    .toLowerCase();
}

/**
 * Ordena a lista de masmorras exibindo primeiro as mais fáceis, porém:
 * se houver masmorras de nível maior com o mesmo nome (ex: O Pináculo Cinzento Médio, Difícil e Expert),
 * coloca-as sempre em sequência imediata após a versão base/mais fácil daquele nome.
 */
export function sortDungeonsWithSequencedVariants(dungeons: DungeonDefinition[]): DungeonDefinition[] {
  const groups = new Map<string, DungeonDefinition[]>();
  const firstIndex = new Map<string, number>();

  dungeons.forEach((d, idx) => {
    const base = getDungeonBaseName(d.name);
    if (!groups.has(base)) {
      groups.set(base, []);
      firstIndex.set(base, idx);
    }
    groups.get(base)!.push(d);
  });

  // Ordena cada grupo internamente da menor para a maior dificuldade
  for (const [_, list] of groups) {
    list.sort((a, b) => (DIFFICULTY_WEIGHT[a.difficulty] || 0) - (DIFFICULTY_WEIGHT[b.difficulty] || 0));
  }

  // Agrupa os metadados com base na menor dificuldade de cada franquia/nome
  const groupList = Array.from(groups.entries()).map(([base, list]) => {
    const minDiff = Math.min(...list.map((d) => DIFFICULTY_WEIGHT[d.difficulty] || 99));
    return {
      base,
      list,
      minDiff,
      order: firstIndex.get(base)!
    };
  });

  // Ordena os grupos partindo das masmorras mais fáceis, mantendo a ordem canônica em caso de empate
  groupList.sort((a, b) => {
    if (a.minDiff !== b.minDiff) {
      return a.minDiff - b.minDiff;
    }
    return a.order - b.order;
  });

  // Achata a lista: cada franquia de mesmo nome tem todas as suas dificuldades em sequência contínua
  return groupList.flatMap((g) => g.list);
}

export const DUNGEONS: DungeonDefinition[] = [
  // 1. Iniciantes (F a E)
  NEW_DUNGEONS[0], // O Bosque dos Espinhos Silenciosos (Iniciante, F a E)
  NEW_DUNGEONS[1], // O Acampamento dos Ladrões da Fenda (Iniciante, E a D)
  
  // 2. Caverna das Raízes Corrompidas (Série em sequência: Fácil -> Médio -> Difícil)
  originalCavernaFacil,   // Caverna das Raízes (Fácil)
  originalCavernaMedio,   // Caverna das Raízes (Médio)
  originalCavernaDificil, // Caverna das Raízes (Difícil)

  // 3. Fáceis Únicas & As Ruínas Inundadas (Série em sequência: Fácil -> Médio -> Difícil)
  NEW_DUNGEONS[2],        // A Cripta do Rio Subterrâneo (Fácil, E a D+)
  originalRuinasFacil,    // As Ruínas Inundadas (Fácil)
  originalRuinasMedio,    // As Ruínas Inundadas (Médio)
  originalRuinasDificil,  // As Ruínas Inundadas (Difícil)

  // 4. Médias Únicas & O Pináculo Cinzento (Série em sequência: Médio -> Difícil -> Expert)
  NEW_DUNGEONS[3],        // A Ravina dos Ogros da Rocha (Médio, D a C)
  NEW_DUNGEONS[4],        // O Refúgio da Aliança da Costa (Médio, C a B)
  originalPinaculoMedio,  // O Pináculo Cinzento (Médio)
  originalPinaculoDificil,// O Pináculo Cinzento (Difícil)
  originalPinaculoExpert, // O Pináculo Cinzento (Expert)
  NEW_DUNGEONS[5],        // O Bosque Proibido dos Elfos (Médio-Avançado, C+ a B+)

  // 5. Difíceis Únicas & O Sepulcro das Sombras (Série em sequência: Difícil -> Expert)
  NEW_DUNGEONS[6],        // A Fenda dos Espectros Vingativos (Difícil, B a A)
  originalSepulcroDificil,// O Sepulcro das Sombras (Difícil)
  originalSepulcroExpert, // O Sepulcro das Sombras (Expert)
  NEW_DUNGEONS[7],        // O Laboratório Proibido de Kairo Sensen (Difícil/Expert, A a A+)

  // 6. Expert & Supremo
  NEW_DUNGEONS[8],        // O Vórtice do Vazio Abissal (Expert, A+ a S)
  NEW_DUNGEONS[9]         // A Cúpula Celestial do Tribunal Divino (Supremo, S a S+)
];

export function getDungeonById(id: string): DungeonDefinition | undefined {
  return DUNGEONS.find((d) => d.id === id);
}

export function getDungeonFloorMonster(dungeonId: string, floorNumber: number): DungeonMonster | null {
  const d = getDungeonById(dungeonId);
  if (!d) return null;
  const floor = d.floors.find((f) => f.floorNumber === floorNumber);
  return floor ? floor.monster : null;
}
