import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { clone as cloneSkinned } from 'three/addons/utils/SkeletonUtils.js';
import { ASSET_MANIFEST } from '../../assets/AssetManifest.js';

export class PlayerModel {
    constructor(root, {
        url = ASSET_MANIFEST.characters.adventurer,
        scale = 0.82,
        assetManager = null
    } = {}) {
        this.root = root;
        this.url = url;
        this.scale = scale;
        this.assetManager = assetManager;
        this.group = new THREE.Group();
        this.group.name = 'PlayerVisual';
        root.add(this.group);
        this.loader = new GLTFLoader();
        this.model = null;
        this.mixer = null;
        this.actions = {};
        this.ready = false;
        this.loadError = null;
        this.readyPromise = this.load();
    }

    async load() {
        try {
            const gltf = this.assetManager
                ? await this.assetManager.loadGLTF(this.url)
                : await this.loader.loadAsync(this.url);
            this.model = cloneSkinned(gltf.scene);
            this.model.name = 'FragmentosAdventurerRigged';
            this.model.scale.setScalar(this.scale);
            this.model.traverse((object) => {
                if (!object.isMesh) return;
                object.castShadow = true;
                object.receiveShadow = true;
                object.frustumCulled = false;
            });
            this.group.add(this.model);

            this.mixer = new THREE.AnimationMixer(this.model);
            for (const clip of gltf.animations) {
                this.actions[clip.name.toLowerCase()] = this.mixer.clipAction(clip);
            }
            this.ready = true;
            console.info('[PlayerModel] Rigged GLB loaded', {
                bones: this.model.getObjectByName('Root') ? 'humanoid' : 'unknown',
                clips: Object.keys(this.actions)
            });
            return this.model;
        } catch (error) {
            this.loadError = error;
            console.error(`[PlayerModel] Could not load ${this.url}`, error);
            return null;
        }
    }

    update(delta) {
        this.mixer?.update(delta);
    }

    dispose() {
        this.mixer?.stopAllAction();
        if (this.model && !this.assetManager) {
            this.model.traverse((object) => {
                if (!object.isMesh) return;
                object.geometry?.dispose();
                const materials = Array.isArray(object.material) ? object.material : [object.material];
                for (const material of materials) material?.dispose();
            });
        }
        this.group.removeFromParent();
    }
}
