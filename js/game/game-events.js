'use strict';

// ─── Input handlers ───────────────────────────────────────────────────────────
function onMaskToggle() {
  if (!Game.player) return;
  if (Game.scene !== 'exterior') return;
  Game.player.isMasked = !Game.player.isMasked;
  Game.ui.updateMask(Game.player.isMasked);
  Game.audio.playSwapSkin();

  if (!Game.player.isMasked) {
    const anyAlerting = Game.citizens.some(c  => c.fsm.getState() === 'ALERT')
                     || Game.grassNPCs.some(n => n.fsm.getState() === 'ALERT');
    if (!anyAlerting) {
      Game.police.forEach(cop => {
        if (cop.fsm.getState() === 'CHASE' &&
            cop.distTo(Game.player) > Game.ext.tileW * 8) {
          cop.fsm.transition('RETREAT');
        }
      });
    }
  }
}

function onEscKey() {
  if (Game.scene === 'exterior' || Game.scene === 'interior') pauseGame();
  else if (Game.scene === 'paused') resumeGame();
}

// ─── Event binding ────────────────────────────────────────────────────────────
function bindEvents() {

  window.addEventListener('keydown', e => {
    const k       = e.key.toLowerCase();
    const wasHeld = Game.keys[e.code];
    Game.keys[k]      = true;
    Game.keys[e.code] = true;
    if (!wasHeld) {
      if (e.code === 'KeyM') { onMaskToggle(); }
      if (e.code === 'KeyE') { Game.interactPressed = true; }
      if (k === 'escape') { e.preventDefault(); onEscKey(); }
    }
    if (['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code)) {
      e.preventDefault();
    }
  });

  window.addEventListener('keyup', e => {
    Game.keys[e.key.toLowerCase()] = false;
    Game.keys[e.code]              = false;
  });

  Game.canvas.addEventListener('mousemove', e => {
    const r      = Game.canvas.getBoundingClientRect();
    Game.mouse.x = (e.clientX - r.left) * (Game.canvas.width  / r.width);
    Game.mouse.y = (e.clientY - r.top)  * (Game.canvas.height / r.height);
    // Convert screen coords to world coords so faceMousePx works with camera
    if (Game.player) {
      Game.player.faceMousePx(
        Game.mouse.x + Game.camera.x,
        Game.mouse.y + Game.camera.y
      );
    }
  });

  Game.canvas.addEventListener('mousedown', e => {
    if (e.button !== 0) return;
    Game.mouse.down = true;
    Game.audio.resume();
  });

  window.addEventListener('mouseup', e => {
    if (e.button !== 0) return;
    Game.mouse.down = false;
  });

  Game.canvas.addEventListener('contextmenu', e => {
    e.preventDefault();
    onMaskToggle();
  });

  document.addEventListener('click', e => {
    Game.audio.resume();
    const id = e.target?.id;
    if (id === 'btn-start')   { startGame(); return; }
    if (id === 'btn-resume')  { resumeGame(); return; }
    if (id === 'btn-restart') { startGame(); return; }
    if (id === 'btn-dismiss') { Game.ui.hideScreen(); return; }
    if (id === 'mute-btn') {
      Game.muted = Game.audio.toggleMute();
      Game.ui.updateMuteBtn(Game.muted);
    }
  });

  window.addEventListener('resize', resize);

  window.addEventListener('blur', () => {
    if (Game.scene === 'exterior' || Game.scene === 'interior') pauseGame();
  });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      if (Game.audio.ctx) Game.audio.ctx.suspend();
      if (Game.scene === 'exterior' || Game.scene === 'interior') pauseGame();
    } else {
      if (Game.audio.ctx && !Game.muted) Game.audio.ctx.resume();
    }
  });

  // Diamond alarm — triggered when diamond is collected
  window.addEventListener('alarm', () => {
    Game.int.alarmActive      = true;
    Game.int.alarmBannerTimer = 3.0;
    Game.audio.playAlarm();
    Game.guards.forEach(g => g.fsm.transition('CHASE'));
  });

  // citizenAlert — NPC finished 3s countdown, dispatch police
  window.addEventListener('citizenAlert', () => {
    // Cancel all other alerting NPCs
    Game.citizens.forEach(c => {
      if (c.fsm.getState() === 'ALERT') { c.alertFired = true; c.fsm.transition('PATROL'); }
    });
    Game.grassNPCs.forEach(n => {
      if (n.fsm.getState() === 'ALERT') { n.alertFired = true; n.fsm.transition('PATROL'); }
    });

    if (!Game.ext.policeDispatched) {
      if (Game.police.length === 0) {
        dispatchPolice();
      } else {
        Game.ext.policeDispatched = true;
        Game.police.forEach(cop => cop.fsm.transition('CHASE'));
        Game.audio.playAlert();
        if (!Game.audio.chaseActive) Game.audio.startChase();
      }
    } else {
      Game.police.forEach(cop => cop.fsm.transition('CHASE'));
      if (!Game.audio.chaseActive) Game.audio.startChase();
    }
  });
}
