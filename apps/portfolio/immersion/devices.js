import {
  group,
  TAU,
  black,
  dark,
  steel,
  iron,
  ceramic,
  amber,
  blue,
  mint,
} from "./kit.js";
export function devices(k) {
  const { bevel, box, round, screen, shade, text, ring } = k;
  function laptop(parent, early = false) {
    const g = group(parent),
      lid = group(g, 0, 0.115, -0.76);
    const body = early ? steel : dark;
    shade(g, 0, -0.013, 0, 4.2, 3);
    bevel(g, body, 0, 0.071, 0, 2.52, 0.142, 1.66);
    bevel(g, black, 0, 0.14, -0.138, 2.34, 0.017, 0.86);
    for (let row = 0; row < 5; row++)
      for (let col = 0; col < 14; col++) {
        box(
          g,
          early ? iron : "#3d4d62",
          (col - 6.5) * 0.16,
          0.16,
          row * 0.157 - 0.46,
          0.14,
          0.026,
          0.13,
        );
      }
    bevel(g, early ? iron : steel, 0, 0.148, 0.537, 0.7, 0.021, 0.365);
    for (const x of [-1, 1]) {
      box(
        g,
        early ? black : amber,
        x * 0.983,
        0.15,
        -0.708,
        0.43,
        0.042,
        0.076,
      );
      box(g, black, x * 1.262, 0.074, -0.25, 0.01, 0.043, 0.194);
    }
    bevel(lid, body, 0, 0.804, 0, 2.52, 1.6, 0.096, 0.06);
    bevel(lid, black, 0, 0.807, 0.041, 2.49, 1.56, 0.028);
    const display = group(lid, 0, 0.83, 0.06);
    screen(
      display,
      0,
      0,
      0,
      2.333,
      1.316,
      early ? "Z500  /  AD" : "FX753VD",
      early ? "#8db6ff" : "#ff814e",
      "code",
    );
    text(lid, early ? "Lenovo" : "ASUS", 0, 0.092, 0.057, 0.52, 0.094);
    lid.rotation.x = -0.25;
    return { g, lid, display };
  }
  function mini(parent) {
    const g = group(parent);
    shade(g, 0, -0.01, 0, 2.3, 3.8);
    bevel(g, "%#667892", 0, 1.08, 0, 0.84, 2.16, 1.96, 0.058);
    bevel(g, black, 0, 1.07, 1, 0.825, 2.11, 0.079);
    for (let i = 0; i < 26; i++)
      box(g, iron, -0.193, 0.14 + i * 0.073, 1.043, 0.31, 0.019, 0.016);
    for (let i = 0; i < 8; i++)
      box(g, iron, 0.172, 0.12 + i * 0.067, 1.044, 0.322, 0.026, 0.011);
    box(g, steel, 0.17, 0.8, 1.048, 0.33, 0.198, 0.027);
    text(g, "DELL", 0.17, 0.805, 1.066, 0.28, 0.09, "#171f31");
    for (let i = 0; i < 3; i++) {
      box(g, steel, 0.04 + i * 0.123, 1.354, 1.046, 0.075, 0.186, 0.01);
      box(
        g,
        i ? blue : dark,
        0.04 + i * 0.123,
        1.354,
        1.055,
        0.042,
        0.148,
        0.012,
      );
    }
    box(g, steel, 0.17, 1.68, 1.048, 0.326, 0.021, 0.014);
    round(g, mint, 0.28, 1.967, 1.045, 0.044, 0.024).rotation.x = TAU / 4;
    return g;
  }
  function nas(parent) {
    const g = group(parent);
    shade(g, 0, -0.012, 0, 2.46, 2.88);
    bevel(g, ceramic, 0, 0.72, 0, 1.06, 1.44, 1.58, 0.08);
    bevel(g, black, 0.319, 0.72, 0.792, 0.221, 1.405, 0.058);
    for (let i = 0; i < 5; i++)
      box(
        g,
        i === 4 ? blue : mint,
        0.319,
        0.6 + i * 0.14,
        0.83,
        0.08,
        0.033,
        0.015,
      );
    round(g, steel, 0.32, 0.196, 0.83, 0.056, 0.02).rotation.x = TAU / 4;
    text(g, "DiskStation", -0.126, 0.21, 0.797, 0.57, 0.082, "#283142");
    for (let x of [-1, 1])
      for (let i = 0; i < 12; i++)
        box(g, iron, x * 0.529, 0.61, -0.447 + i * 0.079, 0.012, 0.22, 0.022);
    return g;
  }
  function ethernet(parent, n = 12) {
    const g = group(parent);
    bevel(g, "%#becddd", 0, 0, 0, 2.5, 0.265, 1.37, 0.036);
    box(g, black, 0.28, 0.01, 0.686, 1.8, 0.165, 0.014);
    for (let i = 0; i < n; i++) {
      let x = 0.28 + (i - (n - 1) / 2) * (1.77 / n);
      box(g, steel, x, 0.002, 0.705, 1.54 / n, 0.129, 0.027);
      box(g, black, x, 0.003, 0.719, 1.31 / n, 0.097, 0.012);
      box(g, i % 4 ? mint : amber, x, 0.093, 0.704, 0.041, 0.018, 0.016);
    }
    box(g, dark, -0.938, 0, 0.689, 0.45, 0.17, 0.02);
    box(g, blue, -0.94, 0, 0.711, 0.31, 0.013, 0.012);
    return g;
  }
  function display(
    parent,
    x,
    y,
    z,
    w = 1.64,
    label = "ON AIR",
    accent = "#54dfde",
    mode = "wave",
  ) {
    const g = group(parent, x, y, z);
    bevel(g, black, 0, w * 0.416, 0, w, w * 0.616, 0.079);
    screen(g, 0, w * 0.424, 0.042, w * 0.936, w * 0.522, label, accent, mode);
    box(g, iron, 0, w * 0.15, -0.079, 0.096, w * 0.31, 0.11);
    bevel(g, steel, 0, 0.018, 0, w * 0.356, 0.04, 0.32);
    return g;
  }
  function ap(parent, x, y, z) {
    const g = group(parent, x, y, z);
    round(g, ceramic, 0, 0, 0, 0.458, 0.105);
    round(g, ceramic, 0, 0.059, 0, 0.428, 0.03);
    ring(g, blue, 0, 0.083, 0, 0.182, 0.019).rotation.x = TAU / 4;
    return g;
  }
  return { laptop, mini, nas, ethernet, display, ap };
}
