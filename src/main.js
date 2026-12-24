import * as THREE from 'three';
import { createEnvironment } from './environment.js';
import { PlayerController } from './player.js';
import { Flashlight } from './flashlight.js';
import { PocongAI } from './pocongAI.js';
import { HorrorAudio } from './audio.js';
import { GameUI } from './gameUI.js';

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x020604);
scene.fog = new THREE.FogExp2(0x020604, 0.024);

const camera = new THREE.PerspectiveCamera(75, innerWidth / innerHeight, 0.1, 180);
scene.add(camera);

const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setSize(innerWidth, innerHeight);
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.7));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;
document.body.appendChild(renderer.domElement);

const ui = new GameUI();
const audio = new HorrorAudio();
const player = new PlayerController(camera, renderer.domElement);
const flashlight = new Flashlight(camera);
const { fogParticles, collectibles, gate, gateLight } = createEnvironment(scene);
const pocong = new PocongAI(scene);

let started = false;
let gameOver = false;
let won = false;
let found = 0;

function endGame(success) {
  if (gameOver || won) return;
  if (success) won = true;
  else gameOver = true;
  ui.showEndScreen(success);
}

document.getElementById('start').onclick = () => {
  started = true;
  ui.hideOverlay();
  audio.init();
  player.lockPointer();
};

renderer.domElement.addEventListener('click', () => {
  if (started && !gameOver && !won && !player.mouseLocked) {
    player.lockPointer();
  }
});

document.addEventListener('keydown', (e) => {
  if (e.code === 'KeyF') flashlight.toggle();
  if (e.code === 'KeyM') audio.toggleMute();
});

const flashBtn = document.getElementById('flash');
if (flashBtn) flashBtn.onclick = () => flashlight.toggle();

const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.04);
  const t = clock.elapsedTime;

  if (started && !gameOver && !won) {
    player.update(dt);
    flashlight.update(dt, pocong.distance);
    pocong.update(dt, t, camera.position, found, (dmg) => {
      player.health -= dmg;
      ui.flashDamage();
      audio.playScare();
      if (player.health <= 0) endGame(false);
    });
    audio.update(dt, {
      moving: player.moving,
      running: player.running,
      ghostDistance: pocong.distance,
    });

    collectibles.forEach((g, i) => {
      if (!g.visible) return;
      g.rotation.y = t * 0.8;
      g.position.y = Math.sin(t * 2 + i) * 0.12;
      if (camera.position.distanceTo(g.position) < 2) {
        g.visible = false;
        found++;
        audio.playPickup();
        ui.setMessage(found === 3 ? 'THE EXIT IS OPEN. RUN!' : 'SACRED OBJECT FOUND');
        if (found === 3) {
          gateLight.color.setHex(0x66ff88);
          gateLight.intensity = 18;
        }
      }
    });

    if (found === 3 && camera.position.distanceTo(gate.position) < 5) {
      endGame(true);
    }

    if (pocong.distance < 7) ui.setMessage('IT IS FOLLOWING YOU...');
    else if (found === 3) ui.setMessage('RUN TO THE EXIT!');
    else ui.setMessage('FIND THE SACRED OBJECTS');

    ui.updateStats({
      stamina: player.stamina,
      battery: flashlight.battery,
      health: player.health,
      distance: pocong.distance,
      items: found,
    });
  }

  fogParticles.rotation.y = t * 0.008;
  renderer.render(scene, camera);
}

animate();

window.addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
});
