"use client";

import { useEffect } from "react";

export default function ErrorPage({
  error,
  retry,
}: {
  error: Error & { digest?: string };
  retry: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="flex min-h-[50vh] flex-col items-center justify-center px-4 text-center">
      <h1 className="mb-2 text-xl font-semibold text-black dark:text-[#e4e4e4]">
        Something went wrong
      </h1>
      <p className="mb-5 text-sm text-gray-600 dark:text-gray-400">
        Please try again.
      </p>
      <button
        type="button"
        onClick={retry}
        className="rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-black transition-colors hover:bg-gray-100 dark:border-[#3a3a3c] dark:bg-[#0a0a0a] dark:text-[#e4e4e4] dark:hover:bg-[#1e1e1e]"
      >
        Try again
      </button>
    </main>
  );
}
