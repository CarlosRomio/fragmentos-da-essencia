/** Distância ao quadrado entre um ponto XZ e um segmento XZ. */
export function pointSegmentDistanceSquared(px, pz, ax, az, bx, bz) {
    const abx = bx - ax;
    const abz = bz - az;
    const lengthSq = abx * abx + abz * abz;

    if (lengthSq <= 1e-10) {
        const dx = px - ax;
        const dz = pz - az;
        return dx * dx + dz * dz;
    }

    const t = Math.max(0, Math.min(1, ((px - ax) * abx + (pz - az) * abz) / lengthSq));
    const closestX = ax + abx * t;
    const closestZ = az + abz * t;
    const dx = px - closestX;
    const dz = pz - closestZ;
    return dx * dx + dz * dz;
}

/** Verifica colisão do círculo do jogador com obstáculos circulares ou cápsulas. */
export function overlapsCollider(x, z, playerRadius, collider) {
    if (!collider || !Number.isFinite(playerRadius) || playerRadius < 0) return false;

    const combinedRadius = playerRadius + collider.radius;
    if (!Number.isFinite(combinedRadius) || combinedRadius <= 0) return false;

    if (collider.type === 'capsule') {
        const { a, b } = collider;
        if (!a || !b) return false;
        const distanceSq = pointSegmentDistanceSquared(x, z, a.x, a.z, b.x, b.z);
        return distanceSq < combinedRadius * combinedRadius;
    }

    const dx = x - collider.x;
    const dz = z - collider.z;
    return dx * dx + dz * dz < combinedRadius * combinedRadius;
}
