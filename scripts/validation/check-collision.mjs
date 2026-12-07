import assert from 'node:assert/strict';
import { overlapsCollider, pointSegmentDistanceSquared } from '../../src/environment/systems/CollisionMath.js';
import { CollisionRegistry } from '../../src/environment/systems/CollisionRegistry.js';
import fs from 'node:fs';

const playerRadius = 0.42;
const horizontalLog = {
    type: 'capsule',
    a: { x: -1.5, z: 0 },
    b: { x: 1.5, z: 0 },
    radius: 0.22
};

assert.equal(overlapsCollider(0, 0, playerRadius, horizontalLog), true, 'Deve bloquear o centro do tronco.');
assert.equal(overlapsCollider(1.55, 0.1, playerRadius, horizontalLog), true, 'Deve bloquear próximo à ponta do tronco.');
assert.equal(overlapsCollider(0, 0.8, playerRadius, horizontalLog), false, 'Não deve bloquear além do raio combinado.');
assert.equal(overlapsCollider(0, 0, playerRadius, { x: 0, z: 0, radius: 0.7 }), true, 'Círculos existentes devem continuar funcionando.');
assert.equal(overlapsCollider(1.5, 1.5, playerRadius, { x: 0, z: 0, radius: 0.7 }), false, 'Círculos distantes não devem bloquear.');
assert.equal(pointSegmentDistanceSquared(0, 1, 0, 0, 0, 0), 1, 'Segmento degenerado deve funcionar como ponto.');

console.log('✓ Colisão: círculos e cápsulas; troncos bloqueiam centro e extremidades, sem falsos bloqueios à distância.');

const registry = new CollisionRegistry();
registry.registerMany('logs', [horizontalLog]);
assert.equal(registry.getPlayerColliders().length, 1, 'O registro deve preservar a cápsula do tronco.');
assert.equal(registry.overlaps(0, 0, playerRadius), true, 'O registro deve detectar a colisão no tronco.');

const gardenSource = fs.readFileSync(new URL('../../src/environment/MysticGarden.js', import.meta.url), 'utf8');
const floraSource = fs.readFileSync(new URL('../../src/environment/FloraField.js', import.meta.url), 'utf8');
const mainSource = fs.readFileSync(new URL('../../src/main.js', import.meta.url), 'utf8');
assert.ok(!gardenSource.includes('runeStones'), 'Pedras rúnicas antigas não devem voltar ao jardim.');
assert.ok(!gardenSource.includes('DodecahedronGeometry'), 'MysticGarden não deve gerar as pedras dodecaédricas antigas.');
assert.ok(floraSource.includes("type: 'capsule'"), 'Troncos caídos precisam criar colliders cápsula.');
assert.ok(mainSource.includes("registerMany('fallen-logs', flora.colliders)"), 'Os colliders dos troncos precisam ser registrados no mundo.');
console.log('✓ Ambiente: pedras rúnicas antigas removidas e colliders dos troncos registrados.');
