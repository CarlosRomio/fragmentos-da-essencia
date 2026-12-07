import * as THREE from 'three';
import { Water } from 'three/addons/objects/Water2.js';
import { createStoneMaterial } from '../materials/TextureLibrary.js';

export const POND = Object.freeze({
    x: 26,
    z: 18,
    radiusX: 6.5,
    radiusZ: 5.2,
    waterLevel: 0.1
});

export function getPondDistance(x, z, padding = 0) {
    return Math.hypot(
        (x - POND.x) / (POND.radiusX + padding),
        (z - POND.z) / (POND.radiusZ + padding)
    );
}

function createWaterNormals(phase) {
    const size = 64;
    const pixels = new Uint8Array(size * size * 4);
    for (let y = 0; y < size; y++) {
        for (let x = 0; x < size; x++) {
            const u = x / size * Math.PI * 2;
            const v = y / size * Math.PI * 2;
            const i = (y * size + x) * 4;
            pixels[i] = 128 + Math.sin(u * 3 + v * 2 + phase) * 9;
            pixels[i + 1] = 128 + Math.cos(v * 3 - u * 2 + phase) * 9;
            pixels[i + 2] = 255;
            pixels[i + 3] = 255;
        }
    }
    const texture = new THREE.DataTexture(pixels, size, size);
    texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
    texture.magFilter = texture.minFilter = THREE.LinearFilter;
    texture.needsUpdate = true;
    return texture;
}

export function createPond(scene, getHeight) {
    const group = new THREE.Group();
    group.name = 'MoonwaterPond';
    group.position.set(POND.x, POND.waterLevel, POND.z);
    scene.add(group);

    const geometry = new THREE.CircleGeometry(1, 64);
    const water = new Water(geometry, {
        color: 0xd1fff5,
        textureWidth: 512,
        textureHeight: 512,
        clipBias: 0.003,
        reflectivity: 0.42,
        flowDirection: new THREE.Vector2(0.7, 0.3),
        flowSpeed: 0.018,
        scale: 2.5,
        normalMap0: createWaterNormals(0),
        normalMap1: createWaterNormals(Math.PI / 2)
    });
    water.name = 'ReflectivePondWater';
    water.rotation.x = -Math.PI / 2;
    water.scale.set(POND.radiusX * 0.96, POND.radiusZ * 0.96, 1);
    group.add(water);

    const shallows = new THREE.Mesh(
        new THREE.RingGeometry(0.78, 0.96, 64),
        new THREE.MeshBasicMaterial({
            color: 0xb7f3d9,
            transparent: true,
            opacity: 0.26,
            depthWrite: false,
            side: THREE.DoubleSide
        })
    );
    shallows.rotation.x = -Math.PI / 2;
    shallows.scale.set(POND.radiusX, POND.radiusZ, 1);
    shallows.position.y = 0.012;
    group.add(shallows);

    const dummy = new THREE.Object3D();
    const stones = new THREE.InstancedMesh(
        new THREE.IcosahedronGeometry(1, 0),
        createStoneMaterial(),
        22
    );
    // O material das rochas do campo usa cores por vértice; estas usam apenas cor por instância.
    stones.material.vertexColors = false;
    stones.castShadow = true;
    stones.receiveShadow = true;
    for (let i = 0; i < stones.count; i++) {
        const angle = i * Math.PI * 2 / stones.count;
        const radius = 1.05 + Math.sin(i * 3.1) * 0.04;
        const x = Math.cos(angle) * POND.radiusX * radius;
        const z = Math.sin(angle) * POND.radiusZ * radius;
        dummy.position.set(x, getHeight(POND.x + x, POND.z + z) - POND.waterLevel + 0.08, z);
        dummy.rotation.set(i * 0.13, angle, 0);
        dummy.scale.set(0.23 + (i % 3) * 0.13, 0.15 + (i % 4) * 0.06, 0.25 + (i % 2) * 0.18);
        dummy.updateMatrix();
        stones.setMatrixAt(i, dummy.matrix);
        stones.setColorAt(i, new THREE.Color(i % 3 === 0 ? 0x97ad91 : 0xb6b8ae));
    }
    group.add(stones);

    const lilies = new THREE.InstancedMesh(
        new THREE.CircleGeometry(0.42, 8, 0.15, Math.PI * 2 - 0.3),
        new THREE.MeshStandardMaterial({ color: 0x71ac77, roughness: 0.85, side: THREE.DoubleSide }),
        9
    );
    const blooms = new THREE.InstancedMesh(
        new THREE.OctahedronGeometry(0.15, 0),
        new THREE.MeshStandardMaterial({
            color: 0xffd5ec, emissive: 0xd46ca8, emissiveIntensity: 0.5, flatShading: true
        }),
        3
    );
    for (let i = 0; i < lilies.count; i++) {
        const angle = i * 2.4;
        const radius = 0.3 + (i % 3) * 0.2;
        const x = Math.cos(angle) * POND.radiusX * radius;
        const z = Math.sin(angle) * POND.radiusZ * radius;
        dummy.position.set(x, 0.04, z);
        dummy.rotation.set(-Math.PI / 2, 0, angle);
        dummy.scale.setScalar(0.8 + (i % 3) * 0.15);
        dummy.updateMatrix();
        lilies.setMatrixAt(i, dummy.matrix);
        if (i % 3 === 0) {
            dummy.position.y = 0.16;
            dummy.rotation.set(0, angle, 0);
            dummy.scale.set(1, 0.65, 1);
            dummy.updateMatrix();
            blooms.setMatrixAt(i / 3, dummy.matrix);
        }
    }
    group.add(lilies, blooms);

    const ripples = Array.from({ length: 4 }, (_, i) => {
        const ring = new THREE.Mesh(
            new THREE.RingGeometry(0.96, 1, 48),
            new THREE.MeshBasicMaterial({
                color: 0xe2fff1,
                transparent: true,
                opacity: 0,
                depthWrite: false,
                side: THREE.DoubleSide
            })
        );
        ring.rotation.x = -Math.PI / 2;
        ring.position.set(Math.sin(i * 2.3) * 2.6, 0.025, Math.cos(i * 2.3) * 1.8);
        group.add(ring);
        return ring;
    });

    return {
        group,
        update(delta, elapsed) {
            for (let i = 0; i < ripples.length; i++) {
                const phase = (elapsed * 0.18 + i / ripples.length) % 1;
                ripples[i].scale.setScalar(0.3 + phase * 1.6);
                ripples[i].material.opacity = Math.sin(phase * Math.PI) * 0.22;
            }
            lilies.position.y = Math.sin(elapsed * 1.1) * 0.009;
            blooms.position.y = lilies.position.y;
        }
    };
}
