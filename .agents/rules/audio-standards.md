# Padrões Oficiais de Expressão Musical e Áudio — Card From Fate

Estas decisões foram validadas diretamente pelo criador do jogo e devem ser seguidas em toda criação, edição ou balanceamento de trilhas no motor `orchestraEventScores.ts` / `orchestraEngine.ts` / `catalog.ts`:

1. **Referência Sonora Oficial (DNA do *Joker — Sonata ao Luar*):**
   - O **Piano de Cauda Steinway** (`soloPiano` e `piano`) é o pilar de clareza, ataque acústico e condução rítmica das faixas dramáticas (Joker, Perigo, Suspense, Virada e Derrota).
   - Priorizar sempre os **instrumentos CORE sampleados de alta fidelidade** (`piano`, `soloPiano`, `soloViolin`, `violins`, `cellos`, `contrabass`, `horns`, `timpani`, `pizzicato`) em vez de empilhar instrumentos secundários (`trombone`, `tuba`, `piccolo`, `oboe`, `bassoon`, `tremoloStrings`) que podem cair em sintetizadores artificiais.

2. **Zero Cortes Abruptos (Legato & Sobreposição Real):**
   - Cordas em conjunto (`violins`, `cellos`, `contrabass`) e metais (`horns`) devem usar **durações longas e levemente sobrepostas** (ex.: `2.1`–`4.3` tempos em compassos de 2 ou 4 tempos) para respirar sem cortes secos nem som "picotado/robótico".
   - Passagens rápidas em semicolcheias (`0.25` ou `1/6` de tempo) devem ser conduzidas por **`soloPiano`** (com duração sobreposta `~0.35` simulando pedal leve) e/ou **`soloViolin`**, nunca por `violins` (`string_ensemble_1`) em notas curtíssimas.

3. **Equilíbrio de Percussão & Volume:**
   - Evitar batucada excessiva/constante em `DYN.fff` ou `masterGain > 0.90`.
   - Usar percussão precisa e pontual (`timpani` + acentos controlados de `snare` e `cymbal` apenas em clímax, com stem `percussion` na faixa `0.48–0.58`), mantendo foco na partitura original e nas melodias/harmonias reais da obra.

4. **Mapa Canônico de Estados Adaptativos (`resolveAdaptiveCombatMusicMode`):**
   - **Menu:** Debussy (*Clair de Lune*).
   - **Suspense (`exploration`):** Saint-Saëns (*Danse Macabre* com Piano Steinway + cordas) — toca no **Bazar Arcano**, na **escolha de Expedições (`DungeonModal`)**, nos **Desafios Táticos da Academia** e em **batalha como degrau anterior ao Perigo** (`25% <= vida do jogador < 50%`).
   - **Batalha:** Ravel (*Quarteto de Cordas, 2º mov.*).
   - **Chefe:** Holst (*Marte, o Mensageiro da Guerra*).
   - **Perigo (`danger`):** Verdi (*Messa da Requiem — Dies Irae*, arranjo Steinway + Violino Solista + Orquestra & batidas equilibradas) — degrau crítico em batalha (`vida do jogador < 25%`).
   - **Virada (`comeback`):** alternância automática a cada virada entre **Vivaldi (*Verão: Presto*, RV 315)** e **Stravinsky (*Sagração da Primavera*)**, com foco sinfônico em **cornetas (`horns`/`trumpets`) e flautas (`flute`)** + Steinway + cordas legato. Dispara **apenas** quando: (a) oponente chega a `< 25%` de vida, (b) o jogador estava **atrás** em `%` de vida (`playerPct < enemyPctBefore`) e vira reduzindo a vida do oponente (`playerPct > enemyPctAfter`), ou (c) o jogador acerta um golpe poderoso que tira sozinho `> 50%` da vida máxima do oponente.
   - **Joker:** Beethoven (*Sonata ao Luar, 3º mov.*).
   - **Derrota (`defeat`):** Barber (*Adagio para Cordas* com Piano Steinway expressivo e cordas em legato contínuo, sem percussão).
