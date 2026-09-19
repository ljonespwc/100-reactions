import { Suspense } from "react";
import Collection from "@/components/collection";
export default function LeaderboardPage() { return <Suspense fallback={<p className="collection-loading">Opening the leaderboard…</p>}><Collection mode="leaderboard" /></Suspense>; }
