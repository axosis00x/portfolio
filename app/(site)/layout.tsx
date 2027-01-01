import type { ReactNode } from "react";
import { IntroLoader } from "@/components/layout/intro-loader";
import SiteShell from "@/components/layout/site-shell";

export default function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <IntroLoader />
      <SiteShell>{children}</SiteShell>
    </>
  );
}
