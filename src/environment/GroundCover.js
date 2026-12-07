import * as THREE from 'three';
import { createSeededRandom, randomRange, sampleClusteredPositions } from './scattering/ScatterField.js';
import { isInsideExclusionZone } from './scattering/ExclusionZones.js';
import { VALE_BIOME_CLUSTERS } from './biomes/ValeEsquecido.js';

function pointSegmentDistanceSquared(px, pz, ax, az, bx, bz) {
    const abx = bx - ax;
    const abz = bz - az;
    const lengthSq = abx * abx + abz * abz;
    if (lengthSq < 1e-8) return (px - ax) ** 2 + (pz - az) ** 2;
    const t = THREE.MathUtils.clamp(((px - ax) * abx + (pz - az) * abz) / lengthSq, 0, 1);
    const dx = px - (ax + abx * t);
    const dz = pz - (az + abz * t);
    return dx * dx + dz * dz;
}

function nearCollider(x, z, collider, padding = 0) {
    const radius = (collider.radius ?? 0) + padding;
    if (collider.type === 'capsule') {
        return pointSegmentDistanceSquared(x, z, collider.a.x, collider.a.z, collider.b.x, collider.b.z) < radius * radius;
    }
    return Math.hypot(x - collider.x, z - collider.z) < radius;
}

function createLanceLeafGeometry() {
    const rows = 8;
    const positions = [];
    const indices = [];
    const widths = [0.012, 0.065, 0.12, 0.16, 0.15, 0.11, 0.055, 0.002];

    for (let row = 0; row < rows; row++) {
        const t = row / (rows - 1);
        const width = widths[row];
        const y = t * 1.0;
        const z = -0.08 * t * t;
        positions.push(-width, y, z);
        positions.push(0, y + 0.022 * Math.sin(t * Math.PI), z + 0.026);
        positions.push(width, y, z);
    }

    for (let row = 0; row < rows - 1; row++) {
        const a = row * 3;
        const b = a + 3;
        indices.push(a, a + 1, b, a + 1, b + 1, b);
        indices.push(a + 1, a + 2, b + 1, a + 2, b + 2, b + 1);
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geometry.setIndex(indices);
    geometry.computeVertexNormals();
    geometry.computeBoundingBox();
    geometry.computeBoundingSphere();
    return geometry;
}

function createBluebellGeometry() {
    const sections = 9;
    const rings = [
        { y: -0.17, radius: 0.085 },
        { y: -0.125, radius: 0.078 },
        { y: -0.065, radius: 0.052 },
        { y: -0.012, radius: 0.028 },
        { y: 0.0, radius: 0.018 }
    ];
    const positions = [];
    const indices = [];

    for (const ring of rings) {
        for (let i = 0; i < sections; i++) {
            const angle = i / sections * Math.PI * 2;
            const ripple = ring.y < -0.10 ? 1 + 0.08 * Math.cos(angle * 5) : 1;
            positions.push(
                Math.cos(angle) * ring.radius * ripple,
                ring.y,
                Math.sin(angle) * ring.radius * ripple
            );
        }
    }

    for (let row = 0; row < rings.length - 1; row++) {
        for (let i = 0; i < sections; i++) {
            const a = row * sections + i;
            const b = row * sections + (i + 1) % sections;
            const c = (row + 1) * sections + (i + 1) % sections;
            const d = (row + 1) * sections + i;
            indices.push(a, b, d, b, c, d);
        }
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geometry.setIndex(indices);
    geometry.computeVertexNormals();
    geometry.computeBoundingBox();
    geometry.computeBoundingSphere();
    return geometry;
}

/**
 * Flora complementar de baixa altura. Cria rosetas de folhas largas e
 * pequenos agrupamentos de campânulas. Não gera colisores: os elementos são
 * decorativos e ficam afastados das áreas físicas de obstáculos/circulação.
 */
export function createGroundCover(scene, getHeight, {
    seed = 72193,
    leafPatchCount = 34,
    bluebellPatchCount = 30,
    treePositions = [],
    colliders = []
} = {}) {
    const random = createSeededRandom(seed);
    const group = new THREE.Group();
    group.name = 'ValeGroundCover';
    const dummy = new THREE.Object3D();
    const occupied = [];

    const canPlace = (x, z, padding = 0.4) => {
        if (isInsideExclusionZone(x, z, undefined, padding)) return false;
        if (treePositions.some((tree) => Math.hypot(x - tree.x, z - tree.z) < 2.0 + padding)) return false;
        if (colliders.some((collider) => nearCollider(x, z, collider, 0.9 + padding))) return false;
        if (occupied.some((item) => Math.hypot(x - item.x, z - item.z) < item.radius + 0.9)) return false;
        return true;
    };

    const leafPatches = sampleClusteredPositions({
        random,
        clusters: VALE_BIOME_CLUSTERS,
        count: leafPatchCount,
        minSeparation: 2.7,
        minRadius: 1.1,
        maxRadius: 8.5,
        bounds: 40,
        accept: (x, z) => canPlace(x, z, 0.3)
    });

    const leafGeometry = createLanceLeafGeometry();
    const leafMaterial = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        roughness: 0.9,
        side: THREE.DoubleSide
    });
    const leavesPerPatch = 6;
    const leafInstances = new THREE.InstancedMesh(
        leafGeometry,
        leafMaterial,
        Math.max(1, leafPatches.length * leavesPerPatch)
    );
    leafInstances.name = 'BroadleafGroundRosettes';
    leafInstances.castShadow = false;
    leafInstances.receiveShadow = true;

    const leafColors = [0x477b4a, 0x5b9452, 0x77a85e, 0x3f826b, 0x91ad67, 0x4d8f7a];
    let leafIndex = 0;

    for (const patch of leafPatches) {
        const y = getHeight(patch.x, patch.z);
        const scale = randomRange(random, 0.52, 0.9);
        occupied.push({ x: patch.x, z: patch.z, radius: scale * 0.72 });

        for (let i = 0; i < leavesPerPatch; i++) {
            const angle = i / leavesPerPatch * Math.PI * 2 + randomRange(random, -0.24, 0.24);
            const lean = randomRange(random, 0.38, 0.72);
            const bladeScale = scale * randomRange(random, 0.72, 1.18);

            dummy.position.set(
                patch.x + Math.cos(angle) * 0.06 * scale,
                y + 0.025,
                patch.z + Math.sin(angle) * 0.06 * scale
            );
            dummy.rotation.set(-0.10, angle, lean);
            dummy.scale.set(bladeScale * 0.82, bladeScale, bladeScale);
            dummy.updateMatrix();

            leafInstances.setMatrixAt(leafIndex, dummy.matrix);
            leafInstances.setColorAt(
                leafIndex,
                new THREE.Color(leafColors[Math.floor(random() * leafColors.length)])
            );
            leafIndex++;
        }
    }

    leafInstances.count = leafIndex;
    leafInstances.instanceMatrix.needsUpdate = true;
    if (leafInstances.instanceColor) leafInstances.instanceColor.needsUpdate = true;
    group.add(leafInstances);

    // Campânulas em pequenos grupos, com três variações cromáticas.
    const flowerPatches = sampleClusteredPositions({
        random,
        clusters: VALE_BIOME_CLUSTERS,
        count: bluebellPatchCount,
        minSeparation: 3.2,
        minRadius: 1.2,
        maxRadius: 9.0,
        bounds: 40,
        accept: (x, z) => canPlace(x, z, 0.42)
    });

    const averageFlowers = 3;
    const capacity = Math.max(1, flowerPatches.length * averageFlowers);
    const stemGeometry = new THREE.CylinderGeometry(0.009, 0.015, 1, 5, 1);
    const stemMaterial = new THREE.MeshStandardMaterial({ color: 0x557d4c, roughness: 1 });
    const stems = new THREE.InstancedMesh(stemGeometry, stemMaterial, capacity);
    stems.name = 'BluebellStems';

    const flowerGeometry = createBluebellGeometry();
    const flowerMaterial = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        roughness: 0.72,
        side: THREE.DoubleSide,
        vertexColors: true
    });
    const blooms = new THREE.InstancedMesh(flowerGeometry, flowerMaterial, capacity);
    blooms.name = 'BluebellFlowers';

    const flowerColors = [0x8c78ce, 0x9a86dc, 0x75a8ce, 0xb28ccf, 0xd7a4cb];
    let flowerIndex = 0;

    for (const patch of flowerPatches) {
        const baseY = getHeight(patch.x, patch.z);
        const flowersInPatch = 2 + Math.floor(random() * 3);
        const patchScale = randomRange(random, 0.72, 1.12);
        occupied.push({ x: patch.x, z: patch.z, radius: patchScale * 0.68 });

        for (let i = 0; i < flowersInPatch && flowerIndex < capacity; i++) {
            const angle = random() * Math.PI * 2;
            const radius = randomRange(random, 0.08, 0.36) * patchScale;
            const x = patch.x + Math.cos(angle) * radius;
            const z = patch.z + Math.sin(angle) * radius;
            const y = getHeight(x, z);
            const height = randomRange(random, 0.24, 0.42) * patchScale;

            dummy.position.set(x, y + height * 0.5, z);
            dummy.rotation.set(randomRange(random, -0.06, 0.06), angle, randomRange(random, -0.06, 0.06));
            dummy.scale.set(1, height, 1);
            dummy.updateMatrix();
            stems.setMatrixAt(flowerIndex, dummy.matrix);

            dummy.position.set(x, y + height, z);
            dummy.rotation.set(randomRange(random, -0.15, 0.15), angle, randomRange(random, -0.12, 0.12));
            dummy.scale.setScalar(patchScale * randomRange(random, 0.7, 1.0));
            dummy.updateMatrix();
            blooms.setMatrixAt(flowerIndex, dummy.matrix);
            blooms.setColorAt(
                flowerIndex,
                new THREE.Color(flowerColors[Math.floor(random() * flowerColors.length)])
            );
            flowerIndex++;
        }
    }

    stems.count = flowerIndex;
    blooms.count = flowerIndex;
    stems.instanceMatrix.needsUpdate = true;
    blooms.instanceMatrix.needsUpdate = true;
    if (blooms.instanceColor) blooms.instanceColor.needsUpdate = true;

    stems.castShadow = false;
    blooms.castShadow = false;
    group.add(stems, blooms);

    scene.add(group);
    console.info('[GroundCover] Flora complementar criada', {
        leafPatches: leafPatches.length,
        leafInstances: leafIndex,
        flowerPatches: flowerPatches.length,
        flowers: flowerIndex
    });

    return {
        group,
        leafInstances,
        stems,
        blooms,
        placements: { leafPatches, flowerPatches }
    };
}
