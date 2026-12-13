import * as THREE from "./three.js";
import { bayX, makeHardware } from "./hardware.js";
export { pose, clamp, band, drivePose };
// Time-based director. Camera keys: time, azimuth, elevation, interest x/y/z, field width & height.
const poses = [
  [0, 0.49, 0.32, 0, -0.1, 0.14, 8.52, 4.95],
  [5, 0.32, 0.21, 0, 0, 0.25, 7.56, 4.6],
  [7, 0.09, 0.09, 0, 0, 2.1, 5.84, 3.8],
  [9, -0.08, 0.045, 0, 0, 3.64, 5.56, 3.8],
  [13, -0.39, 0.33, 0, 0, 3.25, 6.6, 4.55],
  [16, -0.19, 0.13, 0, 0, 3.47, 5.63, 3.7],
  [20, 0.35, 0.29, -0.64, 0, 4.19, 5.84, 3.95],
  [24, 0.53, 0.44, -0.59, 0.05, 4.26, 5.65, 4.04],
  [26, 0.29, 0.26, -0.66, 0, 3.95, 5.55, 3.6],
  [30, 0.52, 0.49, -0.8, 0.05, 4.12, 4.65, 3.55],
  [34, 0.72, 0.37, -0.81, 0.06, 4.2, 4.9, 3.8],
  [36, 0.09, 0.13, 0, 0, 3.64, 5.9, 3.6],
  [40, -0.48, 0.41, 1.3, 0, 4.15, 4.15, 3.1],
  [44, -0.67, 0.46, 1.23, 0.04, 4.31, 4.55, 3.5],
  [46, -0.64, 0.52, 0, 0, 0.35, 9.1, 6.2],
  [50, -1.05, 0.82, 0, 0.15, 0, 9.36, 6.6],
  [54, -1.39, 0.62, 0, 0.1, 0.22, 8.62, 5.75],
  [56, -0.63, 0.98, 0, 0.22, -0.18, 7.26, 5.48],
  [60, 0.12, 1.21, 0, 0.44, -0.2, 5.45, 4.24],
  [64, 0.45, 0.93, 0, 0.44, -0.2, 5.86, 4.57],
  [66, 0.58, 0.75, 0, 0.43, -0.11, 6.58, 4.7],
  [70, 1.12, 0.5, 0, 0.38, -0.24, 5.55, 4.19],
  [74, 0.55, 0.44, 0, 0.45, -0.23, 6, 4.22],
  [76, 0.11, 0.99, 0, 0.12, -1.17, 6.04, 4.7],
  [80, -0.45, 0.95, 0, 0.54, -2.36, 4, 3.15],
  [84, -0.8, 0.78, 0, 0.42, -2.27, 4.62, 3.9],
  [86, -0.86, 0.48, 0, 0.15, -0.38, 9.5, 6.62],
  [89, -0.64, 0.42, 0, 1.17, 0.92, 12.76, 9.8],
  [92, -0.13, 0.37, 0, 1.2, 0.89, 12.66, 9.65],
  [95, 0.76, 0.44, 0, 1.18, 0.75, 12.85, 10.4],
  [96, 0.76, 0.38, 0, 0.7, 0.25, 11.8, 8.48],
  [99, 0.29, 0.34, 0, 0.7, 0, 7.55, 5.67],
  [103, -0.08, 0.28, 0, 1.12, 0, 7.45, 5.8],
  [106, -0.28, 0.24, 0, 1.09, 0, 7.61, 5.5],
  [110, -0.32, 0.21, 0, 1, 0.05, 8.02, 5.7],
  [117, -0.23, 0.19, 0, 1, 0.05, 7.92, 5.7],
];
const clamp = (x, lo = 0, hi = 1) => Math.max(lo, Math.min(x, hi)),
  mix = (a, b, f) => a + (b - a) * f;
function ease(x) {
  x = clamp(x);
  return x * x * (3 - 2 * x);
}
const phase = (t, a, b) => ease((t - a) / (b - a)),
  band = (t, a, b, c, d) => phase(t, a, b) - phase(t, c, d);
// One rail per bay. Only Z can change, including in exploded views.
function drivePose(t, i) {
  const sas = i < 14,
    raid = i >= 4 && i <= 9,
    nv = i >= 22;
  const travel = sas
    ? 1.68 *
      band(
        t,
        16 + i * 0.073,
        18.3 + i * 0.073,
        24.3 + i * 0.031,
        25.9 + i * 0.031,
      )
    : 0;
  const array = raid
    ? 1.8 * band(t, 26.8 + (i - 4) * 0.11, 29.4 + (i - 4) * 0.11, 34.4, 36)
    : 0;
  const pair = nv
    ? 1.72 * band(t, 36.3 + (i - 22) * 0.42, 39.3 + (i - 22) * 0.42, 44.1, 45.9)
    : 0;
  const exploded =
    sas || nv
      ? 1.54 *
        band(
          t,
          86.03 + 0.043 * i,
          88.72 + 0.043 * i,
          94.6 + 0.038 * i,
          96.42 + 0.038 * i,
        )
      : 0;
  return [bayX(i), -0.01, travel + array + pair + exploded];
}
function pose(t) {
  let i = Math.max(
    0,
    poses.findLastIndex((p) => p[0] <= t),
  );
  if (i >= poses.length - 1) return poses.at(-1);
  let a = poses[Math.max(0, i - 1)],
    b = poses[i],
    c = poses[i + 1],
    d = poses[Math.min(i + 2, poses.length - 1)],
    u = clamp((t - b[0]) / (c[0] - b[0]));
  return b.map(
    (v, j) =>
      mix(v, c[j], ease(u)) +
      0.5 * u * (1 - u) * ((1 - u) * (c[j] - a[j]) - u * (d[j] - b[j])),
  );
}
export function buildRig(canvas, counts) {
  const T = THREE,
    R = new T.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true,
      powerPreference: "high-performance",
      preserveDrawingBuffer: true,
    });
  R.toneMapping = T.ACESFilmicToneMapping;
  R.toneMappingExposure = 1.04;
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(26, 1, 0.05, 100);
  function light(x, y, z, c, intensity) {
    let d = new T.DirectionalLight(c, intensity);
    d.position.set(x, y, z);
    scene.add(d);
    return d;
  }
  scene.add(new T.HemisphereLight(0xdbebff, 0x64679c, 0.59));
  const fill = light(5, 2, 6, 0xc0e4ff, 1.54),
    key = light(-4, 5, 4, 0xffeee0, 2.13);
  light(0, 3, -7, 0x638dff, 3);
  const h = makeHardware(T, R, scene, counts);
  R.shadowMap.enabled = true;
  R.shadowMap.type = T.PCFSoftShadowMap;
  key.castShadow = true;
  key.shadow.mapSize.set(1536, 1536);
  key.shadow.bias = -0.00015;
  key.shadow.normalBias = 0.007;
  Object.assign(key.shadow.camera, {
    left: -5.5,
    right: 5.5,
    top: 5.5,
    bottom: -5.5,
    near: 0.1,
    far: 16,
  });
  key.shadow.camera.updateProjectionMatrix();
  scene.traverse((m) => {
    if (m.isMesh && m.material.isMeshStandardMaterial) {
      m.castShadow = true;
      m.receiveShadow = true;
    }
  });
  const control = { az: 0, el: 0, zoom: 1, top: false };
  const plan = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 80);
  let lens = camera;
  let w = 1,
    H = 1,
    compact = false;
  function resize(width, height, dpr = 1, mobile = false) {
    w = width;
    H = height;
    compact = mobile;
    R.setPixelRatio(dpr);
    R.setSize(w, H, false);
  }
  const fixed = (g, l) => {
    g.visible = l < 0.999;
  };
  function frame(t) {
    let [, az, el, x, y, z, viewW, viewH] = pose(t);
    az += control.az;
    el = clamp(el + control.el, -0.08, 1.55);
    x += 0.08 * band(t, 36, 39, 44, 46);
    el += 0.21 * band(t, 65, 68, 74, 76);
    const target = new T.Vector3(x, y, z);
    // Art direction for the close-ups: remove the cover, lift the heat sinks, then bring the host back together.
    let f = band(t, 9.2, 15, 85.9, 89.3),
      p = band(t, 46, 49.5, 85.6, 88.4);
    h.front.position.z =
      1.16 * (phase(t, 9.2, 11) - phase(t, 88.1, 89.3)) + 1.6 * f;
    h.front.position.y = -4.9 * band(t, 11, 15, 85.9, 88.1);
    h.front.rotation.x = 0.16 * f;
    fixed(h.front, f);
    h.lid.position.y = 6 * band(t, 46.6, 49.5, 85.6, 87.6);
    h.lid.position.z = -0.52 * (phase(t, 46, 46.9) - phase(t, 87.6, 88.4));
    fixed(h.lid, p);
    h.shield.position.y = 5.75 * band(t, 47.55, 50, 84.8, 87);
    fixed(h.shield, band(t, 47.55, 50, 84.8, 87));
    h.disks.forEach((disk, i) => disk.position.fromArray(drivePose(t, i)));
    const a = band(t, 49, 51, 54.1, 55.8);
    h.fans.position.y = a * 0.94;
    h.rotors.forEach((m, i) => (m.rotation.z = t * (8 + i * 0.3)));
    h.streams.visible = a > 0.001;
    if (h.streams.visible) {
      h.streams.material.opacity = 0.9 * a;
      for (let j = 0; j < h.dots.length; j += 3) {
        let u = (t * 0.46 + j * 0.1631) % 1;
        h.dots[j] = Math.sin(j * 51.764) * 1.78;
        h.dots[j + 1] =
          0.54 +
          0.22 * Math.sin(j + u * 5) +
          a * 0.72 * Math.exp(-((u - 0.33) ** 2) * 50);
        h.dots[j + 2] = 4.6 - 9.2 * u;
      }
      h.streams.geometry.attributes.position.needsUpdate = true;
    }
    h.chips.forEach((g, i) => {
      g.position.y =
        1.38 * band(t, 56.6 + i * 0.34, 59.45 + i * 0.34, 64.2, 66);
      g.position.x = (i ? 1 : -1) * (1.035 + 0.14 * band(t, 57, 60, 64, 65.8));
    });
    h.dimms.forEach((g, i) => {
      g.position.y =
        -0.164 +
        1.12 *
          band(
            t,
            66.1 + i * 0.24,
            68.6 + i * 0.24,
            73.5 + i * 0.105,
            75.4 + i * 0.105,
          );
    });
    h.boss.position.y = 0.025 + 1.06 * band(t, 76.4, 79.7, 83.8, 85.6);
    if (t >= 85.6) {
      const show = band(t, 85.6, 89.1, 94.6, 97.14);
      const open = 1 - phase(t, 96, 98.65);
      h.lid.visible = h.shield.visible = h.front.visible = true;
      h.lid.position.set(
        0,
        6 - 2.85 * phase(t, 85.6, 89.6) - 3.15 * phase(t, 96, 98.65),
        -0.55 * open,
      );
      h.shield.position.y =
        5.75 - 3.63 * phase(t, 85.6, 89.1) - 2.12 * phase(t, 95.6, 97.72);
      h.front.position.set(
        0,
        -4.9 + 4.9 * phase(t, 86.2, 89.25),
        3.7 * (1 - phase(t, 96.4, 99.15)),
      );
      h.front.rotation.x = 0.16 * (1 - phase(t, 86.3, 88.6));
      h.fans.position.y = show * 1.35;
      h.chips.forEach((c) => (c.position.y = show * 1.48));
      h.dimms.forEach((c) => (c.position.y = show * 1.17 - 0.164));
      h.boss.position.y = 0.025 + show * 0.97;
    }
    h.vms.visible = t > 99;
    if (h.vms.visible)
      h.tiles.forEach((tile, i) => {
        let { host, idx } = tile.userData,
          progress = phase(
            t,
            host ? 106.15 + (i - counts[0]) * 0.18 : 99.25 + i * 0.115,
            host ? 107.55 + (i - counts[0]) * 0.18 : 100.92 + i * 0.115,
          );
        let lift = phase(t, 105.4, 108.4),
          xx = host
            ? host === 1
              ? (idx - (counts[1] - 1) / 2) * 0.51
              : (idx - (counts[2] - 1) / 2) * 0.51
            : ((idx % 9) - 4) * 0.51;
        tile.visible = progress > 0.002;
        tile.scale.setScalar(progress);
        tile.position.set(
          xx * progress,
          0.27 +
            progress *
              (host
                ? host === 1
                  ? 0.93
                  : 0.54
                : 0.95 + 0.42 * Math.floor(idx / 9) + lift * 0.8),
          0.13,
        );
        tile.rotation.y = az * 0.5;
      });
    fill.intensity = 1.05 + 0.68 * (0.5 + 0.5 * Math.cos(t * 1.03));
    key.position.x = -3.6 + Math.sin(t * 0.57) * 1.6;
    x += 0.61 * phase(t, 103, 109);
    const v =
      Math.max(
        viewH / (compact ? 0.92 : 0.72),
        (viewW * H) / w / (compact ? 0.83 : 0.608),
      ) / control.zoom;
    let d = v / (2 * Math.tan((camera.fov * Math.PI) / 360));
    camera.position.set(
      x + d * Math.cos(el) * Math.sin(az),
      y + d * Math.sin(el),
      z + d * Math.cos(el) * Math.cos(az),
    );
    camera.lookAt(target);
    camera.aspect = w / H;
    camera.setViewOffset(
      w,
      H,
      compact ? -w * (0.052 * (1 - phase(t, 0, 10))) : -w * 0.19,
      compact ? H * 0.022 : H * 0.051,
      w,
      H,
    );
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    const mechanical = t >= 16 && t < 46;
    lens = camera;
    if (
      mechanical &&
      (control.top ||
        (el >= 1.43 && Math.abs(Math.sin(az)) < 0.17 && Math.cos(az) > 0))
    ) {
      const span =
        Math.max(
          5.15 / (compact ? 0.92 : 0.57),
          (3.7 * w) / H / (compact ? 0.93 : 0.8),
        ) / control.zoom;
      const shift = compact ? 0 : 0.19;
      Object.assign(plan, {
        left: -span * (0.5 + shift),
        right: span * (0.5 - shift),
        top: ((span * H) / w) * 0.47,
        bottom: ((-span * H) / w) * 0.53,
      });
      plan.up.set(0, 0, -1);
      plan.position.set(0, 12, 4);
      plan.lookAt(0, 0, 4);
      plan.updateProjectionMatrix();
      plan.updateMatrixWorld();
      lens = plan;
    }
    R.render(scene, lens);
  }
  function project(point, g = h.root) {
    const pos = g.localToWorld(new T.Vector3(...point)).project(lens);
    return [((1 + pos.x) * w) / 2, ((1 - pos.y) * H) / 2];
  }
  return {
    resize,
    frame,
    control,
    renderer: R,
    h,
    project,
    get overhead() {
      return lens === plan;
    },
  };
}
