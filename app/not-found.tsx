import SiteShell from "@/components/layout/site-shell";
import { SITE_NAME } from "@/lib/seo";

export const metadata = { title: `Page Not Found | ${SITE_NAME}` };

export default function PageNotFound() {
  return (
    <SiteShell>
      <div className="flex h-[64vh] items-center justify-center">
        <h1 className="text-xl font-medium tracking-widest text-zinc-500 dark:text-zinc-400 uppercase">
          404 <span className="mx-4 text-zinc-300 dark:text-zinc-700">|</span>{" "}
          Page Not Found
        </h1>
      </div>
    </SiteShell>
  );
}
