import * as THREE from 'three';
import { createPond, getPondDistance } from './Pond.js';
import { getTrailWeight } from './Terrain.js';

// Elementos decorativos agrupados em InstancedMesh para manter baixo o custo de draw calls.
export function createMysticGarden(scene, getHeight) {
    const group = new THREE.Group();
    scene.add(group);
    let seed = 73471;
    const random = () => { seed = (seed * 48271) % 2147483647; return (seed - 1) / 2147483646; };
    const dummy = new THREE.Object3D();

    const pond = createPond(group, getHeight);

    // Cogumelos fantásticos em pequenos agrupamentos.
    const mushroomCount = 130;
    const stems = new THREE.InstancedMesh(
        new THREE.CylinderGeometry(0.10, 0.15, 0.48, 6),
        new THREE.MeshStandardMaterial({ color: 0xf0d9bd, roughness: 0.8, flatShading: true }),
        mushroomCount
    );
    const caps = new THREE.InstancedMesh(
        new THREE.SphereGeometry(0.28, 7, 5),
        new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.55, emissive: 0x301044, emissiveIntensity: 0.35, flatShading: true }),
        mushroomCount
    );
    const capColors = [0xe85e9c, 0x9a70e8, 0xf1a84c, 0x54c9c2];
    for (let i = 0; i < mushroomCount; i++) {
        const a = random() * Math.PI * 2, r = 8 + random() * 31;
        const x = Math.cos(a) * r, z = Math.sin(a) * r;
        if (getPondDistance(x, z, 1) < 1 || getTrailWeight(x, z) > 0.7) { i--; continue; }
        const y = getHeight(x, z), scale = 0.55 + random() * 0.95;
        dummy.position.set(x, y + 0.24 * scale, z); dummy.scale.setScalar(scale); dummy.rotation.set(0, random() * 6.28, 0); dummy.updateMatrix(); stems.setMatrixAt(i, dummy.matrix);
        dummy.position.y = y + 0.51 * scale; dummy.scale.set(1.0 * scale, 0.62 * scale, 1.0 * scale); dummy.updateMatrix(); caps.setMatrixAt(i, dummy.matrix);
        caps.setColorAt(i, new THREE.Color(capColors[Math.floor(random() * capColors.length)]));
    }
    group.add(stems, caps);

    // Tufts of stylized grass with alternating jade, mint and golden tones.
    const grassCount = 1100;
    const grassGeometry = new THREE.BufferGeometry();
    const blades = [];
    for (let blade = 0; blade < 3; blade++) {
        const angle = blade * Math.PI / 3;
        const x = Math.cos(angle) * 0.13, z = Math.sin(angle) * 0.13;
        blades.push(-x, 0, -z, x, 0, z, x * 0.8, 0.4 + blade * 0.09, z * 0.8);
    }
    grassGeometry.setAttribute('position', new THREE.Float32BufferAttribute(blades, 3));
    grassGeometry.computeVertexNormals();
    const grassMaterial = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, flatShading: true, side: THREE.DoubleSide });
    const grass = new THREE.InstancedMesh(grassGeometry, grassMaterial, grassCount);
    const grassColors = [0x6f9e58, 0x88af62, 0xa7bf73, 0xb6b979, 0x74a777];
    for (let i = 0; i < grassCount; i++) {
        const x = (random() - 0.5) * 76, z = (random() - 0.5) * 76;
        if (Math.hypot(x, z) < 3 || getPondDistance(x, z, 0.8) < 1 || getTrailWeight(x, z) > 0.6) { i--; continue; }
        const scale = 0.45 + random() * 0.9;
        dummy.position.set(x, getHeight(x, z), z);
        dummy.rotation.set((random() - 0.5) * 0.25, random() * 6.28, (random() - 0.5) * 0.25);
        dummy.scale.set(scale, scale, scale); dummy.updateMatrix(); grass.setMatrixAt(i, dummy.matrix);
        grass.setColorAt(i, new THREE.Color(grassColors[Math.floor(random() * grassColors.length)]));
    }
    group.add(grass);

    // Pedras rúnicas pequenas, com marcas luminosas.
    const runeCount = 18;
    const runeStones = new THREE.InstancedMesh(
        new THREE.DodecahedronGeometry(0.62, 0),
        new THREE.MeshStandardMaterial({ color: 0x777e91, roughness: 0.9, flatShading: true }), runeCount
    );
    const runeMarks = new THREE.InstancedMesh(
        new THREE.BoxGeometry(0.055, 0.48, 0.055),
        new THREE.MeshStandardMaterial({ color: 0x9cf5ff, emissive: 0x31c9ff, emissiveIntensity: 2.2, roughness: 0.3 }), runeCount
    );
    const lights = [];
    for (let i = 0; i < runeCount; i++) {
        const a = random() * Math.PI * 2, r = 11 + random() * 29;
        const x = Math.cos(a) * r, z = Math.sin(a) * r, y = getHeight(x, z);
        if (getPondDistance(x, z, 1.3) < 1) { i--; continue; }
        const scale = 0.7 + random() * 0.7;
        dummy.position.set(x, y + 0.45 * scale, z); dummy.rotation.set(random() * 0.4, random() * 6.28, random() * 0.3); dummy.scale.set(scale, 1.2 * scale, scale); dummy.updateMatrix(); runeStones.setMatrixAt(i, dummy.matrix);
        dummy.position.set(x, y + 0.72 * scale, z); dummy.rotation.set(0, random() * 6.28, Math.PI / 7); dummy.scale.setScalar(scale); dummy.updateMatrix(); runeMarks.setMatrixAt(i, dummy.matrix);
        if (i % 4 === 0) {
            const light = new THREE.PointLight(i % 8 === 0 ? 0x69dcff : 0xd58aff, 9, 9, 2);
            light.position.set(x, y + 1.1, z); group.add(light); lights.push(light);
        }
    }
    group.add(runeStones, runeMarks);

    // Pequenas esferas suspensas em torno de algumas áreas mágicas.
    const orbCount = 34;
    const orbGeometry = new THREE.OctahedronGeometry(0.16, 0);
    const orbMaterial = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0x8c5bff, emissiveIntensity: 2.4, roughness: 0.2, flatShading: true });
    const orbs = new THREE.InstancedMesh(orbGeometry, orbMaterial, orbCount);
    const orbBases = [];
    for (let i = 0; i < orbCount; i++) {
        const x = (random() - 0.5) * 62, z = (random() - 0.5) * 62;
        const y = getHeight(x, z) + 1.2 + random() * 2.4;
        orbBases.push({ x, y, z, phase: random() * Math.PI * 2 });
        dummy.position.set(x, y, z); dummy.scale.setScalar(0.65 + random() * 0.8); dummy.updateMatrix(); orbs.setMatrixAt(i, dummy.matrix);
        orbs.setColorAt(i, new THREE.Color([0x9df5ff, 0xffa6dc, 0xffdf8c, 0xb9a0ff][i % 4]));
    }
    group.add(orbs);

    function update(delta, elapsed) {
        pond.update(delta, elapsed);
        for (let i = 0; i < orbCount; i++) {
            const b = orbBases[i];
            dummy.position.set(b.x + Math.sin(elapsed * 0.7 + b.phase) * 0.16, b.y + Math.sin(elapsed * 1.4 + b.phase) * 0.32, b.z + Math.cos(elapsed * 0.6 + b.phase) * 0.16);
            dummy.rotation.set(elapsed * 0.4, elapsed * 0.8 + b.phase, 0);
            dummy.scale.setScalar(0.7 + 0.12 * Math.sin(elapsed * 2 + b.phase)); dummy.updateMatrix(); orbs.setMatrixAt(i, dummy.matrix);
        }
        orbs.instanceMatrix.needsUpdate = true;
        lights.forEach((light, i) => { light.intensity = 7 + Math.sin(elapsed * 1.6 + i) * 2.5; });
    }
    return { group, update };
}
