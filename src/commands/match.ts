import { SlashCommandBuilder } from "discord.js";
import { Command } from "../types/Command";
import { recordMatch } from "../services/matchService";

export const matchCommand: Command = {
  data: new SlashCommandBuilder()
    .setName("match")
    .setDescription("Фиксация результата игры.")
    .addSubcommand((sub) =>
      sub
        .setName("report")
        .setDescription("Записать победителя и обновить рейтинг.")
        .addIntegerOption((option) =>
          option.setName("lobby_id").setDescription("ID лобби").setRequired(true),
        )
        .addUserOption((option) =>
          option.setName("winner").setDescription("Победитель матча").setRequired(true),
        )
        .addUserOption((option) =>
          option.setName("loser").setDescription("Проигравший матча").setRequired(true),
        ),
    ),
  async execute(interaction) {
    const sub = interaction.options.getSubcommand();
    if (sub !== "report") {
      await interaction.reply("Неизвестная подкоманда.");
      return;
    }

    const lobbyId = interaction.options.getInteger("lobby_id", true);
    const winner = interaction.options.getUser("winner", true);
    const loser = interaction.options.getUser("loser", true);

    if (winner.id === loser.id) {
      await interaction.reply("Нельзя указать одного и того же игрока дважды.");
      return;
    }

    const match = await recordMatch(lobbyId, winner.id, loser.id);
    if (!match) {
      await interaction.reply(
        "Не удалось записать матч. Проверьте ID лобби и состав участников.",
      );
      return;
    }

    await interaction.reply(
      `Матч #${match.id} записан. Победитель: <@${winner.id}>. Рейтинг пересчитан.`,
    );
  },
};


