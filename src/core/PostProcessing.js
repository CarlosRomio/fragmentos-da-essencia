import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

// Bloom discreto: realça fontes emissivas sem lavar toda a imagem.
export function createPostProcessing(renderer, scene, camera) {
    const composer = new EffectComposer(renderer);
    composer.addPass(new RenderPass(scene, camera));

    const bloom = new UnrealBloomPass(
        new THREE.Vector2(window.innerWidth, window.innerHeight),
        0.42, // strength
        0.62, // radius
        0.82  // threshold
    );
    composer.addPass(bloom);
    composer.addPass(new OutputPass());

    composer.setPixelRatio(Math.min(window.devicePixelRatio, 1.25));
    composer.setSize(window.innerWidth, window.innerHeight);
    return composer;
}
