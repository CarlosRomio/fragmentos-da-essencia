# Assets — Fragmentos da Essência

Todos os arquivos servidos em runtime ficam nesta pasta. As fontes editáveis e texturas originais ficam em `art/`.

```text
public/assets/
├── characters/
│   └── fragmentos_adventurer.glb
├── environment/
│   └── ancient_spirit_tree.glb
└── materials/
    ├── terrain/
    │   ├── vale_grass_basecolor.png
    │   ├── vale_grass_normal.png
    │   └── vale_grass_roughness.png
    ├── stone/
    │   ├── stone_mottled_basecolor.png
    │   ├── stone_mottled_normal.png
    │   └── stone_mottled_roughness.png
    ├── bark/
    │   ├── bark_basecolor.png
    │   ├── bark_normal.png
    │   └── bark_orm.png
    └── moss/
        ├── moss_basecolor.png
        ├── moss_normal.png
        └── moss_roughness.png
```

Os caminhos de runtime são centralizados em `src/assets/AssetManifest.js`.
GLBs são carregados por `AssetManager`/`GLTFLoader`. Texturas de cor usam sRGB;
normal, roughness, metallic e AO são dados lineares.
