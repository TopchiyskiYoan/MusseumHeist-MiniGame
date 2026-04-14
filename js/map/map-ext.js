'use strict';

// ─── Exterior map dimensions ──────────────────────────────────────────────────
const EXT_COLS = 48;
const EXT_ROWS = 28;

// Tile shorthands (only used inside EXTERIOR_MAP definition below)
const G =  0;  // GRASS
const S =  1;  // SIDEWALK
const W =  2;  // MUSEUM_WALL
const P =  3;  // POLICE_HOUSE
const E =  4;  // ESCAPE
const B = 11;  // BENCH
const L = 12;  // PLANT
const V = 14;  // STATUE
const b = 15;  // BENCH_ROT
const X = 16;  // BORDER_WALL
const v = 17;  // STATUE_ROT
const Y = 18;  // KEY

// ─── Exterior Map (48 cols × 28 rows) ─────────────────────────────────────────
// Museum: rows 3-7, cols 7-18  |  Escape zone: row 27, cols 36-38
// Police houses: r3c31, r12c21, r23c31
const EXTERIOR_MAP = [
/*r0 */ [X,X,X,X,X,X,X,X,X,X,X,X,X,X,X,X,X,X,X,X,X,X,X,X,X,X,X,X,X,X,X,X,X,X,X,X,X,X,X,X,X,X,X,X,X,X,X,X],
/*r1 */ [X,G,G,G,G,G,G,G,G,G,G,G,G,G,G,G,G,S,S,S,S,S,S,S,S,S,S,S,S,S,S,G,G,G,G,G,G,G,G,G,G,G,G,G,G,G,G,X],
/*r2 */ [X,G,G,G,G,G,Y,S,S,S,S,S,S,S,S,S,S,S,S,G,G,G,G,G,G,G,G,G,G,G,S,S,S,G,G,G,G,G,G,G,G,G,G,G,G,G,G,X],
/*r3 */ [X,G,G,G,G,G,S,W,W,W,W,W,W,W,W,W,W,W,S,G,B,G,G,G,G,G,G,G,G,G,S,P,S,G,G,G,G,G,G,G,B,G,G,G,G,G,G,X],
/*r4 */ [X,G,G,G,G,G,S,W,W,W,W,W,W,W,W,W,W,W,S,S,S,S,S,G,G,G,G,G,G,G,S,S,S,G,G,G,G,G,S,S,S,S,S,G,G,G,G,X],
/*r5 */ [X,G,G,L,G,G,S,W,W,W,W,W,W,W,W,W,W,W,W,W,W,W,S,G,G,G,G,G,G,G,G,S,G,G,B,G,S,S,S,G,G,S,S,G,G,G,G,X],
/*r6 */ [X,G,G,G,G,G,S,W,W,W,W,W,W,W,W,W,W,W,W,W,W,W,S,G,G,G,B,G,G,B,G,S,S,S,S,S,S,G,G,G,G,S,S,G,G,G,G,X],
/*r7 */ [X,G,G,G,G,G,S,W,W,W,W,W,W,W,W,W,W,W,W,W,W,W,S,S,S,S,S,S,S,S,S,S,G,G,b,G,G,G,G,G,G,S,S,S,G,G,G,X],
/*r8 */ [X,G,G,G,G,G,S,S,W,W,W,S,S,S,W,W,W,W,W,W,W,W,S,G,G,G,G,G,S,G,L,G,G,G,G,G,G,G,G,L,G,S,S,S,S,G,G,X],
/*r9 */ [X,G,G,G,L,G,G,S,S,S,S,S,S,S,S,S,S,S,S,S,S,S,S,G,G,G,G,G,S,G,G,G,G,G,G,G,G,L,G,G,G,S,S,L,S,G,G,X],
/*r10*/ [X,G,G,G,G,G,G,G,G,G,G,S,S,S,S,G,G,G,G,G,G,G,G,G,G,G,G,G,S,G,G,B,G,G,L,G,G,G,G,G,S,S,S,G,S,G,G,X],
/*r11*/ [X,G,G,G,G,G,G,G,G,G,G,S,S,S,S,G,G,G,G,G,S,S,S,G,G,L,G,G,S,S,S,S,S,S,S,S,G,G,G,S,S,G,G,G,S,G,G,X],
/*r12*/ [X,G,G,G,G,G,G,G,G,G,G,S,S,S,S,S,G,G,G,G,S,P,S,G,G,G,G,G,G,G,G,b,G,G,S,S,G,G,S,S,G,G,G,G,S,G,G,X],
/*r13*/ [X,G,G,G,G,G,G,G,G,G,S,S,S,S,S,S,S,G,G,G,S,S,S,G,G,G,G,G,G,G,G,G,G,G,S,S,S,S,S,G,G,L,G,S,S,S,S,X],
/*r14*/ [X,Y,L,G,G,G,G,G,G,S,S,S,S,S,S,S,S,S,G,G,G,S,G,G,G,G,G,G,G,G,G,G,G,G,S,S,S,G,b,G,G,G,S,S,G,G,S,X],
/*r15*/ [X,S,G,G,G,G,G,G,S,S,S,G,G,S,S,S,S,S,S,G,G,S,G,G,B,G,B,G,G,G,G,G,G,G,S,S,G,G,G,G,G,S,S,G,G,G,S,X],
/*r16*/ [X,S,G,G,G,G,G,S,S,S,G,G,G,G,S,S,S,S,S,S,S,S,S,S,S,S,S,S,G,G,G,G,G,G,S,S,L,G,G,G,S,S,G,G,G,G,S,X],
/*r17*/ [X,S,G,B,G,G,S,S,S,G,G,G,G,L,G,S,S,S,S,S,S,S,S,S,S,S,S,S,S,G,G,G,G,G,S,S,G,G,G,G,S,G,G,G,G,G,S,X],
/*r18*/ [X,S,S,S,S,S,S,S,G,L,G,G,G,G,G,G,S,S,S,V,S,S,S,S,S,V,S,S,S,G,G,B,G,G,S,S,G,G,G,G,S,S,S,S,S,G,S,X],
/*r19*/ [X,S,S,S,S,S,S,G,G,G,G,G,G,G,G,G,S,S,S,S,S,S,S,S,S,S,S,S,S,S,S,S,S,S,S,S,S,L,G,S,S,G,G,G,S,G,S,X],
/*r20*/ [X,G,G,b,G,S,S,S,G,G,G,G,L,G,G,S,S,S,S,S,S,S,S,S,S,S,S,S,S,S,S,S,S,S,S,S,S,G,S,S,G,G,G,G,S,G,S,X],
/*r21*/ [X,G,G,G,G,G,S,S,S,G,G,G,G,G,S,S,S,S,S,v,S,S,S,S,S,v,S,S,S,G,G,G,G,G,G,G,S,S,S,G,G,G,G,G,b,G,S,X],
/*r22*/ [X,G,G,G,G,G,S,S,S,S,G,G,G,S,S,G,S,S,S,S,S,S,S,S,S,S,S,S,S,G,S,S,S,G,G,G,S,G,G,G,G,G,G,G,G,G,S,X],
/*r23*/ [X,G,G,G,G,S,S,G,S,S,S,S,S,S,G,G,G,S,S,S,S,S,S,S,S,S,S,S,G,G,S,P,S,G,G,G,S,G,G,G,G,G,G,G,G,G,S,X],
/*r24*/ [X,S,S,S,S,S,G,G,G,S,S,G,G,G,G,G,G,G,b,G,G,S,S,G,G,b,G,G,G,G,S,S,S,G,G,S,S,S,S,S,G,G,G,G,G,G,S,X],
/*r25*/ [X,S,G,G,G,G,G,L,G,G,S,G,G,B,G,G,G,B,G,G,G,S,S,G,G,G,G,G,G,G,G,S,G,G,G,S,S,S,S,S,G,G,B,G,G,G,S,X],
/*r26*/ [X,S,S,S,S,G,G,G,G,G,S,S,S,S,S,S,S,S,S,S,S,S,S,S,S,S,S,S,S,S,S,S,S,S,S,S,S,S,S,S,G,Y,S,S,S,S,S,X],
/*r27*/ [X,X,X,X,X,X,X,X,X,X,X,X,X,X,X,X,X,X,X,X,X,X,X,X,X,X,X,X,X,X,X,X,X,X,X,X,E,E,E,X,X,X,X,X,X,X,X,X],
];

// Museum entrance gap: row 8, col 12
const EXT_ENTRANCE = Object.freeze({ row: 8, col: 12 });

// KEY tile positions [row, col] — restored on game restart
const KEY_TILE_POSITIONS = Object.freeze([[2, 6], [14, 1], [26, 41]]);

// Police spawn points — one per station
const POLICE_SPAWNS = Object.freeze([
  { c: 31, r:  3 },
  { c: 21, r: 12 },
  { c: 31, r: 23 },
]);

// Citizen patrol waypoints (sidewalk tiles)
const CITIZEN_WAYPOINTS = [
  [{ c: 7, r: 9 }, { c: 22, r: 9 }],
  [{ c:22, r: 9 }, { c:  7, r: 9 }],
  [{ c: 6, r: 3 }, { c:  6, r: 8 }],
  [{ c:22, r: 4 }, { c: 22, r: 9 }],
  [{ c:22, r: 9 }, { c:  7, r: 9 }, { c: 6, r: 3 }],
  [{ c:16, r:16 }, { c:26, r:16 }],
  [{ c: 1, r:24 }, { c: 5, r:24 }],
  [{ c:35, r:13 }, { c:38, r:13 }],
];

// Grass NPC patrol waypoints (grass tiles, 15 NPCs)
const GRASS_NPC_WAYPOINTS = [
  [{ c:2, r:2 }, { c:4, r:5 }],
  [{ c:1, r:5 }, { c:5, r:7 }],
  [{ c:2, r:1 }, { c:5, r:4 }],
  [{ c:3, r:14 }, { c:5, r:15 }],
  [{ c:4, r:17 }, { c:3, r:22 }],
  [{ c:2, r:22 }, { c:4, r:25 }],
  [{ c: 8, r:20 }, { c:11, r:22 }],
  [{ c: 9, r:21 }, { c:12, r:19 }],
  [{ c:10, r:20 }, { c:12, r:22 }],
  [{ c:43, r: 3 }, { c:45, r: 8 }],
  [{ c:44, r: 5 }, { c:46, r:10 }],
  [{ c:43, r:10 }, { c:45, r:14 }],
  [{ c:40, r:20 }, { c:44, r:22 }],
  [{ c:41, r:22 }, { c:43, r:25 }],
  [{ c:45, r:19 }, { c:45, r:23 }],
];
