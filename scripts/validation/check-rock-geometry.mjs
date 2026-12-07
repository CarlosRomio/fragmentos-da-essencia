import assert from 'node:assert/strict';
import * as THREE from 'three';
import { createRockGeometry } from '../../src/environment/RockField.js';

const variants = ['rounded', 'angular', 'slab', 'mound', 'mossy'];
for (const variant of variants) {
    const geometry = createRockGeometry(variant, 41027);
    const positions = geometry.getAttribute('position');
    const normals = geometry.getAttribute('normal');
    const uv = geometry.getAttribute('uv');

    assert.ok(positions && positions.count > 0, `${variant}: sem posições`);
    assert.ok(normals && normals.count === positions.count, `${variant}: normais ausentes`);
    assert.ok(uv && uv.count === positions.count, `${variant}: UV ausente`);
    assert.ok(Number.isFinite(geometry.boundingSphere.radius), `${variant}: bounds inválidos`);
    const bounds = geometry.boundingBox;
    const size = new THREE.Vector3();
    bounds.getSize(size);
    assert.ok(size.y / Math.max(size.x, size.z) < 1.25, `${variant}: silhueta vertical excessiva (${(size.y / Math.max(size.x, size.z)).toFixed(2)}).`);

    for (let i = 0; i < normals.count; i++) {
        assert.ok(
            Number.isFinite(normals.getX(i)) &&
            Number.isFinite(normals.getY(i)) &&
            Number.isFinite(normals.getZ(i)),
            `${variant}: normal não finita no vértice ${i}`
        );
    }

    // Verifica que as faces têm área positiva.
    const a = new THREE.Vector3();
    const b = new THREE.Vector3();
    const c = new THREE.Vector3();
    const ab = new THREE.Vector3();
    const ac = new THREE.Vector3();
    let minArea2 = Infinity;
    for (let i = 0; i < positions.count; i += 3) {
        a.fromBufferAttribute(positions, i);
        b.fromBufferAttribute(positions, i + 1);
        c.fromBufferAttribute(positions, i + 2);
        ab.subVectors(b, a);
        ac.subVectors(c, a);
        const area2 = new THREE.Vector3().crossVectors(ab, ac).length();
        minArea2 = Math.min(minArea2, area2);
    }
    assert.ok(minArea2 > 1e-7, `${variant}: triângulo degenerado`);

    // Em uma malha fechada, cada aresta geométrica aparece exatamente duas vezes.
    const key = (i) => {
        const x = positions.getX(i), y = positions.getY(i), z = positions.getZ(i);
        return `${x.toFixed(5)},${y.toFixed(5)},${z.toFixed(5)}`;
    };
    const edges = new Map();
    for (let i = 0; i < positions.count; i += 3) {
        const tri = [key(i), key(i + 1), key(i + 2)];
        for (const [u, v] of [[tri[0], tri[1]], [tri[1], tri[2]], [tri[2], tri[0]]]) {
            const edge = u < v ? `${u}|${v}` : `${v}|${u}`;
            edges.set(edge, (edges.get(edge) ?? 0) + 1);
        }
    }
    const openEdges = [...edges.values()].filter((count) => count !== 2).length;
    assert.equal(openEdges, 0, `${variant}: ${openEdges} arestas abertas/não-manifold`);
    console.log(`✓ ${variant}: ${positions.count / 3} faces, malha fechada, UVs, normais e proporções válidas.`);
    geometry.dispose();
}
