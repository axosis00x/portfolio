"use client";

import { useEffect, useState } from "react";
import { Clock, MapPin } from "lucide-react";
import Avatar from "@/components/shared/avatar";

export default function Profile() {
  const [time, setTime] = useState<string>("");

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      const timeString = new Intl.DateTimeFormat("en-US", {
        timeZone: "Asia/Kathmandu",
        hour: "numeric",
        minute: "numeric",
        hour12: true,
      }).format(now);
      setTime(timeString);
    };

    updateTime();
    const interval = setInterval(updateTime, 60000);
    return () => clearInterval(interval);
  }, []);

  const nameTagline = (
    <>
      <h1
        id="profile-name"
        data-intro="line"
        className="font-pixel text-xl min-[360px]:text-2xl sm:text-4xl leading-tight text-black dark:text-[#e4e4e4]"
      >
        Subash Lama Tamang
      </h1>

      <div data-intro="line" className="flex flex-wrap items-center gap-x-2 text-xs sm:text-sm text-gray-500 dark:text-gray-400 mt-0.5">
        <span className="font-medium hover:text-black dark:hover:text-gray-200 transition-colors">
          Full-Stack
        </span>
        <span className="text-gray-300 dark:text-gray-700 select-none">•</span>
        <span className="font-medium hover:text-black dark:hover:text-gray-200 transition-colors">
          UI/UX Designer
        </span>
        <span className="text-gray-300 dark:text-gray-700 select-none">•</span>
        <span className="font-medium hover:text-black dark:hover:text-gray-200 transition-colors">
          Linux Enthusiast
        </span>
      </div>
    </>
  );

  const metaRow = (
    <div data-intro="line" className="flex flex-wrap items-center gap-4 text-xs text-gray-400 dark:text-gray-500 pt-1">
      <div className="flex items-center gap-1.5 hover:text-gray-600 dark:hover:text-gray-300 transition-colors">
        <MapPin size={12} className="shrink-0" />
        <span>Nepal</span>
      </div>

      <span className="hidden sm:inline text-gray-300 dark:text-gray-700 select-none">
        |
      </span>

      <div className="flex items-center gap-1.5 hover:text-gray-600 dark:hover:text-gray-300 transition-colors">
        <Clock size={12} className="shrink-0" />
        <span className="font-mono tabular-nums">{time}</span>
        <span className="text-[10px] text-gray-400 uppercase tracking-wider">
          (GMT+5:45)
        </span>
      </div>
    </div>
  );

  const bioParagraph = (
    <p
      data-intro="line"
      className="text-sm leading-relaxed text-gray-600 sm:text-base dark:text-gray-400"
    >
      full-stack dev from{" "}
      <strong className="font-semibold text-black dark:text-white">
        Kathmandu, Nepal
      </strong>
      . still in undergrad, already shipping. i build web apps that eat and
      interfaces that mog your favorite template. i use nixos btw.
    </p>
  );

  return (
    <div className="w-full max-w-2xl mx-auto mb-8 transition-colors duration-300">
      <div className="grid grid-cols-[auto_1fr] items-center gap-x-4 gap-y-5 sm:grid-rows-[auto_1fr] sm:items-start sm:gap-x-9 sm:gap-y-3">
        <div data-intro="line" className="sm:row-span-2">
          <Avatar className="w-[72px] sm:w-44" />
        </div>
        <div className="min-w-0">{nameTagline}</div>
        <div className="col-span-2 space-y-3 sm:col-span-1">
          {bioParagraph}
          {metaRow}
        </div>
      </div>
    </div>
  );
}
