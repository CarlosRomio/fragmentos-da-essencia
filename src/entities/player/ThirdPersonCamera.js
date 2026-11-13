
import * as THREE from 'three';

export class ThirdPersonCamera {
    constructor(camera, canvas, player) {
        this.camera = camera;
        this.canvas = canvas;
        this.player = player;

        this.yaw = 0;
        this.pitch = 0.35;
        this.distance = 8;

        this.sensitivity = 0.0025;

        this.target = new THREE.Vector3();

        this.createLockButton();
        this.setupInput();

        this.update(1);
    }

    createLockButton() {
        this.lockButton = document.createElement('button');

        this.lockButton.className = 'camera-lock-button';
        this.lockButton.textContent = 'CAPTURAR MOUSE';

        document.body.appendChild(this.lockButton);

        this.onLockButtonClick = () => {
            if (document.pointerLockElement === this.canvas) {
                document.exitPointerLock();
            } else {
                this.canvas.requestPointerLock();
            }
        };

    }

    setupInput() {
        this.onMouseMove = (event) => {
            if (document.pointerLockElement !== this.canvas) {
                return;
            }

            this.yaw -= event.movementX * this.sensitivity;

            this.pitch += event.movementY * this.sensitivity;

            this.pitch = THREE.MathUtils.clamp(
                this.pitch,
                0.08,
                0.85
            );
        };

        this.onPointerLockChange = () => {
            const locked =
                document.pointerLockElement === this.canvas;

            this.lockButton.textContent = locked
                ? 'MOUSE CAPTURADO · ESC PARA LIBERAR'
                : 'CAPTURAR MOUSE';

            this.lockButton.classList.toggle(
                'active',
                locked
            );
        };

        this.onPointerLockError = () => {
            console.warn(
                'Não foi possível capturar o mouse.'
            );
        };

        this.onWheel = (event) => {
            event.preventDefault();

            this.distance = THREE.MathUtils.clamp(
                this.distance + event.deltaY * 0.01,
                4,
                14
            );
        };

        this.onContextMenu = (event) => {
            event.preventDefault();
        };

        window.addEventListener(
            'mousemove',
            this.onMouseMove
        );

        document.addEventListener(
            'pointerlockchange',
            this.onPointerLockChange
        );

        document.addEventListener(
            'pointerlockerror',
            this.onPointerLockError
        );

        this.canvas.addEventListener(
            'wheel',
            this.onWheel,
            { passive: false }
        );

        this.canvas.addEventListener(
            'contextmenu',
            this.onContextMenu
        );

        this.lockButton.addEventListener(
            'click',
            this.onLockButtonClick
        );
    }

    update(delta) {
        const playerPosition = this.player.group.position;

        this.target.set(
            playerPosition.x,
            playerPosition.y + 1.3,
            playerPosition.z
        );

        const horizontalDistance =
            Math.cos(this.pitch) * this.distance;

        const verticalDistance =
            Math.sin(this.pitch) * this.distance;

        const desiredPosition = new THREE.Vector3(
            this.target.x +
                Math.sin(this.yaw) * horizontalDistance,

            this.target.y + verticalDistance,

            this.target.z +
                Math.cos(this.yaw) * horizontalDistance
        );

        const smoothing = 1 - Math.exp(-8 * delta);

        this.camera.position.lerp(
            desiredPosition,
            smoothing
        );

        this.camera.lookAt(this.target);
    }

    dispose() {
        window.removeEventListener(
            'mousemove',
            this.onMouseMove
        );

        document.removeEventListener(
            'pointerlockchange',
            this.onPointerLockChange
        );

        document.removeEventListener(
            'pointerlockerror',
            this.onPointerLockError
        );

        this.canvas.removeEventListener(
            'wheel',
            this.onWheel
        );

        this.canvas.removeEventListener(
            'contextmenu',
            this.onContextMenu
        );

        this.lockButton.removeEventListener(
            'click',
            this.onLockButtonClick
        );

        if (document.pointerLockElement === this.canvas) {
            document.exitPointerLock();
        }

        this.lockButton.remove();
    }
}
