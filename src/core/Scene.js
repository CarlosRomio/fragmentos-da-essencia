import * as THREE from 'three';

export function createScene() {
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x8fd3e8);
    scene.fog = new THREE.FogExp2(0xa4d8df, 0.0065);

    const hemisphere = new THREE.HemisphereLight(0xd9f4ff, 0x8b7b55, 2.15);
    scene.add(hemisphere);

    const sunlight = new THREE.DirectionalLight(0xffd28a, 3.4);
    sunlight.position.set(-25, 34, -18);
    sunlight.castShadow = true;
    sunlight.shadow.mapSize.set(1536, 1536);
    sunlight.shadow.camera.left = -35;
    sunlight.shadow.camera.right = 35;
    sunlight.shadow.camera.top = 35;
    sunlight.shadow.camera.bottom = -35;
    sunlight.shadow.camera.near = 1;
    sunlight.shadow.camera.far = 90;
    sunlight.shadow.bias = -0.00035;
    sunlight.shadow.normalBias = 0.025;
    scene.add(sunlight);
    scene.add(sunlight.target);

    const fill = new THREE.DirectionalLight(0x9bc8ff, 0.85);
    fill.position.set(20, 12, 24);
    scene.add(fill);

    const warmBounce = new THREE.PointLight(0xffb66e, 18, 42, 2);
    warmBounce.position.set(-12, 8, -8);
    scene.add(warmBounce);

    const coolBounce = new THREE.PointLight(0x65dfff, 13, 34, 2);
    coolBounce.position.set(12, 5, 10);
    scene.add(coolBounce);

    return scene;
}
