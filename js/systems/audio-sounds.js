'use strict';

// ─── AudioSystem one-shot sound effects (prototype extension) ─────────────────

/** Short double-beep alert (police dispatched). */
AudioSystem.prototype.playAlert = function () {
  if (!this.ctx) return;
  const t = this.ctx.currentTime;
  const g = this._gain(0.28);
  this._osc('square', 880,  g, t,        0.09);
  this._osc('square', 1100, g, t + 0.14, 0.09);
  g.gain.setValueAtTime(this.muted ? 0 : 0.28, t);
  g.gain.linearRampToValueAtTime(0, t + 0.38);
};

/** Guard hit player — descending sawtooth. */
AudioSystem.prototype.playHit = function () {
  if (!this.ctx) return;
  const t   = this.ctx.currentTime;
  const g   = this._gain(0.4);
  const osc = this.ctx.createOscillator();
  osc.type = 'sawtooth';
  osc.frequency.setValueAtTime(200, t);
  osc.frequency.exponentialRampToValueAtTime(60, t + 0.25);
  osc.connect(g);
  osc.start(t);
  osc.stop(t + 0.28);
  g.gain.setValueAtTime(this.muted ? 0 : 0.4, t);
  g.gain.linearRampToValueAtTime(0, t + 0.28);
};

/** Interior alarm: diamond picked up, guards alerted. Plays MP3 + starts siren. */
AudioSystem.prototype.playAlarm = function () {
  this.stopAmbient();
  this._playSfx('alarm', 1.0);
  this.startChase();
};

/** Diamond collected. */
AudioSystem.prototype.playPickup = function () {
  this._playSfx('diamond', 1.0);
};

/** Key collected in exterior. */
AudioSystem.prototype.playKeyCollect = function () {
  this._playSfx('key', 0.9);
};

/** Player toggled mask/skin. */
AudioSystem.prototype.playSwapSkin = function () {
  this._playSfx('swapSkin', 0.8);
};

/** Win jingle — ascending triangle chord. */
AudioSystem.prototype.playWin = function () {
  if (!this.ctx) return;
  this.stopAmbient();
  this.stopChase();
  const t = this.ctx.currentTime;
  const g = this._gain(0.3);
  [262, 330, 392, 523, 659, 784].forEach((f, i) =>
    this._osc('triangle', f, g, t + i * 0.13, 0.22)
  );
  g.gain.setValueAtTime(this.muted ? 0 : 0.3, t);
  g.gain.linearRampToValueAtTime(0, t + 1.2);
};

/** Lose sting — descending sawtooth. */
AudioSystem.prototype.playLose = function () {
  if (!this.ctx) return;
  this.stopAmbient();
  this.stopChase();
  const t   = this.ctx.currentTime;
  const g   = this._gain(0.35);
  const osc = this.ctx.createOscillator();
  osc.type = 'sawtooth';
  osc.frequency.setValueAtTime(440, t);
  osc.frequency.exponentialRampToValueAtTime(100, t + 0.9);
  osc.connect(g);
  osc.start(t);
  osc.stop(t + 1.0);
  g.gain.setValueAtTime(this.muted ? 0 : 0.35, t);
  g.gain.linearRampToValueAtTime(0, t + 1.0);
};

AudioSystem.prototype.toggleMute = function () {
  this.muted = !this.muted;
  if (this._sfx) {
    if (this.muted) {
      Object.values(this._sfx).forEach(a => { a.volume = 0; });
    } else {
      // Restore per-element volumes
      this._sfx.bgMusic.volume    = 0.5;
      this._sfx.siren.volume      = 0.75;
      this._sfx.alertTimer.volume = 0.85;
      ['alarm','diamond','key','swapSkin'].forEach(k => { this._sfx[k].volume = 1; });
    }
  }
  return this.muted;
};
