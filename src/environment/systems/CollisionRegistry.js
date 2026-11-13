/**
 * Registro de colisores ambientais. O formato de saída mantém compatibilidade
 * com PlayerController (círculos em XZ), mas preserva a origem para depuração.
 */
export class CollisionRegistry {
    constructor() {
        this.entries = [];
    }

    registerMany(source, colliders = []) {
        for (const collider of colliders) {
            if (!Number.isFinite(collider.x) || !Number.isFinite(collider.z) ||
                !Number.isFinite(collider.radius) || collider.radius <= 0) {
                continue;
            }
            this.entries.push({
                source,
                x: collider.x,
                z: collider.z,
                radius: collider.radius
            });
        }
    }

    getPlayerColliders() {
        return this.entries.map(({ x, z, radius }) => ({ x, z, radius }));
    }

    clear() {
        this.entries.length = 0;
    }
}
