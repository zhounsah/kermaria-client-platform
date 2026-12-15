import {
  group,
  TAU,
  keys,
  smooth,
  mix,
  steel,
  dark,
  black,
  blue,
  amber,
  ice,
  mint,
  ceramic,
} from "./kit.js";
import { devices } from "./devices.js";
import { makeHardware } from "../scene/hardware.js";
function rack(k, parent) {
  const r = makeHardware(k.T, k.renderer, k.scene, k.counts);
  const g = group(parent);
  g.add(r.root);
  r.vms.visible = false;
  r.streams.visible = false;
  r.root.scale.setScalar(0.52);
  r.root.position.y = 0.32;
  k.shade(g, 0, -0.013, 0, 4.2, 5.6);
  for (let x of [-1, 1])
    k.box(g, black, x * 0.935, 0.063, 0, 0.15, 0.126, 3.54);
  return g;
}
function counters(k, parent, number, y, c) {
  const g = group(parent, 0, y, 0),
    cols = Math.min(number, 9);
  for (let i = 0; i < number; i++) {
    const x = ((i % cols) - (cols - 1) / 2) * 0.24,
      h = Math.floor(i / cols) * 0.2;
    k.box(g, c, x, h, 0, 0.208, 0.16, 0.154);
    k.box(g, dark, x, h, 0.081, 0.14, 0.08, 0.019);
  }
  return g;
}
function appear(g, s) {
  g.visible = s > 0.002;
  g.scale.setScalar(Math.max(0.001, s));
}
export function history(k) {
  const { root, counts, pin, floor, text } = k,
    dev = devices(k);
  const base = group(root);
  floor(base, 10.2, 5.85);
  const len = dev.laptop(root, true),
    asus = dev.laptop(root),
    pc = dev.mini(root),
    nas = dev.nas(root),
    dell = rack(k, root);
  const a = group(len.display),
    b = group(len.display);
  text(a, "01   /   AD", 0, 0, 0.018, 1.88, 0.336, "#ffffff", "#1c4cb1");
  text(b, "02   /   AD", 0, 0, 0.018, 1.88, 0.336, "#ffffff", "#14635f");
  const vm = [
    counters(k, dell, counts[0], 1.46, blue),
    counters(k, pc, counts[1], 2.65, amber),
    counters(k, asus.g, counts[2], 2.08, mint),
  ];
  pin(len.g, 0, 1.65, -0.87, "IdeaPad Z500", 0);
  pin(nas, 0, 1.47, 0, "DS220j", 2);
  pin(pc, 0, 3.06, 0, "OptiPlex 5070", 3);
  pin(asus.g, 0, 2.49, -0.8, "ASUS", 5);
  pin(dell, 0, 0.8, 1.2, "R740xd", 6);
  const cams = [
    [0, 0.89, 0, 4.99, 3.54, 0.44, 0.32],
    [0, 0.66, -0.33, 5.24, 3.69, -0.23, 0.28],
    [0, 0.89, 0, 7.3, 4.2, -0.35, 0.41],
    [0, 1, 0, 9.14, 4.75, 0.27, 0.39],
    [0, 1, 0, 7.22, 4.21, -0.37, 0.35],
    [0, 0.97, 0, 9.94, 4.61, 0.15, 0.43],
    [0, 1, 0, 12.68, 6.68, 0.18, 0.43],
  ];
  return (t, clock) => {
    const old = smooth(t, 2, 3),
      go = smooth(t, 3, 4),
      home = smooth(t, 4, 5),
      last = smooth(t, 5, 6);
    const added = smooth(t, 1, 2),
      domain = smooth(t, 0, 1);
    base.scale.set(
      ...keys(t, [
        [0.35, 1, 0.41],
        [0.35, 1, 0.41],
        [0.51, 1, 0.47],
        [0.71, 1, 0.55],
        [0.52, 1, 0.47],
        [0.81, 1, 0.51],
        [1, 1, 1],
      ]),
    );
    len.g.position.set(-1.3 * added + 1.3 * old, -0.074 + go * 1.6, 0.14);
    len.lid.rotation.x = -0.24 + (1.52 + 0.24) * smooth(t, 3, 3.54);
    len.g.rotation.y = 0.07 * Math.cos(clock * 0.45) + 0.06;
    a.visible = domain < 0.5;
    b.visible = !a.visible && t < 2.6;
    appear(len.g, 1 - smooth(t, 3.43, 4));
    nas.position.set(
      mix(1.34, 2.65, old) - 1.26 * go - 1.42 * home - 2.67 * last,
      -0.06 + 0.3 * (1 - added),
      0.1 + 2.35 * last + 0.82 * Math.sin(last * Math.PI),
    );
    nas.rotation.y = -0.23;
    appear(nas, added * (1 - 0.28 * last));
    pc.position.set(
      -2.66 + 1.31 * go - 1.33 * home - 0.64 * last,
      -0.064 + 0.6 * (1 - old),
      -0.56 * last,
    );
    pc.rotation.y = 0.27;
    appear(pc, smooth(t, 2.17, 3));
    asus.g.position.set(
      2.48 + 0.85 * last,
      -0.059 + 0.4 * (1 - home),
      -0.55 * last,
    );
    asus.g.rotation.y = -0.34;
    asus.lid.rotation.x = 1.48 - 1.68 * smooth(t, 4.46, 5);
    appear(asus.g, smooth(t, 4.33, 4.87));
    dell.position.set(0.03, -0.034 + 0.59 * (1 - last), 0.35);
    dell.rotation.y = -0.098;
    appear(dell, smooth(t, 5.42, 5.89));
    vm.forEach((g, i) =>
      appear(g, smooth(t, 5.84 + i * 0.035, 5.93 + i * 0.035)),
    );
    return keys(t, cams);
  };
}
export function network(k) {
  const {
      root,
      floor,
      pin,
      flow,
      bevel,
      box,
      round,
      ring,
      shade,
      text,
      counts,
    } = k,
    dev = devices(k);
  floor(root, 12, 8.3);
  const gateway = dev.ethernet(root, 8);
  gateway.position.set(-1.23, 0.18, -2.61);
  const sw = group(root, -4.05, 0.145, 0.12);
  dev.ethernet(sw, 8);
  dev.ethernet(sw, 8).position.y = 0.35;
  sw.rotation.y = 0.27;
  const ant = group(root, 1.82, 0.17, -2.82);
  dev.ap(ant, -0.59, 0, 0);
  dev.ap(ant, 0.59, 0, 0);
  const tower = group(root, -4.78, -0.03, -2.56);
  bevel(tower, ceramic, 0, 0.91, 0, 0.58, 1.82, 0.63, 0.1);
  box(tower, dark, 0, 0.61, 0.318, 0.39, 0.47, 0.02);
  text(tower, "5G", 0, 0.628, 0.334, 0.36, 0.19);
  for (let i = 0; i < 3; i++)
    ring(
      tower,
      mint,
      0,
      1.86 + i * 0.17,
      0,
      0.12 + i * 0.092,
      0.015,
    ).rotation.x = TAU / 4;
  const fiber = group(root, -3.04, 0.04, -3.24);
  round(fiber, steel, 0, 0.11, 0, 0.36, 0.2);
  round(fiber, blue, 0, 0.225, 0, 0.22, 0.036);
  text(fiber, "WAN", 0, 0.41, 0, 0.74, 0.24);
  const dell = rack(k, root);
  dell.position.set(-0.04, 0, 1.43);
  const pc = dev.mini(root);
  pc.position.set(-3.72, -0.03, 2.55);
  pc.rotation.y = 0.21;
  const laptop = dev.laptop(root).g;
  laptop.position.set(3.63, -0.03, 2.46);
  laptop.rotation.y = -0.46;
  const nas = dev.nas(root);
  nas.position.set(4.69, -0.03, 0.22);
  nas.rotation.y = -0.45;
  const monitor = dev.display(
    root,
    4.32,
    0.05,
    -2.5,
    2.52,
    "MONITOR",
    "#55dfaa",
    "code",
  );
  monitor.rotation.y = -0.46;
  const repo = group(root, 2.42, 0.03, -0.3);
  for (let i = 0; i < 6; i++) {
    const x = (i - 2.5) * 0.215;
    box(repo, steel, x, 0.395, 0, 0.196, 0.78, 0.96);
    box(repo, black, x, 0.4, 0.493, 0.16, 0.74, 0.024);
    box(repo, amber, x, 0.413, 0.516, 0.069, 0.46, 0.02);
    box(repo, mint, x, 0.099, 0.52, 0.06, 0.04, 0.021);
  }
  const copies = group(root, 0, 0.05, -0.37);
  for (let i of [-1, 1]) {
    const g = group(copies, i * 1.76, 1.65, -0.78);
    for (let j = 0; j < 3; j++) {
      round(g, steel, 0, 0.28 * j, 0, 0.47, 0.258);
      round(g, mint, 0, 0.28 * j - 0.13, 0, 0.46, 0.035);
    }
    flow(copies, amber, [
      [2.4, 0.85, 0.05],
      [1.75, 1.36, -0.14],
      [i * 1.76, 1.65, -0.78],
    ]);
  }
  for (const g of [sw, repo, gateway, ant, monitor, tower])
    shade(root, g.position.x, -0.039, g.position.z, 2.94, 1.96);
  const line = (c, pts) =>
    flow(
      root,
      c,
      pts.map(([x, z]) => [x, 0.014, z]),
      3,
      0.022,
    );
  const fixed = line(blue, [
    [-3.04, -3.24],
    [-2.8, -2.75],
    [-2.4, -2.61],
  ]);
  const mobile = line(mint, [
    [-4.7, -2.43],
    [-4.1, -1.83],
    [-3.04, -1.85],
    [-2.2, -2.11],
  ]);
  line(blue, [
    [-1, -2.15],
    [-1.88, -1.28],
    [-3.74, -1.12],
    [-4, -0.45],
  ]);
  line(blue, [
    [0.02, -2.66],
    [0.67, -2.6],
    [1.45, -2.7],
  ]);
  line(ice, [
    [-3.1, 0.38],
    [-2.17, 0.77],
    [-2, 1.4],
    [-1.1, 1.78],
  ]);
  line(ice, [
    [-4, 0.68],
    [-3.93, 1.31],
    [-3.54, 2.28],
  ]);
  line(ice, [
    [-3.43, -0.29],
    [-1.59, -0.76],
    [0.8, -1.33],
    [3.22, -1.28],
    [3.44, 1.69],
  ]);
  line(blue, [
    [3.47, 1.83],
    [3.96, 1.33],
    [4.58, 0.74],
  ]);
  line(amber, [
    [1.04, 1.4],
    [1.7, 0.97],
    [2.25, 0.25],
  ]);
  const vm = [
    counters(k, dell, counts[0], 1.54, blue),
    counters(k, pc, counts[1], 2.58, amber),
    counters(k, laptop, counts[2], 2.14, mint),
  ];
  const watch = flow(root, mint, [
    [0.44, 0.59, 0.65],
    [1.23, 1.1, -1.32],
    [2.97, 1.02, -2.11],
    [4.25, 1.05, -2.32],
  ]);
  pin(gateway, 0, 0.36, 0, "UniFi", 1);
  pin(tower, 0, 2.22, 0, "5G", 7);
  pin(sw, 0, 0.65, 0, "LAN", 2);
  pin(dell, 0, 0.8, 1, "Hyper-V", 3);
  pin(nas, 0, 1.6, 0, "NAS", 4);
  pin(repo, 0, 1, 0, "RAID 6", 5);
  pin(monitor, 0, 1.9, 0, "Zabbix", 6);
  const frames = [
    [0, 0.56, 0, 15.55, 10.2, 0.4, 0.6],
    [-1.85, 0.54, -2.53, 9.5, 5.66, 0.19, 0.68],
    [-2.5, 0.64, -0.91, 9.5, 6.2, -0.44, 0.89],
    [0, 1.35, 1.46, 11.8, 6, 0.09, 0.38],
    [4.18, 0.79, 0.05, 5.88, 4.1, 0.37, 0.71],
    [0.46, 1.2, -0.32, 8.3, 5.5, 0.41, 0.42],
    [4.05, 1, -2.32, 5.55, 3.33, -0.28, 0.6],
    [-3, 1.04, -2.39, 8.45, 5.3, -0.4, 0.38],
    [0, 0.72, 0, 15.4, 9.7, -0.29, 0.66],
  ];
  return (t) => {
    mobile.visible = t >= 6.52;
    fixed.visible = t < 6.52 || t >= 7.7;
    vm.forEach((g, i) =>
      appear(
        g,
        Math.max(
          smooth(t, 2.35 + 0.09 * i, 2.95) * (1 - smooth(t, 3.1, 3.7)),
          smooth(t, 7.48, 8),
        ),
      ),
    );
    appear(copies, smooth(t, 4.2, 4.93) * (1 - smooth(t, 5.1, 5.8)));
    watch.visible = t >= 5.6 && t < 6.5;
    return keys(t, frames);
  };
}
