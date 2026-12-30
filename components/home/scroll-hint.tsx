"use client";

import DoodleArrow from "./doodle-arrow";

export default function ScrollHint() {
  return (
    <button
      type="button"
      onClick={() => {
        const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
        document.getElementById("more")?.scrollIntoView({
          behavior: reduce.matches ? "auto" : "smooth",
        });
      }}
      className="hint mx-auto flex cursor-pointer items-start justify-center gap-[0.25em] font-pixel text-2xl leading-tight sm:text-[32px] text-left text-gray-600 select-none transition-colors hover:text-(--accent-brand) dark:text-gray-300 dark:hover:text-(--accent-brand)"
    >
      <span data-hint="text" className="doodle-shake">
        <span className="sr-only">hey, there&apos;s more.</span>
        {["hey,", "there's more."].map((line, lineIndex) => (
          <span key={line} aria-hidden="true" className="block">
            {Array.from(line, (letter, index) => (
              <span
                key={index}
                className="hint-letter"
                style={
                  { "--i": index + lineIndex * 4 } as React.CSSProperties
                }
              >
                {letter}
              </span>
            ))}
          </span>
        ))}
      </span>
      <DoodleArrow className="mt-[0.9em] shrink-0 transition-[translate] duration-300" />
    </button>
  );
}
