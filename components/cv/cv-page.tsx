import type { ReactNode } from "react";
import PrintButton from "./print-button";
import ThemeToggle from "@/components/layout/theme-toggle";
import {
  CV_EDUCATION,
  CV_LANGUAGES,
  CV_PROJECTS,
  CV_SKILLS,
  CV_STRENGTHS,
  CV_SUMMARY,
} from "@/data/cvData";

const LINKS = [
  { label: "subashlamatamang.com.np", href: "https://subashlamatamang.com.np" },
  { label: "hi@subashlamatamang.com.np", href: "mailto:hi@subashlamatamang.com.np" },
  { label: "github.com/axosis00x", href: "https://github.com/axosis00x" },
  {
    label: "linkedin.com/in/subash-lama-tamang",
    href: "https://www.linkedin.com/in/subash-lama-tamang/",
  },
];

const linkStyle =
  "underline decoration-gray-300 underline-offset-4 hover:decoration-(--accent-brand) dark:decoration-gray-600 print:no-underline";

const Section = ({ title, children }: { title: string; children: ReactNode }) => (
  <section className="mt-10 print:mt-5">
    <h2 className="mb-4 border-b border-gray-300 pb-2 font-pixel text-2xl leading-none text-black dark:border-[#323437] dark:text-[#e4e4e4] print:mb-2 print:break-after-avoid print:pb-1 print:text-lg">
      {title}
    </h2>
    {children}
  </section>
);

const Entries = ({ items }: { items: typeof CV_PROJECTS }) => (
  <ul className="flex flex-col gap-7 print:gap-3">
    {items.map(({ title, detail, period, link, points }) => (
      <li key={title} className="print:break-inside-avoid">
        <div className="flex flex-col gap-x-4 sm:flex-row sm:items-baseline sm:justify-between print:flex-row print:items-baseline print:justify-between">
          <h3 className="font-bold text-black dark:text-[#e4e4e4]">
            {link ? (
              <a href={link} className={linkStyle}>
                {title}
              </a>
            ) : (
              title
            )}
          </h3>
          <p className="shrink-0 text-gray-500 dark:text-gray-400">{period}</p>
        </div>
        <p className="text-gray-500 dark:text-gray-400">{detail}</p>
        {points && (
          <ul className="mt-2 list-disc space-y-1 pl-5 marker:text-gray-400 print:mt-1 print:space-y-0">
            {points.map((point) => (
              <li key={point}>{point}</li>
            ))}
          </ul>
        )}
      </li>
    ))}
  </ul>
);

const Pairs = ({ items }: { items: [string, string][] }) => (
  <dl className="grid gap-x-6 gap-y-2 sm:grid-cols-[11.5rem_1fr] print:grid-cols-[11.5rem_1fr] print:gap-y-0.5">
    {items.map(([term, text]) => (
      <div key={term} className="contents">
        <dt className="font-bold text-black dark:text-[#e4e4e4]">{term}</dt>
        <dd className="-mt-2 mb-1 sm:m-0 print:m-0">{text}</dd>
      </div>
    ))}
  </dl>
);

export default function CvPage() {
  return (
    <main className="mx-auto w-full max-w-2xl px-4 py-10 text-sm leading-relaxed text-gray-600 sm:py-16 dark:text-gray-400 print:max-w-none print:p-0 print:text-[9.5pt] print:leading-snug print:text-gray-800">
      <header>
        <div className="flex items-start justify-between gap-4">
          <h1 className="font-pixel text-4xl leading-none text-black sm:text-5xl dark:text-[#e4e4e4] print:text-4xl">
            Subash Lama Tamang
          </h1>
          <div className="-mt-1 -mr-2 flex shrink-0 print:hidden">
            <PrintButton />
            <ThemeToggle />
          </div>
        </div>
        <p className="mt-3 print:mt-1">Full-stack developer, Kathmandu, Nepal</p>
        <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5 print:mt-1 print:gap-y-0">
          {LINKS.map(({ label, href }) => (
            <li key={href}>
              <a href={href} className={linkStyle}>
                {label}
              </a>
            </li>
          ))}
        </ul>
      </header>

      <p className="mt-8 text-base leading-relaxed text-gray-700 dark:text-gray-300 print:mt-4 print:text-[10pt] print:leading-snug">
        {CV_SUMMARY}
      </p>

      <Section title="Projects">
        <Entries items={CV_PROJECTS} />
      </Section>
      <Section title="Education">
        <Entries items={CV_EDUCATION} />
      </Section>
      <Section title="Technical skills">
        <Pairs items={CV_SKILLS} />
      </Section>
      <Section title="Soft skills">
        <Pairs items={CV_STRENGTHS} />
      </Section>
      <Section title="Languages">
        <Pairs items={CV_LANGUAGES} />
      </Section>
      <Section title="References">
        <p>Available on request.</p>
      </Section>
    </main>
  );
}
