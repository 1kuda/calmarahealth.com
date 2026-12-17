import * as THREE from 'three';

/** Deterministic PRNG for repeatable photorealistic procedural textures */
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Fast integer 2D hash returning [0, 1) */
function hash2(ix: number, iy: number, seed: number): number {
  let n = Math.imul(ix, 374761393) + Math.imul(iy, 668265263) + Math.imul(seed, 1442695041);
  n = (n ^ (n >>> 13)) >>> 0;
  n = Math.imul(n, 1274126177) >>> 0;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

/** Smooth seamless periodic 2D value noise in [0, 1) */
function tileNoise(x: number, y: number, period: number, seed: number): number {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const xf = x - xi;
  const yf = y - yi;
  const u = xf * xf * xf * (xf * (xf * 6 - 15) + 10);
  const v = yf * yf * yf * (yf * (yf * 6 - 15) + 10);

  const x0 = ((xi % period) + period) % period;
  const y0 = ((yi % period) + period) % period;
  const x1 = (x0 + 1) % period;
  const y1 = (y0 + 1) % period;

  const a = hash2(x0, y0, seed);
  const b = hash2(x1, y0, seed);
  const c = hash2(x0, y1, seed);
  const d = hash2(x1, y1, seed);

  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}

/** Seamless periodic fractional Brownian motion normalized to [0, 1] */
function tileFbm(
  u: number,
  v: number,
  baseFreq: number,
  octaves: number,
  seed: number
): number {
  let sum = 0;
  let amp = 0.5;
  let norm = 0;
  let freq = baseFreq;
  for (let i = 0; i < octaves; i++) {
    sum += amp * tileNoise(u * freq, v * freq, freq, seed + i * 97);
    norm += amp;
    amp *= 0.5;
    freq *= 2;
  }
  return sum / norm;
}

function clampByte(n: number): number {
  return Math.max(0, Math.min(255, Math.round(n)));
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function mixRgb(
  c1: [number, number, number],
  c2: [number, number, number],
  t: number
): [number, number, number] {
  const k = Math.max(0, Math.min(1, t));
  return [lerp(c1[0], c2[0], k), lerp(c1[1], c2[1], k), lerp(c1[2], c2[2], k)];
}

export interface PBRTextureSet {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
  emissiveMap?: THREE.CanvasTexture;
}

/**
 * Seamless tangent-space normal map for Three.js `Water` addon.
 * Combines directional lake ripples + multi-octave capillary wavelets with
 * periodic domain warping so there is never a visible tile seam.
 */
export function createWaterNormalTexture(size = 256): THREE.DataTexture {
  const heights = new Float32Array(size * size);
  const tau = Math.PI * 2;

  for (let y = 0; y < size; y++) {
    const v = y / size;
    for (let x = 0; x < size; x++) {
      const u = x / size;
      // Gentle domain warp for organic glassy wind-ripples
      const wx = tileFbm(u + 0.13, v + 0.41, 4, 3, 101) * 0.14;
      const wy = tileFbm(u + 0.71, v + 0.19, 4, 3, 211) * 0.14;

      const swells =
        Math.sin((u * 2 + v * 1 + wx * 3) * tau) * 0.24 +
        Math.sin((u * 3 - v * 2 + wy * 3) * tau + 1.1) * 0.18 +
        Math.sin((u * 1 + v * 4 + wx * 2) * tau + 2.3) * 0.14;

      const mid = tileFbm(u + wx, v + wy, 6, 4, 307) * 0.56;
      const fine = tileFbm(u + wy * 0.5, v - wx * 0.5, 16, 3, 521) * 0.24;

      heights[y * size + x] = swells + mid + fine;
    }
  }

  const data = new Uint8Array(size * size * 4);
  const strength = 6.5;

  for (let y = 0; y < size; y++) {
    const ym = (y - 1 + size) % size;
    const yp = (y + 1) % size;
    for (let x = 0; x < size; x++) {
      const xm = (x - 1 + size) % size;
      const xp = (x + 1) % size;

      const dx = (heights[y * size + xp] - heights[y * size + xm]) * strength;
      const dy = (heights[yp * size + x] - heights[ym * size + x]) * strength;
      const dz = 1.0;
      const invLen = 1 / Math.hypot(dx, dy, dz);

      const idx = (y * size + x) * 4;
      data[idx] = clampByte((-dx * invLen * 0.5 + 0.5) * 255);
      data[idx + 1] = clampByte((-dy * invLen * 0.5 + 0.5) * 255);
      data[idx + 2] = clampByte((dz * invLen * 0.5 + 0.5) * 255);
      data[idx + 3] = 255;
    }
  }

  const tex = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.NoColorSpace;
  tex.magFilter = THREE.LinearFilter;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.generateMipmaps = true;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Paired seamless PBR textures (albedo, bump, roughness) for authentic natural
 * stone materials:
 * - 'jade': honed sage-green serpentine/jade with delicate calcite veins
 * - 'travertine': warm coastal blue-grey slate / cream travertine banding
 * - 'riverRock': weathered speckled lakeside granite with quartz & moss tint
 */
export function createStonePBR(
  variant: 'jade' | 'travertine' | 'riverRock',
  size = 256,
  repeat: [number, number] = [2, 1]
): PBRTextureSet {
  const cMap = document.createElement('canvas');
  const cBump = document.createElement('canvas');
  const cRough = document.createElement('canvas');
  cMap.width = cBump.width = cRough.width = size;
  cMap.height = cBump.height = cRough.height = size;

  const ctxM = cMap.getContext('2d')!;
  const ctxB = cBump.getContext('2d')!;
  const ctxR = cRough.getContext('2d')!;
  const imgM = ctxM.createImageData(size, size);
  const imgB = ctxB.createImageData(size, size);
  const imgR = ctxR.createImageData(size, size);

  const seed = variant === 'jade' ? 1301 : variant === 'travertine' ? 2411 : 3527;

  for (let y = 0; y < size; y++) {
    const v = y / size;
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const idx = (y * size + x) * 4;

      const warpX = tileFbm(u + 0.17, v + 0.31, 4, 3, seed) * 0.24;
      const warpY = tileFbm(u + 0.63, v + 0.11, 4, 3, seed + 19) * 0.24;
      const broad = tileFbm(u + warpX, v + warpY, 4, 4, seed + 47);
      const fine = tileFbm(u, v, 16, 3, seed + 83);
      const grain = tileNoise(u * 64, v * 64, 64, seed + 131);

      let rgb: [number, number, number];
      let bump: number;
      let rough: number;

      if (variant === 'jade') {
        // Honed natural serpentine / nephrite jade with crisp pale calcite veining
        const deep: [number, number, number] = [48, 86, 68];
        const mid: [number, number, number] = [88, 134, 108];
        const pale: [number, number, number] = [152, 186, 162];
        const veinCol: [number, number, number] = [226, 224, 208];

        const base = broad < 0.55
          ? mixRgb(deep, mid, broad / 0.55)
          : mixRgb(mid, pale, (broad - 0.55) / 0.45);

        const veinWave = Math.abs(Math.sin((u * 3 + v * 2 + broad * 2.6 + fine * 0.25) * Math.PI));
        const vein = Math.pow(1 - veinWave, 14);
        const microVeinWave = Math.abs(Math.sin((u * 5 - v * 4 + warpX * 7 + fine * 0.6) * Math.PI));
        const microVein = Math.pow(1 - microVeinWave, 20) * 0.55;

        rgb = mixRgb(base, veinCol, Math.min(1, vein * 0.85 + microVein));
        rgb = [rgb[0] + (grain - 0.5) * 10, rgb[1] + (grain - 0.5) * 10, rgb[2] + (grain - 0.5) * 8];
        bump = 0.52 + (fine - 0.5) * 0.25 - vein * 0.34 - microVein * 0.18 + (grain - 0.5) * 0.08;
        rough = 0.28 + (1 - broad) * 0.14 + vein * 0.28 + (grain - 0.5) * 0.08;
      } else if (variant === 'travertine') {
        // Warm honed limestone / coastal travertine with subtle cool-slate mineral streaks
        const shadow: [number, number, number] = [126, 140, 142];
        const mid: [number, number, number] = [184, 188, 182];
        const warm: [number, number, number] = [222, 214, 198];
        const poreCol: [number, number, number] = [96, 102, 98];

        const band = tileFbm(u * 0.5 + warpX * 0.35, v * 3 + warpY * 0.3, 4, 4, seed + 173);
        const strata = Math.sin((v * 14 + band * 2.4) * Math.PI) * 0.5 + 0.5;
        let base = mixRgb(shadow, mid, broad * 0.7 + strata * 0.3);
        base = mixRgb(base, warm, Math.pow(strata, 2) * 0.58 + fine * 0.18);

        const poreMask = fine < 0.22 && grain < 0.45 ? (0.22 - fine) * 4.2 : 0;
        rgb = mixRgb(base, poreCol, poreMask * 0.55);
        rgb = [rgb[0] + (grain - 0.5) * 11, rgb[1] + (grain - 0.5) * 11, rgb[2] + (grain - 0.5) * 10];
        bump = 0.54 + (strata - 0.5) * 0.24 + (fine - 0.5) * 0.24 - poreMask * 0.42 + (grain - 0.5) * 0.1;
        rough = 0.42 + strata * 0.16 + poreMask * 0.36 + (grain - 0.5) * 0.1;
      } else {
        // Weathered smooth river granite & speckled basalt with faint sage lichen
        const dark: [number, number, number] = [74, 78, 76];
        const mid: [number, number, number] = [118, 120, 114];
        const quartz: [number, number, number] = [174, 170, 160];
        const lichen: [number, number, number] = [116, 132, 104];

        let base = mixRgb(dark, mid, broad);
        const speckle = grain > 0.78 ? (grain - 0.78) * 3.8 : grain < 0.18 ? -(0.18 - grain) * 2.6 : 0;
        if (speckle > 0) base = mixRgb(base, quartz, speckle * 0.7);
        else base = mixRgb(base, [44, 46, 46], -speckle * 0.7);

        const lichenPatch = tileFbm(u + 0.4, v + 0.7, 6, 3, seed + 229);
        const lichenMask = lichenPatch > 0.67 ? Math.min(1, (lichenPatch - 0.67) * 4.5) * 0.48 : 0;
        rgb = mixRgb(base, lichen, lichenMask);
        bump = 0.5 + (broad - 0.5) * 0.36 + (fine - 0.5) * 0.34 + (grain - 0.5) * 0.24;
        rough = 0.58 + (1 - broad) * 0.18 + lichenMask * 0.26 + (grain - 0.5) * 0.12;
      }

      imgM.data[idx] = clampByte(rgb[0]);
      imgM.data[idx + 1] = clampByte(rgb[1]);
      imgM.data[idx + 2] = clampByte(rgb[2]);
      imgM.data[idx + 3] = 255;

      const bVal = clampByte(bump * 255);
      imgB.data[idx] = imgB.data[idx + 1] = imgB.data[idx + 2] = bVal;
      imgB.data[idx + 3] = 255;

      const rVal = clampByte(Math.max(0.08, Math.min(0.96, rough)) * 255);
      imgR.data[idx] = imgR.data[idx + 1] = imgR.data[idx + 2] = rVal;
      imgR.data[idx + 3] = 255;
    }
  }

  ctxM.putImageData(imgM, 0, 0);
  ctxB.putImageData(imgB, 0, 0);
  ctxR.putImageData(imgR, 0, 0);

  const configure = (canvas: HTMLCanvasElement, isColor: boolean) => {
    const t = new THREE.CanvasTexture(canvas);
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(repeat[0], repeat[1]);
    t.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
    t.anisotropy = 4;
    return t;
  };

  return {
    map: configure(cMap, true),
    bumpMap: configure(cBump, false),
    roughnessMap: configure(cRough, false),
  };
}

/**
 * Paired PBR maps for the central backlit banded honey-amber / onyx alabaster stone.
 * Includes an `emissiveMap` so its thinner luminous amber bands glow softly from within.
 */
export function createAmberPBR(size = 256): PBRTextureSet {
  const cMap = document.createElement('canvas');
  const cBump = document.createElement('canvas');
  const cRough = document.createElement('canvas');
  const cEmit = document.createElement('canvas');
  cMap.width = cBump.width = cRough.width = cEmit.width = size;
  cMap.height = cBump.height = cRough.height = cEmit.height = size;

  const ctxM = cMap.getContext('2d')!;
  const ctxB = cBump.getContext('2d')!;
  const ctxR = cRough.getContext('2d')!;
  const ctxE = cEmit.getContext('2d')!;
  const imgM = ctxM.createImageData(size, size);
  const imgB = ctxB.createImageData(size, size);
  const imgR = ctxR.createImageData(size, size);
  const imgE = ctxE.createImageData(size, size);

  const cognac: [number, number, number] = [148, 72, 34];
  const honey: [number, number, number] = [224, 138, 74];
  const apricot: [number, number, number] = [248, 194, 134];
  const ivory: [number, number, number] = [255, 232, 198];

  for (let y = 0; y < size; y++) {
    const v = y / size;
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const idx = (y * size + x) * 4;

      const wx = tileFbm(u + 0.21, v + 0.52, 4, 3, 6101) * 0.28;
      const wy = tileFbm(u + 0.67, v + 0.14, 4, 3, 6203) * 0.28;
      const swirl = tileFbm(u + wx, v + wy, 4, 4, 6311);
      const band = Math.sin((v * 8 + swirl * 3.1) * Math.PI) * 0.5 + 0.5;
      const fine = tileFbm(u, v, 16, 2, 6421);

      let rgb = band < 0.45
        ? mixRgb(cognac, honey, band / 0.45)
        : band < 0.82
        ? mixRgb(honey, apricot, (band - 0.45) / 0.37)
        : mixRgb(apricot, ivory, (band - 0.82) / 0.18);
      rgb = mixRgb(rgb, ivory, fine * 0.16);

      // Luminous veins glow strongest where alabaster bands are palest
      const glowStrength = Math.pow(band, 1.55) * 0.85 + swirl * 0.22;
      const emitRgb = mixRgb([110, 42, 14], [255, 198, 128], glowStrength);

      imgM.data[idx] = clampByte(rgb[0]);
      imgM.data[idx + 1] = clampByte(rgb[1]);
      imgM.data[idx + 2] = clampByte(rgb[2]);
      imgM.data[idx + 3] = 255;

      imgE.data[idx] = clampByte(emitRgb[0]);
      imgE.data[idx + 1] = clampByte(emitRgb[1]);
      imgE.data[idx + 2] = clampByte(emitRgb[2]);
      imgE.data[idx + 3] = 255;

      const bVal = clampByte((0.5 + (band - 0.5) * 0.22 + (fine - 0.5) * 0.16) * 255);
      imgB.data[idx] = imgB.data[idx + 1] = imgB.data[idx + 2] = bVal;
      imgB.data[idx + 3] = 255;

      const rVal = clampByte((0.18 + (1 - band) * 0.16 + (fine - 0.5) * 0.08) * 255);
      imgR.data[idx] = imgR.data[idx + 1] = imgR.data[idx + 2] = rVal;
      imgR.data[idx + 3] = 255;
    }
  }

  ctxM.putImageData(imgM, 0, 0);
  ctxB.putImageData(imgB, 0, 0);
  ctxR.putImageData(imgR, 0, 0);
  ctxE.putImageData(imgE, 0, 0);

  const cfg = (c: HTMLCanvasElement, isColor: boolean) => {
    const t = new THREE.CanvasTexture(c);
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.RepeatWrapping;
    t.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
    t.anisotropy = 4;
    return t;
  };

  return {
    map: cfg(cMap, true),
    bumpMap: cfg(cBump, false),
    roughnessMap: cfg(cRough, false),
    emissiveMap: cfg(cEmit, true),
  };
}

/** Seamless fine rock/grass micro-detail bump texture sampled by the terrain GLSL shader */
export function createTerrainDetailTexture(size = 256): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const img = ctx.createImageData(size, size);

  for (let y = 0; y < size; y++) {
    const v = y / size;
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const n1 = tileFbm(u, v, 8, 4, 8011);
      const n2 = tileNoise(u * 32, v * 32, 32, 8117);
      const n3 = tileNoise(u * 64, v * 64, 64, 8219);
      const idx = (y * size + x) * 4;
      img.data[idx] = clampByte(n1 * 255); // R: smooth medium fBM
      img.data[idx + 1] = clampByte(n2 * 255); // G: crisp pebble/foliage grain
      img.data[idx + 2] = clampByte(n3 * 255); // B: fine grit
      img.data[idx + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.NoColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/**
 * Feathery, photographic alpha-tested conifer/pine silhouette card texture
 * painted with layered drooping boughs, irregular gaps, deep shaded interior,
 * and warm-olive sunlit outer needle tips.
 */
export function createPineTreeTexture(width = 160, height = 256): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, width, height);

  const rand = mulberry32(4409);
  const cx = width * 0.5;

  // Tapered weathered bark trunk visible softly at base and through bough gaps
  ctx.fillStyle = '#3c3128';
  ctx.beginPath();
  ctx.moveTo(cx - 5.5, height);
  ctx.lineTo(cx - 1.2, height * 0.12);
  ctx.lineTo(cx + 1.2, height * 0.12);
  ctx.lineTo(cx + 5.5, height);
  ctx.closePath();
  ctx.fill();

  // Layered irregular conifer boughs from bottom to slender tapering crown
  const tiers = 22;
  for (let t = 0; t < tiers; t++) {
    const frac = t / (tiers - 1); // 0 = bottom, 1 = tip
    const yBase = height * (0.9 - frac * 0.84);
    const maxSpread = width * (0.43 * Math.pow(1 - frac * 0.88, 0.82)) * (0.82 + rand() * 0.34);
    const branchesInTier = Math.max(4, Math.round(14 - frac * 9));

    for (let b = 0; b < branchesInTier; b++) {
      const side = (b / (branchesInTier - 1)) * 2 - 1 + (rand() - 0.5) * 0.28;
      const len = maxSpread * (0.45 + 0.55 * (1 - Math.abs(side) * 0.22)) * (0.78 + rand() * 0.35);
      const droop = (1 - frac * 0.72) * 14 * (0.6 + rand() * 0.6) - frac * 6;
      const startY = yBase + (rand() - 0.5) * 9;
      const endX = cx + side * len;
      const endY = startY + droop;

      // Paint overlapping feathered needle sprigs along the branch
      const sprigs = Math.max(5, Math.round(len / 5.5));
      for (let s = 0; s <= sprigs; s++) {
        const u = s / sprigs;
        const px = lerp(cx, endX, u) + (rand() - 0.5) * 4;
        const py = lerp(startY, endY, u) + (u * u) * 3 + (rand() - 0.5) * 4;

        // Outer & upper sprigs catch warm sunlit morning olive; inner core is deep forest shade
        const sun = Math.min(1, u * 0.55 + frac * 0.42 + (side > 0 ? 0.14 : -0.06) + (rand() - 0.5) * 0.18);
        const deep: [number, number, number] = [30, 50, 38];
        const mid: [number, number, number] = [56, 84, 62];
        const lit: [number, number, number] = [104, 128, 92];
        const col = sun < 0.5 ? mixRgb(deep, mid, sun * 2) : mixRgb(mid, lit, (sun - 0.5) * 2);

        const rx = 5.2 + (1 - frac * 0.55) * 5.0 * (0.7 + rand() * 0.55);
        const ry = 2.6 + (1 - frac * 0.45) * 2.8 * (0.7 + rand() * 0.55);

        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(side * 0.45 + (rand() - 0.5) * 0.55);
        ctx.fillStyle = `rgb(${clampByte(col[0])},${clampByte(col[1])},${clampByte(col[2])})`;
        ctx.beginPath();
        ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }
  }

  // Slender delicate spire tip
  ctx.strokeStyle = '#536f52';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(cx, height * 0.08);
  ctx.lineTo(cx + (rand() - 0.5) * 2, height * 0.015);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/** Realistic single veined eucalyptus/olive leaf with delicate midrib and stem */
export function createEucalyptusLeafTexture(size = 128): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, size, size);

  const cx = size * 0.5;

  // Slender stem
  ctx.strokeStyle = '#6f826c';
  ctx.lineWidth = 2.6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx, size * 0.94);
  ctx.quadraticCurveTo(cx + 2, size * 0.84, cx, size * 0.78);
  ctx.stroke();

  // Softly asymmetric lance-oval eucalyptus blade
  const grad = ctx.createLinearGradient(cx - 26, size * 0.14, cx + 26, size * 0.82);
  grad.addColorStop(0, '#c8d8c6');
  grad.addColorStop(0.5, '#9cb8a1');
  grad.addColorStop(1, '#7a9881');

  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(cx, size * 0.8);
  ctx.bezierCurveTo(cx + 36, size * 0.68, cx + 38, size * 0.28, cx + 2, size * 0.08);
  ctx.bezierCurveTo(cx - 34, size * 0.26, cx - 36, size * 0.66, cx, size * 0.8);
  ctx.closePath();
  ctx.fill();

  // Subtle central midrib & delicate lateral veins
  ctx.strokeStyle = 'rgba(232, 238, 224, 0.65)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(cx, size * 0.79);
  ctx.quadraticCurveTo(cx + 1.5, size * 0.44, cx + 1.5, size * 0.11);
  ctx.stroke();

  ctx.lineWidth = 0.9;
  ctx.strokeStyle = 'rgba(225, 234, 218, 0.42)';
  for (let i = 1; i <= 5; i++) {
    const t = i / 6;
    const y = lerp(size * 0.72, size * 0.2, t);
    const w = Math.sin(t * Math.PI) * 22;
    ctx.beginPath();
    ctx.moveTo(cx + 1, y);
    ctx.quadraticCurveTo(cx + w * 0.6, y - 5, cx + w, y - 12);
    ctx.moveTo(cx + 1, y + 2);
    ctx.quadraticCurveTo(cx - w * 0.6, y - 3, cx - w, y - 10);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/** Soft billowing organic mist-bank puff for low morning fog hovering over the lake */
export function createMistBankTexture(width = 256, height = 128): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;
  const img = ctx.createImageData(width, height);

  for (let y = 0; y < height; y++) {
    const v = y / height;
    const vy = (v - 0.5) * 2;
    for (let x = 0; x < width; x++) {
      const u = x / width;
      const vx = (u - 0.5) * 2;
      const radial = Math.max(0, 1 - (vx * vx * 0.95 + vy * vy * 1.15));
      const mask = radial * radial * (3 - 2 * radial);
      const wisp = tileFbm(u * 2, v * 2, 4, 4, 9103);
      const alpha = mask * Math.max(0, Math.min(1, (wisp - 0.22) * 1.55));
      const idx = (y * width + x) * 4;
      img.data[idx] = 248;
      img.data[idx + 1] = 249;
      img.data[idx + 2] = 246;
      img.data[idx + 3] = clampByte(alpha * 255);
    }
  }
  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Soft feathered radial glow for backlit pollen bokeh & warm amber halo */
export function createRadialGlowTexture(
  innerColor: string,
  midColor: string,
  size = 128
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const half = size / 2;
  const grad = ctx.createRadialGradient(half, half, 0, half, half, half);
  grad.addColorStop(0, innerColor);
  grad.addColorStop(0.38, midColor);
  grad.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Feathered tapering shaft texture for subtle morning crepuscular sunbeams */
export function createSunbeamTexture(size = 128): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size * 2;
  const ctx = canvas.getContext('2d')!;
  const img = ctx.createImageData(canvas.width, canvas.height);

  for (let y = 0; y < canvas.height; y++) {
    const v = y / canvas.height; // 0 = near sun, 1 = far end
    const vFade = Math.sin(Math.min(1, v * 1.05) * Math.PI) * Math.pow(1 - v, 0.85);
    for (let x = 0; x < canvas.width; x++) {
      const u = (x / canvas.width) * 2 - 1;
      const spread = 0.35 + v * 0.65;
      const h = Math.max(0, 1 - Math.abs(u) / spread);
      const hFade = h * h * (3 - 2 * h);
      const idx = (y * canvas.width + x) * 4;
      img.data[idx] = 255;
      img.data[idx + 1] = 242;
      img.data[idx + 2] = 216;
      img.data[idx + 3] = clampByte(vFade * hFade * 255);
    }
  }
  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Delicate single soft concentric water-ripple ring */
export function createRippleRingTexture(size = 128): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const half = size / 2;
  const grad = ctx.createRadialGradient(half, half, half * 0.62, half, half, half);
  grad.addColorStop(0, 'rgba(255,255,255,0)');
  grad.addColorStop(0.5, 'rgba(255,252,244,0.85)');
  grad.addColorStop(0.72, 'rgba(220,238,244,0.28)');
  grad.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
