import * as THREE from 'three';
import { MothWisp } from './species/MothWisp.js';
import { createSeededRandom, randomRange } from '../../environment/scattering/ScatterField.js';
import { VALE_BIOMES } from '../../environment/biomes/ValeEsquecido.js';

/**
 * Fauna ambiente de baixo custo: somente as pequenas mariposas-lume são
 * atualizadas; seus materiais emissivos não criam PointLights adicionais.
 */
export class WildlifeManager {
    constructor(scene, getHeight, { count = 7, seed = 21771 } = {}) {
        this.group = new THREE.Group();
        this.group.name = 'Wildlife';
        this.creatures = [];
        this.random = createSeededRandom(seed);

        const zones = [VALE_BIOMES.enchanted, VALE_BIOMES.wetland];
        for (let i = 0; i < count; i++) {
            const zone = zones[i % zones.length];
            const angle = this.random() * Math.PI * 2;
            const radius = randomRange(this.random, 2.5, zone.radius * 0.72);
            const home = {
                x: zone.center[0] + Math.cos(angle) * radius,
                z: zone.center[1] + Math.sin(angle) * radius
            };

            const moth = new MothWisp({
                home,
                getHeight,
                seed: i + 1,
                palette: i % 4
            });
            this.creatures.push(moth);
            this.group.add(moth.group);
        }

        scene.add(this.group);
    }

    update(delta, elapsed, playerPosition = new THREE.Vector3()) {
        for (const creature of this.creatures) {
            creature.update(delta, elapsed, playerPosition);
        }
    }

    dispose() {
        this.group.traverse((object) => {
            if (!object.isMesh) return;
            object.geometry?.dispose();
            if (Array.isArray(object.material)) {
                object.material.forEach((material) => material.dispose());
            } else {
                object.material?.dispose();
            }
        });
        this.group.removeFromParent();
        this.creatures.length = 0;
    }
}
