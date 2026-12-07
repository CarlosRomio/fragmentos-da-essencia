# Fragmentos da Essência
# Plano de Produção Visual e Ambiental — Vale Esquecido

**Documento:** `PLANO_PRODUCAO_VISUAL.md`  
**Versão:** 1.0  
**Base analisada:** snapshot do projeto enviado em 13/11/2026  
**Escopo:** arte 3D, modelos, materiais, texturas, fauna, composição ambiental, integração Three.js e desempenho.

---

## 1. Visão do projeto

O objetivo desta etapa é transformar o Vale Esquecido de um cenário procedural de protótipo em um ambiente de fantasia com identidade visual própria, composição intencional e elementos que pareçam pertencer ao mesmo mundo.

A direção desejada é **fantasia estilizada de alta qualidade**: volumes e silhuetas legíveis, materiais ricos, superfícies com variação, iluminação cinematográfica e cores vivas sem aparência infantil ou excesso de saturação. Não buscamos realismo fotográfico puro. O resultado deve manter uma linguagem artística coerente, com um pouco de exagero nas formas, detalhes mágicos e uma leitura clara durante a exploração em terceira pessoa.

O trabalho será dividido em quatro frentes conectadas:

1. **Biblioteca de assets:** árvores, rochas, flora, ruínas, objetos e pequenas criaturas, com variações planejadas.
2. **Materiais e texturas:** materiais PBR e texturas próprias para o terreno, vegetação, pedras, objetos e protagonista.
3. **Composição ambiental:** distribuição por biomas e pontos de interesse, em vez de espalhar objetos aleatoriamente.
4. **Integração e qualidade:** carregamento, colisões, animação, LOD, instanciamento, testes visuais e orçamento de desempenho.

Este documento é um plano de produção e implementação. Ele não afirma que os assets descritos já foram produzidos.

---

## 2. Diagnóstico da base atual

### 2.1 Tecnologia identificada

A versão enviada utiliza:

- **Three.js:** `^0.187.0`
- **Vite:** `^8.3.5`
- JavaScript com módulos ES.
- `GLTFLoader` para carregar arquivos GLB.
- `AnimationMixer` para reproduzir animações do protagonista.
- `InstancedMesh` para parte da vegetação e dos elementos decorativos.
- `EffectComposer` e passes de pós-processamento em `src/core/PostProcessing.js`.
- `WebGLRenderer`, ACES Filmic Tone Mapping e saída sRGB.

A arquitetura atual já separa `core`, `entities`, `environment` e `utils`. A evolução deve preservar essa separação e acrescentar módulos específicos, sem concentrar toda a lógica em `main.js`.

### 2.2 Estado visual encontrado

| Área | Estado no snapshot | Limitação atual |
|---|---|---|
| Terreno | `Terrain.js`, plano 90 × 90 com altura senoidal | Material de cor sólida, sem camadas de solo ou textura |
| Árvores procedurais | `Vegetation.js`, troncos cilíndricos e copas cônicas | Silhueta repetitiva; apenas uma família visual |
| Pedras | `DodecahedronGeometry` instanciada | Repetição de uma única forma; falta variação de escala, fratura e material |
| Flora | Flores, cogumelos e grama em `MysticAtmosphere.js` e `MysticGarden.js` | Geometrias elementares; falta variedade de folhas, caules, raízes e agrupamentos naturais |
| Elementos mágicos | Cristal central, runas e orbes | Boa base temática, mas sem integração visual com rochas, flora e ruínas |
| Árvore ancestral | `ancient_spirit_tree.glb`, carregada por `AncientTree.js` | Um asset de referência; distribuição e colisão ainda simples |
| Personagem | `fragmentos_adventurer.glb` | Já há skin e clips, mas o visual e os materiais ainda precisam de revisão |
| Texturas | Não foram encontradas imagens de textura nos GLBs analisados | Aparência depende principalmente de fatores de material e geometria |
| Fauna | Não existe sistema de animais | O ambiente ainda não possui vida animal autônoma |
| Distribuição | Aleatoriedade determinística em alguns módulos | Não há sistema unificado de biomas, regras de densidade ou zonas de exclusão |
| Desempenho | `InstancedMesh` e log de estatísticas no loop | Ainda não há orçamento de triângulos, texturas, draw calls ou perfil gráfico |

### 2.3 O que existe no cenário atualmente

A implementação encontrada inclui, aproximadamente:

- 45 árvores procedurais compostas por tronco e três copas cônicas.
- 65 pedras procedurais do mesmo tipo geométrico.
- 72 cogumelos instanciados.
- 520 tufos de grama.
- 18 pedras rúnicas.
- 34 orbes flutuantes.
- 260 flores.
- 145 vagalumes.
- Um cristal central.
- Uma árvore ancestral GLB posicionada em coordenadas fixas.

Essas quantidades são referências do código atual, não metas para a próxima versão.

### 2.4 Estado real do personagem

No arquivo `public/assets/characters/fragmentos_adventurer.glb` do snapshot foi possível confirmar a estrutura glTF:

- Um objeto `skin`.
- 21 joints listados no skin.
- Três clips: `Idle`, `Walk` e `Run`.
- Materiais definidos por fatores PBR.
- Nenhum `image` ou `texture` embutido no arquivo analisado.

Isso significa que a base já evoluiu além do antigo personagem montado diretamente em primitivas. A próxima tarefa é conferir a qualidade dos pesos, a deformação em movimento, a proporção das peças e a aparência dos materiais, além de criar mapas de textura.

Há uma cópia antiga, menor e redundante do personagem em `public/assets/environment/fragmentos_adventurer.glb`. Ela não deve ser usada pelo jogo. A cópia oficial do protagonista deve ficar em `public/assets/characters/`.

### 2.5 Documentação a corrigir

O snapshot contém descrições antigas em `src/entities/README-PLAYER-*.md` e em `public/assets/environment/README.md`. Algumas ainda descrevem o personagem como estático, sem rig, ou orientam a não substituir arquivos que já foram substituídos.

Na primeira etapa do trabalho, esses documentos devem ser atualizados ou removidos. A documentação precisa refletir os arquivos realmente utilizados.

---

## 3. Direção artística

### 3.1 Princípios visuais

A direção de arte deve seguir estes princípios:

- **Silhueta primeiro:** árvores, rochas, plantas e criaturas precisam ser reconhecíveis à distância.
- **Variação controlada:** variações de tamanho, inclinação, cor e forma, mas sem perder a identidade de cada espécie.
- **Materiais com resposta à luz:** madeira, pedra, musgo, tecido, couro, metal e folhas não podem parecer superfícies equivalentes.
- **Cor por função:** verdes e tons terrosos sustentam o mundo natural; ciano, violeta, rosa e dourado marcam fenômenos mágicos.
- **Detalhe em camadas:** forma geral, volumes secundários, textura e pequenos detalhes. Evitar colocar detalhes minúsculos em modelos que serão vistos de longe.
- **Composição intencional:** áreas abertas, agrupamentos, linhas de visão, trilhas e pontos de interesse.
- **Coerência de escala:** personagem, árvores, pedras, cogumelos e portas devem parecer pertencer ao mesmo mundo.

### 3.2 Paleta proposta

| Família | Cores principais | Uso |
|---|---|---|
| Vegetação comum | verde musgo, jade, verde profundo | Árvores, arbustos, grama e samambaias |
| Vegetação úmida | verde azulado, teal, menta | Margens de água, cavernas e regiões sombreadas |
| Vegetação mágica | violeta, rosa suave, azul luminoso | Flores especiais, cogumelos e plantas raras |
| Pedra | cinza quente, ardósia, ocre | Rochas, ruínas e caminhos |
| Madeira | castanho, âmbar, umber | Troncos, raízes, galhos e construções |
| Metais antigos | latão, bronze envelhecido | Fivelas, runas, mecanismos e ornamentos |
| Energia mágica | ciano, azul claro, violeta | Cristais, runas, pequenos seres e efeitos |

A paleta não deve ser aplicada uniformemente. Um bosque comum precisa continuar predominantemente natural para que os elementos mágicos se destaquem.

### 3.3 Linguagem de forma

- Árvores antigas: troncos assimétricos, raízes aparentes, galhos com curvas orgânicas.
- Pinheiros: silhueta vertical, copas em níveis irregulares, galhos visíveis.
- Árvores choronas: copa pendente, ramos longos e folhagem em massas menores.
- Rochas: massas assimétricas, planos de fratura, bases parcialmente enterradas e musgo localizado.
- Flora: folhas com nervuras ou bordas legíveis, variação de inclinação e agrupamentos por espécie.
- Criaturas: proporções expressivas, leitura clara do corpo e movimento perceptível à distância.

---

## 4. Organização definitiva dos assets

A pasta `public/assets` deve conter apenas arquivos prontos para execução. Arquivos editáveis, cenas de autoria e texturas-fonte devem ficar fora da pasta pública.

### 4.1 Estrutura proposta

```text
fragmentos-da-essencia/
│
├── art/
│   ├── source/
│   │   ├── characters/
│   │   ├── creatures/
│   │   ├── environment/
│   │   └── props/
│   ├── textures/
│   │   ├── source/
│   │   └── atlases/
│   └── references/
│
├── public/
│   └── assets/
│       ├── characters/
│       │   └── adventurer/
│       │       ├── adventurer.glb
│       │       └── textures/          # Apenas se não estiverem embutidas
│       ├── creatures/
│       │   ├── moth_wisp/
│       │   └── forest_sprite/
│       ├── environment/
│       │   ├── trees/
│       │   ├── rocks/
│       │   ├── flora/
│       │   ├── ruins/
│       │   ├── crystals/
│       │   └── props/
│       ├── materials/
│       │   ├── terrain/
│       │   ├── foliage/
│       │   └── surface/
│       └── environment-maps/
│
├── src/
│   ├── assets/
│   ├── core/
│   ├── entities/
│   │   ├── player/
│   │   └── wildlife/
│   ├── environment/
│   │   ├── biomes/
│   │   ├── scattering/
│   │   └── systems/
│   ├── materials/
│   ├── ui/
│   └── utils/
│
├── scripts/
│   ├── assets/
│   ├── validation/
│   └── optimization/
│
├── docs/
│
├── PLANO_PRODUCAO_VISUAL.md
├── package.json
└── index.html
```

### 4.2 Regras de organização

1. Um asset tem um único arquivo oficial em runtime. Não manter cópias do personagem na pasta de ambiente.
2. O nome do arquivo deve indicar a família e a variação: `tree_broadleaf_01.glb`, `rock_boulder_moss_02.glb`, `flora_fern_large_01.glb`.
3. Modelos com animação ficam em `characters/` ou `creatures/`, nunca misturados com objetos estáticos.
4. Fontes editáveis (`.blend`, imagens em resolução de trabalho e arquivos de autoria) ficam em `art/source/`.
5. A pasta `public/assets/` recebe somente a exportação otimizada que o jogo realmente carrega.
6. Cada família de assets deve ter um `README.md` com escala, origem, orientação, colisão sugerida, materiais, LODs e limitações.
7. O caminho oficial de cada modelo deve ser registrado em um manifesto, para evitar strings de caminhos espalhadas por diversos módulos.

### 4.3 Manifesto de assets

Criar `src/assets/AssetManifest.js` com IDs estáveis:

```js
export const ASSET_MANIFEST = {
    characters: {
        adventurer: '/assets/characters/adventurer/adventurer.glb'
    },
    environment: {
        ancientTree: '/assets/environment/trees/tree_ancient_01.glb',
        rocks: {
            boulder: '/assets/environment/rocks/rock_boulder_01.glb'
        }
    },
    creatures: {
        mothWisp: '/assets/creatures/moth_wisp/moth_wisp.glb'
    }
};
```

O exemplo é a forma futura do manifesto. Os caminhos só devem ser adicionados quando os arquivos correspondentes existirem.

Criar também um `AssetManager` para centralizar `GLTFLoader`, progresso, cache, tratamento de erro e liberação de recursos. Não criar uma abstração excessivamente genérica: ela deve resolver as necessidades reais do projeto.

---

## 5. Pipeline de criação de modelos 3D

A produção não deve depender de modelagem manual feita pelo usuário. A criação dos modelos pode ser conduzida por scripts de geração de geometria, scripts Python para Blender e composição procedural. Quando um modelo for muito orgânico ou complexo, pode ser necessário usar uma ferramenta de geração 3D como ponto de partida, mas o resultado deve sempre passar por inspeção, correção e otimização antes de entrar no jogo.

### 5.1 Fluxo de produção

1. Definir função do asset, escala, silhueta, paleta e distância típica de visualização.
2. Produzir o modelo de origem.
3. Criar UVs quando houver texturas.
4. Criar materiais e mapas necessários.
5. Criar colisão simplificada ou metadados de colisão.
6. Criar LODs quando o objeto justificar.
7. Exportar em GLB.
8. Abrir o GLB novamente em um visualizador independente.
9. Carregar no projeto com `GLTFLoader`.
10. Verificar escala, eixos, materiais, sombras, clipping e desempenho.
11. Registrar o arquivo e seus dados no manifesto.

### 5.2 Padrões de exportação

- Formato de runtime: **glTF 2.0 / GLB**.
- Eixo vertical: Y.
- Unidades de trabalho consistentes com o mundo do jogo.
- Origem no ponto lógico do objeto (base do tronco, centro da criatura, base da pedra).
- Transformações aplicadas antes da exportação, salvo quando houver motivo técnico para mantê-las.
- Normais corretas e UVs sem sobreposição indesejada.
- Até quatro influências ósseas por vértice como padrão prático de compatibilidade.
- Nomes estáveis para meshes, bones e animações.
- Animações nomeadas de forma previsível: `Idle`, `Walk`, `Run`, `Fly`, `Perch`, `Flee`, etc.

O glTF suporta meshes, materiais PBR, skins, hierarquias de nodes e animações. O Blender possui exportação glTF com suporte a malhas, materiais, texturas, armatures, skinning e animações. Ver referências no final.

### 5.3 Procedural versus modelado

Usar geração procedural quando:
- o objeto for repetido muitas vezes;
- variação de escala, rotação e forma for suficiente;
- a silhueta puder ser obtida com custo geométrico baixo;
- for necessário gerar campos extensos de objetos.

Usar modelos autorais/GLB quando:
- a silhueta for importante;
- o objeto for um marco visual;
- houver animação;
- o asset for visto de perto;
- a identidade visual depender de detalhes próprios.

A melhor solução é híbrida: poucos modelos de alta qualidade, complementados por variações de instância e elementos procedurais.

---

## 6. Biblioteca de assets — backlog de produção

Os pacotes abaixo formam a primeira biblioteca de produção. Cada pacote deve ser finalizado e integrado antes de aumentar indiscriminadamente a quantidade de objetos.

### Pacote A — Pedras, rochas e geologia

**Objetivo:** substituir a repetição de dodecaedros por rochas com silhuetas e superfícies variadas.

Modelos prioritários:

| ID | Asset | Função visual |
|---|---|---|
| RCK-01 | Pedra pequena irregular | Preencher bordas de caminhos e raízes |
| RCK-02 | Rocha arredondada média | Compor grupos de pedras |
| RCK-03 | Boulder angular | Marco visual e obstáculo |
| RCK-04 | Laje fraturada | Caminhos e ruínas |
| RCK-05 | Rocha com musgo | Transição entre pedra e vegetação |
| RCK-06 | Rocha estratificada | Regiões de encosta |
| RCK-07 | Fragmentos menores | Decoração de base |
| RCK-08 | Pedra rúnica | Elemento interativo/mágico |

Critérios:
- Pelo menos 4 silhuetas realmente diferentes.
- Variação por escala, rotação, tonalidade e desgaste.
- Musgo em áreas coerentes com umidade e sombra.
- Colisor simples por família, preferencialmente esfera, cápsula ou caixa orientada.
- Rochas pequenas podem ser instanciadas; rochas maiores e rúnicas devem ser objetos individuais.
- A malha visual não será usada automaticamente como colisor complexo.

### Pacote B — Flora e vegetação baixa

**Objetivo:** criar densidade e variedade na escala próxima ao jogador.

Modelos prioritários:

| ID | Asset | Distribuição |
|---|---|---|
| FLR-01 | Tufos de grama em 3 silhuetas | Clareiras e bordas |
| FLR-02 | Samambaia pequena | Áreas úmidas e sombra |
| FLR-03 | Samambaia grande | Base de árvores e rochas |
| FLR-04 | Planta de folhas largas | Agrupamentos no bosque |
| FLR-05 | Trepadeira/raiz rasteira | Troncos, ruínas e pedras |
| FLR-06 | Flores campestres | Clareiras e caminhos |
| FLR-07 | Flor luminosa | Pontos mágicos |
| FLR-08 | Cogumelo pequeno | Madeira caída e regiões úmidas |
| FLR-09 | Cogumelo gigante | Ponto de interesse |
| FLR-10 | Arbusto baixo | Transição entre grama e árvores |
| FLR-11 | Moita de bagas | Detalhe visual e futura coleta |
| FLR-12 | Raízes expostas | Bases de árvores antigas |

A flora deve ser distribuída em grupos de espécie. Não colocar uma samambaia isolada em cada posição aleatória. Um agrupamento deve combinar uma espécie dominante, algumas espécies secundárias e espaços vazios.

### Pacote C — Árvores

**Objetivo:** aumentar a diversidade de silhuetas e construir áreas de floresta com identidade.

Famílias prioritárias:

1. **Pinheiro alto:** tronco relativamente reto e copas em níveis irregulares.
2. **Árvore de copa larga:** tronco ramificado e copa volumosa.
3. **Salgueiro fantástico:** galhos pendentes e folhagem em fios/massas.
4. **Árvore ancestral:** tronco monumental, raízes expostas e copa assimétrica.
5. **Árvore espiritual:** folhagem teal ou azul-esverdeada, detalhes luminosos discretos.

Para cada família:
- Criar ao menos duas variações de silhueta.
- Gerar variação adicional por escala, yaw, inclinação leve e tonalidade.
- Produzir LOD0, LOD1 e billboard/impostor apenas quando a distância e a densidade justificarem.
- Compartilhar materiais e atlases quando possível.
- Definir colisor de tronco separado da copa.

A árvore ancestral existente deve ser mantida como referência de escala e qualidade, mas revisada visualmente e otimizada antes de ser duplicada em grande quantidade.

### Pacote D — Objetos ambientais e pontos de interesse

- Troncos caídos.
- Galhos quebrados.
- Tocos e raízes.
- Ninhos.
- Pedras empilhadas.
- Pequenos altares.
- Arcos e colunas de ruínas.
- Restos de caminhos de pedra.
- Lanternas e totens.
- Cristais menores integrados a rochas.
- Pontes simples e passagens naturais.

Estes elementos devem contar a história ambiental do local. Uma ruína não deve aparecer apenas como decoração: deve sugerir que algo existia ali.

### Pacote E — Pequenas criaturas

**Objetivo:** dar vida ao ambiente sem criar um sistema de fauna excessivamente complexo na primeira entrega.

Primeira criatura recomendada: **Mariposa-lume**.

Características:
- Corpo pequeno e silhueta legível.
- Asas coloridas com emissão sutil.
- Movimento de voo com trajetórias orgânicas.
- Aproximação de flores luminosas.
- Pouso em troncos ou pedras.
- Reação de fuga quando o jogador se aproxima demais.

Clips planejados:
- `Idle` ou `Perch`: repouso/pousada.
- `Fly`: voo normal.
- `Flee`: saída rápida.
- `Land`: pouso, se necessário.

Segunda criatura, após validar a primeira: **espírito-raposa** ou outro pequeno animal terrestre com presença mais rara. Ele deve ter:
- `Idle`, `Walk`, `Run` e `Flee`.
- Rota de patrulha curta.
- Estados de observar, caminhar, investigar e fugir.
- Distância de ativação para não simular todos os animais longe do jogador.

Não criar dezenas de animais de uma vez. Um único ser bem integrado, com animação e comportamento convincentes, é melhor do que muitos objetos estáticos parecidos com animais.

### Pacote F — Personagem principal

O protagonista será tratado como asset-herói, com prioridade de qualidade maior que objetos de fundo.

Revisões previstas:
- Refinar cabeça, cabelo, mãos, botas e proporções.
- Melhorar continuidade visual entre mangas, luvas/bracers e mãos.
- Melhorar túnica, barra e cintura para reduzir aparência de peças sobrepostas.
- Rever capa para que tenha volume, espessura visual e movimento coerente.
- Revisar pesos de skinning em ombros, cotovelos, quadril e joelhos.
- Revisar pose de repouso e amplitude de caminhada/corrida.
- Criar UVs organizadas.
- Aplicar texturas próprias e detalhes de material.
- Testar o personagem com a iluminação real do jogo, não somente em visualizador neutro.

Animações futuras:
- `Idle` com respiração, transferência de peso e pequenos movimentos de cabeça.
- `Walk` com contato dos pés e balanço de braços.
- `Run` com passada mais ampla e inclinação do tronco.
- `Turn_Left` e `Turn_Right` ou blending direcional quando necessário.
- `Start` e `Stop` se as transições secas continuarem aparentes.
- `Jump` apenas quando houver mecânica de salto.

A movimentação do controlador continua separada do movimento do esqueleto. O personagem usa deslocamento de raiz pelo controlador e animações in-place, a menos que haja uma decisão explícita de adotar root motion.

---

## 7. Materiais e texturas

### 7.1 Objetivo

O personagem e o cenário hoje dependem muito de cores sólidas. O objetivo é introduzir variação de superfície sem cair no erro de usar texturas enormes para objetos minúsculos.

O padrão de material será PBR, usando o conjunto metallic-roughness do glTF.

### 7.2 Mapas planejados

| Mapa | Conteúdo | Espaço de cor |
|---|---|---|
| Base Color / Albedo | Cor e pigmento da superfície | sRGB |
| Normal | Pequenos relevos e direção de superfície | Dados lineares / sem conversão sRGB |
| Roughness | Micro-rugosidade | Dados lineares |
| Metallic | Propriedade metálica | Dados lineares |
| AO | Oclusão local | Dados lineares |
| Emissive | Áreas que emitem luz | sRGB para a cor de emissão |

Em muitos materiais, `Roughness`, `Metallic` e `AO` podem ser empacotados em uma textura ORM, desde que o pipeline e a exportação mantenham os canais corretos. No fluxo metallic-roughness do glTF, o canal G armazena roughness e B armazena metallic; a textura de oclusão possui especificação própria. Conferir a configuração final de cada material antes da exportação.

### 7.3 Texturas do protagonista

Materiais prioritários:

**Túnica**
- Base color azul com variação sutil entre painéis.
- Normal de tecido discreta, sem aparência de ruído.
- Roughness relativamente alta.
- Costuras, bordas, dobras e pequenas marcas de uso.

**Calças**
- Azul-carvão ou grafite.
- Tecido mais fechado e rugosidade alta.
- Costuras discretas em regiões de articulação.

**Couro**
- Base castanha com variação de tonalidade.
- Normal muito sutil de grão.
- Roughness variável.
- Bordas desgastadas em cinto, bolsas, braceletes e botas.

**Metal**
- Latão/bronze envelhecido.
- Metallic alto, mas não necessariamente 1 em toda a superfície.
- Roughness média com desgaste.
- Pequenos detalhes gravados.

**Capa**
- Vermelho-vinho.
- Tecido mais pesado.
- Forro com tonalidade diferente.
- Normal e roughness específicas.
- Bordas e costuras.

**Pele, rosto e cabelo**
- Pele sem brilho plástico.
- Variação cromática muito sutil.
- Cabelo com massas bem separadas e highlights discretos.
- Evitar microtextura exagerada em escala de rosto.

### 7.4 Texturas do ambiente

Primeiro conjunto de materiais:

- `terrain_grass`: grama/solo de clareira.
- `terrain_dirt`: terra úmida.
- `terrain_stone`: solo rochoso.
- `stone_mossy`: pedra com musgo.
- `bark_broadleaf`: casca de árvore larga.
- `bark_ancient`: casca antiga com fissuras.
- `leaf_jade`: folhas verdes.
- `leaf_teal`: folhas azul-esverdeadas.
- `mushroom_cap`: superfície dos cogumelos.
- `wood_dead`: madeira morta e troncos caídos.

O terreno deve combinar camadas por inclinação, altura, máscara procedural ou vertex colors. A transição deve ser gradual; não criar fronteiras duras entre texturas.

### 7.5 Resoluções iniciais

Valores de partida, sujeitos a medição:

| Tipo | Resolução inicial |
|---|---:|
| Protagonista — Base Color | 2048² |
| Protagonista — Normal | 2048² |
| Protagonista — ORM | 2048² |
| Criatura pequena | 1024² |
| Árvore principal | 1024² por atlas |
| Rochas e props repetidos | 512²–1024² por atlas |
| Flora pequena instanciada | Atlas 512²–1024² |
| Terreno tiling | 1024² por camada |

Uma textura 2048 × 2048 RGBA ocupa aproximadamente 16 MiB sem mipmaps e cerca de 21 MiB com uma cadeia completa de mipmaps, antes de considerar o formato de compressão em GPU. Múltiplos mapas 2K para muitos objetos podem consumir memória rapidamente.

Regras:
- Não usar 4K por padrão.
- Texturas pequenas devem usar atlas quando isso reduzir materiais e draw calls.
- Texturas tiling precisam ter bordas sem emenda.
- Texturas de cor são sRGB; normal, roughness, metalness e AO não são texturas sRGB.
- Avaliar KTX2/Basis para compressão de textura em GPU após validar o pipeline básico.
- Usar mapas de normal somente quando realmente melhorarem a leitura do material.

### 7.6 Textura versus vertex colors

Usar vertex colors para:
- pequenas variações de cor em rochas;
- tingimento de folhas;
- variação de solo;
- irregularidade visual em modelos repetidos.

Usar texturas para:
- protagonista;
- objetos vistos de perto;
- superfícies com padrão reconhecível;
- detalhes de tecido, couro, pedra e casca.

A combinação dos dois é desejável.

---

## 8. Construção dos biomas e composição do Vale

O cenário não deve ser distribuído com uma única função aleatória. Criar zonas com regras explícitas.

### 8.1 Regiões propostas

1. **Clareira inicial:** espaço de leitura, orientação e movimentação; baixa densidade de obstáculos.
2. **Bosque de copa larga:** árvores de troncos grossos, raízes, samambaias e pedras cobertas de musgo.
3. **Bosque de pinheiros:** troncos verticais, chão mais aberto e folhagem em camadas.
4. **Vale úmido:** flora de folhas largas, cogumelos, pequenas poças e materiais mais escuros.
5. **Clareira mágica:** cristais, flores luminosas, orbes e mariposas-lume.
6. **Ruínas antigas:** pedras trabalhadas, colunas quebradas, trepadeiras e inscrições.
7. **Margem de água:** quando a água for implementada, vegetação específica, rochas lisas e elementos refletidos.

### 8.2 Regras de distribuição

Cada bioma deve definir:
- espécies permitidas;
- densidade por unidade de área;
- escala mínima e máxima;
- probabilidade de agrupamento;
- distância mínima entre árvores grandes;
- exclusões para clareiras e caminhos;
- faixa de inclinação do terreno;
- elementos raros;
- tipos de colisão;
- cores dominantes.

A distribuição deve utilizar seed estável. A mesma seed deve produzir o mesmo cenário, facilitando depuração, colisões e comparação de desempenho.

### 8.3 Pontos de interesse

Planejar ao menos três pontos de interesse além do cristal central:

- pequena ruína parcialmente tomada por raízes;
- agrupamento de cristais em uma encosta;
- árvore ancestral em uma clareira secundária.

Cada ponto deve possuir uma composição própria de assets, não apenas um único modelo isolado.

---

## 9. Sistema técnico de distribuição, colisão e interação

### 9.1 Separação entre asset e instância

O arquivo GLB define o modelo de origem. O sistema de distribuição define:
- posição;
- rotação;
- escala;
- variação de material;
- LOD;
- collider;
- categoria ambiental.

Isso permite reutilizar um mesmo asset em muitos lugares sem duplicar seus dados de origem.

### 9.2 Instanciamento

Usar `InstancedMesh` para famílias que compartilham geometria e material:
- grama;
- flores;
- pequenas pedras;
- folhas/arbustos;
- cogumelos pequenos;
- cristais decorativos simples.

Para modelos GLB com múltiplas meshes, considerar:
- instanciar cada primitiva compatível separadamente;
- consolidar meshes por material na etapa de exportação;
- ou manter objetos individuais para assets raros.

Não usar instanciamento a qualquer custo: um objeto interativo, animado ou com materiais únicos pode ser melhor como `Object3D` independente.

### 9.3 Colisões

Criar um formato de collider por família:
- árvore: cilindro/cápsula ao redor do tronco;
- boulder: esfera ou caixa orientada;
- ruína: caixas simplificadas por peça;
- cogumelo grande: esfera ou cápsula;
- flora pequena: sem colisão;
- criatura: colisão dinâmica apenas se fizer parte de uma interação.

Não derivar colisões diretamente da malha renderizada, exceto em testes ou objetos excepcionais.

A distribuição deve retornar objetos e colliders juntos, por exemplo:

```js
{
    objects: [...],
    colliders: [
        { type: 'circle', x, z, radius },
        { type: 'box', x, z, halfWidth, halfDepth, rotationY }
    ]
}
```

A estrutura acima é uma proposta. Deve ser compatibilizada com o `PlayerController` atual, que hoje consulta colliders circulares por `x`, `z` e `radius`.

### 9.4 Zonas de exclusão

Criar uma API para áreas onde nada deve nascer:
- ponto inicial;
- cristal central;
- área de interação;
- caminhos;
- locais de câmera ou cenas roteirizadas.

Isso evita árvores, rochas e cogumelos bloqueando o personagem ou escondendo pontos importantes.

---

## 10. Sistema de fauna

### 10.1 Arquitetura

Criar:

```text
src/entities/wildlife/
├── WildlifeManager.js
├── WildlifeAgent.js
├── states/
│   ├── IdleState.js
│   ├── WanderState.js
│   ├── PerchState.js
│   └── FleeState.js
└── species/
    └── MothWisp.js
```

Responsabilidades:
- `WildlifeManager`: cria, ativa e desativa criaturas por distância/bioma.
- `WildlifeAgent`: atualiza estado, posição, orientação e animação.
- Estados: controlam comportamento de forma simples e previsível.
- Espécie: registra modelo, clips, parâmetros de movimento, escala e preferências ambientais.

### 10.2 Comportamento da mariposa-lume

Máquina de estados inicial:

```text
PERCHED
   │ jogador próximo ou tempo de repouso concluído
   ▼
TAKEOFF
   ▼
FLYING
   ├── ponto luminoso próximo → APPROACH
   ├── local de pouso → LANDING
   └── jogador muito próximo → FLEE
                                │
                                ▼
                             FLYING
```

A primeira versão pode simplificar estados, mas a transição deve ser determinística e visualmente legível.

### 10.3 Limites de simulação

- Simular somente criaturas próximas do jogador.
- Criaturas distantes podem ficar paradas ou ser representadas por versões simplificadas.
- Evitar uma `PointLight` por criatura. O brilho deve vir principalmente de material emissivo; poucas luzes reais podem iluminar pontos de interesse.
- Atualizar animação e comportamento com `delta` e limitar a carga por frame.
- Usar seed para posicionamento e trajetórias iniciais reproduzíveis.

---

## 11. Evolução do protagonista e animação

O personagem tem prioridade de qualidade porque permanece visível durante toda a exploração.

### Etapa de revisão do modelo

1. Verificar pose de repouso, orientação e escala no jogo.
2. Criar uma captura frontal, lateral e traseira para avaliar silhueta.
3. Corrigir interseções de malha entre túnica, calças, botas e acessórios.
4. Rever a cabeça e o cabelo para reduzir o aspecto fragmentado.
5. Melhorar capa e forro.
6. Validar pesos de skinning em poses extremas.
7. Criar UVs e texturas.
8. Reexportar GLB e conferir no `GLTFLoader`.

### Etapa de animação

- Revisar `Idle`, `Walk` e `Run` com foco em contato dos pés.
- O pé apoiado deve permanecer visualmente estável durante a fase de contato.
- O balanço dos braços deve acompanhar as pernas em contrafase.
- O tronco deve ter compressão/elevação sutil e rotação de quadril/peito coerente.
- A cabeça deve estabilizar parcialmente o movimento do tronco.
- A capa deve reagir com atraso, amplitude menor que o corpo e sem atravessar pernas/tronco.
- Crossfades precisam ser testados em mudanças rápidas de direção e velocidade.
- O deslocamento do personagem continua controlado por `PlayerController`; não misturar root motion com deslocamento do controlador sem uma decisão arquitetural.

### Critérios de aceitação do protagonista

- Sem buracos visíveis nas articulações.
- Sem membros destacados ou interpenetração grave em poses de caminhada/corrida.
- Pés sem deslizamento evidente durante a fase de apoio.
- Transição Idle → Walk → Run → Walk → Idle sem salto de pose.
- Capa não atravessa o corpo em movimentos normais.
- Texturas legíveis na distância usual da câmera.
- Modelo não deve parecer um conjunto de primitivas desconectadas.

---

## 12. Iluminação, atmosfera e materiais

A iluminação atual já possui sol direcional, luz hemisférica, preenchimento frio, névoa, luzes locais e pós-processamento. A prioridade é fazer os novos materiais responderem corretamente à iluminação, não simplesmente aumentar intensidades.

Plano:
1. Definir uma referência de exposição e balanço de cor.
2. Criar materiais de teste para tecido, couro, metal, casca, pedra, musgo e folhas.
3. Conferir esses materiais sob sol direto e sombra.
4. Adicionar environment map/HDRI quando a cena estiver preparada para recebê-lo.
5. Ajustar bloom para fontes realmente emissivas.
6. Melhorar contato de objetos com o terreno e oclusão em bases.
7. Introduzir variação de luz por região.
8. Evitar dezenas de luzes locais dinâmicas. Usar emissive para pequenos objetos e poucas luzes reais para pontos importantes.
9. Adicionar iluminação volumétrica somente após medir o custo e avaliar soluções compatíveis com WebGL.

Não usar bloom para tentar compensar materiais sem textura ou iluminação mal calibrada.

---

## 13. Desempenho e orçamento técnico

### 13.1 Perfil de referência

O projeto deve continuar adequado a uma GPU intermediária/modesta. O perfil final precisa ser medido no equipamento real, em uma resolução definida, não presumido a partir da contagem de polígonos.

Metas provisórias para começar a medir:
- 1080p como resolução de referência.
- Objetivo de 60 FPS em áreas comuns.
- Queda controlada em áreas densas; investigar qualquer queda sustentada abaixo de 45 FPS.
- Tempo de carregamento e memória de textura registrados separadamente.
- Qualidade ajustável por preset.

Esses números são critérios de trabalho, não uma garantia de desempenho.

### 13.2 Orçamento inicial por asset

Valores indicativos para orientar a produção e revisar após medições:

| Categoria | LOD0 indicativo |
|---|---:|
| Personagem principal | 20k–40k triângulos |
| Criatura pequena | 3k–10k triângulos |
| Árvore hero | 8k–25k triângulos |
| Árvore comum | 3k–12k triângulos |
| Boulder grande | 1k–5k triângulos |
| Rocha pequena | 100–1.5k triângulos |
| Planta individual | 100–1k triângulos |
| Prop simples | 300–3k triângulos |

O número deve ser reduzido quando a silhueta não justificar o custo. LOD0 não deve ser usado em toda a distância de visão.

### 13.3 Regras de desempenho

- Instanciar objetos repetidos.
- Compartilhar geometria e materiais.
- Reduzir quantidade de materiais por modelo.
- Evitar transparência em grandes superfícies.
- Preferir alpha clipping controlado em folhas quando adequado.
- Configurar LOD por distância para árvores e rochas grandes.
- Não forçar `frustumCulled = false` sem justificativa.
- Desativar sombras para objetos pequenos que não contribuem visualmente.
- Evitar luzes pontuais em grande quantidade.
- Atualizar apenas instâncias que realmente se movem.
- Evitar alocação de `Vector3`, matrizes e arrays a cada frame em sistemas densos.
- Liberar geometrias, materiais, texturas e actions ao descarregar assets.

### 13.4 Texturas e compressão

Primeiro garantir a qualidade de textura no fluxo sem compressão avançada. Depois avaliar:
- KTX2/Basis para texturas comprimidas em GPU.
- Meshopt para geometria/animacões, se a redução de transferência justificar.
- Draco apenas quando adequado e com decoder configurado.

Compressão reduz tamanho de transferência; não deve ser tratada como solução automática de FPS. A decodificação e a memória final de GPU precisam ser medidas.

### 13.5 Presets

Planejar três presets:
- **Equilibrado:** densidade média, sombras moderadas e texturas reduzidas.
- **Alto:** assets completos, sombras melhores e maior distância de LOD.
- **Performance:** densidade menor, distância de vegetação curta, sombras simplificadas e pós-processamento reduzido.

A lógica deve vir de uma configuração central, não de condicionais espalhadas pelos módulos.

---

## 14. Arquitetura de código planejada

A estrutura a seguir deve ser criada gradualmente, conforme os módulos forem implementados.

```text
src/
├── assets/
│   ├── AssetManifest.js
│   ├── AssetManager.js
│   └── AssetMetadata.js
│
├── core/
│   ├── Camera.js
│   ├── Renderer.js
│   ├── Scene.js
│   ├── PostProcessing.js
│   └── GraphicsSettings.js
│
├── entities/
│   ├── player/
│   │   ├── Player.js
│   │   ├── PlayerModel.js
│   │   ├── PlayerAnimation.js
│   │   └── PlayerController.js
│   └── wildlife/
│       ├── WildlifeManager.js
│       ├── WildlifeAgent.js
│       └── species/
│
├── environment/
│   ├── biomes/
│   │   ├── BiomeConfig.js
│   │   └── ValeEsquecido.js
│   ├── scattering/
│   │   ├── ScatterField.js
│   │   ├── PlacementRules.js
│   │   └── ExclusionZones.js
│   ├── systems/
│   │   ├── CollisionRegistry.js
│   │   └── EnvironmentLOD.js
│   ├── Terrain.js
│   ├── Vegetation.js
│   ├── RockField.js
│   ├── FloraField.js
│   ├── AncientTree.js
│   ├── Crystal.js
│   └── MysticGarden.js
│
├── materials/
│   ├── MaterialLibrary.js
│   └── TextureLibrary.js
│
└── utils/
    └── AnimationLoop.js
```

### Responsabilidades

- `AssetManager`: carrega GLBs, faz cache, reporta progresso e erros.
- `AssetManifest`: mantém caminhos oficiais de assets.
- `AssetMetadata`: escala, categoria, LOD e colisor sugerido.
- `BiomeConfig`: espécies, densidades, cores, regras de distribuição e exclusões.
- `ScatterField`: gera posições com seed estável.
- `CollisionRegistry`: registra colliders de forma centralizada.
- `EnvironmentLOD`: controla nível de detalhe por distância.
- `MaterialLibrary`: configura materiais compartilhados.
- `TextureLibrary`: carrega texturas com espaço de cor e parâmetros corretos.

Não criar todos esses arquivos de uma vez. Criar apenas quando existir uma implementação concreta que precise deles.

---

## 15. Plano de execução por fases

### Fase 0 — Higiene e baseline

**Objetivo:** deixar o estado atual confiável antes de acrescentar mais conteúdo.

Tarefas:
- Atualizar READMEs de personagem e assets.
- Remover a cópia antiga `public/assets/environment/fragmentos_adventurer.glb` após confirmar que não há referência de código para ela.
- Confirmar que o protagonista usa somente `public/assets/characters/fragmentos_adventurer.glb`.
- Conferir `skin`, clips, materiais e mensagens de erro de carregamento.
- Criar um inventário de assets.
- Registrar FPS, draw calls, triângulos, geometrias e texturas em uma área de cenário representativa.
- Corrigir warnings e erros de console.

**Saída:** snapshot técnico documentado e reprodutível.

**Gate:** `npm run build` e execução no navegador sem erro de carregamento dos assets principais.

### Fase 1 — Art bible e padrão de assets

**Objetivo:** impedir que cada novo modelo tenha uma direção visual diferente.

Tarefas:
- Fixar paleta.
- Definir escala e eixos.
- Definir nomes de materiais e arquivos.
- Definir limites iniciais de triângulos e texturas.
- Definir checklist de exportação GLB.
- Criar uma cena de validação de assets com luz neutra e luz do jogo.

**Saída:** `docs/ART_BIBLE.md` e checklist de exportação.

**Gate:** árvore, rocha e personagem aprovados lado a lado na mesma cena de validação.

### Fase 2 — Pacote de rochas

**Objetivo:** eliminar a repetição visual das pedras atuais.

Tarefas:
- Produzir 4–6 silhuetas de rocha.
- Criar variações de musgo e fratura.
- Produzir versões pequenas/médias/grandes.
- Criar colliders simples.
- Implementar agrupamentos e zonas de exclusão.
- Substituir gradualmente as pedras dodecaédricas.

**Saída:** biblioteca `environment/rocks/` e módulo `RockField.js`.

**Gate:** pedras não repetem padrões perceptíveis a curta distância; colisões não bloqueiam caminhos.

### Fase 3 — Pacote de flora

**Objetivo:** melhorar a leitura do chão e a densidade do ambiente.

Tarefas:
- Criar samambaias, folhas largas, arbustos, grama em tufos, flores e cogumelos.
- Criar atlas/material compartilhado para as espécies que permitirem.
- Implementar distribuição por agrupamento.
- Definir quais espécies recebem vento/oscilações.
- Substituir partes de `MysticGarden.js` e `MysticAtmosphere.js` por módulos mais específicos.

**Saída:** biblioteca `environment/flora/`, `FloraField.js`.

**Gate:** o terreno apresenta variedade sem excesso de objetos repetidos ou custo excessivo.

### Fase 4 — Revisão das árvores

**Objetivo:** criar uma floresta com diferentes silhuetas.

Tarefas:
- Criar pinheiro refinado, árvore de copa larga, salgueiro e árvore espiritual.
- Revisar a árvore ancestral existente.
- Gerar variações de escala e cor.
- Criar LOD para árvores comuns.
- Criar regra de distribuição por bioma.
- Integrar colisores de tronco.
- Reequilibrar a quantidade atual de árvores.

**Saída:** biblioteca `environment/trees/` e `BiomeConfig.js`.

**Gate:** vista de longe mostra massas e alturas variadas; vista próxima não revela repetição óbvia.

### Fase 5 — Materiais e terreno

**Objetivo:** substituir superfícies de cor sólida por materiais com profundidade.

Tarefas:
- Criar materiais de grama/solo, terra, pedra, musgo, casca e folha.
- Criar mapas de normal e roughness onde agregarem valor.
- Criar textura tiling do terreno.
- Misturar camadas com vertex colors ou máscara.
- Revisar exposição e saturação sob a iluminação do jogo.
- Adicionar compressão KTX2 somente após medição.

**Saída:** biblioteca de materiais e texturas PBR.

**Gate:** materiais distinguíveis sem depender apenas da cor; texturas sem emendas visíveis e sem uso desnecessário de memória.

### Fase 6 — Revisão do protagonista

**Objetivo:** elevar o asset de maior exposição visual.

Tarefas:
- Corrigir proporções e interseções.
- Revisar cabeça, cabelo, mãos, botas, túnica e capa.
- Criar UVs e mapas de textura.
- Revisar skin weights em poses extremas.
- Ajustar clips Idle/Walk/Run.
- Melhorar contato dos pés e movimento da capa.
- Comparar o personagem com a paleta do ambiente.

**Saída:** nova versão de `adventurer.glb`, materiais e documentação.

**Gate:** protagonista aprovado em cena de teste e no mundo com luz diurna, sombra e bloom.

### Fase 7 — Primeira criatura viva

**Objetivo:** introduzir fauna sem criar complexidade desnecessária.

Tarefas:
- Modelar mariposa-lume.
- Criar rig e clips.
- Implementar `WildlifeManager`.
- Criar estados de voo, pouso e fuga.
- Limitar simulação à região próxima do jogador.
- Integrar com flores e árvores.

**Saída:** primeira espécie de fauna funcional.

**Gate:** comportamento legível, sem animação quebrada e sem custo contínuo excessivo.

### Fase 8 — Composição do Vale Esquecido

**Objetivo:** converter a biblioteca de assets em um lugar explorável.

Tarefas:
- Definir clareira inicial.
- Criar zonas de floresta.
- Distribuir pontos de interesse.
- Criar ruínas e agrupamentos de cristais.
- Adicionar troncos caídos, raízes e caminhos.
- Criar transições entre áreas.
- Revisar obstáculos e linhas de visão da câmera.

**Saída:** primeira composição ambiental completa.

**Gate:** o jogador consegue navegar, identificar pontos de interesse e diferenciar regiões.

### Fase 9 — Polimento e desempenho

**Objetivo:** consolidar qualidade e estabilidade.

Tarefas:
- Criar presets gráficos.
- Ajustar LOD e distância de vegetação.
- Revisar sombras e pós-processamento.
- Otimizar GLBs e texturas.
- Testar carregamento a frio e recarga.
- Conferir vazamentos de recursos ao descarregar objetos.
- Criar relatório de desempenho por região.

**Saída:** versão visual consolidada do Vale Esquecido.

**Gate:** qualidade consistente, erros de console resolvidos e desempenho dentro do alvo medido.

---

## 16. Critérios de qualidade e validação

Todo asset novo deve passar por um checklist antes de ser integrado.

### Geometria
- [ ] A silhueta é legível na escala de jogo.
- [ ] Normais e faces estão corretas.
- [ ] Não há peças duplicadas ou escondidas sem necessidade.
- [ ] A origem está no local esperado.
- [ ] A escala está documentada.
- [ ] O número de triângulos é apropriado para a distância de visualização.

### Materiais e texturas
- [ ] Base color configurado como sRGB.
- [ ] Normal, roughness, metallic e AO tratados como dados.
- [ ] Materiais respondem bem ao sol e à sombra.
- [ ] Não há brilho plástico indesejado.
- [ ] Texturas não apresentam emendas.
- [ ] Resoluções são justificadas.
- [ ] O asset não cria materiais quase idênticos desnecessariamente.

### Rig e animação
- [ ] Skin contém a hierarquia correta.
- [ ] Pesos não causam deformações graves.
- [ ] Clips possuem nomes estáveis.
- [ ] Idle, Walk e Run são distintos.
- [ ] Crossfades são suaves.
- [ ] Pés não deslizam excessivamente.
- [ ] Capa/partes secundárias não atravessam o corpo.

### Integração
- [ ] GLB abre em visualizador independente.
- [ ] GLTFLoader carrega sem erro.
- [ ] Sombras funcionam.
- [ ] Colliders estão documentados.
- [ ] Não há referência a um caminho antigo.
- [ ] O asset é registrado no manifesto.
- [ ] Existe fallback de carregamento ou erro legível.

### Desempenho
- [ ] Triângulos registrados.
- [ ] Draw calls registrados.
- [ ] Memória de texturas estimada/medida.
- [ ] LOD ou instancing considerado.
- [ ] Sombras avaliadas.
- [ ] Sem atualização por frame de objetos que não precisam dela.

---

## 17. Métricas para comparar versões

A cada fase, guardar uma captura de tela da mesma posição de câmera e um pequeno registro com:

| Métrica | Como acompanhar |
|---|---|
| FPS médio | Estatística do loop e/ou ferramenta de profiling |
| Draw calls | `renderer.info.render.calls` |
| Triângulos | `renderer.info.render.triangles` |
| Geometrias | `renderer.info.memory.geometries` |
| Texturas | `renderer.info.memory.textures` |
| Peso dos GLBs | Tamanho dos arquivos |
| Tempo de carregamento | `LoadingManager`/`Performance API` |
| Colisões incorretas | Testes manuais em pontos marcados |
| Qualidade das animações | Capturas de Idle/Walk/Run e transições |
| Densidade visual | Captura da mesma área e distância |

Uma atualização visual não será considerada melhor apenas porque possui mais objetos. Ela precisa melhorar composição, variedade, leitura e atmosfera sem introduzir degradação desproporcional.

---

## 18. Primeira sequência prática recomendada

A ordem recomendada para começar a executar o plano é:

1. **Limpeza do inventário e documentação:** corrigir o README antigo, eliminar a cópia redundante do personagem e confirmar os caminhos oficiais.
2. **Pacote de rochas:** produzir algumas formas fortes e substituir as pedras repetidas.
3. **Pacote de flora:** samambaias, folhas largas, arbustos e cogumelos com materiais compartilhados.
4. **Árvores:** adicionar novas silhuetas e reorganizar distribuição em bosques.
5. **Textura do terreno:** melhorar a base visual do cenário.
6. **Personagem:** refinar modelo e criar texturas PBR.
7. **Mariposa-lume:** primeira criatura com comportamento simples.
8. **Ruínas e pontos de interesse:** construir locais que incentivem exploração.

Essa sequência melhora primeiro o ambiente inteiro e, em seguida, eleva os elementos de maior proximidade/interação.

---

## 19. Riscos e decisões a evitar

| Risco | Consequência | Direção preventiva |
|---|---|---|
| Gerar muitos modelos sem art bible | Assets com aparência inconsistente | Validar cada família na mesma cena |
| Usar apenas primitivas para objetos hero | Repetição visual e silhuetas pobres | Usar modelos GLB para elementos importantes |
| Texturas 2K/4K em tudo | Consumo excessivo de VRAM | Reservar alta resolução ao protagonista e objetos próximos |
| Muitas luzes pontuais | Custo alto por frame | Emissive para pequenos brilhos e poucas luzes reais |
| Instanciar meshes incompatíveis | Complexidade e draw calls maiores | Agrupar por geometria/material |
| Colisão baseada na malha visual | Física instável e cara | Colliders simples e separados |
| Aleatoriedade sem regra | Cenário caótico | Biomas, seeds e zonas de exclusão |
| Animação improvisada sem validar weights | Interseções e deformações | Testar poses e corrigir skin weights na origem |
| Otimizar antes de medir | Complexidade sem benefício comprovado | Registrar baseline antes e depois |
| Reescrever tudo de uma vez | Perda de sistemas funcionais | Substituição incremental por família |

---

## 20. Referências técnicas

As referências abaixo fundamentam as decisões de formato, animação, materiais, cor e otimização. São documentação técnica externa; os dados específicos sobre o estado atual do projeto vêm da inspeção do snapshot enviado.

### Three.js
- [GLTFLoader](https://threejs.org/docs/pages/GLTFLoader.html) — carregamento de assets glTF 2.0 e extensões suportadas.
- [Animation System](https://threejs.org/manual/pages/animation-system.html) — clips, keyframe tracks, mixer, actions e crossfades.
- [AnimationMixer](https://threejs.org/docs/pages/AnimationMixer.html) — controle e atualização de animações.
- [Color Management](https://threejs.org/manual/pages/color-management.html) — sRGB, Linear-sRGB e classificação de texturas por função.
- [Textures](https://threejs.org/manual/pages/textures.html) — memória e custo de texturas.
- [InstancedMesh](https://threejs.org/docs/pages/InstancedMesh.html) — renderização instanciada para reduzir draw calls.
- [KTX2Loader](https://threejs.org/docs/pages/KTX2Loader.html) — carregamento e transcodificação de texturas KTX2/Basis.

### glTF e materiais PBR
- [Khronos glTF 2.0 Specification](https://registry.khronos.org/glTF/specs/2.0/glTF-2.0.html) — geometria, nós, materiais, skins, animações e texturas.
- [Khronos: Physically Based Rendering in glTF](https://www.khronos.org/gltf/pbr) — modelo metallic-roughness e parâmetros PBR.
- [Blender: glTF 2.0 Export](https://docs.blender.org/manual/en/4.2/addons/import_export/scene_gltf2.html) — exportação de meshes, materiais, texturas, armatures, skinning e animações.

### Otimização de assets
- [glTF Transform CLI](https://gltf-transform.dev/cli) — inspeção, redimensionamento e compressão de assets.
- [glTF Transform: Meshopt](https://gltf-transform.dev/modules/functions/functions/meshopt) — otimização/compressão de geometria, morph targets e dados de animação.

---

## 21. Estado do documento

Este plano é a referência de produção para a próxima evolução visual do Vale Esquecido.

**Não considerar concluído** nenhum pacote apenas por ter sido modelado/exportado. Cada entrega precisa estar carregada no jogo, testada sob a iluminação real, com colisão e desempenho revisados quando aplicável.

**Próximo marco recomendado:** Fase 0 concluída e Pacote A — Pedras/Rochas iniciado. A partir daí, seguir a sequência da seção 18, registrando os resultados e atualizando este documento conforme as decisões de produção mudarem.


---

## Registro de implementação — 13/11/2026

A primeira entrega de implementação foi aplicada sobre o snapshot recebido. O plano continua ativo; os itens abaixo distinguem o que foi implementado do que ainda precisa de validação ou produção adicional.

### Entregue nesta etapa

- **Fase 0 — Organização (parcial):** manifesto de assets, cache GLTF, registro de colisores, remoção da cópia antiga do protagonista e correção dos READMEs contraditórios. A baseline de FPS ainda não foi medida.
- **Fase 1 — Padrão artístico (inicial):** criada `docs/ART_BIBLE.md` com paleta, materiais, escalas, critérios e orçamentos de referência.
- **Fase 2 — Rochas (primeira versão):** cinco silhuetas instanciadas, vertex colors, material PBR de pedra, distribuição por clusters e colliders.
- **Fase 3 — Flora (primeira versão):** samambaias, arbustos e troncos caídos instanciados em clusters.
- **Fase 4 — Árvores (parcial):** quatro famílias procedurais existentes foram preservadas; o GLB da árvore ancestral recebeu mapas PBR de casca. LODs e revisão de silhuetas ainda pendentes.
- **Fase 5 — Materiais (parcial):** terreno e pedras usam Base Color/Normal/Roughness; protagonista recebeu mapas embutidos de tecido, couro e capa; árvore ancestral recebeu mapas de casca. O restante das famílias ainda precisa de materiais próprios.
- **Fase 6 — Protagonista (parcial):** mapas PBR foram adicionados ao GLB já rigged. Revisão visual de proporções, UVs, skin weights, contato dos pés e capa ainda pendente.
- **Fase 7 — Fauna (protótipo inicial):** mariposas-lume com asas animadas, voo orbital e fuga por proximidade.
- **Fase 8 — Composição (parcial):** regiões-bioma e clusters foram introduzidos para distribuição de rochas e flora; pontos de interesse e caminhos narrativos ainda pendentes.
- **Fase 9 — Polimento (não iniciada):** falta perfil de FPS/memória, presets gráficos, LODs e validação visual em hardware de referência.

### Verificações executadas

- Sintaxe dos módulos JavaScript: sem erros em `node --check`.
- `npm run check:assets`: validou os GLBs, skin/animações do protagonista, mapas embutidos, texturas runtime e caminhos básicos.
- Os GLBs foram reabertos por um parser independente sem erro estrutural.

### Próximos gates

1. Executar `npm run check:assets`, `npm run build` e abrir o jogo no navegador Windows.
2. Revisar visualmente as rochas e plantas, ajustar tamanho/densidade/posição e conferir colisões.
3. Observar as mariposas em proximidade do jogador e ajustar amplitude/velocidade do voo.
4. Conferir os mapas do protagonista e da árvore sob a iluminação real do jogo.
5. Medir FPS, draw calls e memória antes de aumentar a densidade.

**Complemento da entrega:** a textura de casca também foi conectada aos troncos/galhos procedurais e aos troncos caídos. O protagonista agora carrega por `AssetManager` e é clonado com `SkeletonUtils.clone`, sem alterar a cena GLTF armazenada no cache.


### Correção visual das rochas — 13/11/2026

A primeira captura da implementação mostrou rochas com fendas verdes, superfícies excessivamente escuras e sobreposição. A causa técnica principal foi a deformação aleatória de vértices duplicados em geometria low-poly não indexada: cada face deslocava seus próprios vértices de borda e abria descontinuidades reais na superfície.

A correção:
- solda os vértices por posição antes da deformação;
- aplica a deformação uma única vez por vértice compartilhado;
- converte a geometria em faces planas somente depois da deformação;
- cria UVs com correção da costura esférica;
- remove vertex colors azulados multiplicados pela textura escura;
- clareia e neutraliza a textura de pedra;
- usa pequenos volumes de musgo separados da superfície mineral;
- reduz a quantidade inicial de rochas para 36 e eleva a distância mínima para 4,15 unidades.

Foi criado `npm run check:rock-geometry`, que verifica as cinco variantes quanto a normais finitas, UVs, faces não degeneradas e arestas fechadas. A distribuição foi atualizada e validada com seed fixa. A inspeção visual final ainda precisa ser feita no navegador do projeto.

### Complemento de qualidade — Rock & Flora Art Pass V1.2

- A variante vertical `tall` foi removida da biblioteca de rochas e substituída por uma formação `mound` de perfil baixo.
- A faixa de escala foi reduzida e a variação de inclinação limitada para evitar rochas que competem em altura com o protagonista.
- A deformação por vértice continua sendo aplicada após soldagem e antes da separação de faces.
- O material de pedra recebeu uma textura mineral mais clara e neutra; o material normal foi suavizado.
- Musgo recebeu mapas próprios de Base Color, Normal e Roughness e é projetado sobre faces superiores, alinhado à normal da superfície.
- Samambaias agora usam frondes compostas com pínulas; arbustos usam folhas lanceoladas e ramos visíveis em vez de massas esféricas.
- Adicionado comando explícito para remover a cópia legada do protagonista que pode sobreviver à extração de um ZIP sobre uma pasta não limpa.

Esta revisão ainda requer inspeção visual no jogo e ajuste fino da densidade/escala no hardware de referência.


### Correção de obstáculos e revisão de texturas — 13/11/2026

- Removidas as antigas pedras rúnicas elevadas de `MysticGarden.js`, que não tinham collider e podiam obstruir/ocultar o protagonista. Foram substituídas por inscrições planas no solo.
- Introduzido suporte a collider cápsula em XZ para troncos caídos; o `PlayerController` agora testa distância ponto-segmento combinada com o raio do jogador.
- `CollisionRegistry` preserva os tipos circle/capsule; `main.js` registra os colliders da flora.
- A distribuição da flora evita as posições de rochas existentes para reduzir interseções físicas/visuais.
- Mapas Base Color de terreno, pedra e musgo foram refeitos em 1024×1024 com ruído periódico multiescala orgânico e microdetalhes sutis; mapas Normal foram otimizados em 512×512 e mapas Roughness mantidos leves. Os mapas Base Color/Normal/Roughness foram substituídos e a repetição UV foi recalibrada.
- A validação `check:collision` cobre colisões círculo/cápsula e impede a regressão das antigas pedras dodecaédricas.

A inspeção de renderização no navegador e o ajuste fino de raio dos colliders continuam dependentes de teste no jogo.

### Registro de implementação — Environmental Composition V1.4 (13/11/2026)

**Fase 3 — Flora (avanço):**
- Adicionado `GroundCover.js` com rosetas de folhas lanceoladas e campânulas em agrupamentos.
- Distribuição usa seeds estáveis, clusters dos biomas e exclusão de árvores, rochas, troncos e áreas principais.
- A nova camada é decorativa, sem colisores próprios, para preservar a circulação.

**Fase 4 — Árvores (avanço):**
- `Vegetation.js` agora gera raízes superficiais expostas para cada árvore procedural.
- Raízes usam geometria e material compartilhados via `InstancedMesh`, preservando o custo de draw calls.
- O material reaproveita a textura PBR de casca.

**Composição:**
- `main.js` integra `createGroundCover` depois dos sistemas de árvores, pedras e flora.
- Foi adicionado `npm run check:environment` para conferir a integração das raízes, da flora complementar, das regras de colocação e da permanência das cápsulas de colisão dos troncos.

**Pendente:** inspecionar visualmente tamanho e densidade das novas plantas; calibrar raízes em espécies específicas; produzir versões GLB autorais para plantas hero; criar LODs e medir FPS/draw calls no navegador.
