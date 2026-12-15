// KintsugiFractureEngine: the seven ceramic flaws that differ between the twin vessels.
// Every flaw is a physical defect of the right-hand vessel (a crack, a glaze drip, a
// missing seal, a vanished blossom, a fired patch, a chipped lip, a broken foot band).
// Finding one pours gold into it; this engine owns flaw placement, hit testing and the
// jagged fracture paths the gold later fills.

export const FLAW_KINDS = {
  SHOULDER_CRACK: 'shoulder-crack',
  GLAZE_DRIP: 'glaze-drip',
  MISSING_SEAL: 'missing-seal',
  VANISHED_BLOSSOM: 'vanished-blossom',
  FIRED_PATCH: 'fired-patch',
  CHIPPED_LIP: 'chipped-lip',
  BROKEN_FOOT_BAND: 'broken-foot-band',
};

// Base flaw anchors in vessel space: u across the vessel box, v down its height.
const FLAW_ANCHORS = [
  { kind: FLAW_KINDS.SHOULDER_CRACK, u: 0.75, v: 0.23, radius: 0.105 },
  { kind: FLAW_KINDS.GLAZE_DRIP, u: 0.33, v: 0.40, radius: 0.095 },
  { kind: FLAW_KINDS.MISSING_SEAL, u: 0.73, v: 0.60, radius: 0.095 },
  { kind: FLAW_KINDS.VANISHED_BLOSSOM, u: 0.38, v: 0.57, radius: 0.105 },
  { kind: FLAW_KINDS.FIRED_PATCH, u: 0.62, v: 0.76, radius: 0.105 },
  { kind: FLAW_KINDS.CHIPPED_LIP, u: 0.58, v: 0.045, radius: 0.085 },
  { kind: FLAW_KINDS.BROKEN_FOOT_BAND, u: 0.50, v: 0.925, radius: 0.095 },
];

export function seededOffset(seed, index, spread) {
  const wave = Math.sin(seed * 127.1 + index * 311.7) * 43758.5453;
  return ((wave - Math.floor(wave)) - 0.5) * 2 * spread;
}

export class KintsugiFractureEngine {
  constructor(sceneSeed) {
    this.sceneSeed = sceneSeed;
    this.flaws = FLAW_ANCHORS.map((anchor, index) => ({
      id: index,
      kind: anchor.kind,
      u: anchor.u + seededOffset(sceneSeed, index, 0.022),
      v: anchor.v + seededOffset(sceneSeed + 7, index, 0.016),
      radius: anchor.radius,
      found: false,
      foundOrder: 0,
      fracturePath: this.buildFracturePath(sceneSeed, index),
    }));
    this.foundSequence = [];
  }

  // A deterministic jagged polyline in vessel space, the crack the gold will fill.
  buildFracturePath(seed, index) {
    const points = [];
    let u = 0;
    let v = -0.055;
    for (let step = 0; step < 7; step++) {
      points.push({ u, v });
      u += seededOffset(seed + step * 3, index, 0.028);
      v += 0.018;
    }
    return points;
  }

  flawAt(u, v) {
    let best = null;
    let bestDistance = Infinity;
    for (const flaw of this.flaws) {
      if (flaw.found) continue;
      const du = (u - flaw.u) * 0.82;
      const dv = v - flaw.v;
      const distance = Math.hypot(du, dv);
      if (distance < flaw.radius && distance < bestDistance) {
        best = flaw;
        bestDistance = distance;
      }
    }
    return best;
  }

  markFound(flaw) {
    flaw.found = true;
    flaw.foundOrder = this.foundSequence.length + 1;
    this.foundSequence.push(flaw);
    return flaw.foundOrder;
  }

  foundCount() {
    return this.foundSequence.length;
  }

  remainingCount() {
    return this.flaws.length - this.foundSequence.length;
  }

  isComplete() {
    return this.remainingCount() === 0;
  }

  nearestUnfound(u, v) {
    let best = null;
    let bestDistance = Infinity;
    for (const flaw of this.flaws) {
      if (flaw.found) continue;
      const distance = Math.hypot(u - flaw.u, v - flaw.v);
      if (distance < bestDistance) {
        best = flaw;
        bestDistance = distance;
      }
    }
    return best;
  }
}

export function drawFractureLine(ctx, flaw, box, style, lineWidth, glow) {
  const cx = box.x + flaw.u * box.w;
  const cy = box.y + flaw.v * box.h;
  ctx.save();
  ctx.strokeStyle = style;
  ctx.lineWidth = lineWidth;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  if (glow) {
    ctx.shadowColor = glow;
    ctx.shadowBlur = 14;
  }
  ctx.beginPath();
  flaw.fracturePath.forEach((point, index) => {
    const x = cx + point.u * box.w;
    const y = cy + point.v * box.h;
    if (index === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.stroke();
  ctx.restore();
}

export function drawMissCrackSpread(ctx, miss, box, heatRatio, nowMs) {
  // A wrong tap spreads a fine red crack from the tap point; hotter kiln, wider spread.
  const cx = box.x + miss.u * box.w;
  const cy = box.y + miss.v * box.h;
  const spread = 46 + heatRatio * 90;
  ctx.save();
  ctx.strokeStyle = 'rgba(255,64,32,0.92)';
  ctx.lineCap = 'round';
  ctx.shadowColor = 'rgba(255,80,20,0.9)';
  ctx.shadowBlur = 12;
  for (let branch = 0; branch < 6; branch++) {
    const angle = (branch / 6) * Math.PI * 2 + miss.seed;
    ctx.lineWidth = branch % 2 === 0 ? 4 : 2.4;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    let x = cx;
    let y = cy;
    for (let step = 1; step <= 4; step++) {
      const wobble = Math.sin(miss.seed * 9 + branch * 4 + step * 2.2) * 0.35;
      x += Math.cos(angle + wobble) * (spread / 4);
      y += Math.sin(angle + wobble) * (spread / 4) * 0.8;
      ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  const pulse = 0.75 + 0.25 * Math.sin(nowMs / 160);
  ctx.fillStyle = `rgba(255,120,40,${0.55 * pulse})`;
  ctx.beginPath();
  ctx.arc(cx, cy, 10 * pulse, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}
