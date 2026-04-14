'use strict';

// ─── Exterior tile lookup ─────────────────────────────────────────────────────

/** Return the exterior tile at (col, row). Out-of-bounds → MUSEUM_WALL. */
function extTileAt(col, row) {
  if (row < 0 || row >= EXT_ROWS || col < 0 || col >= EXT_COLS) return TILE.MUSEUM_WALL;
  return EXTERIOR_MAP[row][col];
}

/**
 * True if the pixel rect overlaps any solid exterior tile.
 * @param {Set} solidSet - which tile ids count as solid (default SOLID_EXT)
 */
function extCollides(px, py, pw, ph, tileW, tileH, solidSet = SOLID_EXT) {
  const c0 = Math.floor(px / tileW);
  const r0 = Math.floor(py / tileH);
  const c1 = Math.floor((px + pw - 1) / tileW);
  const r1 = Math.floor((py + ph - 1) / tileH);
  for (let r = r0; r <= r1; r++)
    for (let c = c0; c <= c1; c++)
      if (solidSet.has(extTileAt(c, r))) return true;
  return false;
}

// ─── Interior tile lookup ─────────────────────────────────────────────────────

/** Return the interior tile at absolute position (absCol, absRow). */
function intTileAt(rooms, absCol, absRow) {
  const gx = Math.floor(absCol / INT_ROOM_COLS);
  const gy = Math.floor(absRow / INT_ROOM_ROWS);
  if (gx < 0 || gx >= INT_ROOMS_X || gy < 0 || gy >= INT_ROOMS_Y) return TILE.INNER_WALL;
  return rooms[gy][gx][absRow % INT_ROOM_ROWS][absCol % INT_ROOM_COLS];
}

/** True if the pixel rect overlaps any solid interior tile. */
function intCollides(rooms, px, py, pw, ph, tileW, tileH, offX, offY) {
  const c0 = Math.floor((px - offX) / tileW);
  const r0 = Math.floor((py - offY) / tileH);
  const c1 = Math.floor((px - offX + pw - 1) / tileW);
  const r1 = Math.floor((py - offY + ph - 1) / tileH);
  for (let r = r0; r <= r1; r++)
    for (let c = c0; c <= c1; c++)
      if (SOLID_INT.has(intTileAt(rooms, c, r))) return true;
  return false;
}

// ─── BFS pathfinding ──────────────────────────────────────────────────────────

/** BFS on interior tile grid. Returns [[col,row]…] path or null. */
function bfsPathInt(rooms, sc, sr, gc, gr) {
  const COLS = INT_ROOM_COLS * INT_ROOMS_X;
  const ROWS = INT_ROOM_ROWS * INT_ROOMS_Y;
  if (sc < 0 || sc >= COLS || sr < 0 || sr >= ROWS) return null;
  if (gc < 0 || gc >= COLS || gr < 0 || gr >= ROWS) return null;

  const key     = (c, r) => r * COLS + c;
  const visited = new Map([[key(sc, sr), null]]);
  const queue   = [[sc, sr]];
  const dirs    = [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]];

  while (queue.length) {
    const [c, r] = queue.shift();
    if (c === gc && r === gr) break;
    for (const [dc, dr] of dirs) {
      const nc = c + dc, nr = r + dr;
      if (nc < 0 || nc >= COLS || nr < 0 || nr >= ROWS) continue;
      if (visited.has(key(nc, nr))) continue;
      if (SOLID_INT.has(intTileAt(rooms, nc, nr))) continue;
      if (dc !== 0 && dr !== 0) {
        if (SOLID_INT.has(intTileAt(rooms, c + dc, r)) ||
            SOLID_INT.has(intTileAt(rooms, c, r + dr))) continue;
      }
      visited.set(key(nc, nr), [c, r]);
      queue.push([nc, nr]);
    }
  }

  if (!visited.has(key(gc, gr))) return null;
  const path = [];
  let cur = [gc, gr];
  while (cur) { path.unshift(cur); cur = visited.get(key(cur[0], cur[1])); }
  return path;
}

/**
 * BFS on exterior tile grid.
 * @param {Set} solidSet - impassable tile ids (default SOLID_EXT_POLICE)
 */
function bfsPathExt(sc, sr, gc, gr, solidSet = SOLID_EXT_POLICE) {
  if (sc < 0 || sc >= EXT_COLS || sr < 0 || sr >= EXT_ROWS) return null;
  if (gc < 0 || gc >= EXT_COLS || gr < 0 || gr >= EXT_ROWS) return null;

  const key     = (c, r) => r * EXT_COLS + c;
  const visited = new Map([[key(sc, sr), null]]);
  const queue   = [[sc, sr]];
  const dirs    = [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]];
  const blocked = (c, r) => solidSet.has(extTileAt(c, r));

  while (queue.length) {
    const [c, r] = queue.shift();
    if (c === gc && r === gr) break;
    for (const [dc, dr] of dirs) {
      const nc = c + dc, nr = r + dr;
      if (nc < 0 || nc >= EXT_COLS || nr < 0 || nr >= EXT_ROWS) continue;
      if (visited.has(key(nc, nr))) continue;
      if (blocked(nc, nr)) continue;
      if (dc !== 0 && dr !== 0) {
        if (blocked(c + dc, r) || blocked(c, r + dr)) continue;
      }
      visited.set(key(nc, nr), [c, r]);
      queue.push([nc, nr]);
    }
  }

  if (!visited.has(key(gc, gr))) return null;
  const path = [];
  let cur = [gc, gr];
  while (cur) { path.unshift(cur); cur = visited.get(key(cur[0], cur[1])); }
  return path;
}

// ─── Shared movement helper ───────────────────────────────────────────────────

/**
 * Move entity toward (tx,ty) at speed px/s.
 * Updates entity.x, entity.y, entity.angle.
 * @returns {boolean} true when arrived (dist < 4px)
 */
function moveToward(entity, tx, ty, speed, dt) {
  const dx   = tx - entity.x;
  const dy   = ty - entity.y;
  const dist = Math.hypot(dx, dy);
  if (dist < 4) return true;
  entity.angle = Math.atan2(dy, dx);
  entity.x += (dx / dist) * speed * dt;
  entity.y += (dy / dist) * speed * dt;
  return false;
}
