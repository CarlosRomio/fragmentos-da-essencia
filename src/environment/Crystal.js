import * as THREE from 'three';

export const FRAGMENT_POSITIONS = [
    [0, 0],
    [-13, -6], [-19, -16], [-20, 5], [-12, 17], [-2, 24],
    [12, 18], [18, 8], [25, 4], [24, -11], [17, -25],
    [32, -30], [-28, -26], [-34, 13], [-31, 30]
];

export function createCrystal(scene, getHeight, onCollect = () => {}) {
    const group = new THREE.Group();
    group.name = 'EssenceFragments';
    scene.add(group);

    const gemGeometry = new THREE.OctahedronGeometry(0.34, 0);
    const gemMaterial = new THREE.MeshStandardMaterial({
        color: 0x9cf7ff,
        emissive: 0x27bce8,
        emissiveIntensity: 1.8,
        metalness: 0.16,
        roughness: 0.22,
        flatShading: true
    });
    const coreGeometry = new THREE.OctahedronGeometry(0.15, 0);
    const coreMaterial = new THREE.MeshBasicMaterial({ color: 0xe7ffff });
    const ringGeometry = new THREE.TorusGeometry(0.42, 0.025, 6, 24);
    const ringMaterial = new THREE.MeshBasicMaterial({
        color: 0x70edff,
        transparent: true,
        opacity: 0.72
    });

    const fragments = FRAGMENT_POSITIONS.map(([x, z], index) => {
        const fragment = new THREE.Group();
        fragment.position.set(x, getHeight(x, z), z);
        fragment.userData.phase = index * 1.71;

        const gem = new THREE.Mesh(gemGeometry, gemMaterial);
        gem.position.y = 0.62;
        gem.scale.set(0.72, 1, 0.72);
        gem.castShadow = true;
        fragment.add(gem);

        const core = new THREE.Mesh(coreGeometry, coreMaterial);
        core.position.y = 0.62;
        fragment.add(core);

        const ring = new THREE.Mesh(ringGeometry, ringMaterial);
        ring.rotation.x = -Math.PI / 2;
        ring.position.y = 0.08;
        fragment.add(ring);

        group.add(fragment);
        return { group: fragment, gem, ring, phase: fragment.userData.phase };
    });

    let collected = 0;
    function update(delta, elapsed, playerPosition) {
        for (const fragment of fragments) {
            if (!fragment.group.parent) continue;

            fragment.gem.rotation.y = elapsed * 0.8 + fragment.phase;
            fragment.gem.position.y = 0.62 + Math.sin(elapsed * 1.8 + fragment.phase) * 0.12;
            fragment.ring.material.opacity = 0.48 + Math.sin(elapsed * 2.2 + fragment.phase) * 0.2;

            const dx = fragment.group.position.x - playerPosition.x;
            const dz = fragment.group.position.z - playerPosition.z;
            const dy = fragment.group.position.y + 0.62 - playerPosition.y;
            if (dx * dx + dz * dz < 1.15 * 1.15 && Math.abs(dy) < 1.8) {
                fragment.group.removeFromParent();
                collected += 1;
                onCollect(collected, fragments.length);
            }
        }
    }

    return {
        group,
        update,
        get collected() { return collected; },
        total: fragments.length
    };
}
