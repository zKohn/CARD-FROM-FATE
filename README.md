# CARD-FROM-FATE

Roguelike Deckbuilder de Poker como você nunca viu. Se torne o mago arcano e salve o mundo humano das ameaças.

## Deploy Automático (GitHub Pages)

Cada `push` na branch `main` executa o workflow [deploy.yml](.github/workflows/deploy.yml) e publica automaticamente em:

- **URL**: https://zkohn.github.io/CARD-FROM-FATE/

> No GitHub, certifique-se de que **Settings → Pages → Build and deployment → Source** esteja configurado como **GitHub Actions**.

## Executar localmente

```bash
npm install
npm run dev
```

## Build e Verificação

```bash
npm run build
npx tsx scripts/verifyFairies.ts
```
