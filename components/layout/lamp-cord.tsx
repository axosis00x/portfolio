"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import gsap from "gsap";
import { onIntroDone } from "@/lib/intro";
import { toggleLights, useLightsOff } from "@/lib/lights";

const PULL_LIMIT = 46;
const PULL_TO_SWITCH = 18;
// far enough up to clear the tallest cord
const HIDDEN_Y = -180;

// lives in the site frame, so it can drop in and out as the blog comes and goes.
// narrow screens have no margin, so there the cord hangs through the navbar gap
// and only follows the scroll while the lights are off
export default function LampCord() {
  const pathname = usePathname();
  const active = pathname === "/blogs" || pathname.startsWith("/blogs/");
  const lightsOff = useLightsOff() && active;
  const cordRef = useRef<HTMLSpanElement>(null);
  const darkRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{ startY: number; pull: number } | null>(null);

  useEffect(() => {
    const dark = darkRef.current;
    if (!dark) return;
    const aim = (event: PointerEvent) => {
      dark.style.setProperty("--torch-x", `${event.clientX}px`);
      dark.style.setProperty("--torch-y", `${event.clientY}px`);
    };
    window.addEventListener("pointermove", aim);
    window.addEventListener("pointerdown", aim);
    return () => {
      window.removeEventListener("pointermove", aim);
      window.removeEventListener("pointerdown", aim);
    };
  }, []);

  useEffect(() => {
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const move = () =>
      gsap.to(cordRef.current, {
        y: active ? 0 : HIDDEN_Y,
        duration: still ? 0 : active ? 1.1 : 0.45,
        ease: active ? "elastic.out(0.8, 0.5)" : "back.in(1.6)",
        overwrite: true,
      });
    return active ? onIntroDone(move) : void move();
  }, [active]);

  const release = () => {
    gsap.to(cordRef.current, {
      y: 0,
      duration: 0.9,
      ease: "elastic.out(1, 0.3)",
      overwrite: true,
    });
  };

  return (
    <>
      <div
        ref={darkRef}
        aria-hidden="true"
        className={`torch pointer-events-none fixed inset-0 z-40 ${lightsOff ? "" : "hidden"}`}
      />
      <button
        type="button"
        aria-label={lightsOff ? "Turn the lights on" : "Turn the lights off"}
        aria-pressed={lightsOff}
        inert={!active}
        onPointerDown={(event) => {
          event.currentTarget.setPointerCapture(event.pointerId);
          dragRef.current = { startY: event.clientY, pull: 0 };
        }}
        onPointerMove={(event) => {
          const drag = dragRef.current;
          if (!drag) return;
          const pull = gsap.utils.clamp(0, PULL_LIMIT, event.clientY - drag.startY);
          drag.pull = Math.max(drag.pull, pull);
          gsap.set(cordRef.current, { y: pull });
        }}
        onPointerCancel={() => {
          dragRef.current = null;
          release();
        }}
        onClick={() => {
          const pull = dragRef.current?.pull ?? 0;
          dragRef.current = null;
          if (pull > 4 && pull < PULL_TO_SWITCH) {
            release();
            return;
          }
          if (pull <= 4) {
            gsap.to(cordRef.current, { y: 20, duration: 0.1, onComplete: release });
          } else release();
          toggleLights();
        }}
        className={`${lightsOff ? "fixed z-50" : "absolute z-10 min-[50rem]:fixed"} top-0 left-[58%] h-[98px] sm:left-[34%] sm:h-[122px] min-[50rem]:left-[calc(50%+348px)] min-[50rem]:h-[170px] flex w-10 cursor-grab touch-none justify-center overflow-hidden active:cursor-grabbing`}
      >
        <span
          ref={cordRef}
          style={{ transform: `translateY(${HIDDEN_Y}px)` }}
          className={`relative block h-[calc(100%-50px)] w-0.5 ${lightsOff ? "bg-gray-500" : "bg-gray-400 dark:bg-gray-600"}`}
        >
          <span className="absolute bottom-full left-0 h-14 w-full bg-inherit" />
          <svg
            viewBox="0 0 7 9"
            shapeRendering="crispEdges"
            className="absolute top-full left-1/2 h-[27px] w-[21px] -translate-x-1/2"
            aria-hidden="true"
          >
            <path fill="#efbf3a" d="M3 0h1v1h1v1h1v2h1v4h-1v1h-5v-1h-1v-4h1v-2h1v-1h1z" />
            <path fill="#b98a1c" d="M5 2h1v2h1v4h-1v1h-5v-1h4z" />
          </svg>
        </span>
      </button>
    </>
  );
}
