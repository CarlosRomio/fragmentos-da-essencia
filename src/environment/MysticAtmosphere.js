import * as THREE from 'three';
import { getPondDistance } from './Pond.js';
import { getTrailWeight } from './Terrain.js';

export function createMysticAtmosphere(scene, getHeight) {
    const group = new THREE.Group();
    scene.add(group);

    const backdrop = new THREE.Mesh(
        new THREE.CircleGeometry(150, 64),
        new THREE.MeshStandardMaterial({ color: 0x80a67f, roughness: 1 })
    );
    backdrop.rotation.x = -Math.PI / 2;
    backdrop.position.y = -1.7;
    group.add(backdrop);

    const dummy = new THREE.Object3D();
    const hills = new THREE.InstancedMesh(
        new THREE.IcosahedronGeometry(1, 1),
        new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, flatShading: true }),
        22
    );
    for (let i = 0; i < hills.count; i++) {
        const angle = i * Math.PI * 2 / hills.count;
        const radius = 94 + Math.sin(i * 2.7) * 9;
        const height = 8 + (Math.sin(i * 4.3) + 1) * 3;
        dummy.position.set(Math.cos(angle) * radius, -4, Math.sin(angle) * radius);
        dummy.rotation.set(0, angle, 0);
        dummy.scale.set(18 + (i % 3) * 4, height, 15 + (i % 4) * 2);
        dummy.updateMatrix();
        hills.setMatrixAt(i, dummy.matrix);
        hills.setColorAt(i, new THREE.Color([0x78a99d, 0x8db6a4, 0x7ca1ab, 0x9abaaa][i % 4]));
    }
    group.add(hills);

    const clouds = new THREE.InstancedMesh(
        new THREE.IcosahedronGeometry(1, 1),
        new THREE.MeshBasicMaterial({ color: 0xfff8e9 }),
        36
    );
    for (let i = 0; i < clouds.count; i++) {
        const cluster = Math.floor(i / 3);
        const angle = cluster * Math.PI * 2 / 12;
        const x = Math.cos(angle) * 62 + (i % 3 - 1) * 4;
        const z = Math.sin(angle) * 62;
        const y = 24 + Math.sin(cluster * 2.6) * 6 + (i % 3 === 1 ? 1.4 : 0);
        const scale = 3 + (i % 3) * 0.7;
        dummy.position.set(x, y, z);
        dummy.rotation.set(0, angle, 0);
        dummy.scale.set(scale * 1.8, scale * 0.6, scale);
        dummy.updateMatrix();
        clouds.setMatrixAt(i, dummy.matrix);
    }
    group.add(clouds);

    // Sol baixo e quente, com halos suaves em camadas.
    const sun = new THREE.Group();
    sun.position.set(-34, 29, -42);
    group.add(sun);

    const sunCore = new THREE.Mesh(
        new THREE.SphereGeometry(5.2, 24, 16),
        new THREE.MeshBasicMaterial({ color: 0xffe6a6 })
    );
    sun.add(sunCore);

    for (let i = 0; i < 3; i++) {
        const halo = new THREE.Mesh(
            new THREE.SphereGeometry(5.2 + i * 2.1, 20, 14),
            new THREE.MeshBasicMaterial({
                color: i === 0 ? 0xffd58b : 0xffb86b,
                transparent: true,
                opacity: 0.10 - i * 0.02,
                depthWrite: false,
                side: THREE.BackSide
            })
        );
        sun.add(halo);
    }

    // Pequenas flores mágicas distribuídas pelo terreno.
    const flowerCount = 420;
    const stemGeometry = new THREE.CylinderGeometry(0.025, 0.035, 0.38, 4);
    const bloomGeometry = new THREE.OctahedronGeometry(0.13, 0);
    const stemMaterial = new THREE.MeshStandardMaterial({ color: 0x477d50, roughness: 1 });
    const bloomMaterial = new THREE.MeshStandardMaterial({
        color: 0xffffff, emissive: 0x6c3caa, emissiveIntensity: 1.45,
        roughness: 0.45, flatShading: true
    });
    const stems = new THREE.InstancedMesh(stemGeometry, stemMaterial, flowerCount);
    const blooms = new THREE.InstancedMesh(bloomGeometry, bloomMaterial, flowerCount);
    const flowerColors = [0xffa6d9, 0x9be9ff, 0xc5a2ff, 0xffe18e, 0xa7f0c1];

    let seed = 982451653;
    const random = () => {
        seed = (seed * 16807) % 2147483647;
        return (seed - 1) / 2147483646;
    };

    for (let i = 0; i < flowerCount; i++) {
        const angle = random() * Math.PI * 2;
        const radius = 5 + random() * 35;
        const x = Math.cos(angle) * radius;
        const z = Math.sin(angle) * radius;
        if (getPondDistance(x, z, 0.8) < 1 || getTrailWeight(x, z) > 0.7) { i--; continue; }
        const y = getHeight(x, z);
        const scale = 0.65 + random() * 0.8;

        dummy.position.set(x, y + 0.19 * scale, z);
        dummy.rotation.set(0, random() * Math.PI * 2, 0);
        dummy.scale.setScalar(scale);
        dummy.updateMatrix();
        stems.setMatrixAt(i, dummy.matrix);

        dummy.position.y = y + 0.42 * scale;
        dummy.scale.setScalar(scale);
        dummy.updateMatrix();
        blooms.setMatrixAt(i, dummy.matrix);
        blooms.setColorAt(i, new THREE.Color(flowerColors[Math.floor(random() * flowerColors.length)]));
    }

    stems.castShadow = false;
    blooms.castShadow = false;
    group.add(stems, blooms);

    // Vagalumes: pontos de luz que flutuam em torno do jogador e do bosque.
    const fireflyCount = 145;
    const positions = new Float32Array(fireflyCount * 3);
    const phases = new Float32Array(fireflyCount);
    const bases = [];
    for (let i = 0; i < fireflyCount; i++) {
        const x = (random() - 0.5) * 72;
        const z = (random() - 0.5) * 72;
        const y = getHeight(x, z) + 0.7 + random() * 3.2;
        bases.push({ x, y, z });
        phases[i] = random() * Math.PI * 2;
        positions[i * 3] = x;
        positions[i * 3 + 1] = y;
        positions[i * 3 + 2] = z;
    }

    const fireflyGeometry = new THREE.BufferGeometry();
    fireflyGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const fireflies = new THREE.Points(
        fireflyGeometry,
        new THREE.PointsMaterial({
            color: 0xcaffb0, size: 0.14, transparent: true,
            opacity: 0.9, depthWrite: false, sizeAttenuation: true,
            blending: THREE.AdditiveBlending
        })
    );
    group.add(fireflies);

    const glow = new THREE.PointLight(0x9beaff, 18, 16, 2);
    glow.position.set(0, getHeight(0, 0) + 4.5, 0);
    group.add(glow);

    function update(delta, elapsed) {
        clouds.position.x = Math.sin(elapsed * 0.025) * 2;
        for (let i = 0; i < fireflyCount; i++) {
            const base = bases[i];
            const phase = phases[i];
            positions[i * 3] = base.x + Math.sin(elapsed * 0.55 + phase) * 0.35;
            positions[i * 3 + 1] = base.y + Math.sin(elapsed * 1.2 + phase) * 0.35;
            positions[i * 3 + 2] = base.z + Math.cos(elapsed * 0.45 + phase) * 0.35;
        }
        fireflyGeometry.attributes.position.needsUpdate = true;
        glow.intensity = 16 + Math.sin(elapsed * 1.7) * 3;
    }

    return { group, update };
}
