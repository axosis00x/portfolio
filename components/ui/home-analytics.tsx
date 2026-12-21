"use client";

import { useCallback, useEffect, useState } from "react";
import { Eye, RefreshCw } from "lucide-react";

interface Analytics {
  visits: number;
  uniqueVisitors: number;
}

export default function HomeAnalytics() {
  const [analytics, setAnalytics] = useState<Analytics | null>(null);
  const [error, setError] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const refresh = useCallback(async () => {
    setRefreshing(true);
    try {
      const response = await fetch("/api/analytics", { cache: "no-store" });
      if (!response.ok) throw new Error("Analytics unavailable");
      setAnalytics((await response.json()) as Analytics);
      setError(false);
    } catch {
      setError(true);
    } finally {
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;

    fetch("/api/analytics", { cache: "no-store" })
      .then((response) => {
        if (!response.ok) throw new Error("Analytics unavailable");
        return response.json() as Promise<Analytics>;
      })
      .then((data) => {
        if (!cancelled) setAnalytics(data);
      })
      .catch(() => {
        if (!cancelled) setError(true);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <section className="flex w-full flex-col gap-4">
      <div className="flex items-center justify-between">
        <h2 className="inline-flex items-center gap-1.5 rounded-md bg-gray-50/80 px-2.5 py-1 text-xs font-semibold text-black backdrop-blur-md dark:bg-[#1e1e1e]/60 dark:text-[#e4e4e4]">
          <Eye size={12} />
          Site Activity
        </h2>
        <button
          type="button"
          onClick={() => void refresh()}
          disabled={refreshing}
          aria-label="Refresh site activity"
          className="rounded-md p-1.5 text-gray-500 transition-colors hover:bg-gray-100 hover:text-black disabled:opacity-50 dark:text-gray-400 dark:hover:bg-[#1e1e1e] dark:hover:text-white"
        >
          <RefreshCw size={14} className={refreshing ? "animate-spin" : ""} />
        </button>
      </div>

      {error ? (
        <p role="alert" className="text-xs text-gray-500 dark:text-gray-400">
          Couldn&apos;t load site activity.
        </p>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:gap-4">
          <Metric
            label="Visits"
            value={analytics?.visits}
          />
          <Metric
            label="Unique visitors"
            value={analytics?.uniqueVisitors}
          />
        </div>
      )}
    </section>
  );
}

function Metric({
  label,
  value,
}: {
  label: string;
  value: number | undefined;
}) {
  return (
    <div className="min-w-0 rounded-lg border border-gray-300 bg-white p-2 shadow-[3px_3px_0_0_rgba(0,0,0,0.06)] dark:border-[#3a3a3c] dark:bg-[#0a0a0a] dark:shadow-[3px_3px_0_0_rgba(255,255,255,0.04)]">
      <div className="mb-1 text-[11px] text-gray-500 dark:text-gray-400">
        <span className="truncate">{label}</span>
      </div>
      {value === undefined ? (
        <p className="font-mono text-xl text-gray-400">------</p>
      ) : (
        <SevenSegmentNumber value={String(value).padStart(7, "0")} />
      )}
    </div>
  );
}

function SevenSegmentNumber({ value }: { value: string }) {
  const firstSignificantIndex = value.search(/[1-9]/);
  const actualValueStart =
    firstSignificantIndex === -1 ? value.length - 1 : firstSignificantIndex;

  return (
    <span
      role="img"
      aria-label={Number(value).toLocaleString()}
      className="flex h-6 items-center font-semibold leading-none tracking-[0.08em]"
      style={{ fontFamily: "var(--font-chakra-petch)" }}
    >
      {Array.from(value, (digit, index) => (
        <span
          key={`${index}-${digit}`}
          aria-hidden="true"
          className={
            digit === "0" && index < actualValueStart
              ? "text-gray-400 dark:text-gray-500"
              : "text-green-700 dark:text-[#39ff14]"
          }
        >
          {digit}
        </span>
      ))}
    </span>
  );
}
