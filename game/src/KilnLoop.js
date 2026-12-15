// Kiln & Crackle loop: two dense workshop panels, fourteen differences,
// thick gold vein joining finds on both panels, kiln heat pressure.
// Cover frame is live peak action from second zero — no menu, no title gate.

import { DIFFERENCES, PALETTES, paintWorkshopPanel } from './DenseWorkshopScene.js';
import { paintGoldVein, paintFoundRing, paintGoldLadle } from './GoldVeinCombo.js';
import { paintHud, paintPanelPlaque } from './HudMarkerPainter.js';
import { paintRedCrack, paintGoldBurst, paintHintPulse } from './FracturePainter.js';
import { freshState, shotState, applyFind, applyMiss, differenceById, TOTAL_DIFFERENCES } from './SceneDirector.js';
import { bindInput, nearestDifference, PANEL_LEFT_X, PANEL_RIGHT_X, PANEL_Y } from './InputController.js';
import { tickHeat, stokeHeat, ventHeat, heatGlow } from './HeatSimulation.js';
import { playFind, playMiss, playComplete } from './AudioSynth.js';
import { roundedRect } from './VesselShapePainter.js';

const W = 1280;
const H = 720;

export function bootKilnGame() {
  const canvas = document.getElementById('game');
  const status = document.getElementById('status');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  const params = new URLSearchParams(location.search);
  const shot = params.get('shot');
  let state = shot ? shotState(shot) : freshState();
  state.total = TOTAL_DIFFERENCES;
  const reticle = { x: 300, y: 274, visible: false };
  let last = performance.now();
  const start = last;

  function fit() {
    const scale = Math.min(innerWidth / W, innerHeight / H);
    canvas.style.width = `${Math.floor(W * scale)}px`;
    canvas.style.height = `${Math.floor(H * scale)}px`;
  }
  fit();
  addEventListener('resize', fit);

  function announce(text) {
    if (status) status.textContent = text;
  }

  function claim(local) {
    if (shot || state.overfired) return;
    const hit = nearestDifference(local, DIFFERENCES, state.found);
    if (hit) {
      applyFind(state, hit.id);
      ventHeat(state);
      state.bursts.push({ x: hit.x, y: hit.y, seed: state.found.length });
      state.ladleAt = { x: (local.panel ? PANEL_RIGHT_X : PANEL_LEFT_X) + hit.x + 56, y: PANEL_Y + hit.y - 96, scale: 0.85 };
      playFind(state.combo);
      announce(`Found ${state.found.length} of ${TOTAL_DIFFERENCES}: ${hit.label}. Combo ${state.combo}.`);
      if (state.found.length === TOTAL_DIFFERENCES) {
        playComplete();
        announce('All fourteen differences found. The gold vein is complete.');
      }
    } else {
      applyMiss(state, local.x, local.y);
      stokeHeat(state);
      playMiss();
      announce(`Miss. Combo broken, kiln heat ${Math.round(state.heat)} percent.`);
    }
  }

  bindInput(canvas, {
    onClaim: claim,
    onHint() {
      const left = DIFFERENCES.filter((d) => !state.found.includes(d.id));
      if (left.length) {
        state.hintId = left[Math.floor(Math.random() * left.length)].id;
        announce(`Hint: ${differenceById(state.hintId).label}.`);
      }
    },
    onReset() {
      state = freshState();
      state.total = TOTAL_DIFFERENCES;
      announce('New firing. Spot fourteen differences.');
    },
    onReticle(key) {
      reticle.visible = true;
      if (key === 'ArrowLeft') reticle.x = Math.max(10, reticle.x - 24);
      if (key === 'ArrowRight') reticle.x = Math.min(590, reticle.x + 24);
      if (key === 'ArrowUp') reticle.y = Math.max(10, reticle.y - 24);
      if (key === 'ArrowDown') reticle.y = Math.min(538, reticle.y + 24);
    },
    onReticleClaim() {
      claim({ panel: 0, x: reticle.x, y: reticle.y });
    },
  });

  function paintPanel(panelX, variant, time) {
    ctx.save();
    roundedRect(ctx, panelX, PANEL_Y, 600, 548, 18);
    ctx.clip();
    ctx.translate(panelX, PANEL_Y);
    paintWorkshopPanel(ctx, variant, PALETTES[state.palette], state.heat, time);
    const glow = heatGlow(state.heat);
    if (glow > 0) {
      ctx.fillStyle = `rgba(255,80,20,${glow * 0.16})`;
      ctx.fillRect(0, 0, 600, 548);
    }
    const points = state.found.map((id) => differenceById(id));
    paintGoldVein(ctx, points, time);
    state.found.forEach((id, i) => {
      const d = differenceById(id);
      paintFoundRing(ctx, d.x, d.y, i + 1);
    });
    for (const crack of state.cracks) paintRedCrack(ctx, crack.x, crack.y, crack.seed);
    for (const burst of state.bursts) paintGoldBurst(ctx, burst.x, burst.y, time, burst.seed);
    if (state.hintId) {
      const d = differenceById(state.hintId);
      paintHintPulse(ctx, d.x, d.y, time);
    }
    ctx.restore();
    ctx.save();
    roundedRect(ctx, panelX, PANEL_Y, 600, 548, 18);
    ctx.lineWidth = 5;
    ctx.strokeStyle = '#8a5522';
    ctx.stroke();
    ctx.restore();
  }

  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    const time = shot ? 2.4 : (now - start) / 1000;
    if (!shot && state.found.length < TOTAL_DIFFERENCES) tickHeat(state, dt, true);

    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, '#241005');
    bg.addColorStop(1, '#120702');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    paintPanel(PANEL_LEFT_X, false, time);
    paintPanel(PANEL_RIGHT_X, true, time);
    paintPanelPlaque(ctx, PANEL_LEFT_X + 26, 'A');
    paintPanelPlaque(ctx, PANEL_RIGHT_X + 26, 'B');

    if (reticle.visible && !shot) {
      ctx.save();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(PANEL_LEFT_X + reticle.x, PANEL_Y + reticle.y, 20, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.arc(PANEL_RIGHT_X + reticle.x, PANEL_Y + reticle.y, 20, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
    }

    if (state.ladleAt) {
      paintGoldLadle(ctx, state.ladleAt.x, state.ladleAt.y, state.ladleAt.scale, -0.32, time);
    }
    if (state.overfired && !shot) {
      ctx.save();
      ctx.fillStyle = 'rgba(60,8,0,0.72)';
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#ffd970';
      ctx.font = 'bold 52px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('OVERFIRED', 640, 330);
      ctx.font = '24px Georgia, serif';
      ctx.fillStyle = '#f2d8a7';
      ctx.fillText(`found ${state.found.length} of ${TOTAL_DIFFERENCES} — press R for a new firing`, 640, 378);
      ctx.restore();
    }
    paintHud(ctx, state);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
