# Pipeline de Assets

1. Criar/gerar a malha de origem em `art/source/`.
2. Validar silhueta e escala.
3. Criar UVs antes de pintar mapas.
4. Criar Base Color (sRGB), Normal, ORM e, se necessário, AO/Emissive.
5. Exportar GLB 2.0 com Y para cima e nomes estáveis.
6. Validar no `npm run check:assets` e em visualizador GLB.
7. Carregar via `AssetManager` ou `GLTFLoader` e registrar caminho em `AssetManifest.js`.
8. Definir collider simplificado em código/metadados.
9. Medir triângulos, draw calls, texturas e sombras no jogo.
10. Documentar limitações e atualizar o plano.

O jogo usa `public/assets/` para arquivos de runtime. Fontes editáveis e PNGs-fonte ficam em `art/`.
