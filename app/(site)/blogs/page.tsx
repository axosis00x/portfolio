import JsonLd from "@/components/shared/json-ld";
import WritingPage from "@/components/blog/writing-page";
import { BLOG_POSTS } from "@/data/blogData";
import { postDate } from "@/lib/blog";
import { SITE_URL, pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Writing",
  description:
    "Articles by Subash Lama Tamang on React, interface design, dark mode, graph visualization, state management, and frontend performance.",
  path: "/blogs",
});

export default function Page() {
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Blog",
          name: "Writing by Subash Lama Tamang",
          url: `${SITE_URL}/blogs`,
          blogPost: BLOG_POSTS.map((post) => ({
            "@type": "BlogPosting",
            headline: post.title,
            description: post.excerpt,
            url: `${SITE_URL}${post.slug}`,
            datePublished: postDate(post.date).toISOString(),
          })),
        }}
      />
      <WritingPage />
    </>
  );
}
