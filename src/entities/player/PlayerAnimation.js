import * as THREE from 'three';

export class PlayerAnimation {
    constructor(model) {
        this.model = model;
        this.current = null;
        this.fadeDuration = 0.22;
        this.fallbackTime = 0;
    }

    play(name) {
        const next = this.model.actions[name];
        if (!next || this.current === next) return;
        next.reset();
        next.enabled = true;
        next.setEffectiveTimeScale(1);
        next.setEffectiveWeight(1);
        next.play();
        if (this.current) this.current.crossFadeTo(next, this.fadeDuration, true);
        this.current = next;
    }

    update(delta, movement) {
        const dt = Math.min(delta, 0.05);
        if (this.model.ready && this.model.mixer) {
            const speed = movement.speed ?? 0;
            const running = movement.running && speed > 0.25;
            const moving = movement.moving && speed > 0.18;
            this.play(movement.isJumping ? 'idle' : running ? 'run' : moving ? 'walk' : 'idle');
            this.model.group.rotation.x = THREE.MathUtils.damp(
                this.model.group.rotation.x,
                movement.isJumping ? -0.08 : 0,
                8,
                dt
            );

            if (this.current) {
                const reference = running ? 5.8 : 3.2;
                this.current.setEffectiveTimeScale(THREE.MathUtils.clamp(speed / reference, 0.72, 1.45));
            }
            this.model.update(dt);
            return;
        }

        // A small fallback while the GLB is loading.
        this.fallbackTime += dt;
        this.model.group.position.y = Math.sin(this.fallbackTime * 2) * 0.004;
        this.model.group.rotation.x = movement.isJumping ? -0.08 : 0;
    }
}
