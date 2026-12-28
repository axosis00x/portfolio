"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

export default function SiteAnalytics() {
  const pathname = usePathname();
  const lastTrackedPath = useRef<string | null>(null);

  useEffect(() => {
    if (!pathname || lastTrackedPath.current === pathname) return;
    lastTrackedPath.current = pathname;

    void fetch("/api/analytics", { method: "POST", keepalive: true }).catch(
      () => {},
    );
  }, [pathname]);

  return null;
}
