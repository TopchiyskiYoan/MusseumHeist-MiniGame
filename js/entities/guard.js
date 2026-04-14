'use strict';

/**
 * Guard — patrols interior rooms with a directional light cone.
 * FSM: IDLE → PATROL → CHASE → PATROL
 *   IDLE   → PATROL : idleTimer expires
 *   PATROL → IDLE   : patrol point reached
 *   PATROL/IDLE → CHASE : player in light cone
 *   CHASE  → PATROL : 3s no-sight timer (managed in update-interior.js)
 */
class Guard extends Entity {
  constructor(x, y, tileSize, patrolPoints) {
    const sz = tileSize * 0.88;
    super(x, y, sz, sz);
    this.tileSize     = tileSize;
    this.patrolPoints = patrolPoints;
    this.ppIdx        = 0;
    this.idleTimer    = 0;
    this.coneAngle    = Math.PI / 5;    // 36° half-angle (72° total FOV)
    this.coneLength   = tileSize * 2.2;
    this.spriteGuard  = null;
    // Map context — set each frame from update-interior.js
    this._rooms = null;
    this._offX  = 0;
    this._offY  = 0;
    this._tw    = tileSize;
    this._th    = tileSize;
    // Idle sweep state
    this._scanDir   = 1;
    this._scanSpeed = Math.PI * 0.6;
    this._buildFSM();
  }

  setTileSize(ts) {
    this.tileSize   = ts;
    this.w          = ts * 0.72;
    this.h          = ts * 0.72;
    this.coneLength = ts * 2.2;
  }

  get patrolSpeed() { return this.tileSize * 1.6; }
  get chaseSpeed()  { return this.tileSize * 2.2; }

  /** Move toward (tx,ty) with interior wall collision. Returns true when arrived. */
  _moveIntCollide(tx, ty, speed, dt) {
    const dx   = tx - this.x;
    const dy   = ty - this.y;
    const dist = Math.hypot(dx, dy);
    if (dist < 4) return true;
    this.angle = Math.atan2(dy, dx);
    if (!this._rooms) {
      this.x += (dx / dist) * speed * dt;
      this.y += (dy / dist) * speed * dt;
      return false;
    }
    const mx = (dx / dist) * speed * dt;
    const my = (dy / dist) * speed * dt;
    this.x += mx;
    if (intCollides(this._rooms, this.left, this.top, this.w, this.h,
                    this._tw, this._th, this._offX, this._offY)) this.x -= mx;
    this.y += my;
    if (intCollides(this._rooms, this.left, this.top, this.w, this.h,
                    this._tw, this._th, this._offX, this._offY)) this.y -= my;
    return false;
  }

  /** True if pixel (px,py) is inside this guard's light cone (wall-occluded). */
  inCone(px, py) {
    const dx   = px - this.x;
    const dy   = py - this.y;
    const dist = Math.hypot(dx, dy);
    if (dist > this.coneLength) return false;
    let diff = Math.atan2(dy, dx) - this.angle;
    while (diff >  Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    if (Math.abs(diff) > this.coneAngle) return false;
    return this._lineOfSight(px, py);
  }

  /** Step along guard→target line; returns false if a solid tile blocks it. */
  _lineOfSight(tx, ty) {
    if (!this._rooms) return true;
    const steps = Math.max(4, Math.ceil(Math.hypot(tx - this.x, ty - this.y) / (this._tw * 0.6)));
    for (let i = 1; i < steps; i++) {
      const t  = i / steps;
      const sx = this.x + (tx - this.x) * t;
      const sy = this.y + (ty - this.y) * t;
      const ac = Math.floor((sx - this._offX) / this._tw);
      const ar = Math.floor((sy - this._offY) / this._th);
      if (SOLID_INT.has(intTileAt(this._rooms, ac, ar))) return false;
    }
    return true;
  }

  _buildFSM() {
    const self = this;
    this.fsm = new FSM({

      IDLE: {
        onEnter() {
          self.idleTimer  = 2 + Math.random();
          self._scanDir   = Math.random() < 0.5 ? 1 : -1;
          self._scanSpeed = (0.4 + Math.random() * 0.5) * Math.PI;
        },
        onUpdate(e, player, dt) {
          self.idleTimer -= dt;
          self.angle += self._scanDir * self._scanSpeed * dt;
          if (self.idleTimer <= 0) self.fsm.transition('PATROL');
          if (player && self.inCone(player.x, player.y)) self.fsm.transition('CHASE');
        },
      },

      PATROL: {
        onUpdate(e, player, dt) {
          if (self.patrolPoints.length > 0) {
            const pt      = self.patrolPoints[self.ppIdx];
            const arrived = self._moveIntCollide(pt.x, pt.y, self.patrolSpeed, dt);
            if (arrived) {
              self.ppIdx = (self.ppIdx + 1) % self.patrolPoints.length;
              self.fsm.transition('IDLE');
            }
          }
          if (player && self.inCone(player.x, player.y)) self.fsm.transition('CHASE');
        },
      },

      CHASE: {
        onEnter() { self._path = null; self._pathTimer = 0; },
        onUpdate(e, player, dt) {
          if (!player) { self.fsm.transition('PATROL'); return; }
          self._pathTimer -= dt;
          if (self._pathTimer <= 0 && self._rooms) {
            self._pathTimer = 0.35;
            const sc = Math.floor((self.x   - self._offX) / self._tw);
            const sr = Math.floor((self.y   - self._offY) / self._th);
            const gc = Math.floor((player.x - self._offX) / self._tw);
            const gr = Math.floor((player.y - self._offY) / self._th);
            self._path = bfsPathInt(self._rooms, sc, sr, gc, gr);
          }
          if (self._path && self._path.length > 1) {
            const [nc, nr] = self._path[1];
            const tx = self._offX + (nc + 0.5) * self._tw;
            const ty = self._offY + (nr + 0.5) * self._th;
            self._moveIntCollide(tx, ty, self.chaseSpeed, dt);
            if (Math.hypot(self.x - tx, self.y - ty) < self._tw * 0.55) self._path.shift();
          } else {
            self._moveIntCollide(player.x, player.y, self.chaseSpeed, dt);
          }
          // Give-up handled centrally by noSightTimer in update-interior.js
        },
      },

    }, 'IDLE');
  }

  update(player, dt) { this.fsm.update(this, player, dt); }
}
