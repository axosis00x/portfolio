import type { ReactNode } from "react";
import { ArrowUpRight } from "lucide-react";
import { FiGithub, FiGlobe, FiLinkedin, FiMail } from "react-icons/fi";
import PrintButton from "./print-button";
import ThemeToggle from "@/components/layout/theme-toggle";
import Avatar from "@/components/shared/avatar";
import {
  CV_EDUCATION,
  CV_LANGUAGES,
  CV_PROJECTS,
  CV_SKILLS,
  CV_STRENGTHS,
  CV_SUMMARY,
} from "@/data/cvData";
import { EMAIL, GITHUB_URL, LINKEDIN_URL } from "@/data/links";
import { SITE_URL } from "@/lib/seo";

const LINKS = [
  {
    name: "Portfolio",
    label: "subashlamatamang.com.np",
    href: SITE_URL,
    Icon: FiGlobe,
  },
  {
    name: "Email",
    label: EMAIL,
    href: `mailto:${EMAIL}`,
    Icon: FiMail,
  },
  {
    name: "GitHub",
    label: "github.com/axosis00x",
    href: GITHUB_URL,
    Icon: FiGithub,
  },
  {
    name: "LinkedIn",
    label: "linkedin.com/in/subash-lama-tamang",
    href: LINKEDIN_URL,
    Icon: FiLinkedin,
  },
];

const STRONG = "text-black dark:text-[#e4e4e4]";
const ROW =
  "grid gap-x-6 sm:grid-cols-[10rem_1fr] print:grid-cols-[9.5rem_1fr]";

const Section = ({ title, children }: { title: string; children: ReactNode }) => (
  <section className="mt-14 print:mt-5">
    <h2
      className={`mb-5 text-base font-bold ${STRONG} print:mb-1.5 print:break-after-avoid print:text-[11pt]`}
    >
      {title}
    </h2>
    {children}
  </section>
);

const Entries = ({ items }: { items: typeof CV_PROJECTS }) => (
  <ul className="flex flex-col gap-8 print:gap-2.5">
    {items.map(({ title, detail, period, link, points }) => (
      <li key={title} className={`${ROW} print:break-inside-avoid`}>
        <p className="whitespace-nowrap text-gray-500 dark:text-gray-400">
          {period}
        </p>
        <div>
          <h3 className={`font-bold ${STRONG}`}>
            {link ? (
              <a
                href={link}
                className="group/link inline-flex items-start gap-0.5 underline decoration-transparent underline-offset-4 transition-colors hover:decoration-(--accent-brand)"
              >
                {title}
                <ArrowUpRight
                  size={13}
                  className="mt-0.5 text-gray-500 transition-transform group-hover/link:-translate-y-0.5 group-hover/link:translate-x-0.5 print:hidden"
                />
              </a>
            ) : (
              title
            )}
          </h3>
          <p className="text-gray-500 dark:text-gray-400">{detail}</p>
          {points && (
            <ul className="mt-2.5 list-disc space-y-1.5 pl-4 marker:text-gray-400 dark:marker:text-gray-600 print:mt-0.5 print:space-y-0">
              {points.map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ul>
          )}
        </div>
      </li>
    ))}
  </ul>
);

const Pairs = ({ items }: { items: [string, string][] }) => (
  <dl className="flex flex-col gap-3 print:gap-0.5">
    {items.map(([term, text]) => (
      <div key={term} className={ROW}>
        <dt className="text-gray-500 dark:text-gray-400">{term}</dt>
        <dd className={STRONG}>{text}</dd>
      </div>
    ))}
  </dl>
);

export default function CvPage() {
  return (
    <main className="mx-auto w-full max-w-2xl px-4 py-10 text-sm leading-relaxed text-gray-600 sm:py-20 dark:text-gray-400 print:max-w-none print:p-0 print:text-[9.5pt] print:leading-snug print:text-gray-800">
      <header className="flex items-center gap-5 sm:gap-7">
        <Avatar className="h-24 w-auto shrink-0 sm:h-28 print:hidden" />
        <div className="min-w-0 flex-1">
          <h1
            className={`font-pixel text-2xl leading-none min-[400px]:text-3xl sm:text-4xl ${STRONG}`}
          >
            Subash Lama Tamang
          </h1>
          <p className="mt-2">Full-stack developer, Kathmandu</p>
          <div className="mt-2 -ml-2 flex items-center print:hidden">
            {LINKS.map(({ name, label, href, Icon }) => (
              <a
                key={name}
                href={href}
                aria-label={`${name}: ${label}`}
                className="group relative p-2 text-gray-500 transition-colors hover:text-black dark:text-gray-400 dark:hover:text-white"
              >
                <Icon size={18} />
                <span className="pointer-events-none absolute hidden sm:block top-full left-0 z-10 rounded-md bg-gray-800 px-2 py-1 text-xs whitespace-nowrap text-white opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100 dark:bg-[#1e1e1e]">
                  {label}
                </span>
              </a>
            ))}
            <span className="mx-1.5 h-4 w-px bg-gray-300 dark:bg-[#3a3a3c]" />
            <PrintButton />
            <ThemeToggle />
          </div>
          {/* icons say nothing on paper */}
          <ul className="mt-1 hidden justify-between text-[8pt] whitespace-nowrap print:flex">
            {LINKS.map(({ label, href }) => (
              <li key={href}>
                <a href={href}>{label.replace("linkedin.com/", "")}</a>
              </li>
            ))}
          </ul>
        </div>
      </header>

      <Section title="About">
        <p>{CV_SUMMARY}</p>
      </Section>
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
