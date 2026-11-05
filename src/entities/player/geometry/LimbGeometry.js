import * as THREE from 'three';

export function createArm({ side, upperBody, materials, createMesh }) {
    const m = materials;
    const arm = new THREE.Group();
    arm.position.set(side * 0.34, 1.48, 0);
    upperBody.add(arm);

    createMesh(new THREE.CylinderGeometry(0.105, 0.12, 0.34, 6), m.tunic, arm, [0, -0.17, 0]);
    createMesh(new THREE.DodecahedronGeometry(0.115, 0), m.tunic, arm, [0, -0.035, 0]);

    const elbow = new THREE.Group();
    elbow.position.y = -0.34;
    arm.add(elbow);
    createMesh(new THREE.CylinderGeometry(0.073, 0.085, 0.31, 6), m.skin, elbow, [0, -0.145, 0]);
    // Mão em forma de luva: uma massa simples e um polegar curto.
    createMesh(new THREE.DodecahedronGeometry(0.075, 0), m.skin, elbow, [0, -0.315, 0.018]);
    const thumb = createMesh(new THREE.BoxGeometry(0.035, 0.06, 0.04), m.skin, elbow,
        [side * -0.065, -0.325, 0.035]);
    thumb.rotation.z = side * 0.45;
    return { pivot: arm, elbow };
}

export function createLeg({ side, root, materials, createMesh }) {
    const m = materials;
    const leg = new THREE.Group();
    leg.position.set(side * 0.18, 0.79, 0);
    root.add(leg);
    createMesh(new THREE.CylinderGeometry(0.115, 0.12, 0.40, 6), m.pants, leg, [0, -0.20, 0]);

    const knee = new THREE.Group();
    knee.position.y = -0.39;
    leg.add(knee);
    createMesh(new THREE.CylinderGeometry(0.10, 0.115, 0.32, 6), m.pants, knee, [0, -0.14, 0]);

    const foot = new THREE.Group();
    foot.position.set(0, -0.30, 0.015);
    knee.add(foot);
    createMesh(new THREE.BoxGeometry(0.22, 0.17, 0.34), m.boots, foot, [0, -0.01, 0.07]);
    return { pivot: leg, knee, foot };
}
