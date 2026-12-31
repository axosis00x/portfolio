"use client";

import {
  type KeyboardEvent,
  type ReactNode,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import {
  Flower2,
  Maximize,
  Minimize,
  Pause,
  Play,
  RotateCcw,
  RotateCw,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import Image from "next/image";
import {
  ACTIONS,
  POINTER,
  type FromWorker,
  type ToWorker,
  type Variety,
} from "./messages";

const MOST_ZOOM = 3;
const ZOOM_STEP = 1.35;
const LONG_PRESS_MS = 500;
const LONG_PRESS_SLOP = 8;
const MIXED = "conic-gradient(#db0845, #f58a1f, #f5d24b, #f4f1ea, #7b3fc4, #db0845)";

const Control = ({
  label,
  hint,
  pressed,
  disabled,
  onClick,
  children,
}: {
  label: string;
  hint?: string;
  pressed?: boolean;
  disabled?: boolean;
  onClick: () => void;
  children: ReactNode;
}) => (
  <button
    type="button"
    aria-label={label}
    title={hint ? `${label} (${hint})` : label}
    aria-pressed={pressed}
    disabled={disabled}
    onClick={onClick}
    className="flex size-9 cursor-pointer items-center justify-center rounded-md text-gray-600 transition-colors hover:bg-gray-200 hover:text-black disabled:pointer-events-none disabled:opacity-40 aria-pressed:text-(--accent-brand) dark:text-gray-400 dark:hover:bg-[#1e1e1e] dark:hover:text-white dark:aria-pressed:text-(--accent-brand)"
  >
    {children}
  </button>
);

export default function LilyGarden() {
  const boxRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const workerRef = useRef<Worker | null>(null);
  const zoomRef = useRef(1);
  const [status, setStatus] = useState<"growing" | "ready" | "failed">("growing");
  const [varieties, setVarieties] = useState<Variety[]>([]);
  const [choice, setChoice] = useState(0);
  const [name, setName] = useState("");
  const [turning, setTurning] = useState(false);
  const [paused, setPaused] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [full, setFull] = useState(false);
  const ready = status === "ready";

  const post = useCallback(
    (message: ToWorker, transfer: Transferable[] = []) =>
      workerRef.current?.postMessage(message, transfer),
    [],
  );

  const zoomTo = useCallback((next: number) => {
    zoomRef.current = Math.min(MOST_ZOOM, Math.max(1, next));
    setZoom(zoomRef.current);
    post({ type: "zoom", zoom: zoomRef.current });
  }, [post]);
  const choose = (next: number) => {
    setChoice(next);
    post({ type: "choose", choice: next });
  };
  const run = (action: keyof typeof ACTIONS) => {
    post({ type: "do", what: ACTIONS[action] });
    if (action === "turn") setTurning((on) => !on);
    if (action === "pause") setPaused((on) => !on);
    if (action === "reset") {
      setTurning(false);
      zoomTo(1);
    }
  };
  const toggleFull = () => {
    if (document.fullscreenElement) document.exitFullscreen();
    else boxRef.current?.requestFullscreen?.().catch(() => {});
  };

  // the same keys as the desktop app
  const handleKey = (event: KeyboardEvent) => {
    if (!ready || event.ctrlKey || event.metaKey || event.altKey) return;
    const key = event.key.toLowerCase();
    const digit = Number(key);
    if (key === " " && event.target instanceof HTMLButtonElement) return;
    // zooming may repeat while a key is held, toggles must not
    if (event.repeat && !"+=-".includes(key)) {
      if (key === " ") event.preventDefault();
      return;
    }
    if (key === " ") run("pause");
    else if (key === "t") run("turn");
    else if (key === "f") run("fold");
    else if (key === "r") run("reset");
    else if (key === "c") choose((choice + 1) % varieties.length);
    else if (key === "+" || key === "=") zoomTo(zoomRef.current * ZOOM_STEP);
    else if (key === "-") zoomTo(zoomRef.current / ZOOM_STEP);
    else if (digit >= 1 && digit <= varieties.length) choose(digit - 1);
    else return;
    event.preventDefault();
  };

  useEffect(() => {
    const handleFull = () => setFull(!!document.fullscreenElement);
    document.addEventListener("fullscreenchange", handleFull);
    return () => document.removeEventListener("fullscreenchange", handleFull);
  }, []);

  useEffect(() => {
    const frame = frameRef.current;
    if (!frame) return;
    // a canvas can be handed to a worker only once, so each run makes its own
    const canvas = document.createElement("canvas");
    canvas.className = "absolute inset-0 h-full w-full";
    frame.prepend(canvas);

    const worker = new Worker(new URL("./lily.worker.ts", import.meta.url));
    workerRef.current = worker;
    worker.onmessage = ({ data }: MessageEvent<FromWorker>) => {
      if (data.type === "name") {
        setName(data.name);
        return;
      }
      if (data.type === "ready") {
        setVarieties(data.varieties);
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
          post({ type: "do", what: ACTIONS.pause });
          setPaused(true);
        }
      }
      setStatus(data.type);
    };
    worker.onerror = () => setStatus("failed");

    const measure = () => {
      const scale = Math.min(window.devicePixelRatio, 2);
      post({
        type: "size",
        width: Math.max(1, Math.round(frame.clientWidth * scale)),
        height: Math.max(1, Math.round(frame.clientHeight * scale)),
      });
    };
    measure();
    const resizes = new ResizeObserver(measure);
    resizes.observe(frame);
    const views = new IntersectionObserver((entries) =>
      post({ type: "visible", visible: entries[entries.length - 1].isIntersecting }),
    );
    views.observe(frame);

    const point = (kind: number, event: MouseEvent) => {
      const box = frame.getBoundingClientRect();
      const x = event.clientX - box.left;
      const y = event.clientY - box.top;
      post({
        type: "pointer",
        kind,
        x,
        y,
        partX: x / box.width,
        partY: y / box.height,
        time: event.timeStamp,
      });
    };

    const fingers = new Map<number, PointerEvent>();
    let pinch: { gap: number; zoom: number } | null = null;
    let longPress = 0;
    let touching = false;
    const gap = () => {
      const [a, b] = [...fingers.values()];
      return Math.max(1, Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY));
    };
    const lift = (kind: number) => (event: PointerEvent) => {
      clearTimeout(longPress);
      if (fingers.delete(event.pointerId) && !pinch) point(kind, event);
      else if (!fingers.size) point(POINTER.leave, event);
      if (!fingers.size) pinch = null;
    };

    const listeners = {
      pointerdown: (event: PointerEvent) => {
        touching = event.pointerType === "touch";
        if (event.button !== 0) return;
        canvas.setPointerCapture(event.pointerId);
        fingers.set(event.pointerId, event);
        clearTimeout(longPress);
        if (fingers.size === 2) {
          point(POINTER.leave, event);
          pinch = { gap: gap(), zoom: zoomRef.current };
        } else if (fingers.size === 1) {
          point(POINTER.press, event);
          // iphones have no context menu event
          if (touching)
            longPress = window.setTimeout(() => {
              point(POINTER.leave, event);
              point(POINTER.recolor, event);
            }, LONG_PRESS_MS);
        }
      },
      pointermove: (event: PointerEvent) => {
        const from = fingers.get(event.pointerId);
        if (pinch) {
          if (from) fingers.set(event.pointerId, event);
          if (fingers.size === 2) zoomTo((pinch.zoom * gap()) / pinch.gap);
          return;
        }
        if (
          from &&
          Math.hypot(event.clientX - from.clientX, event.clientY - from.clientY) >
            LONG_PRESS_SLOP
        )
          clearTimeout(longPress);
        point(POINTER.move, event);
      },
      pointerup: lift(POINTER.release),
      pointercancel: lift(POINTER.leave),
      pointerleave: lift(POINTER.leave),
      contextmenu: (event: MouseEvent) => {
        event.preventDefault();
        if (!touching) point(POINTER.recolor, event);
      },
      // a trackpad pinch arrives as ctrl + wheel. plain scrolling stays with the page
      wheel: (event: WheelEvent) => {
        if (!event.ctrlKey) return;
        event.preventDefault();
        zoomTo(zoomRef.current * Math.exp(-event.deltaY * 0.01));
      },
    };
    for (const [type, listener] of Object.entries(listeners))
      canvas.addEventListener(type, listener as EventListener, { passive: false });

    try {
      const offscreen = canvas.transferControlToOffscreen();
      post({ type: "start", canvas: offscreen, wasm: "/lily/lily.wasm" }, [offscreen]);
    } catch {
      worker.onerror(new ErrorEvent("error"));
    }

    return () => {
      clearTimeout(longPress);
      resizes.disconnect();
      views.disconnect();
      worker.terminate();
      workerRef.current = null;
      canvas.remove();
    };
  }, [post, zoomTo]);

  return (
    <div
      ref={boxRef}
      onKeyDown={handleKey}
      className="flex flex-col gap-3 [&:fullscreen]:bg-white [&:fullscreen]:p-3 dark:[&:fullscreen]:bg-[#0a0a0a]"
    >
      <div
        ref={frameRef}
        role="application"
        tabIndex={0}
        aria-label="A bouquet of lilies drawn with points, and fireflies around them"
        className={`relative w-full cursor-grab touch-pan-y overflow-hidden rounded-md border border-gray-300 bg-black select-none [-webkit-touch-callout:none] active:cursor-grabbing dark:border-[#3a3a3c] ${full ? "min-h-0 grow" : "aspect-[4/5] max-h-[80svh] sm:aspect-square"}`}
      >
        <Image
          src="/projects/lily-moonlight.webp"
          alt=""
          fill
          priority
          sizes="(max-width: 672px) 100vw, 640px"
          className={`pointer-events-none object-contain transition-opacity duration-500 ${ready ? "opacity-0" : ""}`}
        />
        <p
          aria-live="polite"
          className="pointer-events-none absolute inset-x-0 bottom-4 px-4 text-center text-sm text-white/80"
        >
          {status === "growing" && "growing the flowers..."}
          {status === "failed" &&
            "your browser can't run the live version, so here's a picture."}
          {ready && name}
        </p>
      </div>
      {status !== "failed" && (
        <div className="flex flex-wrap items-center justify-between gap-y-2">
          <div role="group" aria-label="Variety" className="flex min-h-8">
            {varieties.map((variety, index) => (
              <button
                key={variety.name}
                type="button"
                aria-label={variety.name}
                title={`${variety.name} (${index + 1})`}
                aria-pressed={choice === index}
                onClick={() => choose(index)}
                className="group/swatch flex size-8 cursor-pointer items-center justify-center"
              >
                <span
                  className="size-5 rounded-full border border-black/25 outline-2 outline-offset-2 outline-transparent transition-[scale,outline-color] group-hover/swatch:scale-110 group-aria-pressed/swatch:outline-(--accent-brand) dark:border-white/25"
                  style={{ background: variety.color || MIXED }}
                />
              </button>
            ))}
          </div>
          <div role="group" aria-label="Controls" className="flex gap-0.5">
            <Control label="Fold or open all" hint="F" disabled={!ready} onClick={() => run("fold")}>
              <Flower2 size={17} />
            </Control>
            <Control label="Keep turning" hint="T" pressed={turning} disabled={!ready} onClick={() => run("turn")}>
              <RotateCw size={17} />
            </Control>
            <Control label={paused ? "Play" : "Pause"} hint="Space" disabled={!ready} onClick={() => run("pause")}>
              {paused ? <Play size={17} /> : <Pause size={17} />}
            </Control>
            <Control label="Zoom out" hint="-" disabled={!ready || zoom <= 1} onClick={() => zoomTo(zoom / ZOOM_STEP)}>
              <ZoomOut size={17} />
            </Control>
            <Control label="Zoom in" hint="+" disabled={!ready || zoom >= MOST_ZOOM} onClick={() => zoomTo(zoom * ZOOM_STEP)}>
              <ZoomIn size={17} />
            </Control>
            <Control label="Reset the view" hint="R" disabled={!ready} onClick={() => run("reset")}>
              <RotateCcw size={17} />
            </Control>
            <Control label={full ? "Leave full screen" : "Full screen"} disabled={!ready} onClick={toggleFull}>
              {full ? <Minimize size={17} /> : <Maximize size={17} />}
            </Control>
          </div>
        </div>
      )}
    </div>
  );
}
