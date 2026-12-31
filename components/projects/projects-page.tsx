"use client";

import { useRef } from "react";
import { ArrowUpRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { FiGithub as Github } from "react-icons/fi";
import Hammer from "./hammer";
import RollingText from "@/components/shared/rolling-text";
import { PROJECTS } from "@/data/projectData";

export default function ProjectsPage() {
  const listRef = useRef<HTMLUListElement>(null);

  return (
    <div className="max-w-2xl mx-auto py-8 sm:py-12">
      <h1 className="font-pixel text-4xl leading-none text-black dark:text-[#e4e4e4] mb-2">
        <RollingText text="Projects" />
      </h1>
      <p className="text-sm leading-relaxed text-gray-600 dark:text-gray-400">
        stuff i built, shipped, and only broke a few times.
      </p>

      <ul ref={listRef} className="mt-16 flex flex-col gap-14">
        {PROJECTS.map((project, index) => (
          <li
            key={project.id}
            className="group relative grid gap-4 sm:grid-cols-[3fr_2fr] sm:gap-6"
          >
            {index === 0 && (
              <Hammer
                areaRef={listRef}
                className="absolute -top-9 left-6 rotate-6"
              />
            )}
            <div
              data-smash
              className="relative aspect-[16/10] overflow-hidden rounded-md border border-gray-300 bg-[#111214] dark:border-[#3a3a3c]"
            >
              <span
                aria-hidden="true"
                className="absolute inset-0 flex items-center justify-center font-pixel text-2xl text-gray-500"
              >
                it worked on my machine
              </span>
              <Image
                src={project.image ?? "/preview.svg"}
                alt={`${project.title} screenshot`}
                fill
                sizes="(max-width: 640px) 100vw, 384px"
                priority={index === 0}
                className="project-shot object-cover object-top"
              />
            </div>

            <div className="flex flex-col">
              <h2 className="text-lg font-bold leading-snug text-black dark:text-[#e4e4e4]">
                {/* the link covers the whole row; source sits above it */}
                <Link
                  href={project.link}
                  {...(project.link.startsWith("http")
                    ? { target: "_blank", rel: "noreferrer" }
                    : {})}
                  className="underline-offset-4 decoration-(--accent-brand) group-hover:underline after:absolute after:inset-0"
                >
                  {project.title}
                </Link>
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-gray-600 dark:text-gray-400">
                {project.description}
              </p>
              <p className="mt-3 text-xs leading-relaxed text-gray-500">
                {project.tech.join(", ")}
              </p>
              <div className="mt-4 flex gap-5 text-sm sm:mt-auto sm:pt-4">
                <span
                  aria-hidden="true"
                  className="inline-flex items-center gap-1 text-black dark:text-[#e4e4e4]"
                >
                  Visit
                  <ArrowUpRight
                    size={14}
                    className="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  />
                </span>
                {project.github &&
                  (project.sourceDisabled ? (
                    <span className="text-gray-500">Private source</span>
                  ) : (
                    <a
                      href={project.github}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={`${project.title} source code`}
                      className="relative z-10 inline-flex items-center gap-1.5 text-gray-600 underline-offset-4 hover:text-black hover:underline dark:text-gray-400 dark:hover:text-white"
                    >
                      <Github size={14} />
                      Source
                    </a>
                  ))}
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
