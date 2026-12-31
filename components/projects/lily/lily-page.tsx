import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { FiGithub as Github } from "react-icons/fi";
import LilyGarden from "./garden";
import RollingText from "@/components/shared/rolling-text";

export default function LilyPage() {
  return (
    <div className="max-w-2xl mx-auto py-8 sm:py-12">
      <Link
        href="/projects"
        className="mb-6 inline-flex items-center gap-1.5 text-sm text-gray-600 hover:text-black dark:text-gray-400 dark:hover:text-white"
      >
        <ArrowLeft size={14} />
        Projects
      </Link>
      <h1 className="font-pixel text-4xl leading-none text-black dark:text-[#e4e4e4] mb-2">
        <RollingText text="Lily" />
      </h1>
      <p className="mb-8 text-sm leading-relaxed text-gray-600 dark:text-gray-400">
        Stroke the petals, click a lily to fold it, drag to spin, and right-click
        or long-press to change its color. Pinch to zoom.
      </p>

      <LilyGarden />

      <p className="mt-8 text-sm leading-relaxed text-gray-600 dark:text-gray-400">
        I wrote this as a desktop app in Blood, where the processor draws every
        point. Here the same Blood code runs in your browser as WebAssembly, and
        your graphics card does the drawing.
      </p>
      <a
        href="https://github.com/axosis00x/lily"
        target="_blank"
        rel="noreferrer"
        className="mt-4 inline-flex items-center gap-1.5 text-sm text-gray-600 underline-offset-4 hover:text-black hover:underline dark:text-gray-400 dark:hover:text-white"
      >
        <Github size={14} />
        Source
      </a>
    </div>
  );
}
