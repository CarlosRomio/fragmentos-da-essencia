import * as THREE from 'three';

export function createScene() {
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x91c8dc);
    scene.fog = new THREE.FogExp2(0xb3d9d9, 0.0052);

    // Luz hemisférica: céu frio + reflexão difusa quente do solo.
    const hemisphere = new THREE.HemisphereLight(0xc8eaff, 0x79634c, 1.55);
    scene.add(hemisphere);

    // Sol principal: luz direcional com sombras de maior resolução.
    const sunlight = new THREE.DirectionalLight(0xffd5a0, 3.8);
    sunlight.position.set(-28, 42, -22);
    sunlight.castShadow = true;
    sunlight.shadow.mapSize.set(2048, 2048);
    sunlight.shadow.camera.left = -30;
    sunlight.shadow.camera.right = 30;
    sunlight.shadow.camera.top = 30;
    sunlight.shadow.camera.bottom = -30;
    sunlight.shadow.camera.near = 1;
    sunlight.shadow.camera.far = 100;
    sunlight.shadow.bias = -0.00018;
    sunlight.shadow.normalBias = 0.018;
    sunlight.shadow.radius = 3;
    sunlight.target.position.set(0, 0, 0);
    scene.add(sunlight, sunlight.target);

    // Preenchimento frio para preservar detalhe nas sombras.
    const skyFill = new THREE.DirectionalLight(0x9bcfff, 1.05);
    skyFill.position.set(22, 18, 26);
    scene.add(skyFill);

    // Luzes de bounce coloridas em pontos do cenário.
    const bounceLights = [
        [0xffb66e, 22, [-13, 7, -10], 38],
        [0x69dfff, 18, [13, 5, 9], 32],
        [0xc18aff, 13, [5, 4, -18], 26],
        [0x8dffcb, 10, [-20, 3, 15], 22]
    ];

    for (const [color, intensity, position, distance] of bounceLights) {
        const light = new THREE.PointLight(color, intensity, distance, 2);
        light.position.set(...position);
        scene.add(light);
    }

    return scene;
}
