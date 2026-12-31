import { createHash } from "node:crypto";
import { redis } from "@/lib/redis";

// browsers always send an origin with a post
export const isSameOrigin = (request: Request) =>
  request.headers.get("origin") === new URL(request.url).origin;

const hash = (value: string) =>
  createHash("sha256").update(value).digest("hex").slice(0, 32);

// true once `value` has been seen more than `most` times within the window.
// kept in redis, since every server instance has its own memory
export const isOverLimit = async (
  name: string,
  value: string,
  most: number,
  seconds: number,
) => {
  const key = `portfolio:limit:${name}:${hash(value)}`;
  const [, count] = await redis
    .multi()
    .set(key, 0, { ex: seconds, nx: true })
    .incr(key)
    .exec<[unknown, number]>();
  return count > most;
};

// cloudflare names the visitor, but a request straight to vercel can fake that header.
// so whoever connects has a limit too, a looser one as many visitors share a cloudflare address
export const isFlooding = async (
  request: Request,
  name: string,
  most: number,
  seconds: number,
) => {
  const connection =
    request.headers.get("x-real-ip") ??
    request.headers.get("x-forwarded-for")?.split(",")[0].trim() ??
    "unknown";
  const visitor = request.headers.get("cf-connecting-ip") ?? connection;
  const over = await Promise.all([
    isOverLimit(`${name}:visitor`, visitor, most, seconds),
    isOverLimit(`${name}:connection`, connection, most * 5, seconds),
  ]);
  return over.includes(true);
};
