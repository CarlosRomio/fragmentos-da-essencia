# Protagonista

Arquivo de runtime: `fragmentos_adventurer.glb`.

O arquivo contém skin humanoide, 21 joints e os clips `Idle`, `Walk` e `Run`.
A malha tem 657 triângulos, rosto e cabelo facetados, túnica afunilada,
braços prismáticos, botas angulares e capa curta. As normais são planas por
triângulo; os materiais usam cores sólidas, sem texturas ruidosas ou superfícies
arredondadas, para preservar o estilo low poly clássico.

Fonte editável: `scripts/art/build-adventurer.mjs`. Para reconstruir:

```powershell
node scripts\art\build-adventurer.mjs
npm run check:assets
```

O gerador reutiliza o rig e as animações do GLB existente, substitui a malha
e os materiais e grava o resultado no mesmo caminho. A geração é determinística.
Os PNGs de tecido antigos em `art/textures/source/` não são usados por este modelo.

O jogo carrega o modelo por `src/entities/player/PlayerModel.js`, usando o caminho
centralizado em `src/assets/AssetManifest.js`.
