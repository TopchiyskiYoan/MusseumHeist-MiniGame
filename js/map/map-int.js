'use strict';

// ─── Interior map dimensions ──────────────────────────────────────────────────
const INT_ROOM_COLS = 10;  // tiles per room (horizontal)
const INT_ROOM_ROWS = 8;   // tiles per room (vertical)
const INT_ROOMS_X   = 4;   // rooms across
const INT_ROOMS_Y   = 2;   // rooms down

// Interior tile shorthands (only used in INTERIOR_MAP below)
const f =  5;  // FLOOR
const w =  6;  // INNER_WALL
const c =  7;  // COLUMN
const d =  8;  // DECOR
const p =  9;  // PEDESTAL  ← diamond spawns here (abs row 12, col 34)
const o = 10;  // DOOR

// ─── Interior Map (40 cols × 16 rows) ─────────────────────────────────────────
// Layout: 4 rooms × 2 rows of rooms; each room is 10×8 tiles.
//   Cols  0- 9 = Room (0,gy)   Cols 10-19 = Room (1,gy)
//   Cols 20-29 = Room (2,gy)   Cols 30-39 = Room (3,gy)
//
// Door convention: N/S at row 0/7 cols 4-5; E/W at rows 3-4 col 9/0.
// Room (3,1) = Diamond Vault — pedestal at abs col 34, row 12.
const INTERIOR_MAP = [
// gy=0 ─────────────────────────────────────────────────────────────────────────
//   Room(0,0)             Room(1,0)             Room(2,0)             Room(3,0)
/*r0 */[w,w,w,w,o,o,w,w,w,w, w,w,w,w,w,w,w,w,w,w, w,w,w,w,w,w,w,w,w,w, w,w,w,w,w,w,w,w,w,w],
/*r1 */[w,f,f,f,f,f,f,f,f,f, w,f,f,f,f,f,f,f,f,w, w,f,f,f,f,f,f,f,f,w, w,f,f,f,f,f,f,f,f,w],
/*r2 */[w,f,f,f,f,f,f,f,w,f, w,f,f,f,f,f,f,f,f,w, w,f,f,f,f,f,f,f,f,w, w,f,f,f,f,f,f,f,f,w],
/*r3 */[w,f,f,f,f,f,w,f,w,f, f,f,f,f,f,f,w,f,f,f, f,f,f,f,f,f,f,f,f,f, f,f,f,w,f,w,w,f,f,w],
/*r4 */[w,f,f,w,w,w,w,f,w,f, f,f,f,f,f,f,w,w,w,w, f,f,f,w,w,w,w,f,f,f, f,f,f,w,f,f,f,f,f,w],
/*r5 */[w,f,f,f,f,f,f,f,w,w, w,w,w,w,w,f,w,f,f,w, f,f,f,f,f,f,w,f,f,w, w,f,f,w,f,f,f,f,f,w],
/*r6 */[w,f,w,f,f,f,f,f,f,w, f,f,f,f,f,f,f,f,f,w, f,f,f,f,f,f,w,f,f,w, w,f,f,f,f,f,f,f,f,w],
/*r7 */[w,f,w,w,f,f,f,w,w,w, f,f,f,f,f,f,w,w,f,w, w,w,w,w,f,f,w,w,w,w, w,w,w,w,f,f,w,w,w,w],
/*r8 */[w,f,w,w,f,f,w,w,w,w, f,f,f,f,f,f,w,w,f,f, f,f,w,w,f,f,w,w,w,w, w,w,w,w,f,f,w,w,w,w],
/*r9 */[w,f,f,f,f,f,f,f,f,w, w,w,w,w,w,f,w,f,f,w, w,w,w,f,f,f,f,f,f,w, w,f,f,f,f,f,f,f,f,w],
/*r10*/[w,f,w,f,w,w,w,w,f,w, f,f,f,f,f,f,w,f,w,w, w,f,f,f,f,w,f,f,f,w, w,f,f,w,f,w,f,f,f,w],
/*r11*/[w,w,w,f,f,f,f,w,f,f, f,f,f,f,w,w,w,f,w,f, f,f,f,f,w,w,f,f,f,f, f,f,w,f,f,f,w,f,f,w],
/*r12*/[w,f,f,f,f,w,f,f,f,f, f,f,f,f,w,f,f,f,f,f, f,w,f,f,w,w,w,f,f,f, f,f,f,f,p,f,f,f,f,w],
/*r13*/[w,f,f,f,f,w,f,f,f,w, w,f,f,f,w,f,f,f,f,w, w,w,f,f,w,f,f,f,f,w, w,f,w,f,f,f,w,f,f,w],
/*r14*/[w,f,f,f,f,w,f,f,f,w, w,f,f,f,w,f,f,f,f,w, w,w,f,f,f,f,f,f,f,w, w,f,f,w,f,w,f,f,f,w],
/*r15*/[w,w,w,w,w,w,w,w,w,w, w,w,w,w,w,w,w,w,w,w, w,w,w,w,w,w,w,w,w,w, w,w,w,w,w,w,w,w,w,w],
];

/**
 * Parse INTERIOR_MAP (16×40 flat grid) into rooms[gy][gx][lr][lc].
 * This is the format expected by intTileAt, intCollides, and guard BFS.
 */
function generateInteriorRooms() {
  const grid = [];
  for (let gy = 0; gy < INT_ROOMS_Y; gy++) {
    grid[gy] = [];
    for (let gx = 0; gx < INT_ROOMS_X; gx++) {
      const room = [];
      for (let lr = 0; lr < INT_ROOM_ROWS; lr++) {
        room[lr] = INTERIOR_MAP[gy * INT_ROOM_ROWS + lr]
                               .slice(gx * INT_ROOM_COLS, (gx + 1) * INT_ROOM_COLS);
      }
      grid[gy][gx] = room;
    }
  }
  return grid;
}
