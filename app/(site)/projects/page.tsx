import JsonLd from "@/components/shared/json-ld";
import ProjectsPage from "@/components/projects/projects-page";
import { PROJECTS } from "@/data/projectData";
import { SITE_URL, pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Projects",
  description:
    "Selected web development projects by Subash Lama Tamang, including React, Next.js, TypeScript, UI, and interactive portfolio work.",
  path: "/projects",
});

export default function Page() {
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          name: "Projects by Subash Lama Tamang",
          url: `${SITE_URL}/projects`,
          hasPart: PROJECTS.map((project) => ({
            "@type": "CreativeWork",
            name: project.title,
            description: project.description,
            url: new URL(project.link, SITE_URL).href,
            keywords: project.tech,
          })),
        }}
      />
      <ProjectsPage />
    </>
  );
}
