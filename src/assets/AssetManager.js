import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

/** Cache de GLTF: mantém o recurso-fonte e compartilha a Promise de carregamento. */
export class AssetManager {
    constructor({ manager } = {}) {
        this.loader = new GLTFLoader(manager);
        this.gltfCache = new Map();
    }

    loadGLTF(url) {
        if (!url || typeof url !== 'string') {
            return Promise.reject(new TypeError('AssetManager: URL inválida.'));
        }
        if (!this.gltfCache.has(url)) {
            const promise = this.loader.loadAsync(url).catch((error) => {
                this.gltfCache.delete(url);
                throw error;
            });
            this.gltfCache.set(url, promise);
        }
        return this.gltfCache.get(url);
    }

    clear() {
        this.gltfCache.clear();
    }
}
