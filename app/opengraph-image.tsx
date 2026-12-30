import { OG_SIZE, ogImage } from "@/lib/og";
import { SITE_NAME } from "@/lib/seo";

export const alt = `${SITE_NAME}, full-stack developer`;
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return ogImage({
    title: SITE_NAME,
    detail: "Full-stack developer, UI/UX designer",
    pixelTitle: true,
  });
}
