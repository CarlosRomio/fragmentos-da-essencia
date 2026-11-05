# Fragmentos da Essência — atualização visual do ambiente

Esta atualização parte da versão anterior com colisões e atmosfera mística.

## Novidades
- Iluminação mais intensa e colorida, com preenchimento quente e frio.
- Exposição do renderer ajustada para uma imagem mais luminosa.
- Mais flores e vagalumes na atmosfera.
- Novo jardim místico: cogumelos coloridos, tufos de grama, pedras rúnicas com marcas emissivas e pequenos orbes flutuantes animados.
- Elementos decorativos usam `InstancedMesh` para reduzir draw calls.

## Aplicação
Substitua a pasta `src` pela deste pacote, mantendo os arquivos de configuração do projeto (package.json, vite.config etc.).

## Observação
Os elementos adicionados são decorativos e não possuem colisão. As colisões de árvores e pedras da atualização anterior permanecem. Validação sintática feita com `node --check`; a avaliação visual deve ser feita executando o projeto no navegador.
