import * as THREE from 'three';
import { createSeededRandom, randomRange, sampleClusteredPositions } from './scattering/ScatterField.js';
import { isInsideExclusionZone } from './scattering/ExclusionZones.js';
import { VALE_BIOME_CLUSTERS } from './biomes/ValeEsquecido.js';
import { createBarkMaterial } from '../materials/TextureLibrary.js';

function createFernLeafGeometry() {
    const positions = [];
    const uvs = [];
    const indices = [];
    const steps = 6;
    const widths = [0.025, 0.11, 0.18, 0.17, 0.12, 0.06, 0.005];

    for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const width = widths[i];
        const centerZ = -0.10 * t * t;
        positions.push(-width, t * 1.18, centerZ);
        positions.push(width, t * 1.18, centerZ);
        uvs.push(0, t, 1, t);
        if (i < steps) {
            const a = i * 2;
            indices.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
        }
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geometry.setIndex(indices);
    geometry.computeVertexNormals();
    return geometry;
}

export function createFloraField(scene, getHeight, {
    treePositions = [],
    existingColliders = [],
    seed = 93481,
    fernCount = 46,
    shrubCount = 28,
    fallenLogCount = 14
} = {}) {
    const random = createSeededRandom(seed);
    const group = new THREE.Group();
    group.name = 'ValeFloraField';
    const dummy = new THREE.Object3D();
    const occupied = [];

    const accept = (x, z, extra = 0) => {
        if (isInsideExclusionZone(x, z, undefined, extra)) return false;
        if (treePositions.some((t) => Math.hypot(x - t.x, z - t.z) < 2.6 + extra)) return false;
        if (existingColliders.some((c) => Math.hypot(x - c.x, z - c.z) < c.radius + 0.75 + extra)) return false;
        if (occupied.some((p) => Math.hypot(x - p.x, z - p.z) < p.radius + 1.0 + extra)) return false;
        return true;
    };

    const fernPositions = sampleClusteredPositions({
        random,
        clusters: VALE_BIOME_CLUSTERS,
        count: fernCount,
        minSeparation: 2.35,
        minRadius: 1.2,
        maxRadius: 9.0,
        accept: (x, z) => accept(x, z, 0.25)
    });

    const leafGeometry = createFernLeafGeometry();
    const leafMaterial = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        roughness: 0.88,
        side: THREE.DoubleSide,
        vertexColors: false
    });
    const leavesPerFern = 8;
    const fernLeaves = new THREE.InstancedMesh(
        leafGeometry,
        leafMaterial,
        Math.max(1, fernPositions.length * leavesPerFern)
    );
    fernLeaves.name = 'FernFronds';
    fernLeaves.castShadow = false;
    fernLeaves.receiveShadow = true;

    let leafIndex = 0;
    const fernColors = [0x347b50, 0x438f5c, 0x5aa56e, 0x4d9881, 0x78ad69];
    for (const p of fernPositions) {
        const y = getHeight(p.x, p.z);
        const baseScale = randomRange(random, 0.62, 1.24);
        occupied.push({ x: p.x, z: p.z, radius: 0.65 * baseScale });

        for (let i = 0; i < leavesPerFern; i++) {
            const angle = (i / leavesPerFern) * Math.PI * 2 + randomRange(random, -0.18, 0.18);
            const lengthScale = baseScale * randomRange(random, 0.72, 1.18);
            const lean = randomRange(random, 0.52, 0.94);

            dummy.position.set(p.x, y + 0.04, p.z);
            dummy.rotation.set(-lean, angle, randomRange(random, -0.08, 0.08));
            dummy.scale.set(lengthScale * randomRange(random, 0.78, 1.0), lengthScale, lengthScale);
            dummy.updateMatrix();

            fernLeaves.setMatrixAt(leafIndex, dummy.matrix);
            fernLeaves.setColorAt(leafIndex, new THREE.Color(fernColors[Math.floor(random() * fernColors.length)]));
            leafIndex++;
        }
    }
    fernLeaves.count = leafIndex;
    fernLeaves.instanceMatrix.needsUpdate = true;
    if (fernLeaves.instanceColor) fernLeaves.instanceColor.needsUpdate = true;
    group.add(fernLeaves);

    // Arbustos em pequenos grupos de massas irregulares, com paleta jade/musgo.
    const shrubGeometry = new THREE.IcosahedronGeometry(1, 1);
    const shrubMaterial = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        roughness: 0.94,
        flatShading: true
    });
    const shrubCapacity = Math.max(1, shrubPositionsCapacity(shrubCount));
    const shrub = new THREE.InstancedMesh(shrubGeometry, shrubMaterial, shrubCapacity);
    shrub.name = 'LowShrubClusters';
    shrub.castShadow = true;
    shrub.receiveShadow = true;

    const shrubPositions = sampleClusteredPositions({
        random,
        clusters: VALE_BIOME_CLUSTERS,
        count: shrubCount,
        minSeparation: 3.1,
        minRadius: 1.0,
        maxRadius: 10.0,
        accept: (x, z) => accept(x, z, 0.35)
    });

    let shrubIndex = 0;
    const shrubColors = [0x356e48, 0x4b8955, 0x628f5c, 0x387c78, 0x769b58];
    for (const p of shrubPositions) {
        const y = getHeight(p.x, p.z);
        const scale = randomRange(random, 0.55, 1.15);
        for (let lobe = 0; lobe < 3; lobe++) {
            const angle = lobe * Math.PI * 2 / 3 + random() * 0.6;
            dummy.position.set(
                p.x + Math.cos(angle) * scale * 0.28,
                y + scale * randomRange(random, 0.35, 0.62),
                p.z + Math.sin(angle) * scale * 0.28
            );
            dummy.rotation.set(random() * 0.35, random() * Math.PI * 2, random() * 0.35);
            dummy.scale.set(scale * randomRange(random, 0.48, 0.7), scale * randomRange(random, 0.52, 0.82), scale * randomRange(random, 0.48, 0.7));
            dummy.updateMatrix();
            shrub.setMatrixAt(shrubIndex, dummy.matrix);
            shrub.setColorAt(shrubIndex, new THREE.Color(shrubColors[Math.floor(random() * shrubColors.length)]));
            shrubIndex++;
        }
        occupied.push({ x: p.x, z: p.z, radius: scale * 0.8 });
    }
    shrub.count = shrubIndex;
    shrub.instanceMatrix.needsUpdate = true;
    if (shrub.instanceColor) shrub.instanceColor.needsUpdate = true;
    group.add(shrub);

    // Troncos caídos quebram a repetição do plano e ajudam a contar a história do bosque.
    const logGeometry = new THREE.CylinderGeometry(0.16, 0.22, 1, 8, 1);
    logGeometry.setAttribute('uv2', logGeometry.attributes.uv.clone());
    logGeometry.rotateZ(Math.PI / 2);
    const logMaterial = createBarkMaterial({ color: 0x8f6b4c });
    const logs = new THREE.InstancedMesh(logGeometry, logMaterial, fallenLogCount);
    logs.name = 'FallenLogs';
    logs.castShadow = true;
    logs.receiveShadow = true;

    const logPositions = sampleClusteredPositions({
        random,
        clusters: VALE_BIOME_CLUSTERS,
        count: fallenLogCount,
        minSeparation: 3.4,
        minRadius: 1.5,
        maxRadius: 10.5,
        accept: (x, z) => accept(x, z, 0.3)
    });

    let logIndex = 0;
    for (const p of logPositions) {
        const y = getHeight(p.x, p.z);
        const length = randomRange(random, 1.8, 3.6);
        dummy.position.set(p.x, y + 0.22, p.z);
        dummy.rotation.set(randomRange(random, -0.08, 0.08), random() * Math.PI * 2, randomRange(random, -0.05, 0.05));
        dummy.scale.set(length, 1, 1);
        dummy.updateMatrix();
        logs.setMatrixAt(logIndex, dummy.matrix);
        logs.setColorAt(logIndex, new THREE.Color().setHSL(0.075, 0.14, randomRange(random, 0.82, 0.98)));
        logIndex++;
    }
    logs.count = logIndex;
    logs.instanceMatrix.needsUpdate = true;
    if (logs.instanceColor) logs.instanceColor.needsUpdate = true;
    group.add(logs);

    scene.add(group);
    console.info('[FloraField] Sub-bosque criado', {
        ferns: fernPositions.length,
        shrubs: shrubPositions.length,
        logs: logIndex
    });

    return { group, fernLeaves, shrub, logs, placements: { fernPositions, shrubPositions, logPositions } };
}

function shrubPositionsCapacity(count) {
    return Math.max(1, count * 3);
}
