// Kiln heat simulation: heat climbs while you search, a miss stokes it, a
// find vents it. At full heat the firing overfires and the combo is lost.

export function createHeatState() {
  return { heat: 18, overfired: false };
}

export function tickHeat(state, dt, searching) {
  if (state.overfired) return state;
  state.heat = Math.min(100, state.heat + dt * (searching ? 1.15 : 0.4));
  if (state.heat >= 100) state.overfired = true;
  return state;
}

export function stokeHeat(state) {
  state.heat = Math.min(100, state.heat + 9);
  if (state.heat >= 100) state.overfired = true;
  return state;
}

export function ventHeat(state) {
  state.heat = Math.max(6, state.heat - 4);
  return state;
}

export function heatGlow(heat) {
  return Math.max(0, (heat - 55) / 45);
}
