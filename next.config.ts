import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async headers() {
    const imagePaths = ["/:image(.*\\.(?:png|jpe?g|webp|gif|svg|ico))"];

    return imagePaths.map((source) => ({
      source,
      headers: [
        {
          key: "Cache-Control",
          value: "public, max-age=86400, stale-while-revalidate=604800",
        },
      ],
    }));
  },
  async redirects() {
    return [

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
