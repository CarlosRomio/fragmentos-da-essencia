import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { ASSET_MANIFEST } from '../assets/AssetManifest.js';
import { createBarkMaterial } from '../materials/TextureLibrary.js';
import { getPondDistance } from './Pond.js';
import { getTrailWeight } from './Terrain.js';
import { FRAGMENT_POSITIONS } from './Crystal.js';
import { createSeededRandom, randomRange, sampleClusteredPositions } from './scattering/ScatterField.js';

/**
 * Floresta procedural do Vale Esquecido.
 *
 * A vegetação usa poucas geometrias compartilhadas e InstancedMesh para
 * suportar muitos exemplares com variação de escala, rotação e cor.
 * Árvores ancestrais GLB funcionam como marcos visuais entre os grupos.
 */
export function createVegetation(scene, getHeight, { assetManager = null } = {}) {
    const group = new THREE.Group();
    group.name = 'ValeEsquecidoForest';
    scene.add(group);

    const random = createSeededRandom(918273);
    const range = (a, b) => randomRange(random, a, b);
    const pick = (items) => items[Math.floor(random() * items.length)];
    const dummy = new THREE.Object3D();
    const colliders = [];

    const trunkGeometry = new THREE.CylinderGeometry(0.16, 0.30, 1, 7, 1);
    const branchGeometry = new THREE.CylinderGeometry(0.045, 0.11, 1, 6, 1);
    trunkGeometry.setAttribute('uv2', trunkGeometry.attributes.uv.clone());
    branchGeometry.setAttribute('uv2', branchGeometry.attributes.uv.clone());
    const broadGeometry = new THREE.IcosahedronGeometry(1, 1);
    const pineGeometry = new THREE.ConeGeometry(1, 1, 7, 1);
    const willowGeometry = new THREE.IcosahedronGeometry(1, 1);
    const blossomGeometry = new THREE.IcosahedronGeometry(1, 1);

    const trunkMaterial = createBarkMaterial();
    const leafMaterial = new THREE.MeshStandardMaterial({
        color: 0xffffff, roughness: 0.92, flatShading: true
    });
    const branchMaterial = createBarkMaterial({ color: 0x64432f });
    const MAX_TREES = 280;
    const trunks = new THREE.InstancedMesh(trunkGeometry, trunkMaterial, MAX_TREES);
    const broadCanopy = new THREE.InstancedMesh(broadGeometry, leafMaterial, MAX_TREES * 5);
    const pineCanopy = new THREE.InstancedMesh(pineGeometry, leafMaterial, MAX_TREES * 3);
    const willowCanopy = new THREE.InstancedMesh(willowGeometry, leafMaterial, MAX_TREES * 5);
    const blossomCanopy = new THREE.InstancedMesh(blossomGeometry, leafMaterial, MAX_TREES * 4);
    const branches = new THREE.InstancedMesh(branchGeometry, branchMaterial, MAX_TREES * 3);

    const broadColors = [0x4ea55d, 0x71bc65, 0x9bc867, 0x51b792, 0xc0cf68];
    const pineColors = [0x227e65, 0x349b77, 0x4baf81, 0x36836c];
    const willowColors = [0x6cc9a1, 0x8bd5a0, 0x6dbfc3, 0xabcfa0];
    const blossomColors = [0xd98fcb, 0xb38be6, 0xf2bc73, 0xe89caf, 0xa48be3];
    const barkColors = [0x9c795a, 0xb68d67, 0x967f63, 0xa6896f];

    let trunkIndex = 0, broadIndex = 0, pineIndex = 0;
    let willowIndex = 0, blossomIndex = 0, branchIndex = 0;
    const treePositions = [];

    // Distribui árvores em pequenos bosques, deixando uma clareira central.
    const groves = [
        [-28, -27], [-8, -34], [20, -30], [34, -12],
        [31, 22], [9, 34], [-22, 29], [-36, 7],
        [-34, -10], [20, 7], [-12, 17]
    ];

    const positions = sampleClusteredPositions({
        random,
        clusters: groves.map(([x, z]) => ({ x, z })),
        count: MAX_TREES,
        minRadius: 0,
        maxRadius: 13,
        minSeparation: 2.65,
        bounds: 41,
        accept: (x, z) =>
            Math.hypot(x, z) >= 7 &&
            Math.hypot(x - 12, z + 8) >= 5.5 &&
            getPondDistance(x, z, 2.2) >= 1 &&
            getTrailWeight(x, z) < 0.12 &&
            FRAGMENT_POSITIONS.every(([fx, fz]) => Math.hypot(x - fx, z - fz) >= 1.8)
    });

    for (const { x, z } of positions) {
        const typeRoll = random();
        const type = typeRoll < 0.25 ? 'pine'
            : typeRoll < 0.62 ? 'broad'
            : typeRoll < 0.82 ? 'willow'
            : 'blossom';
        const scale = type === 'pine' ? range(0.82, 1.55) : range(0.78, 1.42);
        const rotation = range(0, Math.PI * 2);
        const y = getHeight(x, z);
        const height = (type === 'pine' ? range(5.0, 7.4) : range(3.9, 6.2)) * scale;
        const trunkRadius = range(0.18, 0.29) * scale;

        treePositions.push({ x, z, y, type, scale, rotation, height });
        colliders.push({ x, z, radius: (type === 'pine' ? 0.48 : 0.58) * scale });

        // Tronco compartilhado, mas com cor e proporção próprias por árvore.
        dummy.position.set(x, y + height * 0.43, z);
        dummy.rotation.set(range(-0.035, 0.035), rotation, range(-0.035, 0.035));
        dummy.scale.set(trunkRadius / 0.23, height * 0.86, trunkRadius / 0.23);
        dummy.updateMatrix();
        trunks.setMatrixAt(trunkIndex, dummy.matrix);
        trunks.setColorAt(trunkIndex, new THREE.Color(pick(barkColors)));
        trunkIndex++;

        if (type === 'pine') {
            // Três níveis de copa sobrepostos, com silhueta de conífera.
            for (let tier = 0; tier < 3; tier++) {
                const tierHeight = height * (0.42 + tier * 0.20);
                const tierRadius = scale * (1.42 - tier * 0.29);
                dummy.position.set(x, y + tierHeight, z);
                dummy.rotation.set(0, rotation + tier * 0.4, 0);
                dummy.scale.set(tierRadius, scale * (2.0 - tier * 0.22), tierRadius);
                dummy.updateMatrix();
                pineCanopy.setMatrixAt(pineIndex, dummy.matrix);
                pineCanopy.setColorAt(pineIndex, new THREE.Color(pick(pineColors)));
                pineIndex++;
            }
        } else if (type === 'broad') {
            // Copa larga em massas assimétricas; evita o aspecto de cones repetidos.
            const crownY = y + height * 0.78;
            for (let c = 0; c < 5; c++) {
                const a = rotation + c * Math.PI * 2 / 5 + range(-0.35, 0.35);
                const spread = scale * range(0.45, 1.0);
                const radius = scale * range(0.85, 1.25);
                dummy.position.set(
                    x + Math.cos(a) * spread,
                    crownY + range(-0.55, 0.55) * scale,
                    z + Math.sin(a) * spread
                );
                dummy.rotation.set(range(-0.2, 0.2), random() * 6.28, range(-0.2, 0.2));
                dummy.scale.set(radius, radius * range(0.72, 1.0), radius * range(0.78, 1.05));
                dummy.updateMatrix();
                broadCanopy.setMatrixAt(broadIndex, dummy.matrix);
                broadCanopy.setColorAt(broadIndex, new THREE.Color(pick(broadColors)));
                broadIndex++;
            }
        } else if (type === 'willow') {
            // Copa pendente em cachos alongados.
            const crownY = y + height * 0.76;
            for (let c = 0; c < 5; c++) {
                const a = rotation + c * Math.PI * 2 / 5;
                const spread = scale * range(0.45, 0.85);
                dummy.position.set(x + Math.cos(a) * spread, crownY - scale * 0.25, z + Math.sin(a) * spread);
                dummy.rotation.set(range(-0.25, 0.25), a, range(-0.25, 0.25));
                dummy.scale.set(scale * 0.48, scale * range(0.85, 1.35), scale * 0.48);
                dummy.updateMatrix();
                willowCanopy.setMatrixAt(willowIndex, dummy.matrix);
                willowCanopy.setColorAt(willowIndex, new THREE.Color(pick(willowColors)));
                willowIndex++;
            }
        } else {
            // Copas floridas em tons de rosa, lilás e dourado.
            const crownY = y + height * 0.77;
            for (let c = 0; c < 4; c++) {
                const a = rotation + c * Math.PI / 2;
                const spread = scale * 0.58;
                dummy.position.set(x + Math.cos(a) * spread, crownY + range(-0.3, 0.3), z + Math.sin(a) * spread);
                dummy.rotation.set(0, a, 0);
                dummy.scale.set(scale * 0.72, scale * 0.62, scale * 0.72);
                dummy.updateMatrix();
                blossomCanopy.setMatrixAt(blossomIndex, dummy.matrix);
                blossomCanopy.setColorAt(blossomIndex, new THREE.Color(pick(blossomColors)));
                blossomIndex++;
            }
        }

        // Galhos aparentes sob as copas das árvores largas e choronas.
        if (type === 'broad' || type === 'willow') {
            for (let b = 0; b < 3; b++) {
                const a = rotation + b * Math.PI * 2 / 3;
                const start = new THREE.Vector3(x, y + height * 0.65, z);
                const end = new THREE.Vector3(
                    x + Math.cos(a) * scale * 1.1,
                    y + height * 0.79,
                    z + Math.sin(a) * scale * 1.1
                );
                const mid = start.clone().add(end).multiplyScalar(0.5);
                const direction = end.clone().sub(start);
                dummy.position.copy(mid);
                dummy.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction.clone().normalize());
                dummy.scale.set(scale * 0.16, direction.length(), scale * 0.16);
                dummy.updateMatrix();
                branches.setMatrixAt(branchIndex, dummy.matrix);
                branchIndex++;
            }
        }
    }

    trunks.count = trunkIndex;
    broadCanopy.count = broadIndex;
    pineCanopy.count = pineIndex;
    willowCanopy.count = willowIndex;
    blossomCanopy.count = blossomIndex;
    branches.count = branchIndex;

    for (const mesh of [trunks, broadCanopy, pineCanopy, willowCanopy, blossomCanopy, branches]) {
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        mesh.instanceMatrix.needsUpdate = true;
        if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
        group.add(mesh);
    }

    // Árvores ancestrais GLB como marcos raros no horizonte.
    // Clone compartilha geometria e materiais, mantendo o custo de memória baixo.
    const landmarkTrees = [
        { x: -27, z: -17, scale: 0.38, rotation: 0.7 },
        { x: 29, z: -25, scale: 0.42, rotation: 2.1 },
        { x: 35, z: 25, scale: 0.34, rotation: 4.0 },
        { x: -30, z: 27, scale: 0.40, rotation: 5.2 }
    ];
    for (const tree of landmarkTrees) {
        colliders.push({ x: tree.x, z: tree.z, radius: 0.85 * tree.scale / 0.4 });
    }

    const treeLoad = assetManager
        ? assetManager.loadGLTF(ASSET_MANIFEST.environment.ancientTree)
        : new GLTFLoader().loadAsync(ASSET_MANIFEST.environment.ancientTree);

    treeLoad.then((gltf) => {
        const source = gltf.scene;
        for (const spec of landmarkTrees) {
            const tree = source.clone(true);
            tree.position.set(spec.x, getHeight(spec.x, spec.z), spec.z);
            tree.rotation.y = spec.rotation;
            tree.scale.setScalar(spec.scale);
            tree.traverse((object) => {
                if (!object.isMesh) return;
                object.castShadow = true;
                object.receiveShadow = true;
            });
            group.add(tree);
        }
        console.info(`[Vegetation] ${landmarkTrees.length} árvores ancestrais adicionadas`);
    }).catch((error) => console.error('[Vegetation] Falha ao carregar árvores ancestrais', error));

    console.info('[Vegetation] Floresta gerada', {
        trees: trunkIndex,
        broadleaf: treePositions.filter(t => t.type === 'broad').length,
        pines: treePositions.filter(t => t.type === 'pine').length,
        willows: treePositions.filter(t => t.type === 'willow').length,
        enchanted: treePositions.filter(t => t.type === 'blossom').length,
        landmarkTrees: landmarkTrees.length
    });

    return { group, trunks, broadCanopy, pineCanopy, willowCanopy, blossomCanopy, branches, colliders, treePositions };
}
