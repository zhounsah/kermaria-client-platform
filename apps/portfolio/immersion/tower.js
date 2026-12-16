import * as T from "three";
import {
  group,
  TAU,
  keys,
  smooth,
  black,
  dark,
  steel,
  iron,
  amber,
  ice,
  blue,
  mint,
} from "./kit.js";
export function tower(k) {
  const { root, box, bevel, round, ring, cable, shade, text, pin } = k;
  const fins = [],
    motors = [];
  const caseBody = group(root);
  const finish = "%#546173",
    trim = "%#b5c8dc",
    board = "#173743",
    gold = "#ecad59";
  shade(root, 0, 0.001, 0, 6.65, 4.54);
  for (const x of [-1.6, 1.58])
    for (const z of [-0.78, 0.78])
      bevel(caseBody, black, x, 0.112, z, 0.49, 0.224, 0.36, 0.04);
  for (const y of [0.26, 4.54]) {
    bevel(caseBody, iron, 0, y, 0, 4.04, 0.121, 2.088, 0.034);
    for (let i = 0; i < 36; i++)
      box(
        caseBody,
        black,
        -1.69 + i * 0.089,
        y + 0.065,
        0.024,
        0.044,
        0.019,
        1.61,
      );
  }
  // Rear tray, exhaust and expansion slots; the side facing +Z stays accessible.
  box(caseBody, iron, -0.1, 2.4, -0.983, 3.713, 4.18, 0.093);
  for (const x of [-1.966, 1.956])
    for (const z of [-0.976, 0.975])
      box(caseBody, finish, x, 2.398, z, 0.088, 4.19, 0.114);
  for (const x of [-1.954, 1.936])
    box(caseBody, dark, x, 2.396, 0, 0.069, 4.19, 1.966);
  for (let j = 0; j < 7; j++) {
    box(caseBody, steel, -1.905, 1.34 + 0.194 * j, -0.076, 0.042, 0.154, 1.492);
    for (let i = 0; i < 9; i++)
      box(
        caseBody,
        black,
        -1.878,
        1.34 + 0.194 * j,
        -0.68 + i * 0.144,
        0.015,
        0.076,
        0.085,
      );
  }
  bevel(caseBody, black, 0.922, 0.723, 0, 2.079, 0.811, 1.974);
  box(caseBody, iron, -0.996, 1.124, 0, 1.78, 0.056, 1.94);
  for (let j = 0; j < 7; j++)
    box(caseBody, black, 0.874, 0.49 + j * 0.074, 0.999, 1.418, 0.043, 0.039);
  for (const y of [1.32, 2.39, 3.46])
    bevel(caseBody, black, 1.142, y, -0.927, 0.391, 0.667, 0.109, 0.046);
  for (let i = 0; i < 4; i++)
    round(
      caseBody,
      i === 0 ? steel : dark,
      1.811,
      4.615,
      -0.644 + i * 0.39,
      i === 0 ? 0.12 : 0.066,
      0.035,
    );
  const vanes = (g, r, tint) => {
    const rotor = group(g, 0, 0, 0.038);
    for (let i = 0; i < 9; i++) {
      const spoke = group(rotor);
      spoke.rotation.z = (TAU * i) / 9;
      const blade = new T.Shape();
      blade.moveTo(0.12 * r, -r * 0.1);
      blade.quadraticCurveTo(0.59 * r, -r * 0.32, 0.903 * r, -r * 0.035);
      blade.quadraticCurveTo(r, 0.18 * r, 0.85 * r, 0.31 * r);
      blade.quadraticCurveTo(0.55 * r, -0.07 * r, 0.114 * r, 0.19 * r);
      const m = new T.Mesh(
        new T.ExtrudeGeometry(blade, {
          depth: 0.032,
          bevelEnabled: false,
          curveSegments: 4,
        }),
        k.material(tint),
      );
      m.rotation.x = 0.15;
      spoke.add(m);
    }
    round(rotor, iron, 0, 0, 0.07, r * 0.257, 0.148).rotation.x = TAU / 4;
    round(rotor, black, 0, 0, 0.15, r * 0.191, 0.019).rotation.x = TAU / 4;
    motors.push(rotor);
  };
  function fan(p, x, y, z, r, axis, c) {
    const g = group(p, x, y, z);
    if (axis === "x") g.rotation.y = TAU / 4;
    if (axis === "y") g.rotation.x = TAU / 4;
    bevel(g, black, 0, 0, -0.071, r * 2.08, r * 2.08, 0.14, 0.044);
    round(g, dark, 0, 0, 0, r, 0.029).rotation.x = TAU / 4;
    ring(g, steel, 0, 0, 0.044, r, 0.026);
    const trace = ring(g, c, 0, 0, 0.085, r * 0.912, 0.022);
    fins.push(trace);
    vanes(g, r, "%#8192ab");
    for (let i of [-1, 1])
      for (let j of [-1, 1])
        round(
          g,
          steel,
          i * r * 0.914,
          j * r * 0.914,
          0.02,
          0.027,
          0.039,
        ).rotation.x = TAU / 4;
    return g;
  }
  for (let i = 0; i < 3; i++)
    fan(
      caseBody,
      2.035,
      1.074 + i * 1.31,
      0,
      0.604,
      "x",
      i === 1 ? amber : blue,
    );
  for (let z of [-0.911, 0.911])
    box(caseBody, black, 2.126, 2.38, z, 0.28, 4.25, 0.214);
  for (let i = 0; i < 41; i++)
    box(
      caseBody,
      "#172032",
      2.27,
      2.395,
      (i - 20) * 0.041,
      0.014,
      4.122,
      0.009,
    );
  text(
    caseBody,
    "AX65",
    2.29,
    0.449,
    0,
    0.59,
    0.145,
    "#b6cbf4",
    "#172338",
  ).rotation.y = TAU / 4;
  const exhaust = fan(caseBody, -1.824, 3.778, 0.27, 0.546, "x", ice);
  exhaust.scale.setScalar(0.97);
  const parts = [];
  function stage(step, name, location, axis, distance) {
    const el = group(root, ...location);
    parts.push({ el, step, location, axis, distance });
    pin(el, 0, step === 2 ? 0.39 : 0, 0.182, name, step);
    return el;
  }
  pin(caseBody, 2.08, 4.22, 0.55, "AX65", 0);
  const base = stage(1, "B760 / B550", [-0.378, 2.84, -0.83], 2, 2.7);
  bevel(base, board, 0, 0, 0, 2.78, 2.97, 0.062, 0.025);
  for (let i = 0; i < 42; i++) {
    const y = -1.376 + i * 0.065;
    box(base, i % 4 ? "#327877" : gold, -0.118, y, 0.032, 2.37, 0.009, 0.006);
  }
  for (let i of [-1, 0, 1])
    for (let j of [-1, 0, 1]) {
      round(base, gold, i * 1.29, j * 1.395, 0.047, 0.044, 0.025).rotation.x =
        TAU / 4;
      round(base, black, i * 1.29, j * 1.395, 0.064, 0.023, 0.013).rotation.x =
        TAU / 4;
    }
  for (let i = 0; i < 8; i++) {
    box(base, steel, -1.28, 1.148 - i * 0.23, 0.177, 0.196, 0.181, 0.293);
    box(
      base,
      i % 2 ? blue : black,
      -1.31,
      1.148 - i * 0.23,
      0.328,
      0.1,
      0.103,
      0.015,
    );
    box(base, iron, -0.895 + i * 0.159, 1.258, 0.112, 0.129, 0.211, 0.174);
    round(
      base,
      trim,
      -0.851,
      0.992 - i * 0.152,
      0.109,
      0.056,
      0.127,
    ).rotation.x = TAU / 4;
  }
  bevel(base, iron, -0.29, 0.59, 0.083, 0.977, 0.964, 0.103);
  box(base, black, -0.29, 0.59, 0.143, 0.828, 0.819, 0.031);
  for (let i = 0; i < 4; i++)
    box(base, black, 0.61 + 0.157 * i, 0.602, 0.107, 0.095, 1.612, 0.15);
  for (const y of [-0.68, -1.144])
    box(base, steel, -0.305, y, 0.109, 1.62, 0.1, 0.151);
  for (let i = 0; i < 24; i++)
    box(base, black, -0.92 + i * 0.077, -1.403, 0.106, 0.051, 0.056, 0.126);
  bevel(base, finish, 0.861, -0.941, 0.16, 0.71, 0.581, 0.231);
  const b760 = text(base, "B760M", 0.86, -0.94, 0.282, 0.585, 0.125);
  const b550 = text(base, "B550M", 0.86, -0.94, 0.282, 0.585, 0.125, "#ff935e");
  const cpu = stage(2, "CPU", [-0.668, 3.43, -0.637], 2, 1.59);
  bevel(cpu, gold, 0, 0, 0, 0.795, 0.795, 0.056);
  bevel(cpu, trim, 0, 0, 0.054, 0.715, 0.717, 0.09);
  const intel = text(cpu, "CORE  i5", 0, 0.025, 0.104, 0.635, 0.143, "#16304b");
  const amd = text(cpu, "RYZEN  7", 0, 0.025, 0.105, 0.635, 0.143, "#7e330b");
  const ram = stage(3, "DDR4", [0.55, 3.44, -0.611], 2, 1.653);
  for (let i = 0; i < 2; i++) {
    const bar = group(ram, i * 0.314 - 0.157, 0, 0);
    box(bar, board, 0, 0, 0.086, 0.049, 1.57, 0.412);
    bevel(bar, iron, 0, 0, 0.231, 0.106, 1.585, 0.343, 0.017);
    box(bar, i === 0 ? blue : ice, 0, 0, 0.412, 0.062, 1.488, 0.022);
    for (let j = 0; j < 9; j++)
      box(bar, steel, 0, -0.699 + j * 0.175, 0.41, 0.109, 0.041, 0.013);
  }
  const ssd = stage(4, "NVMe", [-0.58, 2.49, -0.726], 2, 1.773);
  box(ssd, black, 0, 0, 0, 1.202, 0.294, 0.092);
  for (let i = 0; i < 3; i++)
    box(ssd, iron, -0.322 + 0.323 * i, 0, 0.06, 0.287, 0.247, 0.038);
  box(ssd, blue, -0.45, 0, 0.091, 0.11, 0.256, 0.017);
  text(ssd, "NVMe   512 GB", 0.058, 0, 0.091, 0.741, 0.116);
  round(ssd, steel, 0.545, 0, 0.067, 0.042, 0.02).rotation.x = TAU / 4;
  const cooler = stage(5, "120 mm", [-0.668, 3.43, -0.398], 2, 2.17);
  box(cooler, trim, 0, 0, -0.055, 0.61, 0.618, 0.166);
  for (let x of [-0.31, -0.17, 0.17, 0.31]) {
    cable(
      cooler,
      "#c88150",
      [
        [x, -0.22, -0.089],
        [x, -0.48, 0.03],
        [x, -0.51, 1.32],
      ],
      0.036,
    );
    cable(
      cooler,
      "#c88150",
      [
        [x, 0.22, -0.089],
        [x, 0.48, 0.03],
        [x, 0.51, 1.32],
      ],
      0.036,
    );
  }
  for (let i = 0; i < 25; i++)
    box(cooler, trim, 0, 0, 0.16 + i * 0.043, 0.774, 1.15, 0.024);
  bevel(cooler, iron, 0, 0, 1.254, 0.816, 1.182, 0.087);
  fan(cooler, 0.522, 0, 0.67, 0.53, "x", mint);
  text(cooler, "T R", 0, 0.01, 1.309, 0.596, 0.219);
  const psu = stage(6, "650 W", [-1.003, 0.723, 0.049], 2, 2.32);
  bevel(psu, black, 0, 0, 0.014, 1.696, 0.695, 1.851);
  box(psu, iron, 0, 0, 0.943, 1.612, 0.614, 0.044);
  text(psu, "MAG   650 W", 0, 0, 0.977, 1.307, 0.224);
  box(psu, amber, 0, -0.21, 0.988, 1.48, 0.022, 0.021);
  const gpu = stage(7, "RTX 5050", [-0.549, 1.88, -0.027], 2, 2.49);
  bevel(gpu, black, 0, 0, 0, 2.489, 0.489, 1.409);
  box(gpu, board, 0, 0.257, 0, 2.45, 0.038, 1.37);
  box(gpu, steel, -1.21, 0.006, 0, 0.086, 0.55, 1.525);
  for (let i = 0; i < 17; i++)
    box(gpu, steel, 0.478 + i * 0.04, 0.009, 0.711, 0.021, 0.348, 0.03);
  text(gpu, "GEFORCE RTX", -0.31, 0.01, 0.716, 1.303, 0.2);
  box(gpu, mint, -0.94, 0.012, 0.719, 0.047, 0.266, 0.017);
  const gf = fan(gpu, 0.25, -0.237, 0, 0.52, "y", ice);
  gf.scale.setScalar(0.885);
  const wires = group(root);
  for (let i = 0; i < 5; i++) {
    const x = 1.09 + i * 0.049;
    cable(
      wires,
      i === 2 ? amber : black,
      [
        [1.04, 3.04 + i * 0.049, -0.68],
        [x + 0.24, 3.04 + i * 0.048, -0.337],
        [x + 0.17, 1.636, -0.183],
        [0.305, 1.131, -0.463],
      ],
      0.023,
    );
    cable(
      wires,
      i === 1 ? blue : iron,
      [
        [0.571, 2.066 + i * 0.024, 0.219],
        [0.768, 1.803, 0.633 + i * 0.041],
        [0.779, 1.249, 0.493 + i * 0.035],
        [0.325, 1.094, 0.313],
      ],
      0.02,
    );
  }
  pin(wires, 1.17, 2.55, 0.14, "ATX", 8);
  const cover = group(root);
  const glass = new T.MeshPhysicalMaterial({
    color: "#89bee2",
    transparent: true,
    opacity: 0.18,
    roughness: 0.16,
    metalness: 0.22,
    depthWrite: false,
    side: T.DoubleSide,
  });
  box(cover, glass, 0, 2.426, 1.061, 4.05, 4.15, 0.028);
  for (const x of [-1.918, 1.91])
    for (const y of [0.427, 4.398])
      round(cover, steel, x, y, 1.095, 0.055, 0.05).rotation.x = TAU / 4;
  for (const y of [0.326, 4.483])
    box(cover, black, 0, y, 1.082, 4.021, 0.067, 0.052);
  const positions = [
    [0, 2.36, 0, 6.7, 5.75, 0.65, 0.31],
    [-0.32, 2.77, -0.32, 5.3, 4.2, -0.12, 0.17],
    [-0.64, 3.43, -0.33, 2.42, 2.11, 0.22, 0.21],
    [0.154, 3.36, -0.25, 3, 2.69, 0.67, 0.23],
    [-0.58, 2.51, -0.39, 2.81, 1.92, -0.22, 0.27],
    [-0.56, 3.22, 0.038, 4.8, 3.6, 0.89, 0.16],
    [-0.38, 1.037, 0.42, 4.5, 2.8, 0.29, 0.26],
    [-0.41, 1.915, 0.62, 4.53, 3.15, 0.22, -0.09],
    [0, 2.31, 0.26, 6.4, 5.3, 0.29, 0.23],
    [0, 2.31, 0, 6.9, 5.95, 0.74, 0.3],
  ];
  return (t, time, choice) => {
    const powered = smooth(t, 8, 9);
    for (const part of parts) {
      const u = smooth(t, part.step - 0.88, part.step);
      part.el.visible = u > 0.001;
      part.el.position.fromArray(part.location);
      part.el.position.setComponent(
        part.axis,
        part.location[part.axis] + (1 - u) * part.distance,
      );
    }
    intel.visible = b760.visible = choice === 0;
    amd.visible = b550.visible = choice === 1;
    cpu.scale.y = choice ? 1 : 1.074;
    cpu.scale.x = choice ? 1 : 0.92;
    cover.visible = powered > 0.01;
    cover.position.z = 2 * (1 - powered);
    wires.visible = t > 7.43;
    for (const f of fins) f.visible = powered > 0.7;
    for (const m of motors) m.rotation.z = powered * time * 1.81;
    return keys(t, positions);
  };
}
