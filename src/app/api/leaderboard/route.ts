import { createLeaderboardHandlers } from "@/lib/leaderboard-api";

export const runtime = "nodejs";
export const maxDuration = 30;
export const { GET, POST } = createLeaderboardHandlers();
