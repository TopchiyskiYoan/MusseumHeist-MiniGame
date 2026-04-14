'use strict';

// ─── Camera helpers ───────────────────────────────────────────────────────────

/** Compute camera offset so the player is centered, clamped to world bounds. */
function _computeCamera(p, worldW, worldH) {
  const w = Game.canvas.width;
  const h = Game.canvas.height;
  const camX = Math.max(0, Math.min(worldW - w, p.x - w / 2));
  const camY = Math.max(0, Math.min(worldH - h, p.y - h / 2));
  return { camX, camY };
}

// ─── Render frame ─────────────────────────────────────────────────────────────
function render() {
  const r   = Game.renderer;
  const p   = Game.player;
  const ctx = r.ctx;
  r.clear();

  const drawScene = Game.scene === 'paused' ? Game.prevScene : Game.scene;

  // ── Exterior ────────────────────────────────────────────────────────────────
  if (drawScene === 'exterior' && p) {
    const { tileW, tileH, blinkOn } = Game.ext;
    const worldW = EXT_COLS * tileW;
    const worldH = EXT_ROWS * tileH;
    const { camX, camY } = _computeCamera(p, worldW, worldH);
    Game.camera.x = camX;
    Game.camera.y = camY;

    // ── World-space drawing (camera transform applied) ──
    ctx.save();
    ctx.translate(-camX, -camY);

    r.drawExtBg(tileW, tileH);
    r.flushBg();                               // blits world-size bgCanvas at (0,0) world
    r.drawEntrance(tileW, tileH, p.isMasked, blinkOn);

    Game.grassNPCs.forEach(n => r.drawCitizen(n));
    Game.citizens.forEach(c  => r.drawCitizen(c));
    Game.police.forEach(cop  => r.drawPolice(cop));
    r.drawPlayer(p);

    // Interact prompt at museum entrance (world coords)
    if (Game.ext.nearEntrance) {
      const ex = (EXT_ENTRANCE.col + 0.5) * tileW;
      const ey = (EXT_ENTRANCE.row + 0.5) * tileH;
      r.drawInteractPrompt(ex, ey - tileH * 0.8);
    }

    // Interact prompt above uncollected keys within range (world coords)
    for (const [kr, kc] of KEY_TILE_POSITIONS) {
      if (extTileAt(kc, kr) !== TILE.KEY) continue;
      const tx = (kc + 0.5) * tileW;
      const ty = (kr + 0.5) * tileH;
      if (Math.hypot(p.x - tx, p.y - ty) < tileW * 1.2) {
        r.drawInteractPrompt(tx, ty - tileH * 0.8);
        break;
      }
    }

    ctx.restore();

    // ── Screen-space overlays (no camera transform) ──
    r.drawNoir(p.x - camX, p.y - camY, tileW * 3.8, false);
  }

  // ── Interior ────────────────────────────────────────────────────────────────
  if (drawScene === 'interior' && p) {
    const { rooms, tileW, tileH, offX, offY, alarmActive, alarmBannerTimer } = Game.int;
    const worldW = INT_ROOM_COLS * INT_ROOMS_X * tileW;
    const worldH = INT_ROOM_ROWS * INT_ROOMS_Y * tileH;
    const { camX, camY } = _computeCamera(p, worldW, worldH);
    Game.camera.x = camX;
    Game.camera.y = camY;

    // ── World-space drawing (camera transform applied) ──
    ctx.save();
    ctx.translate(-camX, -camY);

    r.drawIntBg(rooms, tileW, tileH, offX, offY);
    r.flushBg();

    if (!Game.diamond.collected) {
      r.drawDiamond(Game.diamond.x, Game.diamond.y, tileW, alarmActive);
      if (Game.int.nearDiamond) {
        r.drawInteractPrompt(Game.diamond.x, Game.diamond.y - tileW * 0.85);
      }
    }

    const exitX = offX + (0 * INT_ROOM_COLS + 4 + 0.5) * tileW;
    const exitY = offY + 0.5 * tileH;
    r.drawExitMarker(exitX, exitY, tileW);

    Game.guards.forEach(g => r.drawGuard(g));
    r.drawPlayer(p);

    ctx.restore();

    // ── Screen-space overlays ──
    r.drawNoir(p.x - camX, p.y - camY, tileW * 3.8, alarmActive);
    r.drawAlarmBanner(alarmActive && alarmBannerTimer > 0);
  }

  // ── Chase escape bar ─────────────────────────────────────────────────────────
  _updateChaseBarHUD();

  // ── Chase flash — red screen pulse ──────────────────────────────────────────
  const beingChased =
    (Game.scene === 'exterior' && Game.police.some(c => c.fsm.getState() === 'CHASE')) ||
    (Game.scene === 'interior' && Game.guards.some(g => g.fsm.getState() === 'CHASE'));

  if (beingChased && Math.floor(Date.now() / 500) % 2 === 0) {
    ctx.save();
    ctx.fillStyle = 'rgba(200, 0, 0, 0.18)';
    ctx.fillRect(0, 0, Game.canvas.width, Game.canvas.height);
    ctx.restore();
  }
}

// ─── Chase escape bar HUD ─────────────────────────────────────────────────────
function _updateChaseBarHUD() {
  if (!Game.ui || (Game.scene !== 'exterior' && Game.scene !== 'interior') ||
      (Game.player && Game.player.hasDiamond)) {
    Game.ui?.updateChaseBar('hidden', 0, 0);
    return;
  }

  if (Game.scene === 'exterior') {
    const chasing = Game.police.filter(c => c.fsm.getState() === 'CHASE');
    if (chasing.length === 0) { Game.ui.updateChaseBar('hidden', 0, 0); return; }
    const minDone  = chasing.some(c => (c._minChaseTimer || 0) <= 0);
    const maxTimer = Math.max(...chasing.map(c => c._giveUpTimer || 0));
    const total    = 3.0;
    if (!minDone || maxTimer <= 0) {
      Game.ui.updateChaseBar('chased', 0, total);
    } else {
      Game.ui.updateChaseBar('escaping', maxTimer / total, total - maxTimer);
    }
    return;
  }

  if (Game.scene === 'interior') {
    const chasing = Game.guards.some(g => g.fsm.getState() === 'CHASE');
    if (!chasing) { Game.ui.updateChaseBar('hidden', 0, 0); return; }
    const total = 3.0;
    const t     = Game.int.noSightTimer;
    if (t <= 0) {
      Game.ui.updateChaseBar('chased', 0, total);
    } else {
      Game.ui.updateChaseBar('escaping', t / total, total - t);
    }
  }
}
