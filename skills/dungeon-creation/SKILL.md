---
name: dungeon-creation
description: Diretrizes canônicas, narrativas e matemáticas para criação de Masmorras, Aventuras, Histórias e Chefes no universo de Card From Fate (Cards).
---

# Diretriz Canônica para Criação de Masmorras e Histórias (Card From Fate)

Esta skill estabelece o conjunto absoluto de regras, tabelas matemáticas e diretrizes de lore para a expansão contínua de masmorras, andares, inimigos e chefes de *Card From Fate*.

---

## 1. O Universo Canônico: As 3 Dimensões

Todo cenário, criatura ou facção deve pertencer rigorosamente a uma (ou intersecção) das três dimensões:

1. **Dimensão Humana (`humana`)**:
   - O plano material onde coexistem reinos, cidades muradas (ex: Aethelgard, Eldoria), costas marítimas protegidas por tritões e desfiladeiros selvagens de ogros.
   - Recursos predominantes: Minérios arcanos, ervas alquímicas, água pura, cristais de basalto.
2. **Dimensão do Vazio (`vazio`)**:
   - O reino do nada primordial, da gravidade colapsada, singularidades temporais e antimatéria.
   - Habitantes: Filhos do Vazio, observadores com múltiplos olhos sem pálpebras, quimeras transmutadas proibidas e horrores cósmicos.
3. **Dimensão Espiritual (`espiritual`)**:
   - O plano do éter condensado, lar das almas desencarnadas, desertos de cinzas etéreas, fadas puras de mana e o Tribunal Celestial (anjos, querubins, arcanjos e serafins).
   - Governada pela Lei Absoluta e pelo equilíbrio cósmico sagrado.

---

## 2. Os 5 Tipos Canônicos de Poder (`BeingPower`)

Todo oponente e personagem do universo se enquadra prioritariamente em um dos 5 tipos canônicos de poder (com variantes marciais como `Lutador`, `Assassino`, `Bárbaro` e `Monstro` suportadas na tipagem):

| Tipo | Descrição | Estilo em Batalha |
|---|---|---|
| **Mago** | Canalizador direto dos 8 fluxos de Mana Primordial através de grimórios e círculos arcanos. | Feitiços elementais, dano direto alto, escudos de mana. |
| **Manipulador** | Modifica matéria existente, vetores de força, gravidade, tempo ou elementos ao seu redor. | Controle de velocidade (Speed), confusão (ATB delay), debuffs. |
| **Criador** | Constrói objetos, construtos, armas sólidas de luz/rocha e invocações a partir do nada. | Autômatos, muralhas de escudo, dano de impacto massivo. |
| **Alquimista** | Transmuta compostos biológicos e químicos, manipula elixires, ácidos, mutações e venenos. | Efeitos prolongados, veneno corrosivo, explosões e transformações biológicas. |
| **Não-usuário** | Seres sem talento inato de mana que compensam com tecnologia, engenharia mecânica, astúcia ou armas forjadas com runas. | Golpes rápidos, sangramentos, armadilhas e perfuração de armadura. |

---

## 3. Convenções Canônicas de Nomenclatura, Personalidade e Fases de Personagens

- **Regra de Espécies e Personalidade Canônica**:
  - **Draconianos**: Territorialistas que odeiam invasões; queimam oponentes com magia de fogo e controlam o poder dos dragões.
  - **Orcs**: Fortes e orgulhosos; nomes começam obrigatoriamente com a letra **`"O"`**; moram nos **pântanos**, onde dominam outras espécies.
  - **Ogros**: Nomes começam obrigatoriamente com a letra **`"O"`** (ex.: *Orok*, *Or’thak*); força bruta rochosa.
  - **Goblins**: Nomes começam obrigatoriamente com a letra **`"G"`** (ex.: *Grak*); costumeiramente fracos, mas lutam com garra feroz para sobreviver e conquistar seu espaço.
  - **Observadores**: Os *"deuses"* do Vazio (*Zo*, *Ro*); aproveitam-se do Caos, adoram infligir dano, sorriem e demonstram desprezo constantemente.
  - **Gigantes**: Falam na **terceira pessoa** usando construções como **`"mim ser"`** e **`"mim fazer"`** (*"Mim ser Gigante! Mim fazer chão tremer!"*).
  - **Plantas, Feras, Ceifadores e Bestas**: Usam **linguagem codificada e onomatopeias próprias** (sem frases humanas comuns), expressando euforia, rancor, espanto ou queda por meio de **sinais gramaticais contextuais** (`!`, `?!`, `...`).
- **Padronização de Nomes e Subtítulos**:
  - Todo personagem utiliza apenas **Nome + Título/Característica** (ex.: *Silas, o Traidor*), **Subtítulo limpo** (sem parênteses de rank ou poder como `(Ardiloso, E)` ou `(S+)`) e a **divisão de Rank** separada.
  - Não utilizar classificações de forma (`Monstro`, `Fera`, `Humanoide`) na UI ou nos dados das masmorras.
- **Personagens em Múltiplas Fases da História**:
  - Um mesmo personagem pode aparecer com títulos diferentes conforme a era retratada (ex.: *Kairo Sensen* pré-corrupção no Torneio das Lendas como *"O Gênio Proibido da Luz"* vs. pós-corrupção na expedição como *"O Conjurador Corrompido"*), desde que a lore do Guia e das expedições explique suas fases e nunca haja transmutação incoerente de espécie.
- **Prioridade de Referência Canônica**: Guia (`mageRanks.ts`, `storyCharacters.ts`) > Expedições (`dungeons.ts`) > Torneios e outros módulos.

---

## 4. Escalação Matemática de Poder (Patamares F a S+)

Alinhada à tabela canônica `POWER_LEVEL_STATS` em `src/data/dungeons.ts` e à progressão de multiplicadores das Fadas Arcanas e Cartas Especiais:

| Rank de Poder | HP Base (Referência) | Dano Base (Referência) | Agilidade (Speed) | Papel Típico em Masmorra |
|---|---|---|---|---|
| **Nível F (Comum)** | 850 – 1.000 | 30 – 35 | 80 – 85 | Lacaio de 1º Andar (Iniciante) |
| **Nível E (Ardiloso)** | 1.600 – 3.000 | 44 – 58 | 85 – 88 | Elite Iniciante ou Chefe Iniciante |
| **Nível D (Forte)** | 2.900 – 8.000 | 58 – 88 | 90 – 94 | Lacaio/Elite Médio ou Chefe Fácil |
| **Nível C (Profissional)** | 8.500 – 14.000 | 95 – 115 | 95 – 98 | Elite Médio/Difícil ou Chefe Médio |
| **Nível B (Especialista)** | 18.000 – 32.000 | 140 – 180 | 100 – 104 | Elite de Alto Escalão ou Chefe Médio-Avançado |
| **Nível A (Mestre)** | 42.000 – 75.000 | 200 – 260 | 105 – 112 | Chefe de Masmorra Difícil |
| **Nível A+ (Grande Mestre)** | 90.000 – 160.000 | 290 – 360 | 110 – 116 | Sub-chefes lendários / Kairo Sensen |
| **Nível S (Superior)** | 200.000 – 400.000 | 420 – 610 | 115 – 122 | Guardiões Celestiais e Bestas Titânicas |
| **Nível S+ (Único/Divino)** | 450.000 – 700.000 | 650 – 820 | 125 – 128 | Serafim, o Supremo / Ro, o Olho do Apocalipse |

> **Fases por Andar (`getMonsterForFloorAndStage`)**: Cada andar possui 3 fases progressivas — Fase 1 (Sentinela: ~60% HP / ~65% dano), Fase 2 (Guardião de Elite: ~80% HP / ~85% dano) e Fase 3 (Chefe do Andar: 100% dos atributos).

---

## 5. Pacing e Estrutura de Andares (Floor Roles)

Toda masmorra possui de 2 a 6 andares seguindo uma progressão calculada:

1. **Andares Iniciais (`initial`)**:
   - Inimigos com HP menor e ataques diretos para o jogador planejar a mão de cartas, testar descartes e ativar Fadas preparatórias.
2. **Andares Fortes/Elites (`strong`)**:
   - Exigem combinações sólidas (Trincas, Flushes, Full House) e gerenciamento de recursos e escudo.
3. **Andar do Chefe (`boss`)**:
   - Possui ataques devastadores (`heavy_attack`), diálogo temático de início de combate e drop garantido de recompensa de conclusão ao ser derrotado.

---

## 6. Sistema de Desbloqueio e Progressão

Para manter o senso de recompensa contínua e aprendizado do jogador:

1. **Aventuras Iniciantes Desbloqueadas por Padrão**:
   - Permitem ao jogador aprender as 10 mãos de poker, os 8 naipes elementais e o uso do Grimório Comum Élfico.
2. **Desbloqueios por Quantidade de Masmorras Conquistadas (`minClearedDungeons`)**:
   - Vencer 1 masmorra abre as catacumbas e ruínas alagadas.
   - Vencer 2+ masmorras abre a ravina dos ogros e expedições intermediárias.
   - Vencer 3 a 8+ masmorras abre expedições marítimas, vulcânicas e do Vazio.
3. **Bloqueios por Patente Mágica (`requiredRank`)**:
   - Expedições difíceis exigem patente de **Especialista** ou **Mestre**.
   - Expedições Expert/Supremo exigem **Grande Mestre** ou **Superior**.
   - A Assembleia Divina (`S+`) exige patente máxima e vitórias prévias acumuladas.

---

## 7. Personagens Canônicos Principais

- **Will Sensen**: O Primeiro Mago do Mundo (há 500 anos), patriarca da linhagem Sensen que desvendou os 4 fluxos da Magia Primordial.
- **Kairo Sensen**: Gênio precoce da Luz (*O Gênio Proibido da Luz* antes da queda) cuja mente foi corrompida pelas artes proibidas de controle mental da família Sensen (*O Conjurador Corrompido*), invocando espécies de múltiplos planos para formar seu exército em busca da verdade absoluta, até ser selado por Kohn Zencard.
- **Kohn Zencard**: O Mago do Vazio Primordial, lendário conjurador que estabeleceu conexão com o abismo absoluto e selou Kairo Sensen e (ao lado de Bia Noir) o anjo caído Alban.
- **Alice Voltia**: A Santa da Luz Eterna, maga da luz sagrada que derrotou o Dragão das Terras Profundas e tornou-se Reitora/Professora da Academia de Batalha do Leste.
- **Bia Noir**: A Imperatriz da Noite Eterna (Clã Noir), senhora das sombras que lutou ao lado de Kohn Zencard e ajudou a selar Alban há 300 anos.
- **Joker (John Quartz)**: O Conjurador Transcendente que repartiu sua alma nos 4 avatares Joker (Elemental, Shadow, Light e Void).
- **Orok, o Destruidor & Or’thak, o Patriarca**: Campeão e Patriarca dos Ogros de Basalto da Ravina dos Ogros da Rocha (seguindo a regra de nomes de Ogros iniciados com `"O"`).
- **Grak**: Chefe dos Goblins da Caverna das Raízes Corrompidas (evoluindo de *Chefe Goblin* a *Desalmado* e *Rei do Bosque Morto*).
- **Thalassor**: Nobre tritão e general da Aliança da Costa, mestre das marés de Safira.
- **Ro, o Olho do Apocalipse**: Observador fugitivo do Vazio que comanda a Organização das Sombras no cerco à Capital.
- **Serafim, o Supremo**: Divindade ápice da Assembleia Divina que julga as três dimensões.
