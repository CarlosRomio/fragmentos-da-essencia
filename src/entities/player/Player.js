import * as THREE from 'three';
import { PlayerModel } from './PlayerModel.js';
import { PlayerController } from './PlayerController.js';
import { PlayerAnimation } from './PlayerAnimation.js';

/** Fachada pública do personagem: mantém a API usada pelo restante do jogo. */
export class Player {
    constructor(scene, getTerrainHeight, options = {}) {
        this.getTerrainHeight = getTerrainHeight;
        this.group = new THREE.Group();
        this.group.position.set(0, getTerrainHeight(0, 0), 0);

        this.model = new PlayerModel(this.group);
        this.controller = new PlayerController(this.group, getTerrainHeight, {
            speed: 5,
            runMultiplier: 1.8,
            colliders: options.colliders ?? []
        });
        this.animation = new PlayerAnimation(this.model);

        // Aliases mantêm compatibilidade com código que acessava os pivôs diretamente.
        this.upperBody = this.model.upperBody;
        this.headGroup = this.model.head;
        this.leftArm = this.model.leftArm;
        this.rightArm = this.model.rightArm;
        this.leftLeg = this.model.leftLeg;
        this.rightLeg = this.model.rightLeg;
        this.leftElbow = this.model.leftElbow;
        this.rightElbow = this.model.rightElbow;
        this.capePivot = this.model.capePivot;
        this.materials = this.model.materials;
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
