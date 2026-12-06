/**
 * Build-time projection of extruded brand shapes into flat SVG faces.
 *
 * The CSS/SVG badge is an exact orthographic projection of the same solids the
 * WebGL scene renders: front faces keep the flat brand colour, side faces are
 * Lambert-shaded with the same lights. Used in Astro frontmatter only, so it
 * adds nothing to the client bundle.
 */
import { LIGHTS, perspective, type Vec2, type Vec3 } from './pose';

export type M3 = [number, number, number, number, number, number, number, number, number];

/** Rotation matrix for Euler angles in XYZ order (three.js default): R = Rx·Ry·Rz. */
export function eulerXYZ([x, y, z]: Vec3): M3 {
  const cx = Math.cos(x);
  const sx = Math.sin(x);
  const cy = Math.cos(y);
  const sy = Math.sin(y);
  const cz = Math.cos(z);
  const sz = Math.sin(z);
  return [
    cy * cz,
    -cy * sz,
    sy,
    cx * sz + sx * sy * cz,
    cx * cz - sx * sy * sz,
    -sx * cy,
    sx * sz - cx * sy * cz,
    sx * cz + cx * sy * sz,
    cx * cy,
  ];
}

export function apply(m: M3, [x, y, z]: Vec3): Vec3 {
  return [m[0] * x + m[1] * y + m[2] * z, m[3] * x + m[4] * y + m[5] * z, m[6] * x + m[7] * y + m[8] * z];
}

const normalize = ([x, y, z]: Vec3): Vec3 => {
  const l = Math.hypot(x, y, z) || 1;
  return [x / l, y / l, z / l];
};

/* ---- Colour (linear-light Lambert, like three.js) ---------------------- */

const toLinear = (c: number) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const toSrgb = (c: number) => (c <= 0.0031308 ? c * 12.92 : 1.055 * c ** (1 / 2.4) - 0.055);

function hexToLinear(hex: string): Vec3 {
  const n = parseInt(hex.slice(1), 16);
  return [toLinear(((n >> 16) & 255) / 255), toLinear(((n >> 8) & 255) / 255), toLinear((n & 255) / 255)];
}

function linearToHex([r, g, b]: Vec3): string {
  const c = (v: number) =>
    Math.round(Math.min(1, Math.max(0, toSrgb(v))) * 255)
      .toString(16)
      .padStart(2, '0');
  return `#${c(r)}${c(g)}${c(b)}`;
}

const KEY_DIR = normalize(LIGHTS.key.dir);
const WARM_DIR = normalize(LIGHTS.warm.dir);
const KEY_COL = hexToLinear(LIGHTS.key.color);
const WARM_COL = hexToLinear(LIGHTS.warm.color);

/** Shade an albedo for a view-space normal. */
export function lambert(albedo: string, n: Vec3): string {
  const a = hexToLinear(albedo);
  const k = Math.max(0, n[0] * KEY_DIR[0] + n[1] * KEY_DIR[1] + n[2] * KEY_DIR[2]) * LIGHTS.key.intensity;
  const w = Math.max(0, n[0] * WARM_DIR[0] + n[1] * WARM_DIR[1] + n[2] * WARM_DIR[2]) * LIGHTS.warm.intensity;
  const light: Vec3 = [
    LIGHTS.ambient + KEY_COL[0] * k + WARM_COL[0] * w,
    LIGHTS.ambient + KEY_COL[1] * k + WARM_COL[1] * w,
    LIGHTS.ambient + KEY_COL[2] * k + WARM_COL[2] * w,
  ];
  return linearToHex([a[0] * light[0], a[1] * light[1], a[2] * light[2]]);
}

/* ---- Prism projection --------------------------------------------------- */

export interface Face {
  d: string;
  fill: string;
  /** Faces with a seam-hiding stroke (adjacent side quads). */
  seam?: boolean;
}

export interface Placement {
  /** Rotation of the solid. */
  R: M3;
  /** Position of the solid's origin (world units). */
  t: Vec3;
  /** SVG units per world unit. */
  scale: number;
}

function signedArea(pts: Vec2[]) {
  let a = 0;
  for (let i = 0; i < pts.length; i++) {
    const [x1, y1] = pts[i];
    const [x2, y2] = pts[(i + 1) % pts.length];
    a += x1 * y2 - x2 * y1;
  }
  return a / 2;
}

const fmt = (v: number) => {
  const r = Math.round(v * 100) / 100;
  return Object.is(r, -0) ? '0' : String(r);
};

/**
 * Project a world point to SVG coordinates (y down), seen by the same camera
 * as the WebGL scene (on axis through the badge centre, CAMERA_D away).
 */
function toSvg(p: Vec3, { scale }: Placement): Vec2 {
  const f = perspective(p[2]) * scale;
  return [p[0] * f, -p[1] * f];
}

/** Project a single world point (exported for details such as motes and lines). */
export function projectPoint(p: Vec3, scale: number): Vec2 {
  const f = perspective(p[2]) * scale;
  return [p[0] * f, -p[1] * f];
}

function place(p: Vec3, pl: Placement): Vec3 {
  const r = apply(pl.R, p);
  return [r[0] + pl.t[0], r[1] + pl.t[1], r[2] + pl.t[2]];
}

function pathOf(pts: Vec2[]) {
  return `M${pts.map(([x, y]) => `${fmt(x)} ${fmt(y)}`).join('L')}Z`;
}

/**
 * Faces of a prism (contours extruded from z0 to z1), back to front.
 * `contours[0]` is the outline, the rest are holes.
 */
export function prismFaces(
  contours: Vec2[][],
  z0: number,
  z1: number,
  pl: Placement,
  frontFill: string,
  sideAlbedo: string,
): Face[] {
  // Orient: outline counter-clockwise, holes clockwise, so the outward normal
  // of every edge (a → b) is (dy, -dx).
  const oriented = contours.map((c, i) => {
    const ccw = signedArea(c) > 0;
    return (i === 0) === ccw ? c : [...c].reverse();
  });

  const sides: Array<{ face: Face; depth: number }> = [];
  for (const contour of oriented) {
    for (let i = 0; i < contour.length; i++) {
      const a = contour[i];
      const b = contour[(i + 1) % contour.length];
      const nObj = normalize([b[1] - a[1], -(b[0] - a[0]), 0]);
      const n = apply(pl.R, nObj);
      if (n[2] <= 1e-4) continue; // faces away from the viewer
      const quad = [
        place([a[0], a[1], z0], pl),
        place([b[0], b[1], z0], pl),
        place([b[0], b[1], z1], pl),
        place([a[0], a[1], z1], pl),
      ];
      const depth = quad.reduce((s, p) => s + p[2], 0) / 4;
      sides.push({
        face: { d: pathOf(quad.map((p) => toSvg(p, pl))), fill: lambert(sideAlbedo, n), seam: true },
        depth,
      });
    }
  }
  sides.sort((p, q) => p.depth - q.depth);

  const faces = sides.map((s) => s.face);
  const frontNormal = apply(pl.R, [0, 0, 1]);
  if (frontNormal[2] > 0) {
    const d = oriented.map((c) => pathOf(c.map(([x, y]) => toSvg(place([x, y, z1], pl), pl)))).join('');
    faces.push({ d, fill: frontFill });
  }
  return faces;
}

/** Bounding box of a list of faces' path data. */
export function facesBounds(faces: Face[]) {
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (const f of faces) {
    const nums = f.d.match(/-?\d+(?:\.\d+)?/g)?.map(Number) ?? [];
    for (let i = 0; i + 1 < nums.length; i += 2) {
      minX = Math.min(minX, nums[i]);
      maxX = Math.max(maxX, nums[i]);
      minY = Math.min(minY, nums[i + 1]);
      maxY = Math.max(maxY, nums[i + 1]);
    }
  }
  return { minX, minY, maxX, maxY, width: maxX - minX, height: maxY - minY };
}
