import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import * as THREE from 'three';

// Reutiliza somente o rig e os clips do GLB; toda a malha é reconstruída.
const target = fileURLToPath(new URL('../../public/assets/characters/fragmentos_adventurer.glb', import.meta.url));
const source = fs.readFileSync(target);
const jsonLength = source.readUInt32LE(12);
const original = JSON.parse(source.toString('utf8', 20, 20 + jsonLength));
const originalBin = source.subarray(28 + jsonLength);
const document = {
    asset: { version: '2.0', generator: 'Fragmentos - classic low poly adventurer' },
    scene: 0,
    scenes: structuredClone(original.scenes),
    nodes: structuredClone(original.nodes),
    skins: structuredClone(original.skins),
    animations: structuredClone(original.animations),
    meshes: [{ name: 'AngularAdventurer', primitives: [] }],
    materials: [],
    accessors: [],
    bufferViews: [],
    buffers: []
};
const chunks = [];
let byteLength = 0;
function appendView(data) {
    const bytes = Buffer.from(data.buffer, data.byteOffset, data.byteLength);
    const index = document.bufferViews.length;
    document.bufferViews.push({ buffer: 0, byteOffset: byteLength, byteLength: bytes.length });
    const padding = (4 - bytes.length % 4) % 4;
    chunks.push(bytes, Buffer.alloc(padding));
    byteLength += bytes.length + padding;
    return index;
}

const copiedAccessors = new Map();
function copyAccessor(index) {
    if (copiedAccessors.has(index)) return copiedAccessors.get(index);
    const accessor = structuredClone(original.accessors[index]);
    const view = original.bufferViews[accessor.bufferView];
    if (accessor.sparse || view.byteStride) throw new Error('O rig deve usar accessors compactos, sem dados esparsos.');
    accessor.bufferView = appendView(originalBin.subarray(view.byteOffset ?? 0, (view.byteOffset ?? 0) + view.byteLength));
    const next = document.accessors.push(accessor) - 1;
    copiedAccessors.set(index, next);
    return next;
}
for (const skin of document.skins) skin.inverseBindMatrices = copyAccessor(skin.inverseBindMatrices);
for (const animation of document.animations) {
    for (const sampler of animation.samplers) {
        sampler.input = copyAccessor(sampler.input);
        sampler.output = copyAccessor(sampler.output);
    }
}

const palette = {
    Skin: 0xd79c75,
    Hair: 0x4a2d2b,
    Tunic: 0x246e78,
    TunicLight: 0x3e9b91,
    Pants: 0x354455,
    Leather: 0x684638,
    Gold: 0xe7bc65,
    Scarf: 0xf2deb0,
    Cape: 0x775080,
    Eye: 0x262b35
};
const parts = new Map();
for (const [name, hex] of Object.entries(palette)) {
    const material = document.materials.push({
        name,
        pbrMetallicRoughness: {
            baseColorFactor: [...new THREE.Color(hex).toArray(), 1],
            metallicFactor: name === 'Gold' ? 0.3 : 0,
            roughnessFactor: 0.9
        },
        ...(name === 'Cape' ? { doubleSided: true } : {})
    }) - 1;
    parts.set(name, { material, positions: [], normals: [], joints: [], weights: [] });
}
const joint = name => {
    const node = document.nodes.findIndex(node => node.name === name);
    const index = document.skins[0].joints.indexOf(node);
    if (index < 0) throw new Error(`Joint ausente: ${name}`);
    return index;
};

function add(geometry, material, binding) {
    const flat = geometry.index ? geometry.toNonIndexed() : geometry;
    flat.computeVertexNormals();
    const part = parts.get(material);
    part.positions.push(...flat.attributes.position.array);
    part.normals.push(...flat.attributes.normal.array);
    for (let i = 0; i < flat.attributes.position.count; i++) {
        const influences = typeof binding === 'function'
            ? binding(flat.attributes.position.getY(i))
            : [[binding, 1]];
        for (let k = 0; k < 4; k++) {
            part.joints.push(influences[k] ? joint(influences[k][0]) : 0);
            part.weights.push(influences[k]?.[1] ?? 0);
        }
    }
    flat.dispose();
    if (flat !== geometry) geometry.dispose();
}

const outline = [[-0.7, -1], [0.7, -1], [1, -0.65], [1, 0.65], [0.7, 1], [-0.7, 1], [-1, 0.65], [-1, -0.65]];
function rings(levels) {
    const vertices = levels.flatMap(level => outline.map(([x, z], i) => [
        x * level.w + (level.x ?? 0),
        level.y + (level.offsetY?.[i] ?? 0),
        z * level.d + (level.z ?? 0)
    ]));
    const triangles = [];
    for (let ring = 0; ring < levels.length - 1; ring++) {
        for (let i = 0; i < 8; i++) {
            const a = ring * 8 + i, b = ring * 8 + (i + 1) % 8;
            triangles.push(vertices[a], vertices[a + 8], vertices[b + 8], vertices[a], vertices[b + 8], vertices[b]);
        }
    }
    for (const [ring, top] of [[0, false], [levels.length - 1, true]]) {
        const level = levels[ring];
        const center = [level.x ?? 0, level.y, level.z ?? 0];
        for (let i = 0; i < 8; i++) {
            const a = vertices[ring * 8 + i], b = vertices[ring * 8 + (i + 1) % 8];
            triangles.push(center, top ? b : a, top ? a : b);
        }
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(triangles.flat(), 3));
    return geometry;
}

function box(x, y, z, width, height, depth, material, bone) {
    add(new THREE.BoxGeometry(width, height, depth).translate(x, y, z), material, bone);
}
function limb(start, end, width, taper, material, bone) {
    const a = new THREE.Vector3(...start), b = new THREE.Vector3(...end);
    const geometry = new THREE.CylinderGeometry(width, width * taper, a.distanceTo(b), 4, 1);
    geometry.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(
        new THREE.Vector3(0, 1, 0), a.clone().sub(b).normalize()
    ));
    geometry.translate(...a.add(b).multiplyScalar(0.5).toArray());
    add(geometry, material, bone);
}
function surface(vertices, material, bone) {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices.flat(), 3));
    add(geometry, material, bone);
}

add(rings([
    { y: 0.94, w: 0.27, d: 0.17 },
    { y: 1.12, w: 0.215, d: 0.14 },
    { y: 1.46, w: 0.29, d: 0.17 },
    { y: 1.61, w: 0.275, d: 0.13 }
]), 'Tunic', y => {
    const upper = THREE.MathUtils.smoothstep(y, 1.12, 1.46);
    return [['Spine', 1 - upper], ['Chest', upper]];
});
add(rings([{ y: 0.94, w: 0.275, d: 0.175 }, { y: 0.995, w: 0.26, d: 0.165 }]), 'TunicLight', 'Hips');
add(rings([{ y: 1.075, w: 0.23, d: 0.15 }, { y: 1.15, w: 0.225, d: 0.15 }]), 'Leather', 'Spine');
box(0, 1.113, 0.159, 0.078, 0.067, 0.025, 'Gold', 'Spine');
add(rings([{ y: 1.61, w: 0.12, d: 0.10 }, { y: 1.84, w: 0.09, d: 0.085 }]), 'Skin', 'Neck');
add(rings([{ y: 1.62, w: 0.16, d: 0.13 }, { y: 1.73, w: 0.13, d: 0.115 }]), 'Scarf', 'Neck');
surface([[-0.09, 1.66, 0.135], [-0.02, 1.41, 0.184], [0.095, 1.66, 0.135]], 'Scarf', 'Chest');

add(rings([
    { y: 1.79, w: 0.10, d: 0.105, z: 0.012 },
    { y: 1.89, w: 0.155, d: 0.142 },
    { y: 2.09, w: 0.155, d: 0.142 },
    { y: 2.14, w: 0.12, d: 0.115 }
]), 'Skin', 'Head');
add(rings([
    { y: 2.035, w: 0.17, d: 0.155, offsetY: [-0.09, -0.09, -0.025, 0.02, 0.02, 0, -0.01, -0.07] },
    { y: 2.18, w: 0.15, d: 0.14, x: -0.015 },
    { y: 2.23, w: 0.045, d: 0.06, x: -0.045, z: -0.025 }
]), 'Hair', 'Head');
surface([[-0.12, 2.105, 0.158], [0.03, 1.99, 0.159], [0.12, 2.105, 0.158]], 'Hair', 'Head');
for (const side of [-1, 1]) {
    box(side * 0.067, 1.972, 0.145, 0.033, 0.025, 0.013, 'Eye', 'Head');
    box(side * 0.16, 1.955, 0, 0.045, 0.072, 0.067, 'Skin', 'Head');
    const suffix = side < 0 ? 'L' : 'R';
    limb([side * 0.335, 1.57, 0], [side * 0.54, 1.34, 0.015], 0.105, 0.8, 'TunicLight', `UpperArm_${suffix}`);
    limb([side * 0.55, 1.35, 0.015], [side * 0.605, 1.135, 0.035], 0.073, 0.85, 'Skin', `Forearm_${suffix}`);
    limb([side * 0.58, 1.235, 0.028], [side * 0.605, 1.13, 0.035], 0.081, 0.9, 'Leather', `Forearm_${suffix}`);
    box(side * 0.608, 1.07, 0.04, 0.11, 0.125, 0.1, 'Skin', `Hand_${suffix}`);
    limb([side * 0.17, 0.92, 0], [side * 0.17, 0.43, 0], 0.118, 0.8, 'Pants', `Thigh_${suffix}`);
    limb([side * 0.17, 0.455, 0], [side * 0.17, 0.14, 0.045], 0.09, 0.85, 'Pants', `Shin_${suffix}`);
    add(rings([
        { y: -0.01, w: 0.11, d: 0.18, x: side * 0.17, z: 0.105 },
        { y: 0.12, w: 0.105, d: 0.17, x: side * 0.17, z: 0.10 },
        { y: 0.27, w: 0.09, d: 0.105, x: side * 0.17, z: 0.035 }
    ]), 'Leather', `Foot_${suffix}`);
}
surface([
    [-0.025, 1.955, 0.145], [0, 1.9, 0.193], [0.025, 1.955, 0.145],
    [-0.025, 1.955, 0.145], [0, 1.912, 0.145], [0, 1.9, 0.193],
    [0.025, 1.955, 0.145], [0, 1.9, 0.193], [0, 1.912, 0.145]
], 'Skin', 'Head');
const cape = [
    [-0.25, 1.58, -0.155], [0, 1.6, -0.20], [0.25, 1.58, -0.155],
    [-0.21, 1.2, -0.26], [0, 1.17, -0.34], [0.21, 1.2, -0.26],
    [-0.29, 0.8, -0.33], [0, 0.76, -0.41], [0.29, 0.8, -0.33]
];
surface([0, 3, 4, 0, 4, 1, 1, 4, 5, 1, 5, 2, 3, 6, 7, 3, 7, 4, 4, 7, 8, 4, 8, 5].map(i => cape[i]), 'Cape', 'Cape');

function accessor(values, type, componentType, components, bounds = false) {
    const array = componentType === 5123 ? new Uint16Array(values) : new Float32Array(values);
    const definition = { bufferView: appendView(array), componentType, count: values.length / components, type };
    if (bounds) {
        definition.min = Array(components).fill(Infinity);
        definition.max = Array(components).fill(-Infinity);
        for (let i = 0; i < values.length; i++) {
            const c = i % components;
            definition.min[c] = Math.min(definition.min[c], array[i]);
            definition.max[c] = Math.max(definition.max[c], array[i]);
        }
    }
    return document.accessors.push(definition) - 1;
}
let triangles = 0;
for (const part of parts.values()) {
    if (!part.positions.length) continue;
    document.meshes[0].primitives.push({
        attributes: {
            POSITION: accessor(part.positions, 'VEC3', 5126, 3, true),
            NORMAL: accessor(part.normals, 'VEC3', 5126, 3),
            JOINTS_0: accessor(part.joints, 'VEC4', 5123, 4),
            WEIGHTS_0: accessor(part.weights, 'VEC4', 5126, 4)
        },
        material: part.material,
        mode: 4
    });
    triangles += part.positions.length / 9;
}
document.buffers = [{ byteLength }];
const bin = Buffer.concat(chunks);
let json = Buffer.from(JSON.stringify(document));
json = Buffer.concat([json, Buffer.alloc((4 - json.length % 4) % 4, 0x20)]);
const header = Buffer.alloc(20);
header.write('glTF');
header.writeUInt32LE(2, 4);
header.writeUInt32LE(28 + json.length + bin.length, 8);
header.writeUInt32LE(json.length, 12);
header.write('JSON', 16);
const binHeader = Buffer.alloc(8);
binHeader.writeUInt32LE(bin.length, 0);
binHeader.write('BIN\0', 4);
fs.writeFileSync(target, Buffer.concat([header, json, binHeader, bin]));
console.log(`Adventurer: ${triangles} triangles, ${document.skins[0].joints.length} joints, ${fs.statSync(target).size} bytes.`);
