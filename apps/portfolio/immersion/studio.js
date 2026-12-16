import * as T from "three";
import {
  group,
  TAU,
  keys,
  black,
  dark,
  steel,
  iron,
  ceramic,
  amber,
  blue,
  mint,
  red,
  smooth,
} from "./kit.js";
import { devices } from "./devices.js";
export function studio(k) {
  const {
    root,
    box,
    bevel,
    ball,
    round,
    ring,
    cable,
    flow,
    shade,
    text,
    pin,
    animations,
  } = k;
  const dev = devices(k);
  const wood = "#a16242",
    oak = "#c68e5d",
    wall = "#20314b";
  const glass = new T.MeshPhysicalMaterial({
    color: "#8cdaff",
    transparent: true,
    opacity: 0.2,
    metalness: 0.18,
    roughness: 0.27,
    depthWrite: false,
    side: T.DoubleSide,
  });
  // A cutaway, not the actual floor plan.
  bevel(root, "%#455d78", 0, -0.24, 0, 12.42, 0.51, 7.99, 0.11);
  box(root, black, 0, -0.24, 3.994, 11.98, 0.314, 0.01);
  box(root, amber, 0, -0.26, 4.003, 10, 0.024, 0.01);
  for (let i = 0; i < 30; i++) {
    const x = (i - 14.5) * 0.406;
    box(
      root,
      i % 3 === 0 ? "#744b35" : "#85593e",
      x,
      0.014,
      0,
      0.402,
      0.052,
      7.8,
    );
  }
  bevel(root, wall, 0, 1.64, -3.84, 12.24, 3.28, 0.19);
  for (let s of [-1, 1]) {
    box(root, wall, s * 6.047, 0.688, 0, 0.19, 1.37, 7.76);
    box(root, s === 1 ? amber : blue, s * 6.047, 1.39, 0, 0.199, 0.03, 7.76);
    box(root, wall, s * 6.047, 2.27, -2.324, 0.19, 1.93, 2.97);
    for (let i = 0; i < 13; i++)
      box(root, black, s * 5.912, 2.22, -3.55 + i * 0.21, 0.122, 1.55, 0.098);
    for (let i = 0; i < 33; i++)
      box(
        root,
        i % 4 === 0 ? oak : wood,
        s * 0.49 + s * i * 0.168,
        1.52,
        -3.701,
        0.114,
        2.93,
        0.115,
      );
    box(root, black, s * 3.1, 3.148, -3.57, 5.77, 0.211, 0.32);
    box(
      root,
      s === 1 ? amber : blue,
      s * 3.1,
      3.122,
      -3.396,
      5.66,
      0.038,
      0.03,
    );
  }
  for (let i = 0; i < 4; i++) {
    let g = group(root, [-4.87, -1.62, 1.36, 5.05][i], 1.96, -3.49);
    bevel(g, dark, 0, 0, 0, 1.05, 1.83, 0.21);
    for (let j = 0; j < 8; j++)
      box(g, "#2b3c58", (j - 3.5) * 0.112, 0, 0.112, 0.069, 1.68, 0.083);
  }
  text(
    root,
    "PRODUCTION",
    -3.31,
    2.33,
    -3.53,
    2.04,
    0.38,
    "#b7dfff",
    "#0e1e35",
  );
  text(root, "ON AIR", 3.17, 2.28, -3.54, 2.08, 0.56, "#ffdfc5", "#ae291d");
  // A line of glass with a waist-high sill separates recording and editing.
  function partition(p, width) {
    box(p, dark, 0, 0.443, 0, width, 0.82, 0.127);
    box(p, glass, 0, 1.649, 0, width, 1.602, 0.036);
    for (const x of [-width * 0.5, 0, width * 0.5])
      box(p, iron, x, 1.247, 0, 0.078, 2.49, 0.112);
    for (const y of [0.862, 2.46]) box(p, steel, 0, y, 0, width, 0.079, 0.102);
  }
  const divide = group(root, 0.012, 0, -1.03);
  divide.rotation.y = TAU / 4;
  partition(divide, 5.4);
  const booth = group(root, -4.76, 0, 0.7);
  partition(booth, 2.34);
  const side = group(root, -3.58, 0, 2.09);
  side.rotation.y = TAU / 4;
  partition(side, 2.78);
  function desk(x, z, w, d) {
    const g = group(root, x, 0, z);
    shade(g, 0, 0.048, 0, w * 1.4, d * 2.35);
    bevel(g, oak, 0, 0.904, 0, w, 0.121, d, 0.06);
    for (const a of [-1, 1]) {
      box(g, iron, a * (w * 0.5 - 0.135), 0.469, 0, 0.099, 0.89, d * 0.72);
      box(g, black, a * (w * 0.5 - 0.135), 0.087, 0, 0.19, 0.093, d * 0.86);
    }
    box(g, dark, 0, 0.68, -d * 0.29, w - 0.29, 0.256, 0.068);
    return g;
  }
  function chair(x, z, rot = 0) {
    const g = group(root, x, 0.058, z);
    g.rotation.y = rot;
    shade(g, 0, 0.004, 0, 1.39, 1.39);
    for (let j = 0; j < 5; j++) {
      const arm = group(g);
      arm.rotation.y = (j * TAU) / 5;
      box(arm, iron, 0, 0.1, 0.196, 0.059, 0.052, 0.39);
      ball(arm, black, 0, 0.066, 0.358, 0.071);
    }
    round(g, steel, 0, 0.287, 0, 0.073, 0.394);
    bevel(g, dark, 0, 0.526, 0, 0.669, 0.165, 0.567, 0.08);
    bevel(g, iron, 0, 0.864, 0.283, 0.65, 0.82, 0.128, 0.064).rotation.x = 0.12;
    bevel(g, black, 0, 0.91, 0.2, 0.552, 0.602, 0.115);
  }
  function keyboard(g, x, z) {
    bevel(g, black, x, 0.979, z, 0.817, 0.032, 0.279);
    for (let j = 0; j < 3; j++)
      for (let i = 0; i < 10; i++)
        box(
          g,
          steel,
          x + (i - 4.5) * 0.071,
          1.001,
          z + (j - 1) * 0.067,
          0.056,
          0.013,
          0.043,
        );
  }
  function desktop(p, x, z) {
    const g = group(p, x, 0, z);
    bevel(g, black, 0, 0.47, 0, 0.39, 0.825, 0.757);
    box(g, iron, 0, 0.47, 0.379, 0.32, 0.72, 0.034);
    for (let i = 0; i < 2; i++) {
      round(g, black, 0, 0.29 + i * 0.32, 0.4, 0.136, 0.022).rotation.x =
        TAU / 4;
      ring(g, blue, 0, 0.29 + i * 0.32, 0.419, 0.106, 0.011);
    }
  }
  const work = desk(-3.16, -2.204, 5.28, 1.48);
  for (let i = 0; i < 3; i++) {
    const x = (i - 1) * 1.71;
    dev.display(work, x, 0.97, -0.194, 1.35, "EDIT   0" + (i + 1));
    keyboard(work, x, 0.461);
    desktop(work, x + 0.486, -0.056);
    chair(-3.16 + x, -0.94, 0.13);
  }
  const second = desk(-1.83, 1.14, 2.95, 1.32);
  for (const x of [-0.715, 0.715]) {
    dev.display(
      second,
      x,
      0.97,
      -0.216,
      1.19,
      x < 0 ? "EDIT   04" : "EDIT   05",
      "#93afff",
    );
    keyboard(second, x, 0.361);
    desktop(second, x + 0.338, -0.056);
    chair(-1.83 + x, 2.32, -0.17);
  }
  function mic(x, y, z, az) {
    const g = group(root, x, y, z);
    g.rotation.y = az;
    round(g, black, 0, 0.027, 0, 0.143, 0.049);
    const pts = [
      [0, 0.05, 0],
      [0.112, 0.72, 0],
      [0.56, 0.55, 0],
    ];
    for (const dz of [0, 0.063])
      for (let i = 0; i < 2; i++)
        cable(
          g,
          iron,
          pts.slice(i, i + 2).map(([x, y]) => [x, y, dz]),
          0.025,
        );
    pts.forEach(([x, y]) => ball(g, steel, x, y, 0, 0.056));
    const head = group(g, 0.58, 0.47, 0.007);
    head.rotation.z = 0.84;
    round(head, black, 0, 0, 0, 0.083, 0.32);
    round(head, amber, 0, -0.051, 0, 0.087, 0.025);
    round(head, dark, 0, -0.158, 0, 0.105, 0.156);
    ball(head, dark, 0, -0.232, 0, 0.101);
    return g;
  }
  const vocal = desk(-4.805, 1.64, 1.79, 1.08);
  mic(-5.447, 1, 1.87, 0.01);
  dev.display(vocal, 0.39, 0.97, -0.26, 0.816, "REC", "#ff8562");
  chair(-4.67, 2.733);
  const pop = ring(root, iron, -4.68, 1.27, 1.97, 0.138, 0.018);
  pop.rotation.y = 0.54;
  const onAir = desk(3.12, -1.92, 5.04, 1.77);
  for (let j = 0; j < 3; j++)
    dev.display(
      onAir,
      (j - 1) * 1.559,
      0.967,
      -0.297,
      1.412,
      ["PLAYOUT", "LIVE   /   01", "STREAM"][j],
      j === 1 ? "#ff8556" : "#75dfdc",
    );
  for (let j of [-1, 1]) {
    const g = group(onAir, j * 1.97, 1.089, 0.094);
    bevel(g, black, 0, 0.217, 0, 0.405, 0.616, 0.29);
    for (let i = 0; i < 2; i++)
      round(
        g,
        steel,
        0,
        0.129 + 0.231 * i,
        0.164,
        i === 0 ? 0.12 : 0.061,
        0.039,
      ).rotation.x = TAU / 4;
  }
  const mixer = group(onAir, 0, 1.043, 0.493);
  mixer.rotation.x = 0.15;
  bevel(mixer, iron, 0, 0, 0, 2.144, 0.112, 0.791);
  for (let i = 0; i < 12; i++) {
    const x = (i - 5.5) * 0.159;
    box(mixer, black, x, 0.069, 0.074, 0.025, 0.023, 0.407);
    box(
      mixer,
      ceramic,
      x,
      0.094,
      0.084 + Math.sin(i * 0.7) * 0.135,
      0.098,
      0.053,
      0.061,
    );
    round(mixer, black, x, 0.091, -0.204, 0.046, 0.069);
    box(mixer, i % 3 === 0 ? red : mint, x, 0.068, -0.31, 0.074, 0.019, 0.064);
  }
  chair(3.22, -0.287, 0.17);
  const studio = group(root, 3.21, 0.055, 2.017);
  shade(studio, 0, 0.001, 0, 5.6, 3.27);
  round(studio, iron, 0, 0.476, 0, 0.476, 0.931);
  round(studio, dark, 0, 0.935, 0, 1.59, 0.138).scale.z = 1.05;
  round(studio, oak, 0, 1.018, 0, 1.57, 0.055).scale.z = 1.03;
  round(studio, black, 0, 1.046, 0, 0.616, 0.021).scale.z = 0.366;
  for (const n of [-1, 1]) {
    chair(3.21 + n * 2.01, 2.09, (n * TAU) / 4);
    mic(3.21 + n * 0.281, 1.11, 1.91, n === 1 ? 0 : Math.PI);
    mic(3.21 + n * 0.266, 1.11, 2.27, n === 1 ? -0.883 : -2.265);
  }
  text(studio, "RSV", 0, 1.072, 0.106, 0.789, 0.235, "#ffc296").rotation.x =
    -TAU / 4;
  const rack = group(root, 0.32, 0.044, 2.81);
  bevel(rack, dark, 0, 0.85, 0, 1.22, 1.7, 1.13);
  for (let i = 0; i < 4; i++) {
    const sw = dev.ethernet(rack, 8);
    sw.position.set(0, 0.84 + 0.188 * i, 0.306);
    sw.scale.setScalar(0.43);
  }
  for (let i = 0; i < 8; i++)
    box(rack, steel, 0, 0.15 + i * 0.073, 0.581, 1, 0.028, 0.021);
  const overlay = group(root);
  for (const x of [-3.23, 3.25]) {
    dev.ap(overlay, x, 3.04, -0.7);
    for (let j = 0; j < 3; j++) {
      const circle = ring(overlay, blue, x, 2.963, -0.7, 0.78, 0.012);
      circle.rotation.x = TAU / 4;
      animations.push((time) => {
        circle.scale.setScalar(0.4 + ((time * 0.48 + j / 3) % 1) * 2.21);
      });
    }
    flow(
      overlay,
      mint,
      [
        [0.34, 1.73, 2.78],
        [0.52, 2.91, 2.44],
        [x, 3.32, 1.61],
        [x, 3.04, -0.7],
      ],
      5,
      0.023,
    );
    flow(
      overlay,
      amber,
      [
        [x, 3.04, -0.7],
        [x, 2.61, -1.08],
        [x, 1.95, -2.2],
      ],
      3,
      0.022,
    );
  }
  const audio = flow(
    root,
    amber,
    [
      [-4.8, 1.4, 1.87],
      [-3.13, 2.5, 1.02],
      [-2.2, 2.11, -0.98],
      [0.804, 2.62, -1.45],
      [3.17, 1.31, -1.27],
    ],
    7,
    0.029,
  );
  pin(work, 0, 2, -0.25, "Production", 1);
  pin(vocal, 0, 1.73, 0, "Cabine|Booth", 2);
  pin(onAir, 0, 2.08, -0.29, "Régie|Control room", 3);
  pin(studio, 0, 1.86, 0.19, "Plateau|On air", 4);
  pin(rack, 0, 1.81, 0, "LAN", 5);
  const frames = [
    [0, 0.87, 0, 16.5, 12.12, 0.44, 0.61],
    [-3.22, 1.17, -1.99, 6.64, 4.66, 0.32, 0.52],
    [-4.82, 1.27, 1.91, 3.4, 2.64, 0.27, 0.39],
    [3.112, 1.38, -1.997, 6.11, 3.96, -0.24, 0.5],
    [3.211, 1.183, 2.045, 5.88, 4.18, 0.22, 0.46],
    [0, 1.05, 0, 16.3, 12.82, -0.22, 0.85],
    [0, 1.1, 0, 16.6, 12.2, -0.52, 0.53],
  ];
  return (t) => {
    const a = smooth(t, 4.36, 5) * (1 - smooth(t, 5.15, 5.72));
    overlay.visible = a > 0;
    overlay.position.y = 1.24 * (1 - a);
    audio.visible = t > 5.56;
    divide.visible = t < 0.5 || t > 4.5;
    return keys(t, frames);
  };
}
