import { bayX } from "./hardware.js";
import { clamp, band } from "./director.js";
export function diagram(
  ctx,
  w,
  h,
  t,
  small,
  { en: english, rig, chapters, counts, chapterOf, rm },
) {
  const i = chapterOf(t),
    { project, h: hw } = rig,
    scale = clamp(w / 1440, 0.83, 1.7),
    v = (a, b) => (english ? b : a);
  ctx.save();
  ctx.clearRect(0, 0, w, h);
  let a = band(
    t,
    chapters[i][0] + 1.5,
    chapters[i][0] + 2.7,
    (chapters[i + 1]?.[0] ?? 120) - 1.4,
    (chapters[i + 1]?.[0] ?? 120) - 0.12,
  );
  if (rm.matches) a = 1;
  function point(p, txt, X, Y, g, clr = "#ff713b") {
    let [x, y] = project(p, g),
      f = small ? 10 : 13 * scale,
      mid = h * Y,
      xx = X * w;
    if (
      x < 0 ||
      y < 0 ||
      x > w ||
      y > h * 0.93 ||
      (!small && x < w * 0.38) ||
      a === 0
    )
      return;
    ctx.font = "600 " + f + "px Consolas, monospace";
    let tw = ctx.measureText(txt).width + 18 * scale,
      th = f * 2.15;
    xx = clamp(xx, (small ? 0.015 : 0.383) * w + tw / 2, w * 0.986 - tw / 2);
    let dy = y < mid ? -th / 2 : th / 2,
      anchorX = xx + clamp(x - xx, -tw * 0.36, tw * 0.36);
    ctx.globalAlpha = a;
    ctx.lineWidth = 1.35 * scale;
    ctx.strokeStyle = clr;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(anchorX, mid + dy * 1.9);
    ctx.lineTo(anchorX, mid + dy);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x, y, 6 * scale, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x, y, 3.8 * scale, 0, Math.PI * 2);
    ctx.fillStyle = clr;
    ctx.fill();
    ctx.fillStyle = "#061127ed";
    ctx.lineWidth = 0.9;
    ctx.strokeStyle = clr;
    ctx.beginPath();
    ctx.roundRect(xx - tw / 2, mid - th / 2, tw, th, 5);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#fff";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(txt, xx, mid + 0.5);
  }
  if (i === 5 && a > 0) {
    ctx.globalAlpha = a * 0.72;
    ctx.lineWidth = scale * 2.15;
    ctx.globalCompositeOperation = "lighter";
    for (let k = 0; k < 12; k++) {
      let x = Math.sin(k * 82.12) * 1.58;
      for (let j = 0; j < 4; j++) {
        const u = (t * 0.43 + k * 0.093 + j * 0.25) % 1;
        ctx.beginPath();
        for (let n = 0; n < 10; n++) {
          let v = u + n * 0.008,
            z = 4.2 - v * 8.6,
            y =
              0.64 +
              0.045 * Math.sin(k * 8) +
              0.94 * Math.exp(-((z - 1.6) ** 2) / 0.61);
          let [px, py] = project([x, y, z]);
          if (n) ctx.lineTo(px, py);
          else ctx.moveTo(px, py);
        }
        ctx.strokeStyle = u > 0.67 ? "#ff7339" : "#00b7ff";
        ctx.stroke();
      }
    }
    ctx.globalCompositeOperation = "source-over";
  }
  if (rig.overhead) {
    const count = i === 2 ? [0, 14] : i === 3 ? [4, 10] : [22, 24];
    for (let n = count[0]; n < count[1]; n++) {
      let c = n >= 12 ? "#43dfff" : "#ff884d";
      const [x, y] = project([bayX(n), 0.4, 3.575]),
        end = project([0, 0.36, 2.52], hw.disks[n])[1];
      if (end > y) {
        ctx.strokeStyle = c;
        ctx.lineWidth = 1.1 * scale;
        ctx.setLineDash([3, 3]);
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x, end);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = c;
        ctx.beginPath();
        ctx.arc(x, y, 2 * scale, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
  if (
    rig.overhead ||
    (!rig.control.az && !rig.control.el && rig.control.zoom === 1) ||
    (i === 2 &&
      Math.abs(rig.control.az) < 0.85 &&
      Math.abs(rig.control.el) < 0.65)
  ) {
    let L = small ? 0.245 : 0.49,
      R = small ? 0.76 : 0.862,
      U = small ? 0.107 : 0.115,
      D = small ? 0.89 : 0.78;
    if (i === 1 && t < 12.15)
      point([1.3, 0.3, 3.86], v("Cache avant", "Front bezel"), R, D, hw.front);
    if (rig.overhead) {
      U = 0.125;
      D = 0.125;
    }
    if (i === 2) {
      point(
        [0, 0.36, 3.25],
        v("12 en service", "12 assigned"),
        L,
        U,
        hw.disks[4],
      );
      point(
        [0, 0.36, 3.32],
        v("2 libres", "2 free"),
        R,
        U,
        hw.disks[13],
        "#48dfff",
      );
    }
    if (i === 3)
      point([0, 0.36, 3.31], v("6 × 1,8 To", "6 × 1.8 TB"), L, U, hw.disks[5]);
    if (i === 4) {
      point([0, 0.36, 3.31], v("Copie A", "Copy A"), L, D, hw.nv[0], "#48dfff");
      point([0, 0.36, 3.31], v("Copie B", "Copy B"), R, U, hw.nv[1], "#48dfff");
    }
    if (i === 5)
      point(
        [0, 0.34, 1.54],
        v("Ventilation", "Cooling"),
        R,
        U,
        hw.fans,
        "#48dfff",
      );
    if (i === 6) {
      point([-1.035, 0.001, -0.26], "Xeon 01", L, D);
      point([1.035, 0.001, -0.26], "Xeon 02", R, D);
    }
    if (i === 7) {
      point([0, 0.28, 0], v("4 × 32 Gio", "4 × 32 GiB"), L, U, hw.dimms[0]);
      point([0, 0.28, 0], v("4 × 32 Gio", "4 × 32 GiB"), R, U, hw.dimms[7]);
    }
    if (i === 8) point([0.2, 0.15, -2.35], "RAID 1", R, D, hw.boss);
    if (i === 9)
      point([0, 0.42, 1.54], v("Ventilateurs", "Fans"), L, U, hw.fans);
    if (i === 10 && t > 103)
      point(
        [0, 0.15, 0],
        counts[0] + v(" VM", " VMs"),
        R,
        U,
        hw.tiles[Math.min(counts[0] - 1, 19)],
        "#48dfff",
      );
    if (i === 11 && t > 109.8) {
      point(
        [0, 0.15, 0],
        "R740xd × " + counts[0],
        L,
        U,
        hw.tiles[Math.max(0, counts[0] - 9)],
        "#59aeff",
      );
      point(
        [0, 0.1, 0],
        "OptiPlex × " + counts[1],
        R,
        U,
        hw.tiles[counts[0] + counts[1] - 1],
      );
      point(
        [0, 0.09, 0],
        "ASUS × " + counts[2],
        L,
        D,
        hw.tiles[counts[0] + counts[1]],
        "#51f2d2",
      );
    }
  }
  ctx.restore();
}
