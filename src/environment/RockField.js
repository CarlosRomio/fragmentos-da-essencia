import * as THREE from 'three';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { createSeededRandom, randomRange, sampleClusteredPositions } from './scattering/ScatterField.js';
import { isInsideExclusionZone } from './scattering/ExclusionZones.js';
import { VALE_BIOME_CLUSTERS } from './biomes/ValeEsquecido.js';
import { createStoneMaterial, createMossMaterial } from '../materials/TextureLibrary.js';

const VARIANTS = [
    { id: 'rounded', weight: 0.30, scale: [0.96, 0.72, 0.94], collider: 0.88, source: 'ico' },
    { id: 'angular', weight: 0.22, scale: [0.94, 0.68, 0.88], collider: 0.84, source: 'dodeca' },
    { id: 'slab', weight: 0.19, scale: [1.10, 0.44, 0.96], collider: 0.90, source: 'ico' },
    { id: 'mound', weight: 0.13, scale: [1.06, 0.62, 1.02], collider: 0.92, source: 'ico' },
    { id: 'mossy', weight: 0.16, scale: [1.02, 0.68, 1.04], collider: 0.90, source: 'ico' }
];

const STONE_TINTS = [0xf0e9dc, 0xe5e4dc, 0xe9dfcd, 0xdce2dc, 0xf0e7d7];

function makePositionOnlyGeometry(source) {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', source.getAttribute('position').clone());
    if (source.index) geometry.setIndex(source.index.clone());
    return geometry;
}

/**
 * Gera rocha low-poly com topologia fechada e volume mais baixo/estável.
 * A deformação é aplicada em vértices soldados; a separação por face acontece
 * somente depois, para manter facetas nítidas sem abrir fendas.
 */
export function createRockGeometry(variant, seed = 1) {
    const random = createSeededRandom(seed);
    const definition = VARIANTS.find((item) => item.id === variant) ?? VARIANTS[0];

    const source = definition.source === 'dodeca'
        ? new THREE.DodecahedronGeometry(1, 0)
        : new THREE.IcosahedronGeometry(1, 1);

    const welded = mergeVertices(makePositionOnlyGeometry(source), 1e-5);
    source.dispose();

    const positions = welded.getAttribute('position');
    const point = new THREE.Vector3();

    for (let i = 0; i < positions.count; i++) {
        point.fromBufferAttribute(positions, i);

        // Ruído discreto e coerente: evita pontas exageradas e fragmentação.
        const radial = 0.955 + random() * 0.09;
        point.x *= radial * (0.975 + random() * 0.05);
        point.y *= 0.965 + random() * 0.07;
        point.z *= radial * (0.975 + random() * 0.05);

        if (variant === 'slab') {
            point.y *= 0.54;
            point.x *= 1.10;
        } else if (variant === 'mound') {
            point.y *= 0.72;
            point.x *= 1.07;
            point.z *= 1.02;
        } else if (variant === 'mossy') {
            point.y *= 0.78;
            point.x *= 1.04;
        } else if (variant === 'angular') {
            point.x *= point.y > 0.28 ? 0.96 : 1.04;
            point.z *= point.y > 0.28 ? 0.96 : 1.04;
        }

        // Base achatada para assentar no solo; sem transformar a rocha em agulha.
        if (point.y < -0.34) {
            point.y = -0.34 + (point.y + 0.34) * 0.16;
        }

        positions.setXYZ(i, point.x, point.y, point.z);
    }

    welded.computeVertexNormals();
    const geometry = welded.toNonIndexed();
    welded.dispose();
    geometry.computeVertexNormals();

    const p = geometry.getAttribute('position');
    const uv = new Float32Array(p.count * 2);
    for (let i = 0; i < p.count; i += 3) {
        const us = [];
        for (let k = 0; k < 3; k++) {
            us.push(Math.atan2(p.getZ(i + k), p.getX(i + k)) / (Math.PI * 2) + 0.5);
        }
        const minU = Math.min(...us);
        const maxU = Math.max(...us);

        for (let k = 0; k < 3; k++) {
            let u = us[k];
            if (maxU - minU > 0.5 && u < 0.5) u += 1;
            uv[(i + k) * 2] = u;
            uv[(i + k) * 2 + 1] = THREE.MathUtils.clamp((p.getY(i + k) + 1.08) / 2.16, 0, 1);
        }
    }

    geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    geometry.computeBoundingBox();
    geometry.computeBoundingSphere();
    geometry.name = `Rock_${variant}`;
    return geometry;
}

function createMossPatchGeometry(seed = 1) {
    const random = createSeededRandom(seed);
    const geometry = new THREE.IcosahedronGeometry(1, 1);
    const p = geometry.getAttribute('position');

    for (let i = 0; i < p.count; i++) {
        const x = p.getX(i);
        const y = p.getY(i);
        const z = p.getZ(i);
        const lobe = 0.92 + random() * 0.16;
        p.setXYZ(i, x * lobe, y * 0.13 * lobe, z * lobe);
    }

    geometry.computeVertexNormals();
    geometry.computeBoundingBox();
    geometry.computeBoundingSphere();
    geometry.name = 'MossPatch';
    return geometry;
}

function weightedVariant(random) {
    const roll = random();
    let total = 0;
    for (const variant of VARIANTS) {
        total += variant.weight;
        if (roll <= total) return variant;
    }
    return VARIANTS[0];
}

function collectUpperFaceCenters(geometry) {
    const positions = geometry.getAttribute('position');
    const normals = geometry.getAttribute('normal');
    const centers = [];
    const a = new THREE.Vector3();
    const b = new THREE.Vector3();
    const c = new THREE.Vector3();
    const normal = new THREE.Vector3();

    for (let i = 0; i < positions.count; i += 3) {
        a.fromBufferAttribute(positions, i);
        b.fromBufferAttribute(positions, i + 1);
        c.fromBufferAttribute(positions, i + 2);
        normal.fromBufferAttribute(normals, i).add(
            new THREE.Vector3().fromBufferAttribute(normals, i + 1)
        ).add(
            new THREE.Vector3().fromBufferAttribute(normals, i + 2)
        ).normalize();

        const center = a.clone().add(b).add(c).multiplyScalar(1 / 3);
        if (normal.y > 0.38 && center.y > -0.02) {
            centers.push({ point: center, normal: normal.clone() });
        }
    }
    return centers;
}

/**
 * Rochas instanciadas por silhueta, com musgo colocado sobre faces superiores.
 * Os colliders circulares permanecem compatíveis com PlayerController.
 */
export function createRockField(scene, getHeight, {
    treePositions = [],
    existingColliders = [],
    seed = 41027,
    count = 36
} = {}) {
    const random = createSeededRandom(seed);
    const group = new THREE.Group();
    group.name = 'ValeRockField';

    const material = createStoneMaterial();
    material.vertexColors = false;
    material.color.set(0xffffff);

    const mossMaterial = createMossMaterial();

    const colliders = [];
    const placements = [];
    const clusterPoints = VALE_BIOME_CLUSTERS.map((cluster) => ({
        x: cluster.x,
        z: cluster.z,
        id: cluster.id
    }));

    const positions = sampleClusteredPositions({
        random,
        clusters: clusterPoints,
        count,
        minSeparation: 4.15,
        minRadius: 2.8,
        maxRadius: 10.5,
        bounds: 40,
        attemptsPerItem: 36,
        accept: (x, z) => {
            if (isInsideExclusionZone(x, z, undefined, 1.15)) return false;
            if (treePositions.some((tree) => Math.hypot(x - tree.x, z - tree.z) < 2.8)) return false;
            if (existingColliders.some((collider) =>
                Math.hypot(x - collider.x, z - collider.z) < collider.radius + 1.0
            )) return false;
            return true;
        }
    });

    const meshes = {};
    const geometryByVariant = {};
    const upperFacesByVariant = {};

    for (let i = 0; i < VARIANTS.length; i++) {
        const variant = VARIANTS[i];
        const geometry = createRockGeometry(variant.id, seed + i * 101);
        geometryByVariant[variant.id] = geometry;
        upperFacesByVariant[variant.id] = collectUpperFaceCenters(geometry);

        const mesh = new THREE.InstancedMesh(geometry, material, Math.max(1, positions.length));
        mesh.name = `Rocks_${variant.id}`;
        mesh.count = 0;
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        meshes[variant.id] = mesh;
        group.add(mesh);
    }

    const mossGeometry = createMossPatchGeometry(seed + 909);
    const mossCapacity = Math.max(1, positions.length * 3);
    const mossPatches = new THREE.InstancedMesh(mossGeometry, mossMaterial, mossCapacity);
    mossPatches.name = 'RockMossPatches';
    mossPatches.castShadow = false;
    mossPatches.receiveShadow = true;

    const transform = new THREE.Object3D();
    const orientation = new THREE.Quaternion();
    const localUp = new THREE.Vector3(0, 1, 0);
    const normalMatrix = new THREE.Matrix3();
    const worldNormal = new THREE.Vector3();
    const worldPoint = new THREE.Vector3();
    const tint = new THREE.Color();
    const mossColors = [0xf1fff0, 0xdff4d6, 0xe8f0cb, 0xd9efe0];
    let mossCount = 0;

    for (const placement of positions) {
        const variant = weightedVariant(random);
        // Escala geral menor e alturas limitadas: os boulders não competem com o personagem.
        const size = randomRange(random, 0.44, 0.88);
        const sx = variant.scale[0] * size * randomRange(random, 0.94, 1.08);
        const sy = variant.scale[1] * size * randomRange(random, 0.94, 1.06);
        const sz = variant.scale[2] * size * randomRange(random, 0.94, 1.08);

        const mesh = meshes[variant.id];
        const geometry = mesh.geometry;
        const minY = geometry.boundingBox.min.y * sy;
        const y = getHeight(placement.x, placement.z) - minY + 0.008;

        const rotationY = random() * Math.PI * 2;
        const rotationX = randomRange(random, -0.025, 0.025);
        const rotationZ = randomRange(random, -0.025, 0.025);

        transform.position.set(placement.x, y, placement.z);
        transform.rotation.set(rotationX, rotationY, rotationZ);
        transform.scale.set(sx, sy, sz);
        transform.updateMatrix();

        const instanceIndex = mesh.count;
        mesh.setMatrixAt(instanceIndex, transform.matrix);
        tint.setHex(STONE_TINTS[Math.floor(random() * STONE_TINTS.length)]);
        mesh.setColorAt(instanceIndex, tint);
        mesh.count++;

        const radius = Math.max(sx, sz) * variant.collider;
        colliders.push({ x: placement.x, z: placement.z, radius });

        placements.push({
            x: placement.x,
            z: placement.z,
            y,
            variant: variant.id,
            scale: [sx, sy, sz],
            rotation: [rotationX, rotationY, rotationZ],
            clearance: radius
        });

        // Musgo segue a superfície: seleciona faces voltadas para cima,
        // transforma ponto e normal para mundo e assenta a mancha sobre a rocha.
        const receivesMoss = variant.id === 'mossy' || (random() < 0.10);
        if (receivesMoss) {
            const candidates = upperFacesByVariant[variant.id];
            if (candidates.length) {
                normalMatrix.getNormalMatrix(transform.matrix);
                const patchCount = variant.id === 'mossy' ? 2 : 1;
                const chosen = [];

                for (let patch = 0; patch < patchCount; patch++) {
                    const candidate = candidates[Math.floor(random() * candidates.length)];
                    if (chosen.some((item) => item.point.distanceTo(candidate.point) < 0.28)) continue;
                    chosen.push(candidate);

                    worldPoint.copy(candidate.point).applyMatrix4(transform.matrix);
                    worldNormal.copy(candidate.normal).applyMatrix3(normalMatrix).normalize();
                    worldPoint.addScaledVector(worldNormal, 0.018);

                    orientation.setFromUnitVectors(localUp, worldNormal);
                    orientation.multiply(new THREE.Quaternion().setFromAxisAngle(localUp, random() * Math.PI * 2));

                    transform.position.copy(worldPoint);
                    transform.quaternion.copy(orientation);
                    transform.scale.set(
                        size * randomRange(random, 0.13, 0.22),
                        size * 0.045,
                        size * randomRange(random, 0.10, 0.18)
                    );
                    transform.updateMatrix();

                    mossPatches.setMatrixAt(mossCount, transform.matrix);
                    mossPatches.setColorAt(
                        mossCount,
                        new THREE.Color(mossColors[Math.floor(random() * mossColors.length)])
                    );
                    mossCount++;
                }
            }
        }
    }

    for (const mesh of Object.values(meshes)) {
        mesh.instanceMatrix.needsUpdate = true;
        if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    }

    mossPatches.count = mossCount;
    mossPatches.instanceMatrix.needsUpdate = true;
    if (mossPatches.instanceColor) mossPatches.instanceColor.needsUpdate = true;
    group.add(mossPatches);

    scene.add(group);

    console.info('[RockField] Rochas geradas', {
        count: placements.length,
        mossPatches: mossCount,
        variants: Object.fromEntries(VARIANTS.map((variant) => [
            variant.id,
            placements.filter((placement) => placement.variant === variant.id).length
        ]))
    });

    return { group, meshes, mossPatches, colliders, placements, material, mossMaterial };
}
