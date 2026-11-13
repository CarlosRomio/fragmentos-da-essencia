import * as THREE from 'three';

function createWingGeometry() {
    const shape = new THREE.Shape();
    shape.moveTo(0, 0);
    shape.bezierCurveTo(0.34, 0.02, 0.52, 0.36, 0.42, 0.64);
    shape.bezierCurveTo(0.32, 0.84, 0.06, 0.76, 0, 0.44);
    shape.bezierCurveTo(-0.03, 0.27, -0.02, 0.10, 0, 0);
    return new THREE.ShapeGeometry(shape, 8);
}

export class MothWisp {
    constructor({ home, getHeight, seed = 1, palette = 0 }) {
        this.home = new THREE.Vector3(home.x, getHeight(home.x, home.z), home.z);
        this.getHeight = getHeight;
        this.phase = seed * 1.713;
        this.speed = 0.45 + (seed % 5) * 0.08;
        this.fleeUntil = 0;
        this.fleeDirection = new THREE.Vector3();

        this.group = new THREE.Group();
        this.group.name = 'MothWisp';

        const colors = [0x9cecff, 0xe9a7ff, 0xffdc91, 0x9ff0c9];
        const wingColor = colors[palette % colors.length];

        const body = new THREE.Mesh(
            new THREE.SphereGeometry(0.075, 10, 8),
            new THREE.MeshStandardMaterial({
                color: 0x2e2848,
                roughness: 0.62,
                emissive: wingColor,
                emissiveIntensity: 0.22
            })
        );
        body.scale.set(0.62, 0.72, 1.55);
        body.castShadow = false;
        this.group.add(body);

        const head = new THREE.Mesh(
            new THREE.SphereGeometry(0.055, 8, 6),
            new THREE.MeshStandardMaterial({ color: 0x443653, roughness: 0.6 })
        );
        head.position.z = 0.105;
        this.group.add(head);

        const eyeMaterial = new THREE.MeshBasicMaterial({ color: 0xfff4dc });
        for (const side of [-1, 1]) {
            const eye = new THREE.Mesh(new THREE.SphereGeometry(0.012, 6, 5), eyeMaterial);
            eye.position.set(side * 0.033, 0.012, 0.145);
            this.group.add(eye);
        }

        const wingGeometry = createWingGeometry();
        const wingMaterial = new THREE.MeshStandardMaterial({
            color: wingColor,
            emissive: wingColor,
            emissiveIntensity: 0.48,
            roughness: 0.32,
            metalness: 0.04,
            transparent: true,
            opacity: 0.88,
            side: THREE.DoubleSide,
            depthWrite: false
        });

        this.wings = [];
        for (const side of [-1, 1]) {
            const pivot = new THREE.Group();
            pivot.position.set(side * 0.025, 0.018, 0.01);
            const wing = new THREE.Mesh(wingGeometry, wingMaterial);
            wing.scale.set(side, 0.72, 1);
            wing.rotation.y = side * 0.14;
            pivot.add(wing);
            this.group.add(pivot);
            this.wings.push({ pivot, side });
        }

        const abdomenGlow = new THREE.Mesh(
            new THREE.SphereGeometry(0.045, 8, 6),
            new THREE.MeshBasicMaterial({ color: wingColor })
        );
        abdomenGlow.position.z = -0.09;
        this.group.add(abdomenGlow);

        this.group.position.copy(this.home).add(new THREE.Vector3(0, 1.25, 0));
    }

    update(delta, elapsed, playerPosition) {
        const dt = Math.min(delta, 0.05);
        const dx = this.group.position.x - playerPosition.x;
        const dz = this.group.position.z - playerPosition.z;
        const distanceSq = dx * dx + dz * dz;

        if (distanceSq < 4.0 * 4.0 && elapsed > this.fleeUntil) {
            this.fleeUntil = elapsed + 1.8;
            this.fleeDirection.set(dx, 0.35, dz).normalize();
        }

        let targetX;
        let targetZ;
        let targetY;

        if (elapsed < this.fleeUntil) {
            targetX = this.group.position.x + this.fleeDirection.x * this.speed * 2.8 * dt;
            targetZ = this.group.position.z + this.fleeDirection.z * this.speed * 2.8 * dt;
            targetY = this.home.y + 2.4 + Math.sin(elapsed * 8 + this.phase) * 0.16;
        } else {
            const orbit = elapsed * this.speed * 0.34 + this.phase;
            targetX = this.home.x + Math.cos(orbit) * (1.0 + 0.35 * Math.sin(elapsed * 0.7 + this.phase));
            targetZ = this.home.z + Math.sin(orbit * 0.83) * 1.25;
            targetY = this.home.y + 1.25 + Math.sin(elapsed * 2.0 + this.phase) * 0.28;
        }

        const target = new THREE.Vector3(targetX, targetY, targetZ);
        this.group.position.lerp(target, 1 - Math.exp(-3.4 * dt));

        const direction = target.sub(this.group.position);
        if (direction.lengthSq() > 0.0001) {
            this.group.rotation.y = Math.atan2(direction.x, direction.z);
            this.group.rotation.z = THREE.MathUtils.clamp(-direction.x * 0.08, -0.14, 0.14);
        }

        const flap = Math.sin(elapsed * 24 + this.phase) * 0.66;
        for (const wing of this.wings) {
            wing.pivot.rotation.z = flap * wing.side;
            wing.pivot.rotation.x = Math.sin(elapsed * 12 + this.phase) * 0.08;
        }
        this.group.scale.setScalar(0.92 + Math.sin(elapsed * 5 + this.phase) * 0.045);
    }
}
