
import * as THREE from 'three';

export class AnimationLoop {
    constructor(renderer, scene, camera, controls, composer = null) {
        this.renderer = renderer;
        this.scene = scene;
        this.camera = camera;
        this.controls = controls;
        this.composer = composer;

        this.clock = new THREE.Clock();
        this.callbacks = [];

        this.running = false;

        this.maxFPS = 60;
        this.frameInterval = 1000 / this.maxFPS;
        this.lastFrame = 0;

        this.tick = this.tick.bind(this);

        this.lastStatsLog = 0;
    }

    add(callback) {
        this.callbacks.push(callback);
    }

    start() {
        if (this.running) return;

        this.running = true;
        this.lastFrame = 0;

        this.clock.start();

        requestAnimationFrame(this.tick);
    }

    stop() {
        this.running = false;
        this.clock.stop();
    }

    tick(timestamp) {
        if (!this.running) return;

        requestAnimationFrame(this.tick);

        const frameTime = timestamp - this.lastFrame;

        if (frameTime < this.frameInterval) {
            return;
        }

        this.lastFrame = timestamp - (
            frameTime % this.frameInterval
        );

        const delta = this.clock.getDelta();
        const elapsed = this.clock.elapsedTime;

        if (this.controls) {
            this.controls.update();
        }

        for (const callback of this.callbacks) {
            callback(delta, elapsed);
        }

        if (this.composer) {
            this.composer.render(delta);
        } else {
            this.renderer.render(this.scene, this.camera);
        }

        // Diagnóstico de desempenho: uma amostra por segundo
        if (timestamp - this.lastStatsLog >= 1000) {
            this.lastStatsLog = timestamp;

            const info = this.renderer.info;

            console.table({
                FPS: delta > 0 ? Math.round(1 / delta) : 0,
                DrawCalls: info.render.calls,
                Triangles: info.render.triangles,
                Geometries: info.memory.geometries,
                Textures: info.memory.textures
            });
        }
    }
}
