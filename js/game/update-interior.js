'use strict';

// ─── Interior update ──────────────────────────────────────────────────────────
function updateInterior(dt) {
  const { rooms, tileW, tileH, offX, offY } = Game.int;
  const p = Game.player;

  p.isSprinting = !!(Game.keys['shift'] || Game.keys['ShiftLeft'] || Game.keys['ShiftRight']);
  // Clamp player to world bounds (world is larger than canvas when zoomed)
  const worldW = INT_ROOM_COLS * INT_ROOMS_X * tileW;
  const worldH = INT_ROOM_ROWS * INT_ROOMS_Y * tileH;
  p.moveInt(Game.keys, dt, rooms, tileW, tileH, offX, offY, worldW, worldH);

  // Provide map context to guards for LOS and collision
  Game.guards.forEach(g => {
    g._rooms = rooms;
    g._offX  = offX;
    g._offY  = offY;
    g._tw    = tileW;
    g._th    = tileH;
  });
  Game.guards.forEach(g => g.update(p, dt));

  // "Lost sight" timer — guards give up chase after 3s outside cone
  if (!Game.int.alarmActive) {
    const inAnyCone = Game.guards.some(g => g.inCone(p.x, p.y));
    if (inAnyCone) {
      Game.int.noSightTimer = 0;
    } else {
      Game.int.noSightTimer += dt;
      if (Game.int.noSightTimer >= 3.0) {
        Game.int.noSightTimer = 0;
        Game.guards.forEach(g => {
          if (g.fsm.getState() === 'CHASE') g.fsm.transition('PATROL');
        });
      }
    }
  }

  // Guard hits player
  for (const g of Game.guards) {
    if (g.fsm.getState() === 'CHASE' && g.overlaps(p)) {
      if (p.takeDamage()) {
        Game.audio.playHit();
        Game.ui.updateHearts(p.health);
        if (p.health <= 0) { switchScene('gameover'); return; }
      }
    }
  }

  // Diamond pickup — press E when near
  if (!Game.diamond.collected) {
    const dist = Math.hypot(p.x - Game.diamond.x, p.y - Game.diamond.y);
    Game.int.nearDiamond = dist < tileW * 1.4;
    if (Game.int.nearDiamond && Game.interactPressed) {
      Game.interactPressed = false;
      collectDiamond();
    }
  } else {
    Game.int.nearDiamond = false;
  }

  // Alarm banner decay
  if (Game.int.alarmBannerTimer > 0) Game.int.alarmBannerTimer -= dt;

  // Exit interior — reach north door of room (0,0)
  const exitX = offX + (0 * INT_ROOM_COLS + 4 + 0.5) * tileW;
  const exitY = offY + 0.5 * tileH;
  if (Math.hypot(p.x - exitX, p.y - exitY) < tileH * 0.7) {
    switchScene('exterior');
    if (p.hasDiamond) {
      if (!Game.ext.policeDispatched) {
        dispatchPolice();
      } else {
        Game.police.forEach(cop => {
          const s = cop.fsm.getState();
          if (s === 'IDLE' || s === 'RETREAT' || s === 'PATROL') cop.fsm.transition('CHASE');
        });
        Game.audio.startChase();
      }
    }
    return;
  }

  Game.ui.updateHearts(p.health);
  if (p.health <= 0) switchScene('gameover');
}

function collectDiamond() {
  Game.diamond.collected = true;
  Game.player.hasDiamond = true;
  Game.ui.updateDiamond(true);
  Game.audio.playPickup();
  window.dispatchEvent(new CustomEvent('alarm'));
}
