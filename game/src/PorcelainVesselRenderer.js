// PorcelainVesselRenderer: paints one vessel of the twin pair. The left vessel is the
// pristine firing; the right vessel carries the seven flaws. Both share the same
// hand-painted branch, blossoms, waves and bands, so the eye hunts real differences,
// and every flaw is drawn as a physical defect of the clay, not a sticker.

import { halfWidthAt } from './DifferenceSceneDirector.js';
import { FLAW_KINDS, drawFractureLine } from './KintsugiFractureEngine.js';

export function vesselPath(ctx, box, shape) {
  const cx = box.x + box.w / 2;
  const steps = 96;
  ctx.beginPath();
  for (let i = 0; i <= steps; i++) {
    const v = i / steps;
    const x = cx - halfWidthAt(shape, v) * box.w;
    const y = box.y + v * box.h;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  for (let i = steps; i >= 0; i--) {
    const v = i / steps;
    const x = cx + halfWidthAt(shape, v) * box.w;
    const y = box.y + v * box.h;
    ctx.lineTo(x, y);
  }
  ctx.closePath();
}

function glazeGradient(ctx, box, scene) {
  const gradient = ctx.createLinearGradient(box.x, box.y, box.x + box.w, box.y + box.h);
  gradient.addColorStop(0, scene.glazeTop);
  gradient.addColorStop(0.45, scene.glazeMid);
  gradient.addColorStop(1, scene.glazeBot);
  return gradient;
}

function paintGlazeSheen(ctx, box, shape) {
  const cx = box.x + box.w / 2;
  ctx.save();
  vesselPath(ctx, box, shape);
  ctx.clip();
  const sheen = ctx.createLinearGradient(box.x, 0, box.x + box.w, 0);
  sheen.addColorStop(0, 'rgba(0,0,0,0.34)');
  sheen.addColorStop(0.28, 'rgba(255,255,255,0.30)');
  sheen.addColorStop(0.48, 'rgba(255,255,255,0.02)');
  sheen.addColorStop(0.82, 'rgba(0,0,0,0.18)');
  sheen.addColorStop(1, 'rgba(0,0,0,0.42)');
  ctx.fillStyle = sheen;
  ctx.fillRect(box.x, box.y, box.w, box.h);
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  ctx.beginPath();
  ctx.ellipse(cx - box.w * 0.20, box.y + box.h * 0.34, box.w * 0.055, box.h * 0.20, 0.12, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function paintBands(ctx, box, scene, flaws, flawed) {
  const cx = box.x + box.w / 2;
  ctx.save();
  vesselPath(ctx, box, scene.shape);
  ctx.clip();
  ctx.fillStyle = scene.band;
  for (const v of [0.115, 0.145, 0.855, 0.885]) {
    const half = halfWidthAt(scene.shape, v) * box.w;
    ctx.fillRect(cx - half, box.y + v * box.h, half * 2, box.h * 0.012);
  }
  // Foot band: a row of carved arcs; on the flawed vessel one stretch is broken away.
  const footFlaw = flaws.find((flaw) => flaw.kind === FLAW_KINDS.BROKEN_FOOT_BAND);
  ctx.strokeStyle = scene.band;
  ctx.lineWidth = 5;
  const footV = 0.925;
  const footHalf = halfWidthAt(scene.shape, footV) * box.w;
  for (let i = 0; i < 9; i++) {
    const u = 0.5 + (i - 4) * 0.062;
    if (flawed && footFlaw && Math.abs(u - footFlaw.u) < 0.085) continue;
    const x = box.x + u * box.w;
    const y = box.y + footV * box.h;
    if (Math.abs(x - cx) > footHalf - 14) continue;
    ctx.beginPath();
    ctx.arc(x, y, 13, Math.PI, 0);
    ctx.stroke();
  }
  ctx.restore();
}

function paintBlossom(ctx, x, y, size, scene, rotation) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);
  for (let petal = 0; petal < 5; petal++) {
    ctx.save();
    ctx.rotate((petal / 5) * Math.PI * 2);
    ctx.fillStyle = scene.blossom;
    ctx.strokeStyle = scene.ink;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.ellipse(0, -size * 0.62, size * 0.42, size * 0.66, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
  ctx.fillStyle = '#e8a91c';
  ctx.beginPath();
  ctx.arc(0, 0, size * 0.30, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function paintBranchAndBlossoms(ctx, box, scene, flaws, flawed) {
  ctx.save();
  vesselPath(ctx, box, scene.shape);
  ctx.clip();
  ctx.strokeStyle = scene.ink;
  ctx.lineCap = 'round';
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(box.x + box.w * 0.24, box.y + box.h * 0.80);
  ctx.bezierCurveTo(
    box.x + box.w * 0.34, box.y + box.h * 0.62,
    box.x + box.w * 0.52, box.y + box.h * 0.50,
    box.x + box.w * 0.72, box.y + box.h * 0.30,
  );
  ctx.stroke();
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(box.x + box.w * 0.44, box.y + box.h * 0.56);
  ctx.quadraticCurveTo(box.x + box.w * 0.36, box.y + box.h * 0.44, box.x + box.w * 0.30, box.y + box.h * 0.36);
  ctx.stroke();
  const blossomFlaw = flaws.find((flaw) => flaw.kind === FLAW_KINDS.VANISHED_BLOSSOM);
  const blossoms = [
    { u: 0.63, v: 0.35, size: 29, rot: 0.4 },
    { u: 0.58, v: 0.42, size: 36, rot: 1.1 },
    { u: blossomFlaw ? blossomFlaw.u : 0.38, v: blossomFlaw ? blossomFlaw.v : 0.57, size: 40, rot: 0.2, flaw: true },
    { u: 0.30, v: 0.36, size: 26, rot: 2.0 },
    { u: 0.34, v: 0.72, size: 30, rot: 0.8 },
    { u: 0.66, v: 0.66, size: 24, rot: 1.6 },
  ];
  for (const blossom of blossoms) {
    if (flawed && blossom.flaw) continue;
    paintBlossom(ctx, box.x + blossom.u * box.w, box.y + blossom.v * box.h, blossom.size, scene, blossom.rot);
  }
  // Painted leaves along the branch.
  ctx.fillStyle = scene.accent;
  for (const leaf of [{ u: 0.50, v: 0.50, r: -0.7 }, { u: 0.64, v: 0.36, r: 0.5 }, { u: 0.40, v: 0.66, r: -1.2 }]) {
    ctx.save();
    ctx.translate(box.x + leaf.u * box.w, box.y + leaf.v * box.h);
    ctx.rotate(leaf.r);
    ctx.beginPath();
    ctx.ellipse(0, 0, 26, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

function paintWaves(ctx, box, scene) {
  ctx.save();
  vesselPath(ctx, box, scene.shape);
  ctx.clip();
  ctx.strokeStyle = scene.accent;
  ctx.lineWidth = 4;
  for (let row = 0; row < 3; row++) {
    const v = 0.79 + row * 0.028;
    ctx.beginPath();
    for (let x = 0; x <= box.w; x += 8) {
      const y = box.y + v * box.h + Math.sin((x / box.w) * Math.PI * 7 + row) * 5;
      if (x === 0) ctx.moveTo(box.x + x, y);
      else ctx.lineTo(box.x + x, y);
    }
    ctx.stroke();
  }
  ctx.restore();
}

function paintSeal(ctx, box, scene, flaws, flawed) {
  if (flawed) return;
  const sealFlaw = flaws.find((flaw) => flaw.kind === FLAW_KINDS.MISSING_SEAL);
  if (!sealFlaw) return;
  const x = box.x + sealFlaw.u * box.w;
  const y = box.y + sealFlaw.v * box.h;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(0.06);
  ctx.fillStyle = scene.seal;
  ctx.fillRect(-21, -21, 42, 42);
  ctx.strokeStyle = 'rgba(255,240,220,0.95)';
  ctx.lineWidth = 3.4;
  ctx.strokeRect(-14, -14, 28, 28);
  ctx.beginPath();
  ctx.moveTo(-14, 0); ctx.lineTo(14, 0);
  ctx.moveTo(0, -14); ctx.lineTo(0, 14);
  ctx.stroke();
  ctx.restore();
}

function paintFlawDefects(ctx, box, scene, flaws) {
  ctx.save();
  vesselPath(ctx, box, scene.shape);
  ctx.clip();
  for (const flaw of flaws) {
    const x = box.x + flaw.u * box.w;
    const y = box.y + flaw.v * box.h;
    if (flaw.kind === FLAW_KINDS.SHOULDER_CRACK && !flaw.found) {
      drawFractureLine(ctx, flaw, box, 'rgba(28,16,10,0.92)', 4.6, null);
      drawFractureLine(ctx, { ...flaw, u: flaw.u + 0.035 }, box, 'rgba(28,16,10,0.55)', 2.4, null);
    }
    if (flaw.kind === FLAW_KINDS.GLAZE_DRIP) {
      const drip = ctx.createLinearGradient(x, y - 46, x, y + 58);
      drip.addColorStop(0, scene.accent);
      drip.addColorStop(1, 'rgba(20,30,60,0.15)');
      ctx.fillStyle = drip;
      ctx.beginPath();
      ctx.moveTo(x - 8, y - 48);
      ctx.quadraticCurveTo(x - 10, y + 30, x, y + 58);
      ctx.quadraticCurveTo(x + 10, y + 30, x + 8, y - 48);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.arc(x, y + 62, 9, 0, Math.PI * 2);
      ctx.fill();
    }
    if (flaw.kind === FLAW_KINDS.FIRED_PATCH) {
      ctx.fillStyle = 'rgba(150,72,24,0.82)';
      ctx.beginPath();
      ctx.ellipse(x, y, 34, 26, 0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(96,42,12,0.7)';
      ctx.beginPath();
      ctx.ellipse(x - 6, y + 4, 20, 14, 0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,214,150,0.75)';
      for (const [dx, dy] of [[-18, -10], [4, -16], [16, 2], [-8, 12], [12, 14]]) {
        ctx.beginPath();
        ctx.arc(x + dx, y + dy, 3.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    if (flaw.kind === FLAW_KINDS.CHIPPED_LIP) {
      ctx.fillStyle = '#241207';
      ctx.beginPath();
      ctx.moveTo(x - 26, box.y - 2);
      ctx.lineTo(x + 4, y + 22);
      ctx.lineTo(x + 30, box.y - 2);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,235,200,0.8)';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(x - 26, box.y + 1);
      ctx.lineTo(x + 4, y + 22);
      ctx.lineTo(x + 30, box.y + 1);
      ctx.stroke();
    }
  }
  ctx.restore();
}

export function paintVessel(ctx, box, scene, flaws, flawed, completeGlow, nowMs) {
  const cx = box.x + box.w / 2;
  // Ground shadow on the kiln shelf.
  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,0.5)';
  ctx.beginPath();
  ctx.ellipse(cx, box.y + box.h + 14, box.w * 0.40, 20, 0, 0, Math.PI * 2);
  ctx.fill();
  if (completeGlow) {
    const pulse = 0.55 + 0.18 * Math.sin(nowMs / 420);
    const halo = ctx.createRadialGradient(cx, box.y + box.h * 0.5, 40, cx, box.y + box.h * 0.5, box.w * 0.78);
    halo.addColorStop(0, `rgba(255,196,64,${pulse})`);
    halo.addColorStop(1, 'rgba(255,196,64,0)');
    ctx.fillStyle = halo;
    ctx.fillRect(box.x - box.w * 0.35, box.y - 40, box.w * 1.7, box.h + 90);
  }
  vesselPath(ctx, box, scene.shape);
  ctx.fillStyle = glazeGradient(ctx, box, scene);
  ctx.fill();
  ctx.lineWidth = 5;
  ctx.strokeStyle = 'rgba(20,10,4,0.85)';
  ctx.stroke();
  ctx.restore();
  paintBands(ctx, box, scene, flaws, flawed);
  paintWaves(ctx, box, scene);
  paintBranchAndBlossoms(ctx, box, scene, flaws, flawed);
  paintSeal(ctx, box, scene, flaws, flawed);
  if (flawed) paintFlawDefects(ctx, box, scene, flaws);
  paintGlazeSheen(ctx, box, scene.shape);
  // Mouth opening.
  const lipHalf = halfWidthAt(scene.shape, 0) * box.w;
  ctx.save();
  ctx.fillStyle = '#160b04';
  ctx.beginPath();
  ctx.ellipse(cx, box.y + 3, lipHalf, 11, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,240,210,0.65)';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.restore();
}
