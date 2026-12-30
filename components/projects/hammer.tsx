"use client";

import { type RefObject, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import gsap from "gsap";

const COLUMNS = 9;
const ROWS = 6;
const FALL_SECONDS = 1.2;
const GRAVITY = 1700;

const HammerArt = () => (
  <svg
    viewBox="0 0 12 16"
    shapeRendering="crispEdges"
    className="h-full w-full"
    aria-hidden="true"
  >
    <path fill="#b9824f" d="M5 6h2v10h-2z" />
    <path fill="#8a5c33" d="M6 6h1v10h-1z" />
    <path fill="#8b93a1" d="M1 1h10v5h-10z" />
    <path fill="#c5cbd6" d="M1 1h10v1h-10zM1 1h2v4h-2z" />
    <path fill="#5f6675" d="M3 5h8v1h-8zM10 2h1v4h-1z" />
  </svg>
);

const smash = (frame: HTMLElement, hitX: number, hitY: number) => {
  const image = frame.querySelector("img");
  if (!image || frame.dataset.broken) return null;
  frame.dataset.broken = "true";

  const box = frame.getBoundingClientRect();
  // page-sized clipping layer: shards scroll with the page but never widen it
  const layer = document.createElement("div");
  layer.setAttribute("aria-hidden", "true");
  layer.style.cssText = `position:absolute;left:0;top:0;width:100%;height:${document.documentElement.scrollHeight}px;overflow:hidden;pointer-events:none;z-index:30`;
  const width = box.width / COLUMNS;
  const height = box.height / ROWS;

  const shards = Array.from({ length: COLUMNS * ROWS }, (_, index) => {
    const left = (index % COLUMNS) * width;
    const top = Math.floor(index / COLUMNS) * height;
    const element = document.createElement("div");
    element.style.cssText = `position:absolute;overflow:hidden;left:${box.left + window.scrollX + left}px;top:${box.top + window.scrollY + top}px;width:${width + 0.5}px;height:${height + 0.5}px`;
    const copy = new Image();
    copy.src = image.currentSrc;
    copy.style.cssText = `position:absolute;max-width:none;left:${-left}px;top:${-top}px;width:${box.width}px;height:${box.height}px;object-fit:cover;object-position:${getComputedStyle(image).objectPosition}`;
    element.appendChild(copy);
    layer.appendChild(element);

    const dx = box.left + left + width / 2 - hitX;
    const dy = box.top + top + height / 2 - hitY;
    const distance = Math.hypot(dx, dy) || 1;
    const force = 60000 / (distance + 90);
    return {
      element,
      vx: (dx / distance) * force + gsap.utils.random(-60, 60),
      vy: (dy / distance) * force * 0.6 - gsap.utils.random(120, 380),
      spin: gsap.utils.random(-540, 540),
    };
  });
  document.body.appendChild(layer);

  const clock = { time: 0 };
  const cleanUp = () => {
    delete frame.dataset.broken;
    layer.remove();
  };
  const timeline = gsap
    .timeline({ onComplete: cleanUp })
    .to(clock, {
      time: FALL_SECONDS,
      duration: FALL_SECONDS,
      ease: "none",
      onUpdate: () => {
        const t = clock.time;
        for (const { element, vx, vy, spin } of shards) {
          gsap.set(element, {
            x: vx * t,
            y: vy * t + (GRAVITY * t * t) / 2,
            rotation: spin * t,
          });
        }
      },
    })
    .to(
      shards.map((shard) => shard.element),
      {
        x: 0,
        y: 0,
        rotation: 0,
        duration: 0.7,
        ease: "power3.inOut",
        stagger: { each: 0.014, from: "random" },
      },
      "+=0.5",
    );
  return () => {
    timeline.kill();
    cleanUp();
  };
};

export default function Hammer({
  areaRef,
  className = "",
}: {
  areaRef: RefObject<HTMLElement | null>;
  className?: string;
}) {
  const [heldAt, setHeldAt] = useState<{ x: number; y: number } | null>(null);
  const heldRef = useRef<HTMLDivElement>(null);
  const undoRef = useRef<(() => void)[]>([]);
  const held = heldAt !== null;

  useEffect(
    () => () => {
      undoRef.current.forEach((undo) => undo());
    },
    [],
  );

  useEffect(() => {
    if (!held) return;
    const hammer = heldRef.current;
    const area = areaRef.current;
    if (!hammer || !area) return;
    area.classList.add("holding-hammer");

    const follow = (event: PointerEvent) =>
      gsap.set(hammer, { x: event.clientX, y: event.clientY });
    const drop = () => setHeldAt(null);

    // capture phase, so a blow never opens the project link under it
    const strike = (event: MouseEvent) => {
      event.preventDefault();
      event.stopPropagation();
      const { clientX: x, clientY: y } = event;
      const frame = Array.from(
        area.querySelectorAll<HTMLElement>("[data-smash]"),
      ).find((element) => {
        const box = element.getBoundingClientRect();
        return x >= box.left && x <= box.right && y >= box.top && y <= box.bottom;
      });
      if (!frame) {
        drop();
        return;
      }
      gsap
        .timeline()
        .to(hammer.firstElementChild, { rotation: -75, duration: 0.08 })
        .call(() => {
          const undo = smash(frame, x, y);
          if (undo) undoRef.current.push(undo);
        })
        .to(hammer.firstElementChild, {
          rotation: 0,
          duration: 0.4,
          ease: "back.out(2)",
        });
    };
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") drop();
    };

    window.addEventListener("pointermove", follow);
    window.addEventListener("pointerdown", follow);
    window.addEventListener("click", strike, true);
    window.addEventListener("keydown", handleKey);
    return () => {
      area.classList.remove("holding-hammer");
      window.removeEventListener("pointermove", follow);
      window.removeEventListener("pointerdown", follow);
      window.removeEventListener("click", strike, true);
      window.removeEventListener("keydown", handleKey);
    };
  }, [held, areaRef]);

  return (
    <>
      <button
        type="button"
        aria-label="Pick up the hammer"
        title="Do not touch"
        onClick={(event) => {
          const box = event.currentTarget.getBoundingClientRect();
          setHeldAt({ x: box.left + box.width / 2, y: box.top + 10 });
        }}
        className={`h-14 w-[42px] cursor-pointer transition-[translate] duration-300 hover:-translate-y-2 motion-reduce:hidden ${held ? "translate-y-10" : ""} ${className}`}
      >
        <HammerArt />
      </button>
      {heldAt &&
        createPortal(
          <div
            ref={heldRef}
            className="pointer-events-none fixed top-0 left-0 z-50"
            style={{ transform: `translate(${heldAt.x}px, ${heldAt.y}px)` }}
          >
            <div className="-mt-3 -ml-1 h-14 w-[42px] origin-bottom">
              <HammerArt />
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}
