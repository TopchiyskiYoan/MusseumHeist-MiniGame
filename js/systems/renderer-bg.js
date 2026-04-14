'use strict';

// ─── Renderer: background drawing (prototype extension) ───────────────────────

/**
 * Draw and cache the exterior tile grid.
 * Redraws only when bgDirty === true.
 */
Renderer.prototype.drawExtBg = function (tileW, tileH) {
  if (!this.bgDirty) return;
  const bc = this.bgCtx;
  bc.fillStyle = '#080810';
  bc.fillRect(0, 0, this.bgCanvas.width, this.bgCanvas.height);

  const isProp = t =>
    t === TILE.BENCH || t === TILE.PLANT || t === TILE.BIN ||
    t === TILE.STATUE || t === TILE.BENCH_ROT || t === TILE.STATUE_ROT ||
    t === TILE.POLICE_HOUSE || t === TILE.KEY;

  for (let r = 0; r < EXT_ROWS; r++) {
    for (let c = 0; c < EXT_COLS; c++) {
      const t  = EXTERIOR_MAP[r][c];
      const px = c * tileW;
      const py = r * tileH;

      if (isProp(t)) {
        let baseTile = TILE.GRASS;
        if (t === TILE.POLICE_HOUSE || t === TILE.KEY) {
          baseTile = TILE.SIDEWALK;
        } else if (t === TILE.STATUE || t === TILE.STATUE_ROT) {
          const adjSW =
            (EXTERIOR_MAP[r]   && (EXTERIOR_MAP[r][c-1]   === TILE.SIDEWALK || EXTERIOR_MAP[r][c+1]   === TILE.SIDEWALK)) ||
            (r > 0             && EXTERIOR_MAP[r-1] && EXTERIOR_MAP[r-1][c] === TILE.SIDEWALK) ||
            (r < EXT_ROWS - 1  && EXTERIOR_MAP[r+1] && EXTERIOR_MAP[r+1][c] === TILE.SIDEWALK);
          if (adjSW) baseTile = TILE.SIDEWALK;
        }
        this._drawTile(bc, baseTile, px, py, tileW, tileH);
      }

      if (t === TILE.BENCH_ROT) {
        const spr = Sprites['bench'];
        if (spr && spr.complete && spr.naturalWidth > 0) {
          bc.save();
          bc.translate(px + tileW / 2, py + tileH / 2);
          bc.rotate(Math.PI);
          bc.drawImage(spr, -tileW / 2, -tileH / 2, tileW, tileH);
          bc.restore();
        } else {
          this._drawTile(bc, TILE.BENCH, px, py, tileW, tileH);
        }
      } else if (t === TILE.STATUE_ROT) {
        const spr = Sprites['statue'];
        if (spr && spr.complete && spr.naturalWidth > 0) {
          bc.save();
          bc.translate(px + tileW / 2, py + tileH / 2);
          bc.rotate(Math.PI);
          bc.drawImage(spr, -tileW / 2, -tileH / 2, tileW, tileH);
          bc.restore();
        } else {
          this._drawTile(bc, TILE.STATUE, px, py, tileW, tileH);
        }
      } else {
        this._drawTile(bc, t, px, py, tileW, tileH);
      }

      if (t === TILE.ESCAPE) {
        bc.fillStyle = '#2ecc7120';
        bc.fillRect(px, py, tileW, tileH);
      }
    }
  }

  // Museum label
  bc.save();
  bc.textAlign    = 'center';
  bc.textBaseline = 'middle';
  bc.font         = `bold ${Math.floor(tileH * 1.0)}px Courier New`;
  bc.globalAlpha  = 0.6;
  bc.fillStyle    = '#000011';
  bc.fillText('MUSEUM', 12.5 * tileW + 2, 5.5 * tileH + 2);
  bc.globalAlpha  = 0.9;
  bc.fillStyle    = '#3498db';
  bc.fillText('MUSEUM', 12.5 * tileW, 5.5 * tileH);

  // Police station labels
  bc.font        = `bold ${Math.floor(tileH * 0.4)}px Courier New`;
  bc.fillStyle   = '#e74c3c';
  bc.globalAlpha = 0.55;
  bc.fillText('POLICE', 31.5 * tileW, 2.5 * tileH);
  bc.fillText('POLICE', 21.5 * tileW, 11.5 * tileH);
  bc.fillText('POLICE', 31.5 * tileW, 22.5 * tileH);

  // Escape zone label
  bc.globalAlpha = 0.6;
  bc.fillStyle   = '#2ecc71';
  bc.font        = `${Math.floor(tileH * 0.38)}px Courier New`;
  bc.fillText('▼ ESCAPE', 37 * tileW, 26.5 * tileH);
  bc.restore();

  this.bgDirty = false;
};

/**
 * Draw and cache the interior room grid.
 * Redraws only when bgDirty === true.
 */
Renderer.prototype.drawIntBg = function (rooms, tileW, tileH, offX, offY) {
  if (!this.bgDirty) return;
  const bc = this.bgCtx;
  bc.fillStyle = '#060610';
  bc.fillRect(0, 0, this.bgCanvas.width, this.bgCanvas.height);

  for (let gy = 0; gy < INT_ROOMS_Y; gy++) {
    for (let gx = 0; gx < INT_ROOMS_X; gx++) {
      const room = rooms[gy][gx];
      for (let lr = 0; lr < INT_ROOM_ROWS; lr++) {
        for (let lc = 0; lc < INT_ROOM_COLS; lc++) {
          const t  = room[lr][lc];
          const px = offX + (gx * INT_ROOM_COLS + lc) * tileW;
          const py = offY + (gy * INT_ROOM_ROWS + lr) * tileH;
          this._drawTile(bc, t, px, py, tileW, tileH);
          if (t === TILE.PEDESTAL) {
            bc.strokeStyle = '#3498db88';
            bc.lineWidth   = 2;
            bc.strokeRect(px + 2, py + 2, tileW - 4, tileH - 4);
          }
          if (t === TILE.COLUMN) {
            bc.fillStyle = 'rgba(0,0,0,0.45)';
            bc.fillRect(px + 3, py + 3, tileW - 6, tileH - 6);
          }
        }
      }
    }
  }

  // Subtle room number labels (debug aid)
  bc.save();
  bc.globalAlpha  = 0.12;
  bc.fillStyle    = '#3498db';
  bc.font         = `${Math.floor(tileH * 0.5)}px Courier New`;
  bc.textAlign    = 'center';
  bc.textBaseline = 'middle';
  for (let gy = 0; gy < INT_ROOMS_Y; gy++) {
    for (let gx = 0; gx < INT_ROOMS_X; gx++) {
      const cx = offX + (gx * INT_ROOM_COLS + INT_ROOM_COLS / 2) * tileW;
      const cy = offY + (gy * INT_ROOM_ROWS + INT_ROOM_ROWS / 2) * tileH;
      bc.fillText(`${gy * INT_ROOMS_X + gx + 1}`, cx, cy);
    }
  }
  bc.restore();

  this.bgDirty = false;
};

/** Draw the blinking entrance marker on the museum wall. */
Renderer.prototype.drawEntrance = function (tileW, tileH, visible, blinkOn) {
  if (!visible) return;
  const ctx = this.ctx;
  const col = EXT_ENTRANCE.col;
  const row = EXT_ENTRANCE.row;
  ctx.save();
  ctx.globalAlpha  = blinkOn ? 0.95 : 0.35;
  ctx.fillStyle    = '#e74c3c';
  ctx.shadowColor  = '#e74c3c';
  ctx.shadowBlur   = blinkOn ? 18 : 6;
  ctx.font         = `bold ${Math.floor(tileW * 0.75)}px Courier New`;
  ctx.textAlign    = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('✕', (col + 0.5) * tileW, (row + 0.5) * tileH);
  ctx.restore();
};
