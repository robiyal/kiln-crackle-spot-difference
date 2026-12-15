// GoldVeinComboSystem: the kintsugi twist. Each flaw found pours molten gold into
// the crack, and the gold runs on to join every flaw found before it, growing one
// branching vein across the vessel. Consecutive finds without a miss lengthen the
// vein and raise the combo multiplier; a miss breaks the combo.

import { drawFractureLine } from './KintsugiFractureEngine.js';

export class GoldVeinComboSystem {
  constructor() {
    this.combo = 0;
    this.bestCombo = 0;
    this.pourStartedMs = 0;
    this.pourFlaw = null;
    this.droplets = [];
  }

  registerFind(flaw, nowMs) {
    this.combo += 1;
    this.bestCombo = Math.max(this.bestCombo, this.combo);
    this.pourFlaw = flaw;
    this.pourStartedMs = nowMs;
    this.droplets = [];
    for (let i = 0; i < 26; i++) {
      const angle = (i / 26) * Math.PI * 2;
      this.droplets.push({
        angle,
        speed: 42 + ((i * 37) % 70),
        size: 2.4 + ((i * 13) % 4),
        delay: (i % 7) * 55,
      });
    }
    return this.combo;
  }

  breakCombo() {
    const broken = this.combo;
    this.combo = 0;
    return broken;
  }

  pourAgeMs(nowMs) {
    return this.pourFlaw ? nowMs - this.pourStartedMs : Infinity;
  }

  isPouring(nowMs) {
    return this.pourAgeMs(nowMs) < 1150;
  }
}

function veinPoint(flaw, box) {
  return { x: box.x + flaw.u * box.w, y: box.y + flaw.v * box.h };
}

export function paintGoldVein(ctx, foundSequence, box, nowMs, complete) {
  if (foundSequence.length === 0) return;
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  // The vein itself: a thick glowing gold river joining finds in the order found.
  if (foundSequence.length > 1) {
    for (const pass of [
      { width: complete ? 17 : 14, style: 'rgba(255,150,20,0.45)', blur: 22 },
      { width: 8.5, style: '#e8a91c', blur: 12 },
      { width: 3.6, style: '#ffe9a8', blur: 0 },
    ]) {
      ctx.strokeStyle = pass.style;
      ctx.lineWidth = pass.width;
      ctx.shadowColor = 'rgba(255,170,30,0.95)';
      ctx.shadowBlur = pass.blur;
      ctx.beginPath();
      foundSequence.forEach((flaw, index) => {
        const point = veinPoint(flaw, box);
        if (index === 0) ctx.moveTo(point.x, point.y);
        else {
          const prev = veinPoint(foundSequence[index - 1], box);
          const midX = (prev.x + point.x) / 2 + Math.sin(index * 2.7) * 26;
          const midY = (prev.y + point.y) / 2 + Math.cos(index * 3.4) * 20;
          ctx.quadraticCurveTo(midX, midY, point.x, point.y);
        }
      });
      ctx.stroke();
    }
  }
  // Gold fills each found crack, with a bright pool at its heart.
  ctx.shadowBlur = 0;
  for (const flaw of foundSequence) {
    drawFractureLine(ctx, flaw, box, '#f5b921', 6.5, 'rgba(255,180,40,0.95)');
    drawFractureLine(ctx, flaw, box, '#fff3c4', 2.4, null);
    const point = veinPoint(flaw, box);
    const pulse = 1 + 0.12 * Math.sin(nowMs / 300 + flaw.id * 1.7);
    const pool = ctx.createRadialGradient(point.x, point.y, 2, point.x, point.y, 24 * pulse);
    pool.addColorStop(0, 'rgba(255,246,200,0.98)');
    pool.addColorStop(0.45, 'rgba(245,185,33,0.92)');
    pool.addColorStop(1, 'rgba(245,185,33,0)');
    ctx.fillStyle = pool;
    ctx.beginPath();
    ctx.arc(point.x, point.y, 24 * pulse, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function paintGoldPour(ctx, veinSystem, box, nowMs) {
  const flaw = veinSystem.pourFlaw;
  if (!flaw || !veinSystem.isPouring(nowMs)) return;
  const target = veinPoint(flaw, box);
  const age = veinSystem.pourAgeMs(nowMs);
  const ladleX = target.x + 60;
  const ladleY = target.y - 100;
  ctx.save();
  // Molten stream from ladle lip to the crack.
  ctx.lineCap = 'round';
  for (const pass of [
    { width: 19, style: 'rgba(255,140,10,0.40)', blur: 20 },
    { width: 10, style: '#f5a914', blur: 10 },
    { width: 3.4, style: '#fff0b8', blur: 0 },
  ]) {
    ctx.strokeStyle = pass.style;
    ctx.lineWidth = pass.width;
    ctx.shadowColor = 'rgba(255,160,20,0.95)';
    ctx.shadowBlur = pass.blur;
    ctx.beginPath();
    ctx.moveTo(ladleX - 34, ladleY + 16);
    ctx.quadraticCurveTo(target.x + 34, target.y - 66, target.x, target.y);
    ctx.stroke();
  }
  ctx.shadowBlur = 0;
  // Splash droplets bursting from the pool.
  for (const droplet of veinSystem.droplets) {
    const t = (age - droplet.delay) / 620;
    if (t < 0 || t > 1) continue;
    const x = target.x + Math.cos(droplet.angle) * droplet.speed * t;
    const y = target.y + Math.sin(droplet.angle) * droplet.speed * t * 0.62 + 90 * t * t;
    ctx.fillStyle = `rgba(255,205,70,${1 - t})`;
    ctx.beginPath();
    ctx.arc(x, y, droplet.size * (1 - t * 0.5), 0, Math.PI * 2);
    ctx.fill();
  }
  // The ladle: a dark iron cup tipped over the crack, gold brimming at its lip.
  ctx.translate(ladleX, ladleY);
  ctx.rotate(-0.62);
  ctx.strokeStyle = '#2a1a0e';
  ctx.lineWidth = 11;
  ctx.beginPath();
  ctx.moveTo(26, -6);
  ctx.lineTo(118, -34);
  ctx.stroke();
  ctx.fillStyle = '#3a2412';
  ctx.beginPath();
  ctx.arc(0, 0, 40, Math.PI * 0.05, Math.PI * 1.05);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#120a04';
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.fillStyle = '#ffc233';
  ctx.beginPath();
  ctx.ellipse(-4, -3, 37, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff0b8';
  ctx.beginPath();
  ctx.ellipse(-14, -5, 16, 4.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function paintComboFlames(ctx, combo, x, y, nowMs) {
  if (combo < 2) return;
  ctx.save();
  for (let i = 0; i < Math.min(combo, 7); i++) {
    const flameX = x + (i - (Math.min(combo, 7) - 1) / 2) * 17;
    const flicker = 1 + 0.22 * Math.sin(nowMs / 110 + i * 1.9);
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,150,25,0.95)' : 'rgba(255,205,70,0.95)';
    ctx.beginPath();
    ctx.moveTo(flameX - 7, y);
    ctx.quadraticCurveTo(flameX, y - 26 * flicker, flameX + 7, y);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}
