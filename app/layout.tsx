import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Chakra_Petch, Tiny5 } from "next/font/google";
import localFont from "next/font/local";
import { SITE_URL } from "@/lib/seo";
import SiteShell from "@/components/layout/site-shell";
import { IntroLoader } from "@/components/layout/intro-loader";
import "./globals.css";

const pixel = Tiny5({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-tiny5",
});

const openMono = localFont({
  src: [
    {
      path: "../assets/fonts/openmono-kinky-latin-400-normal.woff2",
      weight: "400",
      style: "normal",
    },
    {
      path: "../assets/fonts/openmono-kinky-latin-500-normal.woff2",
      weight: "500",
      style: "normal",
    },
    {
      path: "../assets/fonts/openmono-kinky-latin-600-normal.woff2",
      weight: "600",
      style: "normal",
    },
    {
      path: "../assets/fonts/openmono-kinky-latin-700-normal.woff2",
      weight: "700",
      style: "normal",
    },
  ],
  variable: "--font-openmono",
  fallback: ["ui-monospace", "Menlo", "Consolas", "monospace"],
  adjustFontFallback: false,
});

const chakraPetch = Chakra_Petch({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-chakra-petch",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "Subash Lama Tamang | Full-Stack Developer",
  description:
    "Portfolio of Subash Lama Tamang, a full-stack developer and UI/UX designer.",
};

const themeScript = `
  (function() {
    try {
      var saved = localStorage.getItem('theme');
      var prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      if (saved === 'dark' || (!saved && prefersDark)) {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
    } catch (e) {}
  })();
`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`h-full ${pixel.variable} ${openMono.variable} ${chakraPetch.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="min-h-full flex flex-col">
        <IntroLoader />
        <SiteShell>{children}</SiteShell>
      </body>
    </html>
  );
}
