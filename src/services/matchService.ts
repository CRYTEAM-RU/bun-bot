import { withClient } from "../db";
import { calculateElo } from "../elo";
import { getLobbyById, updateLobbyStatus } from "./lobbyService";
import { getOrCreateUser, updateUserElo } from "./userService";

export interface Match {
  id: number;
  lobby_id: number | null;
  player1_discord_id: string;
  player2_discord_id: string;
  winner_discord_id: string;
}

export async function recordMatch(
  lobbyId: number,
  winnerDiscordId: string,
  loserDiscordId: string,
): Promise<Match | null> {
  const lobby = await getLobbyById(lobbyId);
  if (!lobby) {
    return null;
  }
  if (!lobby.members.includes(winnerDiscordId) || !lobby.members.includes(loserDiscordId)) {
    return null;
  }

  const winner = await getOrCreateUser(winnerDiscordId);
  const loser = await getOrCreateUser(loserDiscordId);
  const { newA: winnerElo, newB: loserElo } = calculateElo(
    winner.elo,
    loser.elo,
    1,
  );

  const match = await withClient(async (client) => {
    const res = await client.query(
      `INSERT INTO matches (lobby_id, player1_discord_id, player2_discord_id, winner_discord_id)
       VALUES ($1, $2, $3, $4)
       RETURNING id, lobby_id, player1_discord_id, player2_discord_id, winner_discord_id`,
      [lobbyId, winnerDiscordId, loserDiscordId, winnerDiscordId],
    );
    return res.rows[0] as Match;
  });

  await Promise.all([
    updateUserElo(winnerDiscordId, winnerElo, match.id, winner.elo),
    updateUserElo(loserDiscordId, loserElo, match.id, loser.elo),
  ]);

  await updateLobbyStatus(lobbyId, "closed");
  return match;
}


