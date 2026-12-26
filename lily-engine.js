/**
 * 3D ASCII Neon Lily Bouquet Engine
 * Faithful real-time HTML5 Canvas port of the Python/Pygame/NumPy lily artwork,
 * enhanced with gentle 3D sway, bloom-in animation, twinkling sparkles, and pointer parallax.
 */
(function (global) {
  "use strict";

  const BASE_WIDTH = 1080;
  const BASE_HEIGHT = 1920;
  const BACKGROUND = [4, 2, 3];
  const SEED = 11;
  const VIEW_WIDTH = 1.0;

  // x, y, z, axis, size, spin, nod (deg), petal shine, stamen glow, anther palette, stamen axis
  const LILIES = [
    [0.53, 0.59, 0.0, [0.03, 0.62, 0.78], 0.52, 8.0, -0.373, 0.9943, 1.0465, 0, [0.03, 0.74, 0.67]],
    [0.29, 1.13, 0.06, [-0.5, 0.42, 0.75], 0.49, 22.0, -1.732, 0.9218, 0.9738, 1, [-0.4, 0.55, 0.73]],
  ];

  const PETAL_WIDTH = 0.31;
  const SEPAL_WIDTH = 0.23;
  const PETAL_STEPS = [132, 40];
  const PETAL_PROFILE = [
    [24.0, 42.87, 61.74, 80.69, 101.64, 126.47],
    [27.85, 48.65, 67.52, 88.39, 111.26, 136.1],
  ];
  const PETAL_CLOSED_PROFILE = [
    [6.0, 10.0, 14.0, 18.0, 22.0, 26.0],
    [8.0, 13.0, 18.0, 23.0, 28.0, 34.0],
  ];
  const PETAL_SPREAD = 0.983;
  const STAMEN_SCALE = 0.9756;
  const PETAL_CUP = 0.17;
  const PETAL_RUFFLE = 0.05;
  const FILAMENT_REACH = 0.7;
  const FILAMENT_SPREAD = 0.24;
  const PISTIL_REACH = 0.84;
  const ANTHER_LENGTH = 0.13;
  const ANTHER_RADIUS = 0.016;
  const ANTHER_BLEND = 0.9;
  const ANTHER_LIFT = 0.6;

  const BUD_BASE = [0.69, 1.31, 0.03];
  const BUD_AXIS = [0.36, 0.9, 0.25];
  const BUD_LENGTH = 0.56;
  const BUD_RADIUS = 0.098;
  const BUD_TWIST = 50.0;
  const BUD_NOD = -1.903;
  const BUD_GLOW = 0.9239;

  const STEMS = [
    [[[0.54, 0.66], [0.56, 0.98], [0.6, 1.38], [0.61, 1.84]], 0.01],
    [[[0.33, 1.17], [0.44, 1.36], [0.56, 1.58], [0.59, 1.84]], 0.009],
    [[[0.69, 1.31], [0.68, 1.47], [0.65, 1.64], [0.62, 1.84]], 0.008],
  ];
  const STEM_DEPTH = -0.04;

  const LEAVES = [
    [[[0.55, 0.84], [0.68, 0.76], [0.82, 0.71], [0.95, 0.62]], 0.034, 60.0, -0.02],
    [[[0.58, 1.34], [0.72, 1.24], [0.85, 1.16], [0.97, 1.03]], 0.03, -50.0, 0.02],
    [[[0.56, 1.5], [0.43, 1.43], [0.3, 1.37], [0.17, 1.24]], 0.03, 40.0, 0.03],
    [[[0.6, 1.64], [0.68, 1.5], [0.78, 1.42], [0.9, 1.36]], 0.024, -30.0, 0.04],
  ];
  const LEAF_FOLD = 0.25;
  const FIBERS = 120;
  const FIBER_ROOT = [0.6, 1.84];
  const FIBER_TARGETS = [
    [0.53, 0.64], [0.33, 1.17], [0.69, 1.31], [0.93, 0.63], [0.96, 1.04], [0.12, 1.3],
    [0.1, 0.92], [0.88, 0.9], [0.42, 0.82], [0.82, 1.38], [0.58, 0.75], [0.45, 1.05],
    [0.25, 1.42], [0.75, 1.02],
  ];
  const FIBER_WIDTH = 0.0045;

  const SWAY = 4.949;
  const ROLL = 0.6046;
  const CAUSTIC = 1.3;
  const CAUSTIC_SHARPNESS = 10;
  const CAUSTIC_ANGLE = 1.7136;
  const SPARKLES = 300;
  const GLITTER = 140;
  const GLITTER_SPREAD = 0.22;
  const SPARK_ARM = 0.7;
  const DETAIL_CELL = 3.5e-5;

  const SMOKE_LIGHT = 430.0;
  const SMOKE_LINES = [4, 12];
  const SMOKE_SHARPNESS = 10;
  const SMOKE_ANGLE = 1.7136;
  const SMOKE_VEIL = 0.45;
  const SMOKE_EDGE = 0.9;
  const SMOKE_WISP = 0.8;
  const SMOKE_HAZE = 0.03;
  const SMOKE_COVER = [0.18, 0.58];
  const SMOKE_REACH = 0.13;
  const SMOKE_AURA = 1.8;
  const SMOKE_TOP = 0.4;

  const CELL_FILL = 0.45;
  const SMOOTHING = 0.6;
  const BRIGHTNESS = 1.1;
  const CHAR_GAIN = 1.0;
  const EXPOSURE = 1.0;
  const WHITE_POINT = [520.0, 1800.0];
  const NEON_SHARE = 0.45;
  const GLOW_RADII = [2, 7, 22];
  const GLOW_GAINS = [0.4, 0.36, 0.24];

  const PETAL_PINK = [242, 98, 162];
  const PETAL_DEEP = [208, 46, 124];
  const PETAL_RIM = [255, 228, 242];
  const PETAL_MIDRIB = [255, 196, 218];
  const PETAL_THROAT = [255, 232, 224];
  const PETAL_LIGHT = 0.53;
  const RIM_LIGHT = 1.0;
  const MIDRIB_LIGHT = 0.5;
  const THROAT_LIGHT = 0.3;
  const VEINS = 7;
  const VEIN_LIGHT = 0.45;

  const BUD_PINK = [238, 120, 164];
  const BUD_DEEP = [214, 74, 136];
  const BUD_LIGHT = 0.65;
  const SEAM_LIGHT = 1.4;

  const STEM_COLOR = [186, 228, 160];
  const STEM_LIGHT = 0.45;
  const LEAF_COLOR = [160, 214, 146];
  const LEAF_RIM = [236, 255, 224];
  const LEAF_LIGHT = 0.6;

  const FIBER_COLORS = [
    [214, 240, 180],
    [255, 238, 204],
    [255, 214, 168],
    [255, 192, 212],
  ];
  const FIBER_CHANCE = [0.35, 0.3, 0.2, 0.15];
  const FIBER_LIGHT = 1.1;

  const FILAMENT_COLOR = [255, 230, 222];
  const PISTIL_COLOR = [252, 238, 220];
  const FILAMENT_LIGHT = 2.4;
  const STIGMA_COLOR = [246, 214, 206];
  const ANTHER_COLORS = [
    [[104, 20, 50], [178, 52, 88]],
    [[150, 78, 34], [232, 150, 72]],
  ];

  const SMOKE_COPPER = [218, 110, 132];
  const SMOKE_ROSE = [240, 136, 182];
  const SMOKE_CREST = [255, 214, 232];
  const SPARK_COLOR = [255, 250, 255];
  const NEON_GLOW = [255, 105, 170];
  const KIND_GLOW = [0.22, 0.65, 0.5, 0.55, 0.45, 0.2, 2.2, 0.5];

  const SMOKE_M = 0;
  const PETAL_M = 1;
  const GREEN_M = 2;
  const FILAMENT_M = 3;
  const ANTHER_M = 4;
  const STIGMA_M = 5;
  const SPARK_M = 6;
  const PISTIL_M = 7;

  const RAMPS = [" .,:;~", ".,:;+*#", ".,:;+*", ".:+*", ".:;+*", ".:+*", ".+*", "=+*"];
  const LUMA = [0.3, 0.59, 0.11];
  const TAU = Math.PI * 2;
  const HALF = BASE_HEIGHT / BASE_WIDTH / 2;

  const LIGHT_DIR = normalize3([-0.3, 0.6, 0.74]);

  // Deterministic PRNG (Mulberry32)
  class RNG {
    constructor(seed) {
      this.state = seed >>> 0;
      this.spare = null;
    }
    random() {
      let t = (this.state += 0x6d2b79f5);
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    }
    uniform(lo, hi) {
      return lo + (hi - lo) * this.random();
    }
    normal(mean = 0, std = 1) {
      if (this.spare !== null) {
        const val = this.spare;
        this.spare = null;
        return mean + std * val;
      }
      let u = 0, v = 0;
      while (u === 0) u = this.random();
      while (v === 0) v = this.random();
      const mag = Math.sqrt(-2.0 * Math.log(u));
      this.spare = mag * Math.sin(TAU * v);
      return mean + std * mag * Math.cos(TAU * v);
    }
    integers(lo, hi) {
      return lo + Math.floor(this.random() * (hi - lo));
    }
    choice(probs) {
      const r = this.random();
      let acc = 0;
      for (let i = 0; i < probs.length; i++) {
        acc += probs[i];
        if (r <= acc) return i;
      }
      return probs.length - 1;
    }
  }

  function clamp(x, lo, hi) {
    return x < lo ? lo : x > hi ? hi : x;
  }

  function smoothstep(lo, hi, x) {
    const t = clamp((x - lo) / (hi - lo), 0, 1);
    return t * t * (3 - 2 * t);
  }

  function spike(x, power) {
    let result = 1;
    let base = x;
    let p = power;
    while (p > 0) {
      if (p & 1) result *= base;
      p >>= 1;
      if (p > 0) base *= base;
    }
    return result;
  }

  function world(x, y, z = 0) {
    return [x - 0.5, HALF - y, z];
  }

  function normalize3(v) {
    const len = Math.hypot(v[0], v[1], v[2]) || 1e-9;
    return [v[0] / len, v[1] / len, v[2] / len];
  }

  function cross3(a, b) {
    return [
      a[1] * b[2] - a[2] * b[1],
      a[2] * b[0] - a[0] * b[2],
      a[0] * b[1] - a[1] * b[0],
    ];
  }

  function matMul(A, B) {
    const out = new Float32Array(9);
    for (let r = 0; r < 3; r++) {
      const r3 = r * 3;
      for (let c = 0; c < 3; c++) {
        out[r3 + c] =
          A[r3] * B[c] +
          A[r3 + 1] * B[3 + c] +
          A[r3 + 2] * B[6 + c];
      }
    }
    return out;
  }

  function matT(M) {
    return new Float32Array([
      M[0], M[3], M[6],
      M[1], M[4], M[7],
      M[2], M[5], M[8],
    ]);
  }

  function vecMat(v, M) {
    return [
      v[0] * M[0] + v[1] * M[3] + v[2] * M[6],
      v[0] * M[1] + v[1] * M[4] + v[2] * M[7],
      v[0] * M[2] + v[1] * M[5] + v[2] * M[8],
    ];
  }

  function rotation(axis, angle) {
    const [x, y, z] = normalize3(axis);
    const c = Math.cos(angle);
    const s = Math.sin(angle);
    const k = 1 - c;
    return new Float32Array([
      c + x * x * k, x * y * k - z * s, x * z * k + y * s,
      y * x * k + z * s, c + y * y * k, y * z * k - x * s,
      z * x * k - y * s, z * y * k + x * s, c + z * z * k,
    ]);
  }

  function flowerFrame(axis, spin) {
    const ax = normalize3(axis);
    const side = normalize3(cross3(ax, [0, 0, 1]));
    const front = cross3(side, ax);
    const c = Math.cos(spin);
    const s = Math.sin(spin);
    return new Float32Array([
      c * side[0] + s * front[0], c * side[1] + s * front[1], c * side[2] + s * front[2],
      ax[0], ax[1], ax[2],
      c * front[0] - s * side[0], c * front[1] - s * side[1], c * front[2] - s * side[2],
    ]);
  }

  function valueNoise(x, y, seed) {
    const xi = Math.floor(x);
    const yi = Math.floor(y);
    const fx = smoothstep(0, 1, x - xi);
    const fy = smoothstep(0, 1, y - yi);

    const corner = (i, j) => {
      const h = Math.sin((xi + i) * 127.1 + (yi + j) * 311.7 + seed * 74.7) * 43758.5453;
      return h - Math.floor(h);
    };
    const c00 = corner(0, 0);
    const c10 = corner(1, 0);
    const c01 = corner(0, 1);
    const c11 = corner(1, 1);
    const top = c00 + (c10 - c00) * fx;
    const bot = c01 + (c11 - c01) * fx;
    return top + (bot - top) * fy;
  }

  function fbm(x, y, octaves, seed) {
    let total = 0;
    let amp = 0.5;
    let norm = 0;
    let px = x;
    let py = y;
    for (let k = 0; k < octaves; k++) {
      total += amp * valueNoise(px, py, seed + k);
      norm += amp;
      px = px * 2.03 + 1.7;
      py = py * 2.03 + 9.2;
      amp *= 0.5;
    }
    return total / norm;
  }

  function bezier(points, n) {
    const out = new Float32Array(n * 3);
    const p0 = points[0], p1 = points[1], p2 = points[2], p3 = points[3];
    for (let i = 0; i < n; i++) {
      const t = n > 1 ? i / (n - 1) : 0;
      const u = 1 - t;
      const b0 = u * u * u;
      const b1 = 3 * u * u * t;
      const b2 = 3 * u * t * t;
      const b3 = t * t * t;
      const idx = i * 3;
      out[idx] = b0 * p0[0] + b1 * p1[0] + b2 * p2[0] + b3 * p3[0];
      out[idx + 1] = b0 * p0[1] + b1 * p1[1] + b2 * p2[1] + b3 * p3[1];
      out[idx + 2] = b0 * p0[2] + b1 * p1[2] + b2 * p2[2] + b3 * p3[2];
    }
    return out;
  }

  function gradientPath(path, n) {
    const g = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const i0 = i === 0 ? 0 : i - 1;
      const i1 = i === n - 1 ? n - 1 : i + 1;
      const inv = i === 0 || i === n - 1 ? 1.0 : 0.5;
      g[i * 3] = (path[i1 * 3] - path[i0 * 3]) * inv;
      g[i * 3 + 1] = (path[i1 * 3 + 1] - path[i0 * 3 + 1]) * inv;
      g[i * 3 + 2] = (path[i1 * 3 + 2] - path[i0 * 3 + 2]) * inv;
    }
    return g;
  }

  function sheetArea(grid, rows, cols) {
    const area = new Float32Array(rows * cols);
    for (let r = 0; r < rows; r++) {
      const r0 = r === 0 ? 0 : r - 1;
      const r1 = r === rows - 1 ? rows - 1 : r + 1;
      const invR = r === 0 || r === rows - 1 ? 1.0 : 0.5;
      for (let c = 0; c < cols; c++) {
        const c0 = c === 0 ? 0 : c - 1;
        const c1 = c === cols - 1 ? cols - 1 : c + 1;
        const invC = c === 0 || c === cols - 1 ? 1.0 : 0.5;

        const a0 = (r0 * cols + c) * 3;
        const a1 = (r1 * cols + c) * 3;
        const dux = (grid[a1] - grid[a0]) * invR;
        const duy = (grid[a1 + 1] - grid[a0 + 1]) * invR;
        const duz = (grid[a1 + 2] - grid[a0 + 2]) * invR;

        const b0 = (r * cols + c0) * 3;
        const b1 = (r * cols + c1) * 3;
        const dvx = (grid[b1] - grid[b0]) * invC;
        const dvy = (grid[b1 + 1] - grid[b0 + 1]) * invC;
        const dvz = (grid[b1 + 2] - grid[b0 + 2]) * invC;

        const cx = duy * dvz - duz * dvy;
        const cy = duz * dvx - dux * dvz;
        const cz = dux * dvy - duy * dvx;
        area[r * cols + c] = Math.hypot(cx, cy, cz);
      }
    }
    return area;
  }

  function tube(path, n, radiusArr, around) {
    const grad = gradientPath(path, n);
    const total = n * around;
    const pos = new Float32Array(total * 3);
    const nrm = new Float32Array(total * 3);
    const area = new Float32Array(total);

    const cosA = new Float32Array(around);
    const sinA = new Float32Array(around);
    for (let j = 0; j < around; j++) {
      const ang = (TAU * j) / around;
      cosA[j] = Math.cos(ang);
      sinA[j] = Math.sin(ang);
    }

    for (let i = 0; i < n; i++) {
      const gx = grad[i * 3], gy = grad[i * 3 + 1], gz = grad[i * 3 + 2];
      const seg = Math.hypot(gx, gy, gz);
      const len = seg || 1e-9;
      const tx = gx / len, ty = gy / len, tz = gz / len;
      const ref = Math.abs(tz) > 0.9 ? [1, 0, 0] : [0, 0, 1];
      const side = normalize3(cross3([tx, ty, tz], ref));
      const up = cross3([tx, ty, tz], side);
      const rad = typeof radiusArr === "number" ? radiusArr : radiusArr[i];
      const cellA = (seg * rad * TAU) / around;
      const px = path[i * 3], py = path[i * 3 + 1], pz = path[i * 3 + 2];

      for (let j = 0; j < around; j++) {
        const rx = cosA[j] * side[0] + sinA[j] * up[0];
        const ry = cosA[j] * side[1] + sinA[j] * up[1];
        const rz = cosA[j] * side[2] + sinA[j] * up[2];
        const idx = i * around + j;
        pos[idx * 3] = px + rad * rx;
        pos[idx * 3 + 1] = py + rad * ry;
        pos[idx * 3 + 2] = pz + rad * rz;
        nrm[idx * 3] = rx;
        nrm[idx * 3 + 1] = ry;
        nrm[idx * 3 + 2] = rz;
        area[idx] = cellA;
      }
    }
    return { pos, nrm, area };
  }

  function petalColorAt(s, v) {
    const a = Math.abs(v);
    const deep =
      Math.exp(-Math.pow((a - 0.45) / 0.26, 2)) *
      smoothstep(0.12, 0.45, s) *
      smoothstep(1.0, 0.65, s);
    let r = PETAL_PINK[0] + (PETAL_DEEP[0] - PETAL_PINK[0]) * (0.75 * deep);
    let g = PETAL_PINK[1] + (PETAL_DEEP[1] - PETAL_PINK[1]) * (0.75 * deep);
    let b = PETAL_PINK[2] + (PETAL_DEEP[2] - PETAL_PINK[2]) * (0.75 * deep);

    const midrib = Math.exp(-Math.pow(v / 0.07, 2)) * smoothstep(0.95, 0.3, s);
    const throat = smoothstep(0.3, 0.04, s);
    const rim = Math.max(smoothstep(0.93, 1.0, a), smoothstep(0.96, 1.0, s));
    const signV = v > 0 ? 1 : v < 0 ? -1 : 0;
    const vein =
      spike(0.5 + 0.5 * Math.cos(Math.PI * VEINS * v + 2.5 * s * signV), 12) *
      smoothstep(0.08, 0.3, s) *
      smoothstep(0.98, 0.7, s);

    const mMix = Math.max(0.6 * midrib, 0.7 * vein);
    r += (PETAL_MIDRIB[0] - r) * mMix;
    g += (PETAL_MIDRIB[1] - g) * mMix;
    b += (PETAL_MIDRIB[2] - b) * mMix;

    r += (PETAL_THROAT[0] - r) * throat;
    g += (PETAL_THROAT[1] - g) * throat;
    b += (PETAL_THROAT[2] - b) * throat;

    r += (PETAL_RIM[0] - r) * rim;
    g += (PETAL_RIM[1] - g) * rim;
    b += (PETAL_RIM[2] - b) * rim;

    const light =
      PETAL_LIGHT * (0.75 + 0.5 * smoothstep(0.2, 0.9, a)) +
      RIM_LIGHT * rim +
      MIDRIB_LIGHT * midrib +
      THROAT_LIGHT * throat +
      VEIN_LIGHT * vein;

    return [r * light, g * light, b * light];
  }

  function interp1(x, knots, values) {
    if (x <= knots[0]) return values[0];
    const last = knots.length - 1;
    if (x >= knots[last]) return values[last];
    for (let i = 0; i < last; i++) {
      if (x <= knots[i + 1]) {
        const t = (x - knots[i]) / (knots[i + 1] - knots[i]);
        return values[i] + (values[i + 1] - values[i]) * t;
      }
    }
    return values[last];
  }

  class Lily {
    constructor(spec, rng, detail) {
      const [x, y, z, axis, size, spin, nod, shine, glow, anther, stamenAxis] = spec;
      this.STEPS = 240;
      this.steps0 = Math.max(16, Math.round(PETAL_STEPS[0] * detail));
      this.steps1 = Math.max(12, Math.round(PETAL_STEPS[1] * detail));
      this.center = world(x, y, z);
      this.size = size;
      this.shine = shine;
      this.glow = glow;
      this.frame = flowerFrame(axis, (spin * Math.PI) / 180);
      this.antherColors = ANTHER_COLORS[anther];
      const lean = rng.uniform(0, TAU);
      this.nodAxis = [Math.cos(lean), 0, Math.sin(lean)];
      this.baseNodDeg = nod;
      this.nod = rotation(this.nodAxis, (nod * Math.PI) / 180);

      const perPetal = this.steps0 * this.steps1;
      const total = 6 * perPetal;
      this.count = total;
      this.kind = new Uint8Array(total);
      this.step = new Int16Array(total);
      this.across = new Float32Array(total);
      this.lift = new Float32Array(total);
      this.cosPhi = new Float32Array(total);
      this.sinPhi = new Float32Array(total);
      this.color = new Float32Array(total * 3);

      let ptr = 0;
      for (let k = 0; k < 6; k++) {
        const kind = k % 2;
        const width = kind ? SEPAL_WIDTH : PETAL_WIDTH;
        const wavePhase = rng.uniform(0, TAU);
        const phi = (TAU * k) / 6 + rng.uniform(-0.06, 0.06);
        const cPhi = Math.cos(phi);
        const sPhi = Math.sin(phi);

        for (let i = 0; i < this.steps0; i++) {
          const s = this.steps0 > 1 ? i / (this.steps0 - 1) : 0;
          const shape = Math.pow(Math.max(Math.sin(Math.PI * Math.pow(0.07 + 0.93 * s, 0.95)), 0), 0.8);
          const stepIdx = Math.round(s * this.STEPS);
          for (let j = 0; j < this.steps1; j++) {
            const v = this.steps1 > 1 ? -1 + (2 * j) / (this.steps1 - 1) : 0;
            const signV = v > 0 ? 1 : v < 0 ? -1 : 0;
            const wave = 17 * s + wavePhase + 1.2 * signV;
            let lift = (PETAL_CUP * v * v - 0.055 * Math.exp(-Math.pow(v / 0.16, 2))) * shape * (width / 0.29);
            lift += PETAL_RUFFLE * Math.sin(wave) * Math.pow(Math.abs(v), 2.5) * shape;
            const shimmer = fbm(s * 5.0 + 3.1 * k, v * 2.2 + 7.0 * k, 3, 50 + k);
            const caustic = 1 + CAUSTIC * spike(0.5 + 0.5 * Math.cos(TAU * 4 * shimmer - CAUSTIC_ANGLE), CAUSTIC_SHARPNESS);
            const [cr, cg, cb] = petalColorAt(s, v);

            this.kind[ptr] = kind;
            this.step[ptr] = stepIdx;
            this.across[ptr] = v * shape * width;
            this.lift[ptr] = lift;
            this.cosPhi[ptr] = cPhi;
            this.sinPhi[ptr] = sPhi;
            this.color[ptr * 3] = cr * caustic;
            this.color[ptr * 3 + 1] = cg * caustic;
            this.color[ptr * 3 + 2] = cb * caustic;
            ptr++;
          }
        }
      }

      this.localBuf = new Float32Array(total * 3);
      this.computeLocal(1.0);
      this.area = new Float32Array(total);
      for (let k = 0; k < 6; k++) {
        const sub = this.localBuf.subarray(k * perPetal * 3, (k + 1) * perPetal * 3);
        const a = sheetArea(sub, this.steps0, this.steps1);
        this.area.set(a, k * perPetal);
      }

      // Build stamens
      const up = normalize3(vecMat(stamenAxis, matT(this.frame)));
      this._buildStamens(rng, up);
      this.lastBloom = 1.0;
    }

    _buildStamens(rng, up) {
      const side = normalize3(cross3(up, [0, 0, 1]));
      const ahead = cross3(up, side);
      const linePosList = [];
      const lineColorList = [];
      const antherPosList = [];
      const antherNrmList = [];
      const antherKindList = [];

      for (let k = 0; k < 7; k++) {
        const pistil = k === 6;
        const angle = (TAU * (k + 0.5)) / 6 + rng.uniform(-0.15, 0.15);
        const out = [
          Math.cos(angle) * side[0] + Math.sin(angle) * ahead[0],
          Math.cos(angle) * side[1] + Math.sin(angle) * ahead[1],
          Math.cos(angle) * side[2] + Math.sin(angle) * ahead[2],
        ];
        const reach = pistil ? PISTIL_REACH : FILAMENT_REACH * rng.uniform(0.92, 1.05);
        const spread = pistil ? 0.1 : FILAMENT_SPREAD * rng.uniform(0.85, 1.1);
        const p0 = [up[0] * 0.05, up[1] * 0.05, up[2] * 0.05];
        const p1 = [up[0] * reach * 0.4 + out[0] * 0.17 * spread, up[1] * reach * 0.4 + out[1] * 0.17 * spread, up[2] * reach * 0.4 + out[2] * 0.17 * spread];
        const p2 = [up[0] * reach * 0.8 + out[0] * 0.38 * spread, up[1] * reach * 0.8 + out[1] * 0.38 * spread, up[2] * reach * 0.8 + out[2] * 0.38 * spread];
        const p3 = [up[0] * reach + out[0] * spread, up[1] * reach + out[1] * spread, up[2] * reach + out[2] * spread];
        const path = bezier([p0, p1, p2, p3], 48);
        const rad = new Float32Array(48);
        for (let i = 0; i < 48; i++) {
          const t = i / 47;
          rad[i] = pistil ? 0.016 + 0.006 * t : 0.012 - 0.004 * t;
        }
        const tRes = tube(path, 48, rad, 10);
        const col = pistil ? PISTIL_COLOR : FILAMENT_COLOR;
        const scaleC = FILAMENT_LIGHT * this.size * this.size;
        for (let i = 0; i < tRes.area.length; i++) {
          linePosList.push(tRes.pos[i * 3], tRes.pos[i * 3 + 1], tRes.pos[i * 3 + 2]);
          const w = tRes.area[i] * scaleC;
          lineColorList.push(col[0] * w, col[1] * w, col[2] * w);
        }

        const pKind = pistil ? PISTIL_M : FILAMENT_M;
        for (let i = 4; i < 48; i++) {
          antherPosList.push(path[i * 3], path[i * 3 + 1], path[i * 3 + 2]);
          antherNrmList.push(0, 0, 0);
          antherKindList.push(pKind);
        }

        const tip = [path[47 * 3], path[47 * 3 + 1], path[47 * 3 + 2]];
        if (pistil) {
          for (let i = 0; i < 550; i++) {
            const b = normalize3([rng.normal(), rng.normal(), rng.normal()]);
            const lobes = 1.0 + 0.22 * Math.cos(3 * Math.atan2(b[2], b[0]));
            antherPosList.push(
              tip[0] + b[0] * 0.04 * lobes,
              tip[1] + b[1] * 0.026 * lobes,
              tip[2] + b[2] * 0.04 * lobes
            );
            antherNrmList.push(b[0], b[1], b[2]);
            antherKindList.push(STIGMA_M);
          }
        } else {
          const tangent = normalize3([
            path[47 * 3] - path[42 * 3],
            path[47 * 3 + 1] - path[42 * 3 + 1],
            path[47 * 3 + 2] - path[42 * 3 + 2],
          ]);
          const bar = new Float32Array(18 * 3);
          const barRad = new Float32Array(18);
          for (let i = 0; i < 18; i++) {
            const al = -1 + (2 * i) / 17;
            bar[i * 3] = tip[0] + 0.5 * ANTHER_LENGTH * al * tangent[0] + 0.015 * al * al * out[0];
            bar[i * 3 + 1] = tip[1] + 0.5 * ANTHER_LENGTH * al * tangent[1] + 0.015 * al * al * out[1];
            bar[i * 3 + 2] = tip[2] + 0.5 * ANTHER_LENGTH * al * tangent[2] + 0.015 * al * al * out[2];
            barRad[i] = ANTHER_RADIUS * Math.sqrt(clamp(1.15 - al * al, 0, 1));
          }
          const aRes = tube(bar, 18, barRad, 12);
          for (let i = 0; i < aRes.area.length; i++) {
            antherPosList.push(aRes.pos[i * 3], aRes.pos[i * 3 + 1], aRes.pos[i * 3 + 2]);
            antherNrmList.push(aRes.nrm[i * 3], aRes.nrm[i * 3 + 1], aRes.nrm[i * 3 + 2]);
            antherKindList.push(ANTHER_M);
          }
        }
      }

      this.linePos = new Float32Array(linePosList);
      this.lineColor = new Float32Array(lineColorList);
      this.antherPos = new Float32Array(antherPosList);
      this.antherNrm = new Float32Array(antherNrmList);
      this.antherKind = new Uint8Array(antherKindList);
    }

    computeLocal(bloom = 1.0) {
      const stepsP1 = this.STEPS + 1;
      const knots = [0, 0.2, 0.4, 0.6, 0.8, 1.0];
      const sinT = new Float32Array(2 * stepsP1);
      const cosT = new Float32Array(2 * stepsP1);
      const rArr = new Float32Array(2 * stepsP1);
      const hArr = new Float32Array(2 * stepsP1);
      const invStep = 1.0 / this.STEPS;

      for (let k = 0; k < 2; k++) {
        const prof = new Array(6);
        for (let p = 0; p < 6; p++) {
          prof[p] = PETAL_CLOSED_PROFILE[k][p] + (PETAL_PROFILE[k][p] - PETAL_CLOSED_PROFILE[k][p]) * bloom;
        }
        let rAcc = 0.05;
        let hAcc = 0.0;
        const base = k * stepsP1;
        for (let i = 0; i < stepsP1; i++) {
          const s = i * invStep;
          const th = (interp1(s, knots, prof) * Math.PI) / 180;
          const st = Math.sin(th);
          const ct = Math.cos(th);
          rAcc += st * invStep;
          hAcc += ct * invStep;
          sinT[base + i] = st;
          cosT[base + i] = ct;
          rArr[base + i] = rAcc;
          hArr[base + i] = hAcc;
        }
      }

      const spread = PETAL_SPREAD * (0.45 + 0.55 * bloom);
      const size = this.size * (0.78 + 0.22 * bloom);
      const out = this.localBuf;
      for (let i = 0; i < this.count; i++) {
        const key = this.kind[i] * stepsP1 + this.step[i];
        const radial = rArr[key] - this.lift[i] * cosT[key];
        const height = hArr[key] + this.lift[i] * sinT[key];
        const across = this.across[i] * spread;
        const cP = this.cosPhi[i];
        const sP = this.sinPhi[i];
        out[i * 3] = (radial * cP - across * sP) * size;
        out[i * 3 + 1] = height * size;
        out[i * 3 + 2] = (radial * sP + across * cP) * size;
      }
      this.lastBloom = bloom;
      return out;
    }

    placement(turn, pivot, extraNodDeg = 0) {
      const nodM = extraNodDeg === 0
        ? this.nod
        : rotation(this.nodAxis, ((this.baseNodDeg + extraNodDeg) * Math.PI) / 180);
      const turnT = matT(turn);
      const matrix = matMul(matMul(this.frame, matT(nodM)), turnT);
      const rel = [this.center[0] - pivot[0], this.center[1] - pivot[1], this.center[2] - pivot[2]];
      const rot = vecMat(rel, turnT);
      const origin = [rot[0] + pivot[0], rot[1] + pivot[1], rot[2] + pivot[2]];
      return { matrix, origin };
    }
  }

  class Bud {
    constructor(rng, detail) {
      this.base = world(BUD_BASE[0], BUD_BASE[1], BUD_BASE[2]);
      const frame = flowerFrame(BUD_AXIS, 0.0);
      const lean = rng.uniform(0, TAU);
      this.nod = rotation([Math.cos(lean), 0, Math.sin(lean)], (BUD_NOD * Math.PI) / 180);

      const nS = Math.round(130 * detail);
      const nA = Math.round(110 * detail);
      const total = nS * nA;
      this.pos = new Float32Array(total * 3);
      this.color = new Float32Array(total * 3);

      let ptr = 0;
      const twistRad = (BUD_TWIST * Math.PI) / 180;
      for (let i = 0; i < nS; i++) {
        const s = nS > 1 ? i / (nS - 1) : 0;
        const sinTerm = Math.pow(Math.max(Math.sin(Math.PI * Math.pow(s, 1.6)), 0), 0.7);
        const sColorMix = smoothstep(0.25, 0.85, s);
        const sTip = smoothstep(0.88, 1.0, s);
        const sBase = smoothstep(0.14, 0.03, s);
        const sGlow = smoothstep(0.86, 1.0, s);

        for (let j = 0; j < nA; j++) {
          const a = (TAU * j) / nA;
          const twist = a + twistRad * s;
          const lobes = 1 + 0.08 * Math.cos(3 * twist);
          const r = BUD_RADIUS * Math.max(sinTerm * lobes, 0.14 * (1 - s));
          const vx = r * Math.cos(a);
          const vy = s * BUD_LENGTH;
          const vz = r * Math.sin(a);
          const wp = vecMat([vx, vy, vz], frame);
          this.pos[ptr * 3] = wp[0];
          this.pos[ptr * 3 + 1] = wp[1];
          this.pos[ptr * 3 + 2] = wp[2];

          const seam = Math.exp(-(1 + Math.cos(3 * twist)) / 0.05);
          let cr = BUD_DEEP[0] + (BUD_PINK[0] - BUD_DEEP[0]) * sColorMix;
          let cg = BUD_DEEP[1] + (BUD_PINK[1] - BUD_DEEP[1]) * sColorMix;
          let cb = BUD_DEEP[2] + (BUD_PINK[2] - BUD_DEEP[2]) * sColorMix;

          const rimM = Math.max(seam, sTip);
          cr += (PETAL_RIM[0] - cr) * rimM;
          cg += (PETAL_RIM[1] - cg) * rimM;
          cb += (PETAL_RIM[2] - cb) * rimM;

          cr += (STEM_COLOR[0] - cr) * sBase;
          cg += (STEM_COLOR[1] - cg) * sBase;
          cb += (STEM_COLOR[2] - cb) * sBase;

          const light = BUD_LIGHT * (1 + SEAM_LIGHT * seam + 0.8 * sGlow);
          this.color[ptr * 3] = cr * light;
          this.color[ptr * 3 + 1] = cg * light;
          this.color[ptr * 3 + 2] = cb * light;
          ptr++;
        }
      }
      this.area = sheetArea(this.pos, nS, nA);
    }

    placement(turn, pivot) {
      const turnT = matT(turn);
      const matrix = matMul(matT(this.nod), turnT);
      const rel = [this.base[0] - pivot[0], this.base[1] - pivot[1], this.base[2] - pivot[2]];
      const rot = vecMat(rel, turnT);
      return { matrix, origin: [rot[0] + pivot[0], rot[1] + pivot[1], rot[2] + pivot[2]] };
    }
  }

  class Greenery {
    constructor(rng, detail) {
      this.detail = detail;
      const posArr = [];
      const colArr = [];
      const areaArr = [];

      const append = (p, c, a) => {
        for (let i = 0; i < a.length; i++) {
          posArr.push(p[i * 3], p[i * 3 + 1], p[i * 3 + 2]);
          colArr.push(c[i * 3], c[i * 3 + 1], c[i * 3 + 2]);
          areaArr.push(a[i]);
        }
      };

      for (const [pts, radius] of STEMS) {
        const res = this._stem(pts, radius);
        append(res.pos, res.color, res.area);
      }
      for (const leaf of LEAVES) {
        const res = this._leaf(leaf[0], leaf[1], leaf[2], leaf[3]);
        append(res.pos, res.color, res.area);
      }
      for (let i = 0; i < FIBERS; i++) {
        const res = this._fiber(i, rng);
        append(res.pos, res.color, res.area);
      }

      this.pos = new Float32Array(posArr);
      this.color = new Float32Array(colArr);
      this.area = new Float32Array(areaArr);
    }

    _stem(points, radius) {
      const around = Math.max(10, Math.round(22 * this.detail));
      const n = Math.round(220 * this.detail);
      const wPts = points.map(([x, y]) => world(x, y, STEM_DEPTH));
      const path = bezier(wPts, n);
      const res = tube(path, n, radius, around);
      const color = new Float32Array(res.area.length * 3);
      const r = STEM_COLOR[0] * STEM_LIGHT;
      const g = STEM_COLOR[1] * STEM_LIGHT;
      const b = STEM_COLOR[2] * STEM_LIGHT;
      for (let i = 0; i < res.area.length; i++) {
        color[i * 3] = r;
        color[i * 3 + 1] = g;
        color[i * 3 + 2] = b;
      }
      return { pos: res.pos, color, area: res.area };
    }

    _leaf(points, width, twist, depth) {
      const n = Math.round(140 * this.detail);
      const m = Math.max(8, Math.round(16 * this.detail));
      const wPts = points.map(([x, y]) => world(x, y, depth));
      const path = bezier(wPts, n);
      const grad = gradientPath(path, n);

      const grid = new Float32Array(n * m * 3);
      const color = new Float32Array(n * m * 3);
      const twistRad = (twist * Math.PI) / 180;

      for (let i = 0; i < n; i++) {
        const s = n > 1 ? i / (n - 1) : 0;
        const tangent = normalize3([grad[i * 3], grad[i * 3 + 1], grad[i * 3 + 2]]);
        const side0 = normalize3(cross3(tangent, [0, 0, 1]));
        const normal0 = cross3(tangent, side0);
        const turn = twistRad * s;
        const ct = Math.cos(turn);
        const st = Math.sin(turn);
        const side = [
          ct * side0[0] + st * normal0[0],
          ct * side0[1] + st * normal0[1],
          ct * side0[2] + st * normal0[2],
        ];
        const normal = [
          ct * normal0[0] - st * side0[0],
          ct * normal0[1] - st * side0[1],
          ct * normal0[2] - st * side0[2],
        ];
        const half = width * Math.pow(Math.max(Math.sin(Math.PI * Math.pow(s, 0.8)), 0), 0.7);
        const px = path[i * 3], py = path[i * 3 + 1], pz = path[i * 3 + 2];

        for (let j = 0; j < m; j++) {
          const v = m > 1 ? -1 + (2 * j) / (m - 1) : 0;
          const across = v * half;
          const absA = Math.abs(across);
          const idx = (i * m + j) * 3;
          grid[idx] = px + across * side[0] + LEAF_FOLD * absA * normal[0];
          grid[idx + 1] = py + across * side[1] + LEAF_FOLD * absA * normal[1];
          grid[idx + 2] = pz + across * side[2] + LEAF_FOLD * absA * normal[2];

          const rim = smoothstep(0.7, 1.0, Math.abs(v));
          const mid = Math.exp(-Math.pow(v / 0.12, 2));
          const light = LEAF_LIGHT * (1 + 1.6 * rim + 0.6 * mid);
          color[idx] = (LEAF_COLOR[0] + (LEAF_RIM[0] - LEAF_COLOR[0]) * rim) * light;
          color[idx + 1] = (LEAF_COLOR[1] + (LEAF_RIM[1] - LEAF_COLOR[1]) * rim) * light;
          color[idx + 2] = (LEAF_COLOR[2] + (LEAF_RIM[2] - LEAF_COLOR[2]) * rim) * light;
        }
      }
      return { pos: grid, color, area: sheetArea(grid, n, m) };
    }

    _fiber(i, rng) {
      const n = Math.round(240 * this.detail);
      const baseT = FIBER_TARGETS[i % FIBER_TARGETS.length];
      const target = [baseT[0] + rng.normal(0, 0.035), baseT[1] + rng.normal(0, 0.035)];
      const root = [FIBER_ROOT[0] + rng.normal(0, 0.018), FIBER_ROOT[1]];
      const lift = [rng.normal(0, 0.05), -rng.uniform(0.25, 0.5)];
      const bend = [rng.normal(0, 0.1), rng.uniform(0.08, 0.3)];
      const depth = rng.uniform(-0.06, 0.06);

      const path = bezier(
        [
          world(root[0], root[1], depth),
          world(root[0] + lift[0], root[1] + lift[1], depth),
          world(target[0] + bend[0], target[1] + bend[1], depth),
          world(target[0], target[1], depth),
        ],
        n
      );
      const grad = gradientPath(path, n);
      const waveAmp = rng.uniform(0.008, 0.035);
      const waveFreq = rng.uniform(1.0, 2.6);
      const wavePhase = rng.uniform(0, TAU);

      for (let k = 0; k < n; k++) {
        const u = n > 1 ? k / (n - 1) : 0;
        const t = normalize3([grad[k * 3], grad[k * 3 + 1], grad[k * 3 + 2]]);
        const w = waveAmp * Math.sin(TAU * waveFreq * u + wavePhase) * Math.sin(Math.PI * u);
        path[k * 3] += -t[1] * w;
        path[k * 3 + 1] += t[0] * w;
      }

      const grad2 = gradientPath(path, n);
      const area = new Float32Array(n);
      const color = new Float32Array(n * 3);
      const baseStr = FIBER_LIGHT * Math.pow(rng.uniform(0.15, 1.0), 1.6);
      const col = FIBER_COLORS[rng.choice(FIBER_CHANCE)];
      rng.random();
      rng.random();

      for (let k = 0; k < n; k++) {
        const u = n > 1 ? k / (n - 1) : 0;
        const seg = Math.hypot(grad2[k * 3], grad2[k * 3 + 1], grad2[k * 3 + 2]);
        area[k] = seg * FIBER_WIDTH;
        const str = baseStr * smoothstep(1.0, 0.75, u) * smoothstep(0.0, 0.1, u);
        color[k * 3] = col[0] * str;
        color[k * 3 + 1] = col[1] * str;
        color[k * 3 + 2] = col[2] * str;
      }
      return { pos: path, color, area };
    }
  }

  // Fast 1-channel and 3-channel box blur matching Python's zero-padded cumsum box_blur
  function boxBlur1D(src, dst, rows, cols, radius, axis) {
    const win = 2 * radius + 1;
    const inv = 1.0 / win;
    if (axis === 1) {
      // horizontal (along cols)
      for (let r = 0; r < rows; r++) {
        const off = r * cols;
        let sum = 0;
        for (let k = 0; k <= radius && k < cols; k++) sum += src[off + k];
        for (let c = 0; c < cols; c++) {
          dst[off + c] = sum * inv;
          const addIdx = c + radius + 1;
          const subIdx = c - radius;
          if (addIdx < cols) sum += src[off + addIdx];
          if (subIdx >= 0) sum -= src[off + subIdx];
        }
      }
    } else {
      // vertical (along rows)
      for (let c = 0; c < cols; c++) {
        let sum = 0;
        for (let k = 0; k <= radius && k < rows; k++) sum += src[k * cols + c];
        for (let r = 0; r < rows; r++) {
          dst[r * cols + c] = sum * inv;
          const addIdx = r + radius + 1;
          const subIdx = r - radius;
          if (addIdx < rows) sum += src[addIdx * cols + c];
          if (subIdx >= 0) sum -= src[subIdx * cols + c];
        }
      }
    }
  }

  function softGlow1Ch(grid, rows, cols, radius) {
    let a = new Float32Array(grid);
    let b = new Float32Array(rows * cols);
    boxBlur1D(a, b, rows, cols, radius, 0);
    boxBlur1D(b, a, rows, cols, radius, 1);
    boxBlur1D(a, b, rows, cols, radius, 0);
    boxBlur1D(b, a, rows, cols, radius, 1);
    return a;
  }

  function boxBlurRGB(src, dst, rows, cols, radius, axis) {
    const win = 2 * radius + 1;
    const inv = 1.0 / win;
    if (axis === 1) {
      for (let r = 0; r < rows; r++) {
        const rowOff = r * cols;
        let sr = 0, sg = 0, sb = 0;
        for (let k = 0; k <= radius && k < cols; k++) {
          const i = (rowOff + k) * 3;
          sr += src[i]; sg += src[i + 1]; sb += src[i + 2];
        }
        for (let c = 0; c < cols; c++) {
          const o = (rowOff + c) * 3;
          dst[o] = sr * inv; dst[o + 1] = sg * inv; dst[o + 2] = sb * inv;
          const addC = c + radius + 1;
          const subC = c - radius;
          if (addC < cols) {
            const i = (rowOff + addC) * 3;
            sr += src[i]; sg += src[i + 1]; sb += src[i + 2];
          }
          if (subC >= 0) {
            const i = (rowOff + subC) * 3;
            sr -= src[i]; sg -= src[i + 1]; sb -= src[i + 2];
          }
        }
      }
    } else {
      for (let c = 0; c < cols; c++) {
        let sr = 0, sg = 0, sb = 0;
        for (let k = 0; k <= radius && k < rows; k++) {
          const i = (k * cols + c) * 3;
          sr += src[i]; sg += src[i + 1]; sb += src[i + 2];
        }
        for (let r = 0; r < rows; r++) {
          const o = (r * cols + c) * 3;
          dst[o] = sr * inv; dst[o + 1] = sg * inv; dst[o + 2] = sb * inv;
          const addR = r + radius + 1;
          const subR = r - radius;
          if (addR < rows) {
            const i = (addR * cols + c) * 3;
            sr += src[i]; sg += src[i + 1]; sb += src[i + 2];
          }
          if (subR >= 0) {
            const i = (subR * cols + c) * 3;
            sr -= src[i]; sg -= src[i + 1]; sb -= src[i + 2];
          }
        }
      }
    }
  }

  function softGlowRGB(src, rows, cols, radius, tmpA, tmpB) {
    tmpA.set(src);
    boxBlurRGB(tmpA, tmpB, rows, cols, radius, 0);
    boxBlurRGB(tmpB, tmpA, rows, cols, radius, 1);
    boxBlurRGB(tmpA, tmpB, rows, cols, radius, 0);
    boxBlurRGB(tmpB, tmpA, rows, cols, radius, 1);
    return tmpA;
  }

  function computeSmoke(cols, rows, viewW, viewH, centerX, centerY, aura) {
    const count = cols * rows;
    const out = new Float32Array(count * 3);
    const cAng = Math.cos(SMOKE_ANGLE);
    const sAng = Math.sin(SMOKE_ANGLE);
    const unitX = viewW / cols;
    const unitY = viewH / rows;
    const minWX = centerX - viewW * 0.5;
    const maxWY = centerY + viewH * 0.5;

    for (let r = 0; r < rows; r++) {
      const wy = maxWY - (r + 0.5) * unitY;
      const y = HALF - wy;
      const envBottom = smoothstep(2.05, 1.42, y);
      const envTop = SMOKE_TOP * smoothstep(0.55, -0.1, y);

      for (let c = 0; c < cols; c++) {
        const idx = r * cols + c;
        const wx = minWX + (c + 0.5) * unitX;
        const x = 0.5 + wx;

        // Soft full-screen radial ambience so wide screens glow with drifting rose mist instead of black bars
        const distX = (wx - centerX) / (viewW * 0.52);
        const distY = (wy - centerY) / (viewH * 0.55);
        const ambientMist = 0.24 * Math.exp(-(distX * distX * 0.85 + distY * distY * 0.75));

        const w1 = fbm(x * 1.6, y * 1.6, 4, 21);
        const w2 = fbm(x * 1.6 + 5.2, y * 1.6 + 1.3, 4, 23);
        const n0 = fbm(x * 1.8 + 1.4 * w1, y * 0.7 + 1.2 * w2, 5, 25);
        const n1 = fbm(x * 2.4 + 1.6 * w2, y * 0.55 - 0.8 * w1, 4, 29);
        const q1 = fbm(x * 2.0, y * 2.0, 3, 31) - 0.5;
        const q2 = fbm(x * 2.0 + 3.3, y * 2.0, 3, 37) - 0.5;
        const r0 = fbm(x * 3.0 + 2.0 * w2, y * 2.4, 3, 45);
        const r1 = fbm(x * 3.6, y * 3.0 + 2.0 * w1, 3, 47);
        const density = smoothstep(SMOKE_COVER[0] * 0.85, SMOKE_COVER[1], fbm(x * 1.1 + 0.6 * w1, y * 0.8, 4, 41));
        const envelope = (SMOKE_AURA * Math.pow(aura[idx], 0.8) + ambientMist) * envBottom + envTop;
        const tint = smoothstep(0.35, 0.65, fbm(x * 2.0 + 9.0, y * 2.0, 3, 43));

        const cr = (SMOKE_COPPER[0] + (SMOKE_ROSE[0] - SMOKE_COPPER[0]) * tint) / 255;
        const cg = (SMOKE_COPPER[1] + (SMOKE_ROSE[1] - SMOKE_COPPER[1]) * tint) / 255;
        const cb = (SMOKE_COPPER[2] + (SMOKE_ROSE[2] - SMOKE_COPPER[2]) * tint) / 255;

        const crestR = SMOKE_CREST[0] / 255 - cr;
        const crestG = SMOKE_CREST[1] / 255 - cg;
        const crestB = SMOKE_CREST[2] / 255 - cb;

        const a = TAU * SMOKE_LINES[0] * n0 + 1.2 * (q1 * cAng + q2 * sAng) - SMOKE_ANGLE;
        const b = TAU * SMOKE_LINES[1] * n1 + 0.8 * (q2 * cAng - q1 * sAng) - 2 * SMOKE_ANGLE;
        const gateA = smoothstep(0.25, 0.95, 0.5 + 0.5 * Math.cos(TAU * 2 * r0 + SMOKE_ANGLE));
        const gateB = smoothstep(0.25, 0.95, 0.5 + 0.5 * Math.cos(TAU * 2 * r1 - SMOKE_ANGLE));
        const wave = 0.5 + 0.5 * Math.cos(a);
        const veil = (0.5 + 0.5 * gateA) * smoothstep(0.5, 0.95, wave);
        const edge = (0.3 + 0.7 * gateA) * Math.exp(-Math.pow((wave - 0.55) / 0.07, 2));
        const wisp = (0.2 + 0.8 * veil) * gateB * spike(0.5 + 0.5 * Math.cos(b), SMOKE_SHARPNESS);

        const strength = SMOKE_LIGHT * density * envelope * (SMOKE_VEIL * veil + SMOKE_EDGE * edge + SMOKE_WISP * wisp + SMOKE_HAZE);
        const wFactor = Math.min(0.8 * (edge + wisp), 0.6);

        out[idx * 3] = (cr + crestR * wFactor) * strength;
        out[idx * 3 + 1] = (cg + crestG * wFactor) * strength;
        out[idx * 3 + 2] = (cb + crestB * wFactor) * strength;
      }
    }
    return out;
  }

  class LilyEngine {
    constructor(canvas, options = {}) {
      this.canvas = canvas;
      this.ctx = canvas.getContext("2d", { alpha: false });
      this.width = options.width || 1280;
      this.height = options.height || 800;
      this.cellW = options.cellW || 4;
      this.cellH = options.cellH || 6;
      this.cols = Math.floor(this.width / this.cellW);
      this.rows = Math.floor(this.height / this.cellH);
      this.count = this.cols * this.rows;
      this.gridW = this.cols * this.cellW;
      this.gridH = this.rows * this.cellH;
      this.canvas.width = this.gridW;
      this.canvas.height = this.gridH;

      // Aspect-preserving full-screen framing so the entire bouquet (all petal tips & stems) fits cleanly
      const aspect = this.gridW / this.gridH;
      const isPortrait = aspect < 0.85;
      this.centerX = isPortrait ? -0.015 : 0.03;
      this.centerY = isPortrait ? -0.10 : -0.14;
      const baseH = isPortrait ? 1.98 : 2.12;
      const minW = isPortrait ? 1.18 : 1.24;
      if (baseH * aspect >= minW) {
        this.viewH = baseH;
        this.viewW = baseH * aspect;
      } else {
        this.viewW = minW;
        this.viewH = minW / aspect;
      }
      this.minWX = this.centerX - this.viewW * 0.5;
      this.maxWY = this.centerY + this.viewH * 0.5;
      this.unitX = this.viewW / this.cols;
      this.unitY = this.viewH / this.rows;
      this.cellArea = this.unitX * this.unitY;

      const rng = new RNG(SEED);
      const detail = clamp(Math.sqrt(DETAIL_CELL / this.cellArea), 0.52, 1.05);
      this.lilies = LILIES.map((spec) => new Lily(spec, rng, detail));
      this.bud = new Bud(rng, detail);
      this.green = new Greenery(rng, detail);
      this.pivot = world(FIBER_ROOT[0], FIBER_ROOT[1], 0);

      for (const lily of this.lilies) {
        lily.paint = new Float32Array(lily.count * 3);
        for (let i = 0; i < lily.count; i++) {
          const w = lily.area[i] / this.cellArea;
          lily.paint[i * 3] = lily.color[i * 3] * w;
          lily.paint[i * 3 + 1] = lily.color[i * 3 + 1] * w;
          lily.paint[i * 3 + 2] = lily.color[i * 3 + 2] * w;
        }
        lily.linePaint = new Float32Array(lily.lineColor.length);
        for (let i = 0; i < lily.lineColor.length; i++) {
          lily.linePaint[i] = lily.lineColor[i] / this.cellArea;
        }
      }

      this.budPaint = new Float32Array(this.bud.color.length);
      for (let i = 0; i < this.bud.area.length; i++) {
        const w = this.bud.area[i] / this.cellArea;
        this.budPaint[i * 3] = this.bud.color[i * 3] * w;
        this.budPaint[i * 3 + 1] = this.bud.color[i * 3 + 1] * w;
        this.budPaint[i * 3 + 2] = this.bud.color[i * 3 + 2] * w;
      }

      this.greenPaint = new Float32Array(this.green.color.length);
      for (let i = 0; i < this.green.area.length; i++) {
        const w = this.green.area[i] / this.cellArea;
        this.greenPaint[i * 3] = this.green.color[i * 3] * w;
        this.greenPaint[i * 3 + 1] = this.green.color[i * 3 + 1] * w;
        this.greenPaint[i * 3 + 2] = this.green.color[i * 3 + 2] * w;
      }

      const aura = this._computeAura();
      this.smoke = computeSmoke(this.cols, this.rows, this.viewW, this.viewH, this.centerX, this.centerY, aura);

      // Sparkles on petals
      this.sparkles = this.lilies.map((lily, idx) => {
        const chosen = [];
        const indices = [];
        const prob = 0.5 + 0.5 * (idx === 0 ? 1 : 0);
        for (let s = 0; s < SPARKLES; s++) {
          const pick = Math.floor(rng.random() * lily.count);
          if (rng.random() < prob) {
            chosen.push(s);
            indices.push(pick);
          }
        }
        return { chosen, indices };
      });
      this.sparkPhase = new Float32Array(SPARKLES);
      this.sparkSpeed = new Float32Array(SPARKLES);
      for (let i = 0; i < SPARKLES; i++) {
        this.sparkPhase[i] = rng.uniform(0, TAU);
        this.sparkSpeed[i] = rng.uniform(0.8, 2.2);
      }

      // Floating glitter dust (around bouquet + subtle full-screen ambient stars)
      const dustRng = new RNG(SEED + 7);
      const homes = [...this.lilies.map((l) => l.center), this.bud.base];
      const ambientCount = aspect > 1.0 ? 110 : 40;
      this.glitterCount = GLITTER + ambientCount;
      this.glitterPos = new Float32Array(this.glitterCount * 3);
      this.glitterPhase = new Float32Array(this.glitterCount);
      this.glitterSpeed = new Float32Array(this.glitterCount);
      for (let i = 0; i < GLITTER; i++) {
        const h = homes[dustRng.integers(0, homes.length)];
        this.glitterPos[i * 3] = h[0] + dustRng.normal(0, GLITTER_SPREAD) * 1.0;
        this.glitterPos[i * 3 + 1] = h[1] + dustRng.normal(0, GLITTER_SPREAD) * 1.2;
        this.glitterPos[i * 3 + 2] = h[2] + dustRng.normal(0, GLITTER_SPREAD) * 0.3;
        this.glitterPhase[i] = dustRng.uniform(0, TAU);
        this.glitterSpeed[i] = dustRng.uniform(0.7, 1.9);
      }
      for (let i = GLITTER; i < this.glitterCount; i++) {
        this.glitterPos[i * 3] = this.minWX + dustRng.uniform(0.03, 0.97) * this.viewW;
        this.glitterPos[i * 3 + 1] = this.maxWY - dustRng.uniform(0.04, 0.96) * this.viewH;
        this.glitterPos[i * 3 + 2] = dustRng.uniform(-0.1, 0.1);
        this.glitterPhase[i] = dustRng.uniform(0, TAU);
        this.glitterSpeed[i] = dustRng.uniform(0.5, 1.5);
      }

      // Reusable framebuffers
      this.lightBuf = new Float32Array(this.count * 3);
      this.blurTmpA = new Float32Array(this.count * 3);
      this.blurTmpB = new Float32Array(this.count * 3);
      this.groupsBuf = new Float32Array(4 * this.count);
      this.colorBuf = new Float32Array(this.count * 3);
      this.kindBuf = new Uint8Array(this.count);
      this.emitBuf = new Float32Array(this.count * 3);
      this.glowOut = new Float32Array(this.count * 3);

      this.halfRows = Math.floor(this.rows / 2);
      this.halfCols = Math.floor(this.cols / 2);
      this.halfEmit = new Float32Array(this.halfRows * this.halfCols * 3);
      this.halfWide = new Float32Array(this.halfRows * this.halfCols * 3);
      this.halfTmpA = new Float32Array(this.halfRows * this.halfCols * 3);
      this.halfTmpB = new Float32Array(this.halfRows * this.halfCols * 3);

      // Opaque anther z-buffer per cell
      this.antherZ = new Float32Array(this.count);
      this.antherCount = new Int32Array(this.count);
      this.antherR = new Float32Array(this.count);
      this.antherG = new Float32Array(this.count);
      this.antherB = new Float32Array(this.count);
      this.antherKindCell = new Uint8Array(this.count);
      this.antherTouched = new Int32Array(this.count);

      // Offscreen canvases for ASCII mask + smooth glow
      this.maskCanvas = document.createElement("canvas");
      this.maskCanvas.width = this.gridW;
      this.maskCanvas.height = this.gridH;
      this.maskCtx = this.maskCanvas.getContext("2d");
      this.maskImg = this.maskCtx.createImageData(this.gridW, this.gridH);
      this.maskU32 = new Uint32Array(this.maskImg.data.buffer);

      this.glowCanvas = document.createElement("canvas");
      this.glowCanvas.width = this.cols;
      this.glowCanvas.height = this.rows;
      this.glowCtx = this.glowCanvas.getContext("2d");
      this.glowImg = this.glowCtx.createImageData(this.cols, this.rows);
      this.glowU32 = new Uint32Array(this.glowImg.data.buffer);

      this._buildAtlas();
      this.lastLetters = 0;
    }

    _buildAtlas() {
      const charSet = new Set([" "]);
      for (const ramp of RAMPS) {
        for (const ch of ramp) charSet.add(ch);
      }
      this.chars = Array.from(charSet).sort();
      this.blankIdx = this.chars.indexOf(" ");

      const glyphCanvas = document.createElement("canvas");
      glyphCanvas.width = this.cellW;
      glyphCanvas.height = this.cellH;
      const gctx = glyphCanvas.getContext("2d", { willReadFrequently: true });
      const fontSize = Math.max(7, Math.round(this.cellH / 0.95));
      gctx.font = `700 ${fontSize}px "JetBrains Mono", Consolas, "Courier New", monospace`;
      gctx.textBaseline = "middle";
      gctx.textAlign = "center";

      this.atlas = this.chars.map((ch) => {
        gctx.clearRect(0, 0, this.cellW, this.cellH);
        gctx.fillStyle = "#ffffff";
        gctx.fillText(ch, this.cellW * 0.5, this.cellH * 0.54);
        const data = gctx.getImageData(0, 0, this.cellW, this.cellH).data;
        const arr = new Uint8Array(this.cellW * this.cellH);
        const fill = ch === " " ? 0.0 : CELL_FILL;
        for (let i = 0; i < arr.length; i++) {
          const ink = data[i * 4 + 3] / 255.0;
          arr[i] = Math.round(255 * (fill + (1 - fill) * ink));
        }
        return arr;
      });

      this.ramps = RAMPS.map((ramp) => Array.from(ramp).map((c) => this.chars.indexOf(c)));
    }

    _computeAura() {
      const light = new Float32Array(this.count);
      const invUX = 1.0 / this.unitX;
      const invUY = 1.0 / this.unitY;
      const minWX = this.minWX;
      const maxWY = this.maxWY;
      const addPoints = (pos, area, mat, origin) => {
        for (let i = 0; i < area.length; i++) {
          const vx = pos[i * 3], vy = pos[i * 3 + 1], vz = pos[i * 3 + 2];
          let wx, wy;
          if (mat) {
            wx = vx * mat[0] + vy * mat[3] + vz * mat[6] + origin[0];
            wy = vx * mat[1] + vy * mat[4] + vz * mat[7] + origin[1];
          } else {
            wx = vx + origin[0];
            wy = vy + origin[1];
          }
          const col = Math.floor((wx - minWX) * invUX);
          const row = Math.floor((maxWY - wy) * invUY);
          if (col >= 0 && col < this.cols && row >= 0 && row < this.rows) {
            light[row * this.cols + col] += area[i];
          }
        }
      };

      for (const lily of this.lilies) {
        addPoints(lily.localBuf, lily.area, lily.frame, lily.center);
      }
      addPoints(this.bud.pos, this.bud.area, null, this.bud.base);

      const radius = Math.max(2, Math.round(SMOKE_REACH / this.unitX));
      const blurred = softGlow1Ch(light, this.rows, this.cols, radius);

      // 99.5th percentile
      const sorted = Float32Array.from(blurred).sort();
      const p995 = sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * 0.995))] || 1e-6;
      const out = new Float32Array(this.count);
      for (let i = 0; i < this.count; i++) {
        out[i] = Math.sqrt(clamp(blurred[i] / p995, 0, 1));
      }
      return out;
    }

    _splatTransformed(pos, paint, count, mat, origin, group, gain = 1.0) {
      const m0 = mat[0], m1 = mat[1], m3 = mat[3], m4 = mat[4], m6 = mat[6], m7 = mat[7];
      const ox = origin[0], oy = origin[1];
      const cols = this.cols;
      const rows = this.rows;
      const invUX = 1.0 / this.unitX;
      const invUY = 1.0 / this.unitY;
      const minWX = this.minWX;
      const maxWY = this.maxWY;
      const light = this.lightBuf;
      const groups = this.groupsBuf;
      const gOff = group * this.count;
      const lR = LUMA[0], lG = LUMA[1], lB = LUMA[2];

      for (let i = 0; i < count; i++) {
        const i3 = i * 3;
        const vx = pos[i3], vy = pos[i3 + 1], vz = pos[i3 + 2];
        const wx = vx * m0 + vy * m3 + vz * m6 + ox;
        const wy = vx * m1 + vy * m4 + vz * m7 + oy;
        const col = Math.floor((wx - minWX) * invUX);
        const row = Math.floor((maxWY - wy) * invUY);
        if (col >= 0 && col < cols && row >= 0 && row < rows) {
          const cell = row * cols + col;
          const pr = paint[i3] * gain;
          const pg = paint[i3 + 1] * gain;
          const pb = paint[i3 + 2] * gain;
          const c3 = cell * 3;
          light[c3] += pr;
          light[c3 + 1] += pg;
          light[c3 + 2] += pb;
          groups[gOff + cell] += pr * lR + pg * lG + pb * lB;
        }
      }
    }

    _applyAnthers(lily, scale, mat, origin) {
      const n = lily.antherKind.length;
      const pos = lily.antherPos;
      const nrm = lily.antherNrm;
      const kind = lily.antherKind;
      const [dark, bright] = lily.antherColors;

      const m0 = mat[0], m1 = mat[1], m2 = mat[2];
      const m3 = mat[3], m4 = mat[4], m5 = mat[5];
      const m6 = mat[6], m7 = mat[7], m8 = mat[8];
      const ox = origin[0], oy = origin[1], oz = origin[2];
      const cols = this.cols, rows = this.rows;
      const invUX = 1.0 / this.unitX, invUY = 1.0 / this.unitY;
      const minWX = this.minWX, maxWY = this.maxWY;
      const ld0 = LIGHT_DIR[0], ld1 = LIGHT_DIR[1], ld2 = LIGHT_DIR[2];

      const zBuf = this.antherZ;
      const cntBuf = this.antherCount;
      const rBuf = this.antherR;
      const gBuf = this.antherG;
      const bBuf = this.antherB;
      const kBuf = this.antherKindCell;
      const touched = this.antherTouched;
      let touchedLen = 0;

      for (let i = 0; i < n; i++) {
        const i3 = i * 3;
        const vx = pos[i3] * scale, vy = pos[i3 + 1] * scale, vz = pos[i3 + 2] * scale;
        const wx = vx * m0 + vy * m3 + vz * m6 + ox;
        const wy = vx * m1 + vy * m4 + vz * m7 + oy;
        const wz = vx * m2 + vy * m5 + vz * m8 + oz;
        const col = Math.floor((wx - minWX) * invUX);
        const row = Math.floor((maxWY - wy) * invUY);
        if (col < 0 || col >= cols || row < 0 || row >= rows) continue;

        const cell = row * cols + col;
        if (cntBuf[cell] === 0) {
          touched[touchedLen++] = cell;
          zBuf[cell] = -1e9;
        }
        cntBuf[cell]++;
        if (wz >= zBuf[cell]) {
          zBuf[cell] = wz;
          const k = kind[i];
          kBuf[cell] = k;
          const nx = nrm[i3] * m0 + nrm[i3 + 1] * m3 + nrm[i3 + 2] * m6;
          const ny = nrm[i3] * m1 + nrm[i3 + 1] * m4 + nrm[i3 + 2] * m7;
          const nz = nrm[i3] * m2 + nrm[i3 + 1] * m5 + nrm[i3 + 2] * m8;
          const shade = 0.25 + 0.75 * clamp(nx * ld0 + ny * ld1 + nz * ld2, 0, 1);

          if (k === STIGMA_M) {
            const s = 0.55 + 0.45 * shade;
            rBuf[cell] = STIGMA_COLOR[0] * s;
            gBuf[cell] = STIGMA_COLOR[1] * s;
            bBuf[cell] = STIGMA_COLOR[2] * s;
          } else if (k === FILAMENT_M) {
            rBuf[cell] = FILAMENT_COLOR[0];
            gBuf[cell] = FILAMENT_COLOR[1];
            bBuf[cell] = FILAMENT_COLOR[2];
          } else if (k === PISTIL_M) {
            rBuf[cell] = PISTIL_COLOR[0];
            gBuf[cell] = PISTIL_COLOR[1];
            bBuf[cell] = PISTIL_COLOR[2];
          } else {
            rBuf[cell] = dark[0] + (bright[0] - dark[0]) * shade;
            gBuf[cell] = dark[1] + (bright[1] - dark[1]) * shade;
            bBuf[cell] = dark[2] + (bright[2] - dark[2]) * shade;
          }
        }
      }

      if (touchedLen === 0) return;
      // Approximate 70th percentile of count
      const counts = new Int32Array(touchedLen);
      for (let i = 0; i < touchedLen; i++) counts[i] = cntBuf[touched[i]];
      counts.sort();
      const p70 = Math.max(1.0, counts[Math.floor(touchedLen * 0.7)]);

      const color = this.colorBuf;
      const kindOut = this.kindBuf;
      for (let i = 0; i < touchedLen; i++) {
        const cell = touched[i];
        const cover = clamp(cntBuf[cell] / p70, 0.3, 1.0);
        const part = kBuf[cell];
        const soft = part === ANTHER_M || part === STIGMA_M;
        const alpha = soft ? ANTHER_BLEND * cover : 1.0;

        const c3 = cell * 3;
        const cr = color[c3], cg = color[c3 + 1], cb = color[c3 + 2];
        const under = cr * LUMA[0] + cg * LUMA[1] + cb * LUMA[2];
        const sr = rBuf[cell], sg = gBuf[cell], sb = bBuf[cell];
        const shadeL = Math.max(sr * LUMA[0] + sg * LUMA[1] + sb * LUMA[2], 1.0);
        const lift = part === ANTHER_M ? clamp((ANTHER_LIFT * under) / shadeL, 1.0, 2.2) : 1.0;

        const tr = Math.min(sr * lift, 255);
        const tg = Math.min(sg * lift, 255);
        const tb = Math.min(sb * lift, 255);

        color[c3] = cr + alpha * (tr - cr);
        color[c3 + 1] = cg + alpha * (tg - cg);
        color[c3 + 2] = cb + alpha * (tb - cb);
        if (alpha > 0.35) kindOut[cell] = part;

        cntBuf[cell] = 0;
      }
    }

    _drawStar(wx, wy, lightVal) {
      if (lightVal <= 0.05) return;
      const col = Math.floor((wx - this.minWX) / this.unitX);
      const row = Math.floor((this.maxWY - wy) / this.unitY);
      if (col < 0 || col >= this.cols || row < 0 || row >= this.rows) return;

      const color = this.colorBuf;
      const kind = this.kindBuf;
      const cols = this.cols;
      const rows = this.rows;
      const arms = [
        [0, 0, 1.0],
        [1, 0, SPARK_ARM], [-1, 0, SPARK_ARM], [0, 1, SPARK_ARM], [0, -1, SPARK_ARM],
        [2, 0, SPARK_ARM * SPARK_ARM], [-2, 0, SPARK_ARM * SPARK_ARM],
        [0, 2, SPARK_ARM * SPARK_ARM], [0, -2, SPARK_ARM * SPARK_ARM],
      ];

      for (let a = 0; a < arms.length; a++) {
        const nc = col + arms[a][0];
        const nr = row + arms[a][1];
        if (nc < 0 || nc >= cols || nr < 0 || nr >= rows) continue;
        const target = nr * cols + nc;
        const w = arms[a][2] * lightVal;
        const sr = SPARK_COLOR[0] * w;
        const sg = SPARK_COLOR[1] * w;
        const sb = SPARK_COLOR[2] * w;
        const c3 = target * 3;
        const sL = sr * LUMA[0] + sg * LUMA[1] + sb * LUMA[2];
        const cL = color[c3] * LUMA[0] + color[c3 + 1] * LUMA[1] + color[c3 + 2] * LUMA[2];
        if (sL > cL) {
          if (sr > color[c3]) color[c3] = sr;
          if (sg > color[c3 + 1]) color[c3 + 1] = sg;
          if (sb > color[c3 + 2]) color[c3 + 2] = sb;
          kind[target] = SPARK_M;
        }
      }
    }

    render(timeSec = 0, bloom = 1.0, pointerX = 0, pointerY = 0) {
      // Gentle living sway + pointer parallax
      const swayDeg = SWAY + Math.sin(timeSec * 0.55) * 2.6 + pointerX * 6.5;
      const rollDeg = ROLL + Math.cos(timeSec * 0.42) * 1.15 - pointerY * 2.2;
      const turn = matMul(
        rotation([0, 0, 1], (rollDeg * Math.PI) / 180),
        rotation([0, 1, 0], (swayDeg * Math.PI) / 180)
      );

      // Initialize light from smoke (breathing softly with bloom)
      const smokeGain = 0.25 + 0.75 * bloom * (0.96 + 0.04 * Math.sin(timeSec * 0.7));
      const light = this.lightBuf;
      const smoke = this.smoke;
      const groups = this.groupsBuf;
      groups.fill(0);
      for (let i = 0; i < this.count; i++) {
        const i3 = i * 3;
        const sr = smoke[i3] * smokeGain;
        const sg = smoke[i3 + 1] * smokeGain;
        const sb = smoke[i3 + 2] * smokeGain;
        light[i3] = sr;
        light[i3 + 1] = sg;
        light[i3 + 2] = sb;
        groups[i] = sr * LUMA[0] + sg * LUMA[1] + sb * LUMA[2]; // SMOKE_M = 0
      }

      // Greenery
      const turnT = matT(turn);
      const pv = this.pivot;
      const negPvRot = vecMat([-pv[0], -pv[1], -pv[2]], turnT);
      const greenOrigin = [negPvRot[0] + pv[0], negPvRot[1] + pv[1], negPvRot[2] + pv[2]];
      this._splatTransformed(this.green.pos, this.greenPaint, this.green.area.length, turnT, greenOrigin, GREEN_M, 0.35 + 0.65 * bloom);

      // Bud
      const budPlace = this.bud.placement(turn, pv);
      this._splatTransformed(this.bud.pos, this.budPaint, this.bud.area.length, budPlace.matrix, budPlace.origin, PETAL_M, BUD_GLOW * (0.35 + 0.65 * bloom));

      // Lilies
      const lilyPlacements = [];
      for (let i = 0; i < this.lilies.length; i++) {
        const lily = this.lilies[i];
        if (Math.abs(lily.lastBloom - bloom) > 0.002) {
          lily.computeLocal(bloom);
        }
        const breathNod = Math.sin(timeSec * 0.8 + i * 1.9) * 0.9;
        const place = lily.placement(turn, pv, breathNod);
        lilyPlacements.push(place);
        this._splatTransformed(lily.localBuf, lily.paint, lily.count, place.matrix, place.origin, PETAL_M, lily.shine * (0.4 + 0.6 * bloom));
        const scale = STAMEN_SCALE * lily.size * (0.65 + 0.35 * bloom);
        const scaledMat = new Float32Array(9);
        for (let m = 0; m < 9; m++) scaledMat[m] = place.matrix[m] * scale;
        this._splatTransformed(lily.linePos, lily.linePaint, lily.linePos.length / 3, scaledMat, place.origin, FILAMENT_M, lily.glow * bloom);
      }

      // Smoothing (box_blur radius=1) + Tone mapping
      boxBlurRGB(light, this.blurTmpA, this.rows, this.cols, 1, 0);
      boxBlurRGB(this.blurTmpA, this.blurTmpB, this.rows, this.cols, 1, 1);

      const color = this.colorBuf;
      const kind = this.kindBuf;
      const inv255Exp = EXPOSURE / 255.0;
      const cCount = this.count;

      for (let i = 0; i < cCount; i++) {
        const i3 = i * 3;
        const lr = light[i3] + SMOOTHING * (this.blurTmpB[i3] - light[i3]);
        const lg = light[i3 + 1] + SMOOTHING * (this.blurTmpB[i3 + 1] - light[i3 + 1]);
        const lb = light[i3 + 2] + SMOOTHING * (this.blurTmpB[i3 + 2] - light[i3 + 2]);

        const luma = lr * LUMA[0] + lg * LUMA[1] + lb * LUMA[2];
        const shown = 255.0 * (1.0 - Math.exp(-luma * inv255Exp));
        const ratio = shown / Math.max(luma, 1e-3);
        const wpMix = 0.85 * smoothstep(WHITE_POINT[0], WHITE_POINT[1], luma);

        color[i3] = clamp(lr * ratio + (shown - lr * ratio) * wpMix, 0, 255);
        color[i3 + 1] = clamp(lg * ratio + (shown - lg * ratio) * wpMix, 0, 255);
        color[i3 + 2] = clamp(lb * ratio + (shown - lb * ratio) * wpMix, 0, 255);

        // Dominant group (0..3)
        let bestG = 0;
        let bestV = groups[i];
        if (groups[cCount + i] > bestV) { bestV = groups[cCount + i]; bestG = 1; }
        if (groups[2 * cCount + i] > bestV) { bestV = groups[2 * cCount + i]; bestG = 2; }
        if (groups[3 * cCount + i] > bestV) { bestG = 3; }
        kind[i] = bestG;
      }

      // Opaque anthers & stigmas
      if (bloom > 0.15) {
        for (let i = 0; i < this.lilies.length; i++) {
          const lily = this.lilies[i];
          const place = lilyPlacements[i];
          const scale = STAMEN_SCALE * lily.size * (0.65 + 0.35 * bloom);
          this._applyAnthers(lily, scale, place.matrix, place.origin);
        }
      }

      // Twinkling petal sparkles
      for (let i = 0; i < this.lilies.length; i++) {
        const lily = this.lilies[i];
        const place = lilyPlacements[i];
        const { chosen, indices } = this.sparkles[i];
        const m = place.matrix;
        const o = place.origin;
        const lBuf = lily.localBuf;
        for (let k = 0; k < chosen.length; k++) {
          const sId = chosen[k];
          const tw = smoothstep(0.58, 1.0, 0.5 + 0.5 * Math.sin(this.sparkPhase[sId] + timeSec * this.sparkSpeed[sId])) * bloom;
          if (tw <= 0.05) continue;
          const p3 = indices[k] * 3;
          const vx = lBuf[p3], vy = lBuf[p3 + 1], vz = lBuf[p3 + 2];
          const wx = vx * m[0] + vy * m[3] + vz * m[6] + o[0];
          const wy = vx * m[1] + vy * m[4] + vz * m[7] + o[1];
          this._drawStar(wx, wy, tw);
        }
      }

      // Floating glitter stardust (bouquet + full-screen stars)
      for (let i = 0; i < this.glitterCount; i++) {
        const isAmbient = i >= GLITTER;
        const tw = smoothstep(isAmbient ? 0.62 : 0.52, 1.0, 0.5 + 0.5 * Math.sin(this.glitterPhase[i] + timeSec * this.glitterSpeed[i])) * bloom * (isAmbient ? 0.72 : 1.0);
        if (tw <= 0.05) continue;
        const i3 = i * 3;
        const gx = this.glitterPos[i3] + Math.sin(timeSec * 0.4 + i) * 0.008;
        const gy = this.glitterPos[i3 + 1] + Math.cos(timeSec * 0.35 + i * 1.3) * 0.01;
        this._drawStar(gx, gy, tw);
      }

      // Build emission buffer + draw ASCII mask
      const emit = this.emitBuf;
      const maskU32 = this.maskU32;
      const cellW = this.cellW;
      const cellH = this.cellH;
      const gridW = this.gridW;
      const atlas = this.atlas;
      const ramps = this.ramps;
      const blankIdx = this.blankIdx;
      let letterCount = 0;

      for (let r = 0; r < this.rows; r++) {
        const baseY = r * cellH;
        for (let c = 0; c < this.cols; c++) {
          const idx = r * this.cols + c;
          const i3 = idx * 3;
          const cr = color[i3];
          const cg = color[i3 + 1];
          const cb = color[i3 + 2];
          const luma = cr * LUMA[0] + cg * LUMA[1] + cb * LUMA[2];

          // Neon emission
          const kg = KIND_GLOW[kind[idx]];
          const nl = luma / 255.0;
          emit[i3] = (cr + (NEON_GLOW[0] * nl - cr) * NEON_SHARE) * kg;
          emit[i3 + 1] = (cg + (NEON_GLOW[1] * nl - cg) * NEON_SHARE) * kg;
          emit[i3 + 2] = (cb + (NEON_GLOW[2] * nl - cb) * NEON_SHARE) * kg;

          // Brightened tint for ASCII glyph
          const br = Math.min(cr * BRIGHTNESS, 255);
          const bg = Math.min(cg * BRIGHTNESS, 255);
          const bb = Math.min(cb * BRIGHTNESS, 255);
          const bLuma = br * LUMA[0] + bg * LUMA[1] + bb * LUMA[2];

          let glyphIdx = blankIdx;
          if (bLuma >= 7) {
            const ramp = ramps[kind[idx]];
            const level = clamp((bLuma / 255.0) * CHAR_GAIN, 0, 0.999);
            glyphIdx = ramp[Math.floor(level * ramp.length)];
            if (glyphIdx !== blankIdx) letterCount++;
          }

          const glyph = atlas[glyphIdx];
          const baseX = c * cellW;
          if (glyphIdx === blankIdx) {
            for (let gy = 0; gy < cellH; gy++) {
              const rowOff = (baseY + gy) * gridW + baseX;
              for (let gx = 0; gx < cellW; gx++) {
                maskU32[rowOff + gx] = 0xff000000;
              }
            }
          } else {
            for (let gy = 0; gy < cellH; gy++) {
              const rowOff = (baseY + gy) * gridW + baseX;
              const gRow = gy * cellW;
              for (let gx = 0; gx < cellW; gx++) {
                const a = glyph[gRow + gx];
                const pr = (br * a) >> 8;
                const pg = (bg * a) >> 8;
                const pb = (bb * a) >> 8;
                maskU32[rowOff + gx] = 0xff000000 | (pb << 16) | (pg << 8) | pr;
              }
            }
          }
        }
      }

      this.lastLetters = letterCount;
      this.maskCtx.putImageData(this.maskImg, 0, 0);

      // Multi-radius soft neon glow
      const hRows = this.halfRows;
      const hCols = this.halfCols;
      const hEmit = this.halfEmit;
      for (let hr = 0; hr < hRows; hr++) {
        const r0 = hr * 2;
        const r1 = r0 + 1;
        for (let hc = 0; hc < hCols; hc++) {
          const c0 = hc * 2;
          const c1 = c0 + 1;
          const i00 = (r0 * this.cols + c0) * 3;
          const i01 = (r0 * this.cols + c1) * 3;
          const i10 = (r1 * this.cols + c0) * 3;
          const i11 = (r1 * this.cols + c1) * 3;
          const ho = (hr * hCols + hc) * 3;
          hEmit[ho] = (emit[i00] + emit[i01] + emit[i10] + emit[i11]) * 0.25;
          hEmit[ho + 1] = (emit[i00 + 1] + emit[i01 + 1] + emit[i10 + 1] + emit[i11 + 1]) * 0.25;
          hEmit[ho + 2] = (emit[i00 + 2] + emit[i01 + 2] + emit[i10 + 2] + emit[i11 + 2]) * 0.25;
        }
      }

      const hWide = this.halfWide;
      hWide.fill(0);
      for (let g = 1; g < GLOW_RADII.length; g++) {
        const rad = Math.max(1, Math.floor(GLOW_RADII[g] / 2));
        const gain = GLOW_GAINS[g];
        const blurred = softGlowRGB(hEmit, hRows, hCols, rad, this.halfTmpA, this.halfTmpB);
        for (let i = 0; i < hWide.length; i++) hWide[i] += blurred[i] * gain;
      }

      const fine = softGlowRGB(emit, this.rows, this.cols, GLOW_RADII[0], this.blurTmpA, this.blurTmpB);
      const glowU32 = this.glowU32;
      const bgR = BACKGROUND[0], bgG = BACKGROUND[1], bgB = BACKGROUND[2];
      const g0 = GLOW_GAINS[0];

      for (let r = 0; r < this.rows; r++) {
        const hr = Math.min(hRows - 1, r >> 1);
        for (let c = 0; c < this.cols; c++) {
          const hc = Math.min(hCols - 1, c >> 1);
          const idx = r * this.cols + c;
          const i3 = idx * 3;
          const ho = (hr * hCols + hc) * 3;
          const gr = clamp(bgR + fine[i3] * g0 + hWide[ho], 0, 255) | 0;
          const gg = clamp(bgG + fine[i3 + 1] * g0 + hWide[ho + 1], 0, 255) | 0;
          const gb = clamp(bgB + fine[i3 + 2] * g0 + hWide[ho + 2], 0, 255) | 0;
          glowU32[idx] = 0xff000000 | (gb << 16) | (gg << 8) | gr;
        }
      }
      this.glowCtx.putImageData(this.glowImg, 0, 0);

      // Composite onto main canvas: smooth glow + BLEND_RGB_MAX ('lighten') ASCII mask
      const ctx = this.ctx;
      ctx.globalCompositeOperation = "source-over";
      ctx.imageSmoothingEnabled = true;
      ctx.drawImage(this.glowCanvas, 0, 0, this.gridW, this.gridH);
      ctx.globalCompositeOperation = "lighten";
      ctx.drawImage(this.maskCanvas, 0, 0);
      ctx.globalCompositeOperation = "source-over";

      return letterCount;
    }
  }

  global.LilyEngine = LilyEngine;
})(window);
