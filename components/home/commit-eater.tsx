"use client";

import { type RefObject, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import gsap from "gsap";

export const CELL_PITCH = 13;
const GRID_PADDING = 4;
const STEP_SECONDS = 0.1;
const MAX_STEPS = 130;
const SIZE = 22;

const Creature = ({ mouthOpen = false }: { mouthOpen?: boolean }) => (
  <svg
    viewBox="0 0 11 11"
    shapeRendering="crispEdges"
    className="h-full w-full"
    aria-hidden="true"
  >
    <path
      fill="#ae81ff"
      d="M2 0h1v1h-1zM8 0h1v1h-1zM2 1h7v1h1v1h1v6h-1v1h-1v1h-2v-1h-3v1h-2v-1h-1v-1h-1v-6h1v-1h1z"
    />
    <path fill="#fff" d="M2 3h3v3h-3zM6 3h3v3h-3z" />
    <path fill="#0a0a0a" d="M3 4h1v2h-1zM7 4h1v2h-1z" />
    <path fill="#0a0a0a" d={mouthOpen ? "M3 7h5v2h-5z" : "M4 7h3v1h-3z"} />
  </svg>
);

export default function CommitEater({
  strip,
  gridRef,
  scrollRef,
  counts,
  eatenRef,
  onEat,
  onDone,
  className = "",
}: {
  strip: HTMLElement | null;
  gridRef: RefObject<HTMLDivElement | null>;
  scrollRef: RefObject<HTMLDivElement | null>;
  counts: number[];
  eatenRef: RefObject<Set<number>>;
  onEat: (count: number) => void;
  onDone: () => void;
  className?: string;
}) {
  const [running, setRunning] = useState(false);
  const stopRef = useRef<(() => void) | null>(null);
  const runnerRef = useRef<HTMLDivElement>(null);
  const [mouthOpen, setMouthOpen] = useState(false);

  useEffect(() => {
    if (!running) return;
    const grid = gridRef.current;
    const scroller = scrollRef.current;
    const runner = runnerRef.current;
    if (!grid || !scroller || !runner) return;
    const cells = Array.from(grid.children) as HTMLElement[];
    const eaten = eatenRef.current;
    const lastColumn = Math.ceil(cells.length / 7) - 1;

    const firstVisible = () => Math.ceil(scroller.scrollLeft / CELL_PITCH);
    const lastVisible = () =>
      Math.min(
        lastColumn,
        Math.floor((scroller.scrollLeft + scroller.clientWidth) / CELL_PITCH) - 1,
      );

    let column = lastVisible();
    let row = 3;
    let steps = 0;
    let pointer: { column: number; row: number } | null = null;
    let timer: gsap.core.Tween | undefined;

    const place = (duration: number) =>
      gsap.to(runner, {
        x: GRID_PADDING + column * CELL_PITCH + 5 - SIZE / 2,
        y: row * CELL_PITCH + 5 - SIZE / 2,
        duration,
        ease: "none",
      });

    const track = (event: PointerEvent) => {
      const box = grid.getBoundingClientRect();
      pointer = {
        column: Math.floor((event.clientX - box.left - GRID_PADDING) / CELL_PITCH),
        row: Math.floor((event.clientY - box.top) / CELL_PITCH),
      };
    };
    const untrack = () => {
      pointer = null;
    };

    const nearestFood = () => {
      let best: { column: number; row: number } | null = null;
      let bestDistance = Infinity;
      const from = firstVisible();
      const to = lastVisible();
      for (let index = from * 7; index < Math.min(cells.length, (to + 1) * 7); index++) {
        if (!counts[index] || eaten.has(index)) continue;
        const target = { column: Math.floor(index / 7), row: index % 7 };
        const distance = Math.max(
          Math.abs(target.column - column),
          Math.abs(target.row - row),
        );
        if (distance < bestDistance) {
          bestDistance = distance;
          best = target;
        }
      }
      return best;
    };

    const finish = () => {
      timer?.kill();
      stopRef.current = null;
      gsap.to(runner, { scale: 0, duration: 0.25, ease: "back.in(2)" });
      const bites = [...eaten];
      eaten.clear();
      bites.forEach((index, order) => {
        window.setTimeout(
          () => cells[index]?.classList.remove("is-eaten"),
          400 + order * 18,
        );
      });
      timer = gsap.delayedCall(0.5 + bites.length * 0.018, () => {
        setRunning(false);
        onDone();
      });
    };

    const step = () => {
      const target = pointer ?? nearestFood();
      if (!target || steps++ > MAX_STEPS) {
        finish();
        return;
      }
      column = gsap.utils.clamp(
        firstVisible(),
        lastVisible(),
        column + Math.sign(target.column - column),
      );
      row = gsap.utils.clamp(0, 6, row + Math.sign(target.row - row));
      place(STEP_SECONDS);

      const index = column * 7 + row;
      if (counts[index] && !eaten.has(index)) {
        eaten.add(index);
        cells[index].classList.add("is-eaten");
        onEat(counts[index]);
        setMouthOpen(true);
      } else {
        setMouthOpen(false);
      }
      timer = gsap.delayedCall(STEP_SECONDS, step);
    };

    place(0);
    gsap.fromTo(
      runner,
      { scale: 0 },
      { scale: 1, duration: 0.3, ease: "back.out(2)" },
    );
    timer = gsap.delayedCall(0.35, step);
    stopRef.current = finish;
    grid.addEventListener("pointermove", track);
    grid.addEventListener("pointerdown", track);
    grid.addEventListener("pointerleave", untrack);

    return () => {
      timer?.kill();
      gsap.killTweensOf(runner);
      grid.removeEventListener("pointermove", track);
      grid.removeEventListener("pointerdown", track);
      grid.removeEventListener("pointerleave", untrack);
      cells.forEach((cell) => cell.classList.remove("is-eaten"));
      eaten.clear();
    };
    // restarting mid-run would drop the creature
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running]);

  return (
    <>
      <button
        type="button"
        aria-label={
          running ? "Call the creature back" : "Let the creature eat commits"
        }
        title={running ? undefined : "Hungry"}
        onClick={() => {
          if (running) stopRef.current?.();
          else setRunning(true);
        }}
        className={`peek h-11 w-11 cursor-pointer transition-[translate] duration-300 ${running ? "is-away" : ""} ${className}`}
      >
        <Creature />
      </button>
      {running &&
        strip &&
        createPortal(
          <div
            ref={runnerRef}
            className="pointer-events-none absolute top-0 left-0 z-10"
            style={{ width: SIZE, height: SIZE }}
          >
            <Creature mouthOpen={mouthOpen} />
          </div>,
          strip,
        )}
    </>
  );
}
