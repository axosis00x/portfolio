import type { MetadataRoute } from "next";
import { BLOG_POSTS } from "@/data/blogData";
import { postDate } from "@/lib/blog";
import { SITE_URL } from "@/lib/seo";

export default function sitemap(): MetadataRoute.Sitemap {
  const newest = Math.max(
    ...BLOG_POSTS.map((post) => postDate(post.date).getTime()),
  );
  return [
    { url: SITE_URL, changeFrequency: "monthly", priority: 1 },
    { url: `${SITE_URL}/projects`, changeFrequency: "monthly", priority: 0.9 },
    { url: `${SITE_URL}/projects/lily`, changeFrequency: "yearly", priority: 0.7 },
    {
      url: `${SITE_URL}/blogs`,
      lastModified: new Date(newest),
      changeFrequency: "monthly",
      priority: 0.8,
    },
    { url: `${SITE_URL}/contact`, changeFrequency: "yearly", priority: 0.7 },
    ...BLOG_POSTS.map((post) => ({
      url: `${SITE_URL}${post.slug}`,
      lastModified: postDate(post.date),
      changeFrequency: "yearly" as const,
      priority: 0.6,
    })),
  ];
}
