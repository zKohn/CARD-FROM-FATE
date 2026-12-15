# Guia de Arquitetura e Diretórios — Card From Fate (Cards)

> **Documento de Referência para Inteligências Artificiais e Desenvolvedores**  
> Este guia detalha a estrutura real de pastas, componentes, dados, regras de negócio e convenções canônicas do projeto **Card From Fate**.

---

## 1. Visão Geral do Projeto

* **Nome**: Card From Fate
* **Stack**: React 18, TypeScript 5, Vite 5 (com `manualChunks`), Tailwind CSS v4, WebGL (shader de fundo com fallback CSS), Lucide React, Canvas-Confetti, Web Audio API (síntese procedural).
* **Gênero**: Roguelike Deckbuilder de Poker Arcano / RPG de Masmorras.
* **Mecânicas Centrais**:
  * **Sistema de Cartas**: Baralho de 52 cartas + Coringas divididos em 8 naipes primordiais (`W`, `E`, `F`, `A`, `L`, `S`, `V`, `C`) e 13 valores (`2` a `A`).
  * **Avaliação de Mãos de Poker**: 10 categorias clássicas (Carta Alta até Royal Flush) + Transformação Joker que conjuram Feitiços elementais com base em Dano e multiplicadores de Burst.
  * **Fadas Arcanas (69 Fadas) & Naipes Posicionais**: Espíritos companheiros com gatilhos posicionais (`Naipe_1` a `Naipe_4`), polaridades A/B, acúmulo permanente de run, cópia de vizinhos e edições especiais (`none` / `hidden` +1 slot).
  * **Edições de Cartas**: Cartas *Damage* (+50 Dano), *Burst* (+10 Burst), *Polychrome* (x1.5 Burst) e bônus rúnicos permanentes gravados em carta (`bonusDamage`).
  * **Formas Joker & Despertar de Mana**: Transformação em `ELEMENTAL JOKER`, `SHADOW JOKER`, `LIGHT JOKER`, `VOID JOKER` ou `CHAOTIC JOKER` com passivos únicos de combate na fase do despertar, além do Despertar de Mana (x1.5 de dano por 2 turnos).
  * **Grimórios Pré-Expedição (25 Grimórios)**: Definem o tema visual do baralho, mão máxima permitida, número de mãos/descartes e Coringas adicionados.
  * **Persistência em Conta (`localStorage`)**: Salva perfil/avatar, gemas de mana, XP, patente de mago, biblioteca de grimórios e masmorras conquistadas, com validação segura e opção de reset.
  * **Avatares Modulares**: Retratos híbridos em Canvas 512x512 (`AnimePortrait` + PNGs em `public/assets/portraits/`) com fallback automático para SVG vetorial (`PixelAvatar` 128x128) e auras de energia Ki (`KiAuraCanvas`).

---

## 2. Árvore de Diretórios

```text
Cards/
├── index.html                   # HTML base da aplicação Vite
├── package.json                 # Dependências e scripts npm (dev, build, preview)
├── tsconfig.json                # Configuração estrita do compilador TypeScript
├── vite.config.ts               # Configuração do Vite, Tailwind v4 e code-splitting
├── PROJECT_STRUCTURE.md         # Este guia canônico de arquitetura
├── public/                      # Assets estáticos servidos pelo Vite
│   └── assets/
│       └── portraits/           # Assets modulares de retratos (PNG/WebP)
│           ├── base/            # Bases anatômicas (body_humano.png, body_elfo.png)
│           ├── hair/            # Cabelos ({hairStyle}.png, {hairStyle}_front.png)
│           ├── eyes/            # Olhos (sclera.png, iris.png, sparkle.png)
│           ├── expressions/     # Expressões faciais
│           ├── robes/           # Vestimentas ({robeStyle}_base.png)
│           ├── accessories/     # Acessórios (circlet.png, pointed_hat.png)
│           └── bosses/          # Retratos completos de chefes ({config.id}.webp)
├── scripts/                     # Scripts utilitários e validação
│   ├── verifyFairies.ts         # Validação do catálogo de fadas e pipeline de pontuação
│   └── process_portraits.py     # Pipeline Python para recorte e preparo de retratos
├── skills/                      # Skills e diretrizes canônicas para agentes IA
│   └── dungeon-creation/
│       └── SKILL.md             # Diretriz canônica para criação de Masmorras e Lore
└── src/                         # Código-fonte da aplicação
    ├── main.tsx                 # Ponto de entrada React (DOM mount)
    ├── App.tsx                  # Orquestrador de telas, fluxo de combate e expedições
    ├── types.ts                 # Definições centrais de tipos TypeScript do domínio
    ├── index.css                # Estilos globais, keyframes e diretivas Tailwind v4
    ├── audio/                   # Motor de áudio procedural
    │   └── soundSystem.ts       # Síntese em tempo real com Web Audio API
    ├── components/              # 25 componentes modulares de interface e combate
    ├── data/                    # Bancos de dados estáticos e catálogo canônico
    ├── hooks/                   # Hooks de domínio (combate, economia e atalhos)
    └── utils/                   # Motores de baralho, fadas, chefes, persistência e combate
```

---

## 3. Detalhamento das Pastas e Módulos

### 3.1. Raiz, Scripts e Skills (`/`)

| Arquivo | Descrição |
|---|---|
| `package.json` | Configuração de pacotes. Scripts: `npm run dev` e `npm run build` (`tsc && vite build`). |
| `vite.config.ts` | Configuração do bundler Vite com React, `@tailwindcss/vite` e `manualChunks` (`vendor`, `gameData`). |
| `tsconfig.json` | Regras estritas de checagem TypeScript (`strict: true`). |
| `scripts/verifyFairies.ts` | Valida contagem, unicidade, ausência de marcas externas, 5 baralhos posicionais e pipeline determinístico das fadas. |
| `skills/dungeon-creation/SKILL.md` | Skill para IAs com a diretriz canônica de Masmorras: 3 dimensões, 5 tipos de poder, patamares F a S+ alinhados a `dungeons.ts` e progressão de andares. |

---

### 3.2. Tipagem Central (`src/types.ts`)

* **Cartas e Mãos**: `Card` (com `edition` e `bonusDamage`), `CardSuit` (`W`, `E`, `F`, `A`, `L`, `S`, `V`, `C`, `JOKER`), `CardRank`, `CardEdition`, `PokerHandCategory`.
* **Feitiços**: `Spell` / `ComboDefinition` (dano, cura, dano permanente do Vazio `damageImprove`, velocidade, confusão, escudo, burst).
* **Entidades e Inimigos**: `Enemy`, `EnemyIntent`, `CharacterState`, `PowerLevel` (`F` a `S+`), `BeingForm`, `BeingPower`, `BeingDimension`.
* **Equipamentos e Colecionáveis**: `GrimoireItem`, `FairyItem`, `FairyEvaluationContext`, `FairyEvaluationResult`, `FairyEvaluationStep` (indexado por `fairySlotIndex`), `ContractItem`, `EquipmentRarity`.
* **Progressão e Masmorras**: `DungeonDefinition`, `DungeonFloor`, `ActiveDungeonState`, `DungeonMonster`, `MageRank`.

---

### 3.3. Motor de Áudio (`src/audio/`)

* **`soundSystem.ts`**: Síntese pura em **Web Audio API** sem arquivos `.mp3`/`.wav` externos, cobrindo feedback de cartas, pontuação, impactos elementais, bloqueio de escudo, cura, compra/venda, abertura de baús e subida de patente.

---

### 3.4. Componentes de Interface e Combate (`src/components/`)

#### Telas e Orquestração de HUD:
* **`TitleScreen.tsx`**: Tela inicial com resumo dinâmico de expedições (`DUNGEONS.length`), gemas, patente e controles rápidos (áudio e CRT).
* **`CharacterScreen.tsx`**: Perfil do mago, biblioteca de grimórios com arrastar-para-equipar, customizador de avatar e botão de reset seguro da conta.
* **`PlayerSidebar.tsx`**: Painel lateral de combate com retrato, HP animado, escudo, mãos/descartes, barra de Despertar de Mana (x1.5), passivos de Forma Joker, matriz 2x2 de previsão/pontuação, dinheiro da run e atalhos.
* **`OpponentCorner.tsx`**: Card do oponente no canto superior direito com retrato/ícone, papel na fase (`LACAIO`, `ELITE`, `CHEFE`, `CHEFE FINAL`), HP, escudo, modificador ativo de chefe/elite e intenção variada (`attack`, `heavy_attack`, `multi_attack`, `defend`, `heal`).

#### Cartas, Baralho e Fadas:
* **`HandView.tsx`**: Renderiza a mão em leque com engine de animação FLIP ao comprar/ordenar e arrasto contínuo para reordenação manual.
* **`CardView.tsx`**: Carta individual com cores temáticas por naipe, edições (*Damage +50*, *Burst +10*, *Poly x1.5*), bônus rúnico (`bonusDamage`) e tooltip.
* **`DeckPile.tsx`**: Monte 3D interativo do baralho com contador de cartas restantes.
* **`DeckViewModal.tsx`**: Matriz completa 4-5 linhas × 13 colunas mostrando cartas no monte, na mão e já jogadas.
* **`FairiesBar.tsx`**: Fileira de fadas equipadas (arrastáveis da esquerda para a direita) com popups por slot e tooltips posicionais dinâmicos.
* **`InventorySlot.tsx`**: Slot `GrimoireSlot` arrastável usado na biblioteca do personagem.

#### Masmorras, Lojas e Recompensas:
* **`DungeonModal.tsx`**: Catálogo interativo de masmorras com filtros por dificuldade, agrupamento de variantes, status de desbloqueio e preview de andares.
* **`AdventureShopModal.tsx`**: Bazar entre fases/andares com rolagem de até 3 Fadas (deduzindo moedas e suportando saldo negativo até `-$20` com Bolsa de Empréstimo), venda individual por slot e 2 Contratos Arcanos fixos.
* **`BattleEndModal.tsx`**: Resumo econômico de vitória/derrota (base, mãos restantes, juros), XP, subida de patente, baús e expedições recém-desbloqueadas.
* **`ChestOpeningModal.tsx`**: Abertura animada de baús de grimório com barra de energia e confetes (`canvas-confetti`).
* **`GrimoireModal.tsx`**: Guia de feitiços filtrável por naipe e busca, exibindo apenas os feitiços liberados pelo grimório equipado.

#### Sistema de Avatar, Arte e Efeitos Visuais:
* **`AnimePortrait.tsx`**: Retrato composto 512x512 em Canvas com fallback automático para `PixelAvatar.tsx` (SVG 128x128) e auras `KiAuraCanvas`.
* **`PixelAvatar.tsx`**: Motor gráfico vetorial SVG modular em grid 128x128 com cel-shading e fundo transparente.
* **`AvatarCustomizerModal.tsx`**: Estúdio de criação/seleção de avatar com 16 presets e personalização granular.
* **`AvatarMage.tsx`**: Moldura do mago com aura de raridade de grimório e badge da forma ativa.
* **`KiAuraCanvas.tsx`**: Canvas 2D de partículas e descargas elétricas de Ki (pausa automaticamente quando a aba está oculta).
* **`BackgroundShader.tsx`**: Shader WebGL em GPU reativo à forma do mago, com fallback leve em gradiente CSS.
* **`AnimeCutIn.tsx`**: Banner cinematográfico de corte transversal para Despertar e Transformações Joker.
* **`AttackProjectileFX.tsx`**: Animação em fases (conjuração, voo, barragem e clímax) com tremor de tela proporcional ao dano.
* **`AnimatedHealthBar.tsx`**: Barra de HP com contagem suavizada via `requestAnimationFrame` e barra fantasma de dano.
* **`CrtOverlay.tsx`**: Sobreposição opcional de scanlines retrô.
* **`ArcaneIcon.tsx`**: Ícones vetoriais SVG para grimórios, fadas, contratos e relíquias.

---

### 3.5. Base de Dados Estática (`src/data/`)

* **`avatars.ts`**: 16 presets de magos, paletas e gerador procedural `getMonsterAvatarConfig()`.
* **`combos.ts`**: 80 feitiços canônicos (8 naipes × 10 mãos de poker).
* **`dungeons.ts`**: Catálogo unificado das masmorras (`DUNGEONS`), andares e chefes.
* **`fairies.ts`**: Catálogo canônico com 70 Fadas (`FAIRIES_CATALOG`).
* **`equipment.ts`**: 25 Grimórios (`GRIMOIRES`), catálogo de Contratos (`CONTRACTS`), geradores de loja e tabela `DUNGEON_LOOT_RULES`.
* **`mageRanks.ts`**: 6 patentes (`APRENDIZ` a `SUPERIOR`), requisitos de XP, vida base e raridades permitidas.
* **`storyCharacters.ts`**: Catálogo de Lendas Históricas e Bosses Únicos exibidos no Guia (`STORY_CHARACTERS`).
* **`worldRaces.ts`**: Definições canônicas dos 3 Mundos (`WORLD_DIMENSIONS`) e das 18 Raças do multiverso (`WORLD_RACES`).

---

### 3.6. Hooks de Domínio e Utilitários (`src/hooks/` e `src/utils/`)

* **`hooks/useBattleFlow.ts`**: Orquestra o fluxo de turnos, sequência de pontuação com controle de velocidade (`1x`/`2x`), popups por carta, modificadores de chefe, intenções variadas de inimigo e recompensas.
* **`hooks/useRunEconomy.ts`**: Gerencia compras/vendas de Fadas, Contratos Arcanos e gastos na Loja de Aventura.
* **`hooks/useKeyboardShortcuts.ts`**: Atalhos de combate (`Espaço`/`Enter`, `D`/`Backspace`, `S`, `Esc`, `1`–`8`).
* **`utils/combatModifiers.ts`**: Sorteio e avaliação de regras táticas de Chefe/Elite (`rollBossModifier`, `evaluateBossHandConstraint`, `isCardSilencedByModifier`).
* **`utils/deck.ts`**: `createDeck52()`, `shuffleDeck()`, `drawCards()`, `evaluatePokerHand()`, `findSpellForCards()` com índice O(1) de feitiços e suporte a Coringas, Quatro Dedos e Polaridade Unificada.
* **`utils/fairiesEngine.ts`**: Motor determinístico `evaluateFairyPipeline()` (Dano -> +Burst -> xBurst -> Reativos), `rollMimicFairies()`, `getFairyBehaviorKey()`, `getFairyCounterBadge()`, `applyScalingFairiesOnHandPlayed()`, `applyScalingFairiesOnDiscard()`, `applyHologramOnCardAdded()`, `applyCampfireBossReset()` e `getMinAllowedCoins()`.
* **`utils/positionalSuits.ts`**: Mapeamento universal dos slots posicionais 1–4 e polaridades A/B nos 5 baralhos, além de `formatPositionalDescription()`.
* **`utils/combatHelpers.ts`**: `getRankStats()`, `getGrimoireStats()`, `getFormPassives()`, `sortCardsHelper()` e `applyPermanentCardMutations()`.
* **`utils/storage.ts`**: Persistência validada e resiliente no `localStorage` para perfil do mago, conta, masmorras vencidas, preferências (`1x`/`2x`, CRT, áudio) e snapshot da run ativa (`saveActiveRun`/`loadActiveRun`).
* **`utils/equipmentStyle.ts`**: Estilos de raridade e tempos de abertura de baús.
* **`utils/portraitTint.ts`**: Cache assíncrono de imagens e tinting com canvas offscreen reutilizado.

---

## 4. Regras Canônicas e Restrições Inquebráveis para IA

1. **Regra de Ouro dos Grimórios**:
   * **Grimórios NUNCA concedem bônus de Dano ou de Vida (HP)**.
   * Concedem exclusivamente: `maxSpells`, `discards`, `jokersAdded`, `maxHandAllowed`, `deckTheme` e `elementSuit`.
2. **Regra de Fadas**:
   * Fadas são equipadas **apenas durante a expedição** (no Bazar da Aventura) e avaliadas da esquerda para a direita.
   * Toda regra elemental deve usar Naipes Posicionais (`1..4`) ou Polaridades (`A/B`) para funcionar nos 5 baralhos.
3. **Regra de Escalação de Masmorras**:
   * O escalonamento de monstros deve respeitar `POWER_LEVEL_STATS` (`F` a `S+`) definida em `src/data/dungeons.ts` e documentada em `skills/dungeon-creation/SKILL.md`.
4. **Regra dos Avatares (SVG 128x128)**:
   * Manter `viewBox="0 0 128 128"` e fundo 100% transparente, preservando olhos e boca desobstruídos nas 6 expressões canônicas.
5. **Zero Referências a Marcas Externas no Texto do Usuário**:
   * Nenhuma string visível de interface, nome ou descrição deve citar franquias ou jogos externos. Use sempre termos próprios (*"Rendimento da Expedição"*, *"Energia Ki Ancestral"*, etc.).

---

## 5. Como Compilar e Validar Alterações

* **Iniciar Servidor de Desenvolvimento**: `npm run dev`
* **Compilar e Checar Tipos TypeScript**: `npm run build` (`tsc && vite build`)
* **Validar Catálogo e Pipeline de Fadas**: `npx tsx scripts/verifyFairies.ts`
