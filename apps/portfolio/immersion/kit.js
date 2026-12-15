import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

export const clamp = (n, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, n));
export const smooth = (x, a, b) => {
  const s = clamp((x - a) / (b - a));
  return s * s * (3 - 2 * s);
};
export const mix = (a, b, u) => a + (b - a) * u;
export function keys(t, frames) {
  const v = clamp(t, 0, frames.length - 1),
    i = Math.floor(v);
  return frames[i].map((x, k) =>
    mix(x, frames[Math.min(frames.length - 1, i + 1)][k], v - i),
  );
}
export const dark = "#101927",
  iron = "#334259",
  steel = "#8191aa",
  ceramic = "#cdd8ea",
  black = "#070b14",
  amber = "!#ff7737",
  ice = "!#abdfff",
  blue = "!#488eff",
  mint = "!#4bf0c4",
  red = "!#ff4e46";
export const TAU = Math.PI * 2;
export function group(p, x = 0, y = 0, z = 0) {
  const g = new T.Group();
  p.add(g);
  g.position.set(x, y, z);
  return g;
}
export function dispose(world) {
  const geometry = new Set(),
    mats = new Set(),
    maps = new Set();
  world.traverse((o) => {
    if (o.geometry) geometry.add(o.geometry);
    if (o.material) mats.add(o.material);
  });
  for (const m of mats) {
    if (m.map) maps.add(m.map);
    m.dispose();
  }
  for (const m of maps) m.dispose();
  for (const g of geometry) g.dispose();
  world.clear();
}
export function tools(scene) {
  const cache = new Map(),
    geos = new Map(),
    pins = [],
    animations = [];
  const cube = new T.BoxGeometry(),
    cylinder = new T.CylinderGeometry(1, 1, 1, 32),
    orb = new T.SphereGeometry(1, 14, 10),
    flat = new T.PlaneGeometry();
  const material = (key) => {
    if (typeof key !== "string") return key;
    if (!cache.has(key)) {
      const emit = key[0] === "!",
        metal = key[0] === "%";
      const color = emit || metal ? key.slice(1) : key;
      cache.set(
        key,
        emit
          ? new T.MeshBasicMaterial({ color, toneMapped: false })
          : new T.MeshStandardMaterial({
              color,
              roughness: metal ? 0.3 : 0.54,
              metalness: metal ? 0.68 : 0.16,
            }),
      );
    }
    return cache.get(key);
  };
  const shape = (p, geo, c, x, y, z, w = 1, h = 1, d = 1) => {
    const m = new T.Mesh(geo, material(c));
    m.position.set(x, y, z);
    m.scale.set(w, h, d);
    p.add(m);
    return m;
  };
  const box = (p, c, ...v) => shape(p, cube, c, ...v);
  const round = (p, c, x, y, z, r, h) =>
    shape(p, cylinder, c, x, y, z, r, h, r);
  const ball = (p, c, x, y, z, r) => shape(p, orb, c, x, y, z, r, r, r);
  function bevel(p, c, x, y, z, w, h, d, r = 0.04) {
    const id = [w, h, d, r].join();
    if (!geos.has(id))
      geos.set(
        id,
        new RoundedBoxGeometry(w, h, d, 2, Math.min(w / 2, h / 2, d / 2, r)),
      );
    return shape(p, geos.get(id), c, x, y, z);
  }
  function ring(p, c, x, y, z, r, tube) {
    const id = "ring" + [r, tube].join();
    if (!geos.has(id)) geos.set(id, new T.TorusGeometry(r, tube, 8, 56));
    return shape(p, geos.get(id), c, x, y, z);
  }
  function decal(p, x, y, z, w, h, paint, px = 512) {
    const a = document.createElement("canvas");
    a.width = px;
    a.height = Math.max(32, Math.round((px * h) / w));
    const ctx = a.getContext("2d");
    paint(ctx, a.width, a.height);
    const m = new T.CanvasTexture(a);
    m.colorSpace = T.SRGBColorSpace;
    m.anisotropy = 4;
    const mat = new T.MeshBasicMaterial({
      map: m,
      transparent: true,
      toneMapped: false,
      depthWrite: false,
    });
    return shape(p, flat, mat, x, y, z, w, h);
  }
  function text(p, word, x, y, z, w, h, c = "#d4e5ff", bg = "") {
    return decal(
      p,
      x,
      y,
      z,
      w,
      h,
      (ctx, W, H) => {
        if (bg) {
          ctx.fillStyle = bg;
          ctx.fillRect(0, 0, W, H);
        }
        ctx.fillStyle = c;
        ctx.font = "bold " + Math.round(H * 0.76) + "px Consolas, monospace";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(word, W / 2, H * 0.54, W * 0.95);
      },
      384,
    );
  }
  function screen(p, x, y, z, w, h, label, accent = "#55e8d0", mode = "wave") {
    return decal(p, x, y, z, w, h, (ctx, W, H) => {
      ctx.fillStyle = "#07152a";
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = "#1c3558";
      ctx.fillRect(0, 0, W, H * 0.17);
      ctx.font = "bold " + Math.round(H * 0.1) + "px Consolas, monospace";
      ctx.fillStyle = "#e1efff";
      ctx.fillText(label, W * 0.045, H * 0.12, W * 0.86);
      ctx.fillStyle = accent;
      ctx.fillRect(W * 0.94, H * 0.054, W * 0.025, H * 0.063);
      if (mode === "wave") {
        for (let i = 0; i < 4; i++) {
          let cy = H * (0.29 + i * 0.18);
          ctx.fillStyle = i % 2 ? "#56a3fc" : accent;
          ctx.fillRect(W * 0.044, cy - H * 0.064, 0.09 * W, H * 0.128);
          for (let j = 0; j < 90; j++) {
            const h =
              H *
              (0.009 +
                0.095 *
                  Math.abs(
                    Math.sin(j * 0.13 + i * 2) * Math.cos(j * 0.88 + i * 0.3),
                  ) +
                0.028 * Math.sin(j / 9) ** 2);
            ctx.fillRect(W * (0.17 + 0.0088 * j), cy - h / 2, W * 0.006, h);
          }
        }
      } else {
        for (let i = 0; i < 8; i++) {
          ctx.fillStyle = i % 3 === 0 ? accent : "#91b2e3";
          ctx.fillRect(
            W * 0.05,
            H * (0.252 + i * 0.088),
            W * (0.2 + 0.22 * (i % 3)),
            H * 0.025,
          );
        }
        ctx.fillStyle = accent;
        for (let j = 0; j < 8; j++) {
          const h = H * (0.12 + Math.sin(j * 0.77) ** 2 * 0.38);
          ctx.fillRect(W * (0.713 + j * 0.03), H * 0.89 - h, W * 0.02, h);
        }
      }
    });
  }
  function shade(p, x, y, z, w, d) {
    const m = decal(
      p,
      x,
      y,
      z,
      w,
      d,
      (ctx, W, H) => {
        ctx.save();
        ctx.scale(W, H);
        const g = ctx.createRadialGradient(0.5, 0.5, 0.04, 0.5, 0.5, 0.5);
        g.addColorStop(0, "#000616cd");
        g.addColorStop(0.55, "#02071396");
        g.addColorStop(1, "#01071000");
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, 1, 1);
        ctx.restore();
      },
      96,
    );
    m.rotation.x = -Math.PI / 2;
    return m;
  }
  function cable(p, c, points, r = 0.021) {
    const curve = new T.CatmullRomCurve3(
      points.map((pt) => new T.Vector3(...pt)),
      false,
      "centripetal",
    );
    const wire = shape(
      p,
      new T.TubeGeometry(curve, Math.max(14, points.length * 5), r, 6, false),
      c,
      0,
      0,
      0,
    );
    return { curve, wire };
  }
  function flow(p, c, points, n = 4, r = 0.016) {
    const g = group(p);
    const { curve } = cable(g, c, points, r);
    const nodes = Array.from({ length: n }, () =>
      ball(g, ice, 0, 0, 0, r * 3.4),
    );
    animations.push((time) =>
      nodes.forEach((m, i) =>
        curve.getPointAt((time * 0.28 + i / n) % 1, m.position),
      ),
    );
    return g;
  }
  function pin(parent, x, y, z, label, step, details) {
    const node = group(parent, x, y, z);
    pins.push({ node, label, step, details });
    return node;
  }
  function floor(g, w, d, y = -0.13) {
    bevel(g, "%#324664", 0, y - 0.12, 0, w, 0.28, d, 0.13);
    bevel(g, "#192e48", 0, y + 0.016, 0, w - 0.055, 0.075, d - 0.06, 0.04);
    box(g, blue, 0, y - 0.12, d * 0.5, w * 0.81, 0.017, 0.016);
    for (let i = 0; i < 4; i++)
      box(
        g,
        amber,
        -w * 0.44 + 0.105 * i,
        y - 0.12,
        d * 0.5,
        0.056,
        0.055,
        0.02,
      );
    const grid = decal(
      g,
      0,
      y + 0.056,
      0,
      w - 0.16,
      d - 0.16,
      (ctx, W, H) => {
        ctx.strokeStyle = "#88b3f122";
        ctx.lineWidth = 1;
        for (let i = 0; i < W; i += W / 20) {
          ctx.beginPath();
          ctx.moveTo(i, 0);
          ctx.lineTo(i, H);
          ctx.stroke();
        }
        for (let i = 0; i < H; i += W / 20) {
          ctx.beginPath();
          ctx.moveTo(0, i);
          ctx.lineTo(W, i);
          ctx.stroke();
        }
      },
      1024,
    );
    grid.rotation.x = -Math.PI / 2;
  }
  function batch(p) {
    for (const child of p.children.slice()) if (child.isGroup) batch(child);
    const bins = new Map();
    for (const o of p.children)
      if (
        o.isMesh &&
        !o.isInstancedMesh &&
        !o.material.transparent &&
        !o.userData.dynamic &&
        [cube, cylinder, orb].includes(o.geometry)
      ) {
        const id = o.geometry.uuid + o.material.uuid;
        if (!bins.has(id)) bins.set(id, []);
        bins.get(id).push(o);
      }
    for (const items of bins.values())
      if (items.length > 3) {
        const mesh = new T.InstancedMesh(
          items[0].geometry,
          items[0].material,
          items.length,
        );
        items.forEach((item, i) => {
          item.updateMatrix();
          mesh.setMatrixAt(i, item.matrix);
          p.remove(item);
        });
        p.add(mesh);
      }
  }
  return {
    scene,
    shape,
    box,
    bevel,
    round,
    ball,
    ring,
    shade,
    screen,
    text,
    decal,
    flow,
    cable,
    pin,
    floor,
    pins,
    animations,
    batch,
    material,
  };
}
