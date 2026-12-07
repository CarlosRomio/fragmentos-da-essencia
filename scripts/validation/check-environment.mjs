import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const read = (relative) => fs.readFileSync(path.join(root, relative), 'utf8');

const main = read('src/main.js');
const vegetation = read('src/environment/Vegetation.js');
const groundCover = read('src/environment/GroundCover.js');
const flora = read('src/environment/FloraField.js');
const collisions = read('src/environment/systems/CollisionMath.js');

assert.match(main, /createGroundCover/, 'GroundCover precisa ser integrado no main.js.');
assert.match(main, /flora\.colliders/, 'Os colisores dos troncos precisam continuar registrados.');
assert.match(vegetation, /ExposedTreeRoots/, 'As raízes expostas precisam fazer parte da vegetação.');
assert.match(groundCover, /BroadleafGroundRosettes/, 'As rosetas de folhas largas precisam existir.');
assert.match(groundCover, /BluebellFlowers/, 'Os agrupamentos de campânulas precisam existir.');
assert.match(groundCover, /sampleClusteredPositions/, 'A flora complementar precisa usar distribuição agrupada.');
assert.match(groundCover, /colliders\.some/, 'A flora não pode nascer dentro dos obstáculos.');
assert.match(flora, /type: 'capsule'/, 'Troncos caídos precisam gerar cápsulas de colisão.');
assert.match(collisions, /pointSegmentDistanceSquared/, 'A colisão por cápsula precisa medir distância ao segmento.');

console.log('✓ Composição ambiental: raízes expostas, rosetas e campânulas integradas.');
console.log('✓ Distribuição da flora: clusters, exclusões e afastamento de obstáculos.');
console.log('✓ Troncos: cápsulas de colisão permanecem no sistema.');
