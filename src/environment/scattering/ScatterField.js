export function createSeededRandom(seed = 12345) {
    let state = Math.abs(Math.floor(seed)) % 2147483647;
    if (state === 0) state = 1;
    return () => {
        state = (state * 48271) % 2147483647;
        return (state - 1) / 2147483646;
    };
}

export function randomRange(random, min, max) {
    return min + (max - min) * random();
}

export function sampleClusteredPositions({
    random, clusters, count, minRadius = 0, maxRadius = 8,
    bounds = 42, accept = () => true, attemptsPerItem = 24, minSeparation = 0
}) {
    const result = [];
    if (!clusters.length || count <= 0) return result;
    for (let i = 0; i < count; i++) {
        let accepted = null;
        for (let attempt = 0; attempt < attemptsPerItem; attempt++) {
            const cluster = clusters[Math.floor(random() * clusters.length)];
            const angle = random() * Math.PI * 2;
            const radius = randomRange(random, minRadius, maxRadius);
            const x = Math.max(-bounds, Math.min(bounds, cluster.x + Math.cos(angle) * radius));
            const z = Math.max(-bounds, Math.min(bounds, cluster.z + Math.sin(angle) * radius));
            const separated = minSeparation <= 0 || result.every((p) =>
                Math.hypot(x - p.x, z - p.z) >= minSeparation
            );
            if (separated && accept(x, z, cluster)) { accepted = { x, z, cluster }; break; }
        }
        if (accepted) result.push(accepted);
    }
    return result;
}
