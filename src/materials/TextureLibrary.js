import * as THREE from 'three';
import { ASSET_MANIFEST } from '../assets/AssetManifest.js';

const textureCache = new Map();

function createMeadowTexture() {
    if (textureCache.has('painted-meadow')) return textureCache.get('painted-meadow');
    const size = 512;
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = size;
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Não foi possível criar a textura do prado.');
    const image = context.createImageData(size, size);
    let seed = 93751;
    const random = () => {
        seed = (seed * 16807) % 2147483647;
        return (seed - 1) / 2147483646;
    };
    for (let y = 0; y < size; y++) {
        for (let x = 0; x < size; x++) {
            const u = x / size * Math.PI * 2;
            const v = y / size * Math.PI * 2;
            const pigment = Math.sin(u * 3 + Math.sin(v * 2)) * 5
                + Math.cos(v * 5 - Math.sin(u * 4)) * 4
                + Math.sin(u * 13 + v * 9) * 2
                + random() * 7;
            const offset = (y * size + x) * 4;
            image.data[offset] = 220 + pigment;
            image.data[offset + 1] = 224 + pigment;
            image.data[offset + 2] = 209 + pigment;
            image.data[offset + 3] = 255;
        }
    }
    context.putImageData(image, 0, 0);
    for (let i = 0; i < 5200; i++) {
        const x = random() * size;
        const y = random() * size;
        const length = 2 + random() * 5;
        context.strokeStyle = i % 3 === 0 ? 'rgba(255,255,231,0.28)' : 'rgba(101,119,77,0.12)';
        context.lineWidth = 0.6 + random() * 0.8;
        context.beginPath();
        context.moveTo(x, y);
        context.lineTo(x + 1.5, y - length);
        context.stroke();
    }
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(22, 22);
    texture.anisotropy = 4;
    textureCache.set('painted-meadow', texture);
    return texture;
}

function loadTexture(loader, url, { colorSpace = THREE.NoColorSpace, repeat = [1, 1] } = {}) {
    const key = `${url}|${colorSpace}|${repeat[0]}|${repeat[1]}`;
    if (textureCache.has(key)) return textureCache.get(key);
    const texture = loader.load(url);
    texture.colorSpace = colorSpace;
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(repeat[0], repeat[1]);
    texture.anisotropy = 4;
    textureCache.set(key, texture);
    return texture;
}

export function createTerrainMaterial(loader = new THREE.TextureLoader()) {
    const p = ASSET_MANIFEST.environment.materials;
    return new THREE.MeshStandardMaterial({
        color: 0xffffff,
        map: createMeadowTexture(),
        vertexColors: true,
        normalMap: loadTexture(loader, p.terrainNormal, { repeat: [22, 22] }),
        normalScale: new THREE.Vector2(0.16, 0.16),
        roughnessMap: loadTexture(loader, p.terrainRoughness, { repeat: [22, 22] }),
        roughness: 1,
        metalness: 0
    });
}

export function createStoneMaterial(loader = new THREE.TextureLoader()) {
    const p = ASSET_MANIFEST.environment.materials;
    return new THREE.MeshStandardMaterial({
        color: 0xffffff,
        map: loadTexture(loader, p.stoneBaseColor, { colorSpace: THREE.SRGBColorSpace, repeat: [1.4, 1.4] }),
        normalMap: loadTexture(loader, p.stoneNormal, { repeat: [1.4, 1.4] }),
        normalScale: new THREE.Vector2(0.2, 0.2),
        roughnessMap: loadTexture(loader, p.stoneRoughness, { repeat: [1.4, 1.4] }),
        roughness: 0.94,
        vertexColors: true,
        flatShading: true
    });
}

export function createBarkMaterial({ color = 0xffffff } = {}, loader = new THREE.TextureLoader()) {
    const p = ASSET_MANIFEST.environment.materials;
    const orm = loadTexture(loader, p.barkOrm, { repeat: [1.8, 1.4] });
    return new THREE.MeshStandardMaterial({
        color,
        map: loadTexture(loader, p.barkBaseColor, { colorSpace: THREE.SRGBColorSpace, repeat: [1.8, 1.4] }),
        normalMap: loadTexture(loader, p.barkNormal, { repeat: [1.8, 1.4] }),
        normalScale: new THREE.Vector2(0.38, 0.62),
        aoMap: orm,
        aoMapIntensity: 0.24,
        roughnessMap: orm,
        roughness: 0.96,
        metalness: 0
    });
}
