import { SlashCommandBuilder, User } from "discord.js";
import { Command } from "../types/Command";
import { getOrCreateUser } from "../services/userService";

export const ratingCommand: Command = {
  data: new SlashCommandBuilder()
    .setName("rating")
    .setDescription("Показать рейтинг игрока.")
    .addUserOption((option) =>
      option.setName("target").setDescription("Игрок, рейтинг которого нужно показать."),
    ),
  async execute(interaction) {
    const target = (interaction.options.getUser("target") as User | null) ?? interaction.user;
    const user = await getOrCreateUser(target.id);
    await interaction.reply({
      content: `${target.username}: **${user.elo}** Elo.`,
    });
  },
};


