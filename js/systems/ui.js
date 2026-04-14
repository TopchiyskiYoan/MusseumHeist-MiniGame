'use strict';

/**
 * UI system — manages DOM overlay and HUD elements.
 * Screen methods (menus, game over, etc.) are in ui-screens.js.
 */
class UI {
  constructor() {
    this.overlay      = document.getElementById('ui-overlay');
    this.hud          = document.getElementById('hud');
    this.hearts       = Array.from(document.querySelectorAll('.heart'));
    this.maskStatus   = document.getElementById('mask-status');
    this.alarmTimer   = document.getElementById('alarm-timer');
    this.keyHud       = document.getElementById('key-hud');
    this.keyCount     = document.getElementById('key-count');
    this.diamondHUD   = document.getElementById('diamond-hud');
    this.diamondCount = document.getElementById('diamond-count');
    this.muteBtn      = document.getElementById('mute-btn');
    this.chaseStatus  = document.getElementById('chase-status');
    this.chaseLabel   = document.getElementById('chase-label');
    this.chaseBarFill = document.getElementById('chase-bar-fill');
  }

  // ─── Overlay ──────────────────────────────────────────────────────────────────

  showScreen(html) {
    this.overlay.innerHTML     = html;
    this.overlay.style.display = 'flex';
  }

  hideScreen() {
    this.overlay.innerHTML     = '';
    this.overlay.style.display = 'none';
  }

  showHUD() { this.hud.classList.remove('hidden'); }
  hideHUD() { this.hud.classList.add('hidden'); }

  // ─── HUD updates ──────────────────────────────────────────────────────────────

  updateHearts(health) {
    this.hearts.forEach((h, i) => h.classList.toggle('empty', i >= health));
  }

  updateMask(isMasked) {
    if (isMasked) {
      this.maskStatus.innerHTML = '<img src="assets/images/maskButton.png" alt="mask" style="height:20px;vertical-align:middle;margin-right:5px">WANTED';
    } else {
      this.maskStatus.textContent = 'CIVILIAN';
    }
    this.maskStatus.className = isMasked ? 'wanted' : 'civilian';
  }

  updateAlarmTimer(seconds, visible) {
    if (visible) {
      this.alarmTimer.textContent = seconds.toFixed(1) + 's';
      this.alarmTimer.classList.remove('hidden');
    } else {
      this.alarmTimer.classList.add('hidden');
    }
  }

  updateKeys(count) {
    this.keyCount.textContent = count;
    this.keyHud.classList.toggle('all-collected', count >= 3);
  }

  updateDiamond(collected) {
    this.diamondCount.textContent = collected ? 1 : 0;
    this.diamondHUD.classList.toggle('active', collected);
  }

  updateChaseBar(state, progress, secsLeft) {
    if (state === 'hidden') {
      this.chaseStatus.classList.add('hidden');
      return;
    }
    this.chaseStatus.classList.remove('hidden');
    if (state === 'chased') {
      this.chaseLabel.textContent         = 'CHASED!';
      this.chaseBarFill.style.width       = '100%';
      this.chaseBarFill.style.background  = '#e74c3c';
    } else {
      this.chaseLabel.textContent         = `ESCAPING ${secsLeft.toFixed(1)}s`;
      this.chaseBarFill.style.width       = `${(1 - progress) * 100}%`;
      this.chaseBarFill.style.background  = progress > 0.6 ? '#2ecc71' : '#e67e22';
    }
  }

  updateMuteBtn(muted) {
    this.muteBtn.textContent = muted ? '🔇' : '🔊';
  }
}
