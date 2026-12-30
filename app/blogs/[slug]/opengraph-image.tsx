import { notFound } from "next/navigation";
import { BLOG_POSTS } from "@/data/blogData";
import { readingMinutes } from "@/lib/blog";
import { OG_SIZE, ogImage } from "@/lib/og";

export const alt = "Post title beside a drawing of a smiling character";
export const size = OG_SIZE;
export const contentType = "image/png";

export const generateStaticParams = () =>
  BLOG_POSTS.map((post) => ({ slug: post.slug.replace("/blogs/", "") }));

export default async function Image({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = BLOG_POSTS.find((entry) => entry.slug === `/blogs/${slug}`);
  if (!post) notFound();
  return ogImage({
    title: post.title,
    detail: `${post.date}, ${readingMinutes(post.content)} min read`,
  });
}
