"use client";

import { useEffect, useRef, useState } from "react";
import { pixelPath } from "@/lib/pixels";

const WIDTH = 48;
const HIDE_MS = 1400;

const SNAIL = [
  "............b.b.",
  "....ssss....b.b.",
  "...ssssss...bbb.",
  "..ssddddss..bkb.",
  "..sdssssds..bbb.",
  "..sdsddsds.bbb..",
  "..sdsssdss.bbb..",
  "...ssddss.bbbb..",
  "bbbbbbbbbbbbb...",
  ".bbbbbbbbbbb....",
];
const SHELL = pixelPath(SNAIL, "s");
const SPIRAL = pixelPath(SNAIL, "d");
const BODY = pixelPath(SNAIL, "b");
const EYE = pixelPath(SNAIL, "k");

const scrollRange = () =>
  document.documentElement.scrollHeight - window.innerHeight;

// only mirrors the scrollbar, so it is hidden from assistive technology
export default function ReadingSnail() {
  const rootRef = useRef<HTMLDivElement>(null);
  const grabRef = useRef<{ offset: number; moved: boolean } | null>(null);
  const timerRef = useRef<number | undefined>(undefined);
  const [hiding, setHiding] = useState(false);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    let last = window.scrollY;
    const update = () => {
      const range = scrollRange();
      const progress = range > 0 ? Math.min(1, window.scrollY / range) : 0;
      root.style.setProperty("--progress", String(Math.max(0, progress)));
      if (window.scrollY !== last) {
        root.dataset.back = String(window.scrollY < last);
        last = window.scrollY;
      }
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      window.clearTimeout(timerRef.current);
    };
  }, []);

  const poke = () => {
    setHiding(true);
    window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setHiding(false), HIDE_MS);
  };

  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      className="snail pointer-events-none fixed inset-x-0 bottom-0 z-30 h-[30px]"
    >
      <div className="snail-trail leader absolute bottom-0.5 left-0 text-gray-400 dark:text-gray-600" />
      <div
        className="snail-body pointer-events-auto absolute bottom-0 left-0 h-[30px] w-12 cursor-grab touch-none active:cursor-grabbing"
        onPointerDown={(event) => {
          event.currentTarget.setPointerCapture(event.pointerId);
          const box = event.currentTarget.getBoundingClientRect();
          grabRef.current = { offset: event.clientX - box.left, moved: false };
        }}
        onPointerMove={(event) => {
          const grab = grabRef.current;
          if (!grab) return;
          const left = event.clientX - grab.offset;
          const track = document.documentElement.clientWidth - WIDTH;
          const target = (left / track) * scrollRange();
          if (!grab.moved && Math.abs(target - window.scrollY) < 12) return;
          grab.moved = true;
          window.scrollTo({ top: target, behavior: "instant" });
        }}
        onPointerUp={() => {
          if (grabRef.current && !grabRef.current.moved) poke();
          grabRef.current = null;
        }}
        onPointerCancel={() => {
          grabRef.current = null;
        }}
      >
        <svg
          viewBox="0 0 16 10"
          shapeRendering="crispEdges"
          className="snail-art h-full w-full"
        >
          <g
            className={`transition-transform duration-200 ${hiding ? "-translate-x-1 translate-y-2 scale-x-50 scale-y-0" : ""}`}
            style={{ transformOrigin: "6px 9px" }}
          >
            <path d={BODY} fill="#dcb387" />
            <path d={EYE} fill="#0a0a0a" />
          </g>
          <g
            className={`transition-transform duration-200 ${hiding ? "translate-y-[2px]" : ""}`}
          >
            <path d={SHELL} fill="#ae81ff" />
            <path d={SPIRAL} fill="#6f48bd" />
          </g>
        </svg>
      </div>
    </div>
  );
}
