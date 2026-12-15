// HUD: exactly three live state numbers — found count, combo, kiln heat —
// each matching objects visible in the frame. No catalogue counters.

import { roundedRect } from './VesselShapePainter.js';

function pill(ctx, x, y, w, h) {
  ctx.save();
  roundedRect(ctx, x, y, w, h, 16);
  ctx.fillStyle = 'rgba(23,10,4,0.88)';
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#f5b921';
  ctx.stroke();
  ctx.restore();
}

export function paintHud(ctx, state) {
  ctx.save();
  ctx.textBaseline = 'middle';
  pill(ctx, 24, 16, 252, 58);
  ctx.fillStyle = '#ffd970';
  ctx.font = 'bold 25px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('FOUND', 44, 46);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 36px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText(`${state.found.length}/${state.total}`, 256, 46);

  ctx.fillStyle = '#ffd970';
  ctx.font = 'bold 44px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.shadowColor = 'rgba(245,185,33,0.55)';
  ctx.shadowBlur = 16;
  ctx.fillText('KILN & CRACKLE', 640, 40);
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#f2d8a7';
  ctx.font = 'italic 19px Georgia, serif';
  ctx.fillText('spot 14 differences · pour the gold · join the vein', 640, 68);

  pill(ctx, 1004, 16, 252, 58);
  ctx.fillStyle = '#ffd970';
  ctx.font = 'bold 23px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('KILN HEAT', 1022, 38);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 30px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText(`${Math.round(state.heat)}%`, 1238, 38);
  ctx.fillStyle = 'rgba(255,255,255,0.22)';
  roundedRect(ctx, 1022, 56, 216, 10, 5); ctx.fill();
  const heatW = Math.max(8, (state.heat / 100) * 216);
  ctx.fillStyle = state.heat > 75 ? '#ff4b2e' : '#ff9d2e';
  roundedRect(ctx, 1022, 56, heatW, 10, 5); ctx.fill();

  if (state.combo > 0) {
    pill(ctx, 556, 648, 168, 46);
    ctx.fillStyle = '#ffd970';
    ctx.font = 'bold 28px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(`COMBO ×${state.combo}`, 640, 672);
  }
  ctx.fillStyle = 'rgba(242,216,167,0.9)';
  ctx.font = '17px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('click a difference on either panel · H hint · R new firing', 640, 708);
  ctx.restore();
}

export function paintPanelPlaque(ctx, x, label) {
  ctx.save();
  ctx.fillStyle = '#f5b921';
  ctx.beginPath(); ctx.arc(x, 108, 17, 0, Math.PI * 2); ctx.fill();
  ctx.lineWidth = 3; ctx.strokeStyle = '#5a3418'; ctx.stroke();
  ctx.fillStyle = '#3d2008';
  ctx.font = 'bold 19px Georgia, serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(label, x, 109);
  ctx.restore();
}
