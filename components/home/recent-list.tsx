"use client";

import { type ReactNode, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import SectionLabel from "@/components/shared/section-label";

interface RecentItem {
  id: string;
  href: string;
  title: string;
  detail: string;
}

const HIDDEN = { top: 0, left: 0, width: 0, height: 0, opacity: 0 };

export default function RecentList({
  icon,
  label,
  items,
  external = false,
  moreHref,
  moreLabel,
}: {
  icon: ReactNode;
  label: string;
  items: RecentItem[];
  external?: boolean;
  moreHref: string;
  moreLabel: string;
}) {
  const [highlight, setHighlight] = useState(HIDDEN);

  return (
    <div data-reveal className="flex flex-col gap-3 sm:gap-4">
      <SectionLabel icon={icon}>{label}</SectionLabel>
      <div
        onMouseLeave={() =>
          setHighlight((current) => ({ ...current, opacity: 0 }))
        }
        className="relative grid grid-cols-1 gap-2"
      >
        <div
          className="absolute z-0 rounded-lg bg-white shadow-sm transition-all delay-32 duration-300 ease-in-out dark:bg-[#1e1e1e] dark:shadow-none"
          style={highlight}
          aria-hidden="true"
        />
        {items.map((item) => (
          <Link
            key={item.id}
            href={item.href}
            {...(external ? { target: "_blank", rel: "noreferrer" } : {})}
            onMouseEnter={({ currentTarget: row }) =>
              setHighlight({
                top: row.offsetTop,
                left: row.offsetLeft,
                width: row.offsetWidth,
                height: row.offsetHeight,
                opacity: 1,
              })
            }
            className="group relative z-10 flex w-full min-w-0 flex-col gap-0.5 rounded-lg p-2.5 sm:w-fit sm:max-w-full sm:p-3"
          >
            <span className="line-clamp-2 text-sm font-medium text-black transition-colors dark:text-gray-200 dark:group-hover:text-white">
              {item.title}
            </span>
            <span className="line-clamp-2 text-xs text-gray-500 sm:text-sm dark:text-gray-400">
              {item.detail}
            </span>
          </Link>
        ))}
      </div>
      <Link
        href={moreHref}
        className="group ml-2.5 inline-flex items-center gap-1 self-start text-xs font-medium text-gray-500 transition-colors hover:text-black sm:ml-3 dark:text-gray-400 dark:hover:text-white"
      >
        {moreLabel}
        <ArrowRight
          size={12}
          className="transition-transform group-hover:translate-x-0.5"
        />
      </Link>
    </div>
  );
}
