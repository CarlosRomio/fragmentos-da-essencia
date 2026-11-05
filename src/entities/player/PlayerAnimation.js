import * as THREE from 'three';
import { CapeAnimation } from './CapeAnimation.js';

/** Locomoção procedural com cadência ligada à distância e movimento secundário suave. */
export class PlayerAnimation {
    constructor(model) {
        this.model = model;
        this.phase = 0;
        this.time = 0;
        this.speedBlend = 0;
        this.runBlend = 0;
        this.state = 'idle';
        this.baseBodyY = model.upperBody.position.y;
        this.capeAnimation = new CapeAnimation(model.capeMesh);
        this.lastDirection = new THREE.Vector3();
    }

    damp(current, target, delta, responsiveness = 10) {
        return THREE.MathUtils.damp(current, target, responsiveness, delta);
    }

    rotate(object, x, y, z, dt, rate = 8) {
        if (!object) return;
        object.rotation.x = this.damp(object.rotation.x, x, dt, rate);
        object.rotation.y = this.damp(object.rotation.y, y, dt, rate);
        object.rotation.z = this.damp(object.rotation.z, z, dt, rate);
    }

    update(delta, movement) {
        const dt = Math.min(delta, 0.05);
        const m = this.model;
        const speed = movement.speed ?? 0;
        const walkSpeed = movement.walkSpeed ?? 5;
        const targetGait = THREE.MathUtils.clamp(speed / walkSpeed, 0, 1);
        const running = !!movement.running && speed > 0.08;

        this.time += dt;
        this.speedBlend = this.damp(this.speedBlend, targetGait, dt, targetGait > this.speedBlend ? 6.5 : 9);
        this.runBlend = this.damp(this.runBlend, running ? 1 : 0, dt, 4.5);
        const gait = THREE.MathUtils.clamp(this.speedBlend, 0, 1);
        const run = this.runBlend;
        this.state = gait < 0.035 ? 'idle' : (run > 0.5 ? 'run' : 'walk');

        // Um ciclo corresponde a uma passada completa. A fase cresce com a distância real.
        const strideLength = THREE.MathUtils.lerp(1.38, 1.72, run);
        this.phase += (speed / Math.max(strideLength, 0.1)) * Math.PI * 2 * dt;
        const s = Math.sin(this.phase);
        const c = Math.cos(this.phase);
        const leftSwing = Math.max(0, s);
        const rightSwing = Math.max(0, -s);

        // Pernas: amplitude moderada e flexão concentrada na fase de recuperação.
        const legAmplitude = (0.27 + run * 0.13) * gait;
        const kneeAmplitude = (0.16 + run * 0.28) * gait;
        this.rotate(m.leftLeg, s * legAmplitude, 0, 0, dt, 11);
        this.rotate(m.rightLeg, -s * legAmplitude, 0, 0, dt, 11);
        this.rotate(m.leftKnee, leftSwing * kneeAmplitude, 0, 0, dt, 13);
        this.rotate(m.rightKnee, rightSwing * kneeAmplitude, 0, 0, dt, 13);

        // O pé inclina para a impulsão e volta a nivelar na fase de apoio.
        const footRoll = (0.10 + run * 0.08) * gait;
        this.rotate(m.leftFoot, -s * footRoll - leftSwing * 0.08 * gait, 0, 0, dt, 14);
        this.rotate(m.rightFoot, s * footRoll - rightSwing * 0.08 * gait, 0, 0, dt, 14);

        // Braços em contrafase, com cotovelos ligeiramente flexionados.
        const armSwing = (0.20 + run * 0.20) * gait;
        this.rotate(m.leftArm, s * armSwing - run * 0.045 * gait, 0, -0.018 * gait, dt, 8.5);
        this.rotate(m.rightArm, -s * armSwing - run * 0.045 * gait, 0, 0.018 * gait, dt, 8.5);
        this.rotate(m.leftElbow, -0.035 - leftSwing * (0.12 + run * 0.18) * gait, 0, 0, dt, 10);
        this.rotate(m.rightElbow, -0.035 - rightSwing * (0.12 + run * 0.18) * gait, 0, 0, dt, 10);

        // Tronco: pequena oscilação vertical, rotação de quadril e contrarrotação do peito.
        const bounce = Math.max(0, Math.sin(this.phase * 2)) * (0.006 + run * 0.008) * gait;
        const breathing = Math.sin(this.time * 1.35) * (0.003 + (1 - gait) * 0.003);
        m.upperBody.position.y = this.damp(m.upperBody.position.y, this.baseBodyY + bounce + breathing, dt, 7.5);

        const lean = -0.025 * gait - 0.055 * run * gait;
        const twist = s * 0.018 * gait;
        const roll = -s * 0.012 * gait + Math.sin(this.time * 0.65) * 0.003 * (1 - gait);
        this.rotate(m.upperBody, lean, twist, roll, dt, 5.2);

        // Cabeça desacopla parcialmente do tronco, com resposta mais lenta e discreta.
        const head = m.head;
        this.rotate(
            head,
            -lean * 0.72 + Math.sin(this.time * 0.9) * 0.005,
            -twist * 0.82,
            -roll * 0.72 + Math.sin(this.time * 0.7) * 0.004,
            dt,
            4.2
        );

        const direction = movement.direction;
        let turn = 0;
        if (direction && direction.lengthSq() > 0.01) {
            const angle = Math.atan2(direction.x, direction.z);
            turn = THREE.MathUtils.clamp(angle, -1, 1);
        }
        this.capeAnimation.update(dt, { time: this.time, phase: this.phase, gait, run, turn, state: this.state });
    }
}
