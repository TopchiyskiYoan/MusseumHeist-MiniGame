'use strict';

/**
 * Procedural audio system + MP3 sound-effect loader.
 * Public sound methods are in audio-sounds.js (prototype extension).
 */
class AudioSystem {
  constructor() {
    this.ctx              = null;
    this.muted            = false;
    this.chaseActive      = false;
    this._ambientOsc      = null;
    this._ambientGain     = null;
    this._chaseTimer      = null;
    this._alertTimerActive = false;
    this._sfx             = null;
    this._init();
  }

  _init() {
    try {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    } catch (e) {
      console.warn('AudioSystem: Web Audio API not available.', e);
    }
    this._loadSounds();
  }

  /** Load all MP3 sound effects into Audio elements. */
  _loadSounds() {
    const mk = (src, loop = false) => {
      const a = new Audio('assets/sounds/' + src);
      a.loop  = loop;
      return a;
    };
    this._sfx = {
      bgMusic:     mk('background_music.mp3', true),
      alarm:       mk('alarm_diamond_picked_chassed_from_guards.mp3'),
      diamond:     mk('diamond_collect.mp3'),
      key:         mk('key_collect.mp3'),
      siren:       mk('police_or_guar_siren_3s_for_loopoing_play.mp3', true),
      swapSkin:    mk('swap_skin.mp3'),
      alertTimer:  mk('timer_before_chase_should_play_for_3s_exactly.mp3'),
    };
  }

  /** Play an sfx element, respecting mute. */
  _playSfx(key, volume = 1.0) {
    const a = this._sfx?.[key];
    if (!a) return;
    a.volume      = this.muted ? 0 : volume;
    a.currentTime = 0;
    a.play().catch(() => {});
  }

  /** Must be called on first user gesture to satisfy browser autoplay policy. */
  resume() {
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
  }

  // ─── Internal Web Audio helpers ───────────────────────────────────────────────

  _gain(vol = 0.5) {
    const g = this.ctx.createGain();
    g.gain.value = this.muted ? 0 : vol;
    g.connect(this.ctx.destination);
    return g;
  }

  _osc(type, freq, dest, start, dur) {
    const osc = this.ctx.createOscillator();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    osc.connect(dest);
    osc.start(start);
    osc.stop(start + dur);
    return osc;
  }

  // ─── Background music ─────────────────────────────────────────────────────────

  startAmbient() {
    const bg = this._sfx?.bgMusic;
    if (!bg) return;
    bg.volume = this.muted ? 0 : 0.5;
    bg.play().catch(() => {});
  }

  stopAmbient() {
    const bg = this._sfx?.bgMusic;
    if (!bg) return;
    bg.pause();
    bg.currentTime = 0;
  }

  // ─── Chase siren (MP3 loop) ───────────────────────────────────────────────────

  startChase() {
    this.chaseActive = true;
    const siren = this._sfx?.siren;
    if (siren && siren.paused) {
      siren.volume      = this.muted ? 0 : 0.75;
      siren.currentTime = 0;
      siren.play().catch(() => {});
    }
  }

  stopChase() {
    this.chaseActive = false;
    clearTimeout(this._chaseTimer);
    this._chaseTimer = null;
    const siren = this._sfx?.siren;
    if (siren) { siren.pause(); siren.currentTime = 0; }
  }

  // ─── Alert countdown timer (3 s before police dispatch) ──────────────────────

  startAlertTimer() {
    if (this._alertTimerActive) return;
    this._alertTimerActive = true;
    const a = this._sfx?.alertTimer;
    if (a) {
      a.volume      = this.muted ? 0 : 0.85;
      a.currentTime = 0;
      a.play().catch(() => {});
    }
  }

  stopAlertTimer() {
    if (!this._alertTimerActive) return;
    this._alertTimerActive = false;
    const a = this._sfx?.alertTimer;
    if (a) { a.pause(); a.currentTime = 0; }
  }

  stopAll() {
    this.stopAmbient();
    this.stopChase();
    this.stopAlertTimer();
    if (this._sfx) {
      Object.values(this._sfx).forEach(a => {
        try { a.pause(); a.currentTime = 0; } catch (_) {}
      });
    }
  }
}
