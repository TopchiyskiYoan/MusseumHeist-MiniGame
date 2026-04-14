'use strict';

/**
 * GrassNPC — ambient walker on grass tiles only.
 * Spots masked player within 3 tiles → fires citizenAlert after 3s.
 * Uses SOLID_EXT_GRASS_NPC for BFS (can't walk on sidewalk).
 */
class GrassNPC extends AlertNPC {
  constructor(x, y, tileW, tileH, waypointsTC) {
    // sizeRatio=0.75, idleMin=1.0, idleAdd=2.5, solidSet=SOLID_EXT_GRASS_NPC
    super(x, y, tileW, tileH, waypointsTC, 0.75, 1.0, 2.5, SOLID_EXT_GRASS_NPC);
  }

  get speed() { return this.tileW * 1.5; }
}
