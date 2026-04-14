'use strict';

// ─── Scene switching ──────────────────────────────────────────────────────────
function switchScene(name) {
  Game.prevScene = Game.scene;
  Game.scene     = name;
  Game.renderer.bgDirty = true;

  const p = Game.player;

  if (name === 'exterior') {
    Game.renderer.resizeBg(EXT_COLS * Game.ext.tileW, EXT_ROWS * Game.ext.tileH);
    Game.ui.hideScreen();
    Game.ui.showHUD();
    Game.ui.updateKeys(Game.ext.keysCollected);
    Game.ui.updateDiamond(Game.diamond.collected);
    if (p) {
      p.setTileSize(Game.ext.tileW);
      p.x = (EXT_ENTRANCE.col + 0.5) * Game.ext.tileW;
      p.y = (EXT_ENTRANCE.row + 1.5) * Game.ext.tileH;
      p.isMasked = false;
      Game.ui.updateMask(false);
    }
  }

  if (name === 'interior') {
    const intW = INT_ROOM_COLS * INT_ROOMS_X * Game.int.tileW;
    const intH = INT_ROOM_ROWS * INT_ROOMS_Y * Game.int.tileH;
    Game.renderer.resizeBg(intW, intH);
    Game.ui.hideScreen();
    Game.ui.showHUD();
    Game.ui.updateKeys(Game.ext.keysCollected);
    Game.ui.updateDiamond(Game.diamond.collected);
    const { tileW, tileH, offX, offY } = Game.int;
    if (p) {
      p.setTileSize(tileW);
      p.x = offX + (0 * INT_ROOM_COLS + 4 + 0.5) * tileW;
      p.y = offY + (0 * INT_ROOM_ROWS + 2 + 0.5) * tileH;
      p.isMasked = true;
      Game.ui.updateMask(true);
    }
    Game.ui.showInteriorHint();
    setTimeout(() => {
      if (Game.scene === 'interior') Game.ui.hideScreen();
    }, 3000);
  }

  if (name === 'paused') {
    Game.ui.showPause();
  }

  if (name === 'gameover') {
    Game.ui.updateChaseBar('hidden', 0, 0);
    Game.ui.hideHUD();
    Game.audio.stopAll();
    Game.audio.playLose();
    const reason = Game.prevScene === 'exterior'
      ? 'The police caught you outside.'
      : 'A guard got you inside the museum.';
    Game.ui.showGameOver(reason);
  }

  if (name === 'win') {
    Game.ui.hideHUD();
    Game.audio.stopAll();
    Game.audio.playWin();
    Game.ui.showWin();
  }
}

function pauseGame() {
  if (Game.scene !== 'exterior' && Game.scene !== 'interior') return;
  Game.prevScene = Game.scene;
  Game.scene     = 'paused';
  Game.ui.showPause();
}

function resumeGame() {
  if (Game.scene !== 'paused') return;
  Game.scene = Game.prevScene;
  Game.ui.hideScreen();
}
