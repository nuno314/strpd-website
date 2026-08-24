import { getRedis } from "@/lib/redis";

const memory = new Map<string, { count: number; resetAt: number }>();

export async function rateLimit(key: string, limit: number, windowMs: number) {
  const redis = getRedis();
  const now = Date.now();

  if (redis) {
    try {
      if (redis.status === "wait") await redis.connect();
      const bucket = `rl:${key}:${Math.floor(now / windowMs)}`;
      const count = await redis.incr(bucket);
      if (count === 1) await redis.pexpire(bucket, windowMs);
      return {
        success: count <= limit,
        remaining: Math.max(0, limit - count),
      };
    } catch {
      // fall through to memory
    }
  }

  const slot = `${key}:${Math.floor(now / windowMs)}`;
  const current = memory.get(slot);
  if (!current || current.resetAt < now) {
    memory.set(slot, { count: 1, resetAt: now + windowMs });
    return { success: true, remaining: limit - 1 };
  }
  current.count += 1;
  return {
    success: current.count <= limit,
    remaining: Math.max(0, limit - current.count),
  };
}

export function clientIp(request: Request) {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0]!.trim();
  return request.headers.get("x-real-ip") || "unknown";
}
