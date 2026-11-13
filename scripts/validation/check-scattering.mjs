import assert from 'node:assert/strict';
import { createSeededRandom, sampleClusteredPositions } from '../../src/environment/scattering/ScatterField.js';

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
