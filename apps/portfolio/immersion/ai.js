import * as T from "three";
import {
  group,
  TAU,
  keys,
  black,
  dark,
  steel,
  iron,
  amber,
  ice,
  blue,
  mint,
  smooth,
} from "./kit.js";
import { devices } from "./devices.js";
export function intelligence(k) {
  const { root, box, bevel, round, ring, text, flow, ball, shape, pin } = k;
  const dev = devices(k);
  const laptop = dev.laptop(root).g;
  laptop.position.set(0, 0.15, 3.55);
  const hub = group(root, 0, 0.32, 0);
  const orbital = group(hub, 0, 1.31, 0);
  const mesh = new T.IcosahedronGeometry(0.89, 1);
  const wire = new T.LineSegments(
    new T.WireframeGeometry(mesh),
    new T.LineBasicMaterial({
      color: "#83b5ff",
      transparent: true,
      opacity: 0.58,
    }),
  );
  orbital.add(wire);
  const ico = shape(
    orbital,
    new T.IcosahedronGeometry(0.538, 0),
    "%#619bff",
    0,
    0,
    0,
  );
  const points = mesh.attributes.position,
    used = new Set();
  for (let n = 0; n < points.count; n++) {
    const v = new T.Vector3().fromBufferAttribute(points, n),
      key = v
        .toArray()
        .map((x) => x.toFixed(2))
        .join();
    if (used.has(key)) continue;
    used.add(key);
    ball(orbital, n % 4 ? ice : amber, v.x, v.y, v.z, 0.043);
  }
  mesh.dispose();
  const arcs = [];
  for (let i = 0; i < 3; i++) {
    const arc = group(hub, 0, 1.306, 0);
    ring(arc, [blue, amber, mint][i], 0, 0, 0, 1.16 + i * 0.106, 0.015);
    ball(arc, ice, 1.16 + i * 0.106, 0, 0, 0.065);
    arcs.push(arc);
  }
  function pedestal(g, r, c) {
    round(g, "%#405476", 0, -0.136, 0, r, 0.183);
    round(g, c, 0, -0.057, 0, r + 0.01, 0.033);
    round(g, dark, 0, -0.015, 0, r * 0.979, 0.079);
    for (let i = 0; i < 32; i++) {
      const line = group(g);
      line.rotation.y = (i * TAU) / 32;
      box(line, i % 4 ? iron : c, 0, 0.031, r * 0.88, 0.034, 0.01, 0.139);
    }
  }
  pedestal(hub, 1.664, ice);
  const names = [
    ["NetBox", "Hyper-V", "Zabbix"],
    ["JOB", "POINT", "RESTORE"],
    ["USER", "GROUP", "ACCESS"],
  ];
  const stations = [],
    path = [];
  for (let i = 0; i < 3; i++) {
    const x = (i - 1) * 3.91,
      z = i === 1 ? -3.31 : -0.93,
      c = [amber, blue, mint][i];
    const station = group(root, x, 0.39, z);
    station.rotation.y = -0.33 * (i - 1);
    pedestal(station, 1.154, c);
    const data = group(station, 0, 0.051, 0);
    for (let j = 0; j < 3; j++) {
      bevel(
        data,
        "%#405373",
        0,
        0.215 + j * 0.334,
        0,
        1.35,
        0.298,
        1.017,
        0.064,
      );
      box(data, black, 0, 0.222 + j * 0.334, 0.516, 1.12, 0.154, 0.034);
      for (let n = 0; n < 4; n++)
        box(
          data,
          c,
          -0.447 + n * 0.099,
          0.229 + 0.334 * j,
          0.538,
          0.066,
          0.07,
          0.009,
        );
      box(data, steel, 0.232, 0.229 + j * 0.334, 0.537, 0.481, 0.064, 0.012);
    }
    const titles = names.map((ns) =>
      text(station, ns[i], 0, 1.471, 0.02, 1.832, 0.416, "#dbe9ff", "#142643"),
    );
    stations.push({ data, titles });
    const route = flow(
      root,
      c,
      [
        [x, 0.666, z],
        [x * 0.74, 0.61, z * 0.87],
        [x * 0.49, 0.843, z * 0.52],
        [0, 1.61, 0],
      ],
      6,
      0.023,
    );
    path.push(route);
    pin(data, 0, 2.1, 0.08, ["01", "02", "03"][i], 2 + i);
  }
  pin(orbital, 0, 0, 0, "IA|AI", 1);
  pin(laptop, 0, 1.64, 0, "Question", 0);
  const result = group(root, 0, 0.27, 3.6);
  const incoming = flow(
    root,
    blue,
    [
      [0, 0.44, 3.13],
      [0.28, 0.6, 2.52],
      [0.15, 0.85, 1.36],
      [0, 1.39, 0.31],
    ],
    5,
    0.026,
  );
  const outgoing = flow(
    root,
    mint,
    [
      [0, 1.64, 0.473],
      [-0.72, 1.08, 1.77],
      [-0.29, 0.89, 2.56],
      [0, 0.64, 3.23],
    ],
    5,
    0.026,
  );
  const tiles = [];
  for (let j = 0; j < 3; j++) {
    const m = text(
      result,
      [k.counts.reduce((sum, n) => sum + n, 0) + " VM", "?", "A / B"][j],
      0,
      2.091,
      -0.83,
      1.874,
      0.484,
      "#081934",
      "#59f1cd",
    );
    tiles.push(m);
  }
  const frames = [
    [0, 1, 0.48, 12.5, 8.68, 0.51, 0.51],
    [0, 1.51, 0, 5.64, 4.55, 0.37, 0.31],
    [-2.35, 1.54, -0.48, 7.6, 5.06, -0.29, 0.47],
    [0, 1.51, -2.16, 8.32, 5.65, 0.37, 0.56],
    [2.32, 1.54, -0.56, 7.99, 5.32, 0.51, 0.54],
    [0, 1.07, 0.62, 12.5, 8.76, -0.31, 0.53],
  ];
  return (t, time, choice) => {
    orbital.rotation.set(time * 0.125, time * 0.345, 0);
    ico.rotation.y = time * -0.574;
    arcs.forEach((g, i) =>
      g.rotation.set(
        1.047 + i * 0.692 + Math.cos(time * 0.44) * 0.14,
        i * 1.32 + time * 0.22,
        time * (i + 1) * 0.52,
      ),
    );
    stations.forEach(({ titles, data }, j) => {
      titles.forEach((el, i) => (el.visible = choice === i));
      data.position.y =
        0.075 +
        Math.sin(time * 1.6 + j) * 0.038 +
        0.28 * smooth(t, j + 1, j + 2) * (1 - smooth(t, j + 2, j + 3));
      path[j].visible = t > 1.17 + j;
    });
    incoming.visible = t < 4.8;
    outgoing.visible = t >= 4.8;
    tiles.forEach((m, i) => (m.visible = i === choice && t >= 4.8));
    return keys(t, frames);
  };
}
