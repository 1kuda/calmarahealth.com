import * as THREE from 'three';

/** Smooth fast 2D deterministic hash in [0, 1) */
function hash2(ix: number, iz: number, seed: number): number {
  let n = Math.imul(ix, 374761393) + Math.imul(iz, 668265263) + Math.imul(seed, 1442695041);
  n = (n ^ (n >>> 13)) >>> 0;
  n = Math.imul(n, 1274126177) >>> 0;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

function noise2(x: number, z: number, seed: number): number {
  const xi = Math.floor(x);
  const zi = Math.floor(z);
  const xf = x - xi;
  const zf = z - zi;
  const u = xf * xf * xf * (xf * (xf * 6 - 15) + 10);
  const v = zf * zf * zf * (zf * (zf * 6 - 15) + 10);
  const a = hash2(xi, zi, seed);
  const b = hash2(xi + 1, zi, seed);
  const c = hash2(xi, zi + 1, seed);
  const d = hash2(xi + 1, zi + 1, seed);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}

/** Rotated-octave fBM in [0, 1] without axis-aligned artifacts */
function fbm2(x: number, z: number, octaves: number, seed: number): number {
  let sum = 0;
  let amp = 0.5;
  let norm = 0;
  let px = x;
  let pz = z;
  for (let i = 0; i < octaves; i++) {
    sum += amp * noise2(px, pz, seed + i * 71);
    norm += amp;
    amp *= 0.5;
    // Slight 37-degree rotation + lacunarity 2.04
    const nx = (px * 0.8 - pz * 0.6) * 2.04;
    const nz = (px * 0.6 + pz * 0.8) * 2.04;
    px = nx + 11.7;
    pz = nz + 5.3;
  }
  return sum / norm;
}

/** Ridged multifractal noise in [0, 1] for crisp eroded alpine / Drakensberg mountain crests */
function ridgedFbm(x: number, z: number, octaves: number, seed: number): number {
  let sum = 0;
  let amp = 0.52;
  let weight = 1.0;
  let norm = 0;
  let px = x;
  let pz = z;
  for (let i = 0; i < octaves; i++) {
    let signal = 1.0 - Math.abs(noise2(px, pz, seed + i * 107) * 2.0 - 1.0);
    signal *= signal * weight;
    weight = Math.max(0.15, Math.min(1.0, signal * 1.85));
    sum += signal * amp;
    norm += amp;
    amp *= 0.48;
    const nx = (px * 0.8 - pz * 0.6) * 2.08;
    const nz = (px * 0.6 + pz * 0.8) * 2.08;
    px = nx + 7.1;
    pz = nz + 13.4;
  }
  return sum / norm;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

/**
 * Continuous world-space terrain heightfield (water level = 0).
 * Shapes an authentic winding glacial mountain lake flanked by pine-covered
 * headlands, gentle misty left-side hills (keeping bright sky open behind hero
 * text), and sweeping layered ridged peaks framing a glowing morning sun pass.
 */
export function sampleTerrainHeight(x: number, z: number, detailed = true): number {
  const oct = detailed ? 4 : 3;

  // Gentle organic winding valley centerline
  const curveX = Math.sin(z * 0.0135 + 0.35) * 16 + Math.cos(z * 0.007 - 0.8) * 8;
  const warpX = (fbm2(x * 0.0085, z * 0.0085, 2, 31) - 0.5) * 22;
  const dx = Math.abs(x - curveX + warpX * 0.45);

  // Lake half-width opens smoothly from the near shore out into a wide tranquil mirror basin
  const nearNarrow = smoothstep(38, -22, z);
  const farClose = 1.0 - smoothstep(-132, -202, z);
  const baseHalfW = (17 + nearNarrow * 36) * (0.28 + 0.72 * farClose);

  // Subtle natural shoreline bays and coves
  const cove = (noise2(x * 0.025 + 4.1, z * 0.025 - 2.3, 55) - 0.5) * 14 * farClose;
  const halfW = Math.max(8, baseHalfW + cove);

  // Lateral valley-wall mask (0 inside lake, rising smoothly to 1 on surrounding slopes)
  const bankT = smoothstep(halfW - 4, halfW + 58, dx);
  const farWallT = smoothstep(-152, -245, z);
  const landMask = Math.max(bankT, farWallT);

  // Softly undulating meadow base + crisp eroded ridged crests
  const gentle = fbm2(x * 0.011 + 1.9, z * 0.011 - 3.2, oct, 113);
  const ridge = ridgedFbm(x * 0.0082 - 2.7, z * 0.0082 + 4.4, oct, 227);
  const micro = detailed ? (noise2(x * 0.075, z * 0.075, 419) - 0.5) * 1.1 : 0;

  // Three natural pine-clad headlands hugging the outer flanks (leaving the central lake mirror wide open)
  const leftHeadD = Math.hypot((x + 56) * 0.85, (z + 68) * 1.15);
  const leftHead = Math.exp(-(leftHeadD * leftHeadD) / 520) * (12.0 + gentle * 5.0);

  const rightHeadD = Math.hypot((x - 62) * 0.82, (z + 108) * 1.1);
  const rightHead = Math.exp(-(rightHeadD * rightHeadD) / 680) * (15.5 + gentle * 6.5);

  const farLeftHeadD = Math.hypot((x + 78) * 0.78, (z + 152) * 1.0);
  const farLeftHead = Math.exp(-(farLeftHeadD * farLeftHeadD) / 960) * (18.5 + ridge * 9.0);

  // Sweeping side ridges & majestic distant highland amphitheater (softer on left for luminous open sky)
  const rightBias = 0.68 + smoothstep(-95, 105, x) * 0.56;
  const distScale = 0.48 + smoothstep(-10, -230, z) * 0.92;
  const sideMountain = Math.pow(bankT, 1.48) * (18 + ridge * 44 + gentle * 12) * distScale * rightBias;
  const backMountain = Math.pow(farWallT, 1.32) * (15 + ridge * 52 + gentle * 14) * rightBias;

  // Welcoming sunlit mountain saddle / pass around x ≈ +42 so golden morning sunbeams spill across the lake
  const passDx = (x - 42) / 64;
  const passDz = (z + 225) / 86;
  const passDip = 1.0 - Math.exp(-(passDx * passDx + passDz * passDz)) * 0.62;

  // Soft distant silhouette range rising further behind the pass for true 3-range aerial perspective
  const ultraFarT = smoothstep(-250, -350, z);
  const ultraFarRidge = ridgedFbm(x * 0.0068 + 8.3, z * 0.0068 - 6.1, 3, 509);
  const ultraFar =
    ultraFarT * (18 + ultraFarRidge * 42) * (0.68 + 0.42 * smoothstep(-120, 120, x));

  // Combine elevation & gently carve submerged lake floor cleanly below y = 0
  const farPassDip = 0.52 + 0.48 * passDip;
  let h =
    Math.max(sideMountain, backMountain) * passDip +
    ultraFar * 0.62 * farPassDip +
    leftHead +
    rightHead +
    farLeftHead;
  const lakeFloor =
    -4.6 * (1.0 - smoothstep(0.0, 0.28, landMask + (leftHead + rightHead + farLeftHead) * 0.045));
  h += lakeFloor + micro * landMask;

  // Keep the near foreground camera & hero reflection corridor peacefully open over water
  const corrDist = Math.hypot((x - 2.0) * 0.85, (z - 12.0) * 0.72);
  const corrClear = 1.0 - smoothstep(9.0, 20.0, corrDist);
  if (corrClear > 0) {
    h = h * (1 - corrClear) + -3.8 * corrClear;
  }

  return h;
}

/** Compute surface normal at (x, z) via central differences */
export function sampleTerrainNormal(x: number, z: number, eps = 0.85): THREE.Vector3 {
  const hL = sampleTerrainHeight(x - eps, z, false);
  const hR = sampleTerrainHeight(x + eps, z, false);
  const hD = sampleTerrainHeight(x, z - eps, false);
  const hU = sampleTerrainHeight(x, z + eps, false);
  return new THREE.Vector3(hL - hR, 2 * eps, hD - hU).normalize();
}

/**
 * Builds the continuous sculpted mountain-valley `BufferGeometry` with baked
 * vertex ambient occlusion (`aAO`) and raymarched morning-sun soft self-shadow (`aSunVis`).
 */
export function createTerrainGeometry(isMobile: boolean): THREE.BufferGeometry {
  const width = 560;
  const depth = 410;
  const segX = isMobile ? 124 : 180;
  const segZ = isMobile ? 102 : 148;
  const minX = -width / 2;
  const minZ = -160 - depth / 2; // -365..+45

  const geo = new THREE.PlaneGeometry(width, depth, segX, segZ);
  geo.rotateX(-Math.PI / 2);
  geo.translate(0, 0, -160);

  const pos = geo.attributes.position as THREE.BufferAttribute;
  const count = pos.count;
  const heights = new Float32Array(count);

  for (let i = 0; i < count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    const h = sampleTerrainHeight(x, z, true);
    heights[i] = h;
    pos.setY(i, h);
  }
  geo.computeVertexNormals();

  // Bake gentle cavity AO & soft directional self-shadow using fast O(1) height-grid lookups
  const aAO = new Float32Array(count);
  const aSunVis = new Float32Array(count);

  const sunElev = THREE.MathUtils.degToRad(13.0);
  const sunAz = THREE.MathUtils.degToRad(166);
  const sx = Math.cos(sunElev) * Math.sin(sunAz);
  const sy = Math.sin(sunElev);
  const sz = Math.cos(sunElev) * Math.cos(sunAz);
  const shadowSteps = [6, 14, 25, 40, 60, 86, 120];

  const cols = segX + 1;
  const rows = segZ + 1;
  const invW = segX / width;
  const invD = segZ / depth;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const idx = r * cols + c;
      const h = heights[idx];
      if (h < -0.5) {
        aAO[idx] = 0.72;
        aSunVis[idx] = 0.55;
        continue;
      }

      // 4-neighbor curvature occlusion
      const hL = heights[r * cols + Math.max(0, c - 1)];
      const hR = heights[r * cols + Math.min(cols - 1, c + 1)];
      const hU = heights[Math.max(0, r - 1) * cols + c];
      const hD = heights[Math.min(rows - 1, r + 1) * cols + c];
      const avg = (hL + hR + hU + hD) * 0.25;
      aAO[idx] = Math.max(0.56, Math.min(1.08, 0.92 + (h - avg) * 0.14));

      // Soft raymarched mountain self-shadow directly against the baked grid
      const x = pos.getX(idx);
      const z = pos.getZ(idx);
      let vis = 1.0;
      for (let s = 0; s < shadowSteps.length; s++) {
        const d = shadowSteps[s];
        const gx = Math.round((x + sx * d - minX) * invW);
        const gz = Math.round((z + sz * d - minZ) * invD);
        if (gx < 0 || gx >= cols || gz < 0 || gz >= rows) break;
        const groundY = heights[gz * cols + gx];
        const rayY = h + sy * d + 0.4;
        const penumbra = (rayY - groundY) / (d * 0.09);
        if (penumbra < vis) vis = penumbra;
        if (vis <= 0.22) {
          vis = 0.22;
          break;
        }
      }
      aSunVis[idx] = Math.max(0.28, Math.min(1.0, vis));
    }
  }

  geo.setAttribute('aAO', new THREE.BufferAttribute(aAO, 1));
  geo.setAttribute('aSunVis', new THREE.BufferAttribute(aSunVis, 1));
  return geo;
}

/**
 * Physically-inspired photorealistic highland terrain `ShaderMaterial`.
 * Per-pixel blends 5 natural biomes (wet pebble shoreline, warm meadow grass,
 * dense conifer slopes, stratified granite/sandstone cliffs, sunlit pale peaks),
 * adds micro-detail normal perturbation, baked mountain self-shadows, blue-filled
 * hemisphere shade, and height-based golden-morning valley mist that dissolves
 * seamlessly into Three.js's Preetham `Sky` and `FogExp2`.
 */
export function createTerrainMaterial(detailTex: THREE.Texture): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    fog: true,
    uniforms: THREE.UniformsUtils.merge([
      THREE.UniformsLib.fog,
      {
        uDetailTex: { value: detailTex },
        uSunDir: { value: new THREE.Vector3(0.27, 0.22, -0.94).normalize() },
        uSunColor: { value: new THREE.Color('#fff1d6') },
        uSunIntensity: { value: 3.1 },
        uSkyFill: { value: new THREE.Color('#9ec4de') },
        uGroundFill: { value: new THREE.Color('#6f6858') },
        uHemiIntensity: { value: 1.45 },
        uMistColor: { value: new THREE.Color('#e8f0ee') },
        uMistBoost: { value: 2.35 },
        uMistDensity: { value: 0.0072 },
        uMistHeight: { value: 26.0 },
        uTime: { value: 0.0 },
      },
    ]),
    vertexShader: /* glsl */ `
      attribute float aAO;
      attribute float aSunVis;

      varying vec3 vWorldPos;
      varying vec3 vWorldNormal;
      varying float vAO;
      varying float vSunVis;

      #include <fog_pars_vertex>

      void main() {
        vec4 worldPosition = modelMatrix * vec4(position, 1.0);
        vWorldPos = worldPosition.xyz;
        vWorldNormal = normalize(mat3(modelMatrix) * normal);
        vAO = aAO;
        vSunVis = aSunVis;

        vec4 mvPosition = viewMatrix * worldPosition;
        gl_Position = projectionMatrix * mvPosition;

        #include <fog_vertex>
      }
    `,
    fragmentShader: /* glsl */ `
      uniform sampler2D uDetailTex;
      uniform vec3 uSunDir;
      uniform vec3 uSunColor;
      uniform float uSunIntensity;
      uniform vec3 uSkyFill;
      uniform vec3 uGroundFill;
      uniform float uHemiIntensity;
      uniform vec3 uMistColor;
      uniform float uMistBoost;
      uniform float uMistDensity;
      uniform float uMistHeight;
      uniform float uTime;

      varying vec3 vWorldPos;
      varying vec3 vWorldNormal;
      varying float vAO;
      varying float vSunVis;

      #include <common>
      #include <fog_pars_fragment>

      void main() {
        vec3 baseN = normalize(vWorldNormal);
        float h = vWorldPos.y;
        float dist = length(cameraPosition - vWorldPos);

        // Multi-scale seamless detail samples (no blurry polygon surfaces)
        vec3 dMacro = texture2D(uDetailTex, vWorldPos.xz * 0.014).rgb;
        vec3 dMid   = texture2D(uDetailTex, vWorldPos.xz * 0.068 + dMacro.rg * 0.12).rgb;
        vec3 dFine  = texture2D(uDetailTex, vWorldPos.xz * 0.24).rgb;
        // Horizontal sedimentary strata sample for cliff faces (Drakensberg / highland rock)
        float strata = sin(h * 0.72 + dMacro.r * 5.2 + dMid.g * 1.4) * 0.5 + 0.5;
        float strataFine = sin(h * 2.3 + dMid.r * 3.1) * 0.5 + 0.5;

        // Distance-faded micro-normal perturbation (prevents aliasing far away)
        float bumpFade = 1.0 - smoothstep(45.0, 240.0, dist);
        float slopeRaw = 1.0 - baseN.y;
        float bumpStrength = mix(0.14, 0.42, smoothstep(0.18, 0.55, slopeRaw)) * bumpFade;
        vec3 nPerturb = vec3(
          (dMid.r - 0.5) * 0.7 + (dFine.g - 0.5) * 0.5,
          (strataFine - 0.5) * 0.35 * slopeRaw,
          (dMid.g - 0.5) * 0.7 + (dFine.b - 0.5) * 0.5
        );
        vec3 N = normalize(baseN + nPerturb * bumpStrength);
        float slope = 1.0 - clamp(N.y, 0.0, 1.0);

        // Authentic desaturated photographic natural biome palette (linearized via vec3)
        vec3 wetSand    = vec3(0.055, 0.058, 0.052);
        vec3 dryPebble  = vec3(0.24, 0.22, 0.175);
        vec3 grassOlive = vec3(0.145, 0.195, 0.102);
        vec3 grassSage  = vec3(0.115, 0.165, 0.115);
        vec3 grassGold  = vec3(0.255, 0.228, 0.125);
        vec3 forestDeep = vec3(0.048, 0.095, 0.058);
        vec3 forestMid  = vec3(0.088, 0.138, 0.078);
        vec3 rockWarm   = vec3(0.195, 0.175, 0.152);
        vec3 rockCool   = vec3(0.115, 0.122, 0.126);
        vec3 peakPale   = vec3(0.32, 0.31, 0.29);

        // Rich mottled highland meadow
        vec3 meadow = mix(grassSage, grassOlive, smoothstep(0.28, 0.72, dMacro.r));
        meadow = mix(meadow, grassGold, smoothstep(0.56, 0.88, dMacro.g) * 0.45);
        meadow *= 0.86 + dMid.g * 0.28;

        // Textured pine/fynbos mid-slope canopy
        vec3 forest = mix(forestDeep, forestMid, smoothstep(0.3, 0.78, dMid.r * 0.65 + dFine.g * 0.35));
        float forestMask = smoothstep(5.5, 16.5, h + (dMacro.r - 0.5) * 8.0)
                         * (1.0 - smoothstep(28.0, 44.0, h + (dMacro.g - 0.5) * 10.0))
                         * smoothstep(0.08, 0.28, slopeRaw);

        // Stratified granite / warm sandstone cliffs
        vec3 rock = mix(rockCool, rockWarm, strata * 0.68 + dMacro.b * 0.32);
        rock *= 0.78 + strataFine * 0.22 + (dFine.r - 0.5) * 0.16;
        float rockMask = smoothstep(0.24, 0.46, slope + (dMacro.r - 0.5) * 0.14)
                       + smoothstep(32.0, 54.0, h + (dMacro.b - 0.5) * 12.0) * 0.82;
        rockMask = clamp(rockMask, 0.0, 1.0);

        // Subtle sunlit pale limestone dust on the highest distant mountain crests
        float peakMask = smoothstep(42.0, 66.0, h + (dMacro.r - 0.5) * 14.0) * (1.0 - smoothstep(0.42, 0.72, slope));

        // Assemble biome albedo
        vec3 albedo = mix(meadow, forest, forestMask * 0.82);
        albedo = mix(albedo, rock, rockMask);
        albedo = mix(albedo, peakPale, peakMask * 0.62);

        // Pebble shore & darkened damp shoreline band right above the waterline
        float dryShore = 1.0 - smoothstep(0.55, 2.5 + dMid.r * 1.6, h);
        albedo = mix(albedo, dryPebble * (0.85 + dFine.g * 0.3), dryShore * (1.0 - rockMask * 0.5));
        float wetness = 1.0 - smoothstep(0.0, 0.72 + dMid.g * 0.25, h);
        albedo = mix(albedo, wetSand, wetness * 0.78);

        // Crisp subtle pale shoreline foam / water-kiss edge at y ≈ 0
        float foam = (1.0 - smoothstep(0.0, 0.16 + sin(uTime * 1.2 + vWorldPos.x * 0.6) * 0.04, abs(h - 0.03)))
                   * (0.45 + dMid.g * 0.55);

        // Physically balanced daylight shading
        vec3 V = normalize(cameraPosition - vWorldPos);
        vec3 L = normalize(uSunDir);
        float ndl = max(dot(N, L), 0.0);
        // Gentle wrap lighting softens grass & foliage; rock stays crisp
        float wrap = mix(0.12, 0.0, rockMask);
        float diff = clamp((dot(N, L) + wrap) / (1.0 + wrap), 0.0, 1.0);
        float shadow = mix(0.32, 1.0, vSunVis);

        // Wet shoreline & subtle rock sheen specular
        vec3 H = normalize(L + V);
        float specPow = mix(18.0, 96.0, wetness);
        float specAmt = mix(0.015 + rockMask * 0.025, 0.34, wetness);
        float spec = pow(max(dot(N, H), 0.0), specPow) * specAmt * shadow * ndl;

        // Cool azure sky fill + warm earth bounce fill (keeps mountain shadows photographic, never black)
        float hemiT = N.y * 0.5 + 0.5;
        vec3 ambient = mix(uGroundFill, uSkyFill, hemiT) * uHemiIntensity * vAO;

        vec3 mistHdr = uMistColor * uMistBoost;
        vec3 color = albedo * (ambient + uSunColor * uSunIntensity * diff * shadow) + uSunColor * spec * uSunIntensity;
        color = mix(color, mistHdr * 0.88, foam * 0.46);

        // Layered height-based morning valley mist + warm forward-scattered sun glow (aerial perspective)
        float heightFactor = exp(-max(h + 2.0, 0.0) / uMistHeight);
        float distMist = 1.0 - exp(-dist * uMistDensity);
        float valleyMist = clamp(distMist * (0.32 + 0.68 * heightFactor), 0.0, 0.92);

        // Subtle golden forward-scattering when looking toward the morning sun
        vec3 viewDir = normalize(vWorldPos - cameraPosition);
        float sunAmt = pow(max(dot(viewDir, L), 0.0), 4.5);
        vec3 mistFinal = mix(mistHdr, mistHdr * 1.2 + vec3(0.75, 0.52, 0.24), sunAmt * 0.52);
        color = mix(color, mistFinal, valleyMist);

        gl_FragColor = vec4(color, 1.0);

        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        #include <fog_fragment>
      }
    `,
  });
}

/**
 * Merges 3 crossed vertical planes (0°, 60°, 120°) with bottom pivot at y = 0
 * so hundreds of feathery alpha-tested pine trees render in a single InstancedMesh draw call.
 */
export function createCrossedTreeGeometry(): THREE.BufferGeometry {
  const planes = 3;
  const positions: number[] = [];
  const normals: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let p = 0; p < planes; p++) {
    const angle = (p * Math.PI) / planes;
    const ca = Math.cos(angle) * 0.5;
    const sa = Math.sin(angle) * 0.5;
    const nx = -Math.sin(angle);
    const nz = Math.cos(angle);
    const base = p * 4;

    positions.push(
      -ca, 0, -sa,
       ca, 0,  sa,
       ca, 1,  sa,
      -ca, 1, -sa
    );
    for (let k = 0; k < 4; k++) {
      // Soft upward-tilted foliage normal prevents flat harsh dark tree cards
      normals.push(nx * 0.35, 0.88, nz * 0.35);
    }
    uvs.push(0, 0, 1, 0, 1, 1, 0, 1);
    indices.push(base, base + 1, base + 2, base, base + 2, base + 3);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  return geo;
}

/**
 * Sculpted weathered natural river boulder with gentle multi-octave organic
 * displacement, subtly flattened underside, and damp-collar vertex coloring.
 */
export function createRiverBoulderGeometry(seed: number, detail = 3): THREE.BufferGeometry {
  const geo = new THREE.IcosahedronGeometry(1, detail);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const colors = new Float32Array(pos.count * 3);

  for (let i = 0; i < pos.count; i++) {
    const vx = pos.getX(i);
    const vy = pos.getY(i);
    const vz = pos.getZ(i);

    const n1 = fbm2(vx * 1.35 + vz * 0.7, vy * 1.35 - vx * 0.5, 3, seed);
    const n2 = noise2(vz * 2.8 + 4.1, vx * 2.8 - vy * 1.6, seed + 53);
    const disp = 0.76 + n1 * 0.36 + (n2 - 0.5) * 0.1;

    // Slightly wider, gently settled river-worn silhouette
    const sx = vx * disp * 1.24;
    const sy = vy * disp * (vy < 0 ? 0.58 : 0.74);
    const sz = vz * disp * 1.05;
    pos.setXYZ(i, sx, sy, sz);

    // Subtle vertex AO / damp darkening near the bottom + faint warm sunlit moss on crown
    const shade = 0.62 + Math.max(0, Math.min(1, vy * 0.7 + 0.52)) * 0.42;
    const moss = vy > 0.45 ? Math.min(0.14, (vy - 0.45) * 0.25) : 0;
    colors[i * 3] = shade * (1 - moss * 0.5);
    colors[i * 3 + 1] = shade * (1 + moss * 0.55);
    colors[i * 3 + 2] = shade * (1 - moss * 0.7);
  }

  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  return geo;
}

/** Graceful tapered curved shoreline reed blade geometry (pivot at y = 0) */
export function createReedBladeGeometry(): THREE.BufferGeometry {
  const geo = new THREE.PlaneGeometry(0.11, 1.0, 1, 5);
  geo.translate(0, 0.5, 0);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const taper = 1.0 - Math.pow(y, 1.15);
    pos.setX(i, x * taper);
    pos.setZ(i, y * y * 0.22); // graceful gentle outward bend
  }
  geo.computeVertexNormals();
  return geo;
}
