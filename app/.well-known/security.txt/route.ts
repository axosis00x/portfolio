import { SITE_URL } from "@/lib/seo";

export const dynamic = "force-static";

// the date must be under a year away, so every deploy moves it on
const EXPIRES_IN_MS = 360 * 24 * 60 * 60 * 1000;

export function GET() {
  return new Response(
    `Contact: mailto:hi@subashlamatamang.com.np
Expires: ${new Date(Date.now() + EXPIRES_IN_MS).toISOString()}
Preferred-Languages: en, ne
Canonical: ${SITE_URL}/.well-known/security.txt
`,
    { headers: { "Content-Type": "text/plain; charset=utf-8" } },
  );
}
