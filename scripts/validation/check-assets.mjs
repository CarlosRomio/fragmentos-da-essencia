import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

function fail(message) {
    console.error(`✗ ${message}`);
    process.exitCode = 1;
}

function readGlb(relativePath) {
    const fullPath = path.join(root, relativePath);
    if (!fs.existsSync(fullPath)) {
        fail(`Arquivo ausente: ${relativePath}`);
        return null;
    }

    const data = fs.readFileSync(fullPath);
    if (data.length < 20 || data.toString('utf8', 0, 4) !== 'glTF') {
        fail(`Cabeçalho GLB inválido: ${relativePath}`);
        return null;
    }

    const version = data.readUInt32LE(4);
    const declaredLength = data.readUInt32LE(8);
    const jsonLength = data.readUInt32LE(12);
    const jsonType = data.toString('ascii', 16, 20);
    if (version !== 2 || declaredLength !== data.length || jsonType !== 'JSON') {
        fail(`Estrutura GLB 2.0 inválida: ${relativePath}`);
        return null;
    }

    let document;
    try {
        document = JSON.parse(data.toString('utf8', 20, 20 + jsonLength).trim());
    } catch (error) {
        fail(`JSON interno inválido em ${relativePath}: ${error.message}`);
        return null;
    }

    const binHeader = 20 + jsonLength;
    const binLength = data.readUInt32LE(binHeader);
    const binType = data.toString('ascii', binHeader + 4, binHeader + 8);
    const binStart = binHeader + 8;
    if (binType !== 'BIN\u0000' || binStart + binLength > data.length) {
        fail(`Chunk BIN inválido: ${relativePath}`);
        return null;
    }

    const bufferLength = document.buffers?.[0]?.byteLength ?? 0;
    if (bufferLength > binLength || binLength - bufferLength > 3) {
        fail(`Tamanho do buffer inconsistente: ${relativePath}`);
    }

    for (const view of document.bufferViews ?? []) {
        const end = (view.byteOffset ?? 0) + view.byteLength;
        if (end > bufferLength) fail(`BufferView fora do buffer em ${relativePath}`);
    }

    return { document, bytes: data.length };
}

const character = readGlb('public/assets/characters/fragmentos_adventurer.glb');
if (character) {
    const { document, bytes } = character;
    const animations = (document.animations ?? []).map((clip) => clip.name);
    const jointCount = document.skins?.[0]?.joints?.length ?? 0;
    const hasUv = (document.meshes ?? []).some((mesh) =>
        mesh.primitives?.some((primitive) => Boolean(primitive.attributes?.TEXCOORD_0))
    );
    const texturedMaterials = (document.materials ?? []).filter((material) =>
        material.pbrMetallicRoughness?.baseColorTexture
    ).length;

    if (jointCount < 18) fail('Skin do protagonista não contém a hierarquia esperada.');
    for (const clip of ['Idle', 'Walk', 'Run']) {
        if (!animations.includes(clip)) fail(`Clip ausente no protagonista: ${clip}`);
    }
    if (!hasUv || texturedMaterials < 5) fail('Texturas/UVs do protagonista incompletos.');
    console.log(`✓ Protagonista: ${jointCount} joints, clips ${animations.join(', ')}, ${texturedMaterials} materiais texturizados, ${bytes} bytes`);
}

const tree = readGlb('public/assets/environment/ancient_spirit_tree.glb');
if (tree) {
    const { document, bytes } = tree;
    const hasUv = (document.meshes ?? []).some((mesh) =>
        mesh.primitives?.some((primitive) => Boolean(primitive.attributes?.TEXCOORD_0))
    );
    if (!hasUv || (document.images ?? []).length < 3) fail('Mapas PBR da árvore ancestral ausentes.');
    console.log(`✓ Árvore ancestral: ${(document.meshes ?? []).length} meshes, ${(document.images ?? []).length} imagens embutidas, ${bytes} bytes`);
}

const textureFiles = [
    'public/assets/materials/terrain/vale_grass_basecolor.png',
    'public/assets/materials/terrain/vale_grass_normal.png',
    'public/assets/materials/terrain/vale_grass_roughness.png',
    'public/assets/materials/stone/stone_mottled_basecolor.png',
    'public/assets/materials/stone/stone_mottled_normal.png',
    'public/assets/materials/stone/stone_mottled_roughness.png',
    'public/assets/materials/bark/bark_basecolor.png',
    'public/assets/materials/bark/bark_normal.png',
    'public/assets/materials/bark/bark_orm.png',
    'public/assets/materials/moss/moss_basecolor.png',
    'public/assets/materials/moss/moss_normal.png',
    'public/assets/materials/moss/moss_roughness.png'
];
for (const file of textureFiles) {
    if (!fs.existsSync(path.join(root, file))) fail(`Textura ausente: ${file}`);
}

function readPngDimensions(relativePath) {
    const fullPath = path.join(root, relativePath);
    const data = fs.readFileSync(fullPath);
    if (data.length < 24 || data.toString('ascii', 1, 4) !== 'PNG') {
        fail(`PNG inválido: ${relativePath}`);
        return null;
    }
    return { width: data.readUInt32BE(16), height: data.readUInt32BE(20) };
}

for (const file of [
    'public/assets/materials/terrain/vale_grass_basecolor.png',
    'public/assets/materials/stone/stone_mottled_basecolor.png',
    'public/assets/materials/moss/moss_basecolor.png'
]) {
    const size = readPngDimensions(file);
    if (size && (size.width !== 1024 || size.height !== 1024)) {
        fail(`Textura principal deve ter 1024×1024: ${file} (${size.width}×${size.height})`);
    }
}

if (!fs.existsSync(path.join(root, 'src/assets/AssetManifest.js'))) fail('AssetManifest ausente.');
if (fs.existsSync(path.join(root, 'public/assets/environment/fragmentos_adventurer.glb'))) {
    fail('Cópia redundante do protagonista encontrada em assets/environment. Execute npm run clean:legacy-assets para removê-la.');
}

if (process.exitCode) {
    console.error('Validação de assets falhou.');
} else {
    console.log('✓ Inventário de assets consistente.');
}
