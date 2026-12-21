/* Shared, serialisable movement rules for the existing Roboterpost grids. */
(function () {
  'use strict';
  const FK = window.FK;
  const walkable = (q, p) => Number.isInteger(p) && p >= 0 && p < q.size * q.size && !q.obstacles.includes(p);
  function validQuestion(q) {
    if (!q || q.kind !== 'robot' || q.mode !== 'route' || !Number.isInteger(q.size) || q.size < 3 || q.size > 5 ||
        !Array.isArray(q.obstacles) || q.obstacles.length > q.size * q.size || new Set(q.obstacles).size !== q.obstacles.length ||
        !q.obstacles.every(p => Number.isInteger(p) && p >= 0 && p < q.size * q.size) || !walkable(q, q.start) || !walkable(q, q.goal) || q.start === q.goal) return false;
    if (q.collect !== undefined && (!walkable(q, q.collect) || q.collect === q.start || q.collect === q.goal)) return false;
    const seen = new Set([q.start]), queue = [q.start];
    for (let i = 0; i < queue.length; i++) {
      const p = queue[i];
      for (const [dx, dy] of [[0, -1], [-1, 0], [0, 1], [1, 0]]) {
        const x = p % q.size + dx, y = Math.floor(p / q.size) + dy, next = y * q.size + x;
        if (x < 0 || x >= q.size || y < 0 || y >= q.size || !walkable(q, next) || seen.has(next)) continue;
        seen.add(next); queue.push(next);
      }
    }
    return seen.has(q.goal) && (q.collect === undefined || seen.has(q.collect));
  }
  const initial = q => ({ position: q.start, history: [q.start], answered: false });
  function restore(q, saved) {
    if (!validQuestion(q) || !saved || !walkable(q, saved.position) || !Array.isArray(saved.history) ||
        !saved.history.length || saved.history.length > 64 || saved.history.at(-1) !== saved.position ||
        saved.answered !== (saved.position === q.goal)) return null;
    for (let i = 0; i < saved.history.length; i++) {
      const p = saved.history[i], before = saved.history[i - 1];
      if (!walkable(q, p) || (i && (before === q.goal || Math.abs(p % q.size - before % q.size) + Math.abs(Math.floor(p / q.size) - Math.floor(before / q.size)) !== 1))) return null;
    }
    return { position: saved.position, history: saved.history.slice(), answered: saved.answered };
  }
  function move(q, state, dx, dy) {
    if (!state || state.answered || !Number.isInteger(dx) || !Number.isInteger(dy) || Math.abs(dx) + Math.abs(dy) !== 1) return null;
    const x = state.position % q.size + dx, y = Math.floor(state.position / q.size) + dy, next = y * q.size + x;
    if (x < 0 || x >= q.size || y < 0 || y >= q.size || !walkable(q, next)) return null;
    return { position: next, history: state.history.concat(next).slice(-64), answered: next === q.goal };
  }
  function undo(q, state) {
    if (!state || state.answered || state.history.length < 2) return null;
    const history = state.history.slice(0, -1);
    return { position: history.at(-1), history, answered: false };
  }
  // Plan first, then Los! (owner, 21 Dec 2026): the whole plan is laid out as arrow cards and then walked.
  // A plan is a list of 'u' | 'd' | 'l' | 'r'. The walk stops at the first card that leads onto a rock or off the board.
  // It succeeds when the Reh ends on the forest, after it has picked up the acorn where the Aufgabe has one.
  const DIRECTIONS = { u: [0, -1], d: [0, 1], l: [-1, 0], r: [1, 0] };
  function run(q, plan) {
    const path = [q.start];
    let position = q.start, collected = q.collect === undefined, blocked = -1;
    for (let i = 0; i < plan.length; i++) {
      const step = DIRECTIONS[plan[i]];
      if (!step) { blocked = i; break; }
      const x = position % q.size + step[0], y = Math.floor(position / q.size) + step[1], next = y * q.size + x;
      if (x < 0 || x >= q.size || y < 0 || y >= q.size || !walkable(q, next)) { blocked = i; break; }
      position = next; path.push(next);
      if (next === q.collect) collected = true;
    }
    return { path, position, collected, blocked, solved: blocked < 0 && position === q.goal && collected };
  }
  // Fewest steps from the start (through the acorn, where there is one) to the forest; the level rule reads it.
  function shortest(q) {
    const distance = (from, to) => {
      const seen = new Map([[from, 0]]), queue = [from];
      for (let i = 0; i < queue.length; i++) {
        const p = queue[i];
        if (p === to) return seen.get(p);
        for (const [dx, dy] of Object.values(DIRECTIONS)) {
          const x = p % q.size + dx, y = Math.floor(p / q.size) + dy, next = y * q.size + x;
          if (x < 0 || x >= q.size || y < 0 || y >= q.size || !walkable(q, next) || seen.has(next)) continue;
          seen.set(next, seen.get(p) + 1); queue.push(next);
        }
      }
      return Infinity;
    };
    return q.collect === undefined ? distance(q.start, q.goal) : distance(q.start, q.collect) + distance(q.collect, q.goal);
  }
  const validPlan = plan => Array.isArray(plan) && plan.length <= 12 && plan.every(step => Object.hasOwn(DIRECTIONS, step));
  FK.routes = { validQuestion, initial, restore, move, undo, run, shortest, validPlan, DIRECTIONS };
})();
