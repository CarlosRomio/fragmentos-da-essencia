
import * as THREE from 'three';

export function getTerrainHeight(x, z) {
    return (
        Math.sin(x * 0.12) * 0.7 +
        Math.cos(z * 0.1) * 0.55 +
        Math.sin((x + z) * 0.07) * 0.3
    );
}

export function createTerrain(scene) {
    const geometry = new THREE.PlaneGeometry(
        90,
        90,
        90,
        90
    );

    const positions = geometry.attributes.position;

    for (let i = 0; i < positions.count; i++) {
        const x = positions.getX(i);
        const z = -positions.getY(i);

        positions.setZ(
            i,
            getTerrainHeight(x, z)
        );
    }

    geometry.rotateX(-Math.PI / 2);
    geometry.computeVertexNormals();

    const material = new THREE.MeshStandardMaterial({
        color: 0x58794b,
        roughness: 1,
        flatShading: true
    });

    const terrain = new THREE.Mesh(
        geometry,
        material
    );

    terrain.receiveShadow = true;

    scene.add(terrain);

    return terrain;
}
