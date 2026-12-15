// Gold vein combo: every found difference is circled in thick gold on BOTH
// panels at the same place, and a glowing vein joins the finds in order, so
// the pair stays symmetric. A big ladle pours molten gold at the newest find.

export function paintGoldVein(ctx, points, time) {
  if (points.length < 2) return;
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  for (const [width, style] of [[17, 'rgba(245,185,33,0.30)'], [10, '#f5b921'], [4.5, '#ffe9a3']]) {
    ctx.strokeStyle = style;
    ctx.lineWidth = width;
    ctx.beginPath();
    points.forEach((p, i) => {
      if (i === 0) ctx.moveTo(p.x, p.y);
      else {
        const prev = points[i - 1];
        const mx = (prev.x + p.x) / 2;
        const my = (prev.y + p.y) / 2 - 14;
        ctx.quadraticCurveTo(prev.x, prev.y, mx, my);
        ctx.lineTo(p.x, p.y);
      }
    });
    ctx.stroke();
  }
  ctx.fillStyle = '#fff3c4';
  points.forEach((p, i) => {
    const pulse = 3 + Math.sin(time * 5 + i) * 1.2;
    ctx.beginPath(); ctx.arc(p.x, p.y, pulse + 3, 0, Math.PI * 2); ctx.fill();
  });
  ctx.restore();
}

export function paintFoundRing(ctx, x, y, number) {
  ctx.save();
  ctx.strokeStyle = 'rgba(245,185,33,0.35)';
  ctx.lineWidth = 13;
  ctx.beginPath(); ctx.arc(x, y, 31, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = '#f5b921';
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.arc(x, y, 31, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#f5b921';
  ctx.beginPath(); ctx.arc(x + 27, y - 27, 14, 0, Math.PI * 2); ctx.fill();
  ctx.lineWidth = 2.5; ctx.strokeStyle = '#5a3418'; ctx.stroke();
  ctx.fillStyle = '#3d2008';
  ctx.font = 'bold 16px Georgia, serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(String(number), x + 27, y - 26);
  ctx.restore();
}

export function paintGoldLadle(ctx, x, y, scale, tilt, time) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt);
  ctx.scale(scale, scale);
  // long handle
  ctx.strokeStyle = '#4a2808';
  ctx.lineWidth = 11;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(18, -6); ctx.lineTo(118, -64); ctx.stroke();
  ctx.strokeStyle = '#8a5522';
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(18, -8); ctx.lineTo(118, -66); ctx.stroke();
  // ladle bowl full of molten gold
  ctx.fillStyle = '#2e2a33';
  ctx.beginPath(); ctx.ellipse(0, 0, 46, 30, 0, 0, Math.PI * 2); ctx.fill();
  ctx.lineWidth = 4; ctx.strokeStyle = '#14100c'; ctx.stroke();
  const gold = ctx.createRadialGradient(-8, -8, 4, 0, 0, 44);
  gold.addColorStop(0, '#fff3c4');
  gold.addColorStop(0.55, '#f5b921');
  gold.addColorStop(1, '#d97e06');
  ctx.fillStyle = gold;
  ctx.beginPath(); ctx.ellipse(-3, -6, 38, 21, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.beginPath(); ctx.ellipse(-16, -13, 13, 5, -0.4, 0, Math.PI * 2); ctx.fill();
  // pouring stream from the lip
  ctx.strokeStyle = '#f5b921';
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(-42, 4);
  ctx.quadraticCurveTo(-54, 44, -50, 92 + Math.sin(time * 7) * 4);
  ctx.stroke();
  ctx.strokeStyle = '#ffe9a3';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-42, 4);
  ctx.quadraticCurveTo(-52, 44, -48, 90);
  ctx.stroke();
  // sparks
  ctx.fillStyle = '#ffd970';
  for (let i = 0; i < 9; i++) {
    const sx = -50 + Math.sin(time * 6 + i * 2.4) * 20;
    const sy = 86 + ((time * 60 + i * 17) % 44);
    ctx.beginPath(); ctx.arc(sx, sy, 3.2, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

export function comboMultiplier(streak) {
  return Math.max(1, streak);
}
