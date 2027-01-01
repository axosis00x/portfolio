"use client";

import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import {
  CHARACTER_EYES,
  CHARACTER_PARTS,
  CHARACTER_SMILE,
  CHARACTER_VIEWBOX,
} from "@/lib/character";

gsap.registerPlugin(useGSAP);

const LOOK_DISTANCE = 15;

export default function Avatar({ className = "" }: { className?: string }) {
  const rootRef = useRef<SVGSVGElement>(null);

  useGSAP(
    () => {
      const root = rootRef.current;
      if (!root) return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      const lookX = gsap.quickTo("[data-eyes]", "x", { duration: 0.35 });
      const lookY = gsap.quickTo("[data-eyes]", "y", { duration: 0.35 });
      const look = (event: PointerEvent) => {
        const box = root.getBoundingClientRect();
        const dx = event.clientX - (box.left + box.width / 2);
        const dy = event.clientY - (box.top + box.height * 0.2);
        const distance = Math.hypot(dx, dy) || 1;
        const reach = Math.min(1, distance / 120) * LOOK_DISTANCE;
        lookX((dx / distance) * reach);
        lookY((dy / distance) * reach);
      };

      window.addEventListener("pointermove", look);
      window.addEventListener("pointerdown", look);
      return () => {
        window.removeEventListener("pointermove", look);
        window.removeEventListener("pointerdown", look);
      };
    },
    { scope: rootRef },
  );

  return (
    <svg
      ref={rootRef}
      viewBox={CHARACTER_VIEWBOX}
      role="img"
      aria-label="Drawing of a smiling character"
      className={className}
      fill="#fff"
      stroke="#0a0a0a"
      strokeWidth="18"
      strokeLinejoin="round"
      // outline first, so it frames each shape instead of eating into it
      style={{ paintOrder: "stroke" }}
    >
      {CHARACTER_PARTS.map((part) => (
        <path key={part} d={part} />
      ))}
      <path
        d={CHARACTER_SMILE}
        fill="none"
        strokeWidth="20"
        strokeLinecap="round"
      />
      <g data-eyes fill="#0a0a0a" stroke="none">
        {CHARACTER_EYES.map((eye) => (
          <circle key={eye.cx} {...eye} r="11" />
        ))}
      </g>
    </svg>
  );
}
