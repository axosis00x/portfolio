"use client";

import { useRef } from "react";
import gsap from "gsap";
import { Draggable } from "gsap/Draggable";
import { useGSAP } from "@gsap/react";
import {
  SiExpress,
  SiFigma,
  SiGo,
  SiNixos,
  SiNextdotjs,
  SiPostgresql,
  SiReact,
  SiTypescript,
} from "react-icons/si";

gsap.registerPlugin(useGSAP, Draggable);

export default function TechPills() {
  const tools = [
    {
      name: "Next.js",
      icon: <SiNextdotjs size={14} />,
      color: "#111827",
      darkColor: "#f5f5f5",
    },
    { name: "React", icon: <SiReact size={14} />, color: "#61DAFB" },
    {
      name: "Express",
      icon: <SiExpress size={14} />,
      color: "#111827",
      darkColor: "#f5f5f5",
    },
    { name: "TypeScript", icon: <SiTypescript size={14} />, color: "#3178C6" },
    { name: "Go", icon: <SiGo size={14} />, color: "#00ADD8" },
    { name: "Nix", icon: <SiNixos size={14} />, color: "#5277C3" },
    { name: "PostgreSQL", icon: <SiPostgresql size={14} />, color: "#4169E1" },
    { name: "Figma", icon: <SiFigma size={14} />, color: "#F24E1E" },
  ];

  const gridRef = useRef<HTMLDivElement>(null);

  // mouse only: dragging on touch would get in the way of scrolling
  useGSAP(
    () => {
      if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
        return;
      }
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
      Draggable.create(gsap.utils.toArray<HTMLElement>("[data-pop]"), {
        type: "x,y",
        cursor: "grab",
        activeCursor: "grabbing",
        onDragEnd() {
          gsap.to(this.target, {
            x: 0,
            y: 0,
            duration: reduce.matches ? 0 : 1.1,
            ease: "elastic.out(1, 0.4)",
          });
        },
      });
    },
    { scope: gridRef },
  );

  return (
    <div ref={gridRef} className="grid grid-cols-2 gap-2">
      {tools.map((tool) => (
        <span
          key={tool.name}
          data-pop
          className="inline-flex items-center gap-2 rounded-md bg-gray-50 py-1.5 pl-1.5 pr-2.5 text-xs font-medium text-gray-700 dark:bg-white/[0.04] dark:text-gray-300"
          style={
            {
              "--tool-color": tool.color,
              "--tool-color-dark": tool.darkColor || tool.color,
            } as React.CSSProperties
          }
        >
          <span className="flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-md bg-gray-100 text-(--tool-color) dark:bg-white/10 dark:text-(--tool-color-dark)">
            {tool.icon}
          </span>
          {tool.name}
        </span>
      ))}
    </div>
  );
}
