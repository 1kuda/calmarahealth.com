import { useEffect, useRef, useState } from 'react';
import type { MutableRefObject } from 'react';
import * as THREE from 'three';
import { Sky } from 'three/addons/objects/Sky.js';
import { Water } from 'three/addons/objects/Water.js';
import type { HeroOrbitState, PageId } from '../types';
import {
  createAmberPBR,
  createEucalyptusLeafTexture,
  createMistBankTexture,
  createPineTreeTexture,
  createRadialGlowTexture,
  createRippleRingTexture,
  createStonePBR,
  createSunbeamTexture,
  createTerrainDetailTexture,
  createWaterNormalTexture,
  mulberry32,
  type PBRTextureSet,
} from '../utils/proceduralTextures';
import {
  createCrossedTreeGeometry,
  createReedBladeGeometry,
  createRiverBoulderGeometry,
  createTerrainGeometry,
  createTerrainMaterial,
  sampleTerrainHeight,
  sampleTerrainNormal,
} from '../utils/sanctuaryTerrain';

interface SanctuaryMood {
  id: string;
  envBucket: string;
  label: string;
  fallbackSkyCss: string;
  fallbackHills: [string, string, string, string];
  // Physical Preetham Sky & volumetric cloud parameters
  sunElevationDeg: number;
  sunAzimuthDeg: number;
  turbidity: number;
  rayleigh: number;
  mieCoefficient: number;
  mieDirectionalG: number;
  cloudCoverage: number;
  cloudDensity: number;
  exposure: number;
  // Lighting, water & aerial perspective mist
  fogHex: string;
  fogDensity: number;
  mistHex: string;
  mistBoost: number;
  mistDensity: number;
  mistHeight: number;
  sunColorHex: string;
  sunIntensity: number;
  skyFillHex: string;
  groundFillHex: string;
  hemiIntensity: number;
  waterColorHex: string;
  waterDistortion: number;
  sunbeamOpacity: number;
  mistCardOpacity: number;
  // Camera glide & focal sculpture framing
  camPos: [number, number, number];
  camLook: [number, number, number];
  scrollCamDelta: [number, number, number];
  heroDesktopPos: [number, number, number];
  heroDesktopScale: number;
  heroMobilePos: [number, number, number];
  heroMobileScale: number;
  motionScale: number;
  veilOpacity: number;
}

const MOODS: Record<PageId, SanctuaryMood> = {
  home: {
    id: 'home',
    envBucket: 'morning',
    label: 'Morning Lake',
    fallbackSkyCss:
      'radial-gradient(circle at 72% 24%, rgba(255,244,224,0.82) 0%, rgba(255,244,224,0) 44%), linear-gradient(180deg, #B9DFEE 0%, #E7F3F5 46%, #F3EFE8 62%, #C9DDD9 100%)',
    fallbackHills: ['#6B8A77', '#89A696', '#ABC1C2', '#CBDAD8'],
    sunElevationDeg: 12.2,
    sunAzimuthDeg: 165,
    turbidity: 5.2,
    rayleigh: 1.95,
    mieCoefficient: 0.0046,
    mieDirectionalG: 0.84,
    cloudCoverage: 0.44,
    cloudDensity: 0.42,
    exposure: 0.44,
    fogHex: '#E9EFEF',
    fogDensity: 0.0029,
    mistHex: '#EAF1F0',
    mistBoost: 2.35,
    mistDensity: 0.0068,
    mistHeight: 24,
    sunColorHex: '#FFF0D4',
    sunIntensity: 4.5,
    skyFillHex: '#B6D6EA',
    groundFillHex: '#847B68',
    hemiIntensity: 1.85,
    waterColorHex: '#2C5961',
    waterDistortion: 1.25,
    sunbeamOpacity: 0.075,
    mistCardOpacity: 0.24,
    camPos: [0.0, 4.0, 26.0],
    camLook: [0.25, 2.3, -60.0],
    scrollCamDelta: [-2.4, 2.9, -14.5],
    heroDesktopPos: [6.8, 3.45, 3.2],
    heroDesktopScale: 1.28,
    heroMobilePos: [0.0, 1.95, 6.2],
    heroMobileScale: 0.72,
    motionScale: 1.0,
    veilOpacity: 0.06,
  },
  learn: {
    id: 'learn',
    envBucket: 'daylight',
    label: 'Clear Highland',
    fallbackSkyCss:
      'linear-gradient(180deg, #B8E1F2 0%, #E7F4F7 50%, #F4F5F2 100%)',
    fallbackHills: ['#769684', '#94B0A0', '#B6C9C9', '#D3E0DE'],
    sunElevationDeg: 16.5,
    sunAzimuthDeg: 158,
    turbidity: 4.2,
    rayleigh: 1.75,
    mieCoefficient: 0.004,
    mieDirectionalG: 0.81,
    cloudCoverage: 0.38,
    cloudDensity: 0.36,
    exposure: 0.43,
    fogHex: '#ECF3F3',
    fogDensity: 0.0033,
    mistHex: '#EDF4F4',
    mistBoost: 2.45,
    mistDensity: 0.0074,
    mistHeight: 26,
    sunColorHex: '#FFF5E2',
    sunIntensity: 4.6,
    skyFillHex: '#C2DFEE',
    groundFillHex: '#8E8875',
    hemiIntensity: 1.95,
    waterColorHex: '#2F6068',
    waterDistortion: 1.15,
    sunbeamOpacity: 0.04,
    mistCardOpacity: 0.2,
    camPos: [-1.2, 5.2, 23.0],
    camLook: [0.0, 2.8, -68.0],
    scrollCamDelta: [2.2, 2.4, -10.5],
    heroDesktopPos: [14.5, 6.2, -16.0],
    heroDesktopScale: 1.0,
    heroMobilePos: [4.2, 5.4, -18.0],
    heroMobileScale: 0.56,
    motionScale: 0.65,
    veilOpacity: 0.22,
  },
  'self-care': {
    id: 'self-care',
    envBucket: 'mist',
    label: 'Misty Dawn',
    fallbackSkyCss:
      'linear-gradient(180deg, #C7E6F2 0%, #EDF6F8 52%, #F6F4EF 100%)',
    fallbackHills: ['#70938B', '#8FAEA9', '#B3C9CE', '#D2E0E4'],
    sunElevationDeg: 10.5,
    sunAzimuthDeg: 170,
    turbidity: 4.4,
    rayleigh: 2.15,
    mieCoefficient: 0.0052,
    mieDirectionalG: 0.83,
    cloudCoverage: 0.5,
    cloudDensity: 0.44,
    exposure: 0.46,
    fogHex: '#EAF2F3',
    fogDensity: 0.0032,
    mistHex: '#EAF3F4',
    mistBoost: 2.45,
    mistDensity: 0.0082,
    mistHeight: 30,
    sunColorHex: '#FFEED4',
    sunIntensity: 4.1,
    skyFillHex: '#B6D9E8',
    groundFillHex: '#7D8980',
    hemiIntensity: 1.95,
    waterColorHex: '#285A66',
    waterDistortion: 0.95,
    sunbeamOpacity: 0.068,
    mistCardOpacity: 0.3,
    camPos: [1.4, 3.6, 22.0],
    camLook: [-0.6, 2.0, -64.0],
    scrollCamDelta: [-2.0, 2.5, -11.5],
    heroDesktopPos: [12.5, 4.4, -12.0],
    heroDesktopScale: 1.04,
    heroMobilePos: [3.6, 4.2, -16.0],
    heroMobileScale: 0.58,
    motionScale: 0.85,
    veilOpacity: 0.14,
  },
  'safe-space': {
    id: 'safe-space',
    envBucket: 'mist',
    label: 'Quiet Evening Pond',
    fallbackSkyCss:
      'linear-gradient(180deg, #C7E6F2 0%, #EDF6F8 52%, #F6F4EF 100%)',
    fallbackHills: ['#70938B', '#8FAEA9', '#B3C9CE', '#D2E0E4'],
    sunElevationDeg: 10.5,
    sunAzimuthDeg: 170,
    turbidity: 4.4,
    rayleigh: 2.15,
    mieCoefficient: 0.0052,
    mieDirectionalG: 0.83,
    cloudCoverage: 0.5,
    cloudDensity: 0.44,
    exposure: 0.46,
    fogHex: '#EAF2F3',
    fogDensity: 0.0032,
    mistHex: '#EAF3F4',
    mistBoost: 2.45,
    mistDensity: 0.0082,
    mistHeight: 30,
    sunColorHex: '#FFEED4',
    sunIntensity: 4.1,
    skyFillHex: '#B6D9E8',
    groundFillHex: '#7D8980',
    hemiIntensity: 1.95,
    waterColorHex: '#285A66',
    waterDistortion: 0.95,
    sunbeamOpacity: 0.068,
    mistCardOpacity: 0.3,
    camPos: [1.4, 3.6, 22.0],
    camLook: [-0.6, 2.0, -64.0],
    scrollCamDelta: [-2.0, 2.5, -11.5],
    heroDesktopPos: [12.5, 4.4, -12.0],
    heroDesktopScale: 1.04,
    heroMobilePos: [3.6, 4.2, -16.0],
    heroMobileScale: 0.58,
    motionScale: 0.85,
    veilOpacity: 0.14,
  },
  'talk-ai': {
    id: 'talk-ai',
    envBucket: 'morning',
    label: 'Quiet Cove',
    fallbackSkyCss:
      'linear-gradient(180deg, #C3E3EE 0%, #EDF5F4 52%, #F4F2EC 100%)',
    fallbackHills: ['#729384', '#92AEA2', '#B4C8C8', '#D1DFDC'],
    sunElevationDeg: 13.5,
    sunAzimuthDeg: 162,
    turbidity: 4.8,
    rayleigh: 1.9,
    mieCoefficient: 0.0044,
    mieDirectionalG: 0.82,
    cloudCoverage: 0.42,
    cloudDensity: 0.38,
    exposure: 0.44,
    fogHex: '#EBF2F1',
    fogDensity: 0.0034,
    mistHex: '#ECF2F1',
    mistBoost: 2.4,
    mistDensity: 0.0076,
    mistHeight: 26,
    sunColorHex: '#FFF2DA',
    sunIntensity: 4.3,
    skyFillHex: '#B9D8E8',
    groundFillHex: '#84806F',
    hemiIntensity: 1.9,
    waterColorHex: '#2B5B63',
    waterDistortion: 1.05,
    sunbeamOpacity: 0.045,
    mistCardOpacity: 0.22,
    camPos: [0.6, 4.6, 24.5],
    camLook: [0.5, 2.5, -62.0],
    scrollCamDelta: [-1.0, 1.8, -6.5],
    heroDesktopPos: [13.5, 5.2, -14.0],
    heroDesktopScale: 0.96,
    heroMobilePos: [3.8, 4.8, -18.0],
    heroMobileScale: 0.54,
    motionScale: 0.58,
    veilOpacity: 0.24,
  },
  'find-support': {
    id: 'find-support',
    envBucket: 'golden',
    label: 'Golden Hour',
    fallbackSkyCss:
      'radial-gradient(circle at 72% 28%, rgba(255,224,186,0.78) 0%, rgba(255,224,186,0) 48%), linear-gradient(180deg, #B5D6E4 0%, #E7ECE5 48%, #EFE2D6 100%)',
    fallbackHills: ['#778E78', '#95A692', '#B9C0B7', '#D9D5CA'],
    sunElevationDeg: 7.4,
    sunAzimuthDeg: 164,
    turbidity: 7.8,
    rayleigh: 2.65,
    mieCoefficient: 0.0058,
    mieDirectionalG: 0.86,
    cloudCoverage: 0.46,
    cloudDensity: 0.4,
    exposure: 0.47,
    fogHex: '#E9DFD7',
    fogDensity: 0.0031,
    mistHex: '#F0E4D8',
    mistBoost: 2.25,
    mistDensity: 0.0072,
    mistHeight: 25,
    sunColorHex: '#FFE0B2',
    sunIntensity: 4.8,
    skyFillHex: '#C5D2D8',
    groundFillHex: '#967B60',
    hemiIntensity: 1.75,
    waterColorHex: '#335358',
    waterDistortion: 1.15,
    sunbeamOpacity: 0.095,
    mistCardOpacity: 0.26,
    camPos: [-0.8, 4.3, 24.0],
    camLook: [0.3, 2.2, -62.0],
    scrollCamDelta: [1.8, 2.4, -9.5],
    heroDesktopPos: [13.2, 4.9, -13.0],
    heroDesktopScale: 1.0,
    heroMobilePos: [3.6, 4.6, -17.0],
    heroMobileScale: 0.56,
    motionScale: 0.72,
    veilOpacity: 0.16,
  },
  'urgent-help': {
    id: 'urgent-help',
    envBucket: 'mist',
    label: 'Still & Grounded',
    fallbackSkyCss:
      'linear-gradient(180deg, #F6ECE9 0%, #FAF5F3 52%, #F1EBE8 100%)',
    fallbackHills: ['#A5B0A8', '#BCC3BD', '#CFD3CF', '#E3E2DF'],
    sunElevationDeg: 14.0,
    sunAzimuthDeg: 168,
    turbidity: 6.0,
    rayleigh: 1.6,
    mieCoefficient: 0.0055,
    mieDirectionalG: 0.78,
    cloudCoverage: 0.56,
    cloudDensity: 0.42,
    exposure: 0.45,
    fogHex: '#F3ECE9',
    fogDensity: 0.0052,
    mistHex: '#F2ECEA',
    mistBoost: 2.35,
    mistDensity: 0.011,
    mistHeight: 36,
    sunColorHex: '#FFF0DF',
    sunIntensity: 3.4,
    skyFillHex: '#D5D8D9',
    groundFillHex: '#A7998F',
    hemiIntensity: 2.05,
    waterColorHex: '#4E6B70',
    waterDistortion: 0.55,
    sunbeamOpacity: 0.0,
    mistCardOpacity: 0.18,
    camPos: [0.0, 5.8, 26.0],
    camLook: [0.0, 3.0, -70.0],
    scrollCamDelta: [0.0, 0.8, -2.5],
    heroDesktopPos: [20.0, 7.5, -28.0],
    heroDesktopScale: 0.82,
    heroMobilePos: [6.0, 7.0, -30.0],
    heroMobileScale: 0.45,
    motionScale: 0.08,
    veilOpacity: 0.56,
  },
  about: {
    id: 'about',
    envBucket: 'daylight',
    label: 'Open Horizon',
    fallbackSkyCss:
      'linear-gradient(180deg, #BEE0EE 0%, #ECF4F2 50%, #F4F2EC 100%)',
    fallbackHills: ['#739180', '#92ADA0', '#B5C7C8', '#D3E0DD'],
    sunElevationDeg: 15.0,
    sunAzimuthDeg: 160,
    turbidity: 4.6,
    rayleigh: 1.85,
    mieCoefficient: 0.0044,
    mieDirectionalG: 0.82,
    cloudCoverage: 0.42,
    cloudDensity: 0.38,
    exposure: 0.44,
    fogHex: '#ECF2F0',
    fogDensity: 0.0033,
    mistHex: '#ECF2F0',
    mistBoost: 2.4,
    mistDensity: 0.0074,
    mistHeight: 26,
    sunColorHex: '#FFF3DD',
    sunIntensity: 4.45,
    skyFillHex: '#BEDBE9',
    groundFillHex: '#88806E',
    hemiIntensity: 1.9,
    waterColorHex: '#2E5D65',
    waterDistortion: 1.1,
    sunbeamOpacity: 0.05,
    mistCardOpacity: 0.22,
    camPos: [-0.9, 5.0, 24.0],
    camLook: [0.2, 2.6, -66.0],
    scrollCamDelta: [1.5, 2.0, -8.5],
    heroDesktopPos: [14.0, 5.8, -16.0],
    heroDesktopScale: 0.96,
    heroMobilePos: [4.0, 5.2, -18.0],
    heroMobileScale: 0.54,
    motionScale: 0.62,
    veilOpacity: 0.24,
  },
  privacy: {
    id: 'privacy',
    envBucket: 'daylight',
    label: 'Open Horizon',
    fallbackSkyCss: 'linear-gradient(180deg, #C7E3ED 0%, #EFF4F2 55%, #F4F2EC 100%)',
    fallbackHills: ['#839E90', '#A0B7AC', '#C1CFD0', '#DCE4E2'],
    sunElevationDeg: 15.0,
    sunAzimuthDeg: 162,
    turbidity: 5.0,
    rayleigh: 1.8,
    mieCoefficient: 0.0046,
    mieDirectionalG: 0.8,
    cloudCoverage: 0.44,
    cloudDensity: 0.38,
    exposure: 0.44,
    fogHex: '#EEF2F0',
    fogDensity: 0.0038,
    mistHex: '#EEF2F0',
    mistBoost: 2.4,
    mistDensity: 0.0085,
    mistHeight: 28,
    sunColorHex: '#FFF3DF',
    sunIntensity: 4.2,
    skyFillHex: '#C5DDE9',
    groundFillHex: '#8E8878',
    hemiIntensity: 1.95,
    waterColorHex: '#356168',
    waterDistortion: 0.9,
    sunbeamOpacity: 0.03,
    mistCardOpacity: 0.2,
    camPos: [0.0, 5.4, 24.5],
    camLook: [0.0, 2.8, -66.0],
    scrollCamDelta: [0.8, 1.4, -5.0],
    heroDesktopPos: [16.5, 6.4, -22.0],
    heroDesktopScale: 0.88,
    heroMobilePos: [4.8, 5.8, -24.0],
    heroMobileScale: 0.48,
    motionScale: 0.4,
    veilOpacity: 0.34,
  },
  terms: {
    id: 'terms',
    envBucket: 'daylight',
    label: 'Open Horizon',
    fallbackSkyCss: 'linear-gradient(180deg, #C7E3ED 0%, #EFF4F2 55%, #F4F2EC 100%)',
    fallbackHills: ['#839E90', '#A0B7AC', '#C1CFD0', '#DCE4E2'],
    sunElevationDeg: 15.0,
    sunAzimuthDeg: 162,
    turbidity: 5.0,
    rayleigh: 1.8,
    mieCoefficient: 0.0046,
    mieDirectionalG: 0.8,
    cloudCoverage: 0.44,
    cloudDensity: 0.38,
    exposure: 0.44,
    fogHex: '#EEF2F0',
    fogDensity: 0.0038,
    mistHex: '#EEF2F0',
    mistBoost: 2.4,
    mistDensity: 0.0085,
    mistHeight: 28,
    sunColorHex: '#FFF3DF',
    sunIntensity: 4.2,
    skyFillHex: '#C5DDE9',
    groundFillHex: '#8E8878',
    hemiIntensity: 1.95,
    waterColorHex: '#356168',
    waterDistortion: 0.9,
    sunbeamOpacity: 0.03,
    mistCardOpacity: 0.2,
    camPos: [0.0, 5.4, 24.5],
    camLook: [0.0, 2.8, -66.0],
    scrollCamDelta: [0.8, 1.4, -5.0],
    heroDesktopPos: [16.5, 6.4, -22.0],
    heroDesktopScale: 0.88,
    heroMobilePos: [4.8, 5.8, -24.0],
    heroMobileScale: 0.48,
    motionScale: 0.4,
    veilOpacity: 0.34,
  },
  accessibility: {
    id: 'accessibility',
    envBucket: 'daylight',
    label: 'Open Horizon',
    fallbackSkyCss: 'linear-gradient(180deg, #C7E3ED 0%, #EFF4F2 55%, #F4F2EC 100%)',
    fallbackHills: ['#839E90', '#A0B7AC', '#C1CFD0', '#DCE4E2'],
    sunElevationDeg: 15.0,
    sunAzimuthDeg: 162,
    turbidity: 5.0,
    rayleigh: 1.8,
    mieCoefficient: 0.0046,
    mieDirectionalG: 0.8,
    cloudCoverage: 0.44,
    cloudDensity: 0.38,
    exposure: 0.44,
    fogHex: '#EEF2F0',
    fogDensity: 0.0038,
    mistHex: '#EEF2F0',
    mistBoost: 2.4,
    mistDensity: 0.0085,
    mistHeight: 28,
    sunColorHex: '#FFF3DF',
    sunIntensity: 4.2,
    skyFillHex: '#C5DDE9',
    groundFillHex: '#8E8878',
    hemiIntensity: 1.95,
    waterColorHex: '#356168',
    waterDistortion: 0.9,
    sunbeamOpacity: 0.03,
    mistCardOpacity: 0.2,
    camPos: [0.0, 5.4, 24.5],
    camLook: [0.0, 2.8, -66.0],
    scrollCamDelta: [0.8, 1.4, -5.0],
    heroDesktopPos: [16.5, 6.4, -22.0],
    heroDesktopScale: 0.88,
    heroMobilePos: [4.8, 5.8, -24.0],
    heroMobileScale: 0.48,
    motionScale: 0.4,
    veilOpacity: 0.34,
  },
};

export function getSanctuaryMoodLabel(page: PageId): string {
  return MOODS[page].label;
}

interface Sanctuary3DBackgroundProps {
  currentPage: PageId;
  reducedMotion: boolean;
  enabled: boolean;
  heroOrbitRef: MutableRefObject<HeroOrbitState>;
}

/**
 * Single persistent photorealistic full-viewport 3D mountain-lake sanctuary.
 *
 * Combines Three.js 0.187 physical Preetham `Sky` (with Beer-powder billowing
 * clouds & silver linings), sky-baked `PMREMGenerator` environment lighting,
 * real-time planar mirror-reflective `Water` with a seamless procedural normal
 * map, a continuous ridged-multifractal highland valley with baked soft
 * self-shadows and height-based morning mist, instanced feathery pine forests,
 * sculpted granite shoreline boulders & swaying reeds, drifting mist veils,
 * subtle crepuscular sunbeams, distant gliding birds, and CalmaraHealth's
 * signature interlocking sculpture rendered in veined sage-jade, coastal
 * travertine, optical glass, brushed bronze, and backlit honey-amber.
 */
export function Sanctuary3DBackground({
  currentPage,
  reducedMotion,
  enabled,
  heroOrbitRef,
}: Sanctuary3DBackgroundProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const pageRef = useRef<PageId>(currentPage);
  const reducedMotionRef = useRef<boolean>(reducedMotion);
  const syncStaticRef = useRef<((snap?: boolean) => void) | null>(null);
  const setLoopActiveRef = useRef<((active: boolean) => void) | null>(null);
  const rebuildEnvRef = useRef<((m: SanctuaryMood) => void) | null>(null);
  const lastEnvBucketRef = useRef<string>(MOODS[currentPage].envBucket);
  const [webglUnavailable, setWebglUnavailable] = useState(false);

  const mood = MOODS[currentPage];

  useEffect(() => {
    pageRef.current = currentPage;
    const nextMood = MOODS[currentPage];
    if (nextMood.envBucket !== lastEnvBucketRef.current) {
      lastEnvBucketRef.current = nextMood.envBucket;
      rebuildEnvRef.current?.(nextMood);
    }
    if (reducedMotionRef.current) {
      syncStaticRef.current?.(true);
    }
  }, [currentPage]);

  useEffect(() => {
    reducedMotionRef.current = reducedMotion;
    if (reducedMotion) {
      setLoopActiveRef.current?.(false);
      syncStaticRef.current?.(true);
    } else if (!document.hidden) {
      setLoopActiveRef.current?.(true);
    }
  }, [reducedMotion]);

  useEffect(() => {
    if (!enabled) return;
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglUnavailable(true);
      return;
    }

    const getSize = () => ({
      w: Math.max(container.clientWidth || window.innerWidth, 1),
      h: Math.max(container.clientHeight || window.innerHeight, 1),
    });

    const initialSize = getSize();
    const isMobileInit = initialSize.w < 768;

    const applyPixelRatio = (w: number) => {
      const cap = w < 768 ? 1.5 : 2;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, cap));
    };

    const initialMood = MOODS[pageRef.current];
    applyPixelRatio(initialSize.w);
    renderer.setSize(initialSize.w, initialSize.h, false);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = initialMood.exposure;

    const canvas = renderer.domElement;
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.display = 'block';
    canvas.setAttribute('role', 'img');
    canvas.setAttribute(
      'aria-label',
      'Photorealistic 3D mountain-lake sanctuary at morning light with a bright sky, softly drifting clouds, layered misty pine-covered ridges, tranquil shimmering water reflections, mossy shoreline boulders, and hovering carved sage-jade, travertine, glass, and glowing amber interlocking rings.'
    );
    canvas.tabIndex = -1;
    container.appendChild(canvas);

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      renderer.setAnimationLoop(null);
      setWebglUnavailable(true);
    };
    canvas.addEventListener('webglcontextlost', handleContextLost, false);

    // Resource tracking for clean unmount disposal
    const geometries: THREE.BufferGeometry[] = [];
    const materials: THREE.Material[] = [];
    const textures: THREE.Texture[] = [];
    const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
      geometries.push(g);
      return g;
    };
    const trackMat = <T extends THREE.Material>(m: T): T => {
      materials.push(m);
      return m;
    };
    const trackTex = <T extends THREE.Texture>(t: T): T => {
      textures.push(t);
      return t;
    };
    const trackPBR = (set: PBRTextureSet): PBRTextureSet => {
      trackTex(set.map);
      trackTex(set.bumpMap);
      trackTex(set.roughnessMap);
      if (set.emissiveMap) trackTex(set.emissiveMap);
      return set;
    };

    // Scene & subtle exponential distance fog matching the tone-mapped Preetham sky horizon
    const scene = new THREE.Scene();
    const fog = new THREE.FogExp2(initialMood.fogHex, initialMood.fogDensity);
    scene.fog = fog;

    // Camera (46° natural lens, wide far plane for Sky & distant peaks)
    const camera = new THREE.PerspectiveCamera(46, initialSize.w / initialSize.h, 0.25, 2200);
    const currentCamPos = new THREE.Vector3(...initialMood.camPos);
    const currentCamLook = new THREE.Vector3(...initialMood.camLook);
    camera.position.copy(currentCamPos);
    camera.lookAt(currentCamLook);

    // Helper for spherical sun direction
    const sunDir = new THREE.Vector3();
    const setSunFromDeg = (out: THREE.Vector3, elevDeg: number, azDeg: number) => {
      const phi = THREE.MathUtils.degToRad(90 - elevDeg);
      const theta = THREE.MathUtils.degToRad(azDeg);
      return out.setFromSphericalCoords(1, phi, theta).normalize();
    };
    setSunFromDeg(sunDir, initialMood.sunElevationDeg, initialMood.sunAzimuthDeg);

    // =========================================================================
    // 1. PHYSICAL PREETHAM ATMOSPHERIC SKY WITH VOLUMETRIC-STYLE DRIFTING CLOUDS
    // =========================================================================
    const sky = new Sky();
    sky.scale.setScalar(10000);
    sky.frustumCulled = false;
    sky.renderOrder = -1;
    const skyUniforms = sky.material.uniforms;
    skyUniforms.turbidity.value = initialMood.turbidity;
    skyUniforms.rayleigh.value = initialMood.rayleigh;
    skyUniforms.mieCoefficient.value = initialMood.mieCoefficient;
    skyUniforms.mieDirectionalG.value = initialMood.mieDirectionalG;
    skyUniforms.sunPosition.value.copy(sunDir);
    skyUniforms.cloudScale.value = 0.00022;
    skyUniforms.cloudSpeed.value = 0.000018;
    skyUniforms.cloudCoverage.value = initialMood.cloudCoverage;
    skyUniforms.cloudDensity.value = initialMood.cloudDensity;
    skyUniforms.cloudElevation.value = 0.48;
    skyUniforms.showSunDisc.value = 1.0;
    skyUniforms.time.value = 24.0; // Start at a scenic balanced cloud formation
    scene.add(sky);

    // Isolated PMREM environment baker capturing the real Sky (with sun disc off)
    // plus a subtle soft sage-lake ground bounce so glass & honed stone reflect real nature
    const pmrem = new THREE.PMREMGenerator(renderer);
    pmrem.compileEquirectangularShader();
    const envScene = new THREE.Scene();
    const envSky = new Sky();
    envSky.scale.setScalar(1000);
    envSky.material.uniforms.showSunDisc.value = 0.0;
    envSky.material.uniforms.cloudScale.value = 0.00022;
    envSky.material.uniforms.cloudElevation.value = 0.48;
    envScene.add(envSky);

    const envBounceGeo = trackGeo(new THREE.CircleGeometry(600, 24));
    envBounceGeo.rotateX(-Math.PI / 2);
    const envBounceMat = trackMat(
      new THREE.MeshBasicMaterial({ color: '#4d6f67', transparent: true, opacity: 0.72 })
    );
    const envBounce = new THREE.Mesh(envBounceGeo, envBounceMat);
    envBounce.position.y = -40;
    envScene.add(envBounce);

    let envTarget: THREE.WebGLRenderTarget | null = null;
    const tmpEnvSun = new THREE.Vector3();
    const rebuildEnv = (m: SanctuaryMood) => {
      const eu = envSky.material.uniforms;
      eu.turbidity.value = m.turbidity;
      eu.rayleigh.value = m.rayleigh;
      eu.mieCoefficient.value = m.mieCoefficient;
      eu.mieDirectionalG.value = m.mieDirectionalG;
      eu.cloudCoverage.value = m.cloudCoverage;
      eu.cloudDensity.value = m.cloudDensity;
      eu.sunPosition.value.copy(setSunFromDeg(tmpEnvSun, m.sunElevationDeg, m.sunAzimuthDeg));

      const nextTarget = pmrem.fromScene(envScene, 0.02);
      if (envTarget) envTarget.dispose();
      envTarget = nextTarget;
      scene.environment = envTarget.texture;
      scene.environmentIntensity = 0.56;
    };
    rebuildEnv(initialMood);
    rebuildEnvRef.current = rebuildEnv;
    lastEnvBucketRef.current = initialMood.envBucket;

    // Physically calibrated outdoor daylight rig
    const hemiLight = new THREE.HemisphereLight(
      initialMood.skyFillHex,
      initialMood.groundFillHex,
      initialMood.hemiIntensity
    );
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(initialMood.sunColorHex, initialMood.sunIntensity);
    keyLight.position.copy(sunDir).multiplyScalar(140);
    scene.add(keyLight);

    // Subtle soft cool-azure front-left fill reflecting off the open morning sky onto stone faces
    const fillLight = new THREE.DirectionalLight('#d8eaf5', 1.35);
    fillLight.position.set(-45, 28, 65);
    scene.add(fillLight);

    // =========================================================================
    // 2. PROCEDURAL SEAMLESS PBR TEXTURES
    // =========================================================================
    const waterNormals = trackTex(createWaterNormalTexture(256));
    const detailTex = trackTex(createTerrainDetailTexture(256));
    const jadePBR = trackPBR(createStonePBR('jade', 256, [3, 1]));
    const travertinePBR = trackPBR(createStonePBR('travertine', 256, [3, 1]));
    const riverRockPBR = trackPBR(createStonePBR('riverRock', 256, [1.5, 1.5]));
    const amberPBR = trackPBR(createAmberPBR(256));
    const pineTex = trackTex(createPineTreeTexture(160, 256));
    const leafTex = trackTex(createEucalyptusLeafTexture(128));
    const mistTex = trackTex(createMistBankTexture(256, 128));
    const sunbeamTex = trackTex(createSunbeamTexture(128));
    const rippleTex = trackTex(createRippleRingTexture(128));
    const coreHaloTex = trackTex(
      createRadialGlowTexture('rgba(255,216,162,0.88)', 'rgba(246,168,104,0.22)', 128)
    );
    const moteTex = trackTex(
      createRadialGlowTexture('rgba(255,250,238,0.95)', 'rgba(255,240,210,0.28)', 64)
    );

    // =========================================================================
    // 3. CONTINUOUS SCULPTED HIGHLAND MOUNTAIN VALLEY (5-BIOME PBR SHADER)
    // =========================================================================
    const terrainGeo = trackGeo(createTerrainGeometry(isMobileInit));
    const terrainMat = trackMat(createTerrainMaterial(detailTex));
    terrainMat.uniforms.uSunDir.value.copy(sunDir);
    terrainMat.uniforms.uSunColor.value.set(initialMood.sunColorHex);
    terrainMat.uniforms.uSunIntensity.value = initialMood.sunIntensity;
    terrainMat.uniforms.uSkyFill.value.set(initialMood.skyFillHex);
    terrainMat.uniforms.uGroundFill.value.set(initialMood.groundFillHex);
    terrainMat.uniforms.uHemiIntensity.value = initialMood.hemiIntensity;
    terrainMat.uniforms.uMistColor.value.set(initialMood.mistHex);
    terrainMat.uniforms.uMistBoost.value = initialMood.mistBoost;
    terrainMat.uniforms.uMistDensity.value = initialMood.mistDensity;
    terrainMat.uniforms.uMistHeight.value = initialMood.mistHeight;
    const terrain = new THREE.Mesh(terrainGeo, terrainMat);
    scene.add(terrain);

    // =========================================================================
    // 4. REAL-TIME PLANAR MIRROR-REFLECTIVE LAKE (`THREE.Water`)
    // =========================================================================
    const waterGeo = trackGeo(new THREE.PlaneGeometry(520, 420));
    const waterRes = isMobileInit ? 256 : 512;
    const water = new Water(waterGeo, {
      textureWidth: waterRes,
      textureHeight: waterRes,
      waterNormals,
      sunDirection: sunDir.clone(),
      sunColor: initialMood.sunColorHex,
      waterColor: initialMood.waterColorHex,
      distortionScale: initialMood.waterDistortion,
      fog: true,
    });
    water.rotation.x = -Math.PI / 2;
    water.position.set(0, 0, -145);
    const waterUniforms = water.material.uniforms;
    waterUniforms.size.value = 1.95;
    scene.add(water);

    // =========================================================================
    // 5. INSTANCED FEATHERY SHORELINE PINE FOREST (1 DRAW CALL)
    // =========================================================================
    const treeGeo = trackGeo(createCrossedTreeGeometry());
    const treeMat = trackMat(
      new THREE.MeshStandardMaterial({
        map: pineTex,
        alphaTest: 0.36,
        alphaToCoverage: true,
        side: THREE.DoubleSide,
        roughness: 0.88,
        metalness: 0.0,
        envMapIntensity: 0.45,
      })
    );
    const maxTrees = isMobileInit ? 175 : 310;
    const treeRand = mulberry32(31415);
    const treeMatrices: THREE.Matrix4[] = [];
    const treeColors: THREE.Color[] = [];
    const dummy = new THREE.Object3D();
    const tmpColor = new THREE.Color();
    const treeTints = ['#ffffff', '#eef4e8', '#e2ede6', '#f4f0e4', '#d8e6df', '#e8efe2'];

    for (let attempt = 0; attempt < 2600 && treeMatrices.length < maxTrees; attempt++) {
      const z = -12 - treeRand() * 205;
      const side = treeRand() < 0.5 ? -1 : 1;
      const x = side * (16 + treeRand() * 145);
      const y = sampleTerrainHeight(x, z, false);
      if (y < 1.35 || y > 21.5) continue;
      const n = sampleTerrainNormal(x, z, 1.0);
      if (n.y < 0.72) continue;

      const scaleH = 4.2 + treeRand() * 6.8;
      const scaleW = scaleH * (0.48 + treeRand() * 0.22);
      dummy.position.set(x, y - 0.35, z);
      dummy.rotation.set(
        (treeRand() - 0.5) * 0.08,
        treeRand() * Math.PI * 2,
        (treeRand() - 0.5) * 0.08
      );
      dummy.scale.set(scaleW, scaleH, scaleW);
      dummy.updateMatrix();
      treeMatrices.push(dummy.matrix.clone());

      // Slight organic variation in olive/spruce foliage hue
      tmpColor.set(treeTints[Math.floor(treeRand() * treeTints.length)]);
      const shade = 0.82 + treeRand() * 0.28;
      tmpColor.multiplyScalar(shade);
      treeColors.push(tmpColor.clone());
    }

    const treeInstanced = new THREE.InstancedMesh(treeGeo, treeMat, treeMatrices.length);
    for (let i = 0; i < treeMatrices.length; i++) {
      treeInstanced.setMatrixAt(i, treeMatrices[i]);
      treeInstanced.setColorAt(i, treeColors[i]);
    }
    treeInstanced.instanceMatrix.needsUpdate = true;
    if (treeInstanced.instanceColor) treeInstanced.instanceColor.needsUpdate = true;
    scene.add(treeInstanced);

    // =========================================================================
    // 6. WEATHERED LAKESIDE GRANITE BOULDERS & SWAYING SHORELINE REEDS
    // =========================================================================
    const boulderGeos = [
      trackGeo(createRiverBoulderGeometry(701, 3)),
      trackGeo(createRiverBoulderGeometry(809, 3)),
      trackGeo(createRiverBoulderGeometry(919, 3)),
    ];
    const boulderMat = trackMat(
      new THREE.MeshStandardMaterial({
        map: riverRockPBR.map,
        bumpMap: riverRockPBR.bumpMap,
        bumpScale: 0.055,
        roughnessMap: riverRockPBR.roughnessMap,
        roughness: 1.0,
        metalness: 0.0,
        vertexColors: true,
        envMapIntensity: 0.72,
      })
    );

    const boulderSpecs: { x: number; z: number; sx: number; sy: number; sz: number; ry: number; g: number; yOff: number }[] = [
      // Near-left framing shore cluster (partially submerged, reflected in lake)
      { x: -9.4, z: 11.2, sx: 2.2, sy: 1.15, sz: 1.85, ry: 0.4, g: 0, yOff: 0.12 },
      { x: -7.6, z: 10.0, sx: 1.05, sy: 0.62, sz: 0.95, ry: 1.7, g: 1, yOff: 0.04 },
      { x: -12.4, z: 6.8, sx: 2.9, sy: 1.65, sz: 2.4, ry: 2.3, g: 2, yOff: 0.22 },
      { x: -17.5, z: -6.5, sx: 3.8, sy: 2.05, sz: 3.0, ry: 0.9, g: 0, yOff: 0.32 },
      // Near-right framing shore cluster (framing far bottom-right without touching hero reflection)
      { x: 12.2, z: 6.8, sx: 2.5, sy: 1.35, sz: 2.1, ry: 1.1, g: 2, yOff: 0.15 },
      { x: 10.4, z: 5.6, sx: 1.15, sy: 0.66, sz: 1.0, ry: 2.8, g: 1, yOff: 0.05 },
      { x: 16.4, z: -0.5, sx: 3.5, sy: 1.95, sz: 2.8, ry: 0.3, g: 0, yOff: 0.28 },
      { x: 21.4, z: -15.0, sx: 4.3, sy: 2.3, sz: 3.4, ry: 2.1, g: 1, yOff: 0.38 },
    ];
    for (const b of boulderSpecs) {
      const mesh = new THREE.Mesh(boulderGeos[b.g], boulderMat);
      mesh.position.set(b.x, b.yOff, b.z);
      mesh.scale.set(b.sx, b.sy, b.sz);
      mesh.rotation.y = b.ry;
      scene.add(mesh);
    }

    // Swaying shoreline reed tufts nestled beside the near boulders
    const reedGeo = trackGeo(createReedBladeGeometry());
    const reedMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: '#6b7e5c',
        roughness: 0.78,
        metalness: 0.0,
        side: THREE.DoubleSide,
        envMapIntensity: 0.4,
      })
    );
    const reedClusters = [
      { cx: -8.9, cz: 12.4, count: 44, r: 1.9 },
      { cx: -11.9, cz: 8.2, count: 32, r: 1.8 },
      { cx: 11.9, cz: 8.2, count: 42, r: 2.0 },
      { cx: 15.4, cz: 1.2, count: 30, r: 1.9 },
    ];
    const totalReeds = reedClusters.reduce((acc, c) => acc + c.count, 0);
    const reedRand = mulberry32(5521);
    const reedInstanced = new THREE.InstancedMesh(reedGeo, reedMat, totalReeds);
    interface ReedDatum {
      x: number;
      z: number;
      h: number;
      ry: number;
      lean: number;
      phase: number;
    }
    const reedData: ReedDatum[] = [];
    const reedTints = ['#5e7250', '#73855d', '#888f64', '#55684b', '#939169'];
    let rIdx = 0;
    for (const cl of reedClusters) {
      for (let i = 0; i < cl.count; i++) {
        const a = reedRand() * Math.PI * 2;
        const d = Math.sqrt(reedRand()) * cl.r;
        reedData.push({
          x: cl.cx + Math.cos(a) * d,
          z: cl.cz + Math.sin(a) * d,
          h: 1.15 + reedRand() * 1.65,
          ry: reedRand() * Math.PI * 2,
          lean: 0.08 + reedRand() * 0.24,
          phase: reedRand() * Math.PI * 2,
        });
        tmpColor.set(reedTints[Math.floor(reedRand() * reedTints.length)]);
        reedInstanced.setColorAt(rIdx, tmpColor);
        rIdx++;
      }
    }
    if (reedInstanced.instanceColor) reedInstanced.instanceColor.needsUpdate = true;
    scene.add(reedInstanced);

    const updateReeds = (t: number) => {
      for (let i = 0; i < reedData.length; i++) {
        const rd = reedData[i];
        const sway = Math.sin(t * 1.35 + rd.phase + rd.x * 0.35) * 0.09;
        dummy.position.set(rd.x, -0.05, rd.z);
        dummy.rotation.set(rd.lean + sway, rd.ry, sway * 0.45);
        dummy.scale.set(1.0, rd.h, 1.0);
        dummy.updateMatrix();
        reedInstanced.setMatrixAt(i, dummy.matrix);
      }
      reedInstanced.instanceMatrix.needsUpdate = true;
    };
    updateReeds(0);

    // =========================================================================
    // 7. SIGNATURE PHOTOREALISTIC-MATERIAL HEALING SCULPTURE + WATER RIPPLES
    // =========================================================================
    const heroAnchor = new THREE.Group();
    const isNarrowInit = initialSize.w < 1024;
    const currentHeroPos = new THREE.Vector3(
      ...(isNarrowInit ? initialMood.heroMobilePos : initialMood.heroDesktopPos)
    );
    let currentHeroScale = isNarrowInit
      ? initialMood.heroMobileScale
      : initialMood.heroDesktopScale;
    heroAnchor.position.copy(currentHeroPos);
    heroAnchor.scale.setScalar(currentHeroScale);
    scene.add(heroAnchor);

    const heroTiltGroup = new THREE.Group();
    heroAnchor.add(heroTiltGroup);

    // Honed veined sage-jade stone primary ring
    const jadeMat = trackMat(
      new THREE.MeshPhysicalMaterial({
        map: jadePBR.map,
        bumpMap: jadePBR.bumpMap,
        bumpScale: 0.024,
        roughnessMap: jadePBR.roughnessMap,
        roughness: 1.0,
        metalness: 0.0,
        clearcoat: 0.28,
        clearcoatRoughness: 0.24,
        envMapIntensity: 0.9,
      })
    );
    // Honed coastal travertine / warm-slate crossing ring
    const travertineMat = trackMat(
      new THREE.MeshPhysicalMaterial({
        map: travertinePBR.map,
        bumpMap: travertinePBR.bumpMap,
        bumpScale: 0.028,
        roughnessMap: travertinePBR.roughnessMap,
        roughness: 1.0,
        metalness: 0.0,
        clearcoat: 0.16,
        clearcoatRoughness: 0.34,
        envMapIntensity: 0.8,
      })
    );
    // Crystal-clear optical glass halo ring reflecting the real Preetham sky
    const opticalGlassMat = trackMat(
      new THREE.MeshPhysicalMaterial({
        color: '#eef7f9',
        roughness: 0.04,
        metalness: 0.0,
        ior: 1.5,
        reflectivity: 0.92,
        clearcoat: 1.0,
        clearcoatRoughness: 0.03,
        iridescence: 0.2,
        iridescenceIOR: 1.32,
        envMapIntensity: 1.85,
        transparent: true,
        opacity: 0.36,
      })
    );
    // Satin brushed champagne-bronze crescent arc
    const bronzeMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: '#d9b58b',
        metalness: 0.88,
        roughness: 0.25,
        envMapIntensity: 1.4,
      })
    );
    // Backlit banded honey-amber / onyx alabaster breathing core stone
    const amberMat = trackMat(
      new THREE.MeshPhysicalMaterial({
        map: amberPBR.map,
        bumpMap: amberPBR.bumpMap,
        bumpScale: 0.015,
        roughnessMap: amberPBR.roughnessMap,
        roughness: 1.0,
        emissive: new THREE.Color('#ff9a4d'),
        emissiveMap: amberPBR.emissiveMap,
        emissiveIntensity: 0.95,
        clearcoat: 0.48,
        clearcoatRoughness: 0.16,
        envMapIntensity: 1.05,
      })
    );

    const ringAGeo = trackGeo(new THREE.TorusGeometry(1.76, 0.22, 38, 120));
    const ringA = new THREE.Mesh(ringAGeo, jadeMat);
    ringA.scale.set(1.04, 0.96, 1.0);
    ringA.rotation.set(0.5, 0.38, 0.18);
    heroTiltGroup.add(ringA);

    const ringBGeo = trackGeo(new THREE.TorusGeometry(1.34, 0.165, 34, 104));
    const ringB = new THREE.Mesh(ringBGeo, travertineMat);
    ringB.scale.set(0.97, 1.04, 1.0);
    ringB.rotation.set(-0.66, 0.78, -0.26);
    ringB.position.set(0.2, -0.06, 0.1);
    heroTiltGroup.add(ringB);

    const glassRingGeo = trackGeo(new THREE.TorusGeometry(2.22, 0.055, 24, 120));
    const glassRing = new THREE.Mesh(glassRingGeo, opticalGlassMat);
    glassRing.rotation.set(1.1, -0.4, 0.46);
    heroTiltGroup.add(glassRing);

    const bronzeArcGeo = trackGeo(new THREE.TorusGeometry(1.98, 0.03, 16, 80, Math.PI * 1.15));
    const bronzeArc = new THREE.Mesh(bronzeArcGeo, bronzeMat);
    bronzeArc.rotation.set(-0.34, -0.82, 0.88);
    heroTiltGroup.add(bronzeArc);

    const hiSphereGeo = trackGeo(new THREE.SphereGeometry(1, 48, 36));
    const core = new THREE.Mesh(hiSphereGeo, amberMat);
    core.scale.set(0.66, 0.54, 0.58);
    heroTiltGroup.add(core);

    const coreHaloMat = trackMat(
      new THREE.SpriteMaterial({
        map: coreHaloTex,
        transparent: true,
        opacity: 0.54,
        depthWrite: false,
        toneMapped: false,
      })
    );
    const coreHalo = new THREE.Sprite(coreHaloMat);
    coreHalo.scale.set(3.2, 3.2, 1);
    coreHalo.position.set(0, 0, -0.3);
    heroTiltGroup.add(coreHalo);

    const coreLight = new THREE.PointLight('#ffbc7d', 4.8, 9, 1.6);
    coreLight.position.set(0, 0, 0.35);
    heroTiltGroup.add(coreLight);

    // Subtle orbiting smooth wet river pebbles & crisp optical glass water-droplets
    const satSphereGeo = trackGeo(new THREE.SphereGeometry(1, 24, 18));
    const wetPebbleMat = trackMat(
      new THREE.MeshPhysicalMaterial({
        map: riverRockPBR.map,
        bumpMap: riverRockPBR.bumpMap,
        bumpScale: 0.018,
        roughness: 0.24,
        metalness: 0.0,
        clearcoat: 0.6,
        clearcoatRoughness: 0.14,
        envMapIntensity: 1.0,
      })
    );
    const satellites = [
      { pos: [-2.28, 1.28, -0.25], scale: [0.3, 0.21, 0.26], mat: travertineMat, speed: 0.68, phase: 0.2 },
      { pos: [2.35, 0.96, -0.4], scale: [0.24, 0.18, 0.22], mat: wetPebbleMat, speed: 0.82, phase: 1.5 },
      { pos: [1.82, -1.45, 0.48], scale: [0.2, 0.15, 0.18], mat: travertineMat, speed: 0.64, phase: 2.9 },
      { pos: [-1.02, 1.82, 0.65], scale: [0.13, 0.13, 0.13], mat: opticalGlassMat, speed: 1.04, phase: 1.1 },
      { pos: [1.34, 1.66, 0.56], scale: [0.1, 0.1, 0.1], mat: opticalGlassMat, speed: 0.92, phase: 3.4 },
    ].map((s) => {
      const m = new THREE.Mesh(satSphereGeo, s.mat);
      m.position.set(s.pos[0], s.pos[1], s.pos[2]);
      m.scale.set(s.scale[0], s.scale[1], s.scale[2]);
      heroTiltGroup.add(m);
      return { mesh: m, baseY: s.pos[1], speed: s.speed, phase: s.phase };
    });

    // Expanding soft concentric ripple rings on the lake directly underneath the sculpture
    const rippleGeo = trackGeo(new THREE.PlaneGeometry(1, 1));
    rippleGeo.rotateX(-Math.PI / 2);
    const ripples = [0, 0.33, 0.66].map((offset) => {
      const mat = trackMat(
        new THREE.MeshBasicMaterial({
          map: rippleTex,
          transparent: true,
          opacity: 0.28,
          depthWrite: false,
          toneMapped: false,
          fog: true,
        })
      );
      const mesh = new THREE.Mesh(rippleGeo, mat);
      mesh.position.set(currentHeroPos.x, 0.06, currentHeroPos.z);
      scene.add(mesh);
      return { mesh, mat, offset };
    });

    // =========================================================================
    // 8. DRIFTING VALLEY MIST VEILS & SUBTLE MORNING CREPUSCULAR SUNBEAMS
    // =========================================================================
    const mistPlaneGeo = trackGeo(new THREE.PlaneGeometry(1, 1));
    const mistSpecs = [
      { x: -34, y: 4.5, z: -72, w: 96, h: 16, speed: 0.42, baseOp: 0.85 },
      { x: 28, y: 5.2, z: -102, w: 118, h: 20, speed: -0.35, baseOp: 0.9 },
      { x: -12, y: 6.8, z: -138, w: 145, h: 24, speed: 0.3, baseOp: 0.8 },
      { x: 52, y: 7.5, z: -168, w: 155, h: 26, speed: -0.28, baseOp: 0.75 },
      { x: -58, y: 8.2, z: -186, w: 160, h: 28, speed: 0.24, baseOp: 0.72 },
    ];
    const mistCards = mistSpecs.map((ms) => {
      const mat = trackMat(
        new THREE.MeshBasicMaterial({
          map: mistTex,
          color: '#f7f5f0',
          transparent: true,
          opacity: initialMood.mistCardOpacity * ms.baseOp,
          depthWrite: false,
          toneMapped: false,
          fog: false,
        })
      );
      const mesh = new THREE.Mesh(mistPlaneGeo, mat);
      mesh.position.set(ms.x, ms.y, ms.z);
      mesh.scale.set(ms.w, ms.h, 1);
      scene.add(mesh);
      return { mesh, mat, baseX: ms.x, speed: ms.speed, baseOp: ms.baseOp };
    });

    const beamGeo = trackGeo(new THREE.PlaneGeometry(1, 1));
    const beamSpecs = [
      { x: 22, y: 18, z: -92, w: 18, h: 52, rotZ: -0.44, phase: 0.0, weight: 0.95 },
      { x: 34, y: 20, z: -108, w: 24, h: 58, rotZ: -0.4, phase: 1.7, weight: 1.0 },
      { x: 10, y: 17, z: -118, w: 16, h: 50, rotZ: -0.48, phase: 3.1, weight: 0.72 },
      { x: 46, y: 21, z: -128, w: 22, h: 56, rotZ: -0.36, phase: 4.5, weight: 0.85 },
    ];
    const sunbeams = beamSpecs.map((bs) => {
      const mat = trackMat(
        new THREE.MeshBasicMaterial({
          map: sunbeamTex,
          transparent: true,
          opacity: initialMood.sunbeamOpacity * bs.weight,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
          toneMapped: false,
          side: THREE.DoubleSide,
        })
      );
      const mesh = new THREE.Mesh(beamGeo, mat);
      mesh.position.set(bs.x, bs.y, bs.z);
      mesh.scale.set(bs.w, bs.h, 1);
      mesh.rotation.z = bs.rotZ;
      scene.add(mesh);
      return { mesh, mat, phase: bs.phase, weight: bs.weight };
    });

    // =========================================================================
    // 9. TINY DISTANT GLIDING BIRDS + DRIFTING EUCALYPTUS LEAVES + BOKEH MOTES
    // =========================================================================
    const wingGeo = trackGeo(new THREE.BufferGeometry());
    wingGeo.setAttribute(
      'position',
      new THREE.Float32BufferAttribute([0, 0, 0.08, 0.65, 0.05, -0.06, 0.25, 0, -0.12], 3)
    );
    const birdMat = trackMat(
      new THREE.MeshBasicMaterial({ color: '#394745', side: THREE.DoubleSide, fog: true })
    );
    const birdSpecs = [
      { cx: 18, cy: 17.5, cz: -102, rx: 22, rz: 14, speed: 0.14, phase: 0.0, s: 1.0 },
      { cx: 21, cy: 18.6, cz: -106, rx: 20, rz: 13, speed: 0.135, phase: 0.55, s: 0.86 },
      { cx: 15, cy: 16.8, cz: -109, rx: 23, rz: 15, speed: 0.145, phase: 1.05, s: 0.82 },
      { cx: -12, cy: 20.5, cz: -132, rx: 28, rz: 16, speed: 0.11, phase: 2.8, s: 0.92 },
      { cx: -8, cy: 21.4, cz: -136, rx: 26, rz: 15, speed: 0.115, phase: 3.3, s: 0.78 },
    ];
    const birds = birdSpecs.map((bs) => {
      const g = new THREE.Group();
      const leftWing = new THREE.Mesh(wingGeo, birdMat);
      leftWing.scale.x = -1;
      const rightWing = new THREE.Mesh(wingGeo, birdMat);
      g.add(leftWing, rightWing);
      g.scale.setScalar(bs.s);
      scene.add(g);
      return { group: g, leftWing, rightWing, ...bs };
    });

    // Delicate drifting eucalyptus leaves along outer foreground margins
    const LEAF_COUNT = isMobileInit ? 16 : 26;
    const leafGeo = trackGeo(new THREE.PlaneGeometry(0.46, 0.46));
    const leafMat = trackMat(
      new THREE.MeshStandardMaterial({
        map: leafTex,
        alphaTest: 0.35,
        side: THREE.DoubleSide,
        roughness: 0.68,
        metalness: 0.0,
        transparent: true,
        opacity: 0.86,
      })
    );
    const leafInstanced = new THREE.InstancedMesh(leafGeo, leafMat, LEAF_COUNT);
    const leafRand = mulberry32(9012);
    const leafData = Array.from({ length: LEAF_COUNT }, (_, i) => ({
      x: (i % 2 === 0 ? -1 : 1) * (5.5 + leafRand() * 11.5),
      y: 0.8 + leafRand() * 8.5,
      z: 4.0 + leafRand() * 16.5,
      scale: 0.62 + leafRand() * 0.68,
      speedX: 0.22 + leafRand() * 0.26,
      speedY: -0.07 + (leafRand() - 0.5) * 0.1,
      swayAmp: 0.35 + leafRand() * 0.55,
      phase: leafRand() * Math.PI * 2,
      rx: leafRand() * Math.PI,
      ry: leafRand() * Math.PI,
      rz: leafRand() * Math.PI,
      spin: 0.3 + leafRand() * 0.45,
    }));
    scene.add(leafInstanced);

    // Subtle sunlit bokeh pollen motes drifting in 3 warm breeze ribbons
    const MOTE_COUNT = isMobileInit ? 70 : 115;
    const moteGeo = trackGeo(new THREE.BufferGeometry());
    const motePositions = new Float32Array(MOTE_COUNT * 3);
    const moteRand = mulberry32(7331);
    const moteMeta = Array.from({ length: MOTE_COUNT }, (_, i) => ({
      u: moteRand(),
      ribbon: i % 3,
      spreadY: (moteRand() - 0.5) * 1.4,
      spreadZ: (moteRand() - 0.5) * 3.0,
      speed: 0.011 + moteRand() * 0.009,
      phase: moteRand() * Math.PI * 2,
    }));
    moteGeo.setAttribute('position', new THREE.BufferAttribute(motePositions, 3));
    const moteMat = trackMat(
      new THREE.PointsMaterial({
        size: 0.24,
        color: '#fff4de',
        map: moteTex,
        transparent: true,
        opacity: 0.62,
        depthWrite: false,
        toneMapped: false,
        blending: THREE.AdditiveBlending,
        sizeAttenuation: true,
      })
    );
    const motes = new THREE.Points(moteGeo, moteMat);
    scene.add(motes);

    const ribbonConfigs = [
      { baseY: 4.8, baseZ: 7.5, amp: 1.2, freq: 1.5 },
      { baseY: 2.2, baseZ: -2.0, amp: 0.9, freq: 1.3 },
      { baseY: 6.4, baseZ: -12.0, amp: 1.4, freq: 1.1 },
    ];

    const updateAmbientLife = (t: number) => {
      // Distant gliding birds with alternating gentle wingbeats and calm glides
      for (const b of birds) {
        const a = t * b.speed + b.phase;
        const x = b.cx + Math.cos(a) * b.rx;
        const z = b.cz + Math.sin(a) * b.rz;
        const y = b.cy + Math.sin(a * 2.0 + b.phase) * 0.65;
        b.group.position.set(x, y, z);
        const dx = -Math.sin(a) * b.rx;
        const dz = Math.cos(a) * b.rz;
        b.group.rotation.y = Math.atan2(dx, dz);
        const flapCycle = Math.sin(t * 1.1 + b.phase * 2.3);
        const flap = flapCycle > -0.15 ? Math.sin(t * 6.8 + b.phase * 5.0) * 0.42 : 0.14;
        b.rightWing.rotation.z = flap;
        b.leftWing.rotation.z = -flap;
      }

      // Drifting veined eucalyptus leaves
      for (let i = 0; i < LEAF_COUNT; i++) {
        const d = leafData[i];
        const wx = ((d.x + t * d.speedX + 20) % 40) - 20;
        const wy = ((d.y + t * d.speedY + Math.sin(t * 0.7 + d.phase) * d.swayAmp + 10) % 10.5) + 0.5;
        dummy.position.set(wx, wy, d.z + Math.cos(t * 0.42 + d.phase) * 0.35);
        dummy.rotation.set(
          d.rx + Math.sin(t * d.spin + d.phase) * 0.65,
          d.ry + t * d.spin * 0.45,
          d.rz + Math.cos(t * d.spin * 0.8 + d.phase) * 0.5
        );
        dummy.scale.setScalar(d.scale);
        dummy.updateMatrix();
        leafInstanced.setMatrixAt(i, dummy.matrix);
      }
      leafInstanced.instanceMatrix.needsUpdate = true;

      // Sunlit bokeh motes
      for (let i = 0; i < MOTE_COUNT; i++) {
        const m = moteMeta[i];
        const r = ribbonConfigs[m.ribbon];
        const u = (m.u + t * m.speed) % 1;
        motePositions[i * 3] = (u - 0.5) * 38;
        motePositions[i * 3 + 1] =
          r.baseY +
          Math.sin(u * Math.PI * 2 * r.freq + t * 0.24 + m.ribbon) * r.amp +
          Math.cos(t * 0.68 + m.phase) * 0.2 +
          m.spreadY;
        motePositions[i * 3 + 2] =
          r.baseZ + Math.cos(u * Math.PI * 2 + m.ribbon) * 1.6 + m.spreadZ;
      }
      (moteGeo.attributes.position as THREE.BufferAttribute).needsUpdate = true;
    };

    // Interaction state (scroll drone glide + gentle pointer parallax + hero drag-to-tilt)
    let scrollProgress = 0;
    const pointer = { x: 0, y: 0 };
    const dampedPointer = { x: 0, y: 0 };
    let dampedYaw = 0;
    let dampedPitch = 0;
    let viewportW = initialSize.w;

    const readScroll = () => {
      const maxScroll = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
      scrollProgress = THREE.MathUtils.clamp(window.scrollY / maxScroll, 0, 1);
    };
    readScroll();

    const onScroll = () => {
      if (!reducedMotionRef.current) readScroll();
    };
    const onPointerMove = (e: PointerEvent) => {
      if (reducedMotionRef.current) return;
      pointer.x = THREE.MathUtils.clamp((e.clientX / Math.max(window.innerWidth, 1)) * 2 - 1, -1, 1);
      pointer.y = THREE.MathUtils.clamp((e.clientY / Math.max(window.innerHeight, 1)) * 2 - 1, -1, 1);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    // Reusable scratch vectors/colors (zero per-frame heap allocations)
    const targetCamPos = new THREE.Vector3();
    const targetCamLook = new THREE.Vector3();
    const targetHeroPos = new THREE.Vector3();
    const targetColor = new THREE.Color();

    let elapsed = 0;
    let currentMotionScale = initialMood.motionScale;
    let currentSunElev = initialMood.sunElevationDeg;
    let currentSunAz = initialMood.sunAzimuthDeg;

    const applySceneState = (dt: number, snap: boolean) => {
      const m = MOODS[pageRef.current];
      const isNarrow = viewportW < 1024;
      const lerpAlpha = snap ? 1 : 1 - Math.exp(-dt * 2.1);
      const fastAlpha = snap ? 1 : 1 - Math.exp(-dt * 4.2);

      currentMotionScale = snap
        ? m.motionScale
        : THREE.MathUtils.lerp(currentMotionScale, m.motionScale, lerpAlpha);

      // Smoothly transition Preetham Sky & atmospheric lighting across page moods
      currentSunElev = THREE.MathUtils.lerp(currentSunElev, m.sunElevationDeg, lerpAlpha);
      currentSunAz = THREE.MathUtils.lerp(currentSunAz, m.sunAzimuthDeg, lerpAlpha);
      setSunFromDeg(sunDir, currentSunElev, currentSunAz);

      skyUniforms.sunPosition.value.copy(sunDir);
      skyUniforms.turbidity.value = THREE.MathUtils.lerp(skyUniforms.turbidity.value, m.turbidity, lerpAlpha);
      skyUniforms.rayleigh.value = THREE.MathUtils.lerp(skyUniforms.rayleigh.value, m.rayleigh, lerpAlpha);
      skyUniforms.mieCoefficient.value = THREE.MathUtils.lerp(skyUniforms.mieCoefficient.value, m.mieCoefficient, lerpAlpha);
      skyUniforms.mieDirectionalG.value = THREE.MathUtils.lerp(skyUniforms.mieDirectionalG.value, m.mieDirectionalG, lerpAlpha);
      skyUniforms.cloudCoverage.value = THREE.MathUtils.lerp(skyUniforms.cloudCoverage.value, m.cloudCoverage, lerpAlpha);
      skyUniforms.cloudDensity.value = THREE.MathUtils.lerp(skyUniforms.cloudDensity.value, m.cloudDensity, lerpAlpha);
      skyUniforms.time.value = 24.0 + elapsed * 1.15;

      renderer.toneMappingExposure = THREE.MathUtils.lerp(renderer.toneMappingExposure, m.exposure, lerpAlpha);

      fog.color.lerp(targetColor.set(m.fogHex), lerpAlpha);
      fog.density = THREE.MathUtils.lerp(fog.density, m.fogDensity, lerpAlpha);

      keyLight.position.copy(sunDir).multiplyScalar(140);
      keyLight.color.lerp(targetColor.set(m.sunColorHex), lerpAlpha);
      keyLight.intensity = THREE.MathUtils.lerp(keyLight.intensity, m.sunIntensity, lerpAlpha);
      hemiLight.color.lerp(targetColor.set(m.skyFillHex), lerpAlpha);
      hemiLight.groundColor.lerp(targetColor.set(m.groundFillHex), lerpAlpha);
      hemiLight.intensity = THREE.MathUtils.lerp(hemiLight.intensity, m.hemiIntensity, lerpAlpha);

      // Sync terrain shader atmosphere
      const tu = terrainMat.uniforms;
      tu.uSunDir.value.copy(sunDir);
      (tu.uSunColor.value as THREE.Color).lerp(targetColor.set(m.sunColorHex), lerpAlpha);
      tu.uSunIntensity.value = keyLight.intensity;
      (tu.uSkyFill.value as THREE.Color).lerp(targetColor.set(m.skyFillHex), lerpAlpha);
      (tu.uGroundFill.value as THREE.Color).lerp(targetColor.set(m.groundFillHex), lerpAlpha);
      tu.uHemiIntensity.value = hemiLight.intensity;
      (tu.uMistColor.value as THREE.Color).lerp(targetColor.set(m.mistHex), lerpAlpha);
      tu.uMistBoost.value = THREE.MathUtils.lerp(tu.uMistBoost.value, m.mistBoost, lerpAlpha);
      tu.uMistDensity.value = THREE.MathUtils.lerp(tu.uMistDensity.value, m.mistDensity, lerpAlpha);
      tu.uMistHeight.value = THREE.MathUtils.lerp(tu.uMistHeight.value, m.mistHeight, lerpAlpha);
      tu.uTime.value = elapsed;

      // Sync shimmering mirror lake uniforms
      (waterUniforms.sunDirection.value as THREE.Vector3).copy(sunDir);
      (waterUniforms.sunColor.value as THREE.Color).lerp(targetColor.set(m.sunColorHex), lerpAlpha);
      (waterUniforms.waterColor.value as THREE.Color).lerp(targetColor.set(m.waterColorHex), lerpAlpha);
      waterUniforms.distortionScale.value = THREE.MathUtils.lerp(
        waterUniforms.distortionScale.value,
        m.waterDistortion,
        lerpAlpha
      );
      waterUniforms.time.value = elapsed * 0.42;

      // Damped pointer drift & hero drag orbit
      const scroll = snap ? 0 : scrollProgress;
      dampedPointer.x = snap ? 0 : THREE.MathUtils.lerp(dampedPointer.x, pointer.x, fastAlpha);
      dampedPointer.y = snap ? 0 : THREE.MathUtils.lerp(dampedPointer.y, pointer.y, fastAlpha);

      const orbit = heroOrbitRef.current;
      dampedYaw = snap ? 0 : THREE.MathUtils.lerp(dampedYaw, orbit.yaw, fastAlpha);
      dampedPitch = snap ? 0 : THREE.MathUtils.lerp(dampedPitch, orbit.pitch, fastAlpha);

      // Smooth drone-like glide across the tranquil mountain lake on scroll
      const px = dampedPointer.x * 0.85 * currentMotionScale;
      const py = -dampedPointer.y * 0.42 * currentMotionScale;
      targetCamPos.set(
        m.camPos[0] + m.scrollCamDelta[0] * scroll + px,
        Math.max(1.8, m.camPos[1] + m.scrollCamDelta[1] * scroll + py),
        m.camPos[2] + m.scrollCamDelta[2] * scroll
      );
      targetCamLook.set(
        m.camLook[0] + m.scrollCamDelta[0] * 0.55 * scroll,
        m.camLook[1] - scroll * 0.65,
        m.camLook[2]
      );
      currentCamPos.lerp(targetCamPos, lerpAlpha);
      currentCamLook.lerp(targetCamLook, lerpAlpha);
      camera.position.copy(currentCamPos);
      camera.lookAt(currentCamLook);

      // Position & gently scale the focal stone/glass sanctuary sculpture above the lake
      const hPos = isNarrow ? m.heroMobilePos : m.heroDesktopPos;
      const hScale = isNarrow ? m.heroMobileScale : m.heroDesktopScale;
      const baseHeroX =
        pageRef.current === 'home' && !isNarrow
          ? Math.min(7.8, Math.max(5.5, camera.aspect * 4.35))
          : hPos[0];
      const scrollLift = pageRef.current === 'home' ? scroll * 2.4 : scroll * 0.9;
      const scrollPush = pageRef.current === 'home' && !isNarrow ? -scroll * 8.5 : 0;
      targetHeroPos.set(
        baseHeroX + (pageRef.current === 'home' && !isNarrow ? scroll * 2.8 : 0),
        hPos[1] + scrollLift + Math.sin(elapsed * 0.52) * 0.14 * currentMotionScale,
        hPos[2] + scrollPush
      );
      currentHeroPos.lerp(targetHeroPos, lerpAlpha);
      currentHeroScale = THREE.MathUtils.lerp(currentHeroScale, hScale, lerpAlpha);
      heroAnchor.position.copy(currentHeroPos);
      heroAnchor.scale.setScalar(currentHeroScale);

      heroTiltGroup.rotation.y = dampedYaw + dampedPointer.x * 0.24 * currentMotionScale;
      heroTiltGroup.rotation.x = dampedPitch + dampedPointer.y * 0.15 * currentMotionScale;

      // Calm breathing backlit honey-amber core (~7.5s cycle)
      const breathWave = Math.sin(elapsed * 0.84) * 0.5 + 0.5;
      const coreBreath = 1 + (breathWave - 0.5) * 0.1 * Math.max(0.25, currentMotionScale);
      core.scale.set(0.66 * coreBreath, 0.54 * coreBreath, 0.58 * coreBreath);
      amberMat.emissiveIntensity = 0.72 + breathWave * 0.55;
      coreHaloMat.opacity = 0.44 + breathWave * 0.22;
      const haloScale = 2.9 + breathWave * 0.55;
      coreHalo.scale.set(haloScale, haloScale, 1);
      coreLight.intensity = 3.8 + breathWave * 1.9;

      // Slow harmonic drift of the honed stone, travertine, glass & bronze rings
      ringA.rotation.x = 0.5 + Math.sin(elapsed * 0.3) * 0.16;
      ringA.rotation.y = 0.38 + elapsed * 0.14;

      ringB.rotation.x = -0.66 + Math.cos(elapsed * 0.26) * 0.14;
      ringB.rotation.y = 0.78 - elapsed * 0.12;
      ringB.rotation.z = -0.26 + Math.sin(elapsed * 0.22) * 0.1;

      glassRing.rotation.z = 0.46 + elapsed * 0.08;
      glassRing.rotation.x = 1.1 + Math.sin(elapsed * 0.2) * 0.09;
      bronzeArc.rotation.y = -0.82 - elapsed * 0.1;

      for (const s of satellites) {
        s.mesh.position.y = s.baseY + Math.sin(elapsed * s.speed + s.phase) * 0.14;
        s.mesh.rotation.y = elapsed * 0.16 * s.speed;
      }

      // Gently expanding concentric water ripples on the lake right below the sculpture
      for (const rp of ripples) {
        const phase = (elapsed * 0.22 + rp.offset) % 1;
        const size = (1.6 + phase * 6.2) * currentHeroScale;
        rp.mesh.position.set(currentHeroPos.x, 0.06, currentHeroPos.z);
        rp.mesh.scale.setScalar(size);
        rp.mat.opacity = Math.sin(phase * Math.PI) * 0.26 * (1 - phase * 0.55);
      }

      // Slowly drifting low morning valley mist veils
      for (const mc of mistCards) {
        mc.mesh.position.x =
          ((mc.baseX + elapsed * mc.speed + 120) % 240) - 120;
        mc.mat.opacity = THREE.MathUtils.lerp(
          mc.mat.opacity,
          m.mistCardOpacity * mc.baseOp,
          lerpAlpha
        );
      }

      // Subtle breathing morning crepuscular sunbeams
      for (const sb of sunbeams) {
        const shimmer = 0.78 + Math.sin(elapsed * 0.45 + sb.phase) * 0.22;
        sb.mat.opacity = THREE.MathUtils.lerp(
          sb.mat.opacity,
          m.sunbeamOpacity * sb.weight * shimmer,
          lerpAlpha
        );
      }

      if (!snap) {
        updateReeds(elapsed);
      }
      updateAmbientLife(elapsed);
    };

    // Container-aware ResizeObserver
    const resizeObserver = new ResizeObserver(() => {
      const { w, h } = getSize();
      viewportW = w;
      applyPixelRatio(w);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
      if (reducedMotionRef.current || document.hidden) {
        applySceneState(0, true);
        renderer.render(scene, camera);
      }
    });
    resizeObserver.observe(container);

    // THREE.Timer + setAnimationLoop + visibilitychange pause
    const timer = new THREE.Timer();
    timer.connect(document);

    const animate = (timestamp: number) => {
      timer.update(timestamp);
      const dt = Math.min(timer.getDelta(), 0.05);
      elapsed += dt * currentMotionScale;
      applySceneState(dt, false);
      renderer.render(scene, camera);
    };

    const setLoopActive = (active: boolean) => {
      renderer.setAnimationLoop(active ? animate : null);
    };
    setLoopActiveRef.current = setLoopActive;

    const syncStatic = (snap = true) => {
      applySceneState(0, snap);
      renderer.render(scene, camera);
    };
    syncStaticRef.current = syncStatic;

    const onVisibilityChange = () => {
      if (document.hidden || reducedMotionRef.current) {
        setLoopActive(false);
      } else {
        setLoopActive(true);
      }
    };
    document.addEventListener('visibilitychange', onVisibilityChange);

    // Render crisp initial frame immediately
    syncStatic(true);
    if (!reducedMotionRef.current && !document.hidden) {
      setLoopActive(true);
    }

    return () => {
      setLoopActive(false);
      setLoopActiveRef.current = null;
      syncStaticRef.current = null;
      rebuildEnvRef.current = null;
      timer.dispose();
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('webglcontextlost', handleContextLost);
      resizeObserver.disconnect();

      // Dispose Water's internal reflection renderTarget texture
      const mirrorTex = water.material.uniforms.mirrorSampler?.value as THREE.Texture | undefined;
      mirrorTex?.dispose();
      water.material.dispose();
      sky.geometry.dispose();
      sky.material.dispose();
      envSky.geometry.dispose();
      envSky.material.dispose();

      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
      if (envTarget) envTarget.dispose();
      pmrem.dispose();
      renderer.dispose();

      if (canvas.parentNode === container) {
        container.removeChild(canvas);
      }
    };
  }, [enabled, heroOrbitRef]);

  return (
    <div
      className="no-print pointer-events-none fixed inset-0 overflow-hidden"
      style={{
        zIndex: 'var(--z-bg)' as unknown as number,
        background: mood.fallbackSkyCss,
        transition: reducedMotion ? 'none' : 'background 900ms ease',
      }}
      aria-hidden="true"
    >
      {enabled && !webglUnavailable ? (
        <div ref={containerRef} className="h-full w-full" />
      ) : (
        /* Graceful layered 2D horizon fallback (Simple 2D mode or WebGL unavailable) */
        <svg
          viewBox="0 0 1440 520"
          preserveAspectRatio="none"
          className="absolute inset-x-0 bottom-0 h-[46vh] w-full opacity-85"
        >
          <path
            d="M0,210 C280,120 520,270 840,175 C1100,100 1280,210 1440,165 L1440,520 L0,520 Z"
            fill={mood.fallbackHills[3]}
          />
          <path
            d="M0,285 C320,205 600,340 940,245 C1180,180 1320,270 1440,240 L1440,520 L0,520 Z"
            fill={mood.fallbackHills[2]}
          />
          <path
            d="M0,360 C300,295 660,405 1020,320 C1240,270 1360,340 1440,315 L1440,520 L0,520 Z"
            fill={mood.fallbackHills[1]}
          />
          <path
            d="M0,435 C380,385 740,465 1120,405 C1290,378 1380,420 1440,405 L1440,520 L0,520 Z"
            fill={mood.fallbackHills[0]}
            fillOpacity="0.65"
          />
        </svg>
      )}

      {/* Subtle page-aware atmospheric veil ensuring calm contrast behind dark text */}
      <div
        className="absolute inset-0 bg-[#FAF8F4]"
        style={{
          opacity: mood.veilOpacity,
          transition: reducedMotion ? 'none' : 'opacity 700ms ease',
        }}
      />
    </div>
  );
}
