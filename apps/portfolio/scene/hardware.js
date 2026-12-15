export const bayX = (i) => (i - 11.5) * 0.1775;
// HOME.BZH — R740xd. Scale: 1 scene unit ≈ 10 cm. Front faces +Z.
// Approximate geometry reconstructed from personal photographs, not a maintenance diagram.
export function makeHardware(T, renderer, world, counts) {
  const V = T.Vector3,
    PI = Math.PI,
    turn = PI * 2,
    board = "#124945",
    onyx = "#161e2a",
    black = "#090d16",
    slate = "#343c48",
    silver = "#a2adbc",
    edge = "#c1cbd9",
    blue = "#1274ef",
    gold = "#ecae49",
    green = "!#70ffb3",
    off = "!#030510";
  const root = new T.Group();
  world.add(root);
  function group(parent, x = 0, y = 0, z = 0) {
    const g = new T.Group();
    g.position.set(x, y, z);
    parent.add(g);
    return g;
  }
  // Procedural studio reflection cards, all generated locally.
  const stage = new T.Scene();
  stage.background = new T.Color(0x151c29);
  function card(x, y, z, w, h, color, k) {
    let panel = new T.Mesh(
      new T.PlaneGeometry(w, h),
      new T.MeshBasicMaterial({
        color: new T.Color(color).multiplyScalar(k),
        side: T.DoubleSide,
      }),
    );
    panel.position.set(x, y, z);
    panel.lookAt(0, 0, 0);
    stage.add(panel);
  }
  card(0, 6, -3, 14, 2, "#d7eaff", 4.4);
  card(5, 2, 0, 2, 6, "#a8cdff", 3.3);
  card(-6, 2, -2, 2, 10, "#4b79ff", 5.4);
  card(0, 3, 7, 8, 0.95, "#ffffff", 3.7);
  card(-4, -2, 6, 2, 7, "#ffd7af", 1.8);
  card(0, -5, 1, 16, 5, "#506180", 0.6);
  let pm = new T.PMREMGenerator(renderer);
  world.environment = pm.fromScene(stage, 0.015, 0.1, 45).texture;
  pm.dispose();
  const materials = {},
    batches = new Map(),
    normal = new T.Matrix3(),
    temp = new T.Object3D();
  // Bake small static features by assembly and finish. Keep the articulated parts separate.
  function part(
    g,
    geo,
    c,
    x,
    y,
    z,
    w = 1,
    h = 1,
    d = 1,
    rx = 0,
    ry = 0,
    rz = 0,
  ) {
    let kind =
      c[0] === "!"
        ? "emission"
        : c[0] === "%"
          ? "metal"
          : c[0] === "~"
            ? "satin"
            : "matte";
    let col = new T.Color(kind === "matte" ? c : c.slice(1));
    if (!materials[kind])
      materials[kind] =
        kind === "emission"
          ? new T.MeshBasicMaterial({ vertexColors: true })
          : new T.MeshStandardMaterial({
              vertexColors: true,
              metalness:
                kind === "metal" ? 0.81 : kind === "satin" ? 0.53 : 0.15,
              roughness:
                kind === "metal" ? 0.28 : kind === "satin" ? 0.45 : 0.64,
            });
    if (!batches.has(g)) batches.set(g, {});
    let q = (batches.get(g)[kind] ??= { p: [], n: [], c: [], i: [] }),
      start = q.p.length / 3,
      vec = new V();
    temp.position.set(x, y, z);
    temp.scale.set(w, h, d);
    temp.rotation.set(rx, ry, rz);
    temp.updateMatrix();
    normal.getNormalMatrix(temp.matrix);
    let a = geo.attributes;
    for (let i = 0; i < a.position.count; i++) {
      vec.fromBufferAttribute(a.position, i).applyMatrix4(temp.matrix);
      q.p.push(vec.x, vec.y, vec.z);
      vec.fromBufferAttribute(a.normal, i).applyMatrix3(normal).normalize();
      q.n.push(vec.x, vec.y, vec.z);
      q.c.push(col.r, col.g, col.b);
    }
    if (geo.index) for (let id of geo.index.array) q.i.push(start + id);
    else for (let i = 0; i < a.position.count; i++) q.i.push(start + i);
  }
  const unit = new T.BoxGeometry(),
    cylinder = new T.CylinderGeometry(1, 1, 1, 18);
  function box(g, x, y, z, w, h, d, c, rx, ry, rz) {
    part(g, unit, c, x, y, z, w, h, d, rx, ry, rz);
  }
  function cyl(g, x, y, z, r, h, c, rx = 0, rz = 0) {
    part(g, cylinder, c, x, y, z, r, h, r, rx, 0, rz);
  }
  function wire(g, pts, r, c) {
    part(
      g,
      new T.TubeGeometry(
        new T.CatmullRomCurve3(pts.map((a) => new V(...a))),
        20,
        r,
        7,
        false,
      ),
      c,
      0,
      0,
      0,
    );
  }
  function plate(g, x, y, z, w, h, d, c, r = 0.025) {
    let s = new T.Shape(),
      a = w / 2,
      b = h / 2;
    s.moveTo(-a + r, -b);
    s.lineTo(a - r, -b);
    s.quadraticCurveTo(a, -b, a, -b + r);
    s.lineTo(a, b - r);
    s.quadraticCurveTo(a, b, a - r, b);
    s.lineTo(-a + r, b);
    s.quadraticCurveTo(-a, b, -a, b - r);
    s.lineTo(-a, -b + r);
    s.quadraticCurveTo(-a, -b, -a + r, -b);
    let o = new T.ExtrudeGeometry(s, {
      depth: d - 0.008,
      bevelSegments: 1,
      bevelSize: 0.004,
      bevelThickness: 0.004,
      curveSegments: 4,
    });
    part(g, o, c, x, y, z - d / 2 + 0.004);
  }
  function surface(g, x, y, z, w, h, top, paint, ratio = 1000) {
    let cv = document.createElement("canvas");
    cv.width = ratio;
    cv.height = Math.max(40, Math.round((h / w) * ratio));
    let ctx = cv.getContext("2d");
    ctx.scale(cv.width / w, cv.height / h);
    paint(ctx, w, h);
    let tex = new T.CanvasTexture(cv);
    tex.colorSpace = T.SRGBColorSpace;
    tex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    let mesh = new T.Mesh(
      new T.PlaneGeometry(w, h),
      new T.MeshBasicMaterial({
        map: tex,
        transparent: true,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -1,
      }),
    );
    mesh.position.set(x, y, z);
    if (top) mesh.rotation.x = -PI / 2;
    g.add(mesh);
    return mesh;
  }
  function label(g, x, y, z, w, h, text, color, top = false, weight = 700) {
    return surface(
      g,
      x,
      y,
      z,
      w,
      h,
      top,
      (ctx, w, h) => {
        ctx.fillStyle = color;
        ctx.font = weight + " 100px Arial";
        ctx.scale(w / ctx.measureText(text).width, h / 122);
        ctx.fillText(text, 0, 97);
      },
      512,
    );
  }
  const shell = group(root),
    lid = group(root),
    front = group(root),
    fans = group(root),
    chips = [],
    dimms = [],
    disks = [],
    nv = [],
    boss = group(root),
    shield = group(root);
  // Pan, side rails and cover.
  box(shell, 0, -0.415, 0, 4.4, 0.065, 7.14, "~#8893a2");
  box(shell, 0, -0.374, 0, 4.33, 0.02, 7.08, black);
  for (let side of [-1, 1]) {
    box(shell, side * 2.185, -0.015, 0, 0.052, 0.82, 7.1, "~#98a2b0");
    box(shell, side * 2.217, -0.025, -0.03, 0.024, 0.33, 6.85, "%#818c98");
    box(shell, side * 2.238, -0.04, -0.2, 0.024, 0.065, 6.5, slate);
    for (let j = 0; j < 12; j++) {
      let z = -3.25 + j * 0.56;
      cyl(shell, side * 2.25, 0.04, z, 0.037, 0.023, "%" + edge, 0, PI / 2);
      cyl(shell, side * 2.262, 0.04, z, 0.015, 0.006, black, 0, PI / 2);
    }
    for (let j = 0; j < 2; j++)
      for (let k = 0; k < 14; k++)
        box(
          shell,
          side * 2.214,
          0.22 + 0.08 * j,
          -3.39 + 0.061 * k,
          0.008,
          0.047,
          0.03,
          black,
        );
    for (let z of [-3.34, -1.7, 0.1, 1.67, 3.38])
      cyl(shell, side * 2.167, 0.377, z, 0.036, 0.014, "%" + silver);
  }
  // Raised stiffening ribs and screw heads catch light along the brushed cover.
  for (let x of [-2.06, 2.06])
    for (let z of [-3.34, -1.7, -0.1, 1.33, 2.4, 3.3]) {
      cyl(lid, x, 0.456, z, 0.028, 0.012, "%#6b7380");
      box(lid, x, 0.463, z, 0.039, 0.004, 0.006, black);
    }
  for (let x of [-1.94, 1.94])
    box(lid, x, 0.456, -0.72, 0.026, 0.008, 4.87, "%#9ca8b6");
  box(lid, 0, 0.422, -0.72, 4.42, 0.054, 5.72, "~#a5afbe");
  box(lid, 0, 0.422, 2.875, 4.42, 0.054, 1.42, "~#c1c7d1");
  for (let z of [1.71, 1.79, 2.13, 2.22, 3.52, -3.46])
    box(lid, 0, 0.454, z, 4.32, 0.015, 0.013, "%#738091");
  for (let x of [-2.17, 2.17])
    box(lid, x, 0.456, 0, 0.015, 0.012, 7.08, "%#e3e5e6");
  // Printed service legend with schematic glyphs only. No real identifiers.
  surface(lid, 0.02, 0.456, 2.86, 3.79, 0.92, true, (c, w, h) => {
    c.fillStyle = "#ced4db";
    c.fillRect(0, 0, w, h);
    c.lineWidth = 0.009;
    c.strokeStyle = "#313c4b";
    c.strokeRect(0.02, 0.02, w - 0.04, h - 0.04);
    c.fillStyle = "#384250";
    c.fillRect(0.04, 0.04, w - 0.08, 0.127);
    c.font = "bold 0.087px Arial";
    c.fillStyle = "#eef2f8";
    c.fillText(
      "PowerEdge R740xd     /    2U                                   HOME.BZH     •     G6.1",
      0.085,
      0.134,
    );
    for (let i = 0; i < 5; i++) {
      let x = i * 0.75 + 0.05;
      c.strokeRect(x, 0.2, 0.685, 0.655);
      for (let n = 0; n < 6; n++) {
        c.fillStyle = n === 0 && i === 3 ? "#ee622b" : "#616d7c";
        c.fillRect(
          x + 0.06,
          0.564 + n * 0.043,
          0.37 + 0.15 * Math.cos(i + n),
          0.018,
        );
      }
      for (let j = 0; j <= i + 1; j++)
        c.strokeRect(
          x + 0.05 + (j * 0.57) / (i + 2),
          0.255,
          0.48 / (i + 2),
          0.22,
        );
    }
  });
  box(lid, 0, 0.46, 0.85, 0.196, 0.035, 0.68, black);
  box(lid, 0, 0.484, 0.84, 0.15, 0.035, 0.49, "%#575f70");
  box(lid, 0, 0.51, 1.01, 0.108, 0.02, 0.05, "~#999fae");
  for (let side of [-1, 1]) {
    for (let j = 0; j < 3; j++)
      box(lid, side * 2.05, 0.455, -3.2 + j * 0.075, 0.13, 0.01, 0.025, slate);
    box(lid, side * 2, 0.461, 1.91, 0.182, 0.008, 0.073, blue);
  }
  // Front panel, rack ears and controls.
  box(shell, 0, -0.015, 3.465, 4.42, 0.857, 0.16, off);
  for (let i = 0; i < 24; i++) {
    let x = bayX(i);
    box(shell, x - 0.088, 0, 3.564, 0.009, 0.792, 0.027, slate);
    for (let y of [-0.322, 0.322])
      box(shell, x, y, 3.552, 0.134, 0.009, 0.005, "#20272d");
  }
  for (let s of [-1, 1]) {
    plate(shell, 2.279 * s, -0.01, 3.525, 0.275, 0.855, 0.235, slate, 0.028);
    plate(shell, 2.279 * s, -0.01, 3.657, 0.24, 0.81, 0.032, onyx, 0.025);
    box(shell, s * 2.393, 0, 3.684, 0.018, 0.82, 0.02, "%" + silver);
    box(shell, 2.293 * s, -0.233, 3.69, 0.173, 0.25, 0.04, black);
    box(shell, 2.293 * s, -0.119, 3.723, 0.173, 0.019, 0.02, "~#596170");
  }
  box(shell, -2.305, 0.11, 3.695, 0.03, 0.35, 0.024, "!#5ea1ff");
  for (let j = 0; j < 5; j++)
    box(
      shell,
      -2.245,
      0.27 - j * 0.074,
      3.695,
      0.028,
      0.021,
      0.022,
      "~#aabdce",
    );
  cyl(shell, 2.24, 0.343, 3.696, 0.043, 0.018, green, PI / 2);
  cyl(shell, 2.24, 0.343, 3.71, 0.031, 0.015, black, PI / 2);
  for (let j = 0; j < 2; j++) {
    box(
      shell,
      2.238,
      0.185 - j * 0.195,
      3.698,
      0.063,
      0.149,
      0.032,
      "%" + silver,
    );
    box(shell, 2.238, 0.185 - j * 0.195, 3.718, 0.042, 0.127, 0.013, off);
    box(shell, 2.245, 0.185 - j * 0.195, 3.73, 0.012, 0.09, 0.01, blue);
  }
  plate(shell, 2.334, 0.141, 3.699, 0.084, 0.225, 0.02, "%" + silver, 0.022);
  box(shell, 2.334, 0.14, 3.719, 0.06, 0.182, 0.028, black);
  for (let j = 0; j < 9; j++)
    cyl(
      shell,
      2.32 + (j % 2) * 0.027,
      0.073 + j * 0.016,
      3.735,
      0.006,
      0.003,
      gold,
      PI / 2,
    );
  // 24 vertical bays: 14 SAS, 8 blanks, two NVMe. Each carriage travels on its axis.
  for (let i = 0; i < 24; i++) {
    const x = bayX(i),
      installed = i < 14 || i >= 22;
    const g = group(root, x, -0.01, 0);
    g.scale.x = 0.89;
    disks.push(g);
    if (i >= 22) nv.push(g);
    box(g, 0, 0, 3.595, 0.17, 0.779, 0.09, onyx);
    if (!installed) {
      for (let j = 0; j < 17; j++)
        box(g, 0, -0.33 + j * 0.041, 3.644, 0.118, 0.016, 0.012, off);
      continue;
    }
    box(g, 0, 0, 3.043, 0.152, 0.708, 1.045, "~#737e90");
    box(g, 0, 0.356, 3.04, 0.142, 0.017, 1.036, "%" + edge);
    for (let face of [-1, 1]) {
      box(g, face * 0.081, 0, 3.026, 0.009, 0.505, 0.72, "~#cdd3d9");
      for (let j = 0; j < 8; j++)
        box(
          g,
          face * 0.087,
          -0.167 + j * 0.018,
          3.003,
          0.009,
          0.008,
          0.42 - (j % 3) * 0.045,
          slate,
        );
      box(
        g,
        face * 0.087,
        0.157,
        3.003,
        0.009,
        0.077,
        0.511,
        i >= 22 ? blue : slate,
      );
    }
    for (let j = 0; j < 4; j++)
      box(g, 0, 0.367, 2.8 + j * 0.045, 0.099, 0.009, 0.019, slate);
    box(
      g,
      0,
      0.367,
      3.313,
      0.113,
      0.016,
      0.28,
      i >= 22
        ? blue
        : i >= 12
          ? "#00c7e9"
          : i >= 4 && i <= 9
            ? "#ff6a1a"
            : onyx,
    );

    for (let sx of [-1, 1])
      for (let sy of [-1, 1])
        for (let sz of [2.67, 3.44])
          cyl(g, sx * 0.083, 0.301 * sy, sz, 0.021, 0.021, black, 0, PI / 2);
    for (let sy of [-1, 1])
      box(g, 0.079 * sy, 0, 3.66, 0.011, 0.758, 0.057, "~#828b93");
    for (let j = 0; j < 12; j++) {
      box(g, -0.012, -0.265 + j * 0.038, 3.65, 0.095, 0.025, 0.02, off);
      box(g, 0.009, -0.265 + j * 0.038, 3.66, 0.013, 0.024, 0.02, slate);
    }
    box(g, 0.042, 0, 3.69, 0.022, 0.56, 0.035, "%#969da7");
    box(g, -0.017, 0.221, 3.667, 0.105, 0.155, 0.084, black);
    box(
      g,
      -0.018,
      0.225,
      3.715,
      0.091,
      0.092,
      0.012,
      i >= 22 ? "#177dff" : "~#414655",
    );
    for (let j = 0; j < 2; j++)
      box(
        g,
        -0.037 + j * 0.066,
        0.326,
        3.672,
        0.025,
        0.026,
        0.025,
        i === 12 || i === 13 ? slate : j === 0 ? green : "!#08c774",
      );
    box(g, 0, -0.34, 3.678, 0.14, 0.046, 0.026, i >= 22 ? blue : slate);
  }
  // Three rows of die-cast hexagonal grille. Clip horizontal bevels to the frame.
  for (const s of [-1, 1]) {
    plate(front, s * 2.039, 0, 3.799, 0.216, 0.816, 0.137, "~#232936", 0.035);
    box(front, 0, s * 0.394, 3.79, 4.1, 0.035, 0.116, "%#9ca8b7");
  }
  const fence = new Set(),
    r = 0.25,
    step = r * Math.sqrt(3);
  for (let row = -2; row <= 2; row++)
    for (let k = -6; k <= 6; k++) {
      const cx = k * 1.5 * r,
        cy = (row + (k % 2) * 0.5) * step;
      for (let a = 0; a < 6; a++) {
        let x1 = cx + r * Math.cos((a * PI) / 3),
          x2 = cx + r * Math.cos(((a + 1) * PI) / 3),
          y1 = cy + r * Math.sin((a * PI) / 3),
          y2 = cy + r * Math.sin(((a + 1) * PI) / 3);
        let dx = x2 - x1,
          dy = y2 - y1,
          lo = 0,
          hi = 1;
        for (let [v, d, l] of [
          [x1, dx, 1.97],
          [y1, dy, 0.393],
        ]) {
          if (Math.abs(d) < 0.00001) {
            if (Math.abs(v) > l) hi = -1;
            continue;
          }
          const u = (-l - v) / d,
            t = (l - v) / d;
          lo = Math.max(lo, Math.min(u, t));
          hi = Math.min(hi, Math.max(u, t));
        }
        if (hi <= lo) continue;
        let x = x1 + ((hi + lo) / 2) * dx,
          y = y1 + ((hi + lo) / 2) * dy,
          len = r * (hi - lo) + 0.016,
          angle = Math.atan2(dy, dx),
          key = [Math.round(x * 1e3), Math.round(y * 1e3)].join();
        if (fence.has(key)) continue;
        fence.add(key);
        box(front, x, y, 3.805, len, 0.049, 0.097, "~#444c5b", 0, 0, angle);
        box(front, x, y, 3.859, len, 0.041, 0.018, "%#d7dce6", 0, 0, angle);
      }
    }
  plate(front, 0, 0, 3.876, 1.07, 0.232, 0.02, "~#222735", 0.041);
  label(front, 0, 0, 3.889, 0.9, 0.184, "DELL EMC", "#eef5ff", false, 500);
  plate(front, 1.3, 0.302, 3.863, 1.12, 0.178, 0.033, black, 0.03);
  label(front, 1.27, 0.303, 3.886, 0.8, 0.084, "‹   ›    R740xd", "#94ddff");
  cyl(front, -1.85, 0.218, 3.858, 0.097, 0.083, "%#7a8089", PI / 2);
  cyl(front, -1.85, 0.218, 3.904, 0.071, 0.02, black, PI / 2);
  box(front, -1.85, 0.218, 3.916, 0.013, 0.073, 0.01, "~#8c93a2");

  // Motherboard, rear I/O and pair of power units.
  box(shell, 0, -0.335, -0.55, 4.27, 0.065, 5.75, "~#125345");
  box(shell, 0, -0.018, -3.515, 4.39, 0.815, 0.09, "~#697485");
  for (let s of [-1, 1]) {
    const x = s * 1.77;
    box(shell, x, -0.005, -2.61, 0.737, 0.76, 1.81, "~#a7aeb7");
    box(shell, x, 0.386, -2.61, 0.7, 0.027, 1.74, "%#838995");
    box(shell, x, 0.39, -2.21, 0.51, 0.025, 0.55, "~#cbd2d6");
    for (let i = 0; i < 8; i++)
      box(shell, x, 0.407, -2.85 - i * 0.066, 0.5, 0.005, 0.03, slate);
    box(shell, x, -0.018, -3.583, 0.717, 0.765, 0.11, black);
    cyl(shell, x, 0.075, -3.65, 0.226, 0.03, "~#576072", PI / 2);
    cyl(shell, x, 0.075, -3.669, 0.212, 0.025, black, PI / 2);
    for (let k = -4; k <= 4; k++)
      box(
        shell,
        x,
        0.075 + k * 0.043,
        -3.69,
        Math.sqrt(0.048 - (k * 0.043) ** 2) * 2,
        0.009,
        0.01,
        "%#828d9d",
      );
    box(shell, x, -0.24, -3.65, 0.277, 0.157, 0.04, slate);
    box(shell, x, -0.24, -3.677, 0.231, 0.124, 0.021, off);
    for (let j = 0; j < 3; j++)
      box(
        shell,
        x + (j - 1) * 0.063,
        -0.24,
        -3.691,
        0.013,
        0.043,
        0.015,
        "%" + edge,
      );
    box(shell, x + s * 0.292, -0.067, -3.68, 0.041, 0.405, 0.021, green);
    for (let j = 0; j < 3; j++) {
      box(
        shell,
        s * 0.926,
        0.253 - 0.215 * j,
        -3.58,
        0.87,
        0.182,
        0.06,
        "~#adb7bd",
      );
      for (let k = 0; k < 11; k++)
        box(
          shell,
          s * (0.555 + k * 0.069),
          0.253 - 0.215 * j,
          -3.617,
          0.035,
          0.097,
          0.022,
          black,
        );
    }
    for (let j = 0; j < 2; j++) {
      box(
        shell,
        s * (0.123 + 0.235 * j),
        -0.267,
        -3.6,
        0.201,
        0.166,
        0.12,
        "%" + silver,
      );
      box(
        shell,
        s * (0.123 + 0.235 * j),
        -0.267,
        -3.675,
        0.169,
        0.133,
        0.035,
        off,
      );
    }
    // riser boards and expansion brackets
    for (let j = 0; j < 2; j++) {
      let bx = s * (1.12 - 0.25 * j);
      box(shell, bx, -0.01, -2.615, 0.046, 0.53, 1.63, board);
      box(shell, bx, 0.254, -2.615, 0.051, 0.035, 1.61, "~#c19137");
      for (let k = 0; k < 4; k++)
        box(
          shell,
          bx + s * 0.031,
          0.105,
          -3.15 + 0.187 * k,
          0.05,
          0.155,
          0.132,
          black,
        );
      for (let k = 0; k < 11; k++)
        box(
          shell,
          bx + s * 0.061,
          -0.055,
          -3.19 + 0.04 * k,
          0.09,
          0.04,
          0.027,
          "%" + silver,
        );
    }
    for (let k = 0; k < 4; k++) {
      let dx = s * (1.99 + 0.036 * k);
      wire(
        shell,
        [
          [dx, -0.03, 2.38],
          [dx, 0.26, 2],
          [dx, 0.315, 0.35],
          [dx, 0.13, -1.45],
          [s * 1.59, 0.01, -1.58],
          [s * 1.35, -0.12, -2.23],
        ],
        0.023,
        k === 0 ? "#344c76" : black,
      );
    }
  }
  for (let i = 0; i < 23; i++) {
    box(shell, (i - 11) * 0.177, -0.15, 2.37, 0.11, 0.44, 0.89, "~#515d68");
    box(shell, (i - 11) * 0.177, 0.086, 2.37, 0.095, 0.025, 0.825, black);
  }
  box(shell, 0, -0.01, 2.06, 4.13, 0.778, 0.058, board);
  // Six fan modules. Front-to-back path shown as moving particles.
  // Ground plane traces and socket markings
  surface(
    shell,
    0,
    -0.298,
    -0.44,
    4.22,
    4.82,
    true,
    (c, w, h) => {
      c.lineWidth = 0.004;
      c.strokeStyle = "#7ed09c8c";
      for (let i = 0; i < 125; i++) {
        let x = i * 0.0335,
          y = 1.1 + 0.23 * Math.cos(i * 0.13);
        c.beginPath();
        c.moveTo(x, 0.1);
        c.lineTo(x, y);
        c.lineTo(x + 0.28, y + 0.28);
        c.lineTo(x + 0.28, h - 0.4);
        c.stroke();
      }
      c.fillStyle = "#cee8df";
      c.font = ".073px monospace";
      for (let j = 0; j < 13; j++) c.fillText("C" + (j + 21), j * 0.31, 1.47);
    },
    1024,
  );
  const rotors = [];
  for (let i = 0; i < 6; i++) {
    let x = (i - 2.5) * 0.686;
    let unit = group(fans, x, 0.01, 1.536);
    plate(unit, 0, 0, 0, 0.67, 0.738, 0.74, onyx, 0.038);
    box(unit, 0, 0.36, 0, 0.617, 0.074, 0.545, "~#424756");
    box(unit, 0, 0.4, 0.01, 0.43, 0.015, 0.25, black);
    box(unit, 0, 0.416, 0.03, 0.24, 0.028, 0.126, blue);
    cyl(unit, 0, -0.022, 0.374, 0.306, 0.025, off, PI / 2);
    let rotor = group(unit, 0, -0.022, 0.392);
    rotors.push(rotor);
    for (let j = 0; j < 9; j++) {
      let a = (j * turn) / 9;
      box(
        rotor,
        0.196 * Math.cos(a),
        0.196 * Math.sin(a),
        0,
        0.19,
        0.076,
        0.022,
        "~#808899",
        0,
        0.28,
        a + 0.32,
      );
    }
    cyl(unit, 0, -0.022, 0.41, 0.1, 0.045, slate, PI / 2);
  }
  const flow = new T.BufferGeometry(),
    dots = new Float32Array(270 * 3);
  flow.setAttribute("position", new T.BufferAttribute(dots, 3));
  let streams = new T.Points(
    flow,
    new T.PointsMaterial({
      color: 0x7decff,
      size: 0.065,
      opacity: 0.8,
      transparent: true,
      blending: T.AdditiveBlending,
      depthWrite: false,
    }),
  );
  streams.frustumCulled = false;
  root.add(streams);
  // CPU packages, heatsinks, sockets and DRAM, 2 banks of 12 slots per processor.
  for (let side of [-1, 1]) {
    let x = side * 1.035;
    box(shell, x, -0.24, -0.26, 0.96, 0.135, 1.47, black);
    box(shell, x, -0.142, -0.26, 0.898, 0.066, 1.33, "~#657385");
    box(shell, x, -0.088, -0.26, 0.68, 0.069, 0.839, "~#0e644c");
    box(shell, x, -0.023, -0.26, 0.583, 0.074, 0.731, "%#d7cabe");
    label(shell, x, 0.018, -0.26, 0.407, 0.115, "XEON", "#38393e", true);
    label(shell, x, 0.018, 0.012, 0.32, 0.052, "GOLD 6240R", "#34363f", true);
    label(
      shell,
      x,
      -0.295,
      -1.045,
      0.406,
      0.078,
      side < 0 ? "CPU 1" : "CPU 2",
      "#d2ffd5",
      true,
    );
    let hs = group(root, x, 0, -0.26);
    chips.push(hs);
    box(hs, 0, 0.068, 0, 0.893, 0.09, 1.322, "%#c39052");
    for (let k = 0; k < 36; k++)
      box(hs, (k - 17.5) * 0.024, 0.24, 0, 0.012, 0.269, 1.29, "%#d8cabc");
    for (let s of [-1, 1]) {
      box(hs, 0, 0.361, s * 0.34, 0.93, 0.025, 0.069, "%#e3dace");
      for (let j of [-1, 1]) {
        cyl(hs, 0.405 * s, 0.37, 0.571 * j, 0.048, 0.045, slate);
        cyl(hs, 0.405 * s, 0.391, 0.571 * j, 0.036, 0.018, "%" + silver);
        box(hs, 0.405 * s, 0.403, 0.571 * j, 0.052, 0.007, 0.008, black);
      }
      box(hs, s * 0.45, 0.275, 0.522 * s, 0.06, 0.153, 0.1, blue);
      // Slot population schematic: four installed for each CPU.
      for (let i = 0; i < 6; i++) {
        let xx = x + s * (0.544 + i * 0.074);
        box(
          shell,
          xx,
          -0.25,
          -0.23,
          0.058,
          0.099,
          1.465,
          i % 2 ? black : "#7a8694",
        );
        box(shell, xx, -0.197, -0.23, 0.018, 0.01, 1.409, black);
        for (let j of [-1, 1])
          box(
            shell,
            xx,
            -0.174,
            -0.23 + j * 0.698,
            0.056,
            0.09,
            0.074,
            i % 2 ? slate : edge,
          );
        if (i === 1 || i === 4) {
          const stick = group(root, xx, -0.164, -0.23);
          dimms.push(stick);
          box(stick, 0, 0.152, 0, 0.024, 0.313, 1.338, "~#16674d");
          box(stick, 0, 0.007, 0, 0.028, 0.027, 1.268, "~" + gold);
          for (let face of [-1, 1])
            for (let n = 0; n < 9; n++)
              box(
                stick,
                face * 0.019,
                0.17,
                (n - 4) * 0.141,
                0.017,
                0.19,
                0.112,
                black,
              );
          box(stick, 0, 0.314, 0, 0.03, 0.014, 1.332, "~#6da697");
        }
      }
    }
    for (let i = 0; i < 12; i++) {
      cyl(shell, x - 0.415 + i * 0.075, -0.232, 0.68, 0.029, 0.135, slate);
      cyl(shell, x - 0.415 + i * 0.075, -0.157, 0.68, 0.028, 0.012, "%" + edge);
      box(
        shell,
        x - 0.433 + i * 0.079,
        -0.228,
        -1.216,
        0.066,
        0.136,
        0.11,
        black,
      );
    }
    for (let j = 0; j < 4; j++)
      for (let k = 0; k < 14; k++)
        box(
          shell,
          x - 0.463 + k * 0.075,
          -0.29,
          -1.395 - j * 0.079,
          0.036,
          0.025,
          0.019,
          j % 2 ? "~" + gold : "~#c6c7cb",
        );
  }
  box(boss, 0, 0.025, -2.419, 1.035, 0.047, 1.686, board);
  for (let side of [-1, 1]) {
    let x = side * 0.222;
    box(boss, x, 0.073, -2.43, 0.345, 0.034, 1.319, onyx);
    for (let n = 0; n < 4; n++)
      box(boss, x, 0.119, -2.89 + n * 0.269, 0.288, 0.067, 0.219, black);
    box(boss, x, 0.155, -2.404, 0.26, 0.011, 0.769, "~#ccd8df");
    label(boss, x, 0.163, -2.409, 0.23, 0.082, "480", "#1c2136", true);
    box(boss, x, 0.124, -1.793, 0.317, 0.062, 0.105, "~" + gold);
  }
  // Air guide represented as an exploded teaching layer.
  box(shield, 0, 0.389, -0.05, 3.966, 0.044, 2.264, onyx);
  for (let x of [-1.884, -0.107, 0.107, 1.884])
    box(shield, x, 0.255, -0.05, 0.043, 0.254, 2.265, black);
  for (let s of [-1, 1])
    for (let i = 0; i < 6; i++)
      box(shield, s * (0.42 + 0.23 * i), 0.414, -0.13, 0.04, 0.014, 1.8, slate);
  // Activity lights and stack of VMs, each tile represents exactly one production guest.
  const vms = group(root),
    tiles = [];
  for (let i = 0; i < counts[0] + counts[1] + counts[2]; i++) {
    const host = i < counts[0] ? 0 : i < counts[0] + counts[1] ? 1 : 2,
      idx = i - [0, counts[0], counts[0] + counts[1]][host],
      g = group(vms);
    g.userData = { host, idx };
    tiles.push(g);
    const c = ["#1b59ff", "#ff6417", "#06bdad"][host],
      glow = ["!#73caff", "!#ffe5a0", "!#9cffe7"][host];
    plate(g, 0, 0, 0, 0.44, 0.3, 0.28, "~" + c, 0.031);
    box(g, 0, 0.048, 0.15, 0.29, 0.018, 0.014, glow);
    box(g, -0.062, -0.017, 0.15, 0.163, 0.012, 0.015, glow);
  }
  for (let [g, parts] of batches)
    for (let [name, q] of Object.entries(parts)) {
      const geo = new T.BufferGeometry();
      for (let [a, l] of [
        ["position", "p"],
        ["color", "c"],
        ["normal", "n"],
      ])
        geo.setAttribute(a, new T.Float32BufferAttribute(q[l], 3));
      geo.setIndex(q.i);
      g.add(new T.Mesh(geo, materials[name]));
    }
  batches.clear();
  // Directional brushed grain, evaluated in position space.
  for (let [kind, material] of Object.entries(materials))
    if (kind !== "emission") {
      material.onBeforeCompile = (shader) => {
        shader.vertexShader =
          "varying vec3 vMetal;\n" +
          shader.vertexShader.replace(
            "#include <begin_vertex>",
            "#include <begin_vertex>\nvMetal=position;",
          );
        shader.fragmentShader =
          "varying vec3 vMetal;\n" +
          shader.fragmentShader.replace(
            "#include <color_fragment>",
            "#include <color_fragment>\nfloat lines=fract(sin(dot(floor(vMetal*vec3(45.,84.,375.)),vec3(1.23,48.73,7.27)))*3489.75); diffuseColor.rgb *= 0.88+0.125*lines;",
          );
      };
    }
  return {
    root,
    lid,
    front,
    shield,
    fans,
    rotors,
    dimms,
    chips,
    boss,
    disks,
    nv,
    tiles,
    vms,
    streams,
    dots,
  };
}
