# Atualização — Produção visual inicial do Vale Esquecido

## Resumo

Esta entrega implementa a primeira camada executável do Plano de Produção Visual. O escopo foi concentrado em organização, materiais, rochas, sub-bosque e primeira fauna. Não representa a conclusão de todas as fases do plano.

## Refinamento do ambiente

- Textura de prado gerada localmente em Canvas, com pequenas pinceladas e normal map discreto; cores por vértice variam entre grama, musgo, trilhas e margem.
- Trilhas ligam a clareira ao brejo. A grama agora usa tufos de lâminas em vez de cones e não ocupa o centro dos caminhos.
- Lago em `(26, 18)` encaixado no relevo, com fundo raso, margem clara, pedras, vitórias-régias e ondulações animadas. Reflexão e refração planares do cenário usam render targets de 512 × 512 e normais de água geradas localmente.
- A mesma definição do lago orienta o terreno e as exclusões de árvores, rochas e plantas, evitando vegetação submersa.
- Colinas distantes, nuvens low poly e copas lilases complementam a paleta do vale.
- Deformação das rochas mantém vértices coincidentes unidos, eliminando as frestas entre faces.
- Bosques mais densos (cerca de 270 árvores instanciadas), copas verdes, turquesa, rosa, lilás e douradas; a distribuição mantém trilhas, fragmentos e lago desobstruídos.
- Protagonista reconstruído no próprio GLB: 657 triângulos, silhueta angular e cores sólidas, preservando o rig de 21 joints e os clips de locomoção. Fonte em `scripts/art/build-adventurer.mjs`.

Para conferir, execute `npm run dev -- --host 127.0.0.1 --port 3000`, siga a trilha para o lado positivo de X/Z e observe os reflexos do lago. A água é estilizada, sem simulação de nado.

## O que entrou

### Organização e carregamento
- Criado `src/assets/AssetManifest.js` para centralizar caminhos de runtime.
- Criado `src/assets/AssetManager.js` com cache de Promises GLTF.
- `PlayerModel.js`, `AncientTree.js` e `Vegetation.js` reutilizam o mesmo carregador/cache; a cópia do protagonista usa `SkeletonUtils.clone` para preservar o asset-fonte.
- Criado `CollisionRegistry.js` para consolidar os colliders circulares do ambiente.
- Removida a cópia redundante `public/assets/environment/fragmentos_adventurer.glb`.
- Removidos READMEs antigos e contraditórios do jogador.

### Rochas
- Criado `RockField.js` com cinco silhuetas: boulder, angular, slab, shard e mossy.
- Geometrias com deformação controlada, vertex colors e material PBR compartilhado.
- Posicionamento em clusters, seed determinística, exclusões e separação mínima.
- Colliders circulares retornados para o PlayerController.
- O bloco antigo de 54 dodecaedros foi removido de `Vegetation.js`.

### Flora
- Criado `FloraField.js`.
- Samambaias com frondes individuais instanciadas.
- Arbustos em massas irregulares.
- Troncos caídos com variação de escala e rotação.
- Distribuição por clusters, com exclusões em torno do spawn, árvores e pontos principais.

### Fauna
- Criado `MothWisp.js` e `WildlifeManager.js`.
- Sete mariposas-lume com asas animadas, voo orbital e fuga quando o jogador se aproxima.
- Brilho obtido por materiais emissivos; sem uma luz pontual por criatura.

### Materiais e texturas
- Terreno agora usa Base Color, Normal e Roughness.
- Rochas usam Base Color, Normal e Roughness mais vertex colors.
- O GLB do protagonista usa agora materiais de cores sólidas e normais planas, substituindo a versão arredondada com mapas de tecido.
- A árvore ancestral recebeu UVs e mapas de casca embutidos.
- PNGs-fonte ficam em `art/textures/source/`.

### Documentação e validação
- Criado `docs/ART_BIBLE.md`.
- Criado `docs/ASSET_PIPELINE.md`.
- Criado `scripts/validation/check-assets.mjs`.
- Adicionado `npm run check:assets`.

## Arquivos principais

- `src/environment/RockField.js`
- `src/environment/FloraField.js`
- `src/entities/wildlife/`
- `src/environment/scattering/`
- `src/environment/biomes/ValeEsquecido.js`
- `src/environment/systems/CollisionRegistry.js`
- `src/assets/`
- `src/materials/TextureLibrary.js`

## Como testar

```powershell
npm run check:assets
npm run dev
```

Depois, percorra as regiões de bosque com WASD e teste se as rochas maiores bloqueiam o movimento. Aproxime-se das mariposas para observar a fuga.

## Validações feitas nesta entrega

- `node --check` em todos os módulos JavaScript: sem erros de sintaxe.
- `npm run check:assets`: valida o GLB do protagonista (21 joints, Idle/Walk/Run, limite de triângulos, normais planas e pesos de skin), a árvore ancestral, as texturas runtime e a ausência da cópia antiga.
- Reabertura dos dois GLBs com parser independente: sem erro de leitura.
- `npm run build` e `npm run check:scattering`: passaram no ambiente Windows.
- Conferência no navegador: floresta, reflexos reais do lago e poses dos clips Idle/Walk/Run do novo protagonista.

## Limitações conhecidas

- A primeira fauna é procedural e usa geometria/estados simples; ainda não é um animal rigged exportado em GLB.
- As rochas são geometrias low-poly geradas no runtime e instanciadas; ainda não são uma biblioteca de arquivos GLB independentes.
- O personagem reutiliza os clips existentes; não há IK de pés ou clip dedicado de pulo.
- Reflexão e refração da água acrescentam duas renderizações quando o lago está visível; a resolução é limitada a 512 × 512.
- Não foi feita medição de FPS nesta sessão.
