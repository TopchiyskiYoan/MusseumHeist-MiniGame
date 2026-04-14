'use strict';

// ─── Player ───────────────────────────────────────────────────────────────────
class Player extends Entity {
  /** @param {number} x @param {number} y @param {number} tileSize */
  constructor(x, y, tileSize) {
    const sz = tileSize * 0.6;
    super(x, y, sz, sz);
    this.tileSize        = tileSize;
    this.health          = 5;
    this.isMasked        = false;
    this.hasDiamond      = false;
    this.isSprinting     = false;
    this.invincible      = false;
    this.invincibleTimer = 0;
    this.flashTimer      = 0;
    this.isMoving        = false;
    this.walkTimer       = 0;
    // Sprite references set externally
    this.civilSprite  = null;
    this.robberSprite = null;
  }

  /** Recalculate size when tile size changes (resize / scene switch). */
  setTileSize(ts) {
    this.tileSize = ts;
    this.w = ts * 0.6;
    this.h = ts * 0.6;
  }

  /** Current movement speed in px/s. */
  getSpeed() {
    const base = this.tileSize * 4.2;
    return this.isSprinting ? base * 1.55 : base;
  }

  /** Noise radius — extra NPC detection range while sprinting. */
  getNoiseRadius() {
    return this.tileSize * (this.isSprinting ? 3.5 : 1.8);
  }

  /** Move player one frame in the exterior scene. */
  moveExt(keys, dt, tileW, tileH, cw, ch) {
    const [dx, dy] = this._inputDir(keys);
    const spd = this.getSpeed();
    this.isMoving = (dx !== 0 || dy !== 0);
    if (this.isMoving) this.angle = Math.atan2(dy, dx);

    this.x += dx * spd * dt;
    if (extCollides(this.left, this.top, this.w, this.h, tileW, tileH, SOLID_EXT_PLAYER))
      this.x -= dx * spd * dt;

    this.y += dy * spd * dt;
    if (extCollides(this.left, this.top, this.w, this.h, tileW, tileH, SOLID_EXT_PLAYER))
      this.y -= dy * spd * dt;

    this.x = Math.max(this.w / 2, Math.min(cw - this.w / 2, this.x));
    this.y = Math.max(this.h / 2, Math.min(ch - this.h / 2, this.y));
    this._tickTimers(dt);
  }

  /** Move player one frame in the interior scene. */
  moveInt(keys, dt, rooms, tileW, tileH, offX, offY, cw, ch) {
    const [dx, dy] = this._inputDir(keys);
    const spd = this.getSpeed();
    this.isMoving = (dx !== 0 || dy !== 0);
    if (this.isMoving) this.angle = Math.atan2(dy, dx);

    this.x += dx * spd * dt;
    if (intCollides(rooms, this.left, this.top, this.w, this.h, tileW, tileH, offX, offY))
      this.x -= dx * spd * dt;

    this.y += dy * spd * dt;
    if (intCollides(rooms, this.left, this.top, this.w, this.h, tileW, tileH, offX, offY))
      this.y -= dy * spd * dt;

    this.x = Math.max(this.w / 2, Math.min(cw - this.w / 2, this.x));
    this.y = Math.max(this.h / 2, Math.min(ch - this.h / 2, this.y));
    this._tickTimers(dt);
  }

  /**
   * Apply 1 heart of damage (ignores hit if invincible).
   * @returns {boolean} true if damage was applied
   */
  takeDamage() {
    if (this.invincible || this.health <= 0) return false;
    this.health = Math.max(0, this.health - 1);
    this.invincible      = true;
    this.invincibleTimer = 1.0;
    this.flashTimer      = 0;
    return true;
  }

  /** Point player toward mouse cursor. */
  faceMousePx(mx, my) {
    this.angle = Math.atan2(my - this.y, mx - this.x);
  }

  get currentSprite() {
    return this.isMasked ? this.robberSprite : this.civilSprite;
  }

  // ─── Private ───────────────────────────────────────────────────────────────

  _inputDir(keys) {
    let dx = 0, dy = 0;
    if (keys['w'] || keys['KeyW'] || keys['arrowup']    || keys['ArrowUp'])    dy -= 1;
    if (keys['s'] || keys['KeyS'] || keys['arrowdown']  || keys['ArrowDown'])  dy += 1;
    if (keys['a'] || keys['KeyA'] || keys['arrowleft']  || keys['ArrowLeft'])  dx -= 1;
    if (keys['d'] || keys['KeyD'] || keys['arrowright'] || keys['ArrowRight']) dx += 1;
    if (dx !== 0 && dy !== 0) { dx *= 0.7071; dy *= 0.7071; }
    return [dx, dy];
  }

  _tickTimers(dt) {
    if (this.invincible) {
      this.invincibleTimer -= dt;
      this.flashTimer      += dt;
      if (this.invincibleTimer <= 0) {
        this.invincible = false;
        this.flashTimer = 0;
      }
    }
    this.walkTimer = this.isMoving ? this.walkTimer + dt : 0;
  }
}
