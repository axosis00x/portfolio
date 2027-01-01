"use client";

import { useRef } from "react";
import { ArrowRight } from "lucide-react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { CV_EDUCATION, CV_PROJECTS } from "@/data/cvData";
import { CV_URL } from "@/lib/seo";

gsap.registerPlugin(useGSAP);

const CV_LINK = process.env.NODE_ENV === "development" ? "/cv" : CV_URL;
const REST = 72;
const LINE = 4;
const TEAR_AT = 0.95;
const ITEMS = [
  ...CV_PROJECTS.map(({ title, period }) => ({ name: title, period })),
  ...CV_EDUCATION.map(({ detail, period }) => ({ name: detail, period })),
].map(({ name, period }) => ({
  name,
  year: period.split(" ").at(-1)?.replace("Present", "now"),
}));
const BARCODE = "3121142113212411312211421131241";

export default function CvReceipt() {
  const rootRef = useRef<HTMLDivElement>(null);
  const paperRef = useRef<HTMLDivElement>(null);

  useGSAP(
    (_context, contextSafe) => {
      const paper = paperRef.current;
      if (!paper || !contextSafe) return;
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
      const light = rootRef.current?.querySelector("[data-light]") ?? null;
      const shown = { px: REST };
      let drag: { id: number; from: number; start: number; moved: boolean } | null = null;
      let torn = false;

      const render = () =>
        gsap.set(paper, {
          y: Math.round(shown.px / LINE) * LINE - paper.offsetHeight,
        });
      const feed = (px: number, vars: gsap.TweenVars) =>
        gsap.to(shown, { px, onUpdate: render, overwrite: true, ...vars });

      const open = () => window.location.assign(CV_LINK);
      const reload = contextSafe(() => {
        shown.px = 0;
        gsap.set(paper, { rotation: 0, opacity: 1 });
        render();
        feed(REST, { duration: 0.6, ease: "steps(8)" });
        torn = false;
      });
      const tear = contextSafe(() => {
        torn = true;
        gsap
          .timeline()
          .to(paper, { rotation: -3, duration: 0.12, ease: "power2.out" })
          .to(paper, {
            y: "+=340",
            rotation: 10,
            duration: 0.5,
            ease: "power2.in",
          })
          .to(paper, { opacity: 0, duration: 0.2 }, "-=0.2")
          .call(open)
          // a fresh one is waiting for whoever comes back
          .call(reload, undefined, "+=2.5");
      });
      const print = contextSafe(() => {
        if (reduce.matches) return open();
        torn = true;
        gsap.to(light, { opacity: 0.2, duration: 0.08, repeat: 9, yoyo: true });
        feed(paper.offsetHeight, {
          duration: 0.8,
          ease: "steps(12)",
          onComplete: tear,
        });
      });

      const down = (event: PointerEvent) => {
        if (torn || event.button !== 0) return;
        gsap.killTweensOf(shown);
        drag = { id: event.pointerId, from: event.clientY, start: shown.px, moved: false };
        paper.setPointerCapture(event.pointerId);
      };
      const move = contextSafe((event: PointerEvent) => {
        if (drag?.id !== event.pointerId) return;
        const pulled = event.clientY - drag.from;
        if (Math.abs(pulled) > 5) drag.moved = true;
        shown.px = gsap.utils.clamp(32, paper.offsetHeight, drag.start + pulled);
        render();
      });
      const up = contextSafe((event: PointerEvent) => {
        if (drag?.id !== event.pointerId) return;
        const { moved } = drag;
        drag = null;
        if (event.type === "pointercancel") feed(REST, { duration: 0.3 });
        else if (!moved) print();
        else if (shown.px < paper.offsetHeight * TEAR_AT)
          feed(REST, { duration: 0.7, ease: "back.out(2.5)" });
        else if (reduce.matches) open();
        else tear();
      });
      const peek = contextSafe((event: PointerEvent) => {
        if (torn || drag || event.pointerType !== "mouse" || reduce.matches) return;
        feed(event.type === "pointerenter" ? REST + 20 : REST, {
          duration: 0.25,
          ease: "steps(4)",
        });
      });

      render();
      const listeners = [
        ["pointerdown", down],
        ["pointermove", move],
        ["pointerup", up],
        ["pointercancel", up],
        ["pointerenter", peek],
        ["pointerleave", peek],
      ] as const;
      listeners.forEach(([type, run]) => paper.addEventListener(type, run));
      return () =>
        listeners.forEach(([type, run]) => paper.removeEventListener(type, run));
    },
    { scope: rootRef },
  );

  return (
    <div ref={rootRef} className="flex flex-1 flex-col justify-between gap-3">
      <div className="flex items-center justify-between gap-3">
        <p className="font-pixel text-xl leading-none whitespace-nowrap text-black dark:text-white">
          one dev, itemized
        </p>
        <a
          href={CV_LINK}
          className="group inline-flex items-center gap-1 text-xs font-semibold whitespace-nowrap text-black dark:text-white"
        >
          open my cv
          <ArrowRight
            size={12}
            className="transition-transform group-hover:translate-x-1"
          />
        </a>
      </div>

      {/* the link above does the same, so this stays out of the way of keyboards */}
      <div aria-hidden="true" className="relative mx-auto h-[84px] w-full max-w-[15rem] select-none">
        <div className="relative z-10 flex h-6 items-center gap-3 rounded-md bg-[#2a2a2c] px-3">
          <span className="h-1 flex-1 rounded-full bg-black" />
          <span data-light className="size-1.5 rounded-full bg-[#39d353]" />
        </div>
        {/* clipped at the slot only, so a pulled receipt hangs over the page */}
        <div className="pointer-events-none absolute inset-x-0 top-3 bottom-0 px-3 [clip-path:inset(0_-40px_-700px)]">
          <div
            ref={paperRef}
            style={{ transform: `translateY(calc(-100% + ${REST}px))` }}
            className="receipt pointer-events-auto cursor-grab active:cursor-grabbing"
          >
            <div className="receipt-paper px-3.5 pt-5 pb-3.5 text-[11px] leading-[18px] text-[#1a1a1a]">
              <p className="text-center font-pixel text-lg leading-none">
                Subash Lama Tamang
              </p>
              <p className="mt-1 text-center">full-stack developer</p>
              <ul className="my-2 border-y border-dashed border-[#9a9a9a] py-2">
                {ITEMS.map(({ name, year }) => (
                  <li key={name} className="flex justify-between gap-2">
                    <span className="truncate">{name}</span>
                    <span>{year}</span>
                  </li>
                ))}
              </ul>
              <p className="flex justify-between font-bold">
                <span>TOTAL</span>
                <span>1 developer</span>
              </p>
              <div className="mt-2 flex h-5 justify-center">
                {Array.from(BARCODE, (width, i) => (
                  <span
                    key={i}
                    className={i % 2 ? "" : "bg-[#1a1a1a]"}
                    style={{ width: Number(width) * 1.5 }}
                  />
                ))}
              </div>
              <p className="mt-1.5 text-center leading-none">↓ pull me ↓</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
