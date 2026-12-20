import * as T from "three";
import { history, network } from "./history.js";
import { studio } from "./studio.js";
import { tower } from "./tower.js";
import { intelligence } from "./ai.js";
import { tools, dispose, group } from "./kit.js";

import { shop } from "./shop.js";
const scenes = [history, network, studio, tower, intelligence, shop];
export function engine(canvas, counts, brand) {
  const context = canvas.getContext("webgl2", {
    alpha: true,
    antialias: true,
    powerPreference: "low-power",
  });
  if (!context) throw Error("WebGL not available");
  const renderer = new T.WebGLRenderer({
    canvas,
    context,
    antialias: true,
    alpha: true,
  });
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.09;
  const camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 95);
  let scene, k, update;
  function release() {
    if (!scene) return;
    scene.traverse((m) => {
      if (m.isInstancedMesh) m.dispose();
    });
    scene.environment?.dispose();
    dispose(scene);
    scene = null;
    k = null;
    update = null;
  }
  function load(i, en) {
    release();
    scene = new T.Scene();
    const light = (x, y, z, c, intensity) => {
      const l = new T.DirectionalLight(c, intensity);
      l.position.set(x, y, z);
      scene.add(l);
    };
    light(6, 9, 6, 0xffefdf, 2.38);
    light(-7, 6, -6, 0x93bdff, 4.14);
    light(-3, 4, 8, 0xb5d0ff, 1.56);
    scene.add(new T.HemisphereLight(0xe4eeff, 0x485a90, 1.46));
    k = { ...tools(scene), T, root: group(scene), counts, renderer, en, brand };
    update = scenes[i](k);
    k.batch(k.root);
    return k.pins;
  }
  let width = 0,
    height = 0,
    ratio = 1;
  function resize() {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    if (!width || !height) return;
    ratio = width / height;
    renderer.setPixelRatio(
      Math.min(2, window.devicePixelRatio, 2100 / Math.max(width, height)),
    );
    renderer.setSize(width, height, false);
  }
  const v = new T.Vector3();
  function frame(t, time, choice, controls, drift = 0) {
    if (!width || !height || !update) return;
    const [x, y, z, w, h, az, el] = update(t, time, choice);
    const a = az + controls.az + drift,
      e = Math.max(-0.1, Math.min(1.48, el + controls.el));
    const H = (0.5 * Math.max(h, w / ratio)) / controls.zoom;
    Object.assign(camera, {
      top: H,
      bottom: -H,
      left: -H * ratio,
      right: H * ratio,
    });
    camera.position.set(
      x + 32 * Math.sin(a) * Math.cos(e),
      y + 32 * Math.sin(e),
      z + 32 * Math.cos(a) * Math.cos(e),
    );
    camera.lookAt(x, y, z);
    camera.updateProjectionMatrix();
    for (const f of k.animations) f(time);
    renderer.render(scene, camera);
  }
  function project(node) {
    for (let p = node; p; p = p.parent) if (!p.visible) return null;
    node.getWorldPosition(v);
    v.project(camera);
    return [(v.x * 0.5 + 0.5) * width, (0.5 - v.y * 0.5) * height];
  }
  return {
    load,
    frame,
    project,
    resize,
    destroy() {
      release();
      renderer.dispose();
    },
  };
}
