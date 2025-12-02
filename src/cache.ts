import Redis from "ioredis";
import { config } from "./config";

export const redis = new Redis(config.redisUrl, {
  lazyConnect: true,
});

redis.on("error", (err) => {
  console.warn("Redis недоступен:", err?.message ?? "unknown error");
});

export async function safeRedisGet(key: string): Promise<string | null> {
  try {
    if (!redis.status || redis.status === "end") {
      await redis.connect();
    }
    return await redis.get(key);
  } catch {
    return null;
  }
}

export async function safeRedisSet(
  key: string,
  value: string,
  ttlSeconds?: number,
): Promise<void> {
  try {
    if (!redis.status || redis.status === "end") {
      await redis.connect();
    }
    if (ttlSeconds) {
      await redis.set(key, value, "EX", ttlSeconds);
    } else {
      await redis.set(key, value);
    }
  } catch {
    // swallow errors for resilience
  }
}


