import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { ASSET_MANIFEST } from '../assets/AssetManifest.js';

export function createAncientTree(scene, getTerrainHeight, { assetManager = null } = {}) {
    const treeGroup = new THREE.Group();
    treeGroup.name = 'AncientTreeLandmark';

    const x = 12;
    const z = -8;
    treeGroup.position.set(x, getTerrainHeight(x, z), z);
    scene.add(treeGroup);

    const url = ASSET_MANIFEST.environment.ancientTree;
    const load = assetManager
        ? assetManager.loadGLTF(url)
        : new GLTFLoader().loadAsync(url);

    load.then((gltf) => {
        const tree = gltf.scene.clone(true);
        tree.scale.setScalar(0.65);
        tree.traverse((object) => {
            if (!object.isMesh) return;
            object.castShadow = true;
            object.receiveShadow = true;
        });
        treeGroup.add(tree);
        console.info('[AncientTree] Marco ancestral carregado.');
    }).catch((error) => {
        console.error('[AncientTree] Falha ao carregar o marco ancestral.', error);
    });

    return treeGroup;
}
