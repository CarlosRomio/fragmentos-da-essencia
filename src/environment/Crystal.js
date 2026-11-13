
import * as THREE from 'three';

export function createCrystal(scene, getHeight) {
    const group = new THREE.Group();

    group.position.y = getHeight(0, 0);

    // Base de pedra
    const pedestalGeometry = new THREE.CylinderGeometry(
        1.3, 1.6, 0.7, 6
    );

    const stoneMaterial = new THREE.MeshStandardMaterial({
        color: 0x686b70,
        roughness: 0.9,
        flatShading: true
    });

    const pedestal = new THREE.Mesh(
        pedestalGeometry,
        stoneMaterial
    );

    pedestal.position.y = 0.35;
    pedestal.castShadow = true;
    pedestal.receiveShadow = true;

    group.add(pedestal);

    // Anel luminoso
    const ringGeometry = new THREE.TorusGeometry(
        1.5, 0.07, 8, 6
    );

    const ringMaterial = new THREE.MeshStandardMaterial({
        color: 0x43d9e8,
        emissive: 0x159bad,
        emissiveIntensity: 2
    });

    const ring = new THREE.Mesh(
        ringGeometry,
        ringMaterial
    );

    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.75;

    group.add(ring);

    // Núcleo do cristal
    const crystalPivot = new THREE.Group();
    crystalPivot.position.y = 2.8;

    const crystalGeometry = new THREE.OctahedronGeometry(
        1.3, 0
    );

    const crystalMaterial = new THREE.MeshStandardMaterial({
        color: 0x74eaff,
        emissive: 0x168dbb,
        emissiveIntensity: 2.5,
        metalness: 0.3,
        roughness: 0.2,
        flatShading: true
    });

    const crystal = new THREE.Mesh(
        crystalGeometry,
        crystalMaterial
    );

    crystal.scale.set(0.8, 1.5, 0.8);
    crystal.castShadow = true;

    crystalPivot.add(crystal);

    // Pequeno núcleo interno
    const core = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.55, 0),
        new THREE.MeshBasicMaterial({
            color: 0xc7faff
        })
    );

    core.scale.set(0.8, 1.4, 0.8);

    crystalPivot.add(core);
    group.add(crystalPivot);

    // Luz emitida pelo cristal
    const crystalLight = new THREE.PointLight(
        0x36dfff,
        35,
        16,
        2
    );

    crystalLight.position.y = 3;
    group.add(crystalLight);

    // Partículas flutuantes
    const particlePositions = [];

    for (let i = 0; i < 45; i++) {
        const angle = Math.random() * Math.PI * 2;
        const radius = 1.5 + Math.random() * 2.5;

        particlePositions.push(
            Math.cos(angle) * radius,
            0.5 + Math.random() * 4,
            Math.sin(angle) * radius
        );
    }

    const particleGeometry = new THREE.BufferGeometry();

    particleGeometry.setAttribute(
        'position',
        new THREE.Float32BufferAttribute(
            particlePositions,
            3
        )
    );

    const particleMaterial = new THREE.PointsMaterial({
        color: 0x8ceeff,
        size: 0.09,
        transparent: true,
        opacity: 0.8,
        sizeAttenuation: true
    });

    const particles = new THREE.Points(
        particleGeometry,
        particleMaterial
    );

    group.add(particles);

    scene.add(group);

    // Animação do cristal
    function update(delta, elapsed) {
        crystalPivot.rotation.y += delta * 0.5;

        crystalPivot.position.y =
            2.8 + Math.sin(elapsed * 1.5) * 0.2;

        ring.rotation.z += delta * 0.3;

        particles.rotation.y += delta * 0.15;

        crystalLight.intensity =
            30 + Math.sin(elapsed * 2) * 8;
    }

    return { group, update };
}
