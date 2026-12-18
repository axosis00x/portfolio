import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { redis } from "@/lib/redis";

const VISITS_KEY = "portfolio:analytics:visits";
const UNIQUE_VISITORS_KEY = "portfolio:analytics:unique-visitors";
const VISITOR_COOKIE = "portfolio_visitor";

const responseOptions = {
  headers: { "Cache-Control": "no-store, max-age=0" },
};

export async function GET() {
  try {
    const [visits, uniqueVisitors] = await Promise.all([
      redis.get<number>(VISITS_KEY),
      redis.scard(UNIQUE_VISITORS_KEY),
    ]);

    return NextResponse.json(
      { visits: visits ?? 0, uniqueVisitors },
      responseOptions,
    );
  } catch {
    return NextResponse.json(
      { error: "Unable to read analytics." },
      { ...responseOptions, status: 503 },
    );
  }
}

export async function POST() {
  try {
    const cookieStore = await cookies();
    let visitorId = cookieStore.get(VISITOR_COOKIE)?.value;
    const isNewVisitor = !visitorId;

    if (!visitorId) visitorId = crypto.randomUUID();

    const results = await Promise.all([
      redis.incr(VISITS_KEY),
      redis.sadd(UNIQUE_VISITORS_KEY, visitorId),
    ]);

    const response = NextResponse.json(
      {
        visits: results[0],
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

    return response;
  } catch {
    return NextResponse.json(
      { error: "Unable to record analytics." },
      { ...responseOptions, status: 503 },
    );
  }
}
