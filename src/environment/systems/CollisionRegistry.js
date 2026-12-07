import { overlapsCollider } from './CollisionMath.js';

/**
 * Registro dos obstáculos ambientais. Suporta círculos (árvores/rochas) e
 * cápsulas (troncos caídos), mantendo os dados em coordenadas XZ do mundo.
 */
export class CollisionRegistry {
    constructor() {
        this.entries = [];
    }

    registerMany(source, colliders = []) {
        for (const collider of colliders) {
            if (!Number.isFinite(collider.radius) || collider.radius <= 0) continue;

            if (collider.type === 'capsule') {
                const valid = collider.a && collider.b &&
                    Number.isFinite(collider.a.x) && Number.isFinite(collider.a.z) &&
                    Number.isFinite(collider.b.x) && Number.isFinite(collider.b.z);
                if (!valid) continue;
                this.entries.push({
                    source,
                    type: 'capsule',
                    a: { x: collider.a.x, z: collider.a.z },
                    b: { x: collider.b.x, z: collider.b.z },
                    radius: collider.radius
                });
                continue;
            }

            if (!Number.isFinite(collider.x) || !Number.isFinite(collider.z)) continue;
            this.entries.push({
                source,
                type: 'circle',
                x: collider.x,
                z: collider.z,
                radius: collider.radius
            });
        }
    }

    getPlayerColliders() {
        return this.entries.map(({ source, ...collider }) => collider);
    }

    overlaps(x, z, playerRadius) {
        return this.entries.some((collider) => overlapsCollider(x, z, playerRadius, collider));
    }

    clear() {
        this.entries.length = 0;
    }
}
