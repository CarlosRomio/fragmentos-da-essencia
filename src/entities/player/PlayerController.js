import * as THREE from 'three';

/** Entrada e deslocamento no mundo; desaceleração gradual e orientação independente do modelo. */
export class PlayerController {
    constructor(root, getTerrainHeight, options = {}) {
        this.root = root;
        this.getTerrainHeight = getTerrainHeight;
        this.speed = options.speed ?? 5;
        this.runMultiplier = options.runMultiplier ?? 1.8;
        this.colliders = options.colliders ?? [];
        this.collisionRadius = options.collisionRadius ?? 0.42;
        this.acceleration = options.acceleration ?? 13;
        this.deceleration = options.deceleration ?? 17;
        this.keys = Object.create(null);
        this.forward = new THREE.Vector3();
        this.right = new THREE.Vector3();
        this.direction = new THREE.Vector3();
        this.velocity = new THREE.Vector3();
        this.targetVelocity = new THREE.Vector3();
        this.jumpVelocity = options.jumpVelocity ?? 7;
        this.gravity = options.gravity ?? 18;
        this.verticalVelocity = 0;
        this.verticalOffset = 0;
        this.isGrounded = true;
        this.jumpRequested = false;
        this.enabled = true;
        this.onKeyDown = (event) => {
            const key = event.key.toLowerCase();
            if (PlayerController.MOVEMENT_KEYS.has(key)) this.keys[key] = true;
            if (key === ' ') {
                event.preventDefault();
                if (!event.repeat) this.jumpRequested = true;
            }
        };
        this.onKeyUp = (event) => { this.keys[event.key.toLowerCase()] = false; };
        this.onBlur = () => { this.keys = Object.create(null); };
        window.addEventListener('keydown', this.onKeyDown);
        window.addEventListener('keyup', this.onKeyUp);
        window.addEventListener('blur', this.onBlur);
    }

    static MOVEMENT_KEYS = new Set(['w', 'a', 's', 'd', 'shift', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright']);

    update(delta, cameraYaw) {
        const dt = Math.min(delta, 0.05);
        const jumpStarted = this.jumpRequested && this.isGrounded && this.enabled;
        this.jumpRequested = false;
        if (jumpStarted) {
            this.verticalVelocity = this.jumpVelocity;
            this.isGrounded = false;
        }

        if (!this.isGrounded) {
            this.verticalVelocity -= this.gravity * dt;
            this.verticalOffset = Math.max(0, this.verticalOffset + this.verticalVelocity * dt);
            if (this.verticalOffset === 0) {
                this.verticalVelocity = 0;
                this.isGrounded = true;
            }
        }

        const direction = this.direction.set(0, 0, 0);
        this.forward.set(-Math.sin(cameraYaw), 0, -Math.cos(cameraYaw));
        this.right.set(Math.cos(cameraYaw), 0, -Math.sin(cameraYaw));
        const keys = this.keys;
        if (this.enabled) {
            if (keys.w || keys.arrowup) direction.add(this.forward);
            if (keys.s || keys.arrowdown) direction.sub(this.forward);
            if (keys.d || keys.arrowright) direction.add(this.right);
            if (keys.a || keys.arrowleft) direction.sub(this.right);
        }

        const hasInput = direction.lengthSq() > 0;
        if (hasInput) direction.normalize();
        const running = hasInput && !!keys.shift;
        const maxSpeed = this.speed * (running ? this.runMultiplier : 1);
        this.targetVelocity.copy(direction).multiplyScalar(maxSpeed);
        const response = hasInput ? this.acceleration : this.deceleration;
        this.velocity.lerp(this.targetVelocity, 1 - Math.exp(-response * dt));
        if (this.velocity.lengthSq() < 0.0004) this.velocity.set(0, 0, 0);

        // Resolve X and Z separately so the player can slide along obstacle edges.
        const nextX = THREE.MathUtils.clamp(
            this.root.position.x + this.velocity.x * dt, -43, 43
        );
        if (!this.collidesAt(nextX, this.root.position.z)) {
            this.root.position.x = nextX;
        } else {
            this.velocity.x = 0;
        }

        const nextZ = THREE.MathUtils.clamp(
            this.root.position.z + this.velocity.z * dt, -43, 43
        );
        if (!this.collidesAt(this.root.position.x, nextZ)) {
            this.root.position.z = nextZ;
        } else {
            this.velocity.z = 0;
        }
        this.root.position.y = this.getTerrainHeight(this.root.position.x, this.root.position.z) + this.verticalOffset;

        const moving = this.velocity.lengthSq() > 0.025;
        if (moving) {
            const targetRotation = Math.atan2(this.velocity.x, this.velocity.z);
            const difference = Math.atan2(Math.sin(targetRotation - this.root.rotation.y), Math.cos(targetRotation - this.root.rotation.y));
            this.root.rotation.y += difference * (1 - Math.exp(-12 * dt));
        }
        return {
            moving,
            running: running && moving,
            direction: this.velocity.clone().normalize(),
            speed: this.velocity.length(),
            walkSpeed: this.speed,
            speedRatio: THREE.MathUtils.clamp(this.velocity.length() / (this.speed * this.runMultiplier), 0, 1),
            isJumping: !this.isGrounded,
            jumpStarted,
            velocity: this.velocity
        };
    }

    collidesAt(x, z) {
        const radius = this.collisionRadius;
        for (const obstacle of this.colliders) {
            const dx = x - obstacle.x;
            const dz = z - obstacle.z;
            const minDistance = radius + obstacle.radius;
            if (dx * dx + dz * dz < minDistance * minDistance) {
                return true;
            }
        }
        return false;
    }

    dispose() {
        window.removeEventListener('keydown', this.onKeyDown);
        window.removeEventListener('keyup', this.onKeyUp);
        window.removeEventListener('blur', this.onBlur);
        this.keys = Object.create(null);
    }
}
