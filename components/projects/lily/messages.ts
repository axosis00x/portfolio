export const ACTIONS = { turn: 1, fold: 2, reset: 3, pause: 4 } as const;
export const POINTER = { press: 0, move: 1, release: 2, leave: 3, recolor: 4 } as const;

export interface Variety {
  name: string;
  // empty for the mixed bouquet
  color: string;
}

export type ToWorker =
  | { type: "start"; canvas: OffscreenCanvas; wasm: string }
  | { type: "size"; width: number; height: number }
  | { type: "visible"; visible: boolean }
  | { type: "do"; what: number }
  | { type: "choose"; choice: number }
  | { type: "zoom"; zoom: number }
  | {
      type: "pointer";
      kind: number;
      x: number;
      y: number;
      partX: number;
      partY: number;
      time: number;
    };

export type FromWorker =
  | { type: "ready"; varieties: Variety[] }
  | { type: "failed" }
  | { type: "name"; name: string };
