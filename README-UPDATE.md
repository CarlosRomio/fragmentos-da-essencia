# Atualização — Produção visual inicial do Vale Esquecido

## Resumo

Esta entrega implementa a primeira camada executável do Plano de Produção Visual. O escopo foi concentrado em organização, materiais, rochas, sub-bosque e primeira fauna. Não representa a conclusão de todas as fases do plano.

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
- O GLB do protagonista recebeu UVs e mapas embutidos para tecido, couro e capa: Base Color, Normal, Metallic-Roughness e AO.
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
- `npm run check:assets`: validou o GLB do protagonista (21 joints, Idle/Walk/Run, materiais texturizados), a árvore ancestral (103 meshes e imagens embutidas), as texturas runtime e a ausência da cópia antiga.
- Reabertura dos dois GLBs com parser independente: sem erro de leitura.
- A compilação `vite build` ainda precisa ser executada no ambiente Windows do projeto. O snapshot recebido contém bindings nativos de Rolldown específicos de Windows, incompatíveis com este ambiente de validação.

## Limitações conhecidas

- A primeira fauna é procedural e usa geometria/estados simples; ainda não é um animal rigged exportado em GLB.
- As rochas são geometrias low-poly geradas no runtime e instanciadas; ainda não são uma biblioteca de arquivos GLB independentes.
- Os materiais do personagem possuem mapas procedurais, mas UVs e distribuição de texels ainda precisam de inspeção visual de perto.
- As texturas e o novo campo de rochas/plantas precisam de avaliação visual no navegador para calibrar repetição, escala e densidade.
- Não foi feita medição de FPS nesta sessão.

## Correção V1.1 — Rochas

- Geometria soldada antes da deformação para impedir fendas entre triângulos.
- UVs esféricos com correção de costura.
- Removida multiplicação de vertex colors azulados; textura mineral clareada e neutralizada.
- Musgo em volumes separados, sem pintar faces aleatórias.
- Densidade reduzida para 36 e separação mínima de 4,15 unidades.
- Adicionado `npm run check:rock-geometry` para validar as cinco malhas.

## Correção das rochas V1.1

A captura da primeira implementação revelou fendas e sombreamento escuro. A geometria agora é soldada antes da deformação, as faces low-poly são geradas depois, as UVs são corrigidas na costura, a textura mineral foi clareada e os tons azulados de vertex color foram removidos. O musgo passou a ser composto por volumes separados. A quantidade foi reduzida para 36 e a separação mínima para 4,15 unidades.

Valide com `npm run check:rock-geometry` e `npm run check:scattering`.

## Rock & Flora Art Pass V1.2

- Pedras agora usam cinco famílias de silhueta de perfil mais baixo: rounded, angular, slab, mound e mossy. A antiga variante alta foi removida.
- Escala geral das rochas reduzida e inclinações laterais limitadas.
- Textura mineral substituída por uma versão mais clara, neutra e com relevo visual mais discreto.
- Manchas de musgo agora usam uma textura própria e são posicionadas em faces superiores da rocha, seguindo a orientação local da superfície.
- Samambaias foram refeitas como frondes compostas com ráquis e pínulas pareadas.
- Arbustos deixaram de ser conjuntos de icosaedros/esferas: agora usam ramos curtos e folhas lanceoladas.
- Troncos caídos preservam a textura PBR de casca.
- `npm run clean:legacy-assets` remove a cópia antiga do protagonista caso ela tenha permanecido após extrair ZIPs sobre a pasta existente.
- `check:rock-geometry` agora valida a variante `mound` e proporções verticais máximas, além de topologia, UVs e normais.

### Validação recomendada
```powershell
npm run clean:legacy-assets
npm run check:assets
npm run check:rock-geometry
npm run check:scattering
npm run build
```


## Collision & Material Fix V1.3

- As antigas pedras dodecaédricas distribuídas por `MysticGarden.js` foram removidas. No lugar delas, o jardim mantém apenas inscrições rúnicas planas no solo, sem volume de obstáculo.
- `FloraField.js` agora retorna colliders cápsula para os troncos caídos; as extremidades e o corpo do tronco bloqueiam a passagem.
- `CollisionRegistry` aceita círculos e cápsulas. `PlayerController` usa `CollisionMath` para testar ambos, preservando o deslizamento por eixo.
- A distribuição de flora agora evita tanto árvores quanto as novas pedras, reduzindo sobreposições entre obstáculos.
- Os mapas Base Color de grama, pedra e musgo foram refeitos em 1024×1024 com ruído orgânico tileable e microdetalhes sutis; os mapas Normal foram otimizados para 512×512 e Roughness mantidos leves. O padrão quadriculado anterior foi removido.
- Reduzida a repetição UV aparente do terreno e das pedras; os materiais de pedra/musgo usam uma escala UV menos repetitiva.

### Validação
```powershell
npm run check:collision
npm run check:assets
npm run check:scattering
npm run check:rock-geometry
npm run build
```

## Environmental Composition V1.4

### Novas raízes expostas
- `Vegetation.js` agora gera 3–5 raízes superficiais por árvore procedural.
- As raízes reutilizam o material PBR de casca, com UV2 para AO.
- Geometria e material são compartilhados em `InstancedMesh`; as raízes não adicionam draw call por árvore.

### Nova flora de chão
- Criado `GroundCover.js`.
- Rosetas com folhas lanceoladas em seis direções.
- Campânulas em pequenos agrupamentos, com variações violeta, azul e rosa.
- Distribuição determinística por clusters de bioma.
- Posicionamento evita spawn, cristal, árvores, rochas e cápsulas dos troncos.
- A flora complementar é decorativa e não adiciona colisores.

### Validação
- Criado `npm run check:environment`.
- Verifica integração do GroundCover, raízes expostas, distribuição agrupada e manutenção das cápsulas dos troncos.
