// KilnGameLoop: the live firing. Two vessels on the shelf from the first frame,
// no menu: hunt the seven flaws, pour gold into each find, grow the vein, and beat
// the kiln heat. Completing a vessel shelves the next firing; overfiring pulls the
// pair and starts the hunt again on a fresh vessel.

import { KintsugiFractureEngine, drawMissCrackSpread } from './KintsugiFractureEngine.js';
import { GoldVeinComboSystem, paintGoldVein, paintGoldPour } from './GoldVeinComboSystem.js';
import { DifferenceSceneDirector } from './DifferenceSceneDirector.js';
import { paintVessel } from './PorcelainVesselRenderer.js';
import { KilnHeatSimulation, paintKilnInterior, paintKilnShelf } from './KilnHeatSimulation.js';
import { SpotInputController, paintReticle } from './SpotInputController.js';
import { KilnAudioSynth } from './KilnAudioSynth.js';
import {
  paintTitle, paintFoundCounter, paintHeatGauge, paintComboBadge,
  paintFoundMarkers, paintHintShimmer, paintBanner, paintControlsHint,
} from './HudAndMarkerPainter.js';

export const STAGE_LAYOUT = {
  width: 1280,
  height: 720,
  shelfY: 676,
  leftBox: { x: 96, y: 148, w: 452, h: 528 },
  rightBox: { x: 732, y: 148, w: 452, h: 528 },
};

export class KilnGameLoop {
  constructor(canvas, statusElement) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.statusElement = statusElement;
    this.director = new DifferenceSceneDirector();
    this.heat = new KilnHeatSimulation();
    this.vein = new GoldVeinComboSystem();
    this.audio = new KilnAudioSynth();
    this.paused = false;
    this.banner = null;
    this.miss = null;
    this.hintFlaw = null;
    this.hintUntilMs = 0;
    this.lastFrameMs = performance.now();
    this.input = new SpotInputController(canvas, STAGE_LAYOUT, {
      onMark: (spot) => this.markSpot(spot),
      onHint: () => this.askHint(),
      onRestart: () => this.shelveFreshFiring(true),
      onPause: () => { this.paused = !this.paused; },
    });
    this.shelveFreshFiring(false);
    this.applyShotStateFromUrl();
    requestAnimationFrame((nowMs) => this.frame(nowMs));
  }

  shelveFreshFiring(advance) {
    if (advance) this.director.advanceScene();
    this.scene = this.director.currentScene();
    this.fractures = new KintsugiFractureEngine(this.scene.seed);
    this.vein = new GoldVeinComboSystem();
    this.heat.reset(0.12);
    this.miss = null;
    this.banner = null;
    this.hintFlaw = null;
    this.announce(`${this.scene.name}: find the seven flaws before the kiln overfires.`);
  }

  announce(text) {
    if (this.statusElement) this.statusElement.textContent = text;
  }

  markSpot(spot) {
    if (this.paused || this.banner) return;
    const flaw = this.fractures.flawAt(spot.u, spot.v);
    const nowMs = performance.now();
    if (flaw) {
      this.fractures.markFound(flaw);
      const combo = this.vein.registerFind(flaw, nowMs);
      this.miss = null;
      this.hintFlaw = null;
      this.audio.playFindChime(combo);
      this.announce(`Flaw ${this.fractures.foundCount()} of 7 mended with gold. Combo ${combo}.`);
      if (this.fractures.isComplete()) this.completeFiring(nowMs);
    } else {
      this.vein.breakCombo();
      this.heat.stokeFromMiss();
      this.miss = { side: spot.side, u: spot.u, v: spot.v, seed: spot.u * 9 + spot.v * 5, atMs: nowMs };
      this.audio.playMissCrack();
      this.announce('A miss: the crack spreads and the kiln stokes hotter.');
      if (this.heat.overfired) this.overfireFiring();
    }
  }

  askHint() {
    if (this.paused || this.banner) return;
    const reticle = this.input.reticle;
    this.hintFlaw = this.fractures.nearestUnfound(reticle.u, reticle.v);
    this.hintUntilMs = performance.now() + 1400;
    this.heat.payForHint();
    this.audio.playHintShimmer();
  }

  completeFiring(nowMs) {
    this.audio.playCompletionChord();
    this.banner = {
      headline: 'KINTSUGI COMPLETE',
      subline: 'the vein holds · a fresh firing is shelved',
      untilMs: nowMs + 2600,
      then: () => { this.heat.coolAfterCompletion(); this.shelveFreshFiring(true); },
    };
    this.announce('All seven flaws mended. The gold vein holds.');
  }

  overfireFiring() {
    this.audio.playOverfireRumble();
    this.banner = {
      headline: 'KILN OVERFIRED',
      subline: 'the pair is pulled · a fresh firing is shelved',
      untilMs: performance.now() + 2400,
      then: () => this.shelveFreshFiring(true),
    };
  }

  applyShotStateFromUrl() {
    const params = new URLSearchParams(window.location.search);
    const shot = this.director.shotState(params.get('shot'));
    if (!shot) return;
    this.director.sceneIndex = shot.scene;
    this.shelveFreshFiring(false);
    const nowMs = performance.now();
    for (const flawId of shot.foundIds) {
      const flaw = this.fractures.flaws[flawId];
      this.fractures.markFound(flaw);
      this.vein.combo += 1;
      this.vein.pourFlaw = flaw;
    }
    this.vein.combo = shot.combo;
    this.vein.bestCombo = shot.combo;
    if (shot.pouring && this.vein.pourFlaw) {
      this.vein.registerFind(this.vein.pourFlaw, nowMs - 260);
      this.vein.combo = shot.combo;
    } else {
      this.vein.pourFlaw = null;
    }
    this.heat.reset(shot.heat);
    this.miss = shot.miss ? { ...shot.miss, atMs: nowMs } : null;
    if (shot.reticle) this.input.showReticleAt(shot.reticle.side, shot.reticle.u, shot.reticle.v);
    if (this.fractures.isComplete()) {
      this.banner = null;
    }
    this.shotFrozen = true;
  }

  frame(nowMs) {
    const deltaSeconds = Math.min(0.05, (nowMs - this.lastFrameMs) / 1000);
    this.lastFrameMs = nowMs;
    if (!this.paused && !this.shotFrozen) {
      this.heat.tick(deltaSeconds, !this.banner);
      if (this.heat.overfired && !this.banner) this.overfireFiring();
      if (this.banner && nowMs > this.banner.untilMs) {
        const next = this.banner.then;
        this.banner = null;
        next();
      }
    }
    this.paint(nowMs);
    requestAnimationFrame((nextMs) => this.frame(nextMs));
  }

  paint(nowMs) {
    const ctx = this.ctx;
    const { width, height, leftBox, rightBox } = STAGE_LAYOUT;
    paintKilnInterior(ctx, width, height, this.heat.heat, nowMs);
    paintKilnShelf(ctx, width, STAGE_LAYOUT.shelfY, this.scene);
    const complete = this.fractures.isComplete();
    paintVessel(ctx, leftBox, this.scene, this.fractures.flaws, false, complete, nowMs);
    paintVessel(ctx, rightBox, this.scene, this.fractures.flaws, true, complete, nowMs);
    paintGoldVein(ctx, this.fractures.foundSequence, rightBox, nowMs, complete);
    if (this.miss) {
      const missBox = this.miss.side === 'left' ? leftBox : rightBox;
      drawMissCrackSpread(ctx, this.miss, missBox, this.heat.heat, nowMs);
    }
    if (this.hintFlaw && nowMs < this.hintUntilMs) {
      paintHintShimmer(ctx, this.hintFlaw, rightBox, nowMs);
    }
    paintGoldPour(ctx, this.vein, rightBox, nowMs);
    paintFoundMarkers(ctx, this.fractures.foundSequence, leftBox, rightBox, nowMs);
    paintReticle(ctx, this.input.reticle, STAGE_LAYOUT, nowMs);
    paintTitle(ctx, width);
    paintFoundCounter(ctx, this.fractures.foundCount(), this.fractures.flaws.length);
    paintHeatGauge(ctx, this.heat.heat, this.heat.heatPercent());
    paintComboBadge(ctx, this.vein.combo, width, nowMs);
    if (this.banner) paintBanner(ctx, width, this.banner.headline, this.banner.subline);
    if (this.paused) paintBanner(ctx, width, 'PAUSED', 'press P to return to the kiln');
    paintControlsHint(ctx, width, height);
  }
}

export function bootKilnGame() {
  const canvas = document.getElementById('game');
  const status = document.getElementById('status');
  const resize = () => {
    const scale = Math.min(window.innerWidth / STAGE_LAYOUT.width, window.innerHeight / STAGE_LAYOUT.height);
    canvas.style.width = `${STAGE_LAYOUT.width * scale}px`;
    canvas.style.height = `${STAGE_LAYOUT.height * scale}px`;
  };
  canvas.width = STAGE_LAYOUT.width;
  canvas.height = STAGE_LAYOUT.height;
  window.addEventListener('resize', resize);
  resize();
  return new KilnGameLoop(canvas, status);
}
