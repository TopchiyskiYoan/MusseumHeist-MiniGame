'use strict';

// ─── Init ─────────────────────────────────────────────────────────────────────
function init() {
  Game.canvas   = document.getElementById('canvas');
  Game.renderer = new Renderer(Game.canvas);
  Game.ui       = new UI();
  Game.audio    = new AudioSystem();

  // Character sprites
  loadSprite('civil',    'assets/images/playerCivil.png');
  loadSprite('robber',   'assets/images/playerRobber.png');
  loadSprite('citizenA', 'assets/images/citizenTypeA.png');
  loadSprite('citizenB', 'assets/images/citizenTypeB.png');
  loadSprite('guard',    'assets/images/guard.png');
  loadSprite('police',   'assets/images/policeman.png');

  // Tile / environment sprites
  loadSprite('tileGrass',      'assets/images/grass.png');
  loadSprite('tileSidewalk',   'assets/images/pavement.png');
  loadSprite('tileMuseumWall', 'assets/images/outherWall.png');
  loadSprite('borderWall',     'assets/images/outherWall3.png');
  loadSprite('tilePoliceHouse','assets/images/policeStation.png');
  loadSprite('tileFloor',      'assets/images/floor.png');
  loadSprite('tileInnerWall',  'assets/images/insideWall.png');
  loadSprite('tilePedestal',   'assets/images/pedestal.png');
  loadSprite('diamond',        'assets/images/diamond.png');
  loadSprite('mask',           'assets/images/maskButton.png');
  loadSprite('bench',          'assets/images/bench.png');
  loadSprite('plant',          'assets/images/plant.png');
  loadSprite('bin',            'assets/images/bin.png');
  loadSprite('statue',         'assets/images/statue.png');
  loadSprite('key',            'assets/images/key.png');

  resize();
  Game.ui.showMainMenu();
  bindEvents();
  requestAnimationFrame(gameLoop);
}

// ─── Game loop ────────────────────────────────────────────────────────────────
function gameLoop(timestamp) {
  const dt = Math.min((timestamp - Game.lastTime) / 1000, 0.05);
  Game.lastTime = timestamp;

  const active = Game.scene === 'exterior' || Game.scene === 'interior';
  if (active) {
    if (Game.scene === 'exterior') updateExterior(dt);
    else                           updateInterior(dt);
  }

  render();
  Game.interactPressed = false; // consume after each frame
  requestAnimationFrame(gameLoop);
}

// ─── Bootstrap ────────────────────────────────────────────────────────────────
window.addEventListener('load', init);
