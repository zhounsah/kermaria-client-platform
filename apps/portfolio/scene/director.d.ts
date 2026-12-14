export type Stage = {
  resize: (w: number, h: number, dpr: number, compact: boolean) => void;
  frame: (t: number) => void;
  renderer: { dispose: () => void; forceContextLoss: () => void };
};
export function buildRig(canvas: HTMLCanvasElement, counts: number[]): Stage;
