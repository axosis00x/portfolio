"use client";

import { Printer } from "lucide-react";

export default function PrintButton() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      aria-label="Print or save as PDF"
      title="Print or save as PDF"
      className="cursor-pointer p-2 text-gray-800 dark:text-[#e4e4e4]"
    >
      <Printer size={20} />
    </button>
  );
}
