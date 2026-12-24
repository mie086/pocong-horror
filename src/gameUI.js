export class GameUI {
  constructor() {
    this.overlay = document.getElementById('overlay');
    this.staminaEl = document.getElementById('stamina');
    this.batteryEl = document.getElementById('battery');
    this.healthEl = document.getElementById('health');
    this.distanceEl = document.getElementById('distance');
    this.itemsEl = document.getElementById('items');
    this.messageEl = document.getElementById('message');
    this.bloodEl = document.getElementById('blood');
  }

  hideOverlay() {
    this.overlay.style.display = 'none';
  }

  setMessage(text) {
    this.messageEl.textContent = text;
  }

  updateStats({ stamina, battery, health, distance, items }) {
    this.staminaEl.textContent = Math.floor(stamina);
    this.batteryEl.textContent = Math.floor(battery);
    this.healthEl.textContent = Math.max(0, Math.floor(health));
    this.distanceEl.textContent = `${Math.round(distance)}m`;
    this.itemsEl.textContent = items;
    this.bloodEl.style.opacity = Math.max(0, ((100 - health) / 100) * 0.65);
  }

  flashDamage() {
    this.bloodEl.style.opacity = 0.8;
  }

  showEndScreen(success) {
    document.exitPointerLock?.();
    this.overlay.style.display = 'flex';
    this.overlay.innerHTML = `
      <div class="panel">
        <div class="subtitle">POCONG / THE NIGHT HUNT</div>
        <h1>${success ? 'ESCAPED' : 'CAUGHT'}</h1>
        <p style="color:#aaa;line-height:2">
          ${success
            ? 'You escaped the cursed village... for now.'
            : 'Something has taken you into the darkness.'}
        </p>
        <button onclick="location.reload()">PLAY AGAIN</button>
      </div>
    `;
  }
}
