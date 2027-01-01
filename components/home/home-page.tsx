"use client";

import { useRef } from "react";
import { FileText, FolderGit2, Layers, Network, ReceiptText, Sparkles } from "lucide-react";
import { SiGithub } from "react-icons/si";
import SectionLabel from "@/components/shared/section-label";
import { BLOG_POSTS } from "@/data/blogData";
import { PROJECTS } from "@/data/projectData";
import { useHomeMotion } from "@/lib/motion";
import CvReceipt from "./cv-receipt";
import GithubContributions from "./github-contributions";
import Graph from "./graph";
import HomeAnalytics from "./home-analytics";
import Profile from "./profile";
import RecentList from "./recent-list";
import ScrollHint from "./scroll-hint";
import TechPills from "./tech-pills";

const CARD =
  "rounded-lg border border-gray-300 bg-white p-4 shadow-[3px_3px_0_0_rgba(0,0,0,0.08)] sm:p-5 dark:border-[#3a3a3c] dark:bg-[#0a0a0a] dark:shadow-[3px_3px_0_0_rgba(255,255,255,0.04)]";
const RECENT_COUNT = 3;

export default function HomePage() {
  const pageRef = useRef<HTMLDivElement>(null);
  useHomeMotion(pageRef);

  return (
    <div ref={pageRef} className="max-w-2xl mx-auto pt-8 pb-6 sm:pt-12 sm:pb-8">
      <section className="w-full flex flex-col pt-4 sm:pt-6 lg:min-h-[calc(100vh-160px)]">
        <Profile />
        <div className="mt-16 sm:mt-24">
          <ScrollHint />
        </div>
      </section>

      <section
        id="more"
        className="w-full scroll-mt-6 flex flex-col gap-5 mt-14 sm:mt-20 lg:mt-6"
      >
        <div data-reveal className="flex flex-col gap-4">
          <SectionLabel icon={<Sparkles size={12} />}>Brief</SectionLabel>
          <p
            className={`${CARD} text-sm font-semibold leading-relaxed text-gray-600 dark:text-gray-400`}
          >
            <span className="font-pixel text-lg tracking-wide text-black dark:text-white">
              axosis00x
            </span>{" "}
            is my name on the internet.{" "}
            <span className="whitespace-nowrap text-(--accent-brand) dark:text-amber-400">
              ୧(▲ᴗ▲)ノ
            </span>{" "}
            got curious about computers once and never logged off. turning
            random 3am ideas into real things is still the best feeling.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-4 items-stretch">
          <div data-reveal className="flex flex-col gap-4">
            <SectionLabel icon={<Layers size={12} />}>Tech Stack</SectionLabel>
            <div className={`${CARD} flex flex-1 flex-col justify-center`}>
              <TechPills />
            </div>
          </div>

          <div data-reveal className="flex flex-col gap-4">
            <SectionLabel icon={<SiGithub size={12} />}>
              GitHub Activity
            </SectionLabel>
            <div className="flex-1 flex flex-col">
              <GithubContributions />
            </div>
          </div>
        </div>

        {/* above what follows, so a pulled receipt hangs over it */}
        <div className="relative z-10 grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-4">
          <div data-reveal className="relative z-10 flex flex-col gap-4">
            <SectionLabel icon={<ReceiptText size={12} />}>My CV</SectionLabel>
            <div className={`${CARD} flex flex-1 flex-col sm:py-4`}>
              <CvReceipt />
            </div>
          </div>

          <div data-reveal className="flex flex-col">
            <HomeAnalytics />
          </div>
        </div>

        <div data-reveal className="flex flex-col gap-4">
          <SectionLabel icon={<Network size={12} />}>Navigation Map</SectionLabel>
          <Graph />
        </div>
      </section>

      <section className="w-full mt-10 flex flex-col gap-6 sm:gap-8">
        <RecentList
          icon={<FolderGit2 size={12} />}
          label="Selected Projects"
          items={PROJECTS.slice(0, RECENT_COUNT).map((project) => ({
            id: project.id,
            href: project.link,
            title: project.title,
            detail: project.description,
          }))}
          moreHref="/projects"
          moreLabel="View more projects"
        />
        <RecentList
          icon={<FileText size={12} />}
          label="Recent Writing"
          items={BLOG_POSTS.slice(0, RECENT_COUNT).map((post) => ({
            id: post.id,
            href: post.slug,
            title: post.title,
            detail: post.date,
          }))}
          moreHref="/blogs"
          moreLabel="See more articles"
        />
      </section>
    </div>
  );
}
