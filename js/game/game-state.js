'use strict';

// ─── Camera zoom (how many times larger tiles appear vs. window-fitted) ───────
const CAMERA_ZOOM = 2.0;

// ─── Global game state ────────────────────────────────────────────────────────
const Game = {
  canvas:   null,
  renderer: null,
  ui:       null,
  audio:    null,

  // 'menu' | 'exterior' | 'interior' | 'paused' | 'gameover' | 'win'
  scene:     'menu',
  prevScene: 'menu',
  lastTime:  0,

  // Input
  keys:  {},
  mouse: { x: 0, y: 0, down: false },
  interactPressed: false,

  player:   null,
  citizens: [],
  grassNPCs:[],
  guards:   [],
  police:   [],

  // ── Exterior state ──
  ext: {
    tileW:            1,
    tileH:            1,
    blinkTimer:       0,
    blinkOn:          true,
    alarmActive:      false,
    alarmTimer:       0,
    policeDispatched: false,
    nearEntrance:     false,
    keysCollected:    0,
  },

  // ── Interior state ──
  int: {
    rooms:            null,
    tileW:            1,
    tileH:            1,
    offX:             0,
    offY:             0,
    alarmActive:      false,
    alarmBannerTimer: 0,
    noSightTimer:     0,
    nearDiamond:      false,
  },

  // Diamond
  diamond: {
    x: 0, y: 0,
    collected: false,
  },

  muted: false,

  // Camera — world-pixel offset so player stays centered on screen
  camera: { x: 0, y: 0 },
};

// ─── Sprite loader ────────────────────────────────────────────────────────────
// Sprites{} registry is defined in tiles.js (loaded first).
function loadSprite(key, src) {
  const img  = new Image();
  img.onload = () => { if (Game.renderer) Game.renderer.bgDirty = true; };
  img.src    = src;
  Sprites[key] = img;
}
