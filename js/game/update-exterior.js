'use strict';

// ─── Exterior update ──────────────────────────────────────────────────────────
function updateExterior(dt) {
  const { tileW, tileH } = Game.ext;
  const p = Game.player;

  p.isSprinting = !!(Game.keys['shift'] || Game.keys['ShiftLeft'] || Game.keys['ShiftRight']);
  // Clamp player to world bounds (world is larger than canvas when zoomed)
  const worldW = EXT_COLS * tileW;
  const worldH = EXT_ROWS * tileH;
  p.moveExt(Game.keys, dt, tileW, tileH, worldW, worldH);

  Game.citizens.forEach(c  => c.update(p, dt));
  Game.grassNPCs.forEach(n => n.update(p, dt));
  Game.police.forEach(cop  => cop.update(p, dt, Game.citizens));

  // When all police return home → reset dispatch flag and alertFired
  if (Game.ext.policeDispatched && Game.police.length > 0 &&
      Game.police.every(cop => cop.fsm.getState() === 'IDLE')) {
    Game.ext.policeDispatched = false;
    Game.citizens.forEach(c  => { c.alertFired  = false; });
    Game.grassNPCs.forEach(n => { n.alertFired  = false; });
  }

  // Police catch player
  for (const cop of Game.police) {
    if (cop.fsm.getState() === 'CHASE' && cop.overlaps(p)) {
      switchScene('gameover');
      return;
    }
  }

  // Stop chase sound when no police are chasing
  if (Game.audio.chaseActive) {
    const stillChasing = Game.police.some(c => c.fsm.getState() === 'CHASE');
    if (!stillChasing) Game.audio.stopChase();
  }

  // Alarm timer HUD + countdown sound
  const alertingNPC = Game.citizens.find(c  => c.fsm.getState() === 'ALERT')
                   || Game.grassNPCs.find(n => n.fsm.getState() === 'ALERT');
  if (alertingNPC && !Game.ext.policeDispatched) {
    Game.ui.updateAlarmTimer(Math.max(0, alertingNPC.alertTimer), true);
    Game.audio.startAlertTimer();
  } else {
    Game.ui.updateAlarmTimer(0, false);
    Game.audio.stopAlertTimer();
  }

  // Entrance blink
  Game.ext.blinkTimer += dt;
  if (Game.ext.blinkTimer >= 0.5) {
    Game.ext.blinkTimer = 0;
    Game.ext.blinkOn    = !Game.ext.blinkOn;
  }

  // Key collection — press E near a KEY tile
  if (Game.interactPressed) {
    for (const [kr, kc] of KEY_TILE_POSITIONS) {
      if (extTileAt(kc, kr) !== TILE.KEY) continue;
      const tx = (kc + 0.5) * tileW;
      const ty = (kr + 0.5) * tileH;
      if (Math.hypot(p.x - tx, p.y - ty) < tileW * 1.2) {
        EXTERIOR_MAP[kr][kc]  = TILE.SIDEWALK;
        Game.renderer.bgDirty = true;
        Game.ext.keysCollected++;
        Game.ui.updateKeys(Game.ext.keysCollected);
        Game.audio.playKeyCollect();
        Game.interactPressed = false;
        break;
      }
    }
  }

  // Museum entrance — masked + all 3 keys + E near entrance
  {
    const ex   = (EXT_ENTRANCE.col + 0.5) * tileW;
    const ey   = (EXT_ENTRANCE.row + 0.5) * tileH;
    const near = Math.hypot(p.x - ex, p.y - ey) < tileW * 1.5;
    Game.ext.nearEntrance = near && p.isMasked && Game.ext.keysCollected >= 3;
    if (Game.ext.nearEntrance && Game.interactPressed) {
      Game.interactPressed = false;
      switchScene('interior');
      return;
    }
  }

  // Win — diamond carrier steps on ESCAPE tile
  if (p.hasDiamond) {
    const pc = Math.floor(p.x / tileW);
    const pr = Math.floor(p.y / tileH);
    if (extTileAt(pc, pr) === TILE.ESCAPE) {
      switchScene('win');
      return;
    }
  }

  Game.ui.updateHearts(p.health);
  if (p.health <= 0) switchScene('gameover');
}
