// Input: click or tap either panel to claim a difference; arrow keys move a
// reticle and Enter claims; H asks for a hint, R starts a new firing.

export const PANEL_LEFT_X = 24;
export const PANEL_RIGHT_X = 656;
export const PANEL_Y = 92;

export function toPanelLocal(clientX, clientY, rect, canvasW, canvasH) {
  const x = ((clientX - rect.left) / rect.width) * canvasW;
  const y = ((clientY - rect.top) / rect.height) * canvasH;
  if (y < PANEL_Y || y > PANEL_Y + 548) return null;
  if (x >= PANEL_LEFT_X && x < PANEL_LEFT_X + 600) {
    return { panel: 0, x: x - PANEL_LEFT_X, y: y - PANEL_Y };
  }
  if (x >= PANEL_RIGHT_X && x < PANEL_RIGHT_X + 600) {
    return { panel: 1, x: x - PANEL_RIGHT_X, y: y - PANEL_Y };
  }
  return null;
}

export function nearestDifference(local, differences, found, radius = 46) {
  let best = null;
  let bestDist = radius;
  for (const d of differences) {
    if (found.includes(d.id)) continue;
    const dist = Math.hypot(d.x - local.x, d.y - local.y);
    if (dist < bestDist) {
      best = d;
      bestDist = dist;
    }
  }
  return best;
}

export function bindInput(canvas, handlers) {
  canvas.addEventListener('pointerdown', (ev) => {
    const local = toPanelLocal(ev.clientX, ev.clientY, canvas.getBoundingClientRect(), canvas.width, canvas.height);
    if (local) handlers.onClaim(local);
  });
  window.addEventListener('keydown', (ev) => {
    if (ev.key === 'h' || ev.key === 'H') handlers.onHint();
    else if (ev.key === 'r' || ev.key === 'R') handlers.onReset();
    else if (ev.key.startsWith('Arrow')) {
      ev.preventDefault();
      handlers.onReticle(ev.key);
    } else if (ev.key === 'Enter') handlers.onReticleClaim();
  });
}
