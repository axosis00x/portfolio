"use client";

import type { RefObject } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { onIntroDone } from "@/lib/intro";

gsap.registerPlugin(useGSAP);

export const useHomeMotion = (scope: RefObject<HTMLElement | null>) => {
  useGSAP(
    (_context, contextSafe) => {
      const root = scope.current;
      if (!root || !contextSafe) return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      const lines = gsap.utils.toArray<HTMLElement>('[data-intro="line"]', root);
      const hintText = root.querySelector('[data-hint="text"]');
      const frames = root.querySelectorAll(".boil-frame");
      const pixels = Array.from(frames[0]?.querySelectorAll("rect") ?? []);
      const reveals = gsap.utils.toArray<HTMLElement>("[data-reveal]", root);

      gsap.set([hintText, ...pixels], { opacity: 0 });
      gsap.set(lines, { opacity: 0, y: 12 });
      gsap.set(hintText, { animationPlayState: "paused" });
      // hold the first frame; pausing could freeze the arrow on any frame
      gsap.set(frames, { animation: "none" });
      if (frames[0]) gsap.set(frames[0], { opacity: 1 });
      gsap.set(reveals, { opacity: 0, y: 24 });
      const pops = gsap.utils.toArray<HTMLElement>("[data-pop]", root);
      gsap.set(pops, { opacity: 0, scale: 0.8 });

      const reveal = contextSafe((element: Element) => {
        const timeline = gsap.timeline();
        timeline.to(element, {
          opacity: 1,
          y: 0,
          duration: 0.6,
          ease: "power2.out",
          clearProps: "transform,opacity",
        });
        const children = element.querySelectorAll("[data-pop]");
        if (children.length > 0) {
          timeline.to(
            children,
            {
              opacity: 1,
              scale: 1,
              duration: 0.35,
              stagger: 0.05,
              ease: "back.out(2)",
              clearProps: "transform,opacity",
            },
            0.2,
          );
        }
      });

      // not scrolltrigger: late-loading sections would leave its positions stale
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            observer.unobserve(entry.target);
            reveal(entry.target);
          });
        },
        { rootMargin: "0px 0px -12% 0px" },
      );
      const startReveals = () =>
        reveals.forEach((element) => observer.observe(element));

      const intro = gsap.timeline({ paused: true });
      intro
        .to(
          lines,
          {
            opacity: 1,
            y: 0,
            duration: 0.5,
            stagger: 0.12,
            ease: "power2.out",
            clearProps: "transform,opacity",
          },
          0.3,
        )
        .to(hintText, { opacity: 1, duration: 0.3 }, 0.95)
        .set(pixels, { opacity: 1, stagger: 0.009 }, 1.15)
        .set(hintText, { animationPlayState: "running" })
        .set(frames, { clearProps: "animation,opacity" })
        .call(startReveals, undefined, 0.9);

      const unsubscribe = onIntroDone(() => intro.play());

      return () => {
        unsubscribe();
        observer.disconnect();
      };
    },
    { scope },
  );
};
