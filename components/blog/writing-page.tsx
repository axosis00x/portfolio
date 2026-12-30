"use client";

import Link from "next/link";
import LampCord from "./lamp-cord";
import RollingText from "@/components/shared/rolling-text";
import { BLOG_POSTS } from "@/data/blogData";
import { readingMinutes } from "@/lib/blog";
import { useLightsOff } from "@/lib/lights";

const Blog = () => {
  const lightsOff = useLightsOff();

  const years: { year: string; posts: typeof BLOG_POSTS }[] = [];
  for (const post of BLOG_POSTS) {
    const year = post.date.split(", ")[1];
    const current = years.at(-1);
    if (current?.year === year) current.posts.push(post);
    else years.push({ year, posts: [post] });
  }

  return (
    <div className="max-w-2xl mx-auto py-8 sm:py-12">
      <LampCord />
      <h1 className="font-pixel text-4xl leading-none text-black dark:text-[#e4e4e4] mb-2">
        <RollingText text="Writing" />
      </h1>
      <p className="text-sm leading-relaxed text-gray-600 dark:text-gray-400">
        My thoughts, experiences and adventure.
      </p>

      {years.map(({ year, posts }) => (
        <section key={year} className="mt-12">
          <h2 className="font-pixel text-2xl leading-none text-gray-500 mb-6">
            {year}
          </h2>
          <ul className="flex flex-col gap-8">
            {posts.map((post) => (
              <li key={post.id}>
                <Link href={post.slug} className="group block">
                  <div className="flex items-baseline gap-3">
                    <h3 className="font-semibold text-black dark:text-[#e4e4e4] underline-offset-4 decoration-(--accent-brand) group-hover:underline">
                      {post.title}
                    </h3>
                    <span
                      className="leader hidden sm:block text-gray-300 dark:text-gray-700"
                      aria-hidden="true"
                    />
                    <span className="hidden sm:block shrink-0 text-sm text-gray-500 dark:text-gray-400">
                      {post.date.split(", ")[0]}
                    </span>
                  </div>
                  <p className="mt-1.5 max-w-[34rem] text-sm leading-relaxed text-gray-600 dark:text-gray-400">
                    {post.excerpt}
                  </p>
                  <p className="mt-1.5 text-xs text-gray-500">
                    <span className="sm:hidden">
                      {post.date.split(", ")[0]},{" "}
                    </span>
                    {readingMinutes(post.content)} min read
                  </p>
                  {lightsOff && post.secret && (
                    <p className="mt-1 -rotate-1 font-pixel text-xl leading-none text-[#8a5cf0] dark:text-[#ae81ff]">
                      {post.secret}
                    </p>
                  )}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}

      <p className="mt-14 text-sm">
        <a
          href="/feed.xml"
          className="text-gray-500 underline-offset-4 decoration-(--accent-brand) hover:text-black hover:underline dark:text-gray-400 dark:hover:text-white"
        >
          RSS feed
        </a>
      </p>
    </div>
  );
};

export default Blog;
