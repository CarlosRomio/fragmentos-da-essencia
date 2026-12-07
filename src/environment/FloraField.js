import * as THREE from 'three';
import { createSeededRandom, randomRange, sampleClusteredPositions } from './scattering/ScatterField.js';
import { isInsideExclusionZone } from './scattering/ExclusionZones.js';
import { VALE_BIOME_CLUSTERS } from './biomes/ValeEsquecido.js';
import { createBarkMaterial } from '../materials/TextureLibrary.js';

function createFernFrondGeometry() {
    const positions = [];
    const indices = [];
    const steps = 9;

    // Ráquis central estreita.
    for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const y = t * 1.08;
        const z = -0.10 * t * t;
        positions.push(-0.012, y, z);
        positions.push(0.012, y, z);
        if (i < steps) {
            const a = i * 2;
            indices.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
        }
    }

    // Pínulas pareadas: a samambaia passa a ter folhas compostas, não uma lâmina única.
    for (let row = 1; row <= 7; row++) {
        const t = row / 8;
        const y = t * 0.94;
        const width = 0.23 * (1 - t * 0.54);
        const z = -0.10 * t * t;

        for (const side of [-1, 1]) {
            const base = positions.length / 3;
            positions.push(side * 0.012, y, z);
            positions.push(side * width, y + 0.045, z - 0.018);
            positions.push(side * width * 0.82, y + 0.145 * (1 - t * 0.22), z - 0.035);
            positions.push(side * width * 0.40, y + 0.075, z + 0.012);
            indices.push(
                base, base + 1, base + 2,
                base, base + 2, base + 3
            );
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

function createShrubLeafGeometry() {
    const positions = [];
    const indices = [];
    const widths = [0.012, 0.095, 0.17, 0.185, 0.145, 0.085, 0.003];
    const rows = widths.length;

    // Três colunas formam a superfície com nervura central e curvatura leve.
    for (let row = 0; row < rows; row++) {
        const t = row / (rows - 1);
        const width = widths[row];
        const y = t * 1.0;
        const z = -0.09 * t * t;
        positions.push(-width, y, z);
        positions.push(0, y + 0.018 * Math.sin(t * Math.PI), z + 0.025);
        positions.push(width, y, z);
    }

    for (let row = 0; row < rows - 1; row++) {
        const a = row * 3;
        const b = a + 3;
        indices.push(
            a, a + 1, b,
            a + 1, b + 1, b,
            a + 1, a + 2, b + 1,
            a + 2, b + 2, b + 1
        );
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geometry.setIndex(indices);
    geometry.computeVertexNormals();
    geometry.computeBoundingBox();
    geometry.computeBoundingSphere();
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
    const colliders = [];

    const accept = (x, z, extra = 0) => {
        if (isInsideExclusionZone(x, z, undefined, extra)) return false;
        if (treePositions.some((t) => Math.hypot(x - t.x, z - t.z) < 2.6 + extra)) return false;
        if (existingColliders.some((c) => Math.hypot(x - c.x, z - c.z) < c.radius + 0.75 + extra)) return false;
        if (occupied.some((p) => Math.hypot(x - p.x, z - p.z) < p.radius + 1.0 + extra)) return false;
        return true;
    };

    // Samambaias com frondes compostas e distribuição radial.
    const fernPositions = sampleClusteredPositions({
        random,
        clusters: VALE_BIOME_CLUSTERS,
        count: fernCount,
        minSeparation: 2.35,
        minRadius: 1.2,
        maxRadius: 9.0,
        accept: (x, z) => accept(x, z, 0.25)
    });

    const fernGeometry = createFernFrondGeometry();
    const fernMaterial = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        roughness: 0.88,
        side: THREE.DoubleSide
    });
    const frondsPerFern = 8;
    const fernLeaves = new THREE.InstancedMesh(
        fernGeometry,
        fernMaterial,
        Math.max(1, fernPositions.length * frondsPerFern)
    );
    fernLeaves.name = 'FernFronds';
    fernLeaves.castShadow = false;
    fernLeaves.receiveShadow = true;

    let fernIndex = 0;
    const fernColors = [0x347b50, 0x438f5c, 0x5aa56e, 0x4d9881, 0x78ad69];
    for (const p of fernPositions) {
        const y = getHeight(p.x, p.z);
        const baseScale = randomRange(random, 0.62, 1.12);
        occupied.push({ x: p.x, z: p.z, radius: 0.68 * baseScale });

        for (let i = 0; i < frondsPerFern; i++) {
            const angle = (i / frondsPerFern) * Math.PI * 2 + randomRange(random, -0.16, 0.16);
            const lengthScale = baseScale * randomRange(random, 0.78, 1.16);
            const outwardLean = randomRange(random, 0.28, 0.58);

            dummy.position.set(p.x, y + 0.035, p.z);
            dummy.rotation.set(-0.18, angle, outwardLean);
            dummy.scale.set(lengthScale, lengthScale, lengthScale);
            dummy.updateMatrix();

            fernLeaves.setMatrixAt(fernIndex, dummy.matrix);
            fernLeaves.setColorAt(
                fernIndex,
                new THREE.Color(fernColors[Math.floor(random() * fernColors.length)])
            );
            fernIndex++;
        }
    }
    fernLeaves.count = fernIndex;
    fernLeaves.instanceMatrix.needsUpdate = true;
    if (fernLeaves.instanceColor) fernLeaves.instanceColor.needsUpdate = true;
    group.add(fernLeaves);

    // Arbustos de folhas lanceoladas. A copa cresce a partir de ramos visíveis,
    // evitando o conjunto de esferas que parecia uma bola geométrica.
    const shrubPositions = sampleClusteredPositions({
        random,
        clusters: VALE_BIOME_CLUSTERS,
        count: shrubCount,
        minSeparation: 3.1,
        minRadius: 1.0,
        maxRadius: 10.0,
        accept: (x, z) => accept(x, z, 0.35)
    });

    const leavesPerShrub = 9;
    const shrubLeafGeometry = createShrubLeafGeometry();
    const shrubLeafMaterial = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        roughness: 0.92,
        side: THREE.DoubleSide
    });
    const shrubLeaves = new THREE.InstancedMesh(
        shrubLeafGeometry,
        shrubLeafMaterial,
        Math.max(1, shrubPositions.length * leavesPerShrub)
    );
    shrubLeaves.name = 'BroadleafShrubLeaves';
    shrubLeaves.castShadow = false;
    shrubLeaves.receiveShadow = true;

    const branchGeometry = new THREE.CylinderGeometry(0.025, 0.045, 1, 5, 1);
    const branchMaterial = new THREE.MeshStandardMaterial({
        color: 0x536b3d,
        roughness: 1,
        flatShading: true
    });
    const shrubBranches = new THREE.InstancedMesh(
        branchGeometry,
        branchMaterial,
        Math.max(1, shrubPositions.length * 5)
    );
    shrubBranches.name = 'BroadleafShrubBranches';
    shrubBranches.castShadow = false;

    let leafIndex = 0;
    let branchIndex = 0;
    const shrubColors = [0x356e48, 0x4b8955, 0x628f5c, 0x387c78, 0x769b58, 0x8aa867];
    const up = new THREE.Vector3(0, 1, 0);
    const direction = new THREE.Vector3();

    for (const p of shrubPositions) {
        const y = getHeight(p.x, p.z);
        const scale = randomRange(random, 0.52, 0.92);
        occupied.push({ x: p.x, z: p.z, radius: scale * 0.9 });

        // Ramos curtos e inclinados saindo de uma base baixa.
        for (let branch = 0; branch < 5; branch++) {
            const angle = (branch / 5) * Math.PI * 2 + randomRange(random, -0.2, 0.2);
            const length = scale * randomRange(random, 0.40, 0.65);
            direction.set(Math.cos(angle) * 0.45, 1, Math.sin(angle) * 0.45).normalize();

            dummy.position.set(
                p.x + Math.cos(angle) * scale * 0.08,
                y + length * 0.42,
                p.z + Math.sin(angle) * scale * 0.08
            );
            dummy.quaternion.setFromUnitVectors(up, direction);
            dummy.scale.set(scale * 0.75, length, scale * 0.75);
            dummy.updateMatrix();
            shrubBranches.setMatrixAt(branchIndex++, dummy.matrix);
        }

        // Folhas em roseta assimétrica, com várias alturas e direções.
        for (let leaf = 0; leaf < leavesPerShrub; leaf++) {
            const angle = (leaf / leavesPerShrub) * Math.PI * 2 + randomRange(random, -0.32, 0.32);
            const height = randomRange(random, 0.18, 0.46) * scale;
            const leafScale = scale * randomRange(random, 0.64, 0.98);
            const lean = randomRange(random, 0.26, 0.68);

            dummy.position.set(
                p.x + Math.cos(angle) * scale * 0.12,
                y + height,
                p.z + Math.sin(angle) * scale * 0.12
            );
            dummy.rotation.set(-0.16, angle, lean);
            dummy.scale.set(leafScale * 0.88, leafScale, leafScale);
            dummy.updateMatrix();

            shrubLeaves.setMatrixAt(leafIndex, dummy.matrix);
            shrubLeaves.setColorAt(
                leafIndex,
                new THREE.Color(shrubColors[Math.floor(random() * shrubColors.length)])
            );
            leafIndex++;
        }
    }

    shrubLeaves.count = leafIndex;
    shrubLeaves.instanceMatrix.needsUpdate = true;
    if (shrubLeaves.instanceColor) shrubLeaves.instanceColor.needsUpdate = true;
    shrubBranches.count = branchIndex;
    shrubBranches.instanceMatrix.needsUpdate = true;
    group.add(shrubBranches, shrubLeaves);

    // Troncos caídos com casca texturizada e escala/rotação variadas.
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
        const rotationX = randomRange(random, -0.035, 0.035);
        const rotationY = random() * Math.PI * 2;
        const rotationZ = randomRange(random, -0.035, 0.035);
        const scaleY = randomRange(random, 0.88, 1.06);
        const scaleZ = randomRange(random, 0.88, 1.06);

        dummy.position.set(p.x, y + 0.22, p.z);
        dummy.rotation.set(rotationX, rotationY, rotationZ);
        dummy.scale.set(length, scaleY, scaleZ);
        dummy.updateMatrix();
        logs.setMatrixAt(logIndex, dummy.matrix);
        logs.setColorAt(logIndex, new THREE.Color().setHSL(0.075, 0.14, randomRange(random, 0.82, 0.98)));

        // Collider cápsula acompanha o eixo real do tronco no plano XZ.
        // O raio inclui a espessura máxima e termina antes das tampas arredondadas.
        const axis = new THREE.Vector3(1, 0, 0).applyEuler(dummy.rotation).normalize();
        const halfSegment = Math.max(0, length * 0.5 - 0.22);
        const colliderRadius = 0.22 * Math.max(scaleY, scaleZ);
        colliders.push({
            type: 'capsule',
            a: { x: p.x - axis.x * halfSegment, z: p.z - axis.z * halfSegment },
            b: { x: p.x + axis.x * halfSegment, z: p.z + axis.z * halfSegment },
            radius: colliderRadius
        });
        logIndex++;
    }
    logs.count = logIndex;
    logs.instanceMatrix.needsUpdate = true;
    if (logs.instanceColor) logs.instanceColor.needsUpdate = true;
    group.add(logs);

    scene.add(group);
    console.info('[FloraField] Sub-bosque criado', {
        ferns: fernPositions.length,
        shrubClusters: shrubPositions.length,
        shrubLeaves: leafIndex,
        fallenLogs: logIndex
    });

    return {
        group,
        colliders,
        fernLeaves,
        shrubLeaves,
        shrubBranches,
        logs,
        placements: { fernPositions, shrubPositions, logPositions }
    };
}
