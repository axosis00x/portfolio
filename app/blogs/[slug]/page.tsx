import { notFound } from "next/navigation";
import JsonLd from "@/components/shared/json-ld";
import PostPage from "@/components/blog/post-page";
import { BLOG_POSTS } from "@/data/blogData";
import { postDate } from "@/lib/blog";
import { SITE_NAME, SITE_URL, pageMetadata } from "@/lib/seo";

type Props = { params: Promise<{ slug: string }> };

// unknown slugs become a real 404
export const dynamicParams = false;

export const generateStaticParams = () =>
  BLOG_POSTS.map((post) => ({ slug: post.slug.replace("/blogs/", "") }));

const findIndex = async (params: Props["params"]) => {
  const { slug } = await params;
  const index = BLOG_POSTS.findIndex((post) => post.slug === `/blogs/${slug}`);
  if (index === -1) notFound();
  return index;
};

export async function generateMetadata({ params }: Props) {
  const post = BLOG_POSTS[await findIndex(params)];
  return pageMetadata({
    title: post.title,
    description: post.excerpt,
    path: post.slug,
    publishedTime: postDate(post.date).toISOString(),
  });
}

export default async function Page({ params }: Props) {
  const index = await findIndex(params);
  const post = BLOG_POSTS[index];
  const url = `${SITE_URL}${post.slug}`;
  // posts are listed newest first
  const newer = BLOG_POSTS[index - 1];
  const older = BLOG_POSTS[index + 1];

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BlogPosting",
          headline: post.title,
          description: post.excerpt,
          datePublished: postDate(post.date).toISOString(),
          image: `${url}/opengraph-image`,
          author: { "@type": "Person", name: SITE_NAME, url: SITE_URL },
          mainEntityOfPage: url,
        }}
      />
      <PostPage
        post={post}
        newer={newer && { slug: newer.slug, title: newer.title }}
        older={older && { slug: older.slug, title: older.title }}
      />
    </>
  );
}
