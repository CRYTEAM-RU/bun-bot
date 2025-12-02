import { MessageFlags, SlashCommandBuilder } from "discord.js";
import { Command } from "../types/Command";

export const pingCommand: Command = {
  data: new SlashCommandBuilder().setName("ping").setDescription("Проверить отклик бота."),
  async execute(interaction) {
    const now = Date.now();
    await interaction.reply({
      content: `Pong! shard latency ${interaction.client.ws.ping}ms, round-trip ${
        Date.now() - now
      }ms.`,
      flags: MessageFlags.Ephemeral,
    });
  },
};


