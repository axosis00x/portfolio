import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { isFlooding, isSameOrigin } from "@/lib/guard";
import { redis } from "@/lib/redis";

const VISITS_KEY = "portfolio:analytics:visits";
const UNIQUE_VISITORS_KEY = "portfolio:analytics:unique-visitors";
const VISITOR_COOKIE = "portfolio_visitor";
const SESSION_VISIT_COOKIE = "portfolio_session_visit";
const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;
const NEW_VISITS_PER_HOUR = 30;
const CRAWLER_USER_AGENT = /(bot|crawler|spider|headless|preview|fetcher|scanner)/i;

const responseOptions = {
  headers: { "Cache-Control": "no-store, max-age=0" },
};

// the reason goes to the log only
const unavailable = (error: unknown) => {
  console.error(
    "[analytics] Redis failed:",
    error instanceof Error ? error.message : "unknown error",
  );
  return NextResponse.json(
    { error: "Analytics are unavailable." },
    { ...responseOptions, status: 503 },
  );
};

const readCounts = async () => {
  const [visits, uniqueVisitors] = await Promise.all([
    redis.get<number>(VISITS_KEY),
    redis.scard(UNIQUE_VISITORS_KEY),
  ]);
  return { visits: visits ?? 0, uniqueVisitors };
};

export async function GET() {
  try {
    return NextResponse.json(await readCounts(), responseOptions);
  } catch (error) {
    return unavailable(error);
  }
}

export async function POST(request: Request) {
  const userAgent = request.headers.get("user-agent") ?? "";
  if (!userAgent || CRAWLER_USER_AGENT.test(userAgent)) {
    return new Response(null, {
      status: 204,
      headers: responseOptions.headers,
    });
  }

  if (!isSameOrigin(request)) {
    return NextResponse.json(
      { error: "Invalid request origin." },
      { ...responseOptions, status: 403 },
    );
  }

  try {
    const cookieStore = await cookies();
    const savedId = cookieStore.get(VISITOR_COOKIE)?.value;
    const isNewVisitor = !savedId || !UUID.test(savedId);
    const visitorId = isNewVisitor ? crypto.randomUUID() : savedId;
    const isNewSessionVisit = !cookieStore.has(SESSION_VISIT_COOKIE);

    // dropping the cookies must not be a way to run up the counts
    if (
      (isNewVisitor || isNewSessionVisit) &&
      (await isFlooding(request, "visit", NEW_VISITS_PER_HOUR, 60 * 60))
    ) {
      return NextResponse.json(await readCounts(), responseOptions);
    }

    await Promise.all([
      isNewSessionVisit && redis.incr(VISITS_KEY),
      // a made-up id in the cookie never gets stored
      isNewVisitor && redis.sadd(UNIQUE_VISITORS_KEY, visitorId),
    ]);

    const response = NextResponse.json(await readCounts(), responseOptions);

    if (isNewVisitor) {
      response.cookies.set(VISITOR_COOKIE, visitorId, {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        path: "/",
        maxAge: 60 * 60 * 24 * 365,
      });
    }

    if (isNewSessionVisit) {
      response.cookies.set(SESSION_VISIT_COOKIE, "1", {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        path: "/",
      });
    }

    return response;
  } catch (error) {
    return unavailable(error);
  }
}
