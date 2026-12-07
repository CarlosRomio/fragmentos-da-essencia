import assert from 'node:assert/strict';
import { createSeededRandom, sampleClusteredPositions } from '../../src/environment/scattering/ScatterField.js';
import { isInsideExclusionZone } from '../../src/environment/scattering/ExclusionZones.js';
import { POND, getPondDistance } from '../../src/environment/Pond.js';
import { getTerrainHeight } from '../../src/environment/Terrain.js';

const clusters = [
    { x: -23, z: -19 }, { x: 24, z: -24 },
    { x: 28, z: 17 }, { x: -28, z: 24 }
];

function generate() {
    return sampleClusteredPositions({
        random: createSeededRandom(41027),
        clusters,
        count: 58,
        minRadius: 2,
        maxRadius: 10,
        minSeparation: 2.6,
        bounds: 40
    });
}

const first = generate();
const second = generate();
assert.equal(first.length, 58, 'A seed de referência deve conseguir posicionar 58 amostras.');
assert.deepEqual(first.map(({ x, z }) => [x, z]), second.map(({ x, z }) => [x, z]), 'A mesma seed deve reproduzir a distribuição.');

let minimumDistance = Infinity;
for (let i = 0; i < first.length; i++) {
    for (let j = i + 1; j < first.length; j++) {
        minimumDistance = Math.min(minimumDistance, Math.hypot(first[i].x - first[j].x, first[i].z - first[j].z));
    }
}
assert.ok(minimumDistance >= 2.6, `A separação mínima foi ${minimumDistance}.`);
console.log(`✓ Scatter determinístico: ${first.length} posições, distância mínima ${minimumDistance.toFixed(2)}.`);

assert.ok(isInsideExclusionZone(POND.x, POND.z), 'O lago deve excluir objetos terrestres.');
const pondZone = [{
    type: 'ellipse', x: POND.x, z: POND.z,
    radiusX: POND.radiusX, radiusZ: POND.radiusZ
}];
assert.equal(isInsideExclusionZone(POND.x + POND.radiusX + 0.5, POND.z, pondZone), false);
assert.equal(isInsideExclusionZone(POND.x + POND.radiusX + 0.5, POND.z, pondZone, 1), true);

for (let i = 0; i < 32; i++) {
    const angle = i * Math.PI * 2 / 32;
    const x = Math.cos(angle) * POND.radiusX;
    const z = Math.sin(angle) * POND.radiusZ;
    assert.ok(getTerrainHeight(POND.x + x * 0.9, POND.z + z * 0.9) < POND.waterLevel,
        'O fundo deve ficar abaixo da superfície da água.');
    assert.ok(getTerrainHeight(POND.x + x * 1.05, POND.z + z * 1.05) > POND.waterLevel,
        'A margem deve ficar acima da superfície da água.');
}

const dryPositions = sampleClusteredPositions({
    random: createSeededRandom(321),
    clusters: [{ x: POND.x, z: POND.z }],
    count: 20,
    minRadius: 1,
    maxRadius: 12,
    minSeparation: 1,
    accept: (x, z) => !isInsideExclusionZone(x, z)
});
assert.equal(dryPositions.length, 20);
assert.ok(dryPositions.every(({ x, z }) => getPondDistance(x, z, 1.5) >= 1));
console.log('✓ Lago: fundo submerso, margem seca e distribuição terrestre fora da água.');
