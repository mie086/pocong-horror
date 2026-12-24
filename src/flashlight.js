import * as THREE from 'three';

export class Flashlight {
  constructor(camera) {
    this.light = new THREE.SpotLight(0xffedcf, 160, 30, Math.PI / 8, 0.45, 1.5);
    this.light.position.set(0, 0, 0);
    this.light.target.position.set(0, 0, -1);
    camera.add(this.light);
    camera.add(this.light.target);

    this.on = true;
    this.battery = 100;
    this.flickerTimer = 0;
  }

  toggle() {
    if (this.battery <= 0) return;
    this.on = !this.on;
    this.light.visible = this.on;
  }

  update(dt, ghostDistance) {
    if (!this.on) return;
    this.battery = Math.max(0, this.battery - dt * 0.65);

    if (this.battery <= 0) {
      this.on = false;
      this.light.visible = false;
      return;
    }

    // Flicker when battery is low or Pocong is close
    const stress = ghostDistance < 10 || this.battery < 20;
    if (stress) {
      this.flickerTimer += dt;
      if (Math.random() < 0.12) {
        this.light.intensity = Math.random() < 0.35 ? 10 : 145;
      } else {
        this.light.intensity = 155;
      }
    } else {
      this.light.intensity = 160;
    }
  }
}
