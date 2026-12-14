import { useState, useRef, useEffect } from "react";
import { buildRig, type Stage } from "../scene/director";
import type { Data } from "./Player";
export function Model({ data }: { data: Data }) {
  const { counts, chapters, en, poster } = data;
  const canvas = useRef<HTMLCanvasElement>(null);
  const animated = useRef<Stage | null>(null);
  const [unavailable, fail] = useState(false);
  const [time, tick] = useState(89.3);
  const [playing, play] = useState(false);
  const current = chapters.reduce(
    (prev, c) => (time >= c[0] ? c : prev),
    chapters[0],
  );
  const last = useRef(time);
  useEffect(() => {
    const el = canvas.current;
    if (!el || unavailable) return;
    let rig: Stage;
    try {
      rig = buildRig(el, counts);
    } catch {
      const pending = requestAnimationFrame(() => fail(true));
      return () => cancelAnimationFrame(pending);
    }
    animated.current = rig;
    const redraw = () => {
      rig.resize(
        el.clientWidth || 1,
        el.clientHeight || 1,
        Math.min(devicePixelRatio, 1.5),
        true,
      );
      rig.frame(last.current);
    };
    const onLoss = () => {
      play(false);
      fail(true);
    };
    el.addEventListener("webglcontextlost", onLoss);
    const observer = new ResizeObserver(redraw);
    observer.observe(el);
    redraw();
    return () => {
      el.removeEventListener("webglcontextlost", onLoss);
      observer.disconnect();
      rig.renderer.dispose();
      rig.renderer.forceContextLoss();
      animated.current = null;
    };
  }, [counts, unavailable]);
  useEffect(() => {
    last.current = time;
    animated.current?.frame(time);
  }, [time]);
  useEffect(() => {
    if (!playing) return;
    let id = 0;
    const offset = last.current;
    const start = performance.now();
    const step = (now: number) => {
      const value = Math.min(117, offset + (now - start) / 1000);
      tick(value);
      if (value < 117) id = requestAnimationFrame(step);
      else play(false);
    };
    id = requestAnimationFrame(step);
    return () => cancelAnimationFrame(id);
  }, [playing]);
  return (
    <div className="model">
      <div>
        <small>{current[1]}</small>
        <h2 id="slide-title">{current[2]}</h2>
        <p>{current[3]}</p>
        {!unavailable && (
          <div className="model-commands">
            <button
              onClick={() => {
                if (time >= 117) tick(0);
                play(!playing);
              }}
            >
              {playing ? "Pause" : en ? "Play" : "Lecture"}
            </button>
            <button
              onClick={() => {
                play(false);
                tick(0);
              }}
            >
              {en ? "Start" : "Début"}
            </button>
            <button
              onClick={() => {
                play(false);
                tick(89.3);
              }}
            >
              {en ? "Exploded view" : "Éclaté"}
            </button>
            <button
              onClick={() => {
                play(false);
                tick(112);
              }}
            >
              {en ? "VMs" : "VM"}
            </button>
            <input
              aria-label={en ? "Tour position" : "Position de la visite"}
              type="range"
              min="0"
              max="117"
              step=".1"
              value={time}
              onChange={(e) => {
                play(false);
                tick(e.target.valueAsNumber);
              }}
            />
          </div>
        )}
      </div>
      {unavailable ? (
        <img src={poster} width="1200" height="830" alt="PowerEdge" />
      ) : (
        <canvas ref={canvas} aria-hidden="true" />
      )}
    </div>
  );
}
