'use strict';

// ─── Renderer: effects & overlays (prototype extension) ──────────────────────

/** Wall-occluded light cone for a guard. */
Renderer.prototype._drawLightCone = function (guard) {
  const ctx     = this.ctx;
  const chasing = guard.fsm.getState() === 'CHASE';
  const fill    = chasing ? '#e74c3c' : '#f1c40f';
  const edge    = chasing ? '#c0392b' : '#f39c12';
  const NUM_RAYS = 24;
  const pts      = [];

  if (guard._rooms) {
    const step    = guard._tw * 0.35;
    const maxDist = guard.coneLength;
    for (let i = 0; i <= NUM_RAYS; i++) {
      const a   = (guard.angle - guard.coneAngle) + (2 * guard.coneAngle * i / NUM_RAYS);
      const cos = Math.cos(a);
      const sin = Math.sin(a);
      let   hit = maxDist;
      for (let dist = step; dist <= maxDist; dist += step) {
        const sx = guard.x + cos * dist;
        const sy = guard.y + sin * dist;
        const ac = Math.floor((sx - guard._offX) / guard._tw);
        const ar = Math.floor((sy - guard._offY) / guard._th);
        if (SOLID_INT.has(intTileAt(guard._rooms, ac, ar))) {
          hit = Math.max(0, dist - step);
          break;
        }
      }
      pts.push({ x: guard.x + cos * hit, y: guard.y + sin * hit });
    }
  } else {
    for (let i = 0; i <= NUM_RAYS; i++) {
      const a = (guard.angle - guard.coneAngle) + (2 * guard.coneAngle * i / NUM_RAYS);
      pts.push({ x: guard.x + Math.cos(a) * guard.coneLength,
                 y: guard.y + Math.sin(a) * guard.coneLength });
    }
  }

  ctx.save();
  ctx.globalAlpha = 0.18;
  ctx.fillStyle   = fill;
  ctx.beginPath();
  ctx.moveTo(guard.x, guard.y);
  pts.forEach(pt => ctx.lineTo(pt.x, pt.y));
  ctx.closePath();
  ctx.fill();
  ctx.globalAlpha = 0.40;
  ctx.strokeStyle = edge;
  ctx.lineWidth   = 1.5;
  ctx.beginPath();
  ctx.moveTo(guard.x, guard.y);
  ctx.lineTo(pts[0].x, pts[0].y);
  ctx.moveTo(guard.x, guard.y);
  ctx.lineTo(pts[pts.length - 1].x, pts[pts.length - 1].y);
  ctx.stroke();
  ctx.restore();
};

Renderer.prototype._drawAlertIcon = function (entity) {
  const ctx = this.ctx;
  ctx.save();
  ctx.fillStyle    = '#e74c3c';
  ctx.shadowColor  = '#e74c3c';
  ctx.shadowBlur   = 8;
  ctx.font         = `bold ${entity.h * 0.9}px Courier New`;
  ctx.textAlign    = 'center';
  ctx.textBaseline = 'bottom';
  ctx.fillText('!', entity.x, entity.y - entity.h * 0.55);
  ctx.restore();
};

Renderer.prototype._drawAlertBar = function (remaining, total, cx, topY) {
  const ctx = this.ctx;
  const bw = 48, bh = 5;
  ctx.save();
  ctx.fillStyle = '#333';
  ctx.fillRect(cx - bw / 2, topY, bw, bh);
  ctx.fillStyle = '#e74c3c';
  ctx.fillRect(cx - bw / 2, topY, bw * (remaining / total), bh);
  ctx.restore();
};

/**
 * Radial darkness gradient (noir atmosphere).
 * cx/cy are SCREEN pixel coordinates (player screen position, not world).
 */
Renderer.prototype.drawNoir = function (cx, cy, radius, alarmActive) {
  const ctx  = this.ctx;
  const w    = this.canvas.width;
  const h    = this.canvas.height;
  const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius);
  grad.addColorStop(0,    'rgba(0,0,0,0)');
  grad.addColorStop(0.55, 'rgba(0,0,0,0.25)');
  grad.addColorStop(1,    'rgba(0,0,0,0.88)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);
  if (alarmActive) {
    const flash = 0.07 + 0.05 * Math.sin(Date.now() / 140);
    ctx.fillStyle = `rgba(180,0,0,${flash.toFixed(3)})`;
    ctx.fillRect(0, 0, w, h);
  }
};

/** Pulsing exit arrow at room (0,0) north door. */
Renderer.prototype.drawExitMarker = function (x, y, ts) {
  const ctx   = this.ctx;
  const blink = Math.floor(Date.now() / 500) % 2 === 0;
  ctx.save();
  ctx.globalAlpha  = blink ? 0.9 : 0.45;
  ctx.fillStyle    = '#2ecc71';
  ctx.shadowColor  = '#2ecc71';
  ctx.shadowBlur   = 12;
  ctx.font         = `bold ${Math.floor(ts * 0.65)}px Courier New`;
  ctx.textAlign    = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('▲ EXIT', x, y);
  ctx.restore();
};

/** Blinking alarm banner across screen center. */
Renderer.prototype.drawAlarmBanner = function (show) {
  if (!show) return;
  if (Math.floor(Date.now() / 300) % 2 !== 0) return;
  const ctx = this.ctx;
  ctx.save();
  ctx.fillStyle    = 'rgba(180,0,0,0.75)';
  ctx.fillRect(0, this.canvas.height / 2 - 30, this.canvas.width, 60);
  ctx.fillStyle    = '#fff';
  ctx.font         = `bold ${Math.min(32, this.canvas.height * 0.05)}px Courier New`;
  ctx.textAlign    = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('⚠  ALARM — ESCAPE NOW!  ⚠', this.canvas.width / 2, this.canvas.height / 2);
  ctx.restore();
};

/** Pulsing diamond on the pedestal. */
Renderer.prototype.drawDiamond = function (x, y, size, alarmActive) {
  const ctx   = this.ctx;
  const pulse = 0.85 + 0.15 * Math.sin(Date.now() / 380);
  ctx.save();
  ctx.globalAlpha = pulse;
  ctx.shadowColor = alarmActive ? '#e74c3c' : '#3498db';
  ctx.shadowBlur  = alarmActive ? 28 : 14;
  const dSpr = Sprites['diamond'];
  if (dSpr && dSpr.complete && dSpr.naturalWidth > 0) {
    const half = size * 0.45;
    ctx.drawImage(dSpr, x - half, y - half, half * 2, half * 2);
  } else {
    ctx.fillStyle    = alarmActive ? '#e74c3c' : '#3498db';
    ctx.font         = `bold ${Math.floor(size * 0.75)}px Arial`;
    ctx.textAlign    = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('◆', x, y);
  }
  ctx.restore();
};

/** Pulsing "E" interact prompt circle above a world position. */
Renderer.prototype.drawInteractPrompt = function (x, y) {
  const ctx   = this.ctx;
  const pulse = 0.7 + 0.3 * Math.sin(Date.now() / 280);
  const r     = 14;
  ctx.save();
  ctx.globalAlpha = pulse;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(10,10,30,0.82)';
  ctx.fill();
  ctx.strokeStyle = '#f1c40f';
  ctx.lineWidth   = 2;
  ctx.stroke();
  ctx.fillStyle    = '#f1c40f';
  ctx.font         = 'bold 13px Courier New, monospace';
  ctx.textAlign    = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('E', x, y);
  ctx.restore();
};
