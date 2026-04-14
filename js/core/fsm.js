'use strict';

/**
 * Finite State Machine — reusable module for all NPC types.
 *
 * Each state is an object with optional lifecycle hooks:
 *   { onEnter(), onUpdate(entity, player, dt), onExit() }
 *
 * Usage:
 *   const fsm = new FSM({ IDLE: { onEnter, onUpdate, onExit }, PATROL: {...} }, 'IDLE');
 *   fsm.transition('PATROL');  // change state
 *   fsm.update(entity, player, dt); // tick current state
 */
class FSM {
  /**
   * @param {Object.<string, {onEnter?: Function, onUpdate?: Function, onExit?: Function}>} states
   * @param {string} initialState
   */
  constructor(states, initialState) {
    this.states  = states;
    this.current = initialState;
    this.states[this.current]?.onEnter?.();
  }

  /**
   * Transition to a new state.
   * Calls onExit on current, then onEnter on next.
   * No-ops if newState === current or state doesn't exist.
   * @param {string} newState
   */
  transition(newState) {
    if (!this.states[newState] || newState === this.current) return;
    this.states[this.current]?.onExit?.();
    this.current = newState;
    this.states[this.current]?.onEnter?.();
  }

  /**
   * Tick the current state's onUpdate logic.
   * @param {Entity} entity  - the NPC this FSM belongs to
   * @param {Player} player  - reference to the player (may be null)
   * @param {number} dt      - delta time in seconds
   * @param {any}    extra   - optional extra data passed through to onUpdate
   */
  update(entity, player, dt, extra) {
    this.states[this.current]?.onUpdate?.(entity, player, dt, extra);
  }

  /** @returns {string} current state name */
  getState() { return this.current; }
}
