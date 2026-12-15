// Kintsugi fracture: a miss spreads a glowing red crack from the click point
// on both panels; a find bursts gold sparks where the ladle pours.

export function paintRedCrack(ctx, x, y, seed, alpha = 1) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = '#ff3b1f';
  ctx.lineCap = 'round';
  const branches = 7;
  for (let b = 0; b < branches; b++) {
    const base = (b / branches) * Math.PI * 2 + seed;
    let px = x;
    let py = y;
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.moveTo(px, py);
    for (let s = 0; s < 4; s++) {
      const a = base + Math.sin(seed * 10 + b * 3 + s * 2) * 0.55;
      px += Math.cos(a) * (22 - s * 3);
      py += Math.sin(a) * (22 - s * 3);
      ctx.lineTo(px, py);
    }
    ctx.stroke();
  }
  ctx.fillStyle = '#ffb3a3';
  ctx.beginPath(); ctx.arc(x, y, 6, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

export function paintGoldBurst(ctx, x, y, time, seed) {
  ctx.save();
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2 + seed;
    const d = 18 + ((time * 46 + i * 11) % 38);
    ctx.fillStyle = i % 3 === 0 ? '#fff3c4' : '#f5b921';
    ctx.beginPath();
    ctx.arc(x + Math.cos(a) * d, y + Math.sin(a) * d * 0.8, 3.6, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function paintHintPulse(ctx, x, y, time) {
  ctx.save();
  const r = 34 + Math.sin(time * 6) * 7;
  ctx.strokeStyle = 'rgba(255,255,255,0.9)';
  ctx.lineWidth = 4;
  ctx.setLineDash([10, 8]);
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke();
  ctx.restore();
}
