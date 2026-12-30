"use client";

import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { onIntroDone } from "@/lib/intro";

gsap.registerPlugin(useGSAP);

const LOWER = "abcdefghijklmnopqrstuvwxyz";
const DIGITS = "0123456789";
const REEL_STEPS = 9;

// every reel ends on the letter it started from, so resting at either end looks identical
const reelFor = (char: string) => {
  const alphabet = [LOWER, LOWER.toUpperCase(), DIGITS].find((letters) =>
    letters.includes(char),
  );
  if (!alphabet) return [char];
  const index = alphabet.indexOf(char);
  const steps = Array.from(
    { length: REEL_STEPS },
    (_, step) => alphabet[(index + step + 1) % alphabet.length],
  );
  return [char, ...steps, char];
};

export default function RollingText({
  text,
  ticking = false,
  letterClass,
  label = text,
}: {
  text: string;
  label?: string;
  ticking?: boolean;
  letterClass?: (index: number) => string;
}) {
  const rootRef = useRef<HTMLSpanElement>(null);

  useGSAP(
    (_context, contextSafe) => {
      const root = rootRef.current;
      if (!root || !contextSafe) return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      const reels = gsap.utils.toArray<HTMLElement>("[data-reel]", root);

      const roll = contextSafe((targets: HTMLElement[], duration: number) => {
        const idle = targets.filter((reel) => !gsap.isTweening(reel));
        gsap.fromTo(
          idle,
          { yPercent: 0 },
          {
            yPercent: (_index: number, reel: HTMLElement) =>
              -100 * (1 - 1 / reel.children.length),
            duration,
            stagger: 0.035,
            ease: "back.inOut(1.1)",
            clearProps: "transform",
          },
        );
      });
      const rollAll = () => roll(reels, 0.9);

      const tick = contextSafe(() => {
        roll([gsap.utils.random(reels)], 0.7);
        gsap.delayedCall(gsap.utils.random(0.8, 2.2), tick);
      });

      const start = contextSafe(() => {
        rollAll();
        if (ticking) gsap.delayedCall(2.5, tick);
      });
      const observer = new IntersectionObserver(
        ([entry]) => {
          if (!entry.isIntersecting) return;
          observer.disconnect();
          start();
        },
        { rootMargin: "0px 0px -12% 0px" },
      );
      const unsubscribe = onIntroDone(() => observer.observe(root));
      root.addEventListener("pointerenter", rollAll);

      return () => {
        unsubscribe();
        observer.disconnect();
        root.removeEventListener("pointerenter", rollAll);
      };
    },
    { scope: rootRef, dependencies: [text], revertOnUpdate: true },
  );

  return (
    <span ref={rootRef}>
      <span className="sr-only">{label}</span>
      <span aria-hidden="true" className="select-none">
        {text.split(" ").map((word, wordIndex) => (
          <span key={wordIndex}>
            {wordIndex > 0 && " "}
            <span className="inline-block whitespace-nowrap">
              {Array.from(word, (char, index) => (
                <span
                  key={index}
                  className={`reel ${letterClass?.(index) ?? ""}`}
                >
                  <span className="invisible">{char}</span>
                  <span data-reel className="reel-strip">
                    {reelFor(char).map((letter, step) => (
                      <span key={step}>{letter}</span>
                    ))}
                  </span>
                </span>
              ))}
            </span>
          </span>
        ))}
      </span>
    </span>
  );
}
