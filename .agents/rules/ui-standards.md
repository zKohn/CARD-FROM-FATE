---
trigger: always_on
---

# Regras Absolutas de UI e Conteúdo — Card From Fate

1. **Barras de rolagem (Scrollbars)**:
   - Sempre usar a classe `.scrollbar-thin` padronizada no projeto.
   - Sempre visíveis, porém com efeito de esmaecimento quando ociosas e opacidade total durante a rolagem (classe `is-scrolling` controlada globalmente) ou hover.
   - Sempre **apenas verticais** (`overflow-y-auto overflow-x-hidden`), aplicadas sobre **toda a seção vertical** (incluindo cabeçalhos/títulos internos daquela coluna/aba, nunca recortando apenas a lista inferior).

2. **Escala tipográfica padronizada (sem textos ilegíveis ou blocos gigantes)**:
   - Reutilizar exclusivamente as 5 classes utilitárias de `src/index.css`: `.ui-title`, `.ui-subtitle`, `.ui-body`, `.ui-label`, `.ui-num`.
   - Proibido usar tamanhos microscópicos (`text-[8px]`, `text-[9px]`, `text-[10px]`) para texto de leitura em celulares pequenos ou criar botões/badges de status exagerados (`VER`, `LIVRE`, `EQUIP`, `70`, `LACAIO`, `ELITE`, `CHEFE`).

3. **Arte própria sem emojis nos naipes**:
   - Não usar emojis Unicode para representar naipes ou elementos de cartas; usar `SuitIcon` (`src/components/SuitIcon.tsx`) e detalhes vetoriais de borda/canto (`SuitCardFrame`) que deixam o centro da carta limpo.

4. **Fadas minimalistas na barra**:
   - Cartas de fadas em combate exibem apenas imagem + borda (sem texto dentro do card).
   - Acúmulos numéricos vão colados abaixo do card com cor do status (somente o número/multiplicador).
   - Fadas copiadoras exibem o retrato da fada copiada; fadas `hidden` exibem acabamento prateado/dessaturado distinto sem precisar de hover.

5. **Masmorras, Chefes e Recompensas**:
   - Chefes de andar usam apenas ícone de coroa (prata para intermediário, ouro para chefe final); nunca usar textos `LACAIO`, `ELITE` ou `CHEFE`.
   - Expedições não exibem XP; XP e grimórios vêm de Missões.
   - **Missões para ganhar Grimórios:** devem ser **exclusivamente** missões de **vencer expedições** (`clear-*`), nunca missões de *Sem Fadas* (`no-fairies-*`), *Velocidade Arcana* (`low-hands-*`) ou restrições secundárias (garantido em tempo de compilação pela tipagem `Record<\`clear-${string}\`, string>` em `src/data/missions.ts`).
   - Todo grimório obtido abre a tela/animação de conquista (`ChestOpeningModal`).
   - Observadores habitam exclusivamente andares superiores como chefes; toda expedição possui ao menos 2 dificuldades com textos coesos; novos grimórios iniciam na dificuldade Fácil e seguem o tema elemental (Sombras/Luz/Vazio).
