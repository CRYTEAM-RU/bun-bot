import { Command } from "../types/Command";
import { pingCommand } from "./ping";
import { registerCommand } from "./register";
import { ratingCommand } from "./rating";
import { leaderboardCommand } from "./leaderboard";
import { lobbyCommand } from "./lobby";
import { matchCommand } from "./match";

export const commands: Command[] = [
  pingCommand,
  registerCommand,
  ratingCommand,
  leaderboardCommand,
  lobbyCommand,
  matchCommand,
];


