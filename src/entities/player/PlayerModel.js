import * as THREE from 'three';
import { createHeadGeometry } from './geometry/HeadGeometry.js';
import { createBodyGeometry } from './geometry/BodyGeometry.js';
import { createClothingGeometry, createCapeGeometry } from './geometry/ClothingGeometry.js';
import { createArm, createLeg } from './geometry/LimbGeometry.js';

/** Responsável exclusivamente por materiais, hierarquia e montagem visual. */
export class PlayerModel {
    constructor(root) {
        this.root = root;
        // O tronco gira em torno do quadril, não em torno dos pés.
        this.upperBody = new THREE.Group();
        this.upperBody.position.y = 0.90;
        root.add(this.upperBody);
        this.visualRoot = new THREE.Group();
        this.visualRoot.position.y = -0.90;
        this.upperBody.add(this.visualRoot);
        this.materials = this.createMaterials();
        this.build();
    }

    createMaterial(color, roughness = 0.9) {
        return new THREE.MeshStandardMaterial({ color, roughness, flatShading: true });
    }

    createMaterials() {
        const make = (color) => this.createMaterial(color);
        return {
            skin: make(0xe8c49b), skinShadow: make(0xc99e76),
            hair: make(0x98704a), hairDark: make(0x705039),
            tunic: make(0x34566b), tunicLight: make(0x466d80), tunicDark: make(0x263f4c),
            pants: make(0x343b32), pantsLight: make(0x454a3b),
            boots: make(0x493329), bootsLight: make(0x684735),
            belt: make(0x493b2d), buckle: make(0xc5a46c),
            cape: make(0x884b3b), capeLight: make(0xa15d47),
            eyes: make(0x30251e), mouth: make(0x875c4b)
        };
    }

    createMesh(geometry, material, parent, position = [0, 0, 0]) {
        const mesh = new THREE.Mesh(geometry, material);
        mesh.position.set(...position);
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        parent.add(mesh);
        return mesh;
    }

    build() {
        const context = { upperBody: this.visualRoot, materials: this.materials, createMesh: this.createMesh.bind(this) };
        createBodyGeometry(context);
        createClothingGeometry(context);
        this.head = createHeadGeometry(this.materials);
        this.head.position.set(0, 1.88, 0);
        this.visualRoot.add(this.head);
        const leftArm = createArm({ ...context, side: 1 });
        const rightArm = createArm({ ...context, side: -1 });
        this.leftArm = leftArm.pivot;
        this.rightArm = rightArm.pivot;
        this.leftElbow = leftArm.elbow;
        this.rightElbow = rightArm.elbow;
        const leftLeg = createLeg({ root: this.root, materials: this.materials, createMesh: context.createMesh, side: 1 });
        const rightLeg = createLeg({ root: this.root, materials: this.materials, createMesh: context.createMesh, side: -1 });
        this.leftLeg = leftLeg.pivot;
        this.rightLeg = rightLeg.pivot;
        this.leftKnee = leftLeg.knee;
        this.rightKnee = rightLeg.knee;
        this.leftFoot = leftLeg.foot;
        this.rightFoot = rightLeg.foot;
        this.capePivot = createCapeGeometry(context);
        this.capeMesh = this.capePivot.children.find((child) => child.isMesh) ?? null;
    }

    dispose() {
        const geometries = new Set();
        const materials = new Set();
        this.root.traverse((object) => {
            if (!object.isMesh) return;
            if (object.geometry) geometries.add(object.geometry);
            for (const material of (Array.isArray(object.material) ? object.material : [object.material])) {
                if (material) materials.add(material);
            }
        });
        geometries.forEach((geometry) => geometry.dispose());
        materials.forEach((material) => material.dispose());
    }
}
