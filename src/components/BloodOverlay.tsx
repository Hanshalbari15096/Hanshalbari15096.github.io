import { useEffect, useRef } from 'react';

type Point = [number, number];

interface BloodStream {
  /** Control points in natural image coordinates [0..1, 0..1] */
  points: Point[];
  /** Width relative to min(imgW, imgH) at the thick source */
  width: number;
  /** Start delay within the emergence timeline (0..0.5) */
  delay: number;
  /** Broad sheet flow rather than a narrow runnel */
  heavy?: boolean;
}

interface EyeWindow {
  cx: number;
  cy: number;
  rx: number;
  ry: number;
  rotation?: number;
  /** Open eyes burn through a clean window; closed eyes stay legible ink */
  kind?: 'open' | 'closed' | 'slit';
  /** Iris offset inside the window, in eye radii */
  pupilDx?: number;
  pupilDy?: number;
}

interface CrownSplit {
  cx: number;
  rx: number;
  startY: number;
  endY: number;
  delay: number;
  tongues: number;
  seed: number;
  noseCx: number;
  noseStopY: number;
}

interface BloodPreset {
  naturalWidth: number;
  naturalHeight: number;
  conduit: { x: number; impactY: number };
  crown: CrownSplit;
  streams: BloodStream[];
  eyes: EyeWindow[];
}

const PRESETS: Record<string, BloodPreset> = {
  hero: {
    naturalWidth: 2400,
    naturalHeight: 1350,
    conduit: { x: 0.497, impactY: 0.5 },
    crown: {
      cx: 0.498,
      rx: 0.072,
      startY: 0.5,
      endY: 0.8,
      delay: 0.24,
      tongues: 6,
      seed: 1.7,
      noseCx: 0.497,
      noseStopY: 0.745,
    },
    streams: [
      {
        points: [
          [0.485, 0.52],
          [0.458, 0.6],
          [0.444, 0.68],
          [0.45, 0.78],
          [0.466, 0.85],
        ],
        width: 0.013,
        delay: 0.3,
        heavy: true,
      },
      {
        points: [
          [0.511, 0.52],
          [0.538, 0.6],
          [0.55, 0.68],
          [0.543, 0.79],
          [0.529, 0.86],
        ],
        width: 0.013,
        delay: 0.32,
        heavy: true,
      },
      {
        points: [
          [0.497, 0.56],
          [0.496, 0.65],
          [0.497, 0.725],
        ],
        width: 0.008,
        delay: 0.36,
      },
      {
        points: [
          [0.462, 0.82],
          [0.458, 0.87],
          [0.455, 0.92],
        ],
        width: 0.009,
        delay: 0.46,
      },
      {
        points: [
          [0.532, 0.82],
          [0.538, 0.87],
          [0.542, 0.93],
        ],
        width: 0.009,
        delay: 0.48,
      },
    ],
    eyes: [
      { cx: 0.459, cy: 0.735, rx: 0.017, ry: 0.01, rotation: -0.08, kind: 'closed' },
      { cx: 0.536, cy: 0.735, rx: 0.017, ry: 0.01, rotation: 0.08, kind: 'open', pupilDy: 0.15 },
    ],
  },

  projects: {
    naturalWidth: 1820,
    naturalHeight: 1820,
    conduit: { x: 0.605, impactY: 0.1 },
    crown: {
      cx: 0.605,
      rx: 0.072,
      startY: 0.1,
      endY: 0.32,
      delay: 0.24,
      tongues: 5,
      seed: 2.4,
      noseCx: 0.607,
      noseStopY: 0.22,
    },
    streams: [
      {
        points: [
          [0.604, 0.13],
          [0.601, 0.2],
          [0.608, 0.245],
          [0.622, 0.28],
        ],
        width: 0.016,
        delay: 0.3,
      },
      {
        points: [
          [0.646, 0.2],
          [0.668, 0.3],
          [0.686, 0.4],
          [0.688, 0.5],
        ],
        width: 0.026,
        delay: 0.34,
        heavy: true,
      },
      {
        points: [
          [0.71, 0.31],
          [0.64, 0.33],
          [0.55, 0.345],
          [0.46, 0.355],
          [0.412, 0.395],
        ],
        width: 0.03,
        delay: 0.4,
        heavy: true,
      },
      {
        points: [
          [0.664, 0.42],
          [0.668, 0.5],
          [0.66, 0.56],
          [0.652, 0.6],
        ],
        width: 0.022,
        delay: 0.44,
        heavy: true,
      },
      {
        points: [
          [0.63, 0.58],
          [0.621, 0.67],
          [0.614, 0.76],
          [0.607, 0.82],
        ],
        width: 0.016,
        delay: 0.5,
      },
      {
        points: [
          [0.36, 0.48],
          [0.333, 0.56],
          [0.32, 0.64],
        ],
        width: 0.012,
        delay: 0.54,
      },
    ],
    eyes: [
      {
        cx: 0.619,
        cy: 0.188,
        rx: 0.015,
        ry: 0.008,
        rotation: -0.12,
        kind: 'open',
        pupilDx: -0.18,
        pupilDy: 0.1,
      },
    ],
  },

  arsenal: {
    naturalWidth: 1720,
    naturalHeight: 2592,
    conduit: { x: 0.462, impactY: 0.285 },
    crown: {
      cx: 0.468,
      rx: 0.1,
      startY: 0.285,
      endY: 0.54,
      delay: 0.26,
      tongues: 6,
      seed: 3.1,
      noseCx: 0.468,
      noseStopY: 0.5,
    },
    streams: [
      {
        points: [
          [0.432, 0.33],
          [0.408, 0.42],
          [0.397, 0.52],
          [0.39, 0.6],
        ],
        width: 0.018,
        delay: 0.32,
        heavy: true,
      },
      {
        points: [
          [0.504, 0.34],
          [0.533, 0.44],
          [0.557, 0.56],
          [0.562, 0.7],
          [0.556, 0.78],
        ],
        width: 0.018,
        delay: 0.36,
        heavy: true,
      },
      {
        points: [
          [0.47, 0.54],
          [0.476, 0.66],
          [0.488, 0.78],
          [0.49, 0.84],
        ],
        width: 0.018,
        delay: 0.42,
      },
      {
        points: [
          [0.368, 0.35],
          [0.354, 0.47],
          [0.341, 0.58],
          [0.336, 0.66],
        ],
        width: 0.012,
        delay: 0.46,
      },
    ],
    eyes: [
      { cx: 0.428, cy: 0.45, rx: 0.022, ry: 0.011, rotation: 0.28, kind: 'slit' },
      { cx: 0.507, cy: 0.444, rx: 0.02, ry: 0.01, rotation: -0.24, kind: 'slit' },
    ],
  },

  about: {
    naturalWidth: 1810,
    naturalHeight: 2095,
    conduit: { x: 0.475, impactY: 0.075 },
    crown: {
      cx: 0.48,
      rx: 0.195,
      startY: 0.075,
      endY: 0.76,
      delay: 0.24,
      tongues: 7,
      seed: 4.3,
      noseCx: 0.378,
      noseStopY: 0.56,
    },
    streams: [
      {
        points: [
          [0.45, 0.13],
          [0.388, 0.26],
          [0.338, 0.4],
          [0.328, 0.54],
          [0.362, 0.69],
          [0.396, 0.79],
        ],
        width: 0.016,
        delay: 0.3,
        heavy: true,
      },
      {
        points: [
          [0.518, 0.18],
          [0.558, 0.34],
          [0.56, 0.51],
          [0.532, 0.67],
          [0.507, 0.79],
        ],
        width: 0.016,
        delay: 0.34,
        heavy: true,
      },
      {
        points: [
          [0.478, 0.22],
          [0.464, 0.33],
          [0.456, 0.41],
        ],
        width: 0.01,
        delay: 0.38,
      },
      {
        points: [
          [0.545, 0.62],
          [0.576, 0.77],
          [0.6, 0.91],
        ],
        width: 0.013,
        delay: 0.46,
      },
    ],
    eyes: [
      {
        cx: 0.446,
        cy: 0.428,
        rx: 0.03,
        ry: 0.012,
        rotation: -0.07,
        kind: 'open',
        pupilDx: -0.1,
        pupilDy: 0.12,
      },
    ],
  },

  contact: {
    naturalWidth: 1500,
    naturalHeight: 1500,
    conduit: { x: 0.495, impactY: 0.06 },
    crown: {
      cx: 0.49,
      rx: 0.215,
      startY: 0.06,
      endY: 0.9,
      delay: 0.24,
      tongues: 8,
      seed: 5.9,
      noseCx: 0.49,
      noseStopY: 0.65,
    },
    streams: [
      {
        points: [
          [0.412, 0.2],
          [0.352, 0.35],
          [0.327, 0.52],
          [0.336, 0.69],
        ],
        width: 0.017,
        delay: 0.3,
        heavy: true,
      },
      {
        points: [
          [0.573, 0.22],
          [0.628, 0.37],
          [0.639, 0.57],
          [0.626, 0.7],
          [0.616, 0.8],
        ],
        width: 0.017,
        delay: 0.33,
        heavy: true,
      },
      {
        points: [
          [0.491, 0.3],
          [0.492, 0.45],
          [0.493, 0.6],
        ],
        width: 0.009,
        delay: 0.38,
      },
      {
        points: [
          [0.408, 0.82],
          [0.404, 0.9],
          [0.4, 0.97],
        ],
        width: 0.011,
        delay: 0.48,
      },
      {
        points: [
          [0.568, 0.84],
          [0.574, 0.91],
          [0.58, 0.99],
        ],
        width: 0.011,
        delay: 0.5,
      },
    ],
    eyes: [
      { cx: 0.37, cy: 0.515, rx: 0.042, ry: 0.012, rotation: -0.03, kind: 'closed' },
      {
        cx: 0.598,
        cy: 0.518,
        rx: 0.038,
        ry: 0.013,
        rotation: 0.03,
        kind: 'open',
        pupilDx: -0.08,
        pupilDy: 0.08,
      },
    ],
  },

  pressure: {
    naturalWidth: 2340,
    naturalHeight: 2110,
    conduit: { x: 0.328, impactY: 0.045 },
    crown: {
      cx: 0.36,
      rx: 0.24,
      startY: 0.045,
      endY: 0.68,
      delay: 0.24,
      tongues: 8,
      seed: 6.7,
      noseCx: 0.41,
      noseStopY: 0.44,
    },
    streams: [
      {
        points: [
          [0.278, 0.12],
          [0.222, 0.26],
          [0.216, 0.42],
          [0.268, 0.6],
          [0.338, 0.73],
        ],
        width: 0.02,
        delay: 0.3,
        heavy: true,
      },
      {
        points: [
          [0.378, 0.11],
          [0.468, 0.22],
          [0.538, 0.38],
          [0.563, 0.57],
          [0.546, 0.73],
        ],
        width: 0.02,
        delay: 0.34,
        heavy: true,
      },
      {
        points: [
          [0.562, 0.56],
          [0.672, 0.66],
          [0.762, 0.76],
          [0.818, 0.84],
        ],
        width: 0.018,
        delay: 0.44,
      },
      {
        points: [
          [0.402, 0.63],
          [0.418, 0.74],
          [0.421, 0.82],
        ],
        width: 0.016,
        delay: 0.48,
      },
    ],
    eyes: [
      { cx: 0.31, cy: 0.315, rx: 0.035, ry: 0.018, rotation: -0.25, kind: 'open' },
      { cx: 0.497, cy: 0.248, rx: 0.032, ry: 0.014, rotation: -0.2, kind: 'open' },
    ],
  },

  endurance: {
    naturalWidth: 1840,
    naturalHeight: 2602,
    conduit: { x: 0.75, impactY: 0.185 },
    crown: {
      cx: 0.715,
      rx: 0.105,
      startY: 0.19,
      endY: 0.5,
      delay: 0.26,
      tongues: 5,
      seed: 7.4,
      noseCx: 0.64,
      noseStopY: 0.43,
    },
    streams: [
      {
        points: [
          [0.696, 0.26],
          [0.656, 0.33],
          [0.641, 0.41],
          [0.654, 0.49],
        ],
        width: 0.013,
        delay: 0.32,
      },
      {
        points: [
          [0.662, 0.47],
          [0.622, 0.58],
          [0.593, 0.71],
        ],
        width: 0.017,
        delay: 0.4,
        heavy: true,
      },
      {
        points: [
          [0.602, 0.4],
          [0.568, 0.51],
          [0.551, 0.65],
        ],
        width: 0.014,
        delay: 0.44,
      },
      {
        points: [
          [0.766, 0.25],
          [0.758, 0.37],
          [0.721, 0.47],
          [0.704, 0.56],
        ],
        width: 0.012,
        delay: 0.36,
      },
    ],
    eyes: [
      { cx: 0.7, cy: 0.365, rx: 0.02, ry: 0.009, rotation: -0.12, kind: 'open', pupilDy: 0.15 },
    ],
  },

  berserk: {
    naturalWidth: 2048,
    naturalHeight: 2048,
    conduit: { x: 0.482, impactY: 0.07 },
    crown: {
      cx: 0.482,
      rx: 0.285,
      startY: 0.07,
      endY: 0.8,
      delay: 0.24,
      tongues: 8,
      seed: 8.2,
      noseCx: 0.482,
      noseStopY: 0.6,
    },
    streams: [
      {
        points: [
          [0.362, 0.3],
          [0.287, 0.43],
          [0.266, 0.59],
          [0.3, 0.73],
        ],
        width: 0.018,
        delay: 0.3,
        heavy: true,
      },
      {
        points: [
          [0.603, 0.3],
          [0.664, 0.45],
          [0.669, 0.61],
          [0.641, 0.75],
        ],
        width: 0.018,
        delay: 0.33,
        heavy: true,
      },
      {
        points: [
          [0.482, 0.2],
          [0.481, 0.36],
          [0.482, 0.52],
        ],
        width: 0.012,
        delay: 0.37,
      },
      {
        points: [
          [0.418, 0.76],
          [0.414, 0.84],
          [0.416, 0.93],
        ],
        width: 0.013,
        delay: 0.47,
      },
      {
        points: [
          [0.558, 0.78],
          [0.563, 0.86],
          [0.567, 0.95],
        ],
        width: 0.013,
        delay: 0.49,
      },
    ],
    eyes: [
      { cx: 0.305, cy: 0.468, rx: 0.055, ry: 0.016, rotation: -0.05, kind: 'closed' },
      { cx: 0.6, cy: 0.475, rx: 0.045, ry: 0.016, rotation: 0.04, kind: 'open', pupilDx: 0.12 },
    ],
  },

  '404': {
    naturalWidth: 2150,
    naturalHeight: 1600,
    conduit: { x: 0.225, impactY: 0.065 },
    crown: {
      cx: 0.235,
      rx: 0.16,
      startY: 0.07,
      endY: 0.62,
      delay: 0.26,
      tongues: 6,
      seed: 9.1,
      noseCx: 0.207,
      noseStopY: 0.4,
    },
    streams: [
      {
        points: [
          [0.188, 0.16],
          [0.152, 0.28],
          [0.157, 0.44],
          [0.187, 0.59],
        ],
        width: 0.015,
        delay: 0.32,
      },
      {
        points: [
          [0.27, 0.15],
          [0.304, 0.28],
          [0.299, 0.47],
          [0.276, 0.65],
        ],
        width: 0.015,
        delay: 0.35,
        heavy: true,
      },
      {
        points: [
          [0.284, 0.6],
          [0.297, 0.69],
          [0.309, 0.77],
        ],
        width: 0.014,
        delay: 0.45,
      },
      {
        points: [
          [0.226, 0.14],
          [0.229, 0.24],
          [0.231, 0.33],
        ],
        width: 0.008,
        delay: 0.39,
      },
    ],
    eyes: [
      { cx: 0.175, cy: 0.312, rx: 0.024, ry: 0.009, rotation: -0.2, kind: 'closed' },
      { cx: 0.278, cy: 0.272, rx: 0.03, ry: 0.011, rotation: -0.25, kind: 'open' },
    ],
  },
};

export interface BloodOverlayProps {
  /** Image the effect is painted over (used to resolve natural dimensions) */
  src: string;
  active?: boolean;
  /** Restarts emergence when it changes, and selects the matching geometry */
  triggerKey?: string;
  /** Delay before the blood begins to fall, in milliseconds */
  emergenceDelayMs?: number;
  /** width-auto matches an image rendered at natural aspect (width 100%) */
  fit?: 'cover' | 'contain' | 'width-auto';
  objectPosition?: [number, number];
  className?: string;
}

const PRESET_ORDER = [
  'pressure',
  'endurance',
  'berserk',
  'arsenal',
  'about',
  'contact',
  'projects',
  'hero',
  '404',
];

function resolvePresetKey(src: string, triggerKey: string): string {
  const haystack = `${src} ${triggerKey}`.toLowerCase();
  return PRESET_ORDER.find((key) => haystack.includes(key)) ?? 'projects';
}

const easeOutCubic = (t: number) => 1 - (1 - t) ** 3;
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const fract = (v: number) => v - Math.floor(v);
const hash = (n: number, seed: number) =>
  fract(Math.sin(n * 12.9898 + seed * 78.233) * 43758.5453);

function catmullRomPoint(points: Point[], t: number): Point {
  const n = points.length - 1;
  if (n <= 0) return points[0] ?? [0, 0];
  const scaled = clamp01(t) * n;
  const idx = Math.min(n - 1, Math.floor(scaled));
  const f = scaled - idx;

  const p0 = points[Math.max(0, idx - 1)];
  const p1 = points[idx];
  const p2 = points[Math.min(n, idx + 1)];
  const p3 = points[Math.min(n, idx + 2)];

  const f2 = f * f;
  const f3 = f2 * f;

  const x =
    0.5 *
    (2 * p1[0] +
      (-p0[0] + p2[0]) * f +
      (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * f2 +
      (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * f3);
  const y =
    0.5 *
    (2 * p1[1] +
      (-p0[1] + p2[1]) * f +
      (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * f2 +
      (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * f3);

  return [x, y];
}

let bloodTexture: HTMLCanvasElement | null = null;
function getBloodTexture(): HTMLCanvasElement | null {
  if (bloodTexture) return bloodTexture;
  const size = 160;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  const image = ctx.createImageData(size, size);
  for (let i = 0; i < size * size; i++) {
    const mottle = Math.random();
    const shade = 90 + Math.floor(Math.random() * 90);
    image.data[i * 4] = shade;
    image.data[i * 4 + 1] = 0;
    image.data[i * 4 + 2] = 0;
    image.data[i * 4 + 3] = mottle > 0.62 ? 60 : 18;
  }
  ctx.putImageData(image, 0, 0);
  bloodTexture = canvas;
  return canvas;
}

export function BloodOverlay({
  src,
  active = true,
  triggerKey = 'projects',
  emergenceDelayMs = 0,
  fit = 'cover',
  objectPosition = [0.5, 0.5],
  className = '',
}: BloodOverlayProps) {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const multiplyCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const glossCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const activeRef = useRef(active);
  const startRef = useRef<number>(performance.now());

  const presetKey = resolvePresetKey(src, triggerKey);
  const preset = PRESETS[presetKey] ?? PRESETS.projects;

  useEffect(() => {
    const prev = activeRef.current;
    activeRef.current = active;
    if (active && !prev) {
      startRef.current = performance.now();
    }
  }, [active]);

  // A new trigger starts the pour from the top again
  useEffect(() => {
    startRef.current = performance.now();
  }, [triggerKey, emergenceDelayMs]);

  useEffect(() => {
    const wrap = wrapRef.current;
    const multCanvas = multiplyCanvasRef.current;
    const glossCanvas = glossCanvasRef.current;
    if (!wrap || !multCanvas || !glossCanvas) return;

    const multCtx = multCanvas.getContext('2d');
    const glossCtx = glossCanvas.getContext('2d');
    if (!multCtx || !glossCtx) return;

    const bufCanvas = document.createElement('canvas');
    const bufCtx = bufCanvas.getContext('2d');
    const specCanvas = document.createElement('canvas');
    const specCtx = specCanvas.getContext('2d');
    if (!bufCtx || !specCtx) return;

    let imgW = preset.naturalWidth;
    let imgH = preset.naturalHeight;

    const sampledStreams = preset.streams.map((stream) => {
      const steps = 56;
      const curve: Point[] = [];
      for (let i = 0; i <= steps; i++) {
        curve.push(catmullRomPoint(stream.points, i / steps));
      }
      return { ...stream, curve };
    });

    let disposed = false;
    let rafId = 0;
    let inView = true;
    let cw = 0;
    let ch = 0;
    let dpr = 1;

    const syncSize = () => {
      const rect = wrap.getBoundingClientRect();
      if (rect.width < 4 || rect.height < 4) return;
      cw = rect.width;
      ch = rect.height;
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const pw = Math.max(1, Math.round(cw * dpr));
      const ph = Math.max(1, Math.round(ch * dpr));
      for (const canvas of [multCanvas, glossCanvas, bufCanvas, specCanvas]) {
        if (canvas.width !== pw || canvas.height !== ph) {
          canvas.width = pw;
          canvas.height = ph;
        }
      }
    };

    const drawFrame = (now: number) => {
      rafId = 0;
      if (disposed || !activeRef.current || !inView || document.hidden) return;
      if (cw < 4 || ch < 4) syncSize();
      if (cw < 4 || ch < 4) {
        rafId = requestAnimationFrame(drawFrame);
        return;
      }

      const elapsed = Math.max(
        0,
        (now - startRef.current) / 1000 - emergenceDelayMs / 1000
      );
      const emerge = clamp01(elapsed / 2.2);
      const time = elapsed;

      const scale =
        fit === 'width-auto'
          ? cw / imgW
          : fit === 'cover'
            ? Math.max(cw / imgW, ch / imgH)
            : Math.min(cw / imgW, ch / imgH);
      const renderedW = imgW * scale;
      const renderedH = imgH * scale;
      const drawX = fit === 'width-auto' ? 0 : (cw - renderedW) * objectPosition[0];
      const drawY = fit === 'width-auto' ? 0 : (ch - renderedH) * objectPosition[1];
      const minDim = Math.min(renderedW, renderedH);

      const toX = (nx: number) => drawX + nx * renderedW;
      const toY = (ny: number) => drawY + ny * renderedH;

      bufCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      bufCtx.clearRect(0, 0, cw, ch);
      specCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      specCtx.clearRect(0, 0, cw, ch);
      specCtx.lineCap = 'round';
      specCtx.lineJoin = 'round';

      if (elapsed <= 0) {
        rafId = requestAnimationFrame(drawFrame);
        return;
      }

      // 0. Conduit: one razor-thin ray drops from the top frame into the crown
      const conduitX = toX(preset.conduit.x);
      const conduitTopY = toY(0) - minDim * 0.02;
      const impactY = toY(preset.conduit.impactY);
      const dropT = clamp01((elapsed - 0.12) / 0.45);
      const tipY = conduitTopY + (impactY - conduitTopY) * dropT;
      const arrived = dropT >= 1;
      const pulse = arrived ? 0.9 + 0.1 * Math.sin(time * 2.6) : 1;

      if (dropT > 0) {
        const coreW = Math.max(1.4, Math.min(3.4, minDim * 0.0052));
        bufCtx.strokeStyle = 'rgba(214, 28, 28, 0.32)';
        bufCtx.lineWidth = coreW * 3.4;
        bufCtx.beginPath();
        bufCtx.moveTo(conduitX, conduitTopY);
        bufCtx.lineTo(conduitX, tipY);
        bufCtx.stroke();

        const rayGrad = bufCtx.createLinearGradient(0, conduitTopY, 0, impactY);
        rayGrad.addColorStop(0, '#ff2a2a');
        rayGrad.addColorStop(1, '#d61c1c');
        bufCtx.strokeStyle = rayGrad;
        bufCtx.lineWidth = coreW * 1.15;
        bufCtx.beginPath();
        bufCtx.moveTo(conduitX, conduitTopY);
        bufCtx.lineTo(conduitX, tipY);
        bufCtx.stroke();

        specCtx.save();
        specCtx.shadowColor = 'rgba(255, 30, 30, 0.9)';
        specCtx.shadowBlur = minDim * 0.035;
        specCtx.strokeStyle = `rgba(255, 42, 42, ${0.5 * pulse})`;
        specCtx.lineWidth = coreW * 4.2;
        specCtx.beginPath();
        specCtx.moveTo(conduitX, conduitTopY);
        specCtx.lineTo(conduitX, tipY);
        specCtx.stroke();
        specCtx.strokeStyle = `rgba(255, 96, 96, ${0.85 * pulse})`;
        specCtx.lineWidth = coreW;
        specCtx.beginPath();
        specCtx.moveTo(conduitX, conduitTopY);
        specCtx.lineTo(conduitX, tipY);
        specCtx.stroke();
        specCtx.restore();

        specCtx.strokeStyle = `rgba(255, 214, 214, ${0.75 * pulse})`;
        specCtx.lineWidth = Math.max(0.7, coreW * 0.38);
        specCtx.beginPath();
        specCtx.moveTo(conduitX, conduitTopY);
        specCtx.lineTo(conduitX, tipY);
        specCtx.stroke();

        if (!arrived) {
          const tipR = minDim * 0.02;
          const tipGrad = specCtx.createRadialGradient(conduitX, tipY, 0, conduitX, tipY, tipR);
          tipGrad.addColorStop(0, 'rgba(255, 120, 120, 0.85)');
          tipGrad.addColorStop(1, 'rgba(255, 42, 42, 0)');
          specCtx.fillStyle = tipGrad;
          specCtx.beginPath();
          specCtx.arc(conduitX, tipY, tipR, 0, Math.PI * 2);
          specCtx.fill();
        }
      }

      // 1. Crown curtain: viscous sheet spreading from the impact over hair,
      // forehead and cheeks, parting around the nose and mouth
      {
        const crown = preset.crown;
        const localT = clamp01((emerge - crown.delay) / Math.max(0.15, 1 - crown.delay));
        if (localT > 0.005) {
          const pEased = easeOutCubic(localT);
          const cx = toX(crown.cx);
          const topY = toY(crown.startY);
          const maxBottomY = toY(crown.endY);
          const rx = crown.rx * renderedW * (0.55 + 0.45 * Math.min(1, pEased * 1.4));
          const spanY = maxBottomY - topY;
          const segs = 72;
          const grow = Math.min(1, pEased * 1.12);

          const topPts: Point[] = [];
          const bottomPts: Point[] = [];
          const rxTop = rx * 0.27;

          bufCtx.beginPath();
          for (let i = 0; i <= segs; i++) {
            const u = i / segs;
            const px = cx + (u * 2 - 1) * rxTop;
            const arch = Math.sin(u * Math.PI);
            const py =
              topY -
              arch * (minDim * 0.014) +
              (Math.sin(u * Math.PI * 5 + crown.seed) * 0.62 +
                Math.sin(u * Math.PI * 13 + crown.seed * 2.1) * 0.38) *
                (minDim * 0.009);
            if (i === 0) bufCtx.moveTo(px, py);
            else bufCtx.lineTo(px, py);
            topPts.push([px, py]);
          }

          const widthFactor = (t: number) =>
            0.27 + 0.73 * Math.sin(Math.PI * Math.min(1, t * 0.78));
          for (let k = 1; k <= 8; k++) {
            const t = k / 8;
            const px =
              cx +
              rx * widthFactor(t) +
              (hash(k + 11, crown.seed) - 0.5) * minDim * 0.016 * Math.sin(t * Math.PI);
            const py = topY + spanY * grow * t;
            bufCtx.lineTo(px, py);
          }

          const rxBottom = rx * 0.74;
          const noseU = ((crown.noseCx ?? crown.cx) - crown.cx) / Math.max(0.001, crown.rx);
          const noseV = noseU / 0.74;
          const spanNorm = crown.endY - crown.startY;
          const centreFrac =
            spanNorm > 0.001
              ? Math.max(0.15, Math.min(1, (crown.noseStopY - crown.startY) / spanNorm))
              : 0.62;
          const noseMaskAt = (v: number) => {
            const du = Math.abs(v - noseV);
            const t = clamp01((du - 0.1) / 0.75);
            return Math.min(1.12, (centreFrac + (1 - centreFrac) * (t * t * (3 - 2 * t))) / 0.85);
          };

          for (let i = segs; i >= 0; i--) {
            const u = i / segs;
            const px =
              cx +
              (u * 2 - 1) * rxBottom +
              (hash(i * 0.7, crown.seed) - 0.5) * minDim * 0.006;
            const env = Math.pow(Math.sin(u * Math.PI), 0.34);
            const lobes =
              0.5 + 0.5 * Math.sin(u * Math.PI * crown.tongues + crown.seed + time * 0.35);
            const fine =
              0.5 +
              0.5 * Math.sin(u * Math.PI * (crown.tongues * 2.6) - time * 0.7 + crown.seed * 1.7);
            const micro = 0.5 + 0.5 * Math.sin(u * Math.PI * 17 + crown.seed * 3.1 + time * 0.2);
            const reach =
              spanY *
              grow *
              env *
              (0.66 + 0.24 * lobes + 0.1 * fine + 0.05 * micro) *
              noseMaskAt(u * 2 - 1);
            const py = topY + Math.max(minDim * 0.012, reach);
            bufCtx.lineTo(px, py);
            bottomPts.push([px, py]);
          }

          for (let k = 8; k >= 1; k--) {
            const t = k / 8;
            const px =
              cx -
              rx * widthFactor(t) +
              (hash(k + 31, crown.seed) - 0.5) * minDim * 0.016 * Math.sin(t * Math.PI);
            const py = topY + spanY * grow * t;
            bufCtx.lineTo(px, py);
          }
          bufCtx.closePath();

          const poolGrad = bufCtx.createLinearGradient(
            cx,
            topY,
            cx,
            topY + Math.max(1, spanY * grow)
          );
          poolGrad.addColorStop(0, '#9e0000');
          poolGrad.addColorStop(0.42, '#c40000');
          poolGrad.addColorStop(0.78, '#e00000');
          poolGrad.addColorStop(1, '#ff2626');
          bufCtx.fillStyle = poolGrad;
          bufCtx.fill();

          bufCtx.strokeStyle = 'rgba(80, 0, 0, 0.5)';
          bufCtx.lineWidth = Math.max(1, minDim * 0.0022);
          bufCtx.stroke();

          specCtx.strokeStyle = 'rgba(255, 140, 140, 0.36)';
          specCtx.lineWidth = Math.max(1, minDim * 0.003);
          specCtx.beginPath();
          topPts.forEach(([px, py], idx) => {
            if (idx === 0) specCtx.moveTo(px, py);
            else specCtx.lineTo(px, py);
          });
          specCtx.stroke();

          bufCtx.save();
          bufCtx.clip();
          const shadeGrad = bufCtx.createLinearGradient(cx - rx, topY, cx + rx, topY);
          shadeGrad.addColorStop(0, 'rgba(255, 70, 70, 0.22)');
          shadeGrad.addColorStop(0.4, 'rgba(255, 255, 255, 0)');
          shadeGrad.addColorStop(1, 'rgba(45, 0, 0, 0.45)');
          bufCtx.fillStyle = shadeGrad;
          bufCtx.fillRect(
            cx - rx * 1.1,
            topY - minDim * 0.05,
            rx * 2.2,
            spanY * grow + minDim * 0.1
          );

          for (let v = 0; v < 7; v++) {
            const vu = 0.12 + (0.76 * (v + 0.5)) / 7;
            const vx = cx + (vu * 2 - 1) * rx;
            const sway = v % 2 === 0 ? 1 : -1;
            bufCtx.strokeStyle = 'rgba(150, 0, 0, 0.5)';
            bufCtx.lineWidth = Math.max(1, minDim * 0.0042);
            bufCtx.beginPath();
            bufCtx.moveTo(vx + Math.sin(crown.seed + v) * rx * 0.05, topY);
            bufCtx.quadraticCurveTo(
              vx + sway * minDim * 0.016,
              topY + spanY * grow * 0.42,
              vx + Math.sin(crown.seed + v * 2.1) * rx * 0.05,
              topY + spanY * grow * (0.45 + 0.35 * hash(v + 1, crown.seed))
            );
            bufCtx.stroke();
          }

          // Ink highlights survive beneath the wet mass
          for (let g = 0; g < 30; g++) {
            const gx = cx + (hash(g + 21, crown.seed) * 2 - 1) * rx * 0.9;
            const gy = topY + spanY * grow * (0.02 + hash(g + 33, crown.seed) * 0.36);
            const glen = minDim * (0.006 + 0.022 * hash(g + 44, crown.seed));
            const lean = (hash(g + 12, crown.seed) - 0.5) * glen * 0.8;
            specCtx.strokeStyle = `rgba(255, 236, 236, ${
              0.12 + 0.22 * hash(g + 55, crown.seed)
            })`;
            specCtx.lineWidth = Math.max(0.5, minDim * 0.0016);
            specCtx.beginPath();
            specCtx.moveTo(gx, gy);
            specCtx.quadraticCurveTo(gx + lean * 0.5, gy + glen * 0.5, gx + lean, gy + glen);
            specCtx.stroke();
          }
          bufCtx.restore();

          for (let s = 0; s < 4; s++) {
            const su = 0.18 + (0.64 * (s + 0.5)) / 4;
            const sx = cx + (su * 2 - 1) * rx;
            specCtx.strokeStyle = 'rgba(255, 190, 190, 0.14)';
            specCtx.lineWidth = Math.max(1, minDim * 0.005);
            specCtx.beginPath();
            specCtx.moveTo(sx, topY + spanY * grow * 0.06);
            specCtx.quadraticCurveTo(
              sx + Math.sin(crown.seed + s) * minDim * 0.02,
              topY + spanY * grow * 0.3,
              sx + Math.cos(crown.seed + s * 1.8) * minDim * 0.014,
              topY + spanY * grow * (0.5 + 0.16 * hash(s + 2, crown.seed))
            );
            specCtx.stroke();
          }

          specCtx.strokeStyle = 'rgba(255, 135, 135, 0.5)';
          specCtx.lineWidth = Math.max(1, minDim * 0.003);
          specCtx.beginPath();
          bottomPts.forEach(([px, py], idx) => {
            if (idx === 0) specCtx.moveTo(px, py);
            else specCtx.lineTo(px, py);
          });
          specCtx.stroke();

          // Long running strands escaping the mass, each ending in a fat bead
          const strandCount = Math.max(
            5,
            Math.round((crown.rx * renderedW) / (minDim * 0.02))
          );
          for (let i = 0; i < strandCount; i++) {
            const u = (i + 0.5) / strandCount;
            const env = Math.pow(Math.sin(u * Math.PI), 0.45);
            const rnd = hash(i + 1, crown.seed);
            const rnd2 = hash(i + 4.7, crown.seed * 1.9);
            const edgeX = cx + (u * 2 - 1) * rx * (0.72 + 0.24 * rnd);
            const strandStart = topY + spanY * grow * (0.3 + 0.14 * rnd2);
            const strandLen =
              spanY *
              grow *
              env *
              (0.08 + 0.27 * rnd) *
              (1 + 0.07 * Math.sin(time * 0.7 + i * 1.9 + crown.seed)) *
              noseMaskAt(u * 2 - 1);
            const w =
              Math.max(1.6, minDim * (0.0038 + 0.0062 * rnd2)) * (0.55 + 0.45 * env);
            const wobble = (rnd - 0.5) * rx * 0.18;
            const steps = 7;
            let px = edgeX;
            let py = strandStart;
            bufCtx.strokeStyle = '#cc0000';
            for (let k = 1; k <= steps; k++) {
              const t = k / steps;
              const qx = edgeX + Math.sin(t * 2.4 + rnd * 6.28) * wobble;
              const qy = strandStart + strandLen * t;
              bufCtx.lineWidth = Math.max(1.2, w * (1 - 0.24 * t));
              bufCtx.beginPath();
              bufCtx.moveTo(px, py);
              bufCtx.lineTo(qx, qy);
              bufCtx.stroke();
              if (k % 2 === 0 || k === steps) {
                specCtx.strokeStyle = `rgba(255, 178, 178, ${0.42 - 0.2 * t})`;
                specCtx.lineWidth = Math.max(0.8, w * 0.28);
                specCtx.beginPath();
                specCtx.moveTo(px, py);
                specCtx.lineTo(qx, qy);
                specCtx.stroke();
              }
              px = qx;
              py = qy;
            }
            const beadR = w * 0.74;
            bufCtx.fillStyle = '#cc0000';
            bufCtx.beginPath();
            bufCtx.ellipse(px, py + beadR * 0.3, beadR * 0.82, beadR * 1.16, 0, 0, Math.PI * 2);
            bufCtx.fill();
            specCtx.fillStyle = 'rgba(255, 210, 210, 0.62)';
            specCtx.beginPath();
            specCtx.arc(
              px - beadR * 0.2,
              py + beadR * 0.12,
              Math.max(0.7, beadR * 0.26),
              0,
              Math.PI * 2
            );
            specCtx.fill();
          }

          for (let s = 0; s < 4; s++) {
            const su = 0.2 + (0.6 * (s + 0.5)) / 4 + (hash(s + 9, crown.seed) - 0.5) * 0.08;
            const satIndex = Math.min(
              bottomPts.length - 1,
              Math.max(0, Math.round(su * (bottomPts.length - 1)))
            );
            const base = bottomPts[bottomPts.length - 1 - satIndex];
            const dropR = Math.max(1.1, minDim * (0.0035 + 0.005 * hash(s + 3, crown.seed)));
            const dx = base[0] + (hash(s + 5, crown.seed) - 0.5) * dropR * 2.4;
            const dy = base[1] + dropR * (1.4 + hash(s + 7, crown.seed) * 2.2);
            bufCtx.fillStyle = '#cc0000';
            bufCtx.beginPath();
            bufCtx.ellipse(dx, dy, dropR * 0.78, dropR * 1.15, 0, 0, Math.PI * 2);
            bufCtx.fill();
            specCtx.fillStyle = 'rgba(255, 218, 218, 0.6)';
            specCtx.beginPath();
            specCtx.arc(dx - dropR * 0.22, dy - dropR * 0.22, Math.max(0.5, dropR * 0.28), 0, Math.PI * 2);
            specCtx.fill();
          }
        }
      }

      // 2. Crown splash: the conduit bursts into radiating spikes on impact
      {
        const splashGrow = easeOutCubic(clamp01((elapsed - 0.55) / 0.7));
        if (splashGrow > 0.01 && dropT > 0) {
          const flash = Math.exp(-Math.max(0, elapsed - 0.57) * 3);
          const glowR = minDim * 0.05 * (0.35 + 0.65 * splashGrow) * (0.6 + 0.7 * flash);
          const glowGrad = bufCtx.createRadialGradient(
            conduitX,
            impactY,
            0,
            conduitX,
            impactY,
            glowR
          );
          glowGrad.addColorStop(0, `rgba(255, 42, 42, ${0.5 * flash + 0.1})`);
          glowGrad.addColorStop(1, 'rgba(255, 42, 42, 0)');
          bufCtx.fillStyle = glowGrad;
          bufCtx.beginPath();
          bufCtx.arc(conduitX, impactY, glowR, 0, Math.PI * 2);
          bufCtx.fill();

          const spikes = 14;
          for (let k = 0; k < spikes; k++) {
            const a = hash(k + 1, 3.3) * Math.PI * 2;
            const up = Math.max(0, -Math.sin(a));
            const len =
              minDim * (0.012 + 0.042 * hash(k + 7, 5.1)) * (0.8 - 0.38 * up) * splashGrow;
            const baseW = Math.max(1.2, minDim * 0.0075 * (1 - 0.3 * hash(k, 2.2)));
            const dx = Math.cos(a);
            const dy = Math.sin(a) * 0.9;
            const tipX = conduitX + dx * len;
            const tipY2 = impactY + dy * len;
            const perpX = -dy;
            const perpY = dx;

            bufCtx.fillStyle = 'rgba(214, 28, 28, 0.95)';
            bufCtx.beginPath();
            bufCtx.moveTo(conduitX + perpX * baseW * 0.5, impactY + perpY * baseW * 0.5);
            bufCtx.lineTo(tipX, tipY2);
            bufCtx.lineTo(conduitX - perpX * baseW * 0.5, impactY - perpY * baseW * 0.5);
            bufCtx.closePath();
            bufCtx.fill();

            specCtx.fillStyle = 'rgba(255, 120, 120, 0.45)';
            specCtx.beginPath();
            specCtx.moveTo(conduitX + perpX * baseW * 0.22, impactY + perpY * baseW * 0.22);
            specCtx.lineTo(tipX, tipY2);
            specCtx.lineTo(conduitX - perpX * baseW * 0.22, impactY - perpY * baseW * 0.22);
            specCtx.closePath();
            specCtx.fill();

            if (hash(k + 4, 6.9) > 0.45) {
              const dropR = baseW * 0.55;
              const dX = conduitX + dx * len * 1.1;
              const dY = impactY + dy * len * 1.1;
              bufCtx.fillStyle = 'rgba(214, 28, 28, 0.95)';
              bufCtx.beginPath();
              bufCtx.arc(dX, dY, dropR, 0, Math.PI * 2);
              bufCtx.fill();
              specCtx.fillStyle = 'rgba(255, 190, 190, 0.7)';
              specCtx.beginPath();
              specCtx.arc(dX - dropR * 0.25, dY - dropR * 0.25, Math.max(0.6, dropR * 0.3), 0, Math.PI * 2);
              specCtx.fill();
            }
          }

          const coreR = minDim * 0.03 * (0.6 + flash);
          const coreGrad = specCtx.createRadialGradient(
            conduitX,
            impactY,
            0,
            conduitX,
            impactY,
            coreR
          );
          coreGrad.addColorStop(0, `rgba(255, 190, 190, ${0.8 * flash + 0.25})`);
          coreGrad.addColorStop(1, 'rgba(255, 42, 42, 0)');
          specCtx.fillStyle = coreGrad;
          specCtx.beginPath();
          specCtx.arc(conduitX, impactY, coreR, 0, Math.PI * 2);
          specCtx.fill();
        }
      }

      // 3. Streams: runnels and sheets following the contour paths
      for (let sIdx = 0; sIdx < sampledStreams.length; sIdx++) {
        const stream = sampledStreams[sIdx];
        const localT = clamp01(
          (emerge - stream.delay) / Math.max(0.15, 1 - stream.delay)
        );
        if (localT <= 0.005) continue;

        const flowT = easeOutCubic(localT);
        const maxIdx = Math.max(1, Math.floor(flowT * (stream.curve.length - 1)));
        const baseW = Math.max(2.2, stream.width * minDim * 1.05);
        const sourceX = toX(stream.curve[0][0]);
        const sourceY = toY(stream.curve[0][1]);

        bufCtx.fillStyle = '#cc0000';
        bufCtx.beginPath();
        bufCtx.ellipse(
          sourceX,
          sourceY - baseW * 0.12,
          baseW * 1.15,
          baseW * 0.95,
          0,
          0,
          Math.PI * 2
        );
        bufCtx.fill();

        for (let i = 0; i < maxIdx; i++) {
          const pA = stream.curve[i];
          const pB = stream.curve[i + 1];
          const frac = i / (stream.curve.length - 1);
          const wave =
            0.85 +
            0.16 * Math.sin(frac * 13 - time * 2.6 + sIdx * 1.9) +
            0.1 * Math.cos(frac * 27 + sIdx * 2.7);
          const taper = 1 - 0.28 * frac;
          const spread = stream.heavy ? 1.25 : 0.96;
          const segW = Math.max(1.7, baseW * spread * wave * taper);

          let x1 = toX(pA[0]);
          let y1 = toY(pA[1]);
          let x2 = toX(pB[0]);
          let y2 = toY(pB[1]);

          const dx0 = x2 - x1;
          const dy0 = y2 - y1;
          const segLen = Math.hypot(dx0, dy0) || 1;
          const nx = -dy0 / segLen;
          const ny = dx0 / segLen;
          const wob =
            Math.sin(frac * 10 + time * 0.75 + sIdx * 2.3) * baseW * 0.3 +
            Math.sin(frac * 24 - time * 1.5 + sIdx * 1.1) * baseW * 0.12;
          x1 += nx * wob;
          y1 += ny * wob;
          x2 += nx * wob;
          y2 += ny * wob;

          bufCtx.strokeStyle = '#cc0000';
          bufCtx.lineWidth = segW;
          bufCtx.beginPath();
          bufCtx.moveTo(x1, y1);
          bufCtx.lineTo(x2, y2);
          bufCtx.stroke();

          bufCtx.strokeStyle = 'rgba(82, 0, 0, 0.5)';
          bufCtx.lineWidth = Math.max(1, segW * 0.42);
          bufCtx.beginPath();
          bufCtx.moveTo(x1 + segW * 0.22, y1 + segW * 0.1);
          bufCtx.lineTo(x2 + segW * 0.22, y2 + segW * 0.1);
          bufCtx.stroke();

          bufCtx.strokeStyle = 'rgba(255, 74, 74, 0.72)';
          bufCtx.lineWidth = Math.max(1, segW * 0.24);
          bufCtx.beginPath();
          bufCtx.moveTo(x1 - segW * 0.2, y1 - segW * 0.06);
          bufCtx.lineTo(x2 - segW * 0.2, y2 - segW * 0.06);
          bufCtx.stroke();

          specCtx.strokeStyle =
            frac < 0.3 ? 'rgba(255, 236, 236, 0.55)' : 'rgba(255, 150, 150, 0.38)';
          specCtx.lineWidth = Math.max(0.9, segW * 0.2);
          specCtx.beginPath();
          specCtx.moveTo(x1 - segW * 0.24, y1 - segW * 0.08);
          specCtx.lineTo(x2 - segW * 0.24, y2 - segW * 0.08);
          specCtx.stroke();
        }

        const tipPt = stream.curve[maxIdx];
        const tipX = toX(tipPt[0]);
        const tipY = toY(tipPt[1]);
        const beadR = baseW * 0.55;
        bufCtx.fillStyle = '#cc0000';
        bufCtx.beginPath();
        bufCtx.ellipse(tipX, tipY, beadR * 0.82, beadR * 1.2, 0, 0, Math.PI * 2);
        bufCtx.fill();
        specCtx.fillStyle = 'rgba(255, 224, 224, 0.72)';
        specCtx.beginPath();
        specCtx.arc(tipX - beadR * 0.2, tipY - beadR * 0.2, Math.max(0.7, beadR * 0.26), 0, Math.PI * 2);
        specCtx.fill();

        if (localT >= 0.95) {
          const dropPhase = (time * 0.52 + sIdx * 0.37) % 1;
          const dropIdx = Math.min(
            stream.curve.length - 1,
            Math.floor(dropPhase * (stream.curve.length - 1))
          );
          const dp = stream.curve[dropIdx];
          const dx = toX(dp[0]);
          const dy = toY(dp[1]);
          const dr = baseW * 0.6 * (1 - dropPhase * 0.3);
          bufCtx.beginPath();
          bufCtx.ellipse(dx, dy, dr * 0.8, dr * 1.3, 0, 0, Math.PI * 2);
          bufCtx.fill();
          specCtx.fillStyle = 'rgba(255, 238, 238, 0.84)';
          specCtx.beginPath();
          specCtx.arc(dx - dr * 0.18, dy - dr * 0.22, Math.max(0.8, dr * 0.3), 0, Math.PI * 2);
          specCtx.fill();
        }
      }

      // 4. Eye windows punched clean through the blood
      if (preset.eyes.length > 0) {
        bufCtx.save();
        bufCtx.globalCompositeOperation = 'destination-out';
        for (const eye of preset.eyes) {
          const ex = toX(eye.cx);
          const ey = toY(eye.cy);
          const erx = eye.rx * renderedW;
          const ery = eye.ry * renderedH;
          const maxR = Math.max(erx, ery);

          bufCtx.save();
          bufCtx.translate(ex, ey);
          if (eye.rotation) bufCtx.rotate(eye.rotation);
          bufCtx.scale(erx / maxR, ery / maxR);

          const grad = bufCtx.createRadialGradient(0, 0, maxR * 0.52, 0, 0, maxR);
          grad.addColorStop(0, 'rgba(0, 0, 0, 1)');
          grad.addColorStop(0.75, 'rgba(0, 0, 0, 0.95)');
          grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
          bufCtx.fillStyle = grad;
          bufCtx.beginPath();
          bufCtx.arc(0, 0, maxR, 0, Math.PI * 2);
          bufCtx.fill();
          bufCtx.restore();
        }
        bufCtx.restore();
      }

      const rimT = clamp01((elapsed - 0.85) / 0.6);
      for (const eye of preset.eyes) {
        if (rimT <= 0.01) break;
        const ex = toX(eye.cx);
        const ey = toY(eye.cy);
        bufCtx.strokeStyle = `rgba(175, 0, 0, ${0.5 * rimT})`;
        bufCtx.lineWidth = Math.max(1, minDim * 0.003);
        bufCtx.beginPath();
        bufCtx.ellipse(
          ex,
          ey,
          eye.rx * renderedW * 1.1,
          eye.ry * renderedH * 1.1,
          eye.rotation ?? 0,
          0,
          Math.PI * 2
        );
        bufCtx.stroke();

        specCtx.strokeStyle = `rgba(255, 205, 205, ${0.55 * rimT})`;
        specCtx.lineWidth = Math.max(1, minDim * 0.0026);
        specCtx.beginPath();
        specCtx.ellipse(
          ex,
          ey,
          eye.rx * renderedW * 1.16,
          eye.ry * renderedH * 1.16,
          eye.rotation ?? 0,
          0,
          Math.PI * 2
        );
        specCtx.stroke();
      }

      // 5. Coagulated mottling so the sheet reads as liquid, not flat paint
      const texture = getBloodTexture();
      if (texture) {
        const pattern = bufCtx.createPattern(texture, 'repeat');
        if (pattern) {
          bufCtx.save();
          bufCtx.globalCompositeOperation = 'source-atop';
          bufCtx.globalAlpha = 0.55;
          bufCtx.fillStyle = pattern;
          bufCtx.fillRect(0, 0, cw, ch);
          bufCtx.restore();
        }
      }

      // 6. Clip specular highlights to the blood mask so they never touch eyes
      specCtx.save();
      specCtx.globalCompositeOperation = 'destination-in';
      specCtx.setTransform(1, 0, 0, 1, 0, 0);
      specCtx.drawImage(bufCanvas, 0, 0);
      specCtx.restore();

      // 7. Multiply stains white & grey surfaces crimson, preserving ink lines
      multCtx.setTransform(1, 0, 0, 1, 0, 0);
      multCtx.clearRect(0, 0, multCanvas.width, multCanvas.height);
      multCtx.drawImage(bufCanvas, 0, 0);

      // 8. Gloss lift for dark hair and armour + wet specular streaks
      glossCtx.setTransform(1, 0, 0, 1, 0, 0);
      glossCtx.clearRect(0, 0, glossCanvas.width, glossCanvas.height);
      glossCtx.globalAlpha = 0.32;
      glossCtx.drawImage(bufCanvas, 0, 0);
      glossCtx.globalAlpha = 0.88;
      glossCtx.drawImage(specCanvas, 0, 0);

      // 9. Luminous eyes drawn after the clip so the glow survives the windows
      const eyeGlowT = clamp01((elapsed - 0.95) / 0.85);
      if (eyeGlowT > 0.01) {
        for (const eye of preset.eyes) {
          const kind = eye.kind ?? 'open';
          if (kind === 'closed') continue;
          const ex = toX(eye.cx);
          const ey = toY(eye.cy);
          const erx = eye.rx * renderedW;
          const ery = eye.ry * renderedH;
          const maxR = Math.max(erx, ery);
          const glowPulse = 0.9 + 0.1 * Math.sin(time * 2.3 + eye.cx * 21 + eye.cy * 13);
          const ga = eyeGlowT * glowPulse;

          glossCtx.save();
          glossCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
          glossCtx.translate(ex, ey);
          if (eye.rotation) glossCtx.rotate(eye.rotation);

          const halo = glossCtx.createRadialGradient(0, 0, 0, 0, 0, maxR * 1.9);
          halo.addColorStop(0, `rgba(255, 36, 36, ${0.5 * ga})`);
          halo.addColorStop(1, 'rgba(255, 36, 36, 0)');
          glossCtx.fillStyle = halo;
          glossCtx.beginPath();
          glossCtx.arc(0, 0, maxR * 1.9, 0, Math.PI * 2);
          glossCtx.fill();

          glossCtx.beginPath();
          glossCtx.ellipse(0, 0, erx, ery, 0, 0, Math.PI * 2);
          glossCtx.clip();

          if (kind === 'slit') {
            const sg = glossCtx.createLinearGradient(-erx, 0, erx, 0);
            sg.addColorStop(0, 'rgba(160, 4, 4, 0.05)');
            sg.addColorStop(0.5, `rgba(255, 44, 32, ${0.95 * ga})`);
            sg.addColorStop(1, 'rgba(160, 4, 4, 0.05)');
            glossCtx.fillStyle = sg;
            glossCtx.fillRect(-erx, -ery, erx * 2, ery * 2);
            glossCtx.fillStyle = `rgba(255, 190, 180, ${0.8 * ga})`;
            glossCtx.beginPath();
            glossCtx.ellipse(0, 0, erx * 0.55, ery * 0.3, 0, 0, Math.PI * 2);
            glossCtx.fill();
          } else {
            const sc = glossCtx.createRadialGradient(0, 0, 0, 0, 0, maxR);
            sc.addColorStop(0, `rgba(255, 246, 244, ${0.95 * ga})`);
            sc.addColorStop(0.7, `rgba(255, 214, 208, ${0.85 * ga})`);
            sc.addColorStop(1, `rgba(230, 60, 52, ${0.7 * ga})`);
            glossCtx.fillStyle = sc;
            glossCtx.beginPath();
            glossCtx.ellipse(0, 0, erx, ery, 0, 0, Math.PI * 2);
            glossCtx.fill();

            const ix = (eye.pupilDx ?? 0) * erx;
            const iy = (eye.pupilDy ?? 0) * ery;
            const ir = Math.max(1.2, ery * 1.12);
            const ig = glossCtx.createRadialGradient(ix, iy, 0, ix, iy, ir);
            ig.addColorStop(0, `rgba(255, 150, 130, ${ga})`);
            ig.addColorStop(0.35, `rgba(255, 42, 32, ${ga})`);
            ig.addColorStop(0.8, `rgba(190, 8, 8, ${ga})`);
            ig.addColorStop(1, `rgba(110, 0, 0, ${ga})`);
            glossCtx.fillStyle = ig;
            glossCtx.beginPath();
            glossCtx.arc(ix, iy, ir, 0, Math.PI * 2);
            glossCtx.fill();

            glossCtx.fillStyle = `rgba(255, 64, 48, ${ga})`;
            glossCtx.beginPath();
            glossCtx.arc(ix, iy, Math.max(0.8, ery * 0.5), 0, Math.PI * 2);
            glossCtx.fill();

            glossCtx.fillStyle = `rgba(255, 255, 255, ${0.95 * ga})`;
            glossCtx.beginPath();
            glossCtx.arc(ix - ir * 0.32, iy - ir * 0.36, Math.max(0.7, ery * 0.3), 0, Math.PI * 2);
            glossCtx.fill();
            glossCtx.beginPath();
            glossCtx.arc(ix + ir * 0.3, iy + ir * 0.34, Math.max(0.5, ery * 0.14), 0, Math.PI * 2);
            glossCtx.fill();
          }
          glossCtx.restore();
        }
      }

      rafId = requestAnimationFrame(drawFrame);
    };

    const startIfActive = () => {
      if (!disposed && activeRef.current && inView && !document.hidden && !rafId) {
        rafId = requestAnimationFrame(drawFrame);
      }
    };

    const resizeObserver = new ResizeObserver(() => {
      syncSize();
      startIfActive();
    });
    resizeObserver.observe(wrap);

    const intersectionObserver = new IntersectionObserver(
      ([entry]) => {
        const wasInView = inView;
        inView = entry?.isIntersecting ?? true;
        if (inView && !wasInView && activeRef.current) {
          startRef.current = performance.now();
        }
        startIfActive();
      },
      { threshold: 0.05 }
    );
    intersectionObserver.observe(wrap);

    const onVisibility = () => startIfActive();
    document.addEventListener('visibilitychange', onVisibility);

    const image = new Image();
    image.onload = () => {
      if (image.naturalWidth && image.naturalHeight) {
        imgW = image.naturalWidth;
        imgH = image.naturalHeight;
        syncSize();
        startIfActive();
      }
    };
    image.src = src;

    syncSize();
    startIfActive();

    return () => {
      disposed = true;
      if (rafId) cancelAnimationFrame(rafId);
      image.onload = null;
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [
    src,
    presetKey,
    triggerKey,
    emergenceDelayMs,
    fit,
    objectPosition[0],
    objectPosition[1],
    active,
  ]);

  return (
    <div
      ref={wrapRef}
      className={`blood-overlay-wrap ${active ? 'is-active' : ''} ${className}`}
      aria-hidden="true"
    >
      <canvas ref={multiplyCanvasRef} className="blood-canvas-multiply" />
      <canvas ref={glossCanvasRef} className="blood-canvas-gloss" />
    </div>
  );
}
