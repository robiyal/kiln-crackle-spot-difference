// Dense kiln workshop scene, painted twice side by side. Both panels are
// pixel-identical except fourteen large, countable differences: moon/sun,
// vase glaze, missing hanging plant, cat colour, kiln flame colour, clock,
// sign word, bowl stack, flower colour, rug stripe, bucket contents, lamp,
// centre vase motif and a missing jar lid. Shelves of vessels, a lit kiln,
// work table, window, tools and plants fill the frame (blank space < 25%).

import { GLAZES, paintVase, paintJar, paintBowl, paintTeapot, paintCup, roundedRect } from './VesselShapePainter.js';

export const PANEL_W = 600;
export const PANEL_H = 548;

export const DIFFERENCES = [
  { id: 'moon-sun', x: 101, y: 74, label: 'moon becomes sun' },
  { id: 'vase-glaze', x: 452, y: 126, label: 'tall vase changes glaze' },
  { id: 'hanging-plant', x: 198, y: 62, label: 'hanging plant missing' },
  { id: 'cat-colour', x: 98, y: 406, label: 'kiln cat changes colour' },
  { id: 'flame-colour', x: 505, y: 476, label: 'kiln flame turns blue' },
  { id: 'clock-hands', x: 540, y: 62, label: 'clock hands move' },
  { id: 'sign-word', x: 308, y: 44, label: 'sign word changes' },
  { id: 'bowl-stack', x: 68, y: 240, label: 'one bowl missing' },
  { id: 'flower-colour', x: 532, y: 332, label: 'flowers change colour' },
  { id: 'rug-stripe', x: 300, y: 532, label: 'rug stripe changes' },
  { id: 'bucket-gold', x: 380, y: 498, label: 'bucket holds gold' },
  { id: 'lamp-lit', x: 425, y: 62, label: 'lamp goes out' },
  { id: 'centre-motif', x: 258, y: 390, label: 'centre vase motif' },
  { id: 'jar-lid', x: 152, y: 130, label: 'jar lid missing' },
];

const SHELF_ROWS = [
  { boardY: 172, items: 9 },
  { boardY: 276, items: 10 },
  { boardY: 380, items: 9 },
];

function seeded(i, salt) {
  const v = Math.sin(i * 127.1 + salt * 311.7) * 43758.5453;
  return v - Math.floor(v);
}

function paintWall(ctx, palette) {
  const g = ctx.createLinearGradient(0, 0, 0, PANEL_H);
  g.addColorStop(0, palette.wallTop);
  g.addColorStop(0.78, palette.wallBottom);
  g.addColorStop(0.781, palette.floor);
  g.addColorStop(1, palette.floorDark);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, PANEL_W, PANEL_H);
  ctx.strokeStyle = 'rgba(0,0,0,0.22)';
  ctx.lineWidth = 2;
  for (let y = 28; y < 428; y += 34) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(PANEL_W, y); ctx.stroke();
    for (let x = (y % 68 === 28 ? 30 : 80); x < PANEL_W; x += 96) {
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 34); ctx.stroke();
    }
  }
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  for (let x = -80; x < PANEL_W + 80; x += 74) {
    ctx.beginPath(); ctx.moveTo(x, PANEL_H); ctx.lineTo(x + 60, 428); ctx.stroke();
  }
}

function paintWindow(ctx, variant) {
  ctx.save();
  ctx.fillStyle = '#5a3418';
  roundedRect(ctx, 34, 24, 134, 128, 58);
  ctx.fill();
  ctx.fillStyle = variant ? '#ffd98a' : '#1d2f57';
  roundedRect(ctx, 44, 34, 114, 108, 48);
  ctx.fill();
  ctx.clip();
  if (variant) {
    ctx.fillStyle = '#ff9d2e';
    ctx.beginPath(); ctx.arc(101, 80, 27, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#ff9d2e'; ctx.lineWidth = 5;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(101 + Math.cos(a) * 34, 80 + Math.sin(a) * 34);
      ctx.lineTo(101 + Math.cos(a) * 46, 80 + Math.sin(a) * 46);
      ctx.stroke();
    }
  } else {
    ctx.fillStyle = '#f6ead0';
    ctx.beginPath(); ctx.arc(101, 78, 24, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#1d2f57';
    ctx.beginPath(); ctx.arc(114, 70, 20, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff6d8';
    for (const [sx, sy] of [[60, 52], [142, 46], [66, 112], [138, 116], [52, 84]]) {
      ctx.beginPath(); ctx.arc(sx, sy, 3, 0, Math.PI * 2); ctx.fill();
    }
  }
  ctx.fillStyle = variant ? '#7fae56' : '#24381f';
  ctx.beginPath();
  ctx.moveTo(44, 142); ctx.quadraticCurveTo(90, 104, 126, 130); ctx.quadraticCurveTo(148, 112, 158, 142);
  ctx.closePath(); ctx.fill();
  ctx.restore();
  ctx.strokeStyle = '#5a3418'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(101, 34); ctx.lineTo(101, 142); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(44, 90); ctx.lineTo(158, 90); ctx.stroke();
}

function paintSignAndClock(ctx, variant) {
  ctx.save();
  ctx.fillStyle = '#3d2008';
  roundedRect(ctx, 232, 18, 152, 52, 10); ctx.fill();
  ctx.strokeStyle = '#f5b921'; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = '#ffd970';
  ctx.font = 'bold 34px Georgia, serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(variant ? 'GOLD' : 'KILN', 308, 45);
  ctx.restore();

  ctx.save();
  ctx.fillStyle = '#f2ead8';
  ctx.beginPath(); ctx.arc(540, 62, 36, 0, Math.PI * 2); ctx.fill();
  ctx.lineWidth = 6; ctx.strokeStyle = '#5a3418'; ctx.stroke();
  ctx.fillStyle = '#3d2008';
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(540 + Math.cos(a) * 28, 62 + Math.sin(a) * 28, i % 3 === 0 ? 3.4 : 2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = '#3d2008'; ctx.lineCap = 'round';
  const hourA = variant ? -0.4 : -2.2;
  const minA = variant ? 2.4 : 0.5;
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(540, 62); ctx.lineTo(540 + Math.cos(hourA) * 18, 62 + Math.sin(hourA) * 18); ctx.stroke();
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(540, 62); ctx.lineTo(540 + Math.cos(minA) * 26, 62 + Math.sin(minA) * 26); ctx.stroke();
  ctx.restore();
}

function paintLamp(ctx, x, lit) {
  ctx.save();
  ctx.strokeStyle = '#2a1408'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 34); ctx.stroke();
  if (lit) {
    const glow = ctx.createRadialGradient(x, 62, 4, x, 62, 74);
    glow.addColorStop(0, 'rgba(255,205,90,0.75)');
    glow.addColorStop(1, 'rgba(255,205,90,0)');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(x, 62, 74, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = lit ? '#ffb52e' : '#6b5a44';
  ctx.beginPath();
  ctx.moveTo(x - 26, 62); ctx.lineTo(x + 26, 62); ctx.lineTo(x + 12, 32); ctx.lineTo(x - 12, 32);
  ctx.closePath(); ctx.fill();
  ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(40,18,6,0.85)'; ctx.stroke();
  ctx.fillStyle = lit ? '#fff3c4' : '#3a2c1c';
  ctx.beginPath(); ctx.arc(x, 68, 10, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function paintHangingPlant(ctx, present) {
  ctx.save();
  ctx.strokeStyle = '#2a1408'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(198, 0); ctx.lineTo(198, 34); ctx.stroke();
  ctx.beginPath(); ctx.arc(198, 40, 7, Math.PI, 0); ctx.stroke();
  if (present) {
    ctx.fillStyle = '#b5563c';
    ctx.beginPath();
    ctx.moveTo(172, 44); ctx.lineTo(224, 44); ctx.lineTo(214, 82); ctx.lineTo(182, 82);
    ctx.closePath(); ctx.fill();
    ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(40,18,6,0.85)'; ctx.stroke();
    ctx.strokeStyle = '#4f8f3f'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    for (const dx of [-20, -8, 4, 16, 24]) {
      ctx.beginPath();
      ctx.moveTo(198 + dx * 0.4, 46);
      ctx.quadraticCurveTo(198 + dx, 74, 198 + dx * 1.25, 104 + Math.abs(dx));
      ctx.stroke();
    }
    ctx.fillStyle = '#67b34d';
    for (const [lx, ly] of [[172, 92], [186, 112], [206, 100], [224, 118], [198, 78]]) {
      ctx.beginPath(); ctx.ellipse(lx, ly, 11, 6, 0.6, 0, Math.PI * 2); ctx.fill();
    }
  }
  ctx.restore();
}

function paintShelves(ctx, variant) {
  SHELF_ROWS.forEach((row, r) => {
    for (let i = 0; i < row.items; i++) {
      const x = 22 + i * 62 + seeded(i, r) * 8;
      const kind = (i + r * 3) % 5;
      const color = GLAZES[(i * 3 + r * 5) % GLAZES.length];
      if (r === 0 && i === 2) continue; // jar-lid difference sits here
      if (r === 0 && i === 7) continue; // tall vase difference sits here
      if (r === 1 && i === 0) continue; // bowl stack difference sits here
      if (r === 2 && i === 8) continue; // flower plant sits here
      if (kind === 0) paintVase(ctx, x, row.boardY - 72, 44, 72, color, i + r);
      else if (kind === 1) paintJar(ctx, x + 2, row.boardY - 58, 42, 58, color, true);
      else if (kind === 2) paintTeapot(ctx, x + 26, row.boardY - 30, 46, color);
      else if (kind === 3) { paintBowl(ctx, x, row.boardY - 26, 52, color); paintCup(ctx, x + 30, row.boardY - 58, 26, GLAZES[(i + 2) % GLAZES.length]); }
      else paintVase(ctx, x + 4, row.boardY - 56, 36, 56, color, i * 2 + r);
    }
    ctx.fillStyle = '#6e3f16';
    ctx.fillRect(12, row.boardY, PANEL_W - 24, 12);
    ctx.fillStyle = '#8a5522';
    ctx.fillRect(12, row.boardY, PANEL_W - 24, 4);
    ctx.fillStyle = '#4a2808';
    ctx.fillRect(26, row.boardY + 12, 10, 20);
    ctx.fillRect(PANEL_W - 36, row.boardY + 12, 10, 20);
  });

  // Difference: jar lid (shelf A)
  paintJar(ctx, 128, 104, 50, 68, '#3f6fb5', !variant);
  // Difference: tall vase glaze (shelf A)
  paintVase(ctx, 428, 78, 52, 94, variant ? '#c22e3a' : '#7fc8a9', 1);
  // Difference: bowl stack (shelf B) — three bowls vs two
  const bowls = variant ? 2 : 3;
  for (let i = 0; i < bowls; i++) paintBowl(ctx, 38, 252 - i * 17, 62, GLAZES[i * 2 + 1]);
  // Difference: flower colour (shelf C)
  paintJar(ctx, 512, 330, 42, 50, '#b5563c', false);
  ctx.strokeStyle = '#4f8f3f'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  for (const dx of [-16, 0, 16]) {
    ctx.beginPath(); ctx.moveTo(533, 336); ctx.quadraticCurveTo(533 + dx, 312, 533 + dx * 1.4, 298); ctx.stroke();
  }
  const petal = variant ? '#f2ead8' : '#ff7fae';
  for (const [fx, fy] of [[510, 294], [533, 284], [556, 294], [521, 308], [545, 308]]) {
    ctx.fillStyle = petal;
    for (let p = 0; p < 5; p++) {
      const a = (p / 5) * Math.PI * 2;
      ctx.beginPath();
      ctx.ellipse(fx + Math.cos(a) * 8, fy + Math.sin(a) * 8, 8, 5, a, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#f5b921';
    ctx.beginPath(); ctx.arc(fx, fy, 5, 0, Math.PI * 2); ctx.fill();
  }
}

function paintKiln(ctx, variant, heat, time) {
  ctx.save();
  ctx.fillStyle = '#7a3b22';
  ctx.beginPath();
  ctx.moveTo(428, 540); ctx.lineTo(428, 452);
  ctx.quadraticCurveTo(428, 392, 505, 392);
  ctx.quadraticCurveTo(582, 392, 582, 452);
  ctx.lineTo(582, 540);
  ctx.closePath(); ctx.fill();
  ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(40,18,6,0.8)'; ctx.stroke();
  ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 2;
  for (let y = 420; y < 540; y += 26) { ctx.beginPath(); ctx.moveTo(432, y); ctx.lineTo(578, y); ctx.stroke(); }
  ctx.fillStyle = '#1c0a02';
  ctx.beginPath();
  ctx.moveTo(458, 540); ctx.lineTo(458, 478);
  ctx.quadraticCurveTo(458, 430, 505, 430);
  ctx.quadraticCurveTo(552, 430, 552, 478);
  ctx.lineTo(552, 540);
  ctx.closePath(); ctx.fill();
  const flick = Math.sin(time * 9) * 5 + heat * 0.12;
  const outer = variant ? '#3f8fe0' : '#ff7a1a';
  const inner = variant ? '#bfe6ff' : '#ffd23e';
  for (const [fx, fh, col] of [[482, 58, outer], [505, 82, outer], [528, 58, outer], [494, 44, inner], [516, 44, inner]]) {
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.moveTo(fx - 15, 540);
    ctx.quadraticCurveTo(fx - 12, 540 - fh * 0.55, fx, 540 - fh - flick);
    ctx.quadraticCurveTo(fx + 12, 540 - fh * 0.55, fx + 15, 540);
    ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = '#4a2808';
  ctx.fillRect(452, 532, 106, 10);
  ctx.restore();
}

function paintCat(ctx, variant) {
  const fur = variant ? '#2e2a33' : '#e08a3c';
  const belly = variant ? '#57505f' : '#f6c177';
  ctx.save();
  ctx.strokeStyle = fur; ctx.lineWidth = 11; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(128, 424); ctx.quadraticCurveTo(152, 404, 146, 372); ctx.stroke();
  ctx.fillStyle = fur;
  ctx.beginPath(); ctx.ellipse(98, 420, 38, 24, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(70, 398, 21, 0, Math.PI * 2); ctx.fill();
  for (const ex of [56, 84]) {
    ctx.beginPath();
    ctx.moveTo(ex - 8, 386); ctx.lineTo(ex, 366); ctx.lineTo(ex + 9, 384);
    ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = belly;
  ctx.beginPath(); ctx.ellipse(98, 428, 24, 13, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#17301a';
  ctx.beginPath(); ctx.arc(63, 397, 3.4, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(78, 397, 3.4, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#c94f6d';
  ctx.beginPath(); ctx.arc(70, 405, 3, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(40,18,6,0.6)'; ctx.lineWidth = 3;
  for (const sx of [92, 106, 120]) { ctx.beginPath(); ctx.moveTo(sx, 402); ctx.lineTo(sx, 416); ctx.stroke(); }
  ctx.restore();
}

function paintTable(ctx, variant) {
  ctx.save();
  ctx.fillStyle = '#6e3f16';
  ctx.fillRect(24, 442, 392, 16);
  ctx.fillStyle = '#8a5522';
  ctx.fillRect(24, 442, 392, 5);
  ctx.fillStyle = '#4a2808';
  ctx.fillRect(40, 458, 14, 82);
  ctx.fillRect(386, 458, 14, 82);
  ctx.fillRect(40, 500, 360, 10);
  // crates and jars under the table
  paintJar(ctx, 70, 478, 44, 56, '#4f9d8f', true);
  paintVase(ctx, 130, 474, 40, 62, '#c94f6d', 2);
  ctx.fillStyle = '#8a5522';
  ctx.fillRect(196, 486, 74, 50);
  ctx.strokeStyle = '#4a2808'; ctx.lineWidth = 3; ctx.strokeRect(196, 486, 74, 50);
  ctx.beginPath(); ctx.moveTo(196, 486); ctx.lineTo(270, 536); ctx.moveTo(270, 486); ctx.lineTo(196, 536); ctx.stroke();
  paintTeapot(ctx, 318, 512, 44, '#3f6fb5');
  // pottery wheel with clay
  ctx.fillStyle = '#57505f';
  ctx.beginPath(); ctx.ellipse(168, 438, 40, 10, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#b5563c';
  ctx.beginPath();
  ctx.moveTo(150, 438); ctx.quadraticCurveTo(152, 402, 168, 398); ctx.quadraticCurveTo(184, 402, 186, 438);
  ctx.closePath(); ctx.fill();
  // brush jar with brushes
  paintJar(ctx, 330, 398, 38, 44, '#8a6fc9', false);
  ctx.strokeStyle = '#8a5522'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  for (const dx of [-10, 0, 10]) {
    ctx.beginPath(); ctx.moveTo(349 + dx * 0.4, 402); ctx.lineTo(349 + dx * 1.6, 362); ctx.stroke();
  }
  ctx.fillStyle = '#3f6fb5';
  for (const dx of [-16, 0, 16]) { ctx.beginPath(); ctx.arc(349 + dx, 360, 6, 0, Math.PI * 2); ctx.fill(); }
  // small bowls and cups on the table
  paintBowl(ctx, 372, 424, 44, '#e0a458');
  paintCup(ctx, 36, 414, 28, '#3f6fb5');
  // centre vase with motif difference
  paintVase(ctx, 222, 336, 72, 106, '#7fc8a9', variant ? 1 : 0);
  if (variant) {
    ctx.fillStyle = '#c22e3a';
    ctx.beginPath(); ctx.arc(258, 390, 15, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#f2ead8';
    ctx.font = 'bold 17px Georgia, serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('金', 258, 391);
  }
  paintCat(ctx, variant);
  ctx.restore();
}

function paintFloorProps(ctx, variant) {
  ctx.save();
  // rug with stripe difference
  ctx.fillStyle = '#7a2e3a';
  ctx.fillRect(70, 516, 330, 32);
  ctx.fillStyle = variant ? '#3f6fb5' : '#f5b921';
  ctx.fillRect(70, 528, 330, 9);
  ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 2;
  ctx.strokeRect(78, 520, 314, 24);
  // bucket: water vs molten gold
  ctx.fillStyle = '#6b7280';
  ctx.beginPath();
  ctx.moveTo(352, 478); ctx.lineTo(408, 478); ctx.lineTo(400, 534); ctx.lineTo(360, 534);
  ctx.closePath(); ctx.fill();
  ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(40,18,6,0.8)'; ctx.stroke();
  ctx.fillStyle = variant ? '#f5b921' : '#4fa8d9';
  ctx.beginPath(); ctx.ellipse(380, 480, 27, 8, 0, 0, Math.PI * 2); ctx.fill();
  if (variant) {
    ctx.fillStyle = 'rgba(255,230,150,0.9)';
    ctx.beginPath(); ctx.ellipse(372, 478, 10, 3.5, 0, 0, Math.PI * 2); ctx.fill();
  }
  ctx.strokeStyle = '#3a3f47'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(380, 478, 27, Math.PI, 0); ctx.stroke();
  // plant pot floor left
  ctx.fillStyle = '#b5563c';
  ctx.beginPath();
  ctx.moveTo(14, 492); ctx.lineTo(58, 492); ctx.lineTo(50, 538); ctx.lineTo(22, 538);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#4f8f3f'; ctx.lineWidth = 6; ctx.lineCap = 'round';
  for (const dx of [-16, -6, 5, 15]) {
    ctx.beginPath(); ctx.moveTo(36, 494); ctx.quadraticCurveTo(36 + dx, 462, 36 + dx * 1.5, 440); ctx.stroke();
  }
  ctx.fillStyle = '#67b34d';
  for (const [lx, ly] of [[14, 446], [30, 434], [52, 444], [36, 458]]) {
    ctx.beginPath(); ctx.ellipse(lx, ly, 12, 6, 0.5, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

export const PALETTES = {
  dawn: { wallTop: '#5a2c14', wallBottom: '#7a3f1c', floor: '#4a2a12', floorDark: '#331b08' },
  cobalt: { wallTop: '#1d2f57', wallBottom: '#2c4470', floor: '#22304a', floorDark: '#141f31' },
  amber: { wallTop: '#6e3410', wallBottom: '#96501e', floor: '#552a0e', floorDark: '#3a1c06' },
  ivory: { wallTop: '#8a6a44', wallBottom: '#a8835c', floor: '#6e5232', floorDark: '#4f3a20' },
};

export function paintWorkshopPanel(ctx, variant, palette, heat, time) {
  paintWall(ctx, palette);
  paintWindow(ctx, variant);
  paintHangingPlant(ctx, !variant);
  paintSignAndClock(ctx, variant);
  paintLamp(ctx, 425, !variant);
  paintShelves(ctx, variant);
  paintKiln(ctx, variant, heat, time);
  paintTable(ctx, variant);
  paintFloorProps(ctx, variant);
}
