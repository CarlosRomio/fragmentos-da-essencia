
import './style.css';

import { createScene } from './core/Scene.js';
import { createRenderer } from './core/Renderer.js';
import { createPostProcessing } from './core/PostProcessing.js';
import { createCamera } from './core/Camera.js';
import { createAncientTree } from './environment/AncientTree.js';
import { AssetManager } from './assets/AssetManager.js';
import { createRockField } from './environment/RockField.js';
import { createFloraField } from './environment/FloraField.js';
import { createGroundCover } from './environment/GroundCover.js';
import { WildlifeManager } from './entities/wildlife/WildlifeManager.js';
import { CollisionRegistry } from './environment/systems/CollisionRegistry.js';

import {
    createTerrain,
    getTerrainHeight
} from './environment/Terrain.js';

import { createVegetation } from './environment/Vegetation.js';
import { createCrystal } from './environment/Crystal.js';
import { createMysticAtmosphere } from './environment/MysticAtmosphere.js';
import { createMysticGarden } from './environment/MysticGarden.js';

import { Player } from './entities/player/Player.js';
import { ThirdPersonCamera } from './entities/player/ThirdPersonCamera.js';

import { AnimationLoop } from './utils/AnimationLoop.js';

// Inicialização
const scene = createScene();
const renderer = createRenderer();
const camera = createCamera();
const postProcessing = createPostProcessing(renderer, scene, camera);
const assets = new AssetManager();

// Ambiente
createTerrain(scene);
const atmosphere = createMysticAtmosphere(scene, getTerrainHeight);
const garden = createMysticGarden(scene, getTerrainHeight);

const vegetation = createVegetation(
    scene,
    getTerrainHeight,
    { assetManager: assets }
);

const rockField = createRockField(scene, getTerrainHeight, {
    treePositions: vegetation.treePositions,
    existingColliders: vegetation.colliders,
    count: 36
});

const flora = createFloraField(scene, getTerrainHeight, {
    treePositions: vegetation.treePositions,
    existingColliders: [...vegetation.colliders, ...rockField.colliders]
});

const groundCover = createGroundCover(scene, getTerrainHeight, {
    treePositions: vegetation.treePositions,
    colliders: [...vegetation.colliders, ...rockField.colliders, ...flora.colliders],
    leafPatchCount: 34,
    bluebellPatchCount: 30
});

const wildlife = new WildlifeManager(scene, getTerrainHeight, {
    count: 7
});

// Árvore ancestral
const ancientTree = createAncientTree(
    scene,
    getTerrainHeight,
    { assetManager: assets }
);

const crystal = createCrystal(
    scene,
    getTerrainHeight
);

// Colisões ambientais: árvores, pedras e marco ancestral.
const collisionRegistry = new CollisionRegistry();
collisionRegistry.registerMany('vegetation', vegetation.colliders);
collisionRegistry.registerMany('rocks', rockField.colliders);
collisionRegistry.registerMany('fallen-logs', flora.colliders);
collisionRegistry.registerMany('landmark', [{ x: 12, z: -8, radius: 0.78 }]);

// Personagem
const player = new Player(
    scene,
    getTerrainHeight,
    { colliders: collisionRegistry.getPlayerColliders(), assetManager: assets }
);

// Câmera de terceira pessoa
const followCamera = new ThirdPersonCamera(
    camera,
    renderer.domElement,
    player
);

// Ciclo de animação
const animation = new AnimationLoop(
    renderer,
    scene,
    camera,
    null,
    postProcessing
);

// Atualizações
animation.add((delta, elapsed) => {
    player.update(
        delta,
        elapsed,
        followCamera.yaw
    );

    followCamera.update(delta);
});

animation.add(crystal.update);
animation.add(atmosphere.update);
animation.add(garden.update);
animation.add((delta, elapsed) => wildlife.update(delta, elapsed, player.group.position));

animation.start();

// Redimensionamento
window.addEventListener('resize', () => {
    camera.aspect =
        window.innerWidth / window.innerHeight;

    camera.updateProjectionMatrix();

    renderer.setSize(window.innerWidth, window.innerHeight);
    postProcessing.setSize(window.innerWidth, window.innerHeight);

    renderer.setPixelRatio(
        Math.min(window.devicePixelRatio, 1.5)
    );
});
