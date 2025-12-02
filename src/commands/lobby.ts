import { SlashCommandBuilder } from "discord.js";
import { Command } from "../types/Command";
import {
  createLobby,
  joinLobby,
  leaveLobby,
  listOpenLobbies,
} from "../services/lobbyService";

export const lobbyCommand: Command = {
  data: new SlashCommandBuilder()
    .setName("lobby")
    .setDescription("Управление лобби.")
    .addSubcommand((sub) => sub.setName("create").setDescription("Создать новое лобби."))
    .addSubcommand((sub) =>
      sub.setName("list").setDescription("Показать список открытых лобби."),
    )
    .addSubcommand((sub) =>
      sub
        .setName("join")
        .setDescription("Вступить в лобби.")
        .addIntegerOption((option) =>
          option.setName("id").setDescription("ID лобби").setRequired(true),
        ),
    )
    .addSubcommand((sub) =>
      sub
        .setName("leave")
        .setDescription("Покинуть лобби.")
        .addIntegerOption((option) =>
          option.setName("id").setDescription("ID лобби").setRequired(true),
        ),
    ),
  async execute(interaction) {
    const subcommand = interaction.options.getSubcommand();
    switch (subcommand) {
      case "create": {
        const lobby = await createLobby(interaction.user.id);
        await interaction.reply({
          content: `Лобби #${lobby.id} создано. Пригласите друзей командой /lobby join.`,
        });
        break;
      }
      case "list": {
        const lobbies = await listOpenLobbies();
        if (lobbies.length === 0) {
          await interaction.reply("Нет открытых лобби. Создайте своё через /lobby create.");
          return;
        }
        const lines = lobbies.map(
          (lobby) =>
            `#${lobby.id} — владелец <@${lobby.owner_discord_id}>, игроков: ${lobby.members.length}`,
        );
        await interaction.reply(lines.join("\n"));
        break;
      }
      case "join": {
        const lobbyId = interaction.options.getInteger("id", true);
        const lobby = await joinLobby(lobbyId, interaction.user.id);
        if (!lobby) {
          await interaction.reply("Не удалось вступить: лобби не найдено или закрыто.");
          return;
        }
        await interaction.reply(
          `Вы в лобби #${lobby.id}. Текущее количество игроков: ${lobby.members.length}.`,
        );
        break;
      }
      case "leave": {
        const lobbyId = interaction.options.getInteger("id", true);
        await leaveLobby(lobbyId, interaction.user.id);
        await interaction.reply("Вы покинули лобби (если состояли в нём).");
        break;
      }
      default:
        await interaction.reply("Неизвестная подкоманда.");
    }
  },
};


