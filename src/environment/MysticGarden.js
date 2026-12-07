import * as THREE from 'three';

// Elementos decorativos agrupados em InstancedMesh para manter baixo o custo de draw calls.
export function createMysticGarden(scene, getHeight) {
    const group = new THREE.Group();
    scene.add(group);
    let seed = 73471;
    const random = () => { seed = (seed * 48271) % 2147483647; return (seed - 1) / 2147483646; };
    const dummy = new THREE.Object3D();

    // Cogumelos fantásticos em pequenos agrupamentos.
    const mushroomCount = 72;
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
        const y = getHeight(x, z), scale = 0.55 + random() * 0.95;
        dummy.position.set(x, y + 0.24 * scale, z); dummy.scale.setScalar(scale); dummy.rotation.y = random() * 6.28; dummy.updateMatrix(); stems.setMatrixAt(i, dummy.matrix);
        dummy.position.y = y + 0.51 * scale; dummy.scale.set(1.0 * scale, 0.62 * scale, 1.0 * scale); dummy.updateMatrix(); caps.setMatrixAt(i, dummy.matrix);
        caps.setColorAt(i, new THREE.Color(capColors[Math.floor(random() * capColors.length)]));
    }
    group.add(stems, caps);

    // Tufts of stylized grass with alternating jade, mint and golden tones.
    const grassCount = 520;
    const grassGeometry = new THREE.ConeGeometry(0.13, 0.72, 3);
    const grassMaterial = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, flatShading: true, side: THREE.DoubleSide });
    const grass = new THREE.InstancedMesh(grassGeometry, grassMaterial, grassCount);
    const grassColors = [0x4d9b68, 0x72bd78, 0x9bcf82, 0xc3b86b, 0x4dada0];
    for (let i = 0; i < grassCount; i++) {
        const x = (random() - 0.5) * 76, z = (random() - 0.5) * 76;
        if (Math.hypot(x, z) < 5.5) { i--; continue; }
        const scale = 0.45 + random() * 0.9;
        dummy.position.set(x, getHeight(x, z) + 0.30 * scale, z);
        dummy.rotation.set((random() - 0.5) * 0.25, random() * 6.28, (random() - 0.5) * 0.25);
        dummy.scale.set(scale, scale, scale); dummy.updateMatrix(); grass.setMatrixAt(i, dummy.matrix);
        grass.setColorAt(i, new THREE.Color(grassColors[Math.floor(random() * grassColors.length)]));
    }
    group.add(grass);

    // Inscrições rúnicas baixas no solo. As antigas pedras dodecaédricas foram
    // removidas: eram obstáculos sem collider e podiam encobrir o jogador.
    // Os sinais agora são apenas grafismos planos, sem volume de colisão.
    const runeCount = 18;
    const runeGeometry = new THREE.RingGeometry(0.22, 0.31, 16);
    const runeMaterial = new THREE.MeshStandardMaterial({
        color: 0x8eeaf2,
        emissive: 0x2aa9c5,
        emissiveIntensity: 0.72,
        roughness: 0.48,
        transparent: true,
        opacity: 0.66,
        depthWrite: false,
        side: THREE.DoubleSide
    });
    const runeRings = new THREE.InstancedMesh(runeGeometry, runeMaterial, runeCount);
    runeRings.name = 'GroundRuneMarks';

    const tickGeometry = new THREE.BoxGeometry(0.18, 0.018, 0.035);
    const tickMaterial = new THREE.MeshStandardMaterial({
        color: 0xb8f6f2,
        emissive: 0x42bdd0,
        emissiveIntensity: 0.55,
        roughness: 0.5,
        transparent: true,
        opacity: 0.72,
        depthWrite: false
    });
    const runeTicks = new THREE.InstancedMesh(tickGeometry, tickMaterial, runeCount * 2);
    runeTicks.name = 'GroundRuneTicks';

    const lights = [];
    let tickIndex = 0;
    for (let i = 0; i < runeCount; i++) {
        const a = random() * Math.PI * 2;
        const r = 11 + random() * 29;
        const x = Math.cos(a) * r;
        const z = Math.sin(a) * r;
        const y = getHeight(x, z) + 0.018;
        const scale = 0.62 + random() * 0.55;
        const yaw = random() * Math.PI * 2;

        dummy.position.set(x, y, z);
        dummy.rotation.set(-Math.PI / 2, 0, yaw);
        dummy.scale.setScalar(scale);
        dummy.updateMatrix();
        runeRings.setMatrixAt(i, dummy.matrix);
        runeRings.setColorAt(i, new THREE.Color(i % 3 === 0 ? 0x8fe8f2 : 0x9a8de8));

        for (let mark = 0; mark < 2; mark++) {
            dummy.position.set(
                x + Math.cos(yaw + mark * Math.PI) * 0.19 * scale,
                y + 0.004,
                z + Math.sin(yaw + mark * Math.PI) * 0.19 * scale
            );
            dummy.rotation.set(0, yaw + mark * 0.35, 0);
            dummy.scale.set(scale, 1, scale);
            dummy.updateMatrix();
            runeTicks.setMatrixAt(tickIndex, dummy.matrix);
            runeTicks.setColorAt(tickIndex, new THREE.Color(0xb8f6f2));
            tickIndex++;
        }

        // Apenas três fontes reais de luz no conjunto; as demais marcas usam emissive.
        if (i % 6 === 0) {
            const light = new THREE.PointLight(i % 12 === 0 ? 0x69dcff : 0xd58aff, 3.2, 5.5, 2);
            light.position.set(x, y + 0.28, z);
            group.add(light);
            lights.push(light);
        }
    }
    runeRings.instanceMatrix.needsUpdate = true;
    runeTicks.count = tickIndex;
    runeTicks.instanceMatrix.needsUpdate = true;
    group.add(runeRings, runeTicks);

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
        for (let i = 0; i < orbCount; i++) {
            const b = orbBases[i];
            dummy.position.set(b.x + Math.sin(elapsed * 0.7 + b.phase) * 0.16, b.y + Math.sin(elapsed * 1.4 + b.phase) * 0.32, b.z + Math.cos(elapsed * 0.6 + b.phase) * 0.16);
            dummy.rotation.set(elapsed * 0.4, elapsed * 0.8 + b.phase, 0);
            dummy.scale.setScalar(0.7 + 0.12 * Math.sin(elapsed * 2 + b.phase)); dummy.updateMatrix(); orbs.setMatrixAt(i, dummy.matrix);
        }
        orbs.instanceMatrix.needsUpdate = true;
        lights.forEach((light, i) => { light.intensity = 2.8 + Math.sin(elapsed * 1.3 + i) * 0.6; });
    }
    return { group, update };
}
