import * as THREE from 'three';
import { ASSET_MANIFEST } from '../assets/AssetManifest.js';

const textureCache = new Map();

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
        map: loadTexture(loader, p.terrainBaseColor, { colorSpace: THREE.SRGBColorSpace, repeat: [5.5, 5.5] }),
        normalMap: loadTexture(loader, p.terrainNormal, { repeat: [5.5, 5.5] }),
        normalScale: new THREE.Vector2(0.34, 0.34),
        roughnessMap: loadTexture(loader, p.terrainRoughness, { repeat: [5.5, 5.5] }),
        roughness: 1,
        metalness: 0
    });
}

export function createStoneMaterial(loader = new THREE.TextureLoader()) {
    const p = ASSET_MANIFEST.environment.materials;
    return new THREE.MeshStandardMaterial({
        color: 0xffffff,
        map: loadTexture(loader, p.stoneBaseColor, { colorSpace: THREE.SRGBColorSpace, repeat: [1.0, 1.0] }),
        normalMap: loadTexture(loader, p.stoneNormal, { repeat: [1.0, 1.0] }),
        normalScale: new THREE.Vector2(0.22, 0.22),
        roughnessMap: loadTexture(loader, p.stoneRoughness, { repeat: [1.0, 1.0] }),
        roughness: 0.94,
        vertexColors: false,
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

export function createMossMaterial(loader = new THREE.TextureLoader()) {
    const p = ASSET_MANIFEST.environment.materials;
    return new THREE.MeshStandardMaterial({
        color: 0xffffff,
        map: loadTexture(loader, p.mossBaseColor, {
            colorSpace: THREE.SRGBColorSpace,
            repeat: [1.0, 1.0]
        }),
        normalMap: loadTexture(loader, p.mossNormal, { repeat: [1.0, 1.0] }),
        normalScale: new THREE.Vector2(0.24, 0.24),
        roughnessMap: loadTexture(loader, p.mossRoughness, { repeat: [1.0, 1.0] }),
        roughness: 1,
        metalness: 0,
        side: THREE.DoubleSide
    });
}
