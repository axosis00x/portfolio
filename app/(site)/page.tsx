import { GITHUB_URL, INSTAGRAM_URL, LINKEDIN_URL } from "@/data/links";
import JsonLd from "@/components/shared/json-ld";
import HomePage from "@/components/home/home-page";
import { SITE_NAME, SITE_URL, pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Full-Stack Developer Portfolio",
  description:
    "Portfolio of Subash Lama Tamang, a full-stack developer and UI/UX designer building React, Next.js, and TypeScript web experiences.",
  path: "/",
});

export default function Page() {
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Person",
          name: SITE_NAME,
          url: SITE_URL,
          jobTitle: "Full-Stack Developer",
          knowsAbout: [
            "React",
            "Next.js",
            "TypeScript",
            "UI/UX Design",
            "Frontend Development",
          ],
          sameAs: [
            GITHUB_URL,
            LINKEDIN_URL,
            INSTAGRAM_URL,
            "https://facebook.com/axosis00x",
          ],
        }}
      />
      <HomePage />
    </>
  );
}
