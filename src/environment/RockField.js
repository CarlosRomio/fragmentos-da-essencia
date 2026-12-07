import * as THREE from 'three';
import { createSeededRandom, randomRange, sampleClusteredPositions } from './scattering/ScatterField.js';
import { isInsideExclusionZone } from './scattering/ExclusionZones.js';
import { VALE_BIOME_CLUSTERS } from './biomes/ValeEsquecido.js';
import { createStoneMaterial } from '../materials/TextureLibrary.js';

const VARIANTS = [
    { id: 'boulder', weight: 0.30, scale: [0.75, 1.1, 0.8], collider: 0.72 },
    { id: 'angular', weight: 0.24, scale: [0.82, 0.9, 0.72], collider: 0.68 },
    { id: 'slab', weight: 0.18, scale: [1.2, 0.55, 0.9], collider: 0.82 },
    { id: 'shard', weight: 0.12, scale: [0.62, 1.25, 0.62], collider: 0.62 },
    { id: 'mossy', weight: 0.16, scale: [1.0, 0.72, 1.05], collider: 0.78 }
];

function makeRockGeometry(variant, seed) {
    const random = createSeededRandom(seed);
    const base = variant === 'shard'
        ? new THREE.OctahedronGeometry(1, 1)
        : new THREE.IcosahedronGeometry(1, 1);

    const positions = base.attributes.position;
    const colors = [];
    const v = new THREE.Vector3();

    for (let i = 0; i < positions.count; i++) {
        v.fromBufferAttribute(positions, i);
        // Vértices duplicados na mesma aresta precisam receber a mesma deformação.
        const noise = Math.sin(v.x * 7.3 + v.y * 5.7 + v.z * 9.1 + seed);
        const stretch = Math.cos(v.x * 4.1 - v.y * 8.3 + v.z * 6.7 + seed);
        v.x *= 1 + noise * 0.12;
        v.y *= 1.02 + stretch * 0.12;
        v.z *= 1 - noise * 0.12;

        if (variant === 'slab') {
            v.y *= 0.58;
            v.x *= 1.14;
        } else if (variant === 'shard') {
            v.y *= 1.28;
            v.x *= 0.78;
            v.z *= 0.78;
        } else if (variant === 'angular') {
            v.x *= v.y > 0.25 ? 0.9 : 1.12;
        } else if (variant === 'mossy') {
            v.y *= 0.78;
        }

        // Base um pouco achatada para assentar no terreno sem parecer esfera.
        if (v.y < -0.32) v.y = -0.32 + (v.y + 0.32) * 0.25;
        positions.setXYZ(i, v.x, v.y, v.z);

        const mossMask = variant === 'mossy'
            ? THREE.MathUtils.clamp((v.y + 0.08) * 0.8 + (random() - 0.5) * 0.45, 0, 0.72)
            : THREE.MathUtils.clamp((v.y - 0.58) * 0.35 + (random() - 0.5) * 0.10, 0, 0.18);

        const stone = new THREE.Color().setHSL(
            0.57 + random() * 0.035,
            0.055 + random() * 0.045,
            0.58 + random() * 0.12
        );
        const moss = new THREE.Color().setHSL(0.31 + random() * 0.04, 0.40, 0.34 + random() * 0.08);
        stone.lerp(moss, mossMask);
        colors.push(stone.r, stone.g, stone.b);
    }

    base.computeVertexNormals();
    base.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    base.computeBoundingBox();
    base.computeBoundingSphere();
    base.name = `Rock_${variant}`;
    return base;
}

/**
 * Rochas instanciadas por silhueta. Retorna colliders circulares compatíveis
 * com o PlayerController atual e os metadados de colocação para debug.
 */
export function createRockField(scene, getHeight, {
    treePositions = [],
    existingColliders = [],
    seed = 41027,
    count = 58
} = {}) {
    const random = createSeededRandom(seed);
    const group = new THREE.Group();
    group.name = 'ValeRockField';
    const material = createStoneMaterial();
    const colliders = [];
    const placements = [];
    const clusterPoints = VALE_BIOME_CLUSTERS.map((c) => ({ x: c.x, z: c.z, id: c.id }));

    const positions = sampleClusteredPositions({
        random,
        clusters: clusterPoints,
        count,
        minSeparation: 2.6,
        minRadius: 2.0,
        maxRadius: 10.5,
        bounds: 40,
        accept: (x, z) => {
            if (isInsideExclusionZone(x, z, undefined, 1.0)) return false;
            if (treePositions.some((tree) => Math.hypot(x - tree.x, z - tree.z) < 2.3)) return false;
            if (existingColliders.some((c) => Math.hypot(x - c.x, z - c.z) < c.radius + 0.85)) return false;
            return true;
        }
    });

    const meshes = {};
    for (const variant of VARIANTS) {
        const capacity = positions.length;
        const geometry = makeRockGeometry(variant.id, seed + VARIANTS.indexOf(variant) * 101);
        const mesh = new THREE.InstancedMesh(geometry, material, capacity);
        mesh.name = `Rocks_${variant.id}`;
        mesh.count = 0;
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        meshes[variant.id] = mesh;
        group.add(mesh);
    }

    const d = new THREE.Object3D();
    for (const item of positions) {
        const roll = random();
        let accumulated = 0;
        let variant = VARIANTS[0];
        for (const candidate of VARIANTS) {
            accumulated += candidate.weight;
            if (roll <= accumulated) { variant = candidate; break; }
        }

        const size = randomRange(random, 0.48, 1.42);
        const sx = variant.scale[0] * size * randomRange(random, 0.9, 1.2);
        const sy = variant.scale[1] * size;
        const sz = variant.scale[2] * size * randomRange(random, 0.88, 1.18);
        const geometry = meshes[variant.id].geometry;
        const bottom = geometry.boundingBox.min.y * sy;
        const y = getHeight(item.x, item.z) - bottom + 0.015;

        d.position.set(item.x, y, item.z);
        d.rotation.set(randomRange(random, -0.12, 0.12), random() * Math.PI * 2, randomRange(random, -0.1, 0.1));
        d.scale.set(sx, sy, sz);
        d.updateMatrix();

        const mesh = meshes[variant.id];
        mesh.setMatrixAt(mesh.count, d.matrix);
        const tint = new THREE.Color().setHSL(0.56 + random() * 0.045, 0.035 + random() * 0.06, 0.86 + random() * 0.12);
        mesh.setColorAt(mesh.count, tint);
        mesh.count++;

        const radius = Math.max(sx, sz) * variant.collider;
        colliders.push({ x: item.x, z: item.z, radius });
        placements.push({
            x: item.x,
            z: item.z,
            y,
            variant: variant.id,
            scale: [sx, sy, sz],
            clearance: radius
        });
    }

    for (const mesh of Object.values(meshes)) {
        mesh.instanceMatrix.needsUpdate = true;
        if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    }

    scene.add(group);
    console.info('[RockField] Rochas geradas', {
        count: placements.length,
        variants: Object.fromEntries(VARIANTS.map((v) => [
            v.id,
            placements.filter((p) => p.variant === v.id).length
        ]))
    });

    return { group, meshes, colliders, placements, material };
}
