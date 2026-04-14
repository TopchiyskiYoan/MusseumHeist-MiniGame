'use strict';

/**
 * AlertNPC — shared base for Citizen and GrassNPC.
 * Both have identical IDLE → PATROL → ALERT FSM logic.
 * Subclasses differ only in: speed, size ratio, idle timer range, and BFS solid set.
 *
 * Constructor params beyond (x,y,tileW,tileH,waypointsTC):
 *   sizeRatio  — bounding box = tileW * sizeRatio
 *   idleMin    — minimum idle time (seconds)
 *   idleAdd    — random extra added to idleMin (Math.random() * idleAdd)
 *   solidSet   — Set of solid tile IDs for BFS pathfinding
 */
class AlertNPC extends Entity {
  constructor(x, y, tileW, tileH, waypointsTC, sizeRatio, idleMin, idleAdd, solidSet) {
    super(x, y, tileW * sizeRatio, tileH * sizeRatio);
    this.tileW       = tileW;
    this.tileH       = tileH;
    this.waypointsTC = waypointsTC;
    this.wpIdx       = 0;
    this.idleTimer   = 0;
    this.alertTimer  = 0;
    this.alertFired  = false; // prevents re-dispatching police
    this.alertIcon   = false; // show "!" above head
    this.spriteA     = null;
    this.spriteB     = null;
    this.spriteType  = Math.random() < 0.5 ? 'A' : 'B';
    this._path       = null;
    this._pathTimer  = 0;
    this._sizeRatio  = sizeRatio;
    this._idleMin    = idleMin;
    this._idleAdd    = idleAdd;
    this._solidSet   = solidSet;
    this._buildFSM();
  }

  setTileSize(tw, th) {
    this.tileW = tw;
    this.tileH = th;
    this.w = tw * this._sizeRatio;
    this.h = th * this._sizeRatio;
  }

  _waypointPx(idx) {
    const wp = this.waypointsTC[idx % this.waypointsTC.length];
    return { x: (wp.c + 0.5) * this.tileW, y: (wp.r + 0.5) * this.tileH };
  }

  _buildFSM() {
    const self = this;
    this.fsm = new FSM({

      IDLE: {
        onEnter() {
          self.idleTimer = self._idleMin + Math.random() * self._idleAdd;
        },
        onUpdate(e, player, dt) {
          self.idleTimer -= dt;
          if (self.idleTimer <= 0) self.fsm.transition('PATROL');
          if (player && player.isMasked && self.distTo(player) < self.tileW * 3)
            self.fsm.transition('ALERT');
        },
      },

      PATROL: {
        onEnter() { self._path = null; self._pathTimer = 0; },
        onUpdate(e, player, dt) {
          const wp  = self._waypointPx(self.wpIdx);
          const gwc = Math.floor(wp.x / self.tileW);
          const gwr = Math.floor(wp.y / self.tileH);

          self._pathTimer -= dt;
          if (self._pathTimer <= 0) {
            self._pathTimer = 0.5;
            const sc = Math.floor(self.x / self.tileW);
            const sr = Math.floor(self.y / self.tileH);
            self._path = bfsPathExt(sc, sr, gwc, gwr, self._solidSet);
          }

          let arrived = false;
          if (self._path && self._path.length > 1) {
            const [nc, nr] = self._path[1];
            const tx = (nc + 0.5) * self.tileW;
            const ty = (nr + 0.5) * self.tileH;
            arrived = moveToward(self, tx, ty, self.speed, dt);
            if (arrived) self._path.shift();
            if (Math.hypot(self.x - wp.x, self.y - wp.y) < self.tileW * 0.7) arrived = true;
          } else {
            arrived = moveToward(self, wp.x, wp.y, self.speed, dt);
          }

          if (arrived) {
            self.wpIdx = (self.wpIdx + 1) % self.waypointsTC.length;
            self._path = null;
            self.fsm.transition('IDLE');
          }
          if (player && player.isMasked && self.distTo(player) < self.tileW * 3)
            self.fsm.transition('ALERT');
        },
      },

      ALERT: {
        onEnter() { self.alertTimer = 3.0; self.alertIcon = true; },
        onExit()  { self.alertIcon = false; },
        onUpdate(e, player, dt) {
          if (!player || !player.isMasked || self.distTo(player) > self.tileW * 5.5) {
            self.fsm.transition('PATROL');
            return;
          }
          self.alertTimer -= dt;
          if (self.alertTimer <= 0) {
            if (!self.alertFired) {
              self.alertFired = true;
              window.dispatchEvent(new CustomEvent('citizenAlert', {
                detail: { x: player.x, y: player.y },
              }));
            }
            self.fsm.transition('PATROL');
          }
        },
      },

    }, 'IDLE');
  }

  update(player, dt) { this.fsm.update(this, player, dt); }

  get currentSprite() {
    return this.spriteType === 'A' ? this.spriteA : this.spriteB;
  }
}
