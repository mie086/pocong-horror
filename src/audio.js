export class HorrorAudio {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.forestEl = new Audio('./audio/forest.mp3');
    this.forestEl.loop = true;
    this.forestEl.volume = 0.35;

    this.footstepEl = new Audio('./audio/footsteps.mp3');
    this.footstepEl.volume = 0.45;

    this.pocongEl = new Audio('./audio/pocong.mp3');
    this.pocongEl.volume = 0.6;

    this.stepTimer = 0;
    this.beatTimer = 0;
  }

  init() {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    // Try playing external MP3s; silently fall back to procedural drone
    this.forestEl.play().catch(() => this._startProceduralDrone());
  }

  toggleMute() {
    this.muted = !this.muted;
    this.forestEl.muted = this.muted;
    this.footstepEl.muted = this.muted;
    this.pocongEl.muted = this.muted;
    return this.muted;
  }

  _startProceduralDrone() {
    if (!this.ctx || this.droneStarted) return;
    this.droneStarted = true;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.value = 46;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 140;
    gain.gain.value = 0.04;
    osc.connect(filter).connect(gain).connect(this.ctx.destination);
    osc.start();
  }

  playFootstep(running) {
    if (this.muted) return;
    this.footstepEl.currentTime = 0;
    this.footstepEl.play().catch(() => {
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(running ? 110 : 85, this.ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(35, this.ctx.currentTime + 0.09);
      gain.gain.setValueAtTime(running ? 0.14 : 0.08, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.1);
      osc.connect(gain).connect(this.ctx.destination);
      osc.start();
      osc.stop(this.ctx.currentTime + 0.1);
    });
  }

  playHeartbeat(intensity) {
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(58, now);
    osc.frequency.exponentialRampToValueAtTime(30, now + 0.14);
    gain.gain.setValueAtTime(0.22 * intensity, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
    osc.connect(gain).connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.18);
  }

  playPickup() {
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(880, now + 0.25);
    gain.gain.setValueAtTime(0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
    osc.connect(gain).connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.35);
  }

  playScare() {
    if (this.muted) return;
    this.pocongEl.currentTime = 0;
    this.pocongEl.play().catch(() => {
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(190, now);
      osc.frequency.exponentialRampToValueAtTime(60, now + 0.45);
      gain.gain.setValueAtTime(0.25, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.48);
      osc.connect(gain).connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.48);
    });
  }

  update(dt, { moving, running, ghostDistance }) {
    if (moving) {
      this.stepTimer += dt;
      const interval = running ? 0.32 : 0.52;
      if (this.stepTimer >= interval) {
        this.playFootstep(running);
        this.stepTimer = 0;
      }
    } else {
      this.stepTimer = 0;
    }

    if (ghostDistance < 14) {
      const intensity = Math.max(0.15, 1 - ghostDistance / 14);
      this.beatTimer += dt;
      const beatInterval = Math.max(0.32, 0.95 - intensity * 0.55);
      if (this.beatTimer >= beatInterval) {
        this.playHeartbeat(intensity);
        this.beatTimer = 0;
      }
    }
  }
}
