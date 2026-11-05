
import * as THREE from 'three';

export function createHeadGeometry(materials) {
    const head = new THREE.Group();

    function addMesh(geometry, material, position = [0, 0, 0]) {
        const mesh = new THREE.Mesh(geometry, material);

        mesh.position.set(...position);
        mesh.castShadow = true;
        mesh.receiveShadow = true;

        head.add(mesh);
        return mesh;
    }

    // Formas 2D posicionadas sobre a superfície frontal da cabeça.
    // Os detalhes deixam de ser esferas soltas e passam a acompanhar o rosto.
    function addFaceShape(shape, material, x, y, z, depth = 0) {
        const geometry = new THREE.ShapeGeometry(shape, 1);
        const mesh = new THREE.Mesh(geometry, material);
        mesh.position.set(x, y, z);
        mesh.castShadow = false;
        mesh.receiveShadow = true;
        head.add(mesh);
        return mesh;
    }

    function makeAlmondShape(width, height) {
        const shape = new THREE.Shape();
        shape.moveTo(-width * 0.5, 0);
        shape.quadraticCurveTo(-width * 0.22, height * 0.62, 0, height * 0.5);
        shape.quadraticCurveTo(width * 0.28, height * 0.56, width * 0.5, 0);
        shape.quadraticCurveTo(width * 0.22, -height * 0.48, 0, -height * 0.5);
        shape.quadraticCurveTo(-width * 0.28, -height * 0.48, -width * 0.5, 0);
        return shape;
    }

    // ==================================================
    // CRÂNIO E MANDÍBULA
    // ==================================================

    const rings = [
        { y:  0.260, x: 0.095, z: 0.115 },
        { y:  0.190, x: 0.190, z: 0.175 },
        { y:  0.065, x: 0.225, z: 0.205 },
        { y: -0.055, x: 0.215, z: 0.195 },
        { y: -0.170, x: 0.160, z: 0.165 },
        { y: -0.255, x: 0.085, z: 0.110 }
    ];

    function frontSurfaceZ(x, y, offset = 0.003) {
        let lower = rings[0];
        let upper = rings[rings.length - 1];

        for (let i = 0; i < rings.length - 1; i++) {
            if (y <= rings[i].y && y >= rings[i + 1].y) {
                lower = rings[i];
                upper = rings[i + 1];
                break;
            }
        }

        const t = THREE.MathUtils.clamp(
            (lower.y - y) / (lower.y - upper.y), 0, 1
        );
        const radiusX = THREE.MathUtils.lerp(lower.x, upper.x, t);
        const radiusZ = THREE.MathUtils.lerp(lower.z, upper.z, t);
        const normalizedX = THREE.MathUtils.clamp(x / radiusX, -0.96, 0.96);
        return radiusZ * Math.sqrt(1 - normalizedX * normalizedX) + offset;
    }

    const segments = 8;
    const vertices = [];
    const indices = [];

    for (const ring of rings) {
        for (let i = 0; i < segments; i++) {
            const angle = (i / segments) * Math.PI * 2;

            vertices.push(
                Math.sin(angle) * ring.x,
                ring.y,
                Math.cos(angle) * ring.z
            );
        }
    }

    for (let r = 0; r < rings.length - 1; r++) {
        for (let i = 0; i < segments; i++) {
            const a = r * segments + i;
            const b = r * segments + (i + 1) % segments;
            const c = (r + 1) * segments + i;
            const d = (r + 1) * segments + (i + 1) % segments;

            indices.push(a, c, b);
            indices.push(b, c, d);
        }
    }

    const topIndex = vertices.length / 3;
    vertices.push(0, 0.285, 0);

    for (let i = 0; i < segments; i++) {
        indices.push(topIndex, (i + 1) % segments, i);
    }

    const bottomIndex = vertices.length / 3;
    vertices.push(0, -0.275, 0);

    const lastRing = (rings.length - 1) * segments;

    for (let i = 0; i < segments; i++) {
        indices.push(
            bottomIndex,
            lastRing + i,
            lastRing + (i + 1) % segments
        );
    }

    const skullGeometry = new THREE.BufferGeometry();

    skullGeometry.setAttribute(
        'position',
        new THREE.Float32BufferAttribute(vertices, 3)
    );

    skullGeometry.setIndex(indices);
    skullGeometry.computeVertexNormals();

    addMesh(
        skullGeometry,
        materials.skin
    ).material.side = THREE.DoubleSide;

    // ==================================================
    // ORELHAS
    // ==================================================

    for (const side of [-1, 1]) {
        const ear = addMesh(
            new THREE.DodecahedronGeometry(0.055, 0),
            materials.skin,
            [side * 0.218, -0.005, 0]
        );

        ear.scale.set(0.7, 1.15, 0.65);

        addMesh(
            new THREE.DodecahedronGeometry(0.025, 0),
            materials.skinShadow,
            [side * 0.244, -0.005, 0.025]
        );
    }

    // ==================================================
    // ROSTO: OLHOS, SOBRANCELHAS, NARIZ E BOCA
    // ==================================================

    // Paleta discreta: o branco dos olhos é marfim, não branco puro.
    const eyeWhite = new THREE.MeshStandardMaterial({
        color: 0xe5ddc8, roughness: 1, flatShading: true
    });
    const irisMaterial = new THREE.MeshStandardMaterial({
        color: 0x76533a, roughness: 1, flatShading: true
    });
    const pupilMaterial = new THREE.MeshStandardMaterial({
        color: 0x211b17, roughness: 1, flatShading: true
    });
    const highlightMaterial = new THREE.MeshBasicMaterial({ color: 0xf2ead8 });

    // Olhos amendoados e ligeiramente encaixados. A cavidade é maior que
    // o olho, mas tem pouco contraste para não parecer maquiagem.
    for (const side of [-1, 1]) {
        const eyeX = side * 0.078;
        const eyeY = 0.012;
        const eyeZ = frontSurfaceZ(eyeX, eyeY, 0.004);

        const socket = addFaceShape(
            makeAlmondShape(0.066, 0.040),
            materials.skinShadow,
            eyeX, eyeY, eyeZ - 0.001
        );

        const eye = addFaceShape(
            makeAlmondShape(0.052, 0.027),
            eyeWhite,
            eyeX, eyeY, eyeZ + 0.001
        );

        // Íris pequena, sem o efeito de olhos arregalados.
        const iris = new THREE.Mesh(
            new THREE.CircleGeometry(0.010, 7), irisMaterial
        );
        iris.position.set(eyeX + side * 0.001, eyeY - 0.001, eyeZ + 0.003);
        head.add(iris);

        const pupil = new THREE.Mesh(
            new THREE.CircleGeometry(0.0055, 6), pupilMaterial
        );
        pupil.position.set(eyeX + side * 0.001, eyeY - 0.001, eyeZ + 0.004);
        head.add(pupil);

        const glint = new THREE.Mesh(
            new THREE.CircleGeometry(0.0022, 5), highlightMaterial
        );
        glint.position.set(eyeX - 0.002, eyeY + 0.003, eyeZ + 0.005);
        head.add(glint);

        // Sobrancelha como uma cunha fina, acompanhando a expressão.
        const browShape = new THREE.Shape();
        browShape.moveTo(-0.034, -0.002);
        browShape.lineTo(-0.027, 0.009);
        browShape.lineTo(0.030, 0.006);
        browShape.lineTo(0.034, -0.004);
        browShape.lineTo(0.005, -0.008);
        browShape.closePath();
        const brow = addFaceShape(
            browShape, materials.hairDark,
            eyeX, 0.060 + (side * -0.002),
            frontSurfaceZ(eyeX, 0.060, 0.006)
        );
        brow.rotation.z = side * -0.035;
    }

    // Nariz em cunha facetada: ponte curta e ponta integrada, sem esfera
    // saliente. A face frontal fica voltada para +Z.
    const noseVertices = new Float32Array([
         0.000,  0.035, 0.212,
        -0.014, -0.043, 0.205,
         0.014, -0.043, 0.205,
         0.000, -0.066, 0.225,
         0.000,  0.025, 0.184,
        -0.014, -0.043, 0.178,
         0.014, -0.043, 0.178,
         0.000, -0.066, 0.195
    ]);
    const noseGeometry = new THREE.BufferGeometry();
    noseGeometry.setAttribute('position', new THREE.BufferAttribute(noseVertices, 3));
    noseGeometry.setIndex([
        0, 1, 3, 0, 3, 2, 1, 2, 3,
        4, 7, 5, 4, 6, 7, 5, 7, 6,
        0, 4, 5, 0, 5, 1,
        0, 2, 6, 0, 6, 4,
        1, 5, 7, 1, 7, 3,
        2, 3, 7, 2, 7, 6
    ]);
    noseGeometry.computeVertexNormals();
    addMesh(noseGeometry, materials.skinShadow);

    // Boca pequena e simples, com um lábio inferior quase imperceptível.
    const mouthShape = new THREE.Shape();
    mouthShape.moveTo(-0.027, 0.002);
    mouthShape.quadraticCurveTo(0, -0.004, 0.027, 0.002);
    mouthShape.lineTo(0.020, -0.006);
    mouthShape.quadraticCurveTo(0, -0.011, -0.020, -0.006);
    mouthShape.closePath();
    addFaceShape(
        mouthShape, materials.mouth,
        0, -0.151, frontSurfaceZ(0, -0.151, 0.004)
    );

    const lowerLip = new THREE.Shape();
    lowerLip.moveTo(-0.014, 0);
    lowerLip.quadraticCurveTo(0, -0.006, 0.014, 0);
    lowerLip.lineTo(0.009, -0.004);
    lowerLip.lineTo(-0.009, -0.004);
    lowerLip.closePath();
    addFaceShape(
        lowerLip, materials.skinShadow,
        0, -0.163, frontSurfaceZ(0, -0.163, 0.005)
    );

    // ==================================================
    // CABELO: CURTO, BAGUNÇADO E LOW-POLY
    // ==================================================

    // Massa principal facetada. O volume fica ligeiramente recuado
    // para não cobrir a testa nem formar uma borda circular sobre o rosto.
    const hairBase = addMesh(
        new THREE.DodecahedronGeometry(0.225, 0),
        materials.hair,
        [0.005, 0.145, -0.035]
    );
    hairBase.scale.set(1.08, 0.98, 1.02);
    hairBase.rotation.set(0.04, -0.08, 0.035);

    // Pequeno volume superior deslocado: quebra a simetria do penteado.
    const crownLock = addMesh(
        new THREE.IcosahedronGeometry(0.105, 0),
        materials.hair,
        [-0.075, 0.285, -0.055]
    );
    crownLock.scale.set(1.25, 0.58, 0.92);
    crownLock.rotation.z = -0.22;

    // Mechas frontais com espessura real. Cada uma é um prisma triangular,
    // evitando o aspecto de riscos ou placas coladas na testa.
    function addHairLock(points, depth, material) {
        const front = points;
        const back = points.map(([x, y, z]) => [x, y, z - depth]);
        const vertices = [...front, ...back].flat();
        const geometry = new THREE.BufferGeometry();
        geometry.setAttribute(
            'position',
            new THREE.Float32BufferAttribute(vertices, 3)
        );
        geometry.setIndex([
            0, 1, 2,
            5, 4, 3,
            0, 3, 4, 0, 4, 1,
            1, 4, 5, 1, 5, 2,
            2, 5, 3, 2, 3, 0
        ]);
        geometry.computeVertexNormals();

        const mesh = new THREE.Mesh(geometry, material);
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        head.add(mesh);
        return mesh;
    }

    // Franja curta, irregular e levemente inclinada para um lado.
    addHairLock([
        [-0.190, 0.205, 0.145],
        [-0.085, 0.235, 0.188],
        [-0.155, 0.105, 0.192]
    ], 0.055, materials.hairDark);

    addHairLock([
        [-0.085, 0.235, 0.190],
        [0.025, 0.220, 0.202],
        [-0.015, 0.125, 0.205]
    ], 0.050, materials.hair);

    addHairLock([
        [0.025, 0.220, 0.195],
        [0.145, 0.190, 0.170],
        [0.105, 0.135, 0.198]
    ], 0.045, materials.hairDark);

    // Pequenas pontas laterais integradas ao volume principal.
    for (const side of [-1, 1]) {
        const sideLock = addMesh(
            new THREE.DodecahedronGeometry(0.060, 0),
            materials.hair,
            [side * 0.195, -0.035, -0.015]
        );
        sideLock.scale.set(0.68, 1.12, 0.78);
        sideLock.rotation.z = side * -0.12;

        const sideTip = addMesh(
            new THREE.DodecahedronGeometry(0.027, 0),
            materials.hairDark,
            [side * 0.205, -0.105, 0.005]
        );
        sideTip.scale.set(0.75, 1.35, 0.8);
    }

    // Duas mechas discretas na nuca, usando o mesmo tom do cabelo.
    // Não há uma peça escura isolada atrás da cabeça.
    for (const side of [-1, 1]) {
        const backLock = addMesh(
            new THREE.DodecahedronGeometry(0.070, 0),
            materials.hair,
            [side * 0.095, -0.115, -0.145]
        );
        backLock.scale.set(0.95, 1.0, 0.72);
        backLock.rotation.z = side * 0.16;
    }

    return head;
}
