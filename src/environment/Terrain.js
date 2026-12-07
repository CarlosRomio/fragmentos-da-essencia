
import * as THREE from 'three';
import { createTerrainMaterial } from '../materials/TextureLibrary.js';
import { POND, getPondDistance } from './Pond.js';

export function getTerrainHeight(x, z) {
    const height = (
        Math.sin(x * 0.12) * 0.7 +
        Math.cos(z * 0.1) * 0.55 +
        Math.sin((x + z) * 0.07) * 0.3
    );
    const distance = getPondDistance(x, z);
    const basin = POND.waterLevel - 0.85 + Math.pow(Math.min(distance, 1.35), 3) * 0.95;
    const blend = 1 - THREE.MathUtils.smoothstep(distance, 1, 1.35);
    return THREE.MathUtils.lerp(height, basin, blend);
}

export function getTrailWeight(x, z) {
    const northTrail = Math.abs(x - Math.sin(z * 0.12) * 3.2);
    const pondTrail = x > 0 && x < POND.x
        ? Math.abs(z - (x * 0.66 + Math.sin(x * 0.19) * 1.2))
        : Infinity;
    return 1 - THREE.MathUtils.smoothstep(Math.min(northTrail, pondTrail), 0.55, 1.9);
}

export function createTerrain(scene) {
    const geometry = new THREE.PlaneGeometry(
        90,
        90,
        180,
        180
    );

    const positions = geometry.attributes.position;
    const colors = [];
    const grass = new THREE.Color(0x7dbc61);
    const moss = new THREE.Color(0x489e79);
    const meadow = new THREE.Color(0xbad977);
    const path = new THREE.Color(0xc9bb8a);
    const bank = new THREE.Color(0xc3ca9b);
    const floor = new THREE.Color(0x69a69a);
    const color = new THREE.Color();

    for (let i = 0; i < positions.count; i++) {
        const x = positions.getX(i);
        const z = -positions.getY(i);

        positions.setZ(
            i,
            getTerrainHeight(x, z)
        );
        const variation = (Math.sin(x * 0.23 + Math.cos(z * 0.17)) + Math.cos(z * 0.26 - x * 0.08)) * 0.25 + 0.5;
        color.copy(grass).lerp(moss, variation * 0.48);
        color.lerp(meadow, (Math.sin(x * 0.11 - z * 0.15) + 1) * 0.18);
        color.lerp(path, getTrailWeight(x, z) * 0.88);
        const pondDistance = getPondDistance(x, z);
        color.lerp(bank, 1 - THREE.MathUtils.smoothstep(pondDistance, 1.05, 1.45));
        color.lerp(floor, 1 - THREE.MathUtils.smoothstep(pondDistance, 0.55, 1.02));
        colors.push(color.r, color.g, color.b);
    }

    geometry.rotateX(-Math.PI / 2);
    geometry.computeVertexNormals();
    geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));

    const material = createTerrainMaterial();

    const terrain = new THREE.Mesh(
        geometry,
        material
    );

    terrain.receiveShadow = true;

    scene.add(terrain);

    return terrain;
}
