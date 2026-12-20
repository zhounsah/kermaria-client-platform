import {
  group,
  keys,
  smooth,
  black,
  dark,
  steel,
  iron,
  ceramic,
  amber,
  ice,
  mint,
  blue,
  red,
} from "./kit.js";

// Cutaway shop and abstract services. All state is derived from the playhead.
export function shop(k) {
  const { box, bevel, round, decal, shade, text, flow, ring, pin, root, en } =
    k;
  const tr = (fr, english) => (en ? english : fr);
  const oak = "#b97b4e",
    brass = "%#d59158",
    tile = "#344450",
    teal = "#134249",
    milk = "#f5eee0",
    light = "!#ffdfaa";
  const room = group(root),
    decor = group(room);
  k.floor(room, 10.4, 6.6);
  for (let i = 0; i < 16; i++) {
    box(
      decor,
      i % 2 ? "#a67450" : "#af7e5b",
      i * 0.625 - 4.69,
      0.019,
      0,
      0.616,
      0.14,
      6.21,
    );
    for (let j = 0; j < 2; j++)
      box(
        decor,
        "#66432e",
        i * 0.625 - 4.69,
        0.091,
        -2.4 + 0.49 * (i % 4) + 3.06 * j,
        0.614,
        0.004,
        0.013,
      );
  }
  box(decor, teal, 0, 2.38, -3, 10, 4.7, 0.21);
  box(decor, teal, -4.95, 2.38, 0, 0.19, 4.7, 6.15);
  for (let i = 0; i < 29; i++)
    box(decor, oak, -4.82, 2.43, -2.8 + 0.199 * i, 0.075, 4.48, 0.078);
  for (let i = 0; i < 2; i++) {
    const trim = group(decor, i ? -4.94 : 0, 4.77, i ? 0 : -3);
    if (i) trim.rotation.y = Math.PI / 2;
    box(trim, dark, 0, 0, 0, i ? 6.26 : 10.23, 0.16, 0.34);
    box(trim, light, 0, -0.099, 0.14, i ? 6.24 : 10.17, 0.032, 0.055);
  }
  const palettes = [
    ["#ea955c", "#edc87e", "#f4e3ba"],
    ["#5ecbbf", "#90bcd3", "#dfe2e3"],
    ["#d27566", "#aab8f3", "#bda6d4"],
  ];
  for (let col = 0; col < 3; col++) {
    let x = (col - 1) * 3.16;
    box(decor, dark, x, 1.94, -2.8, 3, 3.54, 0.18);
    for (let side of [-1, 1])
      box(decor, brass, x + side * 1.48, 2, -2.59, 0.05, 3.5, 0.51);
    for (let j = 0; j < 4; j++) {
      const y = 0.86 + j * 0.7;
      box(decor, oak, x, y, -2.55, 2.97, 0.085, 0.62);
      box(decor, light, x, y - 0.03, -2.23, 2.89, 0.025, 0.02);
      for (let i = 0; i < 10; i++) {
        if ((col * 2 + i + j) % 11 === 0) continue;
        const xx = x + (i - 4.5) * 0.264,
          h = 0.29 + 0.06 * ((col + i * 3 + j) % 4);
        box(
          decor,
          palettes[(col + j) % 3][Math.floor(i / 4)],
          xx,
          y + 0.046 + h / 2,
          -2.53,
          0.215,
          h,
          0.27,
        );
        box(decor, i % 3 ? milk : dark, xx, y + 0.12, -2.39, 0.159, 0.05, 0.01);
      }
    }
    for (let j = -1; j < 2; j++) {
      box(decor, tile, x + j * 0.957, 0.46, -2.5, 0.94, 0.71, 0.65);
      box(decor, brass, x + j * 0.957, 0.68, -2.16, 0.33, 0.024, 0.024);
    }
  }
  const sign = group(decor, 0, 4.13, -2.78);
  text(sign, k.brand || "BOUTIQUE", 0, 0, 0, 4.68, 0.74, "#ffebc5");
  for (const x of [-3.6, 3.6]) box(sign, amber, x, 0, 0, 1.77, 0.035, 0.02);
  const lamp = group(decor, -4.64, 2.9, 0.45);
  lamp.rotation.y = Math.PI / 2;
  bevel(lamp, dark, 0, 0, 0, 2.2, 1.04, 0.1);
  text(lamp, tr("OUVERT", "OPEN"), 0, 0, 0.061, 1.74, 0.51, "#5bf5ce");
  function plant(x, z, s) {
    const tree = group(decor, x, 0.1, z);
    tree.scale.setScalar(s);
    round(tree, iron, 0, 0.4, 0, 0.45, 0.8);
    round(tree, brass, 0, 0.74, 0, 0.46, 0.065);
    round(tree, dark, 0, 0.8, 0, 0.42, 0.025);
    shade(tree, 0, 0.009, 0, 1.65, 1.42);
    for (let i = 0; i < 12; i++) {
      const a = i * 2.39,
        l = 0.7 + (i % 4) * 0.26,
        b = group(tree, 0, 0.8, 0);
      b.rotation.y = a;
      b.rotation.z = 0.16 + 0.18 * (i % 4);
      const leaf = k.ball(
        b,
        ["#165544", "#328673", "#69aa68"][i % 3],
        0,
        l * 0.64,
        0,
        1,
      );
      leaf.scale.set(0.097, l * 0.7, 0.19);
    }
  }
  plant(4.27, -1.47, 1.08);
  plant(-3.85, 1.72, 0.87);
  // Timber counter, till display, keys, scanner, payment terminal and printer.
  const desk = group(room, -0.22, 0.1, 0.76);
  shade(desk, 0, 0.005, 0, 8.4, 3.1);
  bevel(desk, dark, 0, 0.75, 0, 6.12, 1.48, 1.61, 0.08);
  for (let j = 0; j < 48; j++)
    box(desk, oak, -2.94 + j * 0.125, 0.78, 0.82, 0.078, 1.14, 0.054);
  box(desk, amber, 0, 0.17, 0.827, 5.98, 0.034, 0.07);
  bevel(desk, ceramic, 0, 1.55, 0, 6.43, 0.18, 1.96, 0.07);
  bevel(desk, teal, 0, 0.84, 0.868, 2.23, 0.66, 0.073);
  text(desk, "01   /   POS", 0, 0.85, 0.91, 1.75, 0.34, "#ffffff");
  const pos = group(desk, 0, 1.65, 0);
  bevel(pos, iron, 0, 0.06, -0.17, 1.07, 0.11, 0.73);
  bevel(pos, black, 0, 0.42, -0.19, 0.24, 0.8, 0.19);
  const screen = group(pos, 0, 1.012, -0.12);
  screen.rotation.x = -0.14;
  bevel(screen, black, 0, 0, 0, 2.55, 1.53, 0.145, 0.075);
  const panels = Array.from({ length: 6 }, (_, i) =>
    decal(
      screen,
      0,
      0.013,
      0.076,
      2.4,
      1.36,
      (c, w, h) => {
        const tint = [
          "#62f2c5",
          "#81b8ff",
          "#82abff",
          "#59e9be",
          "#ff9548",
          "#59e9be",
        ][i];
        const bg = c.createLinearGradient(0, 0, w, h);
        bg.addColorStop(0, "#192e50");
        bg.addColorStop(1, "#070f20");
        c.fillStyle = bg;
        c.fillRect(0, 0, w, h);
        const rect = (x, y, b, d, color, r = 6) => {
          c.fillStyle = color;
          c.beginPath();
          c.roundRect(x, y, b, d, r);
          c.fill();
        };
        const label = (word, x, y, size, color = "#ffffff") => {
          c.font = "600 " + size + "px Arial";
          c.fillStyle = color;
          c.fillText(word, x, y);
        };
        rect(22, 20, 12, 12, tint);
        label(
          i === 4
            ? tr("SECOURS LOCAL", "LOCAL FALLBACK")
            : tr("BOUTIQUE  01", "STORE  01"),
          44,
          33,
          16,
          tint,
        );
        label(
          ["09:00", "09:01", "09:02", "09:03", "09:04", "09:05"][i],
          w - 79,
          33,
          18,
        );
        if (i < 2) {
          c.strokeStyle = tint;
          c.lineWidth = 4;
          c.beginPath();
          c.arc(w / 2, 112, 51, 0, Math.PI * 2);
          c.stroke();
          rect(w / 2 - 14, 84, 28, 28, tint, 14);
          rect(w / 2 - 31, 119, 62, 20, tint, 11);
          let status = i
            ? tr("Compte vérifié", "Account verified")
            : tr("Prise de poste", "Start of shift");
          c.textAlign = "center";
          label(status, w / 2, 206, 25);
          rect(w / 2 - 84, 226, 168, 7, "#35577c");
          rect(w / 2 - 84, 226, i ? 168 : 53, 7, tint);
          return;
        }
        if (i === 2 || i === 5) {
          label(
            i === 2
              ? tr("Mon bureau", "My desktop")
              : tr("Session rétablie", "Session restored"),
            23,
            88,
            30,
          );
          for (let j = 0; j < 3; j++) {
            const x = 22 + 158 * j;
            rect(x, 116, 146, 123, "#213a5a");
            rect(x + 15, 133, 44, 37, ["#ffac53", "#779fff", tint][j]);
            rect(x + 21, 141, 31, 5, "#213a5a");
            label(
              [
                tr("Fichiers", "Files"),
                tr("Profil", "Profile"),
                tr("Caisse", "Till"),
              ][j],
              x + 15,
              214,
              21,
            );
          }
        } else {
          for (let j = 0; j < 6; j++) {
            const x = 22 + (j % 3) * 92,
              y = 63 + Math.floor(j / 3) * 86;
            rect(x, y, 83, 77, "#2c4363");
            rect(
              x + 26,
              y + 12,
              31,
              34,
              ["#8fbaf9", "#74c7ae", "#f8b67e"][j % 3],
            );
            rect(x + 15, y + 55, 52, 4, "#9eb4d4");
          }
          rect(307, 63, 183, 165, "#203752");
          label(tr("Panier", "Basket"), 321, 94, 20);
          for (let j = 0; j < 3; j++)
            rect(321, 109 + 21 * j, 129 - j * 21, 6, "#8ba3c5");
          rect(321, 176, 154, 37, tint);
          label(
            i === 4
              ? tr("Mode local", "Local mode")
              : tr("Caisse prête", "Till ready"),
            337,
            201,
            18,
            "#0a1e2d",
          );
        }
        label(tr("SIMULATION", "SIMULATION"), 22, 271, 13, "#abc3dd");
      },
      512,
    ),
  );
  bevel(pos, iron, 0, 0.04, 0.57, 1.87, 0.08, 0.54);
  for (let row = 0; row < 5; row++)
    for (let col = 0; col < 15; col++)
      box(
        pos,
        col === 14 ? amber : black,
        (col - 7) * 0.119,
        0.09,
        0.38 + row * 0.095,
        0.107,
        0.04,
        0.079,
      );
  bevel(pos, milk, 1.16, 0.072, 0.59, 0.22, 0.141, 0.35, 0.065);
  const printer = group(pos, -1.92, 0, 0.01);
  bevel(printer, iron, 0, 0.29, 0, 0.83, 0.57, 0.79, 0.095);
  box(printer, black, 0, 0.573, 0, 0.67, 0.019, 0.1);
  box(printer, mint, 0.26, 0.45, 0.39, 0.11, 0.021, 0.022);
  const slip = group(printer, 0, 0.58, 0);
  slip.rotation.x = -0.23;
  box(slip, milk, 0, 0.28, 0, 0.51, 0.56, 0.01);
  for (let j = 0; j < 6; j++)
    box(
      slip,
      iron,
      0,
      0.08 + j * 0.073,
      0.008,
      j % 2 ? 0.33 : 0.42,
      0.02,
      0.005,
    );
  const pad = group(pos, 2.15, 0.246, 0.18);
  pad.rotation.x = -0.89;
  pad.rotation.y = -0.12;
  bevel(pad, black, 0, 0, 0, 0.62, 0.94, 0.29, 0.07);
  box(pad, blue, 0, 0.208, 0.15, 0.48, 0.32, 0.018);
  for (let j = 0; j < 12; j++)
    box(
      pad,
      j < 9 ? steel : [red, amber, mint][j - 9],
      ((j % 3) - 1) * 0.164,
      -0.05 - 0.104 * Math.floor(j / 3),
      0.15,
      0.14,
      0.08,
      0.04,
    );
  const scanner = group(pos, 1.55, 0.18, -0.22);
  round(scanner, iron, 0, -0.13, 0, 0.25, 0.1);
  round(scanner, dark, 0, 0.13, 0, 0.092, 0.43);
  bevel(scanner, black, 0, 0.47, 0, 0.34, 0.25, 0.4);
  box(scanner, red, 0, 0.47, 0.21, 0.23, 0.033, 0.014);
  for (const x of [-1.92, 1.6, 2.15]) shade(pos, x, 0.005, 0.14, 1.42, 1.26);
  // The three services occupy distinct physical models in an exploded diagram.
  const services = group(root, 0, 0, -1.7);
  const routes = [],
    bays = [];
  for (let j = 0; j < 3; j++) {
    let x = (j - 1) * 3.29,
      color = [blue, amber, mint][j],
      g = group(services, x, 2.1, 0);
    bays.push(g);
    bevel(g, dark, 0, 0.06, 0, 2.65, 0.18, 1.58, 0.075);
    box(g, color, 0, 0.13, 0.79, 2.35, 0.034, 0.05);
    text(
      g,
      [tr("FICHIERS", "FILES"), "SESSION", tr("PROFIL", "PROFILE")][j],
      0,
      0.56,
      0.78,
      2.11,
      0.38,
      "#ffffff",
      "#182944",
    );
    bevel(g, iron, 0, 0.58, 0, 2.38, 0.83, 1.47, 0.07);
    for (let z = 0; z < 3; z++)
      box(g, color, 0.95 - z * 0.16, 0.85, 0.74, 0.08, 0.04, 0.018);
    routes.push(
      flow(
        root,
        color,
        [
          [x, 2.19, -0.93],
          [x, 1.85, -0.45],
          [x * 0.75, 1.72, 0.03],
          [x * 0.48, 2.27, 0.45],
          [-0.2, 2.57, 0.48],
        ],
        3,
        0.027,
      ),
    );
  }
  for (let i = 0; i < 3; i++) {
    const cover = group(bays[0], 0, 1.09, -0.36 + i * 0.31);
    bevel(
      cover,
      i === 2 ? "#5383e3" : "#7bbaff",
      0,
      0.43,
      0,
      1.38,
      0.88,
      0.15,
      0.06,
    );
    box(cover, ice, -0.36, 0.891, 0, 0.48, 0.13, 0.08);
    box(cover, ceramic, 0, 0.51, 0.08, 0.78, 0.067, 0.01);
    round(
      bays[2],
      i === 2 ? "%#82abb9" : iron,
      0,
      1.12 + 0.32 * i,
      0,
      0.67,
      0.29,
    );
    round(bays[2], mint, 0, 1.28 + 0.32 * i, 0, 0.66, 0.03);
  }
  const sessionPath = flow(
    root,
    amber,
    [
      [1.07, 3.35, -1.1],
      [1.32, 3.49, -0.6],
      [1.21, 3.83, 0],
      [0.06, 3.34, 0.52],
    ],
    3,
    0.027,
  );
  const host = group(bays[1]);
  for (let i = 0; i < 3; i++) {
    bevel(host, iron, 0, 1.19 + i * 0.34, 0, 1.97, 0.3, 1.02);
    for (let j = 0; j < 8; j++)
      box(
        host,
        dark,
        -0.79 + j * 0.158,
        1.19 + i * 0.34,
        0.514,
        0.116,
        0.18,
        0.01,
      );
    box(host, amber, 0.75, 1.19 + i * 0.34, 0.52, 0.21, 0.062, 0.025);
  }
  const crossed = group(bays[1], 0, 1.58, 0);
  for (let sign of [-1, 1])
    box(crossed, red, 0, 0, 0.25, 0.135, 1.1, 0.12).rotation.z =
      (sign * Math.PI) / 4;
  const backup = flow(
    root,
    amber,
    [
      [-2.63, 1.72, 0.87],
      [-2.76, 2.49, 0.96],
      [-2.37, 3.54, 0.87],
      [-0.22, 3.6, 0.6],
      [-0.22, 3.33, 0.58],
    ],
    4,
    0.026,
  );
  const station = group(root, -2.62, 1.75, 0.71);
  bevel(station, dark, 0, 0.24, 0, 0.48, 0.45, 0.6);
  box(station, amber, 0, 0.31, 0.31, 0.38, 0.04, 0.02);
  const badge = group(root, -1.62, 2.53, 1.4);
  bevel(badge, teal, 0, 0, 0, 0.96, 1.34, 0.079, 0.07);
  box(badge, brass, 0, 0.507, 0.04, 0.32, 0.068, 0.025);
  ring(badge, mint, 0, 0.162, 0.049, 0.22, 0.025);
  text(badge, "ID", 0, 0.16, 0.053, 0.31, 0.191);
  for (let i = 0; i < 3; i++)
    box(
      badge,
      ice,
      0,
      -0.17 - i * 0.119,
      0.045,
      i === 0 ? 0.34 : 0.61,
      0.034,
      0.01,
    );
  const token = ring(screen, mint, 0, 0.14, 0.12, 0.29, 0.012);
  const workstationPin = pin(screen, 0, 0.78, 0, tr("Poste", "Workstation"), 0);
  pin(badge, 0, 0.61, 0, tr("Identité", "Identity"), 1);
  pin(bays[0], 0, 2.07, 0, tr("Fichiers", "Files"), 2);
  pin(bays[2], 0, 2, 0, tr("Profil", "Profile"), 2);
  const receiptPin = pin(printer, 0, 0.7, 0.07, tr("Caisse", "Till"), 3);
  pin(station, 0, 0.55, 0, tr("Secours", "Fallback"), 4);
  pin(bays[1], 0, 2.18, 0, tr("Bureau distant", "Remote desktop"), 5);
  const views = [
    [0, 2.35, 0, 14.15, 9.9, 0.61, 0.45],
    [-0.73, 2.68, 0.64, 5.1, 3.57, -0.27, 0.24],
    [0, 2.72, -0.56, 11.45, 7.26, 0.14, 0.46],
    [-0.22, 2.35, 1, 6.12, 3.9, 0.26, 0.43],
    [-0.37, 2.75, 0.04, 10.96, 6.92, -0.31, 0.38],
    [0, 2.59, -0.34, 11.36, 7.45, 0.35, 0.42],
  ];
  return (t, time) => {
    const diagram =
      smooth(t, 1.17, 1.88) - smooth(t, 2.18, 2.74) + smooth(t, 3.05, 3.7);
    const fallback = smooth(t, 3.25, 3.9) - smooth(t, 4.24, 4.86);
    const id = smooth(t, 0.14, 0.85) - smooth(t, 1.1, 1.73);
    decor.position.y = -5.4 * diagram;
    decor.visible = diagram < 0.99;
    services.position.y = -4.7 * (1 - diagram);
    services.visible = diagram > 0.47;
    badge.visible = id > 0.02;
    badge.scale.setScalar(Math.max(0.01, id));
    badge.rotation.y = 0.23 + 0.17 * Math.sin(time);
    badge.position.x = -1.85 + 1.23 * (1 - id);
    badge.position.y = 2.61 + 0.056 * Math.sin(time * 1.72);
    token.visible = t > 0.64 && t < 1.38;
    token.scale.setScalar(1.09 + 0.18 * Math.sin(time * 3));
    host.scale.y = 1 - fallback;
    host.visible = fallback < 0.96;
    crossed.visible = fallback > 0.63;
    routes.forEach((g, i) => {
      g.visible = i !== 1 && diagram > 0.94 && fallback < 0.28;
      bays[i].position.y = 2.1 + (i === 1 ? 0.37 : 0.18) * diagram;
    });
    sessionPath.visible = diagram > 0.94 && fallback < 0.28;
    station.visible = backup.visible = fallback > 0.63;
    workstationPin.visible = diagram < 0.5;
    receiptPin.visible = diagram < 0.5 && id < 0.5;
    const frame = Math.round(t);
    panels.forEach((p, i) => (p.visible = i === frame));
    slip.scale.y = 0.035 + 0.965 * (smooth(t, 2.62, 3) - smooth(t, 3.14, 3.44));
    slip.visible = slip.scale.y > 0.05;
    const camera = keys(t, views);
    if (time > 0) camera[5] += 0.06 * Math.sin(time * 0.7);
    return camera;
  };
}
