'use strict';

// ─── Tile sprite key map ──────────────────────────────────────────────────────
const TILE_SPRITE_KEY = {
  [TILE.GRASS]:        'tileGrass',
  [TILE.SIDEWALK]:     'tileSidewalk',
  [TILE.MUSEUM_WALL]:  'tileMuseumWall',
  [TILE.POLICE_HOUSE]: 'tilePoliceHouse',
  [TILE.FLOOR]:        'tileFloor',
  [TILE.INNER_WALL]:   'tileInnerWall',
  [TILE.PEDESTAL]:     'tilePedestal',
  [TILE.BENCH]:        'bench',
  [TILE.PLANT]:        'plant',
  [TILE.BIN]:          'bin',
  [TILE.STATUE]:       'statue',
  [TILE.BORDER_WALL]:  'borderWall',
  [TILE.KEY]:          'key',
};

// ─── Tile colour fallbacks (noir style) ───────────────────────────────────────
const TILE_COLOR = {
  [TILE.GRASS]:        '#111a0d',
  [TILE.SIDEWALK]:     '#1e1e28',
  [TILE.MUSEUM_WALL]:  '#141420',
  [TILE.POLICE_HOUSE]: '#140c18',
  [TILE.ESCAPE]:       '#0a1a0a',
  [TILE.FLOOR]:        '#18182a',
  [TILE.INNER_WALL]:   '#0c0c16',
  [TILE.COLUMN]:       '#101018',
  [TILE.DECOR]:        '#161626',
  [TILE.PEDESTAL]:     '#16162e',
  [TILE.DOOR]:         '#141428',
  [TILE.BENCH]:        '#3d2b1f',
  [TILE.PLANT]:        '#0d2b0d',
  [TILE.BIN]:          '#1a1a2e',
  [TILE.STATUE]:       '#1a2a4a',
  [TILE.STATUE_ROT]:   '#1a2a4a',
  [TILE.BORDER_WALL]:  '#0a0a14',
  [TILE.KEY]:          '#1e1e28',
};

const TILE_ACCENT = {
  [TILE.COLUMN]:      '#2a2a48',
  [TILE.INNER_WALL]:  '#0a0a14',
  [TILE.MUSEUM_WALL]: '#1e1e30',
  [TILE.PEDESTAL]:    '#3498db55',
};

// ─── Renderer ─────────────────────────────────────────────────────────────────
class Renderer {
  /** @param {HTMLCanvasElement} canvas */
  constructor(canvas) {
    this.canvas   = canvas;
    this.ctx      = canvas.getContext('2d');
    this.bgCanvas = document.createElement('canvas');
    this.bgCtx    = this.bgCanvas.getContext('2d');
    this.bgDirty  = true;
  }

  /** Resize the visible (screen) canvas. */
  resize(w, h) {
    this.canvas.width  = w;
    this.canvas.height = h;
    this.bgDirty = true;
  }

  /** Resize the background world canvas (full map pixel size). */
  resizeBg(worldW, worldH) {
    this.bgCanvas.width  = Math.ceil(worldW);
    this.bgCanvas.height = Math.ceil(worldH);
    this.bgDirty = true;
  }

  clear() {
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
  }

  /** Blit cached background to main canvas. */
  flushBg() {
    this.ctx.drawImage(this.bgCanvas, 0, 0);
  }

  /**
   * Draw a single tile at pixel (px,py).
   * Uses sprite texture if available, otherwise solid colour.
   */
  _drawTile(bc, tileId, px, py, tw, th) {
    const key = TILE_SPRITE_KEY[tileId];
    const spr = key ? Sprites[key] : null;
    if (spr && spr.complete && spr.naturalWidth > 0) {
      bc.drawImage(spr, px, py, tw, th);
    } else {
      bc.fillStyle = TILE_COLOR[tileId] ?? '#111';
      bc.fillRect(px, py, tw, th);
    }
    const accent = TILE_ACCENT[tileId];
    if (accent) {
      bc.strokeStyle = accent;
      bc.lineWidth   = 1;
      bc.strokeRect(px + 0.5, py + 0.5, tw - 1, th - 1);
    }
  }
}
