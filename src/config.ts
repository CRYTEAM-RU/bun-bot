import "dotenv/config";

export const config = {
  discordToken: process.env.DISCORD_TOKEN ?? "",
  discordClientId: process.env.DISCORD_CLIENT_ID ?? "",
  discordGuildId: process.env.DISCORD_GUILD_ID ?? "",
  databaseUrl: process.env.DATABASE_URL ?? "",
  redisUrl: process.env.REDIS_URL ?? "redis://localhost:6379",
  elo: {
    default: Number(process.env.ELO_DEFAULT ?? 1000),
    kFactor: Number(process.env.ELO_K_FACTOR ?? 32),
  },
};

if (!config.discordToken) {
  console.warn("DISCORD_TOKEN is not set");
}


