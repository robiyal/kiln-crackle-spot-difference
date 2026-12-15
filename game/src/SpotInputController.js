// SpotInputController: mouse and keyboard hunting. A click on either vessel tests
// the same vessel-space point, arrow keys move a gold reticle for keyboard play,
// Enter marks the reticle point, H asks for a hint and R shelves a fresh firing.

export class SpotInputController {
  constructor(canvas, layout, handlers) {
    this.canvas = canvas;
    this.layout = layout;
    this.handlers = handlers;
    this.reticle = { side: 'right', u: 0.5, v: 0.5, visible: false };
    this.pointer = null;
    canvas.addEventListener('pointerdown', (event) => this.onPointerDown(event));
    canvas.addEventListener('pointermove', (event) => this.onPointerMove(event));
    window.addEventListener('keydown', (event) => this.onKeyDown(event));
  }

  canvasPoint(event) {
    const rect = this.canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * this.layout.width,
      y: ((event.clientY - rect.top) / rect.height) * this.layout.height,
    };
  }

  vesselSpaceAt(point) {
    for (const side of ['left', 'right']) {
      const box = side === 'left' ? this.layout.leftBox : this.layout.rightBox;
      if (point.x >= box.x && point.x <= box.x + box.w && point.y >= box.y - 16 && point.y <= box.y + box.h) {
        return { side, u: (point.x - box.x) / box.w, v: (point.y - box.y) / box.h };
      }
    }
    return null;
  }

  onPointerDown(event) {
    const spot = this.vesselSpaceAt(this.canvasPoint(event));
    if (spot) this.handlers.onMark(spot);
  }

  onPointerMove(event) {
    this.pointer = this.canvasPoint(event);
  }

  onKeyDown(event) {
    const step = event.shiftKey ? 0.012 : 0.035;
    const key = event.key.toLowerCase();
    if (key === 'arrowleft' || key === 'a') this.moveReticle(-step, 0);
    else if (key === 'arrowright' || key === 'd') this.moveReticle(step, 0);
    else if (key === 'arrowup' || key === 'w') this.moveReticle(0, -step);
    else if (key === 'arrowdown' || key === 's') this.moveReticle(0, step);
    else if (key === 'tab') {
      event.preventDefault();
      this.reticle.side = this.reticle.side === 'left' ? 'right' : 'left';
      this.reticle.visible = true;
    } else if (key === 'enter' || key === ' ') {
      event.preventDefault();
      this.reticle.visible = true;
      this.handlers.onMark({ side: this.reticle.side, u: this.reticle.u, v: this.reticle.v });
    } else if (key === 'h') this.handlers.onHint();
    else if (key === 'r') this.handlers.onRestart();
    else if (key === 'p') this.handlers.onPause();
  }

  moveReticle(du, dv) {
    this.reticle.visible = true;
    this.reticle.u = Math.min(0.98, Math.max(0.02, this.reticle.u + du));
    this.reticle.v = Math.min(0.98, Math.max(0.02, this.reticle.v + dv));
  }

  showReticleAt(side, u, v) {
    this.reticle = { side, u, v, visible: true };
  }
}

export function paintReticle(ctx, reticle, layout, nowMs) {
  if (!reticle.visible) return;
  const box = reticle.side === 'left' ? layout.leftBox : layout.rightBox;
  const x = box.x + reticle.u * box.w;
  const y = box.y + reticle.v * box.h;
  const pulse = 1 + 0.08 * Math.sin(nowMs / 180);
  ctx.save();
  ctx.strokeStyle = '#ffe9a8';
  ctx.lineWidth = 4;
  ctx.shadowColor = 'rgba(255,180,40,0.9)';
  ctx.shadowBlur = 10;
  ctx.beginPath();
  ctx.arc(x, y, 26 * pulse, 0, Math.PI * 2);
  ctx.stroke();
  ctx.shadowBlur = 0;
  for (const [dx, dy] of [[0, -38], [0, 38], [-38, 0], [38, 0]]) {
    ctx.beginPath();
    ctx.moveTo(x + dx * 0.72, y + dy * 0.72);
    ctx.lineTo(x + dx, y + dy);
    ctx.stroke();
  }
  ctx.fillStyle = '#ffe9a8';
  ctx.beginPath();
  ctx.arc(x, y, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}
