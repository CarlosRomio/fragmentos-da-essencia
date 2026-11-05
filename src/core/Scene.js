
import * as THREE from 'three';

export function createScene() {
    const scene = new THREE.Scene();

    scene.background = new THREE.Color(0x9ebbc0);
    scene.fog = new THREE.Fog(0x9ebbc0, 35, 100);

    // Iluminação ambiente
    const ambientLight = new THREE.HemisphereLight(
        0xddeeff,
        0x536044,
        2.0
    );

    scene.add(ambientLight);

    // Luz solar
    const sunlight = new THREE.DirectionalLight(
        0xffe5bd,
        3.0
    );

    sunlight.position.set(-20, 30, 15);
    sunlight.castShadow = true;

    sunlight.shadow.mapSize.set(1024, 1024);

    sunlight.shadow.camera.left = -25;
    sunlight.shadow.camera.right = 25;
    sunlight.shadow.camera.top = 25;
    sunlight.shadow.camera.bottom = -25;

    sunlight.shadow.camera.near = 1;
    sunlight.shadow.camera.far = 70;

    sunlight.shadow.bias = -0.0005;

    scene.add(sunlight);

    return scene;
}
