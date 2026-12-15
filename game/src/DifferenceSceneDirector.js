// DifferenceSceneDirector: which vessel pair is on the kiln shelf right now.
// Each scene is a contrasting porcelain body (celadon, cobalt blue-and-white, amber
// wood-fired, ivory) with its own silhouette, so every round and every screenshot
// panel reads as a different firing, never a recolour of the last one.

export const VESSEL_SHAPES = {
  MEIPING: 'meiping',
  GOURD: 'gourd',
  BOTTLE: 'bottle',
  WIDE_JAR: 'wide-jar',
};

// Silhouette profiles: [v down the vessel, half-width as a fraction of the box].
const SHAPE_PROFILES = {
  [VESSEL_SHAPES.MEIPING]: [
    [0.0, 0.20], [0.035, 0.185], [0.09, 0.17], [0.16, 0.30], [0.24, 0.47],
    [0.38, 0.50], [0.58, 0.46], [0.78, 0.38], [0.92, 0.30], [0.97, 0.31], [1.0, 0.29],
  ],
  [VESSEL_SHAPES.GOURD]: [
    [0.0, 0.17], [0.04, 0.16], [0.10, 0.20], [0.20, 0.34], [0.32, 0.36],
    [0.44, 0.27], [0.56, 0.38], [0.72, 0.50], [0.86, 0.46], [0.96, 0.33], [1.0, 0.31],
  ],
  [VESSEL_SHAPES.BOTTLE]: [
    [0.0, 0.16], [0.05, 0.15], [0.18, 0.145], [0.30, 0.24], [0.42, 0.44],
    [0.56, 0.50], [0.74, 0.46], [0.90, 0.36], [0.97, 0.30], [1.0, 0.28],
  ],
  [VESSEL_SHAPES.WIDE_JAR]: [
    [0.0, 0.34], [0.04, 0.35], [0.10, 0.33], [0.18, 0.45], [0.30, 0.50],
    [0.52, 0.50], [0.74, 0.45], [0.90, 0.36], [0.97, 0.33], [1.0, 0.31],
  ],
};

export function shapeProfile(shape) {
  return SHAPE_PROFILES[shape];
}

export function halfWidthAt(shape, v) {
  const profile = SHAPE_PROFILES[shape];
  if (v <= 0) return profile[0][1];
  for (let i = 1; i < profile.length; i++) {
    if (v <= profile[i][0]) {
      const [v0, w0] = profile[i - 1];
      const [v1, w1] = profile[i];
      const t = (v - v0) / (v1 - v0);
      return w0 + (w1 - w0) * (t * t * (3 - 2 * t));
    }
  }
  return profile[profile.length - 1][1];
}

const SCENES = [
  {
    name: 'Celadon Meiping',
    shape: VESSEL_SHAPES.MEIPING,
    seed: 11,
    glazeTop: '#cdeeda', glazeMid: '#74bd96', glazeBot: '#2c6a4e',
    ink: '#17473a', accent: '#2456a8', blossom: '#fdf3dc', band: '#1d5c44',
    seal: '#c8352a', shelf: '#3a2417',
  },
  {
    name: 'Cobalt Gourd',
    shape: VESSEL_SHAPES.GOURD,
    seed: 23,
    glazeTop: '#f4f7fd', glazeMid: '#c7d8f4', glazeBot: '#7d9fd0',
    ink: '#1d3f9e', accent: '#122c72', blossom: '#ffffff', band: '#1d3f9e',
    seal: '#c8352a', shelf: '#2c1c12',
  },
  {
    name: 'Amber Wood-Fired Bottle',
    shape: VESSEL_SHAPES.BOTTLE,
    seed: 37,
    glazeTop: '#f8cd8d', glazeMid: '#cf7c34', glazeBot: '#6e3418',
    ink: '#4a1f0d', accent: '#ffd27a', blossom: '#ffe9c4', band: '#5a2a12',
    seal: '#8f1d12', shelf: '#241207',
  },
  {
    name: 'Ivory Wide Jar',
    shape: VESSEL_SHAPES.WIDE_JAR,
    seed: 41,
    glazeTop: '#fff9ec', glazeMid: '#f0dfba', glazeBot: '#c9a86a',
    ink: '#8a6a2f', accent: '#b8860b', blossom: '#ffffff', band: '#a37c2c',
    seal: '#c8352a', shelf: '#33200f',
  },
];

export class DifferenceSceneDirector {
  constructor() {
    this.sceneIndex = 0;
  }

  currentScene() {
    return SCENES[this.sceneIndex % SCENES.length];
  }

  sceneByIndex(index) {
    return SCENES[((index % SCENES.length) + SCENES.length) % SCENES.length];
  }

  advanceScene() {
    this.sceneIndex += 1;
    return this.currentScene();
  }

  // Screenshot states are real game states, staged deterministically: the same
  // found-sequence, combo and heat a player reaches by playing.
  shotState(shotName) {
    const states = {
      cover: { scene: 0, foundIds: [0, 3, 2], combo: 3, heat: 0.42, pouring: true, miss: null, reticle: null },
      first: { scene: 1, foundIds: [3], combo: 1, heat: 0.18, pouring: true, miss: null, reticle: { side: 'right', u: 0.62, v: 0.76 } },
      miss: { scene: 2, foundIds: [0, 1, 3, 4], combo: 0, heat: 0.86, pouring: false, miss: { side: 'right', u: 0.52, v: 0.48, seed: 2.4 }, reticle: null },
      complete: { scene: 3, foundIds: [0, 1, 2, 3, 4, 5, 6], combo: 7, heat: 0.30, pouring: false, miss: null, reticle: null },
    };
    return states[shotName] || null;
  }
}
