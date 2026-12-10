export interface EyeMask {
  x: number;
  y: number;
  rx: number;
  ry: number;
  glow?: boolean;
}

export interface BloodPanelConfig {
  /** Normalized X (0..1) on the source image where the vertical conduit lands */
  conduitX: number;
  /** Normalized Y (0..1) on the source image at the crown of the character's head */
  impactY: number;
  /** Horizontal spread width (0..1) of the downward blood rivulets */
  spread: number;
  /** Number of viscous streams */
  streamCount: number;
  /** Protected eye regions that remain completely uncovered by blood */
  eyeMasks: EyeMask[];
}

export const BLOOD_PANEL_CONFIGS: Record<string, BloodPanelConfig> = {
  'hero-eclipse.webp': {
    conduitX: 0.5,
    impactY: 0.54,
    spread: 0.24,
    streamCount: 16,
    eyeMasks: [
      { x: 0.462, y: 0.688, rx: 0.032, ry: 0.02, glow: false },
      { x: 0.538, y: 0.688, rx: 0.032, ry: 0.02, glow: true },
    ],
  },
  'panel-projects.webp': {
    conduitX: 0.655,
    impactY: 0.145,
    spread: 0.25,
    streamCount: 16,
    eyeMasks: [{ x: 0.602, y: 0.212, rx: 0.042, ry: 0.024, glow: true }],
  },
  'panel-contact.webp': {
    conduitX: 0.495,
    impactY: 0.175,
    spread: 0.48,
    streamCount: 20,
    eyeMasks: [
      { x: 0.36, y: 0.448, rx: 0.085, ry: 0.038, glow: false },
      { x: 0.632, y: 0.442, rx: 0.085, ry: 0.038, glow: true },
    ],
  },
  'panel-about.webp': {
    conduitX: 0.42,
    impactY: 0.145,
    spread: 0.46,
    streamCount: 18,
    eyeMasks: [
      { x: 0.255, y: 0.442, rx: 0.065, ry: 0.032, glow: false },
      { x: 0.432, y: 0.412, rx: 0.075, ry: 0.032, glow: true },
    ],
  },
  'panel-pressure.webp': {
    conduitX: 0.5,
    impactY: 0.16,
    spread: 0.48,
    streamCount: 20,
    eyeMasks: [
      { x: 0.352, y: 0.462, rx: 0.09, ry: 0.042, glow: false },
      { x: 0.642, y: 0.452, rx: 0.09, ry: 0.042, glow: true },
    ],
  },
  'panel-berserk.webp': {
    conduitX: 0.395,
    impactY: 0.33,
    spread: 0.34,
    streamCount: 16,
    eyeMasks: [{ x: 0.42, y: 0.442, rx: 0.058, ry: 0.026, glow: true }],
  },
  'panel-endurance.webp': {
    conduitX: 0.832,
    impactY: 0.215,
    spread: 0.36,
    streamCount: 16,
    eyeMasks: [{ x: 0.772, y: 0.362, rx: 0.042, ry: 0.022, glow: true }],
  },
  'panel-404.webp': {
    conduitX: 0.262,
    impactY: 0.115,
    spread: 0.36,
    streamCount: 18,
    eyeMasks: [{ x: 0.282, y: 0.242, rx: 0.055, ry: 0.032, glow: true }],
  },
  'panel-arsenal.webp': {
    conduitX: 0.31,
    impactY: 0.135,
    spread: 0.42,
    streamCount: 18,
    eyeMasks: [
      { x: 0.282, y: 0.352, rx: 0.06, ry: 0.032, glow: true },
      { x: 0.452, y: 0.242, rx: 0.06, ry: 0.032, glow: true },
    ],
  },
};

export function getBloodConfigForSrc(src: string): BloodPanelConfig {
  const filename = src.split('/').pop()?.split('?')[0] ?? '';
  return (
    BLOOD_PANEL_CONFIGS[filename] ?? {
      conduitX: 0.5,
      impactY: 0.18,
      spread: 0.45,
      streamCount: 18,
      eyeMasks: [{ x: 0.62, y: 0.44, rx: 0.08, ry: 0.036, glow: true }],
    }
  );
}

export interface RenderedImageBounds {
  drawX: number;
  drawY: number;
  drawW: number;
  drawH: number;
}

/**
 * Computes exact rendered image bounds inside a container for `object-fit: cover`
 * (or natural 1:1 width/height when `fit === 'contain-width'`).
 */
export function computeRenderedImageBounds(
  containerW: number,
  containerH: number,
  naturalW: number,
  naturalH: number,
  objectPosX = 0.5,
  objectPosY = 0.2,
  fit: 'cover' | 'width-auto' = 'cover'
): RenderedImageBounds {
  if (!naturalW || !naturalH || !containerW || !containerH) {
    return { drawX: 0, drawY: 0, drawW: containerW, drawH: containerH };
  }

  if (fit === 'width-auto') {
    const drawW = containerW;
    const drawH = (naturalH / naturalW) * containerW;
    return { drawX: 0, drawY: 0, drawW, drawH };
  }

  const scale = Math.max(containerW / naturalW, containerH / naturalH);
  const drawW = naturalW * scale;
  const drawH = naturalH * scale;
  const drawX = (containerW - drawW) * objectPosX;
  const drawY = (containerH - drawH) * objectPosY;

  return { drawX, drawY, drawW, drawH };
}