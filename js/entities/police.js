'use strict';

/**
 * Police officer — dispatched from station on citizenAlert.
 * FSM: ALERT (waiting) → CHASE → RETREAT → IDLE
 *   ALERT   → CHASE   : dispatched via fsm.transition('CHASE')
 *   CHASE   → RETREAT : far from player AND no citizen alerting
 *   RETREAT → IDLE    : arrived at spawn point
 *   RETREAT → CHASE   : player re-masks within 6 tiles
 */
class Police extends Entity {
  constructor(x, y, tileW, tileH, spawnX, spawnY) {
    super(x, y, tileW * 0.85, tileH * 0.85);
    this.tileW    = tileW;
    this.tileH    = tileH;
    this.spawnX   = spawnX;
    this.spawnY   = spawnY;
    this._spawnC  = Math.round(spawnX / tileW - 0.5);
    this._spawnR  = Math.round(spawnY / tileH - 0.5);
    this.spritePolice = null;
    this._buildFSM();
  }

  setTileSize(tw, th) {
    this.tileW  = tw;
    this.tileH  = th;
    this.w      = tw * 0.85;
    this.h      = th * 0.85;
    this.spawnX = (this._spawnC + 0.5) * tw;
    this.spawnY = (this._spawnR + 0.5) * th;
  }

  get chaseSpeed()   { return this.tileW * 2.8; }
  get retreatSpeed() { return this.tileW * 1.8; }

  /** Move toward (tx,ty) with exterior wall collision. Returns true when arrived. */
  _moveExtCollide(tx, ty, speed, dt) {
    const dx   = tx - this.x;
    const dy   = ty - this.y;
    const dist = Math.hypot(dx, dy);
    if (dist < 4) return true;
    this.angle = Math.atan2(dy, dx);
    const mx   = (dx / dist) * speed * dt;
    const my   = (dy / dist) * speed * dt;
    this.x += mx;
    if (this._hitsMuseum()) this.x -= mx;
    this.y += my;
    if (this._hitsMuseum()) this.y -= my;
    return false;
  }

  /** True if bounding box overlaps solid exterior tile (police ignore their own station). */
  _hitsMuseum() {
    const c0 = Math.floor(this.left / this.tileW);
    const r0 = Math.floor(this.top  / this.tileH);
    const c1 = Math.floor((this.left + this.w - 1) / this.tileW);
    const r1 = Math.floor((this.top  + this.h - 1) / this.tileH);
    for (let r = r0; r <= r1; r++)
      for (let c = c0; c <= c1; c++)
        if (SOLID_EXT_POLICE.has(extTileAt(c, r))) return true;
    return false;
  }

  _buildFSM() {
    const self = this;
    this.fsm = new FSM({

      ALERT:   { onUpdate() {} },  // waiting at station
      IDLE:    { onUpdate() {} },  // returned to spawn — done
      PATROL:  { onEnter() { self.fsm.transition('CHASE'); }, onUpdate() {} }, // 5-state req.

      CHASE: {
        onEnter() {
          self._minChaseTimer = 5.0;
          self._giveUpTimer   = 0;
          self._path          = null;
          self._pathTimer     = 0;
        },
        onUpdate(e, player, dt, citizens) {
          if (!player) return;
          self._pathTimer -= dt;
          if (self._pathTimer <= 0) {
            self._pathTimer = 0.4;
            const sc = Math.floor(self.x   / self.tileW);
            const sr = Math.floor(self.y   / self.tileH);
            const gc = Math.floor(player.x / self.tileW);
            const gr = Math.floor(player.y / self.tileH);
            self._path = bfsPathExt(sc, sr, gc, gr);
          }
          if (self._path && self._path.length > 1) {
            const [nc, nr] = self._path[1];
            const tx = (nc + 0.5) * self.tileW;
            const ty = (nr + 0.5) * self.tileH;
            self._moveExtCollide(tx, ty, self.chaseSpeed, dt);
            if (Math.hypot(self.x - tx, self.y - ty) < self.tileW * 0.55) self._path.shift();
          } else {
            self._moveExtCollide(player.x, player.y, self.chaseSpeed, dt);
          }
          self._minChaseTimer = Math.max(0, self._minChaseTimer - dt);
          if (self._minChaseTimer <= 0) {
            const tooFar = self.distTo(player) >= self.tileW * 8;
            const citizenAlerting = citizens && citizens.some(c => c.fsm.getState() === 'ALERT');
            if (tooFar && !citizenAlerting) {
              self._giveUpTimer += dt;
              if (self._giveUpTimer >= 3.0) self.fsm.transition('RETREAT');
            } else {
              self._giveUpTimer = 0;
            }
          }
        },
      },

      RETREAT: {
        onEnter() { self._path = null; self._pathTimer = 0; },
        onUpdate(e, player, dt) {
          self._pathTimer -= dt;
          if (self._pathTimer <= 0) {
            self._pathTimer = 0.6;
            const sc = Math.floor(self.x     / self.tileW);
            const sr = Math.floor(self.y     / self.tileH);
            const gc = Math.floor(self.spawnX / self.tileW);
            const gr = Math.floor(self.spawnY / self.tileH);
            self._path = bfsPathExt(sc, sr, gc, gr);
          }
          let arrived = false;
          if (self._path && self._path.length > 1) {
            const [nc, nr] = self._path[1];
            const tx = (nc + 0.5) * self.tileW;
            const ty = (nr + 0.5) * self.tileH;
            self._moveExtCollide(tx, ty, self.retreatSpeed, dt);
            if (Math.hypot(self.x - tx, self.y - ty) < self.tileW * 0.55) self._path.shift();
          } else {
            arrived = self._moveExtCollide(self.spawnX, self.spawnY, self.retreatSpeed, dt);
          }
          if (arrived || Math.hypot(self.x - self.spawnX, self.y - self.spawnY) < self.tileW) {
            self.fsm.transition('IDLE');
          }
          if (player && player.isMasked && self.distTo(player) < self.tileW * 6) {
            self.fsm.transition('CHASE');
          }
        },
      },

    }, 'ALERT');
  }

  update(player, dt, citizens) { this.fsm.update(this, player, dt, citizens); }
}
