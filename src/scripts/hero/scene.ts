/**
 * The hero's WebGL brand symbol (three.js). Loaded on capable desktops only,
 * by ./intro.ts, after first paint and when the browser is idle.
 *
 * - Badge built from the logo pack geometry: saffron disc as a coin, charcoal
 *   AN standing proud of the face, purple triangle. Front faces are unlit
 *   (MeshBasicMaterial) so they keep the exact flat brand colours; only the
 *   sides are shaded. No bevel, glow, bloom or shadow on the logo.
 * - Floating brand elements (sun ring, triangles, slope-cut slabs) at several
 *   depths, a gold hairline halo and level line, and slowly rising gold motes.
 * - The badge tilts towards the pointer (max ≈ 9°, damped) and settles back;
 *   it recedes and rises slightly as the hero scrolls away. It never spins.
 * - Renders only while the hero is on screen and the tab is visible; capped
 *   pixel ratio; everything is disposed on pagehide.
 */
import {
  AmbientLight,
  BufferGeometry,
  CanvasTexture,
  Color,
  DirectionalLight,
  ExtrudeGeometry,
  Float32BufferAttribute,
  Group,
  Mesh,
  MeshBasicMaterial,
  MeshLambertMaterial,
  Path,
  PerspectiveCamera,
  Points,
  PointsMaterial,
  RingGeometry,
  Scene,
  Shape,
  Vector2,
  WebGLRenderer,
  type Material,
  type Object3D,
} from 'three';
import {
  AN_SHAPE,
  CAMERA_D,
  DEPTH,
  FLOATERS,
  FRONT,
  HALO,
  LEVEL,
  LIGHTS,
  POSE,
  SIDE_ALBEDO,
  TRIANGLE_SHAPE,
  circle,
  floaterContours,
  type Finish,
  type Floater,
  type Vec2,
} from './pose';

export interface HeroSceneOptions {
  hero: HTMLElement;
  /** The square visual box the canvas overlays. */
  host: HTMLElement;
  /** The CSS badge wrapper: its size and centre place the 3D badge. */
  badge: HTMLElement;
  canvas: HTMLCanvasElement;
  context: WebGL2RenderingContext;
}

export interface HeroScene {
  /** Called when the canvas becomes visible (crossfade starts). */
  reveal(): void;
  dispose(): void;
}

const GOLD = '#C49A55';
const MAX_TILT = 0.16; // ≈ 9°
const MAX_DPR = 1.75;

const smooth = (x: number) => {
  const t = Math.min(1, Math.max(0, x));
  return t * t * (3 - 2 * t);
};

function shapeFrom(contours: Vec2[][]): Shape {
  const [outline, ...holes] = contours;
  const shape = new Shape(outline.map(([x, y]) => new Vector2(x, y)));
  holes.forEach((h) => shape.holes.push(new Path(h.map(([x, y]) => new Vector2(x, y)))));
  return shape;
}

/** Extrude contours from z = 0 to z = depth. Group 0 = caps, group 1 = sides. */
function extrude(contours: Vec2[][], depth: number): ExtrudeGeometry {
  return new ExtrudeGeometry(shapeFrom(contours), { depth, bevelEnabled: false, curveSegments: 1, steps: 1 });
}

function dotTexture(): CanvasTexture {
  const size = 32;
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const g = c.getContext('2d');
  if (g) {
    const grad = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    grad.addColorStop(0, 'rgba(255,255,255,1)');
    grad.addColorStop(0.55, 'rgba(255,255,255,0.9)');
    grad.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = grad;
    g.fillRect(0, 0, size, size);
  }
  return new CanvasTexture(c);
}

export function createHeroScene({ hero, host, badge, canvas, context }: HeroSceneOptions): HeroScene {
  const renderer = new WebGLRenderer({ canvas, context, antialias: true, alpha: true });
  renderer.setClearColor(0x000000, 0);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, MAX_DPR));

  const scene = new Scene();
  const camera = new PerspectiveCamera(20, 1, 0.1, 100);
  camera.position.set(0, 0, CAMERA_D);

  // ---- Lights (sides only; fronts are unlit) --------------------------------
  scene.add(new AmbientLight(0xffffff, LIGHTS.ambient * Math.PI));
  const key = new DirectionalLight(LIGHTS.key.color, LIGHTS.key.intensity * Math.PI);
  key.position.set(...LIGHTS.key.dir);
  const warm = new DirectionalLight(LIGHTS.warm.color, LIGHTS.warm.intensity * Math.PI);
  warm.position.set(...LIGHTS.warm.dir);
  scene.add(key, warm);

  // ---- Materials --------------------------------------------------------------
  const fronts = new Map<Finish, MeshBasicMaterial>();
  const sides = new Map<Finish, MeshLambertMaterial>();
  const front = (f: Finish) => {
    if (!fronts.has(f)) fronts.set(f, new MeshBasicMaterial({ color: FRONT[f] }));
    return fronts.get(f)!;
  };
  const side = (f: Finish) => {
    if (!sides.has(f)) sides.set(f, new MeshLambertMaterial({ color: SIDE_ALBEDO[f] }));
    return sides.get(f)!;
  };

  // ---- The badge ------------------------------------------------------------
  const badgeRoot = new Group(); // scroll offset + float
  const badgeTilt = new Group(); // pose + pointer tilt
  badgeRoot.add(badgeTilt);
  scene.add(badgeRoot);

  const discGeo = extrude([circle(1, 128)], DEPTH.disc);
  discGeo.translate(0, 0, -DEPTH.disc);
  const disc = new Mesh(discGeo, [front('saffron'), side('saffron')]);

  const anGeo = extrude([AN_SHAPE], DEPTH.an);
  anGeo.translate(0, 0, 0.0004);
  const an = new Mesh(anGeo, [front('charcoal'), side('charcoal')]);

  const triGeo = extrude([TRIANGLE_SHAPE], DEPTH.triangle);
  triGeo.translate(0, 0, 0.0004);
  const tri = new Mesh(triGeo, [front('purple'), side('purple')]);

  badgeTilt.add(disc, an, tri);
  badgeTilt.rotation.set(POSE.rx, POSE.ry, 0);

  // ---- Floating elements ----------------------------------------------------
  interface Float {
    obj: Object3D;
    spec: Floater;
    base: [number, number, number];
  }
  const floats: Float[] = FLOATERS.map((spec) => {
    const geo = extrude(floaterContours(spec), spec.depth);
    geo.translate(0, 0, -spec.depth / 2);
    const mesh = new Mesh(geo, [front(spec.finish), side(spec.finish)]);
    mesh.position.set(...spec.pos);
    mesh.rotation.set(...spec.rot);
    scene.add(mesh);
    return { obj: mesh, spec, base: [...spec.pos] };
  });

  // ---- Gold detail ------------------------------------------------------------
  const detail = new Group();
  scene.add(detail);

  const haloMat = new MeshBasicMaterial({ color: GOLD, transparent: true, opacity: 0.32, depthWrite: false });
  const halo = new Mesh(new RingGeometry(HALO.radius - 0.004, HALO.radius + 0.004, 256), haloMat);
  halo.position.z = HALO.z;
  detail.add(halo);

  // Level line: a hairline strip that fades out at both ends.
  const levelGeo = new BufferGeometry();
  {
    const xs = [-1, -0.4, 0.4, 1].map((t) => t * LEVEL.half);
    const alphas = [0, 0.7, 0.7, 0];
    const gold = new Color(GOLD);
    const pos: number[] = [];
    const col: number[] = [];
    const idx: number[] = [];
    const w = 0.0045;
    xs.forEach((x, i) => {
      pos.push(x, LEVEL.y - w, LEVEL.z, x, LEVEL.y + w, LEVEL.z);
      col.push(gold.r, gold.g, gold.b, alphas[i], gold.r, gold.g, gold.b, alphas[i]);
      if (i > 0) {
        const a = (i - 1) * 2;
        idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3);
      }
    });
    levelGeo.setAttribute('position', new Float32BufferAttribute(pos, 3));
    levelGeo.setAttribute('color', new Float32BufferAttribute(col, 4));
    levelGeo.setIndex(idx);
  }
  const levelMat = new MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false });
  detail.add(new Mesh(levelGeo, levelMat));

  // Gold motes rising slowly. Those in front of the badge keep clear of its face.
  const dot = dotTexture();
  const moteSets: Array<{ points: Points; speed: Float32Array; mat: PointsMaterial; target: number }> = [];
  const makeMotes = (count: number, size: number, opacity: number, seed: number) => {
    let s = seed;
    const rnd = () => {
      s = (s * 16807) % 2147483647;
      return s / 2147483647;
    };
    const pos = new Float32Array(count * 3);
    const speed = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      let x = 0;
      let y = 0;
      let z = 0;
      do {
        x = (rnd() * 2 - 1) * 2.1;
        y = (rnd() * 2 - 1) * 1.9;
        z = -1.6 + rnd() * 2.1;
      } while (z > -0.2 && Math.hypot(x, y) < 1.2);
      pos.set([x, y, z], i * 3);
      speed[i] = 0.025 + rnd() * 0.045;
    }
    const geo = new BufferGeometry();
    geo.setAttribute('position', new Float32BufferAttribute(pos, 3));
    const mat = new PointsMaterial({
      color: GOLD,
      size,
      sizeAttenuation: false,
      map: dot,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });
    const points = new Points(geo, mat);
    scene.add(points);
    moteSets.push({ points, speed, mat, target: opacity });
  };
  makeMotes(46, 2.2, 0.5, 7);
  makeMotes(18, 3.2, 0.42, 31);

  // ---- Layout -------------------------------------------------------------------
  let width = 0;
  let height = 0;
  let heroTop = 0;
  let heroHeight = 1;
  let badgeCx = 0; // page coordinates of the badge centre
  let badgeCy = 0;

  const layout = () => {
    const c = canvas.getBoundingClientRect();
    const b = badge.getBoundingClientRect();
    const h = hero.getBoundingClientRect();
    width = Math.max(1, Math.round(c.width));
    height = Math.max(1, Math.round(c.height));
    renderer.setSize(width, height, false);

    const units = Number(badge.dataset.units) || 2.25;
    const unitPx = b.width / units; // px per world unit at z = 0
    const distPx = CAMERA_D * unitPx;
    camera.fov = (2 * Math.atan(height / 2 / distPx) * 180) / Math.PI;
    camera.aspect = width / height;

    // Put the world origin exactly where the CSS badge centre is.
    const bx = b.left + b.width / 2 - c.left;
    const by = b.top + b.height / 2 - c.top;
    camera.setViewOffset(width, height, width / 2 - bx, height / 2 - by, width, height);
    camera.updateProjectionMatrix();

    badgeCx = b.left + b.width / 2 + window.scrollX;
    badgeCy = b.top + b.height / 2 + window.scrollY;
    heroTop = h.top + window.scrollY;
    heroHeight = Math.max(1, h.height);
  };

  // ---- Input ----------------------------------------------------------------------
  const pointer = { x: 0, y: 0, active: false };
  const onPointerMove = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
    const r = hero.getBoundingClientRect();
    if (e.clientY < r.top || e.clientY > r.bottom) {
      pointer.active = false;
      return;
    }
    pointer.active = true;
    pointer.x = Math.max(-1, Math.min(1, (e.clientX - (badgeCx - window.scrollX)) / (r.width * 0.45)));
    pointer.y = Math.max(-1, Math.min(1, (e.clientY - (badgeCy - window.scrollY)) / (r.height * 0.5)));
  };
  const onPointerLeave = () => {
    pointer.active = false;
  };

  // ---- Loop -------------------------------------------------------------------------
  let raf = 0;
  let running = false;
  let disposed = false;
  let inView = true;
  let pageVisible = !document.hidden;
  const wideMq = window.matchMedia('(min-width: 64em)');
  let wide = wideMq.matches;

  let revealAt = -1;
  let last = 0;
  let elapsed = 0;
  const tilt = { x: 0, y: 0 };
  let handoverOffset = 0;

  const frame = (now: number) => {
    if (!running) return;
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - last) / 1000 || 0);
    last = now;
    elapsed += dt;

    const sinceReveal = revealAt < 0 ? 0 : elapsed - revealAt;
    // The finished logo holds still for over a second, then life eases in.
    const life = revealAt < 0 ? 0 : smooth((sinceReveal - 1.2) / 1.6);

    // Pointer tilt, damped; settles back when the pointer leaves.
    const k = 1 - Math.exp(-dt * 3.2);
    const tx = pointer.active ? pointer.y * MAX_TILT * life : 0;
    const ty = pointer.active ? pointer.x * MAX_TILT * life : 0;
    tilt.x += (tx - tilt.x) * k;
    tilt.y += (ty - tilt.y) * k;
    badgeTilt.rotation.set(POSE.rx + tilt.x, POSE.ry + tilt.y, 0);

    // Scroll: recede and rise slightly as the hero scrolls away.
    const p = Math.max(0, Math.min(1, (window.scrollY - heroTop) / heroHeight));
    const t = elapsed;
    handoverOffset *= 1 - Math.min(1, dt * 2.5);
    badgeRoot.position.set(0, Math.sin((t / 7.2) * Math.PI * 2) * 0.022 * life + handoverOffset + p * 0.32, -p * 1.1);

    floats.forEach(({ obj, spec, base }, i) => {
      const bob = Math.sin((t / spec.bob.period + spec.bob.phase) * Math.PI * 2) * spec.bob.amp * life;
      const depth = 1 - base[2] * 0.35; // nearer elements move more
      obj.position.set(
        base[0] - tilt.y * 0.35 * depth,
        base[1] + bob + tilt.x * 0.3 * depth + p * (0.35 + i * 0.06) * depth,
        base[2],
      );
    });
    detail.position.set(-tilt.y * 0.12, tilt.x * 0.1 + p * 0.18, 0);

    // Motes: fade in after the reveal, rise slowly, wrap around.
    moteSets.forEach(({ points, speed, mat, target }) => {
      mat.opacity = target * smooth(sinceReveal / 2);
      const attr = points.geometry.getAttribute('position') as Float32BufferAttribute;
      const arr = attr.array as Float32Array;
      for (let i = 0; i < speed.length; i++) {
        let y = arr[i * 3 + 1] + speed[i] * dt * (0.4 + life * 0.6);
        if (y > 1.95) y = -1.95;
        arr[i * 3 + 1] = y;
      }
      attr.needsUpdate = true;
    });

    renderer.render(scene, camera);
  };

  const update = () => {
    const should = !disposed && inView && pageVisible && wide;
    if (should && !running) {
      running = true;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    } else if (!should && running) {
      running = false;
      cancelAnimationFrame(raf);
    }
  };

  const io = new IntersectionObserver(
    (entries) => {
      inView = entries.some((e) => e.isIntersecting);
      update();
    },
    { threshold: 0 },
  );
  io.observe(hero);

  const onVisibility = () => {
    pageVisible = !document.hidden;
    update();
  };
  const onWide = (e: MediaQueryListEvent) => {
    wide = e.matches;
    if (wide) layout();
    update();
  };

  const ro = new ResizeObserver(() => {
    layout();
    if (!running) renderer.render(scene, camera);
  });
  ro.observe(host);

  const onResize = () => layout();

  document.addEventListener('visibilitychange', onVisibility);
  wideMq.addEventListener('change', onWide);
  window.addEventListener('resize', onResize, { passive: true });
  window.addEventListener('pointermove', onPointerMove, { passive: true });
  document.documentElement.addEventListener('pointerleave', onPointerLeave);

  layout();
  renderer.compile(scene, camera);
  renderer.render(scene, camera);
  update();
  console.info('[hero] WebGL renderer started');

  return {
    reveal() {
      if (revealAt >= 0) return;
      revealAt = elapsed;
      // If the CSS badge had already begun to float, start from where it is.
      const float = badge.firstElementChild as HTMLElement | null;
      if (float) {
        const translate = getComputedStyle(float).translate;
        const y = translate && translate !== 'none' ? parseFloat(translate.split(' ')[1] ?? '0') : 0;
        const unitPx = badge.getBoundingClientRect().width / (Number(badge.dataset.units) || 2.25);
        if (Number.isFinite(y) && unitPx > 0) handoverOffset = -y / unitPx;
      }
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      update();
      io.disconnect();
      ro.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      wideMq.removeEventListener('change', onWide);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('pointermove', onPointerMove);
      document.documentElement.removeEventListener('pointerleave', onPointerLeave);

      const materials = new Set<Material>();
      scene.traverse((obj) => {
        const mesh = obj as Mesh;
        if (mesh.geometry) mesh.geometry.dispose();
        const mat = (mesh as { material?: Material | Material[] }).material;
        if (Array.isArray(mat)) mat.forEach((m) => materials.add(m));
        else if (mat) materials.add(mat);
      });
      materials.forEach((m) => m.dispose());
      dot.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      canvas.remove();
    },
  };
}
