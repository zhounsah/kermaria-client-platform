// Hardware silhouettes and conceptual flows. Units, proportions and placement are illustrative.
import * as T from "./three.js";
import { makeHardware } from "./hardware.js";

export function createLab(canvas, counts) {
  const renderer = new T.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    powerPreference: "low-power",
  });
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.03;
  const scene = new T.Scene(),
    camera = new T.OrthographicCamera(-5, 5, 3, -3, 0.1, 80);
  const rack = makeHardware(T, renderer, scene, counts);
  rack.vms.visible = false;
  rack.streams.visible = false;
  const boxGeom = new T.BoxGeometry(1, 1, 1),
    cylinder = new T.CylinderGeometry(1, 1, 1, 40);
  const ink = "#0b1425",
    graphite = "#34445a",
    silver = "#a4b4c9",
    pearl = "#e0edff",
    frost = "!#a6d9fc",
    green = "!#5cffc5",
    blue = "!#4987ff",
    orange = "!#ff7429";
  const materials = new Map();
  function group(parent = scene) {
    const g = new T.Group();
    parent.add(g);
    return g;
  }
  function material(colour) {
    if (!materials.has(colour))
      materials.set(
        colour,
        colour.startsWith("!")
          ? new T.MeshBasicMaterial({ color: colour.slice(1) })
          : new T.MeshStandardMaterial({
              color: colour,
              metalness: 0.39,
              roughness: 0.36,
            }),
      );
    return materials.get(colour);
  }
  function object(parent, geometry, c, x, y, z, w, h, d) {
    const node = new T.Mesh(geometry, material(c));
    node.position.set(x, y, z);
    node.scale.set(w, h, d);
    parent.add(node);
    return node;
  }
  const box = (parent, c, ...args) => object(parent, boxGeom, c, ...args);
  const round = (parent, c, x, y, z, r, h) =>
    object(parent, cylinder, c, x, y, z, r, h, r);
  function sun(x, y, z, color, intensity) {
    const light = new T.DirectionalLight(color, intensity);
    light.position.set(x, y, z);
    scene.add(light);
  }
  sun(-4, 7, 5, 0xfffaff, 2.1);
  sun(6, 5, -4, 0x88b6ff, 3.8);
  sun(4, 2, 7, 0xaed3ff, 1.3);
  scene.add(new T.HemisphereLight(0xe4f6ff, 0x3f4b65, 1.12));
  // A machined plinth and a fine trace under each device.
  function plinth(g, w, d, c) {
    box(g, "#1b2b48", 0, -0.076, 0, w, 0.14, d);
    box(g, c, 0, -0.1, d * 0.5, w * 0.8, 0.029, 0.024);
    for (const s of [-1, 1])
      box(g, graphite, s * (w / 2 - 0.085), -0.147, 0, 0.108, 0.038, d * 0.83);
  }
  const pc = group(),
    notebook = group(),
    server = group(),
    net = group(),
    backups = group();
  plinth(pc, 1.72, 2.13, orange);
  box(pc, graphite, 0, 1.05, 0, 1.05, 2.08, 1.86);
  box(pc, ink, 0, 1.04, 0.94, 1.036, 2.065, 0.09);
  for (let i = 0; i < 18; i++)
    box(pc, graphite, -0.246, 0.143 + i * 0.102, 0.994, 0.417, 0.023, 0.02);
  for (let i = 0; i < 8; i++)
    box(pc, graphite, 0.233, 0.145 + i * 0.069, 0.991, 0.436, 0.027, 0.02);
  box(pc, silver, 0.23, 0.805, 1, 0.447, 0.223, 0.037);
  round(pc, ink, 0.23, 0.806, 1.024, 0.075, 0.016).rotation.x = Math.PI / 2;
  box(pc, pearl, 0.228, 1.8, 1, 0.41, 0.026, 0.008);
  for (let i = 0; i < 4; i++) {
    const x = 0.08 + i * 0.092;
    box(pc, silver, x, 1.196, 1.009, 0.062, 0.16, 0.022);
    box(pc, i < 2 ? ink : blue, x, 1.196, 1.022, 0.032, 0.135, 0.004);
  }
  round(pc, green, 0.37, 1.96, 1.004, 0.042, 0.022).rotation.x = Math.PI / 2;
  // The second host is a repurposed notebook.
  plinth(notebook, 2.85, 1.99, green);
  box(notebook, graphite, 0, 0.067, 0, 2.54, 0.114, 1.66);
  box(notebook, ink, 0, 0.131, -0.185, 2.34, 0.031, 0.87);
  box(notebook, silver, 0, 0.13, 0.51, 0.68, 0.019, 0.405);
  for (let y = 0; y < 5; y++)
    for (let x = 0; x < 13; x++)
      box(
        notebook,
        "#454e64",
        (x - 6) * 0.17,
        0.155,
        y * 0.16 - 0.508,
        0.148,
        0.014,
        0.134,
      );
  for (let n of [-1, 1])
    box(notebook, "#be4d21", n * 1.04, 0.168, -0.746, 0.29, 0.085, 0.134);
  const lid = group(notebook);
  lid.position.set(0, 0.15, -0.781);
  box(lid, ink, 0, 0.796, 0, 2.56, 1.584, 0.091);
  box(lid, "#124dd5", 0, 0.818, 0.057, 2.37, 1.367, 0.018);
  box(lid, "#091830", 0, 0.835, 0.078, 1.896, 1.069, 0.01);
  box(lid, "#627294", 0, 1.305, 0.092, 1.896, 0.115, 0.008);
  for (let i = 0; i < 6; i++)
    box(
      lid,
      [green, frost, blue][i % 3],
      -0.7 + 0.083 * (i % 4),
      1.114 - i * 0.127,
      0.102,
      0.382 + (i % 3) * 0.153,
      0.038,
      0.007,
    );
  box(lid, orange, 0, 0.062, 0.055, 0.34, 0.016, 0.012);
  plinth(server, 3.23, 3.96, blue);
  server.add(rack.root);
  rack.root.position.y = 0.32;
  rack.root.scale.set(0.565, 0.61, 0.504);
  // VM counters are declared by the owner; no hypervisor connection is used.
  const markers = [];
  for (const [g, n, c] of [
    [server, counts[0], blue],
    [pc, counts[1], orange],
    [notebook, counts[2], green],
  ]) {
    const grid = group(g),
      cols = Math.min(n, 9);
    grid.position.set(0, g === pc ? 2.73 : g === notebook ? 2.59 : 1.89, -0.02);
    for (let i = 0; i < n; i++) {
      const x = ((i % cols) - (cols - 1) / 2) * 0.217,
        y = Math.floor(i / cols) * 0.196;
      box(grid, c, x, y, 0, 0.184, 0.14, 0.123);
      box(grid, ink, x, y, 0.066, 0.132, 0.065, 0.014);
    }
    markers.push(grid);
  }
  // Network view: examples only, no address or mapping copied from the LAN.
  const gateway = group(net),
    sw = group(net),
    access = group(net),
    mobile = group(net),
    nas = group(net);
  function ports(g, c, n) {
    box(g, c, 0, 0.235, 0, 2.26, 0.451, 1.25);
    box(g, ink, 0, 0.203, 0.634, 2.08, 0.218, 0.019);
    for (let i = 0; i < n; i++) {
      const x = (i - (n - 1) / 2) * 0.238;
      box(g, graphite, x, 0.205, 0.664, 0.197, 0.16, 0.052);
      box(g, ink, x, 0.216, 0.702, 0.148, 0.098, 0.026);
      box(g, i % 2 ? green : orange, x, 0.135, 0.713, 0.067, 0.028, 0.023);
    }
  }
  gateway.position.set(0, 0.11, 0.44);
  plinth(gateway, 2.79, 1.94, blue);
  ports(gateway, pearl, 8);
  round(gateway, silver, 0, 0.47, 0, 0.145, 0.024);
  sw.position.set(-3.06, 0.08, 0.28);
  plinth(sw, 2.65, 1.88, orange);
  ports(sw, silver, 8);
  const layer = group(sw);
  layer.position.y = 0.537;
  ports(layer, pearl, 8);
  mobile.position.set(3.12, 0.08, -0.12);
  plinth(mobile, 1.86, 1.77, green);
  box(mobile, pearl, 0, 1.12, 0, 0.56, 2.24, 0.64);
  box(mobile, ink, 0, 0.125, 0, 0.66, 0.23, 0.7);
  box(mobile, "#1a4aa3", 0, 0.65, 0.329, 0.33, 0.41, 0.035);
  for (let i = 0; i < 4; i++)
    box(
      mobile,
      frost,
      -0.094 + i * 0.065,
      0.56 + i * 0.025,
      0.352,
      0.039,
      0.08 + i * 0.043,
      0.01,
    );
  access.position.set(-0.2, 0.03, -2.41);
  for (let i of [-1, 1]) {
    round(access, pearl, i * 0.959, 0.42, 0, 0.778, 0.155);
    round(access, pearl, i * 0.959, 0.54, 0, 0.719, 0.099);
    round(access, blue, i * 0.959, 0.6, 0, 0.239, 0.032);
    round(access, pearl, i * 0.959, 0.62, 0, 0.181, 0.045);
  }
  nas.position.set(1.74, 0.1, 2.25);
  plinth(nas, 1.8, 1.45, green);
  box(nas, pearl, 0, 0.696, 0, 1.12, 1.39, 1.22);
  box(nas, ink, 0.322, 0.71, 0.624, 0.19, 1.3, 0.04);
  for (let i = 0; i < 5; i++)
    box(nas, green, 0.32, 0.54 + i * 0.13, 0.647, 0.077, 0.034, 0.01);
  // Backups represent distinct destinations; no duplication of capacity.
  const band = group(backups);
  band.position.set(-0.07, 0, 0.66);
  plinth(band, 2.75, 2.21, blue);
  for (let i = 0; i < 6; i++) {
    const x = (i - 2.5) * 0.352;
    box(band, silver, x, 0.58, 0, 0.286, 1.14, 1.56);
    box(band, ink, x, 0.56, 0.792, 0.267, 1.104, 0.057);
    box(band, orange, x, 0.777, 0.83, 0.143, 0.47, 0.031);
    box(band, green, x, 0.199, 0.83, 0.091, 0.042, 0.017);
  }
  for (let side of [-1, 1]) {
    const g = group(backups);
    g.position.set(side * 3.1, 0.15, -0.25);
    plinth(g, 2, 1.8, green);
    for (let i = 0; i < 3; i++) {
      round(g, graphite, 0, 0.218 + 0.277 * i, 0, 0.736, 0.249);
      round(g, green, 0, 0.093 + 0.274 * i, 0, 0.73, 0.021);
    }
    for (let i = 0; i < 3; i++)
      object(
        g,
        new T.SphereGeometry(1, 20, 12),
        pearl,
        (i - 1) * 0.52,
        i === 1 ? 1.913 : 1.75,
        0,
        i === 1 ? 0.59 : 0.405,
        i === 1 ? 0.59 : 0.4,
        0.364,
      );
    box(g, pearl, 0, 1.54, 0, 1.13, 0.377, 0.57);
  }
  const trails = [];
  function trail(parent, coords, c) {
    const curve = new T.CatmullRomCurve3(
      coords.map((x) => new T.Vector3(...x)),
    );
    const tube = new T.Mesh(
      new T.TubeGeometry(curve, 48, 0.018, 7, false),
      material(c),
    );
    parent.add(tube);
    const light = object(
      parent,
      new T.SphereGeometry(0.068, 10, 8),
      frost,
      0,
      0,
      0,
      1,
      1,
      1,
    );
    trails.push({ light, curve });
  }
  for (const s of [-1, 1]) {
    trail(
      net,
      [
        [0, 0.46, 0.54],
        [s * 0.88, 1.34, 0.4],
        [s * 2.39, 1.45, 0.31],
        [s * 3.1, s === 1 ? 2.16 : 0.97, 0.17],
      ],
      s === 1 ? green : orange,
    );
    trail(
      net,
      [
        [0, 0.45, 0.54],
        [s * 0.51, 1.81, -0.65],
        [s * 0.96 - 0.2, 0.59, -2.36],
      ],
      blue,
    );
    trail(
      backups,
      [
        [0, 1.01, 0.58],
        [s * 1.35, 2.1, 1.3],
        [s * 2.4, 2.44, 1],
        [s * 3.1, 1.98, 0.6],
      ],
      s === 1 ? green : orange,
    );
  }
  trail(
    net,
    [
      [0, 0.38, 0.53],
      [1.09, 1.16, 1.42],
      [1.74, 1.48, 2.25],
    ],
    green,
  );
  const storage = nas.clone();
  scene.add(storage);
  let index = 2,
    laptop = 1,
    laptopOrigin = 1,
    frame = 0,
    settled = 1,
    origin = 1,
    at = 0,
    az = 0,
    angle = 0,
    width = 0,
    height = 0;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  function place(g, x, z, size, rotation = 0) {
    g.visible = size > 0.006;
    g.position.set(x, 0, z);
    g.scale.setScalar(Math.max(size, 0.001));
    g.rotation.y = rotation;
  }
  function paint(now) {
    frame = 0;
    const elapsed = Math.max(0, now - at),
      u = reduced.matches ? 1 : Math.min(1, elapsed / 930);
    const k = u * u * (3 - 2 * u),
      showLab = index < 3;
    settled = origin + ((index === 2 ? 1 : 0) - origin) * k;
    laptop = laptopOrigin + ((index === 0 ? 0 : 1) - laptopOrigin) * k;
    const s = settled;
    const zoom = width < 450 ? 0.96 : 1;
    place(
      pc,
      -1.7 - 0.96 * laptop - 0.54 * s,
      0.1 - 0.92 * s,
      showLab ? 1 : 0,
      0.28,
    );
    place(
      notebook,
      2.48 + 0.67 * s,
      0.07 - 0.5 * s,
      showLab ? Math.max(0, (laptop - 0.28) / 0.72) : 0,
      -0.39,
    );
    place(
      storage,
      1.53 * (1 - laptop) - 2.65 * s,
      0.12 + 2.68 * s + 0.88 * Math.sin(s * Math.PI),
      showLab ? 1 - 0.3 * s : 0,
      -0.17,
    );
    lid.rotation.x = -0.19 - (1 - s) * 0.16;
    // Let the NAS clear the centre before bringing the rack into view.
    place(
      server,
      0.04,
      0.36,
      showLab ? Math.max(0, (s - 0.42) / 0.58) : 0,
      -0.12,
    );
    place(net, 0, 0, index === 3 ? 0.86 + 0.14 * k : 0, 0.04);
    place(backups, 0, 0, index === 4 ? 0.86 + 0.14 * k : 0, 0.08);
    for (let j = 0; j < markers.length; j++) {
      const g = markers[j],
        shift = Math.max(0.001, Math.min(1, (s - 0.42 - j * 0.08) * 3));
      g.visible = shift > 0.005;
      g.scale.setScalar(shift);
    }
    for (let j = 0; j < trails.length; j++) {
      const { light, curve } = trails[j];
      curve.getPointAt((elapsed / 1650 + j * 0.23) % 1, light.position);
    }
    angle = reduced.matches ? az : angle + (az - angle) * 0.18;
    camera.position.set(13 * Math.sin(angle), 7.8, 13 * Math.cos(angle));
    camera.lookAt(0, 1, 0);
    camera.zoom = zoom;
    camera.updateProjectionMatrix();
    renderer.render(scene, camera);
    if (
      !reduced.matches &&
      (u < 1 || Math.abs(az - angle) > 0.002 || (!showLab && elapsed < 4000))
    )
      queue();
  }
  function queue() {
    if (!frame) frame = requestAnimationFrame(paint);
  }
  const obs = new ResizeObserver(() => {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    if (!width || !height) return;
    const ratio = width / height,
      f = Math.max(5, 2.4 * ratio);
    renderer.setPixelRatio(Math.min(1.7, devicePixelRatio));
    renderer.setSize(width, height, false);
    Object.assign(camera, {
      top: f / ratio,
      bottom: -f / ratio,
      left: -f,
      right: f,
    });
    queue();
  });
  obs.observe(canvas);
  return {
    go(i) {
      laptopOrigin = laptop;
      origin = settled;
      index = i;
      az = 0;
      at = performance.now();
      queue();
    },
    rotate(d) {
      az = d === 0 ? 0 : Math.min(0.6, Math.max(-0.6, az + d));
      queue();
    },
    destroy() {
      obs.disconnect();
      cancelAnimationFrame(frame);
      const geometries = new Set(),
        mats = new Set();
      scene.traverse((n) => {
        if (n.geometry) geometries.add(n.geometry);
        if (n.material) mats.add(n.material);
      });
      for (const g of geometries) g.dispose();
      for (const m of mats) {
        m.map?.dispose();
        m.dispose();
      }
      scene.environment?.dispose();
      renderer.dispose();
    },
  };
}
