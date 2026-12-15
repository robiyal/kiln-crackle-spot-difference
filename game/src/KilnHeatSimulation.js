// KilnHeatSimulation: the firing pressure. Heat climbs while the player hunts,
// a miss stokes it, a hint costs heat, and at full heat the kiln overfires and the
// vessel must be pulled and a fresh pair shelved. The orange glow, rising embers
// and heat bar all read from this one simulation, so the risk is always visible.

export class KilnHeatSimulation {
  constructor() {
    this.heat = 0.12;
    this.overfired = false;
    this.emberSeed = 5;
  }

  reset(startHeat) {
    this.heat = startHeat;
    this.overfired = false;
  }

  tick(deltaSeconds, hunting) {
    if (this.overfired || !hunting) return this.heat;
    // A full hunt lasts about ninety seconds before the kiln wins.
    this.heat = Math.min(1, this.heat + deltaSeconds / 102);
    if (this.heat >= 1) this.overfired = true;
    return this.heat;
  }

  stokeFromMiss() {
    this.heat = Math.min(1, this.heat + 0.08);
    if (this.heat >= 1) this.overfired = true;
    return this.heat;
  }

  payForHint() {
    this.heat = Math.min(1, this.heat + 0.06);
    return this.heat;
  }

  coolAfterCompletion() {
    this.heat = Math.max(0.12, this.heat - 0.34);
    this.overfired = false;
    return this.heat;
  }

  heatPercent() {
    return Math.round(this.heat * 100);
  }

  dangerLevel() {
    if (this.heat < 0.45) return 'steady';
    if (this.heat < 0.75) return 'rising';
    return 'critical';
  }
}

export function paintKilnInterior(ctx, width, height, heat, nowMs) {
  // Brick arch of the kiln mouth, dark at the edges, fire-glow rising with heat.
  const wall = ctx.createLinearGradient(0, 0, 0, height);
  wall.addColorStop(0, '#1c0f08');
  wall.addColorStop(0.55, '#2e180c');
  wall.addColorStop(1, '#170a04');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, width, height);
  ctx.save();
  ctx.strokeStyle = 'rgba(120,64,32,0.35)';
  ctx.lineWidth = 3;
  for (let row = 0; row < 9; row++) {
    const y = 96 + row * 74;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
    for (let col = 0; col < 12; col++) {
      const x = col * 118 + (row % 2) * 59;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x, y + 74);
      ctx.stroke();
    }
  }
  ctx.restore();
  // Fire glow from the kiln floor, stronger and higher as heat climbs.
  const glow = ctx.createRadialGradient(width / 2, height + 60, 60, width / 2, height + 60, 560 + heat * 420);
  glow.addColorStop(0, `rgba(255,${Math.round(120 - heat * 40)},20,${0.34 + heat * 0.46})`);
  glow.addColorStop(0.55, `rgba(220,70,10,${0.16 + heat * 0.26})`);
  glow.addColorStop(1, 'rgba(220,70,10,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, width, height);
  // Side flames licking up the kiln walls when the firing runs hot.
  if (heat > 0.55) {
    ctx.save();
    for (const sideX of [26, width - 26]) {
      for (let i = 0; i < 5; i++) {
        const baseY = height - 30 - i * 96;
        const flicker = 1 + 0.3 * Math.sin(nowMs / 130 + i * 2.1 + sideX);
        const flameH = (64 + heat * 90) * flicker;
        ctx.fillStyle = i % 2 === 0 ? 'rgba(255,110,20,0.55)' : 'rgba(255,170,40,0.5)';
        ctx.beginPath();
        ctx.moveTo(sideX - 11, baseY);
        ctx.quadraticCurveTo(sideX - 14, baseY - flameH * 0.55, sideX + 3, baseY - flameH);
        ctx.quadraticCurveTo(sideX + 13, baseY - flameH * 0.5, sideX + 11, baseY);
        ctx.closePath();
        ctx.fill();
      }
    }
    ctx.restore();
  }
  paintRisingEmbers(ctx, width, height, heat, nowMs);
}

export function paintRisingEmbers(ctx, width, height, heat, nowMs) {
  ctx.save();
  const count = Math.round(16 + heat * 42);
  for (let i = 0; i < count; i++) {
    const lane = ((i * 197.3) % width);
    const speed = 26 + ((i * 53) % 46);
    const y = height - ((nowMs / 1000 * speed + i * 137) % (height + 40));
    const x = lane + Math.sin(nowMs / 640 + i * 1.7) * 16;
    const size = 1.6 + ((i * 29) % 3);
    ctx.fillStyle = `rgba(255,${170 + ((i * 31) % 60)},60,${0.35 + heat * 0.5})`;
    ctx.beginPath();
    ctx.arc(x, y, size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function paintKilnShelf(ctx, width, shelfY, scene) {
  ctx.save();
  ctx.fillStyle = scene.shelf;
  ctx.fillRect(0, shelfY, width, 720 - shelfY);
  ctx.fillStyle = 'rgba(255,170,80,0.28)';
  ctx.fillRect(0, shelfY, width, 5);
  ctx.strokeStyle = 'rgba(0,0,0,0.45)';
  ctx.lineWidth = 3;
  for (let x = 90; x < width; x += 150) {
    ctx.beginPath();
    ctx.moveTo(x, shelfY + 8);
    ctx.lineTo(x - 26, 720);
    ctx.stroke();
  }
  ctx.restore();
}
