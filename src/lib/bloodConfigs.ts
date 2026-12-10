export type BloodImageKey =
  | 'hero'
  | 'projects'
  | 'arsenal'
  | 'about'
  | 'contact'
  | 'pressure'
  | 'endurance'
  | 'berserk'
  | '404';

export interface BloodSceneConfig {
  naturalWidth: number;
  naturalHeight: number;
  /**
   * Normalized [0..1] impact point where the vertical red beam strikes the head.
   * `x` must sit on the beam that is painted into the artwork itself, so the
   * reveal strip uncovers that beam as it falls instead of an empty patch of
   * canvas beside it.
   */
  conduit: { x: number; impactY: number };
}

export const BLOOD_CONFIGS: Record<BloodImageKey, BloodSceneConfig> = {
  hero: {
    naturalWidth: 2400,
    naturalHeight: 1350,
    conduit: { x: 0.497, impactY: 0.495 },
  },
  projects: {
    naturalWidth: 1820,
    naturalHeight: 1820,
    conduit: { x: 0.648, impactY: 0.1 },
  },
  arsenal: {
    naturalWidth: 1720,
    naturalHeight: 2592,
    conduit: { x: 0.396, impactY: 0.285 },
  },
  about: {
    naturalWidth: 1810,
    naturalHeight: 2095,
    conduit: { x: 0.434, impactY: 0.075 },
  },
  contact: {
    naturalWidth: 1500,
    naturalHeight: 1500,
    conduit: { x: 0.4975, impactY: 0.06 },
  },
  pressure: {
    naturalWidth: 2340,
    naturalHeight: 2110,
    conduit: { x: 0.307, impactY: 0.045 },
  },
  endurance: {
    naturalWidth: 1840,
    naturalHeight: 2602,
    conduit: { x: 0.832, impactY: 0.185 },
  },
  berserk: {
    naturalWidth: 2048,
    naturalHeight: 2048,
    conduit: { x: 0.482, impactY: 0.07 },
  },
  '404': {
    naturalWidth: 2150,
    naturalHeight: 1600,
    conduit: { x: 0.2595, impactY: 0.065 },
  },
};
