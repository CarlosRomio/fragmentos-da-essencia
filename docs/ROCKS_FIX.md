# Correção das rochas — V1.1

## Sintomas observados
- Faces muito escuras/azuladas.
- Fendas verdes entre triângulos.
- Pedras de silhueta pontiaguda e com sobreposição excessiva.

## Causas corrigidas
1. A geometria original era deformada com ruído por vértice antes de soldar vértices coincidentes. Geometrias low-poly não indexadas repetem vértices nas bordas dos triângulos; deformá-los independentemente criava aberturas reais na superfície.
2. A superfície usava vertex colors azulados e uma textura-base já escura, multiplicando as duas fontes de cor e escurecendo o resultado.
3. A separação de 2,6 unidades permitia que rochas grandes se sobrepusessem visualmente.

## Correções
- Soldar vértices por posição com `mergeVertices` antes da deformação.
- Deformar cada vértice compartilhado uma única vez.
- Só depois converter para faces planas, preservando as arestas fechadas.
- UV esférico com correção de triângulos que cruzam a costura.
- Remover vertex colors geométricos azulados.
- Textura de pedra mais clara e neutra, com normal mais sutil.
- Variação de tonalidade por instância em tons minerais quentes/neutros.
- Musgo separado em pequenos volumes sobre algumas rochas, sem faixas verdes geradas pela pintura de vértices.
- Separação mínima ampliada para 4,15 unidades.
- Quantidade padrão reduzida de 58 para 36 rochas.

## Validação
`npm run check:rock-geometry` testa as cinco variantes: normais finitas, faces não degeneradas, malha fechada e bounds válidos.
