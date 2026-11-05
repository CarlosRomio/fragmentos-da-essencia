
import './style.css';

import { createScene } from './core/Scene.js';
import { createRenderer } from './core/Renderer.js';
import { createCamera } from './core/Camera.js';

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

// Ambiente
createTerrain(scene);
const atmosphere = createMysticAtmosphere(scene, getTerrainHeight);
const garden = createMysticGarden(scene, getTerrainHeight);

const vegetation = createVegetation(
    scene,
    getTerrainHeight
);

const crystal = createCrystal(
    scene,
    getTerrainHeight
);

// Personagem
const player = new Player(
    scene,
    getTerrainHeight,
    { colliders: vegetation.colliders }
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
    null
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

animation.start();

// Redimensionamento
window.addEventListener('resize', () => {
    camera.aspect =
        window.innerWidth / window.innerHeight;

    camera.updateProjectionMatrix();

    renderer.setSize(
        window.innerWidth,
        window.innerHeight
    );

    renderer.setPixelRatio(
        Math.min(window.devicePixelRatio, 1.5)
    );
});
