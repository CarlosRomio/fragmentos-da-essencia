import { VALE_EXCLUSION_ZONES } from '../scattering/ExclusionZones.js';

export const VALE_BIOMES = Object.freeze({
    broadleaf: { id: 'broadleaf', center: [-23, -19], radius: 15, density: 0.9 },
    pine: { id: 'pine', center: [24, -24], radius: 14, density: 1.0 },
    wetland: { id: 'wetland', center: [28, 17], radius: 13, density: 0.72 },
    enchanted: { id: 'enchanted', center: [-28, 24], radius: 11, density: 0.68 },
    clearing: { id: 'clearing', center: [0, 0], radius: 10, density: 0.12 }
});

export const VALE_BIOME_CLUSTERS = Object.values(VALE_BIOMES)
    .filter((biome) => biome.id !== 'clearing')
    .map((biome) => ({ x: biome.center[0], z: biome.center[1], radius: biome.radius, id: biome.id }));

export { VALE_EXCLUSION_ZONES };

export function getBiomeAt(x, z) {
    let closest = null, score = Infinity;
    for (const biome of Object.values(VALE_BIOMES)) {
        const d = Math.hypot(x - biome.center[0], z - biome.center[1]) / biome.radius;
        if (d < score) { score = d; closest = biome; }
    }
    return closest?.id ?? 'clearing';
}
