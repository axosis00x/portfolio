"use client";

import { useEffect } from "react";
import gsap from "gsap";
import { pixelPath } from "@/lib/pixels";

const HEART = [".##.##.", "#######", "#######", ".#####.", "..###..", "...#..."];
const HEART_PATH = pixelPath(HEART, "#");
const REACH = 28;

const popHeart = (x: number, y: number, delay: number) => {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", "0 0 7 6");
  svg.setAttribute("shape-rendering", "crispEdges");
  svg.setAttribute("aria-hidden", "true");
  svg.innerHTML = `<path fill="#f0506e" d="${HEART_PATH}"/>`;
  svg.style.cssText = `position:fixed;left:${x - 7}px;top:${y - 26}px;width:14px;height:12px;pointer-events:none;z-index:2147483647`;
  document.body.appendChild(svg);

  gsap
    .timeline({ delay, onComplete: () => svg.remove() })
    .from(svg, { scale: 0, duration: 0.2, ease: "back.out(3)" })
    .to(
      svg,
      {
        x: gsap.utils.random(-22, 22),
        y: gsap.utils.random(-48, -28),
        duration: 0.9,
        ease: "power1.out",
      },
      0,
    )
    .to(svg, { opacity: 0, duration: 0.3 }, 0.6);
};

export default function CatPetting() {
  useEffect(() => {
    // the cat ignores pointer events while awake, so compare positions instead
    const handlePointerDown = (event: PointerEvent) => {
      const box = document.getElementById("oneko")?.getBoundingClientRect();
      if (!box) return;
      const x = box.left + box.width / 2;
      const y = box.top + box.height / 2;
      if (Math.hypot(event.clientX - x, event.clientY - y) > REACH) return;
      for (let index = 0; index < 4; index++) popHeart(x, y, index * 0.09);
    };
    window.addEventListener("pointerdown", handlePointerDown);
    return () => window.removeEventListener("pointerdown", handlePointerDown);
  }, []);

  return null;
}
