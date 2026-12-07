import { POND } from '../Pond.js';

export const VALE_EXCLUSION_ZONES = Object.freeze([
    { type: 'circle', x: 0, z: 0, radius: 8.5, reason: 'player-spawn' },
    { type: 'circle', x: 0, z: 0, radius: 5.5, reason: 'central-crystal' },
    { type: 'circle', x: 12, z: -8, radius: 5.0, reason: 'ancient-tree' },
    { type: 'ellipse', x: POND.x, z: POND.z, radiusX: POND.radiusX + 1.5, radiusZ: POND.radiusZ + 1.5, reason: 'pond' }
]);

export function isInsideExclusionZone(x, z, zones = VALE_EXCLUSION_ZONES, padding = 0) {
    return zones.some((zone) => {
        if (zone.type === 'circle') {
            const dx = x - zone.x, dz = z - zone.z, radius = zone.radius + padding;
            return dx * dx + dz * dz < radius * radius;
        }
        if (zone.type === 'rectangle') {
            return Math.abs(x - zone.x) < zone.halfWidth + padding &&
                Math.abs(z - zone.z) < zone.halfDepth + padding;
        }
        if (zone.type === 'ellipse') {
            return Math.hypot(
                (x - zone.x) / (zone.radiusX + padding),
                (z - zone.z) / (zone.radiusZ + padding)
            ) < 1;
        }
        return false;
    });
}
