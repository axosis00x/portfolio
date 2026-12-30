"use client";

import { memo, useEffect, useMemo, useRef, useState } from "react";
import CommitEater, { CELL_PITCH } from "./commit-eater";
import MusicBox from "./music-box";

const API_URL = "/api/github-contributions";

interface ContributionDay {
  date: string;
  count: number;
  level: 0 | 1 | 2 | 3 | 4;
}

interface ContributionsResponse {
  total: Record<string, number>;
  contributions: ContributionDay[];
}

const LEVEL_CLASSES: Record<number, string> = {
  0: "bg-gray-200 dark:bg-white/10",
  1: "bg-[#7bd88f] dark:bg-[#0e4429]",
  2: "bg-[#34b257] dark:bg-[#006d32]",
  3: "bg-[#23833f] dark:bg-[#26a641]",
  4: "bg-[#14532d] dark:bg-[#39d353]",
};

const CELL_SIZE = "h-[10px] w-[10px]";

function DayCell({ day }: { day: ContributionDay }) {
  const label = new Date(`${day.date}T00:00:00`).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  return (
    <div
      title={`${day.count} contribution${day.count === 1 ? "" : "s"} on ${label}`}
      className={`${CELL_SIZE} rounded-[2px] ${LEVEL_CLASSES[day.level]} transition-transform duration-150 ease-out hover:scale-125`}
    />
  );
}

function Legend() {
  return (
    <div className="flex items-center justify-center gap-1 text-[11px] text-gray-400 dark:text-gray-500">
      <span>Less</span>
      {[0, 1, 2, 3, 4].map((level) => (
        <div
          key={level}
          className={`${CELL_SIZE} rounded-[2px] ${LEVEL_CLASSES[level]}`}
        />
      ))}
      <span>More</span>
    </div>
  );
}

// memoised because the caption changes with every note and bite
const Grid = memo(function Grid({
  days,
  ref,
}: {
  days: ContributionDay[];
  ref: React.Ref<HTMLDivElement>;
}) {
  return (
    <div
      ref={ref}
      className="grid gap-[3px] w-max px-1"
      style={{ gridTemplateRows: "repeat(7, 10px)", gridAutoFlow: "column" }}
    >
      {days.map((day) => (
        <DayCell key={day.date} day={day} />
      ))}
    </div>
  );
});

export default function GithubContributions() {
  const [data, setData] = useState<ContributionsResponse | null>(null);
  const [error, setError] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const eatenRef = useRef(new Set<number>());
  const [strip, setStrip] = useState<HTMLDivElement | null>(null);
  const [playingWeek, setPlayingWeek] = useState<number | null>(null);
  const [eatenCount, setEatenCount] = useState(0);
  const counts = useMemo(
    () => data?.contributions.map((day) => day.count) ?? [],
    [data],
  );

  useEffect(() => {
    let cancelled = false;

    fetch(API_URL)
      .then((res) => {
        if (!res.ok) throw new Error("Failed to load contributions");
        return res.json();
      })
      .then((json: ContributionsResponse) => {
        if (!cancelled) setData(json);
      })
      .catch(() => {
        if (!cancelled) setError(true);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (data && scrollRef.current) {
      scrollRef.current.scrollLeft = scrollRef.current.scrollWidth;
    }
  }, [data]);

  if (error) {
    return (
      <div className="text-xs text-gray-400 dark:text-gray-500">
        Couldn&apos;t load GitHub activity right now.
      </div>
    );
  }

  if (!data) {
    return (
      <div
        aria-label="Loading GitHub activity"
        className="h-full min-h-[110px] w-full animate-pulse rounded-lg border border-gray-300 bg-white dark:border-[#3a3a3c] dark:bg-[#0a0a0a]"
      />
    );
  }

  const total = data.total?.lastYear ?? 0;
  const days = data.contributions;

  const showWeek = (week: number | null) => {
    setPlayingWeek(week);
    const grid = gridRef.current;
    const scroller = scrollRef.current;
    if (week === null || !grid || !scroller) return;

    scroller.scrollLeft = week * CELL_PITCH - scroller.clientWidth / 2;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    for (let index = week * 7; index < (week + 1) * 7; index++) {
      if (!days[index]?.level || eatenRef.current.has(index)) continue;
      grid.children[index].animate(
        [
          { transform: "scale(1.7)", backgroundColor: "#ae81ff" },
          { transform: "scale(1)" },
        ],
        { duration: 420, easing: "ease-out" },
      );
    }
  };

  const caption = () => {
    if (eatenCount > 0) {
      return `${(total - eatenCount).toLocaleString()} left, ${eatenCount} eaten`;
    }
    if (playingWeek !== null && days[playingWeek * 7]) {
      const date = new Date(`${days[playingWeek * 7].date}T00:00:00`);
      return `Playing ${date.toLocaleDateString("en-US", { month: "long", year: "numeric" })}`;
    }
    return null;
  };

  return (
    <div className="relative isolate h-full">
      <MusicBox
        weeks={Math.ceil(days.length / 7)}
        levelsOf={(week) =>
          days
            .slice(week * 7, week * 7 + 7)
            .map((day, row) =>
              eatenRef.current.has(week * 7 + row) ? 0 : day.level,
            )
        }
        onWeek={showWeek}
        className="absolute -top-9 right-3 hover:-translate-y-1 min-[760px]:top-6 min-[760px]:-right-9 min-[760px]:hover:translate-x-2 min-[760px]:hover:translate-y-0"
      />
      <CommitEater
        strip={strip}
        gridRef={gridRef}
        scrollRef={scrollRef}
        counts={counts}
        eatenRef={eatenRef}
        onEat={(count) => setEatenCount((current) => current + count)}
        onDone={() => setEatenCount(0)}
        className="absolute -top-6 right-24 min-[760px]:top-auto min-[760px]:-right-6 min-[760px]:bottom-7"
      />

      <div className="relative h-full flex flex-col justify-center gap-2 rounded-lg border border-gray-300 dark:border-[#3a3a3c] bg-white dark:bg-[#0a0a0a] p-4 sm:p-5 shadow-[3px_3px_0_0_rgba(0,0,0,0.08)] dark:shadow-[3px_3px_0_0_rgba(255,255,255,0.04)]">
        <p className="text-center text-sm text-gray-600 dark:text-gray-400">
          {caption() ?? (
            <>
              <span className="font-semibold text-black dark:text-[#e4e4e4]">
                {total.toLocaleString()}
              </span>{" "}
              contributions this year
            </>
          )}
        </p>

        <div
          ref={scrollRef}
          className="contributions-mask overflow-x-auto pt-1 pb-1"
        >
          <div ref={setStrip} className="relative w-max">
            <Grid ref={gridRef} days={days} />
          </div>
        </div>

        <Legend />
      </div>
    </div>
  );
}
