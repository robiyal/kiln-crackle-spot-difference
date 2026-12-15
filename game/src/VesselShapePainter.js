// Porcelain vessel shapes for the dense kiln workshop: vases, jars, bowls,
// teapots and cups in celadon, cobalt, amber, ivory, coral and jade glazes.

export const GLAZES = ['#7fc8a9', '#3f6fb5', '#e0a458', '#f2ead8', '#d96f5a', '#4f9d8f', '#8a6fc9', '#c94f6d'];

export function roundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function paintVase(ctx, x, y, w, h, color, motif = 0) {
  const cx = x + w / 2;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(cx - w * 0.22, y);
  ctx.bezierCurveTo(cx - w * 0.52, y + h * 0.22, cx - w * 0.5, y + h * 0.72, cx - w * 0.34, y + h);
  ctx.lineTo(cx + w * 0.34, y + h);
  ctx.bezierCurveTo(cx + w * 0.5, y + h * 0.72, cx + w * 0.52, y + h * 0.22, cx + w * 0.22, y);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = 'rgba(40,18,6,0.85)';
  ctx.stroke();
  ctx.clip();
  ctx.fillStyle = 'rgba(255,255,255,0.28)';
  ctx.fillRect(cx - w * 0.34, y, w * 0.16, h);
  ctx.strokeStyle = 'rgba(255,255,255,0.75)';
  ctx.lineWidth = 3;
  if (motif % 3 === 0) {
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.arc(cx, y + h * (0.38 + i * 0.2), w * 0.13, 0, Math.PI * 2);
      ctx.stroke();
    }
  } else if (motif % 3 === 1) {
    ctx.beginPath();
    for (let i = 0; i <= 4; i++) {
      const px = x + (w / 4) * i;
      const py = y + h * 0.55 + (i % 2 ? -8 : 8);
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.moveTo(cx - w * 0.3, y + h * 0.72);
    ctx.quadraticCurveTo(cx, y + h * 0.42, cx + w * 0.3, y + h * 0.72);
    ctx.stroke();
  }
  ctx.restore();
  ctx.fillStyle = '#2a1408';
  ctx.beginPath();
  ctx.ellipse(cx, y + 2, w * 0.22, 5, 0, 0, Math.PI * 2);
  ctx.fill();
}

export function paintJar(ctx, x, y, w, h, color, lid = true) {
  ctx.save();
  roundedRect(ctx, x, y + h * 0.18, w, h * 0.82, w * 0.28);
  ctx.fillStyle = color;
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = 'rgba(40,18,6,0.85)';
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.3)';
  ctx.fillRect(x + w * 0.16, y + h * 0.24, w * 0.14, h * 0.66);
  if (lid) {
    ctx.fillStyle = '#8a4b21';
    ctx.beginPath();
    ctx.ellipse(x + w / 2, y + h * 0.18, w * 0.42, h * 0.14, 0, Math.PI, 0);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x + w / 2, y + h * 0.05, 5, 0, Math.PI * 2);
    ctx.fillStyle = '#f5b921';
    ctx.fill();
  } else {
    ctx.fillStyle = '#241005';
    ctx.beginPath();
    ctx.ellipse(x + w / 2, y + h * 0.2, w * 0.36, h * 0.09, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function paintBowl(ctx, x, y, w, color) {
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.quadraticCurveTo(x + w / 2, y + w * 0.62, x + w, y);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = 'rgba(40,18,6,0.85)';
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  ctx.beginPath();
  ctx.ellipse(x + w / 2, y, w / 2, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function paintTeapot(ctx, x, y, s, color) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.strokeStyle = 'rgba(40,18,6,0.85)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(x, y, s * 0.52, s * 0.4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x + s * 0.42, y - s * 0.1);
  ctx.lineTo(x + s * 0.85, y - s * 0.42);
  ctx.lineTo(x + s * 0.5, y + s * 0.16);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x - s * 0.58, y, s * 0.3, Math.PI * 0.55, Math.PI * 1.5);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x, y - s * 0.46, s * 0.14, Math.PI, 0);
  ctx.fillStyle = '#8a4b21';
  ctx.fill();
  ctx.restore();
}

export function paintCup(ctx, x, y, w, color) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.strokeStyle = 'rgba(40,18,6,0.8)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + 4, y + w * 0.72);
  ctx.lineTo(x + w - 4, y + w * 0.72);
  ctx.lineTo(x + w, y);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x + w + 3, y + w * 0.34, w * 0.24, -Math.PI / 2, Math.PI / 2);
  ctx.stroke();
  ctx.restore();
}
