/**
 * Shared description of the hero's 3D brand symbol scene.
 *
 * One source of truth for both renderers:
 *   - the CSS/SVG badge (projected at build time, see ./projection.ts), and
 *   - the WebGL badge (./scene.ts, loaded only on capable devices),
 * so the canvas can crossfade over the SVG in exactly the same pose.
 *
 * World units: the badge disc has radius 1 (= 71 units of the logo's 142×142
 * badge space). Y points up, Z points towards the viewer (three.js convention).
 */
import { BADGE_AN_POINTS, BADGE_TRIANGLE_POINTS, BRAND } from '@/components/brand/geometry';

export type Vec2 = [number, number];
export type Vec3 = [number, number, number];

/** Logo badge points ("x,y x,y …", 142 space, y down) → world units (centred, y up). */
export function badgePoints(points: string): Vec2[] {
  return points
    .trim()
    .split(/\s+/)
    .map((pair) => {
      const [x, y] = pair.split(',').map(Number);
      return [(x - 71) / 71, (71 - y) / 71] as Vec2;
    });
}

export const AN_SHAPE: Vec2[] = badgePoints(BADGE_AN_POINTS);
export const TRIANGLE_SHAPE: Vec2[] = badgePoints(BADGE_TRIANGLE_POINTS);

/**
 * Resting pose of the badge (radians, Euler XYZ as in three.js).
 * The face turns a little towards the headline (left) and is seen from
 * slightly above, so the coin's edge reads on the right and top.
 */
export const POSE = { rx: 0.12, ry: -0.36 } as const;

/** Thickness of each part, in world units. Front faces sit at z = 0 (disc) and above. */
export const DEPTH = {
  /** Disc runs from z = -disc to z = 0. */
  disc: 12 / 71,
  /** The AN stands proud of the disc face. */
  an: 5 / 71,
  /** The triangle sits a little lower than the letters. */
  triangle: 3.5 / 71,
} as const;

/**
 * Lighting for the SIDES only. Front faces always keep the exact flat brand
 * colours (unlit), so the logo is never recoloured.
 * Directions are in view space and point from the surface towards the light.
 * Intensities are "albedo multipliers" (three.js values are these × π).
 */
export const LIGHTS = {
  ambient: 0.36,
  key: { dir: [-0.55, 0.78, 0.62] as Vec3, color: BRAND.ivory, intensity: 0.7 },
  warm: { dir: [0.92, 0.28, 0.5] as Vec3, color: BRAND.saffron, intensity: 0.62 },
} as const;

/** Albedo of shaded side faces. */
export const SIDE_ALBEDO = {
  saffron: BRAND.saffron,
  charcoal: '#4a4d57', // lit edge of the charcoal letters
  purple: BRAND.purple,
  slab: '#3a3d47',
} as const;

/** Flat colours of front faces. */
export const FRONT = {
  saffron: BRAND.saffron,
  charcoal: BRAND.charcoal,
  purple: BRAND.purple,
  slab: '#252831', // raised charcoal surface (derived tone, tokens.css --c-charcoal-3)
} as const;

export type Finish = keyof typeof FRONT;

/** The visual box is a square of ±VIEW_HALF world units around the badge centre. */
export const VIEW_HALF = 1.72;

/** Camera distance (world units) used by WebGL and by the SVG's perspective correction. */
export const CAMERA_D = 16;

/** Perspective factor for a point at depth z, matching the WebGL camera. */
export const perspective = (z: number) => CAMERA_D / (CAMERA_D - z);

/* ---- Floating brand elements ------------------------------------------- */

export type FloaterShape = 'ring' | 'triangle' | 'slope';

export interface Floater {
  id: string;
  shape: FloaterShape;
  finish: Finish;
  /** Centre position (world units). */
  pos: Vec3;
  /** Fixed tilt (Euler XYZ, radians). Floaters tilt, they never spin. */
  rot: Vec3;
  /** Outer radius (ring), height (triangle) or width (slope). */
  size: number;
  depth: number;
  /** Gentle bob: amplitude (world units), period (s), phase (0–1). */
  bob: { amp: number; period: number; phase: number };
}

/** The O of the wordmark: inner radius / outer radius (33 / 51). */
export const RING_INNER = 33 / 51;
/** tan(32°): the slope of the A. */
export const SLOPE_RATIO = 0.6249;

export const FLOATERS: Floater[] = [
  {
    id: 'ring',
    shape: 'ring',
    finish: 'saffron',
    pos: [-1.3, 1.1, -0.45],
    rot: [0.55, 0.62, 0],
    size: 0.29,
    depth: 0.085,
    bob: { amp: 0.045, period: 7.6, phase: 0.1 },
  },
  {
    id: 'slab',
    shape: 'slope',
    finish: 'slab',
    pos: [1.2, 1.3, -0.9],
    rot: [0.18, -0.55, 0],
    size: 0.86,
    depth: 0.07,
    bob: { amp: 0.035, period: 9.2, phase: 0.55 },
  },
  {
    id: 'triangle',
    shape: 'triangle',
    finish: 'purple',
    pos: [1.36, -0.86, 0.38],
    rot: [0.28, -0.7, 0.18],
    size: 0.36,
    depth: 0.075,
    bob: { amp: 0.05, period: 6.8, phase: 0.3 },
  },
  {
    id: 'triangle-small',
    shape: 'triangle',
    finish: 'purple',
    pos: [-1.42, -0.42, -0.8],
    rot: [-0.2, 0.72, -0.26],
    size: 0.17,
    depth: 0.045,
    bob: { amp: 0.04, period: 8.4, phase: 0.75 },
  },
  {
    id: 'slab-saffron',
    shape: 'slope',
    finish: 'saffron',
    pos: [-1.02, -1.3, 0.12],
    rot: [0.34, 0.46, 0],
    size: 0.46,
    depth: 0.05,
    bob: { amp: 0.03, period: 7.9, phase: 0.9 },
  },
];

/** Fine muted-gold detail: a hairline sun ring behind the badge and a level line below it. */
export const HALO = { radius: 1.42, z: -0.7 } as const;
export const LEVEL = { y: -1.24, half: 1.2, z: 0 } as const;

/** A few gold motes (x, y, z, size px) for the CSS version; WebGL adds more. */
export const MOTES: Array<[number, number, number, number]> = [
  [-0.62, 1.42, -0.6, 3],
  [0.42, 1.55, -1.1, 2],
  [1.55, 0.35, -0.4, 2.5],
  [1.05, -1.45, -0.9, 2],
  [-1.6, 0.42, -1.0, 2],
  [-0.4, -1.52, 0.2, 2.5],
  [0.18, 1.18, 0.3, 2],
];

/* ---- Shapes in object space (centred) ---------------------------------- */

export function circle(r: number, segments = 96): Vec2[] {
  const pts: Vec2[] = [];
  for (let i = 0; i < segments; i++) {
    const a = (i / segments) * Math.PI * 2;
    pts.push([Math.cos(a) * r, Math.sin(a) * r]);
  }
  return pts;
}

/** Contours of a floater: first the outline, then holes. */
export function floaterContours(f: Floater): Vec2[][] {
  if (f.shape === 'ring') {
    return [circle(f.size, 64), circle(f.size * RING_INNER, 48).reverse()];
  }
  if (f.shape === 'triangle') {
    // The brand triangle: a right triangle, upright on the right (17.13 × 27.62).
    const h = f.size;
    const w = h * (17.13 / 27.62);
    // Centroid at the origin.
    const cx = (2 * w) / 3;
    const cy = h / 3;
    return [
      [
        [0 - cx, 0 - cy],
        [w - cx, 0 - cy],
        [w - cx, h - cy],
      ],
    ];
  }
  // Slope: a level slab whose left end is cut at the A's angle (~32° from upright).
  const w = f.size;
  const h = w * 0.34;
  const run = h * SLOPE_RATIO;
  return [
    [
      [-w / 2, -h / 2],
      [w / 2, -h / 2],
      [w / 2, h / 2],
      [-w / 2 + run, h / 2],
    ],
  ];
}

/* ---- Intro timeline (seconds from first paint) -------------------------- */
/** Guidelines p.11: point of light → the sun opens → AN rises, triangle lands → the name settles. */
export const INTRO = {
  spark: 0.15,
  disc: 0.5,
  letters: 1.05,
  triangle: 1.5,
  /** Badge finished; it then holds still for at least a second. */
  badgeDone: 2.1,
  wordmark: 1.75,
  life: 3.4,
} as const;
