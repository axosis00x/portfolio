import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { redis } from "@/lib/redis";

const VISITS_KEY = "portfolio:analytics:visits";
const UNIQUE_VISITORS_KEY = "portfolio:analytics:unique-visitors";
const VISITOR_COOKIE = "portfolio_visitor";
const SESSION_VISIT_COOKIE = "portfolio_session_visit";
const CRAWLER_USER_AGENT = /(bot|crawler|spider|headless|preview|fetcher|scanner)/i;

const responseOptions = {
  headers: { "Cache-Control": "no-store, max-age=0" },
};

function missingRedisVariables() {
  return ["UPSTASH_REDIS_REST_URL", "UPSTASH_REDIS_REST_TOKEN"].filter(
    (name) => !process.env[name],
  );
}

function safeErrorMessage(error: unknown) {
  if (!(error instanceof Error)) return "Unknown Redis error.";

  return error.message
    .replace(/https?:\/\/[^\s"'`]+/g, "[Redis URL]")
    .replace(/(authorization|token|bearer)\s*[:=]?\s*[^\s,;]+/gi, "$1=[redacted]");
}

export async function GET() {
  const missing = missingRedisVariables();
  if (missing.length > 0) {
    return NextResponse.json(
      { error: "Redis environment variables are missing.", missing },
      { ...responseOptions, status: 503 },
    );
  }

  try {
    const [visits, uniqueVisitors] = await Promise.all([
      redis.get<number>(VISITS_KEY),
      redis.scard(UNIQUE_VISITORS_KEY),
    ]);

    return NextResponse.json(
      { visits: visits ?? 0, uniqueVisitors },
      responseOptions,
    );
  } catch (error) {
    const detail = safeErrorMessage(error);
    console.error("[analytics] Redis read failed:", detail);
    return NextResponse.json(
      { error: "Unable to read analytics.", detail },
      { ...responseOptions, status: 503 },
    );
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

  const missing = missingRedisVariables();
  if (missing.length > 0) {
    return NextResponse.json(
      { error: "Redis environment variables are missing.", missing },
      { ...responseOptions, status: 503 },
    );
  }

  try {
    const cookieStore = await cookies();
    let visitorId = cookieStore.get(VISITOR_COOKIE)?.value;
    const isNewVisitor = !visitorId;
    const isNewSessionVisit = !cookieStore.has(SESSION_VISIT_COOKIE);

    if (!visitorId) visitorId = crypto.randomUUID();

    const results = await Promise.all([
      isNewSessionVisit ? redis.incr(VISITS_KEY) : redis.get<number>(VISITS_KEY),
      redis.sadd(UNIQUE_VISITORS_KEY, visitorId),
    ]);

    const response = NextResponse.json(
      {
        visits: results[0] ?? 0,
        uniqueVisitors: await redis.scard(UNIQUE_VISITORS_KEY),
      },
      responseOptions,
    );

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
    const detail = safeErrorMessage(error);
    console.error("[analytics] Redis write failed:", detail);
    return NextResponse.json(
      { error: "Unable to record analytics.", detail },
      { ...responseOptions, status: 503 },
    );
  }
}
