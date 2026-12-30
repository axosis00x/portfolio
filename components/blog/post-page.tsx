"use client";

import { useEffect } from "react";
import Link from "next/link";
import LampCord from "./lamp-cord";
import ReadingSnail from "./reading-snail";
import { readingMinutes } from "@/lib/blog";
import { useLightsOff } from "@/lib/lights";
import type { BlogPost as Post } from "@/types";

type PostLink = Pick<Post, "slug" | "title">;

const BlogPost = ({
  post,
  newer,
  older,
}: {
  post: Post;
  newer?: PostLink;
  older?: PostLink;
}) => {
  const lightsOff = useLightsOff();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <article className="max-w-2xl mx-auto py-8 sm:py-12">
      <ReadingSnail />
      <LampCord />
      <header className="mb-10">
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-balance text-black dark:text-[#e4e4e4] leading-tight">
          {post.title}
        </h1>
        <p className="mt-3 text-sm text-gray-500 dark:text-gray-400">
          {post.date}, {readingMinutes(post.content)} min read
        </p>
        {lightsOff && post.secret && (
          <p className="mt-3 -rotate-1 font-pixel text-xl leading-none text-[#8a5cf0] dark:text-[#ae81ff]">
            {post.secret}
          </p>
        )}
      </header>

      <div
        className="prose prose-gray dark:prose-invert prose-headings:font-bold prose-h2:text-xl prose-h2:mt-12 prose-h2:mb-3 prose-a:underline-offset-4 prose-a:decoration-(--accent-brand) prose-code:font-medium prose-li:marker:text-gray-500 max-w-none text-[15px] text-gray-700 dark:text-gray-300 leading-relaxed"
        dangerouslySetInnerHTML={{ __html: post.content }}
      />

      <nav
        aria-label="More writing"
        className="mt-16 flex flex-col gap-3 text-sm"
      >
        {[
          { label: "Newer", href: newer?.slug, title: newer?.title },
          { label: "Older", href: older?.slug, title: older?.title },
          { label: "Index", href: "/blogs", title: "All writing" },
        ].map(
          ({ label, href, title }) =>
            href && (
              <Link
                key={label}
                href={href}
                className="group flex items-baseline gap-4"
              >
                <span className="w-12 shrink-0 text-gray-500">{label}</span>
                <span className="text-black dark:text-[#e4e4e4] underline-offset-4 decoration-(--accent-brand) group-hover:underline">
                  {title}
                </span>
              </Link>
            ),
        )}
      </nav>
    </article>
  );
};

export default BlogPost;
