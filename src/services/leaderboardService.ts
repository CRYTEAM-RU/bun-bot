import { withClient } from "../db";
import { safeRedisGet, safeRedisSet } from "../cache";

export interface LeaderboardEntry {
  discord_id: string;
  elo: number;
}

const CACHE_KEY = "leaderboard:top10";
const CACHE_TTL = 30;

export async function getTopPlayers(limit = 10): Promise<LeaderboardEntry[]> {
  const cached = await safeRedisGet(CACHE_KEY);
  if (cached) {
    return JSON.parse(cached) as LeaderboardEntry[];
  }

  const rows = await withClient(async (client) => {
    const res = await client.query(
      "SELECT discord_id, elo FROM users ORDER BY elo DESC LIMIT $1",
      [limit],
    );
    return res.rows as LeaderboardEntry[];
  });

  await safeRedisSet(CACHE_KEY, JSON.stringify(rows), CACHE_TTL);
  return rows;
}


