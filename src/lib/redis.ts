import Redis from "ioredis";

function createRedis() {
  const url = process.env.REDIS_URL;
  if (!url) return null;
  return new Redis(url, { maxRetriesPerRequest: 2, lazyConnect: true });
}

declare global {
  var __strpdRedis: Redis | null | undefined;
}

export function getRedis() {
  if (globalThis.__strpdRedis === undefined) {
    globalThis.__strpdRedis = createRedis();
  }
  return globalThis.__strpdRedis;
}
