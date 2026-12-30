import type { ReactNode } from "react";

export default function SectionLabel({
  icon,
  children,
}: {
  icon: ReactNode;
  children: ReactNode;
}) {
  return (
    <h2 className="inline-flex items-center gap-1.5 self-start rounded-md bg-gray-200 px-2.5 py-1 text-xs font-semibold text-black dark:bg-[#1e1e1e]/60 dark:text-[#e4e4e4]">
      {icon}
      {children}
    </h2>
  );
}
