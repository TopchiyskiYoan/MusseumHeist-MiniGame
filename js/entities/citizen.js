'use strict';

/**
 * Citizen — patrols exterior sidewalks.
 * Spots masked player within 3 tiles → fires citizenAlert after 3s.
 * Uses SOLID_EXT_PLAYER for BFS (can't walk on grass).
 */
class Citizen extends AlertNPC {
  constructor(x, y, tileW, tileH, waypointsTC) {
    // sizeRatio=0.78, idleMin=1.5, idleAdd=1.5, solidSet=SOLID_EXT_PLAYER
    super(x, y, tileW, tileH, waypointsTC, 0.78, 1.5, 1.5, SOLID_EXT_PLAYER);
  }

  get speed() { return this.tileW * 1.8; }
}
