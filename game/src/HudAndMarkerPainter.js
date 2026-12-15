// HudAndMarkerPainter: the three session numbers and the found markers.
// The HUD shows only state that is on screen at that moment: flaws found out of
// seven, the live combo multiplier, and kiln heat. Found flaws wear numbered gold
// rings on both vessels; flaws still hidden are never marked.

import { paintComboFlames } from './GoldVeinComboSystem.js';

export const HUD_LAYOUT = {
  titleY: 58,
  pillY: 22,
  pillH: 62,
  foundPill: { x: 28, w: 252 },
  heatPill: { x: 1000, w: 252 },
};

function paintPill(ctx, x, y, w, h) {
  ctx.save();
  ctx.fillStyle = 'rgba(18,8,3,0.82)';
  ctx.strokeStyle = 'rgba(245,185,33,0.85)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 16);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

export function paintTitle(ctx, width) {
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '900 54px Georgia, "Times New Roman", serif';
  ctx.shadowColor = 'rgba(255,150,25,0.75)';
  ctx.shadowBlur = 18;
  ctx.fillStyle = '#ffe9a8';
  ctx.fillText('KILN & CRACKLE', width / 2, HUD_LAYOUT.titleY);
  ctx.shadowBlur = 0;
  ctx.font = '700 19px Georgia, serif';
  ctx.fillStyle = 'rgba(255,222,170,0.92)';
  ctx.fillText('find the flaws · pour the gold · join the vein', width / 2, HUD_LAYOUT.titleY + 40);
  ctx.restore();
}

export function paintFoundCounter(ctx, found, total) {
  const { x, w } = HUD_LAYOUT.foundPill;
  paintPill(ctx, x, HUD_LAYOUT.pillY, w, HUD_LAYOUT.pillH);
  ctx.save();
  ctx.textBaseline = 'middle';
  ctx.font = '800 21px Georgia, serif';
  ctx.fillStyle = '#ffd98a';
  ctx.textAlign = 'left';
  ctx.fillText('FOUND', x + 20, HUD_LAYOUT.pillY + 32);
  ctx.font = '900 42px Georgia, serif';
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'right';
  ctx.fillText(`${found}/${total}`, x + w - 18, HUD_LAYOUT.pillY + 33);
  ctx.restore();
}

export function paintHeatGauge(ctx, heat, heatPercent) {
  const { x, w } = HUD_LAYOUT.heatPill;
  paintPill(ctx, x, HUD_LAYOUT.pillY, w, HUD_LAYOUT.pillH);
  ctx.save();
  ctx.textBaseline = 'middle';
  ctx.font = '800 21px Georgia, serif';
  ctx.fillStyle = '#ffb37a';
  ctx.textAlign = 'left';
  ctx.fillText('KILN HEAT', x + 20, HUD_LAYOUT.pillY + 24);
  ctx.font = '900 34px Georgia, serif';
  ctx.fillStyle = heat > 0.75 ? '#ff5a2a' : '#ffffff';
  ctx.textAlign = 'right';
  ctx.fillText(`${heatPercent}%`, x + w - 18, HUD_LAYOUT.pillY + 25);
  // Heat bar under the number, filling left to right as the firing climbs.
  const barX = x + 20;
  const barW = w - 40;
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  ctx.beginPath();
  ctx.roundRect(barX, HUD_LAYOUT.pillY + 44, barW, 11, 6);
  ctx.fill();
  const barGradient = ctx.createLinearGradient(barX, 0, barX + barW, 0);
  barGradient.addColorStop(0, '#ffb02a');
  barGradient.addColorStop(0.7, '#ff6a1a');
  barGradient.addColorStop(1, '#ff2e12');
  ctx.fillStyle = barGradient;
  ctx.beginPath();
  ctx.roundRect(barX, HUD_LAYOUT.pillY + 44, Math.max(11, barW * heat), 11, 6);
  ctx.fill();
  ctx.restore();
}

export function paintComboBadge(ctx, combo, width, nowMs) {
  if (combo < 1) return;
  const cx = width / 2;
  const cy = 634;
  ctx.save();
  paintComboFlames(ctx, combo, cx, cy - 24, nowMs);
  ctx.fillStyle = 'rgba(18,8,3,0.85)';
  ctx.strokeStyle = '#f5b921';
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.roundRect(cx - 118, cy - 26, 236, 52, 26);
  ctx.fill();
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '900 34px Georgia, serif';
  ctx.fillStyle = '#ffe9a8';
  ctx.fillText(`COMBO ×${combo}`, cx, cy + 2);
  ctx.restore();
}

export function paintFoundMarkers(ctx, foundSequence, leftBox, rightBox, nowMs) {
  for (const flaw of foundSequence) {
    for (const box of [leftBox, rightBox]) {
      const x = box.x + flaw.u * box.w;
      const y = box.y + flaw.v * box.h;
      const pulse = 1 + 0.05 * Math.sin(nowMs / 280 + flaw.id);
      ctx.save();
      ctx.strokeStyle = '#f5b921';
      ctx.lineWidth = 5.5;
      ctx.shadowColor = 'rgba(255,180,40,0.95)';
      ctx.shadowBlur = 13;
      ctx.beginPath();
      ctx.arc(x, y, 37 * pulse, 0, Math.PI * 2);
      ctx.stroke();
      ctx.shadowBlur = 0;
      ctx.strokeStyle = 'rgba(255,243,196,0.9)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(x, y, 31 * pulse, 0, Math.PI * 2);
      ctx.stroke();
      // Number badge at the ring's shoulder, in the order the flaw was found.
      const badgeX = x + 30;
      const badgeY = y - 30;
      ctx.fillStyle = '#f5b921';
      ctx.strokeStyle = '#4a2c05';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(badgeX, badgeY, 16, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#2a1802';
      ctx.font = '900 21px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(flaw.foundOrder), badgeX, badgeY + 1);
      ctx.restore();
    }
  }
}

export function paintHintShimmer(ctx, flaw, box, nowMs) {
  if (!flaw) return;
  const x = box.x + flaw.u * box.w;
  const y = box.y + flaw.v * box.h;
  const wave = (nowMs % 900) / 900;
  ctx.save();
  ctx.strokeStyle = `rgba(255,240,190,${0.85 * (1 - wave)})`;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(x, y, 18 + wave * 44, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

export function paintBanner(ctx, width, headline, subline) {
  ctx.save();
  ctx.fillStyle = 'rgba(14,6,2,0.78)';
  ctx.strokeStyle = '#f5b921';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(width / 2 - 330, 282, 660, 150, 24);
  ctx.fill();
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '900 52px Georgia, serif';
  ctx.fillStyle = '#ffe9a8';
  ctx.fillText(headline, width / 2, 336);
  ctx.font = '700 25px Georgia, serif';
  ctx.fillStyle = '#ffffff';
  ctx.fillText(subline, width / 2, 392);
  ctx.restore();
}

export function paintControlsHint(ctx, width, height) {
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '700 20px Georgia, serif';
  ctx.fillStyle = 'rgba(255,232,196,0.88)';
  ctx.fillText('click a flaw on either vessel · arrows + Enter · H hint · R new firing', width / 2, height - 22);
  ctx.restore();
}
