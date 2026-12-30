"use client";

import {
  type Ref,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";

const WIDTH = 52;
const HEIGHT = 32;
const GRAVITY = 520;
const LIFT = 0.0042;
const DRAG = 0.00042;
const MIN_THROW = 260;
const MAX_THROW = 1300;
const MAX_FLIGHT_SECONDS = 14;

export interface PaperPlaneHandle {
  launch: () => void;
}

const PlaneArt = () => (
  <svg
    viewBox="-1 -1 42 26"
    className="h-full w-full"
    stroke="#0a0a0a"
    strokeWidth="1.4"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M0 0L40 13L9 13Z" fill="#ffffff" />
    <path d="M9 13L40 13L4 24Z" fill="#cfd4de" />
    <path d="M9 13L40 13L13 18Z" fill="#8b93a1" />
  </svg>
);

export default function PaperPlane({
  ref,
  onLand,
  className = "",
}: {
  ref?: Ref<PaperPlaneHandle>;
  onLand: (pixels: number) => void;
  className?: string;
}) {
  const homeRef = useRef<HTMLButtonElement>(null);
  const planeRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef(0);
  const holdRef = useRef<{
    startX: number;
    startY: number;
    trail: { x: number; y: number; at: number }[];
  } | null>(null);
  const [away, setAway] = useState(false);

  useEffect(() => () => cancelAnimationFrame(frameRef.current), []);

  const place = (x: number, y: number, angle: number, mirrored = false) => {
    const plane = planeRef.current;
    if (!plane) return;
    plane.style.transform = `translate(${x - WIDTH / 2}px, ${y - HEIGHT / 2}px) rotate(${angle}rad) scaleY(${mirrored ? -1 : 1})`;
    plane.style.visibility = "visible";
  };

  const fly = (startX: number, startY: number, vx: number, vy: number) => {
    let x = startX;
    let y = startY;
    let speed = Math.min(MAX_THROW, Math.max(MIN_THROW, Math.hypot(vx, vy)));
    let angle = Math.atan2(vy, vx);
    // lift pushes towards the plane's back, whichever way it was thrown
    const side = vx < 0 ? 1 : -1;
    let travelled = 0;
    let flown = 0;
    let previous = performance.now();

    const step = (time: number) => {
      const dt = Math.min(0.032, Math.max(0, (time - previous) / 1000));
      previous = time;
      flown += dt;
      speed += (GRAVITY * Math.sin(angle) - DRAG * speed * speed) * dt;
      speed = Math.max(70, speed);
      angle +=
        ((GRAVITY * Math.cos(angle)) / speed + side * LIFT * speed) * dt;
      x += Math.cos(angle) * speed * dt;
      y += Math.sin(angle) * speed * dt;
      travelled += speed * dt;

      const width = document.documentElement.clientWidth;
      if (x > width + WIDTH) x = -WIDTH;
      if (x < -WIDTH) x = width + WIDTH;
      place(x, y, angle, side === 1);

      if (y > window.innerHeight + WIDTH || flown > MAX_FLIGHT_SECONDS) {
        setAway(false);
        onLand(Math.round(travelled));
        return;
      }
      frameRef.current = requestAnimationFrame(step);
    };
    frameRef.current = requestAnimationFrame(step);
  };

  const launch = () => {
    const home = homeRef.current;
    if (!home || away) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const box = home.getBoundingClientRect();
    setAway(true);
    fly(box.left + box.width / 2, box.top, -520, -620);
  };
  useImperativeHandle(ref, () => ({ launch }));

  return (
    <>
      <button
        ref={homeRef}
        type="button"
        aria-label="Throw a paper plane"
        title="Throw me"
        onPointerDown={(event) => {
          if (away) return;
          event.currentTarget.setPointerCapture(event.pointerId);
          holdRef.current = {
            startX: event.clientX,
            startY: event.clientY,
            trail: [{ x: event.clientX, y: event.clientY, at: event.timeStamp }],
          };
        }}
        onPointerMove={(event) => {
          const hold = holdRef.current;
          if (!hold) return;
          const { clientX: x, clientY: y, timeStamp: at } = event;
          hold.trail = [
            ...hold.trail.filter((point) => at - point.at < 90),
            { x, y, at },
          ];
          if (!away) {
            if (Math.hypot(x - hold.startX, y - hold.startY) < 6) return;
            setAway(true);
          }
          const oldest = hold.trail[0];
          const moving = Math.hypot(x - oldest.x, y - oldest.y) > 3;
          place(
            x,
            y,
            moving ? Math.atan2(y - oldest.y, x - oldest.x) : -0.4,
            x < oldest.x,
          );
        }}
        onPointerUp={(event) => {
          const hold = holdRef.current;
          holdRef.current = null;
          if (!hold || !away) return;
          const oldest = hold.trail[0];
          const seconds = Math.max(0.016, (event.timeStamp - oldest.at) / 1000);
          fly(
            event.clientX,
            event.clientY,
            (event.clientX - oldest.x) / seconds,
            (event.clientY - oldest.y) / seconds,
          );
        }}
        onPointerCancel={() => {
          holdRef.current = null;
          setAway(false);
        }}
        onClick={launch}
        className={`h-8 w-[52px] cursor-grab touch-none transition-[translate] duration-300 hover:-translate-y-1.5 active:cursor-grabbing motion-reduce:hidden ${away ? "opacity-0" : ""} ${className}`}
      >
        <span className="block h-full w-full -rotate-[68deg]">
          <PlaneArt />
        </span>
      </button>
      {away &&
        createPortal(
          <div
            ref={planeRef}
            className="pointer-events-none invisible fixed top-0 left-0 z-50"
            style={{ width: WIDTH, height: HEIGHT }}
          >
            <PlaneArt />
          </div>,
          document.body,
        )}
    </>
  );
}
