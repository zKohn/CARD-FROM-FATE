---
name: card-from-fate-ui
description: Padrões oficiais de UI, tipografia, scrollbars, fadas, cartas e design de masmorras do projeto Card From Fate. Consulte ao criar ou editar qualquer tela, modal, carta ou dado do jogo.
---

# Guia de Arquitetura UI & Conteúdo — Card From Fate

## 1. Scrollbars Padronizadas
- Use sempre `overflow-y-auto overflow-x-hidden scrollbar-thin` em containers roláveis.
- Nunca aplique rolagem apenas em sub-listas deixando título e descrição fixos fora da rolagem quando pertencem à mesma seção/aba (ex.: coluna direita de expedições rola título, descrição e lista de andares juntos).
- A aparência (visível com esmaecimento ocioso -> viva ao rolar via `is-scrolling`) é centralizada em `src/index.css`.

## 2. Tipografia Unificada (5 Níveis)
Use as classes globais definidas em `src/index.css` com tamanho mínimo legível em mobile (`>= 11px` para leitura):
- `.ui-title`: Títulos de seções, modais e cards principais.
- `.ui-subtitle`: Subtítulos e cabeçalhos secundários.
- `.ui-body`: Textos descritivos e parágrafos legíveis em qualquer tela.
- `.ui-label`: Rótulos curtos, abas e metadados compactos.
- `.ui-num`: Valores numéricos de dano, vida, contadores e status.

Evite duplicar variações ad-hoc de `text-[9px]` / `text-[10px]` ou badges grandes desnecessários.

## 3. Fadas & Cartas (Arte Vetorial)
- **Fadas (`FairiesBar.tsx`)**: apenas retrato e borda no slot; tooltip ao clicar/passar mouse detalha descrição e bônus acumulado; faixa inferior colada mostra somente o número acumulado; fadas `hidden` recebem filtro dessaturado/prateado; fadas copiadoras exibem o retrato da fada alvo.
- **Cartas (`SuitIcon.tsx`, `CardView.tsx`)**: ícones SVG vetoriais dos 7 naipes (`Fogo`, `Água`, `Terra`, `Ar`, `Luz`, `Sombras`, `Vazio`) + moldura/ornamentos perimetrais sem obstruir o centro da carta.

## 4. Masmorras, Chefes e Missões
- Chefes intermediários = Coroa de Prata; Chefe Final = Coroa de Ouro. Nunca exibir rótulos `LACAIO`, `ELITE` ou `CHEFE`.
- Ao resgatar missão com grimório, disparar `ChestOpeningModal` em `z-[70]`.
- Novos grimórios começam em dificuldades `Fácil` ou superiores (nunca `Iniciante`), respeitando a afinidade elemental da expedição.
