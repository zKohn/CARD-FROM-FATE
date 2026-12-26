// Reações Dinâmicas dos Chefes em Batalha (Mid-Battle Banter) — Card From Fate
// Balões curtos, não-bloqueantes e fiéis à personalidade de cada chefe.

import type { AppLanguage } from '../i18n/translations';

export type BossBanterTrigger = 'half_hp' | 'joker_transform' | 'cataclysm_hit' | 'player_low_hp';

interface BanterPool {
  pt: Record<BossBanterTrigger, string[]>;
  en: Record<BossBanterTrigger, string[]>;
}

const NAMED_BOSS_BANTER: Record<string, BanterPool> = {
  kairo: {
    pt: {
      half_hp: ['Impossível! Suas variáveis estão distorcendo minha equação!', 'Metade da minha energia... você finalmente merece minha atenção!'],
      joker_transform: ['Essa máscara... a herança de John Quartz?! Fascinante!', 'Uma variável fora das minhas fórmulas! Mostre esse poder!'],
      cataclysm_hit: ['Tch! Um impacto dessa magnitude não estava previsto!', 'Brilhante... mas a verdade absoluta ainda me pertence!'],
      player_low_hp: ['Suas cartas tremem. A fórmula já determinou sua queda.', 'Renda-se diante do Grande Kairo Sensen!']
    },
    en: {
      half_hp: ['Impossible! Your variables are breaking my equation!', 'Half my power gone... you finally earned my focus!'],
      joker_transform: ['That mask... John Quartz’s legacy?! Fascinating!', 'An anomaly outside my formulas! Show me its limit!'],
      cataclysm_hit: ['Tch! An impact of that magnitude was uncalculated!', 'Brilliant... yet absolute truth still belongs to me!'],
      player_low_hp: ['Your cards tremble. The equation already sealed your fate.', 'Kneel before the Great Kairo Sensen!']
    }
  },
  serafim: {
    pt: {
      half_hp: ['Um mortal feriu o trono celestial?! Que audácia...', 'As asas do julgamento agora brilharão sem piedade!'],
      joker_transform: ['O Coringa profana a Assembleia Divina! Purificarei essa máscara!', 'Essa ascensão desafia os próprios céus!'],
      cataclysm_hit: ['Luz contra luz... um golpe digno dos antigos arcanos!', 'A cúpula inteira estremeceu com seu feitiço!'],
      player_low_hp: ['O veredito se aproxima. Ajoelhe-se perante o Alfa e o Ômega.', 'Sua chama se apaga diante do tribunal eterno.']
    },
    en: {
      half_hp: ['A mortal wounded the celestial throne?! Such audacity...', 'The wings of judgment now burn without mercy!'],
      joker_transform: ['The Joker defies the Divine Assembly! I shall purify that mask!', 'That ascension challenges the heavens themselves!'],
      cataclysm_hit: ['A strike worthy of the ancient archmages!', 'The entire dome shook from your spell!'],
      player_low_hp: ['The verdict draws near. Kneel before the Alpha and Omega.', 'Your flame fades before the eternal court.']
    }
  },
  alban: {
    pt: {
      half_hp: ['Hah! Nem as correntes do abismo me doeram tanto assim!', 'Finalmente alguém que luta de verdade!'],
      joker_transform: ['A máscara do Coringa! Lembro bem desse poder!', 'Agora sim isso ficou divertido, conjurador!'],
      cataclysm_hit: ['URGH! Belo golpe — mas anjos caídos não caem fácil!', 'Minhas penas negras vão responder na mesma moeda!'],
      player_low_hp: ['Já está sem fôlego? Minha vingança mal começou!', 'Mais um golpe e você cai comigo na fenda!']
    },
    en: {
      half_hp: ['Hah! Not even abyssal chains stung like that!', 'Finally someone who truly fights back!'],
      joker_transform: ['The Joker’s mask! I remember that power well!', 'Now this is getting fun, spellcaster!'],
      cataclysm_hit: ['URGH! Great hit — but fallen angels don’t stay down!', 'My dark feathers will answer in kind!'],
      player_low_hp: ['Out of breath already? My vengeance has barely begun!', 'One more blow and you fall into the rift!']
    }
  },
  elenari: {
    pt: {
      half_hp: ['O bosque chora... sua magia fere raízes milenares!', 'Não recuarei enquanto houver vida em Eldoria!'],
      joker_transform: ['O espírito de John Quartz desperta novamente entre as árvores!', 'Essa máscara carrega um pacto que até os elfos temem!'],
      cataclysm_hit: ['Que vendaval arcano! Os galhos antigos mal resistiram!', 'Um feitiço de tamanha força... quem é você?'],
      player_low_hp: ['A floresta exige equilíbrio. Sua jornada termina aqui.', 'Deixe suas cartas descansarem sob o musgo.']
    },
    en: {
      half_hp: ['The woods weep... your magic cuts millennia-old roots!', 'I will not retreat while Eldoria still breathes!'],
      joker_transform: ['John Quartz’s spirit awakens among the trees once more!', 'That mask carries a pact even ancient elves fear!'],
      cataclysm_hit: ['What an arcane gale! The ancient boughs barely held!', 'A spell of such power... who are you?'],
      player_low_hp: ['The forest demands balance. Your journey ends here.', 'Let your cards rest beneath the moss.']
    }
  },
  ryone: {
    pt: {
      half_hp: ['As sombras recuaram?! Interessante...', 'Vou mergulhar esta sala no eclipse absoluto!'],
      joker_transform: ['Uma máscara brilhando no meu sepulcro? Audacioso!', 'Veremos se esse Coringa sobrevive à noite eterna!'],
      cataclysm_hit: ['Ghh...! Esse feitiço rasgou meu manto sombrio!', 'Forte... mas a escuridão sempre se fecha de volta!'],
      player_low_hp: ['Escute o silêncio do sepulcro... já é quase seu.', 'Suas forças se esvaem na penumbra.']
    },
    en: {
      half_hp: ['The shadows recoiled?! Interesting...', 'I shall drown this chamber in absolute eclipse!'],
      joker_transform: ['A glowing mask in my sepulchre? Bold!', 'Let’s see if that Joker survives the eternal night!'],
      cataclysm_hit: ['Ghh...! That spell tore through my shadow cloak!', 'Strong... yet darkness always closes back in!'],
      player_low_hp: ['Hear the silence of the tomb... it is almost yours.', 'Your strength fades into the gloom.']
    }
  },
  grak: {
    pt: {
      half_hp: ['GRAK FICOU BRAVO! Agora acabou a brincadeira!', 'Ai! Esse maguinho bate forte!'],
      joker_transform: ['O QUE É ESSA CARA BRILHANTE?! GRAK ESMAGA IGUAL!', 'MÁSCARA ESTRANHA NÃO ASSUSTA O REI DAS RAÍZES!'],
      cataclysm_hit: ['OOF! Minha coroa quase caiu!!', 'Eita pancada! Grak vai devolver em dobro!'],
      player_low_hp: ['Hehehe! O grimório vai ser do Grak!', 'Quase lá! Mais uma paulada!']
    },
    en: {
      half_hp: ['GRAK ANGRY NOW! No more playing nice!', 'Ouch! Little mage hits hard!'],
      joker_transform: ['WHAT IS SHINY FACE?! GRAK SMASH ANYWAY!', 'WEIRD MASK NO SCARE ROOT KING!'],
      cataclysm_hit: ['OOF! My crown almost fell off!!', 'Big boom! Grak hit back twice as hard!'],
      player_low_hp: ['Hehehe! Grimoire belongs to Grak soon!', 'Almost done! One more smash!']
    }
  }
};

const GENERIC_BANTER: BanterPool = {
  pt: {
    half_hp: ['Tch... você é mais forte do que parece!', 'Chega de me conter — vou lutar a sério agora!', 'Metade da minha resistência se foi... impressionante!'],
    joker_transform: ['Essa aura... uma Transformação Joker?!', 'A máscara do Coringa! Preciso redobrar minha guarda!', 'Que pressão arcana absurda é essa?!'],
    cataclysm_hit: ['Que feitiço devastador!!', 'Argh! O chão inteiro tremeu com esse golpe!', 'Impossível... que combinação de cartas foi essa?!'],
    player_low_hp: ['Você está no limite! Este duelo acaba já!', 'Suas mãos vacilam — a vitória é minha!', 'Mais um turno e seu grimório se fecha!']
  },
  en: {
    half_hp: ['Tch... you are stronger than you look!', 'No more holding back — now I fight for real!', 'Half my strength gone... impressive!'],
    joker_transform: ['That aura... a Joker Ascension?!', 'The Joker’s mask! I must brace myself!', 'What overwhelming arcane pressure is this?!'],
    cataclysm_hit: ['What a devastating spell!!', 'Argh! The entire arena shook from that blow!', 'Impossible... what card combo was that?!'],
    player_low_hp: ['You are at your limit! This duel ends now!', 'Your hands falter — victory is mine!', 'One more turn and your grimoire closes!']
  }
};

export function pickBossBanterLine(
  enemyName: string,
  trigger: BossBanterTrigger,
  lang: AppLanguage = 'pt-BR'
): string {
  const lower = (enemyName || '').toLowerCase();
  let pool: BanterPool = GENERIC_BANTER;
  if (lower.includes('kairo')) pool = NAMED_BOSS_BANTER.kairo;
  else if (lower.includes('serafim')) pool = NAMED_BOSS_BANTER.serafim;
  else if (lower.includes('alban')) pool = NAMED_BOSS_BANTER.alban;
  else if (lower.includes('elenari')) pool = NAMED_BOSS_BANTER.elenari;
  else if (lower.includes('ryone')) pool = NAMED_BOSS_BANTER.ryone;
  else if (lower.includes('grak')) pool = NAMED_BOSS_BANTER.grak;

  const lines = lang === 'en-US' ? pool.en[trigger] : pool.pt[trigger];
  return lines[Math.floor(Math.random() * lines.length)] || '';
}
