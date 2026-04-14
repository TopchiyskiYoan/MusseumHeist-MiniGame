'use strict';

// ─── Entity — base class for all moving game objects ──────────────────────────
class Entity {
  /**
   * @param {number} x  - center X in pixels
   * @param {number} y  - center Y in pixels
   * @param {number} w  - bounding box width
   * @param {number} h  - bounding box height
   */
  constructor(x, y, w, h) {
    this.x = x;
    this.y = y;
    this.w = w;
    this.h = h;
    this.vx    = 0;
    this.vy    = 0;
    this.angle = 0; // facing direction in radians (0 = right)
  }

  get left()   { return this.x - this.w / 2; }
  get top()    { return this.y - this.h / 2; }
  get right()  { return this.x + this.w / 2; }
  get bottom() { return this.y + this.h / 2; }

  /** Euclidean distance to another entity's center. */
  distTo(other) {
    return Math.hypot(other.x - this.x, other.y - this.y);
  }

  /** Axis-aligned bounding-box overlap test. */
  overlaps(other) {
    return this.left   < other.right  &&
           this.right  > other.left   &&
           this.top    < other.bottom &&
           this.bottom > other.top;
  }
}
