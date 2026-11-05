
import * as THREE from 'three';

export function createVegetation(scene, getHeight) {
    const treeCount = 45;
    const rockCount = 65;

    let seed = 12345;

    function random() {
        seed = (seed * 16807) % 2147483647;
        return (seed - 1) / 2147483646;
    }

    // Geometrias compartilhadas
    const trunkGeometry = new THREE.CylinderGeometry(
        0.2, 0.35, 2, 5
    );

    const foliageGeometry = new THREE.ConeGeometry(
        1.5, 3.5, 5
    );

    const rockGeometry = new THREE.DodecahedronGeometry(
        1, 0
    );

    // Materiais compartilhados
    const trunkMaterial = new THREE.MeshStandardMaterial({
        color: 0x705039,
        flatShading: true
    });

    const foliageMaterial = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        flatShading: true
    });

    const rockMaterial = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        roughness: 1,
        flatShading: true
    });

    // InstancedMesh: troncos
    const trunks = new THREE.InstancedMesh(
        trunkGeometry,
        trunkMaterial,
        treeCount
    );

    // InstancedMesh: copas
    const foliage = new THREE.InstancedMesh(
        foliageGeometry,
        foliageMaterial,
        treeCount * 3
    );

    // InstancedMesh: pedras
    const rocks = new THREE.InstancedMesh(
        rockGeometry,
        rockMaterial,
        rockCount
    );

    const dummy = new THREE.Object3D();

    const foliageColors = [
        new THREE.Color(0x315d3c),
        new THREE.Color(0x426e43),
        new THREE.Color(0x547d49)
    ];

    let actualTreeCount = 0;
    let actualFoliageCount = 0;
    const colliders = [];

    // Geração das árvores
    for (let i = 0; i < treeCount; i++) {
        const x = (random() - 0.5) * 70;
        const z = (random() - 0.5) * 70;

        if (Math.hypot(x, z) < 9) {
            continue;
        }

        const groundHeight = getHeight(x, z);
        const scale = 0.8 + random() * 0.7;
        colliders.push({ x, z, radius: 0.48 * scale });

        // Tronco
        dummy.position.set(
            x,
            groundHeight + scale,
            z
        );

        dummy.rotation.set(0, random() * Math.PI * 2, 0);
        dummy.scale.setScalar(scale);
        dummy.updateMatrix();

        trunks.setMatrixAt(
            actualTreeCount++,
            dummy.matrix
        );

        // Copas
        for (let j = 0; j < 3; j++) {
            const radius = 1.5 - j * 0.25;
            const height = 3.5 - j * 0.4;

            dummy.position.set(
                x,
                groundHeight + scale * (
                    2 + j * 0.9 + height * 0.25
                ),
                z
            );

            dummy.rotation.set(0, random() * Math.PI * 2, 0);

            dummy.scale.set(
                scale * radius / 1.5,
                scale * height / 3.5,
                scale * radius / 1.5
            );

            dummy.updateMatrix();

            foliage.setMatrixAt(
                actualFoliageCount,
                dummy.matrix
            );

            foliage.setColorAt(
                actualFoliageCount,
                foliageColors[Math.floor(random() * 3)]
            );

            actualFoliageCount++;
        }
    }

    trunks.count = actualTreeCount;
    foliage.count = actualFoliageCount;

    trunks.castShadow = true;
    foliage.castShadow = false;

    // Geração das pedras
    let actualRockCount = 0;
    for (let i = 0; i < rockCount; i++) {
        const x = (random() - 0.5) * 75;
        const z = (random() - 0.5) * 75;
        if (Math.hypot(x, z) < 6) continue;

        const color = new THREE.Color().setHSL(
            0.08,
            0.12,
            0.32 + random() * 0.15
        );

        dummy.position.set(
            x,
            getHeight(x, z) + 0.2,
            z
        );

        dummy.rotation.set(
            random(),
            random() * Math.PI,
            random()
        );

        dummy.scale.set(
            1 + random(),
            0.5 + random() * 0.5,
            1 + random()
        );

        dummy.updateMatrix();

        rocks.setMatrixAt(actualRockCount, dummy.matrix);
        colliders.push({ x, z, radius: 0.72 * Math.max(dummy.scale.x, dummy.scale.z) });
        rocks.setColorAt(actualRockCount, color);
        actualRockCount++;
    }
    rocks.count = actualRockCount;

    rocks.castShadow = false;
    rocks.receiveShadow = true;

    scene.add(trunks);
    scene.add(foliage);
    scene.add(rocks);

    return { trunks, foliage, rocks, colliders };
}
