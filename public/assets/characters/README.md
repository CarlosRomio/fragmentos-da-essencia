# Protagonista

Arquivo de runtime: `fragmentos_adventurer.glb`.

O arquivo contém skin humanoide, 21 joints e os clips `Idle`, `Walk` e `Run`.
Os materiais de túnica, calças, couro e capa agora incluem mapas embutidos no GLB:
base color procedural, normal, metallic-roughness e occlusion. A imagem das
texturas está embutida no próprio GLB; os PNGs-fonte ficam em `art/textures/source/`.

O jogo carrega o modelo por `src/entities/player/PlayerModel.js`, usando o caminho
centralizado em `src/assets/AssetManifest.js`.
