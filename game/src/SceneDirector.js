// Scene director: the four dossier states of the same dense workshop —
// cover peak action, first find, kiln miss at high heat, completed vein.
// Panel palettes escalate while the scene and differences stay identical,
// so progression between frames is readable at contact-sheet size.

import { DIFFERENCES } from './DenseWorkshopScene.js';

export const TOTAL_DIFFERENCES = DIFFERENCES.length;

export function differenceById(id) {
  return DIFFERENCES.find((d) => d.id === id);
}

export function freshState() {
  return {
    found: [],
    combo: 0,
    heat: 18,
    overfired: false,
    palette: 'dawn',
    cracks: [],
    bursts: [],
    hintId: null,
    ladleAt: null,
    message: '',
  };
}

export function shotState(name) {
  const s = freshState();
  if (name === 'cover') {
    s.found = ['moon-sun', 'sign-word', 'vase-glaze', 'flame-colour', 'centre-motif', 'cat-colour'];
    s.combo = 6;
    s.heat = 42;
    s.palette = 'dawn';
    s.ladleAt = { x: 640, y: 104, scale: 1.05 };
  } else if (name === 'first') {
    s.found = ['cat-colour'];
    s.combo = 1;
    s.heat = 18;
    s.palette = 'cobalt';
    s.ladleAt = { x: 760, y: 470, scale: 0.8 };
  } else if (name === 'miss') {
    s.found = ['moon-sun', 'bowl-stack', 'jar-lid', 'sign-word', 'bucket-gold'];
    s.combo = 0;
    s.heat = 86;
    s.palette = 'amber';
    s.cracks = [{ x: 320, y: 300, seed: 1.7 }, { x: 470, y: 210, seed: 4.1 }];
  } else if (name === 'complete') {
    s.found = ['moon-sun', 'hanging-plant', 'jar-lid', 'sign-word', 'lamp-lit', 'clock-hands', 'vase-glaze', 'flower-colour', 'flame-colour', 'bucket-gold', 'rug-stripe', 'cat-colour', 'bowl-stack', 'centre-motif'];
    s.combo = 14;
    s.heat = 36;
    s.palette = 'ivory';
    s.ladleAt = { x: 640, y: 100, scale: 0.95 };
  }
  s.total = TOTAL_DIFFERENCES;
  return s;
}

export function applyFind(state, id) {
  if (state.found.includes(id)) return false;
  state.found.push(id);
  state.combo += 1;
  state.hintId = null;
  return true;
}

export function applyMiss(state, x, y) {
  state.combo = 0;
  state.cracks.push({ x, y, seed: (x * 7 + y * 13) % 6.28 });
  if (state.cracks.length > 5) state.cracks.shift();
}
