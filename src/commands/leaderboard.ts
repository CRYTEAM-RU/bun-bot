import { SlashCommandBuilder } from "discord.js";
import { Command } from "../types/Command";
import { getTopPlayers } from "../services/leaderboardService";

export const leaderboardCommand: Command = {
  data: new SlashCommandBuilder()
    .setName("leaderboard")
    .setDescription("Показать ТОП игроков по Elo."),
  async execute(interaction) {
    const players = await getTopPlayers();
    if (players.length === 0) {
      await interaction.reply("Рейтинг пуст. Начните с команды /register.");
      return;
    }

    const lines = players.map(
      (player, index) => `#${index + 1} <@${player.discord_id}> — **${player.elo}**`,
    );
    await interaction.reply(lines.join("\n"));
  },
};


