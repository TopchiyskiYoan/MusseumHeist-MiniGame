'use strict';

// ─── UI: screen overlays (prototype extension) ────────────────────────────────

UI.prototype.showMainMenu = function () {
  this.showScreen(`
    <div class="screen">
      <h1>THE MUSEUM<br>HEIST</h1>
      <p class="subtitle">MIDNIGHT DIAMOND</p>
      <hr class="divider">
      <p>
        You are a professional thief.<br>
        Infiltrate the museum, steal the legendary
        <em style="color:#3498db">Blue Diamond</em>,<br>
        and escape before the police catch you.
      </p>
      <div class="controls-grid">
        <span class="key">WASD / Arrows</span><span class="desc">Move</span>
        <span class="key">Mouse</span><span class="desc">Face direction</span>
        <span class="key">M / RMB</span><span class="desc">Toggle mask</span>
        <span class="key">Hold Shift</span><span class="desc">Sprint (makes noise)</span>
        <span class="key">E</span><span class="desc">Interact (enter / pick up)</span>
        <span class="key">ESC</span><span class="desc">Pause</span>
      </div>
      <hr class="divider">
      <p style="font-size:11px;color:#5d6d7e">
        Collect all 3 keys, then enter the museum masked ✕<br>
        Avoid guard light cones inside &nbsp;|&nbsp;
        Escape south after stealing the diamond
      </p>
      <button class="btn" id="btn-start">START HEIST</button>
    </div>
  `);
};

UI.prototype.showPause = function () {
  this.showScreen(`
    <div class="screen" style="padding:32px 48px">
      <h1 style="font-size:30px;letter-spacing:4px">PAUSED</h1>
      <p style="margin:18px 0;font-size:13px">
        The museum doesn't close.<br>
        The guards don't sleep.
      </p>
      <button class="btn" id="btn-resume">RESUME</button>
    </div>
  `);
};

UI.prototype.showGameOver = function (reason) {
  this.showScreen(`
    <div class="screen">
      <h1 style="color:#e74c3c;text-shadow:0 0 24px #e74c3c">BUSTED!</h1>
      <p style="margin:18px 0">
        ${reason || 'You were caught.'}
        <br>The diamond remains in the museum.
      </p>
      <button class="btn red" id="btn-restart">TRY AGAIN</button>
    </div>
  `);
};

UI.prototype.showWin = function () {
  this.showScreen(`
    <div class="screen">
      <h1 style="color:#2ecc71;text-shadow:0 0 24px #2ecc71">
        MISSION<br>ACCOMPLISHED!
      </h1>
      <p style="margin:18px 0">
        The <em style="color:#3498db">◆ Blue Diamond</em> is yours.<br>
        A perfect heist. No witnesses.
      </p>
      <button class="btn" id="btn-restart">PLAY AGAIN</button>
    </div>
  `);
};

/** Non-blocking interior hint toast (auto-dismisses after 3s). */
UI.prototype.showInteriorHint = function () {
  this.showScreen(`
    <div style="
      position:absolute;bottom:70px;left:50%;transform:translateX(-50%);
      background:rgba(5,5,18,0.92);border:1px solid #1a1a4e;
      padding:14px 30px;text-align:center;min-width:320px;">
      <p style="color:#e67e22;font-size:12px;letter-spacing:2px;margin-bottom:6px">
        INSIDE THE MUSEUM
      </p>
      <p style="font-size:12px;color:#95a5a6">
        Avoid guard light cones &nbsp;|&nbsp;
        Find the <em style="color:#3498db">◆ Diamond</em> in the last room<br>
        Return to the <em style="color:#2ecc71">▲ EXIT</em> after stealing it
      </p>
    </div>
  `);
};
