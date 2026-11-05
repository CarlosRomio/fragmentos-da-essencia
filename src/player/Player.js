
import * as THREE from 'three';

export class Player {
    constructor(scene, getTerrainHeight) {
        this.getTerrainHeight = getTerrainHeight;

        this.group = new THREE.Group();
        this.group.position.set(0, getTerrainHeight(0, 0), 0);

        this.speed = 5;
        this.runMultiplier = 1.8;

        this.keys = {};
        this.walkTime = 0;

        this.createModel();
        this.setupInput();

        scene.add(this.group);
    }

    createModel() {
        const material = (color) => new THREE.MeshStandardMaterial({
            color,
            flatShading: true
        });

        const skin = material(0xe8c49b);
        const hair = material(0x92704b);
        const tunic = material(0x34566b);
        const pants = material(0x343b32);
        const boots = material(0x493329);
        const capeMaterial = material(0x884b3b);
        const belt = material(0x493b2d);

        // Tronco
        const torso = new THREE.Mesh(
            new THREE.CylinderGeometry(0.29, 0.37, 0.78, 7),
            tunic
        );

        torso.position.y = 1.25;
        torso.castShadow = true;
        this.group.add(torso);

        // Cintura
        const waist = new THREE.Mesh(
            new THREE.CylinderGeometry(0.34, 0.34, 0.12, 7),
            belt
        );

        waist.position.y = 0.86;
        this.group.add(waist);

        // Cabeça
        const head = new THREE.Mesh(
            new THREE.SphereGeometry(0.25, 8, 6),
            skin
        );

        head.position.y = 1.85;
        head.scale.set(0.95, 1.12, 0.9);
        head.castShadow = true;
        this.group.add(head);

        // Cabelo
        const hairMesh = new THREE.Mesh(
            new THREE.SphereGeometry(
                0.255, 8, 5,
                0, Math.PI * 2,
                0, Math.PI * 0.48
            ),
            hair
        );

        hairMesh.position.y = 1.91;
        hairMesh.scale.set(1, 0.95, 1);
        this.group.add(hairMesh);

        // Nariz, na frente (+Z)
        const nose = new THREE.Mesh(
            new THREE.ConeGeometry(0.045, 0.10, 5),
            skin
        );

        nose.rotation.x = Math.PI / 2;
        nose.position.set(0, 1.83, 0.245);
        this.group.add(nose);

        // Olhos
        const eyesMaterial = material(0x30251e);

        for (const x of [-0.085, 0.085]) {
            const eye = new THREE.Mesh(
                new THREE.SphereGeometry(0.022, 5, 4),
                eyesMaterial
            );

            eye.position.set(x, 1.88, 0.215);
            this.group.add(eye);
        }

        // Capa trapezoidal
        const capeGeometry = new THREE.BufferGeometry();

        const vertices = new Float32Array([
            // Parte superior
            -0.20, 1.57, -0.22,
            0.20, 1.57, -0.22,

            // Parte intermediária
            -0.30, 0.95, -0.34,
            0.30, 0.95, -0.34,

            // Parte inferior
            -0.48, 0.32, -0.48,
            0.48, 0.32, -0.48,

            // Dobra central
            0.00, 1.50, -0.29,
            0.00, 0.92, -0.39,
            0.00, 0.32, -0.54
        ]);

        const indices = [
            0, 6, 2,
            6, 7, 2,
            6, 1, 7,
            1, 3, 7,

            2, 7, 4,
            7, 8, 4,
            7, 3, 8,
            3, 5, 8
        ];

        capeGeometry.setAttribute(
            'position',
            new THREE.BufferAttribute(vertices, 3)
        );

        capeGeometry.setIndex(indices);
        capeGeometry.computeVertexNormals();

        const cape = new THREE.Mesh(
            capeGeometry,
            capeMaterial
        );

        cape.material.side = THREE.DoubleSide;
        cape.castShadow = true;

        this.group.add(cape);

        // Braços
        this.leftArm = this.createLimb(
            0.34, 1.48, 0,
            0.12, 0.53, skin
        );

        this.rightArm = this.createLimb(
            -0.34, 1.48, 0,
            0.12, 0.53, skin
        );

        // Pernas
        this.leftLeg = this.createLimb(
            0.18, 0.76, 0,
            0.16, 0.70, pants
        );

        this.rightLeg = this.createLimb(
            -0.18, 0.76, 0,
            0.16, 0.70, pants
        );

        // Botas
        this.addBoot(this.leftLeg, boots);
        this.addBoot(this.rightLeg, boots);
    }

    createLimb(x, y, z, radius, height, material) {
        const pivot = new THREE.Group();

        pivot.position.set(x, y, z);

        const mesh = new THREE.Mesh(
            new THREE.CylinderGeometry(
                radius * 0.85,
                radius,
                height,
                6
            ),
            material
        );

        mesh.position.y = -height / 2;
        mesh.castShadow = true;

        pivot.add(mesh);
        this.group.add(pivot);

        return pivot;
    }

    addBoot(leg, material) {
        // A ponta da bota fica na frente (+Z)
        const boot = new THREE.Mesh(
            new THREE.BoxGeometry(0.24, 0.17, 0.38),
            material
        );

        boot.position.set(0, -0.68, 0.09);
        boot.castShadow = true;

        leg.add(boot);

        // Sola
        const sole = new THREE.Mesh(
            new THREE.BoxGeometry(0.245, 0.045, 0.39),
            material
        );

        sole.position.set(0, -0.75, 0.09);

        leg.add(sole);
    }

    setupInput() {
        this.onKeyDown = (event) => {
            const key = event.key.toLowerCase();

            if (
                ['w', 'a', 's', 'd', 'shift', 'arrowup',
                 'arrowdown', 'arrowleft', 'arrowright'].includes(key)
            ) {
                this.keys[key] = true;
            }
        };

        this.onKeyUp = (event) => {
            this.keys[event.key.toLowerCase()] = false;
        };

        this.onBlur = () => {
            this.keys = {};
        };

        window.addEventListener('keydown', this.onKeyDown);
        window.addEventListener('keyup', this.onKeyUp);
        window.addEventListener('blur', this.onBlur);
    }

    update(delta, elapsed, cameraYaw) {
        const forward = new THREE.Vector3(
            -Math.sin(cameraYaw),
            0,
            -Math.cos(cameraYaw)
        );

        const right = new THREE.Vector3(
            Math.cos(cameraYaw),
            0,
            -Math.sin(cameraYaw)
        );

        const direction = new THREE.Vector3();

        if (this.keys.w || this.keys.arrowup) {
            direction.add(forward);
        }

        if (this.keys.s || this.keys.arrowdown) {
            direction.sub(forward);
        }

        if (this.keys.d || this.keys.arrowright) {
            direction.add(right);
        }

        if (this.keys.a || this.keys.arrowleft) {
            direction.sub(right);
        }

        const moving = direction.lengthSq() > 0;

        if (moving) {
            direction.normalize();

            const running = this.keys.shift;
            const speed = this.speed * (
                running ? this.runMultiplier : 1
            );

            this.group.position.x += direction.x * speed * delta;
            this.group.position.z += direction.z * speed * delta;

            // Limites do terreno
            this.group.position.x = THREE.MathUtils.clamp(
                this.group.position.x, -43, 43
            );

            this.group.position.z = THREE.MathUtils.clamp(
                this.group.position.z, -43, 43
            );

            // Rotaciona o personagem na direção do movimento
            const targetRotation = Math.atan2(
                direction.x,
                direction.z
            );

            const angleDifference = Math.atan2(
                Math.sin(targetRotation - this.group.rotation.y),
                Math.cos(targetRotation - this.group.rotation.y)
            );

            this.group.rotation.y += angleDifference * Math.min(
                delta * 12, 1
            );

            this.walkTime += delta * (running ? 13 : 8);

            const swing = Math.sin(this.walkTime) * 0.55;

            this.leftLeg.rotation.x = swing;
            this.rightLeg.rotation.x = -swing;

            this.leftArm.rotation.x = -swing * 0.7;
            this.rightArm.rotation.x = swing * 0.7;
        } else {
            // Retorna os membros à posição de repouso
            const damping = Math.min(delta * 10, 1);

            this.leftLeg.rotation.x *= 1 - damping;
            this.rightLeg.rotation.x *= 1 - damping;

            this.leftArm.rotation.x *= 1 - damping;
            this.rightArm.rotation.x *= 1 - damping;
        }

        this.group.position.y = this.getTerrainHeight(
            this.group.position.x,
            this.group.position.z
        );
    }

    dispose() {
        window.removeEventListener('keydown', this.onKeyDown);
        window.removeEventListener('keyup', this.onKeyUp);
        window.removeEventListener('blur', this.onBlur);
    }
}
