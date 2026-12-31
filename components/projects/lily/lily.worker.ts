import type { FromWorker, ToWorker, Variety } from "./messages";
import {
  FRAGMENT,
  GLOW_FRAGMENT,
  GLOW_VERTEX,
  LIGHT_FRAGMENT,
  LIGHT_VERTEX,
  VERTEX,
} from "./shaders";

// the exports of tools/lily/web.blood
interface Garden {
  memory: WebAssembly.Memory;
  __wasm_call_ctors?: () => void;
  blood_alloc: (bytes: number, align: number) => number;
  blood_free: (at: number, bytes: number) => void;
  lily_new: () => bigint;
  lily_count: (stage: bigint, kind: number) => number;
  lily_points: (stage: bigint, kind: number, at: number, words: number) => void;
  lily_lights: (stage: bigint, at: number, floats: number) => number;
  lily_paints: (at: number, words: number) => number;
  lily_frame: (
    stage: bigint,
    width: number,
    height: number,
    dt: number,
    at: number,
    floats: number,
  ) => void;
  lily_pointer: (
    stage: bigint,
    kind: number,
    x: number,
    y: number,
    partX: number,
    partY: number,
    time: number,
  ) => void;
  lily_do: (stage: bigint, what: number) => void;
  lily_choose: (stage: bigint, choice: number) => void;
  lily_varieties: () => number;
  lily_name: (index: number, at: number, bytes: number) => number;
  lily_color: (index: number) => number;
}

const [DOTS, POLLEN] = [0, 1];
const POINT_BYTES = 32;
const MOST_POLLEN = 4000;
const MOST_LIGHTS = 256;
const LIGHT_BYTES = 20;
const PAINT_COLUMNS = 1024;
const SLOW_MS = 22;
const TIMED_FRAMES = 40;
const FRAME_FLOATS = 24 + 12 * 12;

const send = (message: FromWorker) => self.postMessage(message);

let size = { width: 1, height: 1 };
let visible = true;
let zoom = 1;
let zoomed = 1;
let wake = () => {};
let garden: Garden | null = null;
let stage = BigInt(0);

const start = async (canvas: OffscreenCanvas, wasm: string) => {
  const gl = canvas.getContext("webgl2", {
    alpha: false,
    antialias: true,
    powerPreference: "high-performance",
  });
  if (!gl) throw new Error("no webgl2");

  const program = (vertex: string, fragment: string) => {
    const made = gl.createProgram();
    for (const [type, source] of [
      [gl.VERTEX_SHADER, vertex],
      [gl.FRAGMENT_SHADER, fragment],
    ] as const) {
      const shader = gl.createShader(type)!;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(made, shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS))
        throw new Error(gl.getShaderInfoLog(shader) ?? "shader");
    }
    gl.linkProgram(made);
    if (!gl.getProgramParameter(made, gl.LINK_STATUS))
      throw new Error(gl.getProgramInfoLog(made) ?? "program");
    return made;
  };
  const lily = program(VERTEX, FRAGMENT);
  const glow = program(GLOW_VERTEX, GLOW_FRAGMENT);
  const light = program(LIGHT_VERTEX, LIGHT_FRAGMENT);

  const response = await fetch(wasm);
  if (!response.ok) throw new Error(`lily.wasm: ${response.status}`);
  const { instance } = await WebAssembly.instantiate(await response.arrayBuffer(), {});
  const g = instance.exports as unknown as Garden;
  g.__wasm_call_ctors?.();
  stage = g.lily_new();
  garden = g;

  const alloc = (bytes: number) => {
    const at = g.blood_alloc(bytes, 16) >>> 0;
    if (!at) throw new Error("out of memory");
    return at;
  };

  const layer = (kind: number, most?: number) => {
    const bytes = (most ?? g.lily_count(stage, kind)) * POINT_BYTES;
    const vao = gl.createVertexArray();
    const buffer = gl.createBuffer();
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    if (most) {
      gl.bufferData(gl.ARRAY_BUFFER, bytes, gl.DYNAMIC_DRAW);
    } else {
      const at = alloc(bytes);
      g.lily_points(stage, kind, at, bytes / 4);
      gl.bufferData(gl.ARRAY_BUFFER, new Uint8Array(g.memory.buffer, at, bytes), gl.STATIC_DRAW);
      g.blood_free(at, bytes);
    }
    gl.vertexAttribPointer(0, 4, gl.FLOAT, false, POINT_BYTES, 0);
    gl.vertexAttribIPointer(1, 1, gl.UNSIGNED_INT, POINT_BYTES, 16);
    gl.vertexAttribPointer(2, 4, gl.UNSIGNED_BYTE, false, POINT_BYTES, 20);
    gl.vertexAttribPointer(3, 2, gl.UNSIGNED_BYTE, false, POINT_BYTES, 24);
    gl.vertexAttribPointer(4, 1, gl.FLOAT, false, POINT_BYTES, 28);
    for (let i = 0; i < 5; i++) gl.enableVertexAttribArray(i);
    return { vao, buffer, points: bytes / POINT_BYTES };
  };
  const dots = layer(DOTS);
  const pollen = layer(POLLEN, MOST_POLLEN);

  const lights = { vao: gl.createVertexArray(), buffer: gl.createBuffer() };
  gl.bindVertexArray(lights.vao);
  gl.bindBuffer(gl.ARRAY_BUFFER, lights.buffer);
  gl.bufferData(gl.ARRAY_BUFFER, MOST_LIGHTS * LIGHT_BYTES, gl.DYNAMIC_DRAW);
  gl.vertexAttribPointer(0, 3, gl.FLOAT, false, LIGHT_BYTES, 0);
  gl.vertexAttribPointer(1, 2, gl.FLOAT, false, LIGHT_BYTES, 12);
  for (let i = 0; i < 2; i++) {
    gl.enableVertexAttribArray(i);
    gl.vertexAttribDivisor(i, 1);
  }

  const rows = Math.ceil(g.lily_paints(0, 0) / PAINT_COLUMNS);
  const paintBytes = rows * PAINT_COLUMNS * 4;
  const paintsAt = alloc(paintBytes);
  g.lily_paints(paintsAt, paintBytes / 4);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
  gl.texImage2D(
    gl.TEXTURE_2D, 0, gl.RGBA8, PAINT_COLUMNS, rows, 0, gl.RGBA, gl.UNSIGNED_BYTE,
    new Uint8Array(g.memory.buffer, paintsAt, paintBytes),
  );
  g.blood_free(paintsAt, paintBytes);

  const at = (from: WebGLProgram, name: string) => gl.getUniformLocation(from, name);
  const uniforms = {
    head: at(lily, "head"),
    flowers: at(lily, "flowers"),
    size: at(lily, "size"),
    lightSize: at(light, "size"),
    lightZoom: at(light, "zoom"),
    glowSize: at(glow, "size"),
    glow: at(glow, "glow"),
  };
  const nameAt = alloc(64);
  const varieties: Variety[] = Array.from({ length: g.lily_varieties() }, (_, i) => {
    const length = g.lily_name(i, nameAt, 64);
    const ink = g.lily_color(i);
    return {
      name: new TextDecoder().decode(new Uint8Array(g.memory.buffer, nameAt, length)),
      color: ink ? `rgb(${ink & 255} ${(ink >> 8) & 255} ${(ink >> 16) & 255})` : "",
    };
  });
  g.blood_free(nameAt, 64);

  const frameAt = alloc(FRAME_FLOATS * 4);
  const lightsAt = alloc(MOST_LIGHTS * LIGHT_BYTES);
  const pollenAt = alloc(MOST_POLLEN * POINT_BYTES);
  gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
  gl.depthFunc(gl.LEQUAL);

  let last = 0;
  let queued = false;
  let shown = "";
  let ready = false;
  let quality = 1;
  let settled = false;
  let slowest = 0;
  let frames = 0;
  let spent = 0;

  // slow machines get fewer pixels, unless that turns out not to help
  const tune = (ms: number) => {
    if (settled || ms > 250) return;
    spent += ms;
    if (++frames < TIMED_FRAMES) return;
    const average = spent / frames;
    frames = spent = 0;
    if (slowest && average > slowest * 0.92) {
      quality += 0.2;
      settled = true;
    } else if (average > SLOW_MS && quality > 0.7) {
      quality -= 0.2;
      slowest = average;
    } else {
      settled = true;
    }
  };

  const draw = (now: number) => {
    queued = false;
    if (!visible) {
      last = 0;
      return;
    }
    wake();
    if (last) tune(now - last);
    const width = Math.max(1, Math.round(size.width * quality));
    const height = Math.max(1, Math.round(size.height * quality));
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    // a long pause must not make the picture jump
    const dt = last ? Math.min((now - last) / 1000, 0.05) : 0.016;
    last = now;
    g.lily_frame(stage, width, height, dt, frameAt, FRAME_FLOATS);
    const frame = new Float32Array(g.memory.buffer, frameAt, FRAME_FLOATS).slice();
    zoomed += (zoom - zoomed) * (1 - Math.pow(0.85, dt * 60));
    frame[3] *= zoomed;
    frame[19] *= zoomed;

    gl.viewport(0, 0, width, height);
    gl.depthMask(true);
    gl.clear(gl.DEPTH_BUFFER_BIT);
    gl.disable(gl.BLEND);
    gl.disable(gl.DEPTH_TEST);
    gl.useProgram(glow);
    gl.uniform2f(uniforms.glowSize, width, height);
    gl.uniform3f(uniforms.glow, frame[16], frame[17], frame[18]);
    gl.drawArrays(gl.TRIANGLES, 0, 3);

    gl.enable(gl.DEPTH_TEST);
    gl.useProgram(lily);
    gl.uniform4fv(uniforms.head, frame.subarray(0, 24));
    gl.uniform4fv(uniforms.flowers, frame.subarray(24));
    gl.uniform2f(uniforms.size, width, height);
    gl.bindVertexArray(dots.vao);
    gl.drawArrays(gl.POINTS, 0, dots.points);

    const motes = Math.min(g.lily_count(stage, POLLEN), MOST_POLLEN);
    if (motes) {
      g.lily_points(stage, POLLEN, pollenAt, (MOST_POLLEN * POINT_BYTES) / 4);
      gl.bindVertexArray(pollen.vao);
      gl.bindBuffer(gl.ARRAY_BUFFER, pollen.buffer);
      gl.bufferSubData(
        gl.ARRAY_BUFFER, 0,
        new Uint8Array(g.memory.buffer, pollenAt, motes * POINT_BYTES),
      );
      gl.drawArrays(gl.POINTS, 0, motes);
    }

    gl.enable(gl.BLEND);
    gl.depthMask(false);
    const count = g.lily_lights(stage, lightsAt, MOST_LIGHTS * 5);
    gl.useProgram(light);
    gl.uniform2f(uniforms.lightSize, width, height);
    gl.uniform1f(uniforms.lightZoom, zoomed);
    gl.bindVertexArray(lights.vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, lights.buffer);
    gl.bufferSubData(
      gl.ARRAY_BUFFER, 0,
      new Uint8Array(g.memory.buffer, lightsAt, count * LIGHT_BYTES),
    );
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, count);

    const name = frame[22] > 0.5 ? varieties[frame[21]].name : "";
    if (name !== shown) send({ type: "name", name });
    shown = name;
    if (!ready) send({ type: "ready", varieties });
    ready = true;
  };

  wake = () => {
    if (!queued) requestAnimationFrame(draw);
    queued = true;
  };
  canvas.addEventListener("webglcontextlost", () => {
    wake = () => {};
    send({ type: "failed" });
  });
  wake();
};

self.onmessage = ({ data }: MessageEvent<ToWorker>) => {
  switch (data.type) {
    case "start":
      start(data.canvas, data.wasm).catch((error) => {
        console.error(error);
        send({ type: "failed" });
      });
      break;
    case "size":
      size = data;
      break;
    case "visible":
      visible = data.visible;
      wake();
      break;
    case "do":
      garden?.lily_do(stage, data.what);
      break;
    case "choose":
      garden?.lily_choose(stage, data.choice);
      break;
    case "zoom":
      zoom = data.zoom;
      break;
    case "pointer":
      // the garden knows nothing of the zoom, so point where it would be without
      garden?.lily_pointer(
        stage, data.kind, data.x, data.y,
        0.5 + (data.partX - 0.5) / zoomed, 0.5 + (data.partY - 0.5) / zoomed,
        data.time,
      );
      break;
  }
};
