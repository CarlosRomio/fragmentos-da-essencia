
import * as THREE from 'three';

export function createCamera() {
    const camera = new THREE.PerspectiveCamera(
        60,
        window.innerWidth / window.innerHeight,
        0.1,
        200
    );

    camera.position.set(0, 5, 8);

    return camera;
}
