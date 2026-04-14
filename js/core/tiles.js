'use strict';

// ─── Global sprite registry ───────────────────────────────────────────────────
// Populated by loadSprite() in game-state.js on window load.
const Sprites = {};

// ─── Tile IDs ─────────────────────────────────────────────────────────────────
const TILE = Object.freeze({
  GRASS:        0,
  SIDEWALK:     1,
  MUSEUM_WALL:  2,   // solid — exterior building walls
  POLICE_HOUSE: 3,   // solid — police station
  ESCAPE:       4,   // walkable — escape zone triggers win
  FLOOR:        5,   // walkable — interior room floor
  INNER_WALL:   6,   // solid — interior room wall
  COLUMN:       7,   // solid — interior column/pillar
  DECOR:        8,   // walkable — decoration
  PEDESTAL:     9,   // walkable — diamond resting spot
  DOOR:         10,  // walkable — passage between rooms
  BENCH:        11,  // solid — exterior park bench
  PLANT:        12,  // solid — exterior plant/tree
  BIN:          13,  // solid — exterior bin/trash can
  STATUE:       14,  // solid — exterior park statue
  BENCH_ROT:    15,  // solid — exterior park bench rotated 180°
  BORDER_WALL:  16,  // solid — impassable map border
  STATUE_ROT:   17,  // solid — exterior park statue rotated 180°
  KEY:          18,  // collectible key item on sidewalk
});

// ─── Solid tile sets (used for collision detection) ───────────────────────────
const SOLID_EXT = new Set([
  TILE.MUSEUM_WALL, TILE.POLICE_HOUSE, TILE.BENCH, TILE.PLANT,
  TILE.BIN, TILE.STATUE, TILE.BENCH_ROT, TILE.BORDER_WALL, TILE.STATUE_ROT,
]);
// Player can only walk on SIDEWALK — GRASS is blocked
const SOLID_EXT_PLAYER = new Set([
  TILE.GRASS, TILE.MUSEUM_WALL, TILE.POLICE_HOUSE, TILE.BENCH, TILE.PLANT,
  TILE.BIN, TILE.STATUE, TILE.BENCH_ROT, TILE.BORDER_WALL, TILE.STATUE_ROT,
]);
// Police ignore their own station but are blocked by grass and props
const SOLID_EXT_POLICE = new Set([
  TILE.GRASS, TILE.MUSEUM_WALL, TILE.BENCH, TILE.PLANT, TILE.BIN,
  TILE.STATUE, TILE.BENCH_ROT, TILE.BORDER_WALL, TILE.STATUE_ROT,
]);
// Grass NPCs can only walk on GRASS — everything else blocks them
const SOLID_EXT_GRASS_NPC = new Set([
  TILE.SIDEWALK, TILE.MUSEUM_WALL, TILE.POLICE_HOUSE, TILE.BENCH, TILE.PLANT,
  TILE.BIN, TILE.STATUE, TILE.BENCH_ROT, TILE.BORDER_WALL, TILE.STATUE_ROT,
  TILE.KEY, TILE.ESCAPE,
]);
const SOLID_INT = new Set([TILE.INNER_WALL, TILE.COLUMN]);
