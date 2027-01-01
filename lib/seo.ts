import type { Metadata } from "next";

export const SITE_URL = "https://subashlamatamang.com.np";
export const CV_URL = "https://cv.subashlamatamang.com.np";
export const SITE_NAME = "Subash Lama Tamang";

interface PageSeo {
  title: string;
  description: string;
  path: string;
  publishedTime?: string;
}

// nested metadata objects replace the layout's, so every page needs full ones
export const pageMetadata = ({
  title,
  description,
  path,
  publishedTime,
}: PageSeo): Metadata => {
  const fullTitle = `${title} | ${SITE_NAME}`;
  const shared = {
    title: fullTitle,
    description,
    // leaving `images` out lets a post's own opengraph-image apply
    ...(publishedTime ? {} : { images: ["/opengraph-image"] }),
  };
  return {
    title: fullTitle,
    description,
    alternates: {
      canonical: path,
      types: { "application/rss+xml": "/feed.xml" },
    },
    openGraph: {
      ...shared,
      url: path,
      siteName: SITE_NAME,
      ...(publishedTime
        ? { type: "article", publishedTime, authors: [SITE_URL] }
        : { type: "website" }),
    },
    twitter: { ...shared, card: "summary_large_image" },
  };
};
