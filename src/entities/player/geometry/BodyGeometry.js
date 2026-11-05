import * as THREE from 'three';

/**
 * Túnica low-poly de viajante. A silhueta vem de poucos planos largos:
 * ombros integrados, cintura mais estreita e barra discretamente aberta.
 * A frente do personagem aponta para +Z.
 */
function createTunicGeometry() {
    const rings = [
        { y: 0.84, rx: 0.345, rz: 0.235 },
        { y: 0.94, rx: 0.355, rz: 0.245 },
        { y: 1.10, rx: 0.305, rz: 0.215 },
        { y: 1.30, rx: 0.292, rz: 0.210 },
        { y: 1.48, rx: 0.325, rz: 0.225 },
        { y: 1.61, rx: 0.365, rz: 0.235 },
        { y: 1.68, rx: 0.315, rz: 0.205 }
    ];
    const segments = 8;
    const vertices = [];
    const indices = [];
    for (const ring of rings) {
        for (let i = 0; i < segments; i++) {
            const angle = (i / segments) * Math.PI * 2 + Math.PI / 8;
            vertices.push(Math.sin(angle) * ring.rx, ring.y, Math.cos(angle) * ring.rz);
        }
    }
    for (let r = 0; r < rings.length - 1; r++) {
        for (let i = 0; i < segments; i++) {
            const a = r * segments + i;
            const b = r * segments + (i + 1) % segments;
            const c = (r + 1) * segments + i;
            const d = (r + 1) * segments + (i + 1) % segments;
            indices.push(a, b, c, b, d, c);
        }
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
    geometry.setIndex(indices);
    geometry.computeVertexNormals();
    return geometry;
}

/** Tronco e gola: sem ombreiras sobrepostas ou costuras decorativas excessivas. */
export function createBodyGeometry({ upperBody, materials, createMesh }) {
    createMesh(createTunicGeometry(), materials.tunic, upperBody);

    const hem = createMesh(
        new THREE.CylinderGeometry(0.35, 0.36, 0.075, 8),
        materials.tunicDark, upperBody, [0, 0.885, 0]
    );
    hem.scale.z = 0.66;

    const collar = createMesh(
        new THREE.CylinderGeometry(0.145, 0.185, 0.085, 8),
        materials.tunicLight, upperBody, [0, 1.665, 0]
    );
    collar.scale.z = 0.86;
}
