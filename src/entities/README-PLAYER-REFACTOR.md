# Refatoração do personagem

Substitua a pasta `player/` atual pela pasta `player/` deste pacote.

## Responsabilidades

- `Player.js`: fachada e ciclo de atualização; mantém `new Player(scene, getTerrainHeight)`, `group`, `update(delta, elapsed, cameraYaw)` e `dispose()`.
- `PlayerModel.js`: materiais, hierarquia e montagem visual do personagem.
- `PlayerController.js`: leitura de teclado, direção, velocidade, rotação e posição no terreno.
- `PlayerAnimation.js`: animação dos pivôs do modelo, sem conhecer teclado ou lógica de deslocamento.
- `geometry/BodyGeometry.js`: tronco e gola.
- `geometry/ClothingGeometry.js`: cinto, fivela e capa.
- `geometry/LimbGeometry.js`: braços, pernas e botas.
- `geometry/HeadGeometry.js`: cabeça e cabelo (mantido do arquivo recebido).
- `ThirdPersonCamera.js`: câmera (mantida sem alterações).

## Observações

- A API pública principal de `Player` foi preservada.
- Os controles e parâmetros atuais foram mantidos: WASD/setas, Shift, velocidade 5, multiplicador de corrida 1.8 e limites X/Z de -43 a 43.
- `dispose()` agora também libera geometrias e materiais do modelo.
- Todos os arquivos JavaScript passaram por `node --check`.
- O pacote não foi executado dentro do jogo; valide movimentação, câmera e renderização no projeto antes de continuar.
