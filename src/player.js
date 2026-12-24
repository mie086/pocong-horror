import * as THREE from 'three';
import { isBlocked } from './environment.js';

export class PlayerController {
  constructor(camera, domElement) {
    this.camera = camera;
    this.domElement = domElement;
    this.keys = {};
    this.yaw = 0;
    this.pitch = 0;
    this.stamina = 100;
    this.health = 100;
    this.mouseLocked = false;
    this.bobTimer = 0;
    this.moving = false;
    this.running = false;

    this.camera.position.set(0, 1.7, 12);
    this._bindEvents();
  }

  _bindEvents() {
    document.addEventListener('pointerlockchange', () => {
      this.mouseLocked = document.pointerLockElement === this.domElement;
    });

    document.addEventListener('mousemove', (e) => {
      if (!this.mouseLocked) return;
      this.yaw -= e.movementX * 0.002;
      this.pitch -= e.movementY * 0.002;
      this.pitch = Math.max(-1.3, Math.min(1.3, this.pitch));
      this.camera.rotation.order = 'YXZ';
      this.camera.rotation.y = this.yaw;
      this.camera.rotation.x = this.pitch;
    });

    document.addEventListener('keydown', (e) => {
      this.keys[e.code] = true;
    });
    document.addEventListener('keyup', (e) => {
      this.keys[e.code] = false;
    });

    const runBtn = document.getElementById('run');
    if (runBtn) {
      runBtn.onpointerdown = () => { this.keys.ShiftLeft = true; };
      runBtn.onpointerup = () => { this.keys.ShiftLeft = false; };
    }
  }

  lockPointer() {
    if (this.domElement.requestPointerLock) {
      this.domElement.requestPointerLock();
    }
  }

  update(dt) {
    const direction = new THREE.Vector3();
    const forward = new THREE.Vector3(-Math.sin(this.yaw), 0, -Math.cos(this.yaw));
    const right = new THREE.Vector3(Math.cos(this.yaw), 0, -Math.sin(this.yaw));

    if (this.keys.KeyW) direction.add(forward);
    if (this.keys.KeyS) direction.sub(forward);
    if (this.keys.KeyD) direction.add(right);
    if (this.keys.KeyA) direction.sub(right);

    this.moving = direction.lengthSq() > 0;
    if (this.moving) direction.normalize();

    this.running = Boolean((this.keys.ShiftLeft || this.keys.ShiftRight) && this.stamina > 1 && this.moving);
    const speed = this.running ? 7.4 : 4.2;

    if (this.running) this.stamina = Math.max(0, this.stamina - dt * 25);
    else this.stamina = Math.min(100, this.stamina + dt * 13);

    const nx = this.camera.position.x + direction.x * speed * dt;
    const nz = this.camera.position.z + direction.z * speed * dt;

    if (!isBlocked(nx, this.camera.position.z)) this.camera.position.x = nx;
    if (!isBlocked(this.camera.position.x, nz)) this.camera.position.z = nz;

    // Subtle head-bobbing
    if (this.moving) {
      this.bobTimer += dt * (this.running ? 13 : 8);
      this.camera.position.y = 1.7 + Math.sin(this.bobTimer) * (this.running ? 0.08 : 0.04);
    } else {
      this.camera.position.y += (1.7 - this.camera.position.y) * 0.1;
    }
  }
}
