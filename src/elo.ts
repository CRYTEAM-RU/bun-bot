import { config } from "./config";

export function calculateElo(
  ratingA: number,
  ratingB: number,
  scoreA: number,
): { newA: number; newB: number } {
  const k = config.elo.kFactor;
  const expectedA = 1 / (1 + 10 ** ((ratingB - ratingA) / 400));
  const expectedB = 1 / (1 + 10 ** ((ratingA - ratingB) / 400));

  const newA = Math.round(ratingA + k * (scoreA - expectedA));
  const scoreB = 1 - scoreA;
  const newB = Math.round(ratingB + k * (scoreB - expectedB));

  return { newA, newB };
}


