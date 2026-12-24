import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { isBlocked } from './environment.js';

export class PocongAI {
  constructor(scene) {
    this.group = new THREE.Group();
    this.group.position.set(0, 0, -30);
    scene.add(this.group);

    this.distance = 30;
    this.damageTimer = 0;

    this._buildProceduralModel();

    // Optional external GLB override
    const loader = new GLTFLoader();
    loader.load(
      './models/pocong.glb',
      (gltf) => {
        this.group.clear();
        this.group.add(gltf.scene);
      },
      undefined,
      () => {
        // Keep procedural model
      }
    );
  }

  _buildProceduralModel() {
    const cloth = new THREE.MeshStandardMaterial({ color: 0xd9d8c8, roughness: 0.92 });
    const darkCloth = new THREE.MeshStandardMaterial({ color: 0x8e9182, roughness: 1 });

    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.68, 2.3, 16, 8), cloth);
    body.position.y = 1.5;
    body.castShadow = true;
    this.group.add(body);

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.38, 20, 20), cloth);
    head.scale.set(0.85, 1.2, 0.85);
    head.position.y = 2.85;
    this.group.add(head);

    const cap = new THREE.Mesh(new THREE.ConeGeometry(0.34, 0.45, 12), cloth);
    cap.position.y = 3.25;
    this.group.add(cap);

    for (const y of [0.55, 1.05, 2.15]) {
      const rope = new THREE.Mesh(new THREE.TorusGeometry(0.48, 0.045, 8, 20), darkCloth);
      rope.rotation.x = Math.PI / 2;
      rope.position.y = y;
      this.group.add(rope);
    }

    const eyeMat = new THREE.MeshBasicMaterial({ color: 0x090b08 });
    for (const x of [-0.14, 0.14]) {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.065, 10, 10), eyeMat);
      eye.position.set(x, 2.9, 0.31);
      this.group.add(eye);
    }
    const mouth = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.025, 0.02), eyeMat);
    mouth.position.set(0, 2.68, 0.34);
    this.group.add(mouth);
  }

  update(dt, t, playerPos, foundCount, onDamage) {
    const dx = playerPos.x - this.group.position.x;
    const dz = playerPos.z - this.group.position.z;
    this.distance = Math.sqrt(dx * dx + dz * dz);

    const speed = 1.55 + Math.min(foundCount * 0.2, 1.1) + Math.max(0, (30 - this.distance) * 0.045);

    if (this.distance > 0.95) {
      const dir = new THREE.Vector3(dx, 0, dz).normalize();
      const nx = this.group.position.x + dir.x * speed * dt;
      const nz = this.group.position.z + dir.z * speed * dt;

      if (!isBlocked(nx, this.group.position.z)) this.group.position.x = nx;
      if (!isBlocked(this.group.position.x, nz)) this.group.position.z = nz;
      this.group.rotation.y = Math.atan2(dx, dz);
    }

    // Floating hop animation
    this.group.position.y = 0.12 + Math.abs(Math.sin(t * 4.2)) * 0.34;
    this.group.rotation.z = Math.sin(t * 3.1) * 0.035;

    if (this.distance < 2.2) {
      this.damageTimer += dt;
      if (this.damageTimer > 0.65) {
        onDamage(14);
        this.damageTimer = 0;
      }
    } else {
      this.damageTimer = 0;
    }
  }
}
