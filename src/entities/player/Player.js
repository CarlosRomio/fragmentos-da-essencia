import * as THREE from 'three';
import { PlayerModel } from './PlayerModel.js';
import { PlayerController } from './PlayerController.js';
import { PlayerAnimation } from './PlayerAnimation.js';
import { ASSET_MANIFEST } from '../../assets/AssetManifest.js';

/**
 * Fachada pública do protagonista.
 * Mantém a API group/update/dispose usada pela câmera e pelo loop do jogo.
 */
export class Player {
    constructor(scene, getTerrainHeight, options = {}) {
        this.getTerrainHeight = getTerrainHeight;

        this.group = new THREE.Group();
        this.group.name = 'PlayerRoot';
        this.group.position.set(-3, getTerrainHeight(-3, 0), 0);

        this.model = new PlayerModel(this.group, {
            url: options.modelUrl ?? ASSET_MANIFEST.characters.adventurer,
            scale: options.modelScale ?? 0.86,
            assetManager: options.assetManager ?? null
        });

        this.controller = new PlayerController(this.group, getTerrainHeight, {
            speed: options.speed ?? 5,
            runMultiplier: options.runMultiplier ?? 1.8,
            jumpVelocity: options.jumpVelocity ?? 7,
            gravity: options.gravity ?? 18,
            colliders: options.colliders ?? [],
            collisionRadius: options.collisionRadius ?? 0.38
        });

        this.animation = new PlayerAnimation(this.model);
        this.speed = this.controller.speed;
        this.runMultiplier = this.controller.runMultiplier;

        scene.add(this.group);
    }

    update(delta, elapsed, cameraYaw = 0) {
        const movement = this.controller.update(delta, cameraYaw);
        this.animation.update(delta, movement);
    }

    dispose() {
        this.controller.dispose();
        this.model.dispose();
        this.group.removeFromParent();
    }
}
