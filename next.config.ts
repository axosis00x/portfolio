import type { NextConfig } from "next";
import { CV_URL, SITE_URL } from "./lib/seo";

const isDev = process.env.NODE_ENV === "development";

// pages are prebuilt, so scripts can't carry a nonce and inline ones must be allowed
const contentSecurityPolicy = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval'${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self' data:",
  `connect-src 'self'${isDev ? " ws: wss:" : ""}`,
  "worker-src 'self' blob:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: contentSecurityPolicy },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()",
  },
];

const onCvHost = [{ type: "host" as const, value: new URL(CV_URL).host }];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async headers() {
    const imagePaths = ["/:image(.*\\.(?:png|jpe?g|webp|gif|svg|ico))"];

    const images = imagePaths.map((source) => ({
      source,
      headers: [
        {
          key: "Cache-Control",
          value: "public, max-age=86400, stale-while-revalidate=604800",
        },
      ],
    }));
    return [{ source: "/:path*", headers: securityHeaders }, ...images];
  },
  // the cv subdomain is this same project, showing /cv as its home page
  async rewrites() {
    return {
      beforeFiles: [{ source: "/", has: onCvHost, destination: "/cv" }],
      afterFiles: [],
      fallback: [],
    };
  },
  async redirects() {
    return [
      {
        source: "/cv",
        has: [{ type: "host", value: "(?:.+\\.)?subashlamatamang\\.com\\.np" }],
        destination: CV_URL,
        permanent: false,
      },
      // any other page on the subdomain belongs to the main site. files have a dot
      {
        source: "/:path((?!_next|api|opengraph-image)[^.]+)",
        has: onCvHost,
        destination: `${SITE_URL}/:path`,
        permanent: false,
      },
      {
        source: "/install",
        destination:
          "https://raw.githubusercontent.com/axosis00x/nyxcraft/main/scripts/bootstrap.sh",
        permanent: false,
      },
    ];
  },
};

export default nextConfig;
