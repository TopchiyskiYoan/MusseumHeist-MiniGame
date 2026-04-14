'use strict';

// ─── Resize ───────────────────────────────────────────────────────────────────
function resize() {
  const w = window.innerWidth;
  const h = window.innerHeight;
  Game.renderer.resize(w, h);

  // Tile sizes are scaled up by CAMERA_ZOOM — world is larger than the window
  Game.ext.tileW = w / EXT_COLS * CAMERA_ZOOM;
  Game.ext.tileH = h / EXT_ROWS * CAMERA_ZOOM;

  const intTotalCols = INT_ROOM_COLS * INT_ROOMS_X; // 40
  const intTotalRows = INT_ROOM_ROWS * INT_ROOMS_Y; // 16
  const intTS = Math.min(w / intTotalCols, h / intTotalRows) * CAMERA_ZOOM;
  Game.int.tileW = intTS;
  Game.int.tileH = intTS;
  // With zoom the interior world is larger than the window — no centering offset
  Game.int.offX = 0;
  Game.int.offY = 0;

  // Resize the world-size background canvas for the current scene
  const drawScene = (Game.scene === 'paused') ? Game.prevScene : Game.scene;
  if (drawScene === 'interior') {
    Game.renderer.resizeBg(intTotalCols * intTS, intTotalRows * intTS);
  } else {
    Game.renderer.resizeBg(EXT_COLS * Game.ext.tileW, EXT_ROWS * Game.ext.tileH);
  }

  if (Game.player) {
    const ts = Game.scene === 'interior' ? intTS : Game.ext.tileW;
    Game.player.setTileSize(ts);
  }
  Game.citizens.forEach(c  => c.setTileSize(Game.ext.tileW, Game.ext.tileH));
  Game.grassNPCs.forEach(n => n.setTileSize(Game.ext.tileW, Game.ext.tileH));
  Game.police.forEach(p    => p.setTileSize(Game.ext.tileW, Game.ext.tileH));

  if (Game.guards.length > 0 && Game.int.rooms) {
    rebuildGuardPatrolPoints();
  }
}

// ─── Game setup ───────────────────────────────────────────────────────────────
function startGame() {
  Game.ext.alarmActive      = false;
  Game.ext.alarmTimer       = 0;
  Game.ext.policeDispatched = false;
  Game.ext.keysCollected    = 0;
  KEY_TILE_POSITIONS.forEach(([r, c]) => { EXTERIOR_MAP[r][c] = TILE.KEY; });
  Game.int.alarmActive      = false;
  Game.int.alarmBannerTimer = 0;
  Game.int.noSightTimer     = 0;
  Game.diamond.collected    = false;

  Game.int.rooms = generateInteriorRooms();
  Game.renderer.bgDirty = true;

  const { tileW: ew, tileH: eh } = Game.ext;
  const { tileW: iw, tileH: ih, offX, offY } = Game.int;

  Game.player = new Player(20.5 * ew, 19.5 * eh, ew);
  Game.player.civilSprite  = Sprites.civil;
  Game.player.robberSprite = Sprites.robber;

  Game.citizens = CITIZEN_WAYPOINTS.map(wps => {
    const c = new Citizen((wps[0].c + 0.5) * ew, (wps[0].r + 0.5) * eh, ew, eh, wps);
    c.spriteA = Sprites.citizenA;
    c.spriteB = Sprites.citizenB;
    return c;
  });

  Game.grassNPCs = GRASS_NPC_WAYPOINTS.map(wps => {
    const n = new GrassNPC((wps[0].c + 0.5) * ew, (wps[0].r + 0.5) * eh, ew, eh, wps);
    n.spriteA = Sprites.citizenA;
    n.spriteB = Sprites.citizenB;
    return n;
  });

  Game.police = [];
  Game.guards = buildGuards(iw, ih, offX, offY);

  // Pedestal at room (3,1) local [row=4, col=4] → abs col=34, row=12
  Game.diamond.x = offX + (3 * INT_ROOM_COLS + 4 + 0.5) * iw;
  Game.diamond.y = offY + (1 * INT_ROOM_ROWS + 4 + 0.5) * ih;

  switchScene('exterior');
  Game.audio.startAmbient();
}

// ─── Guard helpers ────────────────────────────────────────────────────────────

/**
 * Return the nearest non-solid interior tile to (ac, ar).
 * Searches outward in expanding rings until a walkable tile is found.
 */
function snapToWalkable(rooms, ac, ar) {
  if (!SOLID_INT.has(intTileAt(rooms, ac, ar))) return [ac, ar];
  for (let radius = 1; radius <= 4; radius++) {
    for (let dc = -radius; dc <= radius; dc++) {
      for (let dr = -radius; dr <= radius; dr++) {
        if (Math.abs(dc) !== radius && Math.abs(dr) !== radius) continue;
        if (!SOLID_INT.has(intTileAt(rooms, ac + dc, ar + dr)))
          return [ac + dc, ar + dr];
      }
    }
  }
  return [ac, ar];
}

function buildGuards(iw, ih, offX, offY) {
  const RW = INT_ROOM_COLS; // 10
  const RH = INT_ROOM_ROWS; // 8
  const config = [
    { gx:1, gy:0, pts:[[1*RW+2,0*RH+4],[1*RW+8,0*RH+4],[2*RW+1,0*RH+4],[2*RW+7,0*RH+3]] },
    { gx:2, gy:0, pts:[[2*RW+2,0*RH+2],[2*RW+8,0*RH+4],[3*RW+1,0*RH+4],[3*RW+6,0*RH+5]] },
    { gx:3, gy:0, pts:[[3*RW+2,0*RH+2],[3*RW+7,0*RH+5]] },
    { gx:0, gy:1, pts:[[0*RW+2,1*RH+4],[0*RW+8,1*RH+3],[1*RW+1,1*RH+4],[1*RW+6,1*RH+5]] },
    { gx:1, gy:1, pts:[[1*RW+2,1*RH+5],[1*RW+8,1*RH+3],[2*RW+1,1*RH+4],[2*RW+5,1*RH+2]] },
    { gx:2, gy:1, pts:[[2*RW+7,1*RH+2],[2*RW+2,1*RH+5]] },
    { gx:3, gy:1, pts:[[3*RW+2,1*RH+3],[3*RW+7,1*RH+4],[3*RW+4,1*RH+6]], extended:true },
  ];

  return config.map(({ pts, extended = false }) => {
    const patrolPixels = pts.map(([ac, ar]) => {
      const [sc, sr] = snapToWalkable(Game.int.rooms, ac, ar);
      return { x: offX + (sc + 0.5) * iw, y: offY + (sr + 0.5) * ih };
    });
    const g = new Guard(patrolPixels[0].x, patrolPixels[0].y, iw, patrolPixels);
    g.spriteGuard = Sprites.guard;
    if (extended) { g.coneAngle = Math.PI / 4; g.coneLength = iw * 3.2; }
    return g;
  });
}

function rebuildGuardPatrolPoints() {
  const { tileW: iw, tileH: ih, offX, offY } = Game.int;
  const RW = INT_ROOM_COLS, RH = INT_ROOM_ROWS;
  const config = [
    { pts:[[1*RW+2,0*RH+4],[1*RW+8,0*RH+4],[2*RW+1,0*RH+4],[2*RW+7,0*RH+3]] },
    { pts:[[2*RW+2,0*RH+2],[2*RW+8,0*RH+4],[3*RW+1,0*RH+4],[3*RW+6,0*RH+5]] },
    { pts:[[3*RW+2,0*RH+2],[3*RW+7,0*RH+5]] },
    { pts:[[0*RW+2,1*RH+4],[0*RW+8,1*RH+3],[1*RW+1,1*RH+4],[1*RW+6,1*RH+5]] },
    { pts:[[1*RW+2,1*RH+5],[1*RW+8,1*RH+3],[2*RW+1,1*RH+4],[2*RW+5,1*RH+2]] },
    { pts:[[2*RW+7,1*RH+2],[2*RW+2,1*RH+5]] },
    { pts:[[3*RW+2,1*RH+3],[3*RW+7,1*RH+4],[3*RW+4,1*RH+6]], extended:true },
  ];
  Game.guards.forEach((g, i) => {
    if (!config[i]) return;
    const { pts, extended = false } = config[i];
    g.patrolPoints = pts.map(([ac, ar]) => ({
      x: offX + (ac + 0.5) * iw,
      y: offY + (ar + 0.5) * ih,
    }));
    g.setTileSize(iw);
    if (extended) { g.coneAngle = Math.PI / 4; g.coneLength = iw * 3.2; }
    if (g.fsm.getState() !== 'CHASE') {
      g.x = g.patrolPoints[0].x;
      g.y = g.patrolPoints[0].y;
    }
  });
  Game.diamond.x = offX + (3 * INT_ROOM_COLS + 4 + 0.5) * iw;
  Game.diamond.y = offY + (1 * INT_ROOM_ROWS + 4 + 0.5) * iw;
}

// ─── Police dispatch ──────────────────────────────────────────────────────────
function dispatchPolice() {
  if (Game.ext.policeDispatched) return;
  Game.ext.policeDispatched = true;
  const tw = Game.ext.tileW;
  const th = Game.ext.tileH;
  for (const spawn of POLICE_SPAWNS) {
    const sx = (spawn.c + 0.5) * tw;
    const sy = (spawn.r + 0.5) * th;
    const cop = new Police(sx, sy, tw, th, sx, sy);
    cop.spritePolice = Sprites.police;
    cop.fsm.transition('CHASE');
    Game.police.push(cop);
  }
  Game.audio.playAlert();
  Game.audio.startChase();
}
