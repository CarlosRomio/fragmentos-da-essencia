import * as THREE from 'three';

/** Acessórios essenciais de viajante: cinto, fivela e uma bolsa lateral simples. */
export function createClothingGeometry({ upperBody, materials, createMesh }) {
    const m = materials;
    const belt = createMesh(new THREE.CylinderGeometry(0.35, 0.35, 0.09, 8), m.belt, upperBody, [0, 0.91, 0]);
    belt.scale.z = 0.84;
    createMesh(new THREE.BoxGeometry(0.095, 0.075, 0.03), m.buckle, upperBody, [0, 0.91, 0.296]);

    const pouch = new THREE.Group();
    pouch.position.set(-0.29, 1.00, 0.12);
    upperBody.add(pouch);
    createMesh(new THREE.BoxGeometry(0.14, 0.17, 0.115), m.bootsLight, pouch, [0, -0.02, 0]);
    createMesh(new THREE.BoxGeometry(0.15, 0.045, 0.12), m.belt, pouch, [0, 0.065, 0.006]);
}

/**
 * Capa curta e ampla, com curvatura permanente para trás e laterais recuadas
 * para não atravessar braços e tronco durante a oscilação.
 */
export function createCapeGeometry({ upperBody, materials, createMesh }) {
    const pivot = new THREE.Group();
    pivot.position.set(0, 1.56, -0.345);
    upperBody.add(pivot);

    const columns = 6;
    const rows = 8;
    const vertices = [];
    const indices = [];
    for (let row = 0; row <= rows; row++) {
        const t = row / rows;
        const width = THREE.MathUtils.lerp(0.16, 0.325, t);
        for (let col = 0; col <= columns; col++) {
            const u = col / columns * 2 - 1;
            const x = u * width;
            // Curvatura convexa: o centro fica mais afastado das costas que as bordas.
            const backCurve = 0.075 + 0.045 * (1 - u * u);
            const tailCurve = t * t * 0.075;
            vertices.push(x, -t * 1.08, -backCurve - tailCurve);
        }
    }
    for (let row = 0; row < rows; row++) {
        for (let col = 0; col < columns; col++) {
            const a = row * (columns + 1) + col;
            const b = a + 1;
            const c = a + columns + 1;
            const d = c + 1;
            indices.push(a, c, b, b, c, d);
        }
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
    geometry.setIndex(indices);
    geometry.computeVertexNormals();

    const cape = createMesh(geometry, materials.cape, pivot);
    cape.material.side = THREE.DoubleSide;
    cape.material.needsUpdate = true;
    return pivot;
}
