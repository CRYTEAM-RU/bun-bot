import { withClient } from "../db";

export interface Lobby {
  id: number;
  owner_discord_id: string;
  status: "open" | "in_game" | "closed";
}

export interface LobbyWithMembers extends Lobby {
  members: string[];
}

export async function createLobby(ownerDiscordId: string): Promise<LobbyWithMembers> {
  return withClient(async (client) => {
    const lobbyRes = await client.query(
      "INSERT INTO lobbies (owner_discord_id, status) VALUES ($1, 'open') RETURNING id, owner_discord_id, status",
      [ownerDiscordId],
    );
    const lobby = lobbyRes.rows[0] as Lobby;
    await client.query(
      "INSERT INTO lobby_members (lobby_id, discord_id) VALUES ($1, $2) ON CONFLICT DO NOTHING",
      [lobby.id, ownerDiscordId],
    );
    return {
      ...lobby,
      members: [ownerDiscordId],
    };
  });
}

export async function getLobbyById(id: number): Promise<LobbyWithMembers | null> {
  return withClient(async (client) => {
    const lobbyRes = await client.query(
      "SELECT id, owner_discord_id, status FROM lobbies WHERE id = $1",
      [id],
    );
    if (lobbyRes.rowCount === 0) {
      return null;
    }
    const lobby = lobbyRes.rows[0] as Lobby;
    const membersRes = await client.query(
      "SELECT discord_id FROM lobby_members WHERE lobby_id = $1 ORDER BY joined_at ASC",
      [id],
    );
    return {
      ...lobby,
      members: membersRes.rows.map((row: { discord_id: string }) => row.discord_id),
    };
  });
}

export async function listOpenLobbies(limit = 10): Promise<LobbyWithMembers[]> {
  return withClient(async (client) => {
    const res = await client.query(
      "SELECT id, owner_discord_id, status FROM lobbies WHERE status = 'open' ORDER BY created_at DESC LIMIT $1",
      [limit],
    );
    const lobbies = [];
    for (const row of res.rows as Lobby[]) {
      const membersRes = await client.query(
        "SELECT discord_id FROM lobby_members WHERE lobby_id = $1 ORDER BY joined_at ASC",
        [row.id],
      );
      lobbies.push({
        ...row,
        members: membersRes.rows.map((member: { discord_id: string }) => member.discord_id),
      });
    }
    return lobbies;
  });
}

export async function joinLobby(
  lobbyId: number,
  discordId: string,
): Promise<LobbyWithMembers | null> {
  return withClient(async (client) => {
    const lobby = await getLobbyById(lobbyId);
    if (!lobby || lobby.status !== "open") {
      return null;
    }
    await client.query(
      "INSERT INTO lobby_members (lobby_id, discord_id) VALUES ($1, $2) ON CONFLICT DO NOTHING",
      [lobbyId, discordId],
    );
    return getLobbyById(lobbyId);
  });
}

export async function leaveLobby(
  lobbyId: number,
  discordId: string,
): Promise<void> {
  await withClient(async (client) => {
    await client.query(
      "DELETE FROM lobby_members WHERE lobby_id = $1 AND discord_id = $2",
      [lobbyId, discordId],
    );
    const remainingRes = await client.query(
      "SELECT COUNT(*)::int AS count FROM lobby_members WHERE lobby_id = $1",
      [lobbyId],
    );
    if (remainingRes.rows[0].count === 0) {
      await client.query("DELETE FROM lobbies WHERE id = $1", [lobbyId]);
    }
  });
}

export async function updateLobbyStatus(
  lobbyId: number,
  status: Lobby["status"],
): Promise<void> {
  await withClient((client) =>
    client.query("UPDATE lobbies SET status = $1 WHERE id = $2", [status, lobbyId]),
  );
}


