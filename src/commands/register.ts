import { MessageFlags, SlashCommandBuilder } from "discord.js";
import { Command } from "../types/Command";
import { getOrCreateUser } from "../services/userService";

export const registerCommand: Command = {
  data: new SlashCommandBuilder()
    .setName("register")
    .setDescription("Создать профиль игрока и узнать текущий рейтинг."),
  async execute(interaction) {
    const user = await getOrCreateUser(interaction.user.id);
    await interaction.reply({
      content: `Профиль готов. Текущий рейтинг: **${user.elo}**.`,
      flags: MessageFlags.Ephemeral,
    });
  },
};


