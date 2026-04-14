# The Museum Heist: Midnight Diamond

A browser-based top-down noir stealth game built with vanilla JavaScript, HTML5 Canvas, and Web Audio API.

---

## Gameplay

You are a professional thief. Infiltrate the museum, steal the legendary **Blue Diamond**, and escape before the police catch you.

### How to Play

| Input | Action |
|---|---|
| WASD / Arrow Keys | Move |
| Mouse | Face direction |
| Space / Right Click | Toggle mask |
| Hold Left Click | Sprint (makes noise — attracts guards) |
| ESC | Pause |

### Phases

1. **Exterior** — Navigate to the museum entrance. Put on your mask near the blinking **✕** on the museum wall. Avoid citizens — if they see you masked, they call the police after 5 seconds.
2. **Interior** — Navigate 8 rooms avoiding guard **light cones**. Reach the last room to steal the **◆ Diamond**.
3. **Escape** — After the alarm triggers, all guards chase you. Return to the **▲ EXIT**, get back outside, and reach the **ESCAPE ZONE** at the bottom of the map.

---

## Events Implemented (12 total)

| # | Event | Purpose |
|---|---|---|
| 1 | `load` | Initialize canvas, sprites, audio, show main menu |
| 2 | `keydown` | WASD movement, Space = mask toggle, ESC = pause |
| 3 | `keyup` | Stop movement / end sprint |
| 4 | `mousemove` | Player faces cursor direction |
| 5 | `mousedown` | Begin sprint (LMB hold) |
| 6 | `mouseup` | End sprint |
| 7 | `contextmenu` | Right-click = mask toggle (preventDefault) |
| 8 | `click` | UI buttons (START, RESUME, RESTART) |
| 9 | `resize` | Responsive canvas — recalculates tile sizes |
| 10 | `blur` | Auto-pause when window loses focus |
| 11 | `visibilitychange` | Suspend audio on tab switch |
| 12 | Custom `alarm` | Diamond stolen → all guards enter CHASE |

---

## FSM — Finite State Machine

All NPC types share the same reusable `FSM` class (`js/fsm.js`).

### State Diagram

![FSM Diagram](fsm-diagram.svg)

### Transition Table

| Current State | NPC Type | Condition | Next State | Action |
|---|---|---|---|---|
| IDLE | All | `idleTimer <= 0` | PATROL | Pick next waypoint |
| PATROL | All | Waypoint reached | IDLE | Reset idle timer |
| PATROL | Citizen | `dist(player) < 3t AND player.isMasked` | ALERT | Show `!` icon, start 5s countdown |
| PATROL | Guard | Player enters light cone | CHASE | Target player |
| IDLE | Guard | Player enters light cone | CHASE | Target player |
| ALERT | Citizen | `!player.isMasked OR dist > 5.5t` | PATROL | Resume patrol |
| ALERT | Citizen | `timer <= 0` | — | Dispatch police (custom event) |
| CHASE | Guard | `dist(player) > 6t AND !inCone` | PATROL | Resume patrol |
| CHASE | Police | `!player.isMasked AND dist > 8t` | RETREAT | Return to spawn |
| RETREAT | Police | Arrived at spawn | IDLE | Stand by |
| RETREAT | Police | `player.isMasked AND dist < 6t` | CHASE | Re-engage |

`t` = tile size &nbsp; | &nbsp; `inCone` = player inside guard's light cone FOV

### NPC State Matrix

| State | Citizens | Guards | Police |
|---|---|---|---|
| IDLE | ✓ | ✓ | ✓ |
| PATROL | ✓ | ✓ | ✓ (→CHASE immediately) |
| ALERT | ✓ | — | ✓ (standing by) |
| CHASE | — | ✓ | ✓ |
| RETREAT | — | — | ✓ |

---

## Bot AI Behavior

### Citizens (5 NPCs — exterior)
Patrol sidewalk routes. If they spot the **masked** player within 3 tiles, they stop and show `!`. After 5 seconds they dispatch 3 police officers. If the player removes the mask or moves away, citizens resume patrol.

### Museum Guards (8 NPCs — interior)
Each guard has a **directional light cone** (90° FOV, 3.5 tile range). If the player enters the cone, the guard immediately chases. Guards in the diamond room have an extended 120° / 4.8-tile cone. Guards return to patrol if the player escapes their range and cone.

### Police Officers (3 NPCs — exterior, spawned on alert)
Sprint from the police station directly toward the player. If the player removes the mask and retreats 8+ tiles, police retreat to spawn. They re-engage if the player masks again nearby. Catching the player = **Game Over**.

---

## File Structure

```
MuseumHeist/
├── index.html          # HTML shell + HUD DOM + script loading
├── README.md
├── fsm-diagram.svg     # FSM state diagram
├── assets/
│   ├── images/         # Place sprite PNGs here
│   └── sounds/         # (empty — Web Audio API used)
├── css/
│   └── style.css       # Canvas, HUD, menu, button styles
└── js/
    ├── fsm.js          # Reusable FSM class
    ├── map.js          # Tile data, room templates, collision detection
    ├── audio.js        # Web Audio API procedural sounds
    ├── entity.js       # Entity base class + Player
    ├── enemy.js        # Citizen, Guard, Police (all use FSM)
    ├── renderer.js     # Canvas drawing: tiles, sprites, light cones, noir overlay
    ├── ui.js           # DOM screens (menu, HUD, pause, game over, win)
    └── main.js         # Game loop, SceneManager, all 12 events
```

---

## Technologies

- **HTML5 Canvas API** — tile map rendering, entity drawing, light cone effects, noir darkness overlay
- **Vanilla JavaScript ES6+** — classes, arrow functions, const/let, destructuring, custom events
- **Web Audio API** — procedural sound synthesis (no audio files required)
- **CSS3** — noir UI styling, HUD layout, screen transitions

---

## Sprite Fallback

The game includes a **sprite fallback system**: if image files are missing from `assets/images/`, entities render as labelled coloured rectangles. To activate full graphics, place the following files in `assets/images/`:

| File | Entity |
|---|---|
| `player_civil.png` | Player — civilian outfit |
| `player_robber.png` | Player — masked robber |
| `citizen_a.png` | Citizen type A |
| `citizen_b.png` | Citizen type B |
| `guard.png` | Museum guard |
| `police.png` | Police officer |

---

## Play

Open `index.html` in any modern browser. No build step required.

For GitHub Pages deployment: push the repository root (containing `index.html`) and enable Pages from the main branch.
