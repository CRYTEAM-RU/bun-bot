import {
  Client,
  Collection,
  Events,
  GatewayIntentBits,
  MessageFlags,
  REST,
  Routes,
} from "discord.js";
import { config } from "./config";
import { commands } from "./commands";
import type { Command } from "./types/Command";
import { pool } from "./db";
import { redis } from "./cache";

if (!config.discordToken || !config.discordClientId || !config.discordGuildId) {
  console.error("Не заданы DISCORD_TOKEN, DISCORD_CLIENT_ID или DISCORD_GUILD_ID.");
  process.exit(1);
}

const client = new Client({
  intents: [GatewayIntentBits.Guilds],
});

const commandMap = new Collection<string, Command>();
for (const command of commands) {
  commandMap.set(command.data.name, command);
}

async function registerSlashCommands() {
  const rest = new REST({ version: "10" }).setToken(config.discordToken);
  const body = commands.map((command) => command.data.toJSON());
  await rest.put(
    Routes.applicationGuildCommands(config.discordClientId, config.discordGuildId),
    { body },
  );
  console.info(`Обновлены слэш-команды (${body.length}).`);
}

client.once(Events.ClientReady, async (readyClient) => {
  console.info(`Бот вошёл как ${readyClient.user.tag}`);
  try {
    await registerSlashCommands();
  } catch (err) {
    console.error("Не удалось зарегистрировать команды:", err);
  }
});

client.on(Events.InteractionCreate, async (interaction) => {
  if (!interaction.isChatInputCommand()) {
    return;
  }
  const command = commandMap.get(interaction.commandName);
  if (!command) {
    await interaction.reply({ content: "Команда недоступна.", flags: MessageFlags.Ephemeral });
    return;
  }
  try {
    await command.execute(interaction);
  } catch (error) {
    console.error(`Ошибка при выполнении команды ${interaction.commandName}`, error);
    const content = "Во время выполнения команды произошла ошибка.";
    if (interaction.replied || interaction.deferred) {
      await interaction.followUp({ content, flags: MessageFlags.Ephemeral });
    } else {
      await interaction.reply({ content, flags: MessageFlags.Ephemeral });
    }
  }
});

async function start() {
  try {
    await client.login(config.discordToken);
  } catch (error) {
    console.error("Не удалось авторизоваться в Discord:", error);
    process.exit(1);
  }
}

async function shutdown() {
  console.info("Остановка бота...");
  await client.destroy();
  await pool.end();
  try {
    if (redis.status !== "end") {
      await redis.quit();
    }
  } catch {
    redis.disconnect();
  }
  process.exit(0);
}

process.once("SIGINT", shutdown);
process.once("SIGTERM", shutdown);

start().catch((err) => {
  console.error(err);
  process.exit(1);
});


