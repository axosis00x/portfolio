import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import {
  CHARACTER_EYES,
  CHARACTER_PARTS,
  CHARACTER_SMILE,
  CHARACTER_VIEWBOX,
} from "@/lib/character";
import { SITE_NAME, SITE_URL } from "@/lib/seo";

export const OG_SIZE = { width: 1200, height: 630 };

// next/og can't read woff2, so assets/fonts/og holds ttf copies
const font = (file: string) =>
  readFile(join(process.cwd(), "assets/fonts/og", file));

export const ogImage = async ({
  title,
  detail,
  pixelTitle = false,
}: {
  title: string;
  detail: string;
  pixelTitle?: boolean;
}) => {
  const [regular, bold, pixel] = await Promise.all([
    font("openmono-400.ttf"),
    font("openmono-700.ttf"),
    font("tiny5.ttf"),
  ]);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          padding: "72px 80px",
          backgroundColor: "#080808",
          color: "#eeeeee",
          fontFamily: "OpenMono",
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            width: 690,
            height: "100%",
          }}
        >
          <div style={{ display: "flex", fontSize: 28, color: "#949494" }}>
            {new URL(SITE_URL).host}
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div
              style={{
                display: "flex",
                fontFamily: pixelTitle ? "Tiny5" : "OpenMono",
                fontWeight: pixelTitle ? 400 : 700,
                fontSize: pixelTitle ? 96 : 60,
                lineHeight: pixelTitle ? 1 : 1.2,
              }}
            >
              {title}
            </div>
            <div
              style={{
                display: "flex",
                marginTop: 28,
                fontSize: 28,
                color: "#bdbdbd",
              }}
            >
              {detail}
            </div>
          </div>
          <div
            style={{
              display: "flex",
              fontFamily: "Tiny5",
              fontSize: 36,
              color: "#ae81ff",
            }}
          >
            {pixelTitle ? "axosis00x" : SITE_NAME}
          </div>
        </div>
        <svg width="300" height="400" viewBox={CHARACTER_VIEWBOX}>
          {CHARACTER_PARTS.map((part) => (
            <g key={part}>
              <path
                d={part}
                fill="none"
                stroke="#080808"
                strokeWidth="18"
                strokeLinejoin="round"
              />
              <path d={part} fill="#ffffff" />
            </g>
          ))}
          <path
            d={CHARACTER_SMILE}
            fill="none"
            stroke="#080808"
            strokeWidth="20"
            strokeLinecap="round"
          />
          {CHARACTER_EYES.map((eye) => (
            <circle key={eye.cx} {...eye} r="11" fill="#080808" />
          ))}
        </svg>
      </div>
    ),
    {
      ...OG_SIZE,
      fonts: [
        { name: "OpenMono", data: regular, weight: 400 },
        { name: "OpenMono", data: bold, weight: 700 },
        { name: "Tiny5", data: pixel, weight: 400 },
      ],
    },
  );
};
