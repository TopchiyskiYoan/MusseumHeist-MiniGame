'use strict';

// ─── Renderer: entity drawing (prototype extension) ───────────────────────────

/** Draw any entity. Sprite if loaded, otherwise coloured rect + label. */
Renderer.prototype._drawEntity = function (entity, colour, label, sprite) {
  const ctx = this.ctx;
  ctx.save();
  ctx.translate(entity.x, entity.y);
  ctx.rotate(entity.angle);

  if (sprite && sprite.complete && sprite.naturalWidth > 0) {
    ctx.drawImage(sprite, -entity.w / 2, -entity.h / 2, entity.w, entity.h);
  } else {
    ctx.fillStyle = colour;
    ctx.fillRect(-entity.w / 2, -entity.h / 2, entity.w, entity.h);
    ctx.fillStyle = 'rgba(0,0,0,0.4)';
    ctx.beginPath();
    ctx.moveTo(entity.w / 2, 0);
    ctx.lineTo(entity.w * 0.1, -entity.h * 0.28);
    ctx.lineTo(entity.w * 0.1,  entity.h * 0.28);
    ctx.closePath();
    ctx.fill();
    if (label) {
      ctx.fillStyle    = 'rgba(255,255,255,0.85)';
      ctx.font         = `bold ${Math.max(8, entity.h * 0.38)}px Courier New`;
      ctx.textAlign    = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, -entity.w * 0.15, 0);
    }
  }
  ctx.restore();
};

/** Draw the player (with invincibility flash). */
Renderer.prototype.drawPlayer = function (player) {
  if (player.invincible && Math.floor(player.flashTimer * 9) % 2 === 0) return;
  const colour = player.isMasked ? '#2c3e50' : '#2980b9';
  const label  = player.isMasked ? 'R' : 'C';
  this._drawEntity(player, colour, label, player.currentSprite);

  const ctx = this.ctx;
  ctx.save();
  ctx.fillStyle = '#3498db';
  ctx.beginPath();
  ctx.arc(
    player.x + Math.cos(player.angle) * player.w * 0.62,
    player.y + Math.sin(player.angle) * player.h * 0.62,
    3, 0, Math.PI * 2
  );
  ctx.fill();
  ctx.restore();
};

/** Draw a citizen NPC (and alert icon/bar if alerting). */
Renderer.prototype.drawCitizen = function (citizen) {
  const alerting = citizen.fsm.getState() === 'ALERT';
  const colour   = alerting ? '#d35400' : '#8e44ad';
  this._drawEntity(citizen, colour, citizen.spriteType, citizen.currentSprite);
  if (citizen.alertIcon) {
    this._drawAlertIcon(citizen);
    this._drawAlertBar(citizen.alertTimer, 3.0, citizen.x, citizen.y - citizen.h * 0.85);
  }
};

/** Draw a museum guard with light cone. */
Renderer.prototype.drawGuard = function (guard) {
  this._drawLightCone(guard);
  const chasing = guard.fsm.getState() === 'CHASE';
  const colour  = chasing ? '#c0392b' : '#d35400';
  this._drawEntity(guard, colour, 'G', guard.spriteGuard);
};

/** Draw a police officer (invisible while IDLE at station). */
Renderer.prototype.drawPolice = function (police) {
  const state  = police.fsm.getState();
  if (state === 'IDLE') return;
  const colour = state === 'RETREAT' ? '#27ae60' : '#e74c3c';
  this._drawEntity(police, colour, 'P', police.spritePolice);
};

/** Draw a citizen detection cone (exterior, shown when player is masked). */
Renderer.prototype.drawCitizenCone = function (citizen, tileW) {
  const ctx      = this.ctx;
  const len      = tileW * 3;
  const half     = Math.PI / 2.5;
  const alerting = citizen.fsm.getState() === 'ALERT';
  ctx.save();
  ctx.globalAlpha = alerting ? 0.28 : 0.10;
  ctx.beginPath();
  ctx.moveTo(citizen.x, citizen.y);
  ctx.arc(citizen.x, citizen.y, len, citizen.angle - half, citizen.angle + half);
  ctx.closePath();
  ctx.fillStyle = alerting ? '#e74c3c' : '#f39c12';
  ctx.fill();
  ctx.globalAlpha = alerting ? 0.55 : 0.22;
  ctx.strokeStyle = alerting ? '#c0392b' : '#e67e22';
  ctx.lineWidth   = 1;
  ctx.beginPath();
  ctx.moveTo(citizen.x, citizen.y);
  ctx.lineTo(citizen.x + Math.cos(citizen.angle - half) * len,
             citizen.y + Math.sin(citizen.angle - half) * len);
  ctx.moveTo(citizen.x, citizen.y);
  ctx.lineTo(citizen.x + Math.cos(citizen.angle + half) * len,
             citizen.y + Math.sin(citizen.angle + half) * len);
  ctx.stroke();
  ctx.restore();
};
