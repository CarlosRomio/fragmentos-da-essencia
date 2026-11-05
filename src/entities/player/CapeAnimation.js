import * as THREE from 'three';

/** Deformação procedural contida: a capa sempre permanece atrás do personagem. */
export class CapeAnimation {
    constructor(mesh) {
        this.mesh = mesh ?? null;
        this.geometry = mesh?.geometry ?? null;
        this.position = this.geometry?.getAttribute('position') ?? null;
        this.base = this.position ? Float32Array.from(this.position.array) : null;
    }

    update(delta, motion) {
        if (!this.position || !this.base) return;
        const { time, phase, gait, run, turn = 0 } = motion;
        const amplitude = 0.006 + gait * 0.018 + run * 0.012;
        const array = this.position.array;

        for (let i = 0; i < this.position.count; i++) {
            const index = i * 3;
            const x = this.base[index];
            const y = this.base[index + 1];
            const z = this.base[index + 2];
            const down = THREE.MathUtils.clamp(-y / 1.08, 0, 1);
            const edge = Math.pow(Math.abs(x) / 0.325, 1.5);
            const wave = Math.sin(time * (1.5 + run) - down * 2.8 + phase * 0.12);
            const lateral = Math.sin(time * 1.25 + down * 1.8) * turn * 0.018;

            // Deslocamento longitudinal somente para -Z (trás); nunca invade o tronco.
            array[index] = x + Math.sign(x || 1) * edge * down * wave * amplitude * 0.42 + lateral * down;
            array[index + 1] = y + Math.sin(phase - down * 1.5) * down * gait * 0.006;
            array[index + 2] = z - down * (0.008 + amplitude * (0.25 + (wave + 1) * 0.16));
        }
        this.position.needsUpdate = true;
        this.geometry.computeVertexNormals();
    }
}
