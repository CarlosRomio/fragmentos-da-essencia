# Materiais de runtime

As texturas desta pasta são carregadas por `src/materials/TextureLibrary.js`.

- `terrain/`: Base Color, Normal e Roughness do solo.
- `stone/`: Base Color, Normal e Roughness das rochas.
- `bark/`: Base Color, Normal e ORM para troncos/galhos.
- `moss/`: Base Color, Normal e Roughness para manchas de musgo nas rochas.

Base Color usa `SRGBColorSpace`. Normal, Roughness, Metallic e AO usam `NoColorSpace`.
As texturas são tileable e estão em 512 × 512.


## Revisão V1.3
- Grama, pedra e musgo: mapas 1024×1024, com ruído periódico multiescala e repetição UV recalibrada.
- Pedra e musgo: mapas de normal regenerados a partir da estrutura de superfície para relevo mais coerente.
- As texturas são tileable e não usam o antigo padrão quadriculado.


Resoluções da revisão: Base Color 1024×1024; Normal 512×512; Roughness 1024×1024 ou menor conforme a família.
