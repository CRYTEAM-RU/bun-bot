import { withClient } from "../db";
import { config } from "../config";
import { safeRedisGet, safeRedisSet } from "../cache";

const USER_CACHE_TTL = 60;

export interface User {
  id: number;
  discord_id: string;
  elo: number;
}

export async function getOrCreateUser(discordId: string): Promise<User> {
  const cacheKey = `user:${discordId}`;
  const cached = await safeRedisGet(cacheKey);
  if (cached) {
    return JSON.parse(cached) as User;
  }

  const user = await withClient(async (client) => {
    const res = await client.query(
      "SELECT id, discord_id, elo FROM users WHERE discord_id = $1",
      [discordId],
    );
    if (res.rowCount > 0) {
      return res.rows[0] as User;
    }
    const insert = await client.query(
      "INSERT INTO users (discord_id, elo) VALUES ($1, $2) RETURNING id, discord_id, elo",
      [discordId, config.elo.default],
    );
    return insert.rows[0] as User;
  });

  await safeRedisSet(cacheKey, JSON.stringify(user), USER_CACHE_TTL);
  return user;
}

export async function updateUserElo(
  discordId: string,
  newElo: number,
  matchId: number,
  oldElo: number,
): Promise<void> {
  await withClient(async (client) => {
    await client.query("BEGIN");
    await client.query("UPDATE users SET elo = $1 WHERE discord_id = $2", [
      newElo,
      discordId,
    ]);
    await client.query(
      "INSERT INTO elo_history (discord_id, old_elo, new_elo, match_id) VALUES ($1, $2, $3, $4)",
      [discordId, oldElo, newElo, matchId],
    );
    await client.query("COMMIT");
  });

  const cacheKey = `user:${discordId}`;
  await safeRedisSet(
    cacheKey,
    JSON.stringify({ discord_id: discordId, elo: newElo }),
    USER_CACHE_TTL,
  );
}


