"use client";

export const dynamic = 'force-dynamic';

import ErrorDisplay, { LoadingSpinner } from "@/components/ErrorDisplay";
import LiveGame, { NoActiveGame } from "@/components/LiveGame";
import MatchHistory from "@/components/MatchHistory";
import SearchComponent from "@/components/SearchComponent";
import { LiveGameData, SummonerData } from "@/types/riot-api";
import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useRef, useState, Suspense } from "react";

type ViewMode = "match-history" | "live-game";

function SummonerProfileContent() {
  const params = useParams();
  const router = useRouter();
  const searchParams = useSearchParams();

  const regionParam = (params?.region as string) || "euw1";
  const playerTagParam = (params?.playerTag as string) || "";

  // Parse playerTag (e.g. "Khoji-777" or "Hide%20on%20bush-KR1")
  const decodedTag = decodeURIComponent(playerTagParam);
  const lastHyphen = decodedTag.lastIndexOf("-");
  let parsedGameName = decodedTag;
  let parsedTagLine =
    regionParam === "euw1"
      ? "EUW"
      : regionParam === "na1"
      ? "NA1"
      : regionParam.toUpperCase();

  if (lastHyphen !== -1) {
    parsedGameName = decodedTag.slice(0, lastHyphen);
    parsedTagLine = decodedTag.slice(lastHyphen + 1);
  }

  const tabParam = searchParams.get("tab");
  const viewMode: ViewMode = tabParam === "live" ? "live-game" : "match-history";

  const [loading, setLoading] = useState(true);
  const [loadingStep, setLoadingStep] = useState<"profile" | "matches">("profile");
  const [error, setError] = useState<string | null>(null);
  const [summonerData, setSummonerData] = useState<SummonerData | null>(null);
  const [liveGameData, setLiveGameData] = useState<LiveGameData | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  const fetchData = useCallback(async () => {
    if (!parsedGameName || !parsedTagLine) return;

    abortControllerRef.current?.abort();
    const controller = new AbortController();
    abortControllerRef.current = controller;

    setLoading(true);
    setLoadingStep("profile");
    setError(null);
    setSummonerData(null);
    setLiveGameData(null);

    try {
      const queryParams = new URLSearchParams({
        gameName: parsedGameName,
        tagLine: parsedTagLine,
        region: regionParam,
      });

      if (viewMode === "match-history") {
        // Step 1: profile lookup
        const profileRes = await fetch(`/api/summoner?${queryParams}`, {
          signal: controller.signal,
        });
        const profile = await profileRes.json();
        if (!profileRes.ok) {
          throw new Error(profile.error || "Failed to fetch summoner profile");
        }

        // Step 2: match history lookup (initial 0-10 page)
        setLoadingStep("matches");
        const matchParams = new URLSearchParams({
          region: regionParam,
          start: "0",
          limit: "10",
        });
        const matchesRes = await fetch(
          `/api/summoner/${profile.account.puuid}/matches?${matchParams}`,
          { signal: controller.signal }
        );
        const matchesJson = await matchesRes.json();
        if (!matchesRes.ok) {
          throw new Error(matchesJson.error || "Failed to fetch match history");
        }

        setSummonerData({
          account: profile.account,
          summoner: profile.summoner,
          matchHistory: (matchesJson.matches ?? []).map(
            (m: { metadata: { matchId: string } }) => m.metadata.matchId
          ),
          matches: matchesJson.matches ?? [],
          ranks: matchesJson.ranks ?? {},
        });
      } else {
        // Live game lookup
        const response = await fetch(`/api/live-game?${queryParams}`, {
          signal: controller.signal,
        });
        const data = await response.json();

        if (response.status === 404 && !data.inGame) {
          setLiveGameData(null);
        } else if (!response.ok) {
          throw new Error(data.error || "Failed to fetch live game data");
        } else {
          setLiveGameData(data);
        }
      }
    } catch (err) {
      if (err instanceof Error && err.name === "AbortError") return;
      setError(err instanceof Error ? err.message : "An unexpected error occurred");
    } finally {
      setLoading(false);
    }
  }, [parsedGameName, parsedTagLine, regionParam, viewMode]);

  useEffect(() => {
    fetchData();
    return () => {
      abortControllerRef.current?.abort();
    };
  }, [fetchData]);

  const handleRetry = () => {
    fetchData();
  };

  const handleViewModeChange = (newMode: ViewMode) => {
    const newTab = newMode === "live-game" ? "live" : "matches";
    const playerTag = `${encodeURIComponent(parsedGameName)}-${encodeURIComponent(parsedTagLine)}`;
    router.replace(`/summoner/${regionParam}/${playerTag}?tab=${newTab}`);
  };

  const loadingMessage =
    viewMode === "live-game"
      ? "Checking live game status..."
      : loadingStep === "profile"
      ? "Finding summoner..."
      : "Loading match history...";

  const playerName = `${parsedGameName}#${parsedTagLine}`;

  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-slate-950 dark:to-slate-900 py-8">
      <div className="container mx-auto px-4">
        {/* Header navigation links */}
        <div className="flex justify-between items-center mb-4 max-w-2xl mx-auto">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
          >
            ← Back to Home
          </Link>
          <Link
            href="/tracker"
            className="inline-flex items-center gap-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 px-3 py-1.5 text-sm font-medium text-slate-700 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 shadow-sm transition-colors"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-4 w-4"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z"
              />
            </svg>
            Multi-Player Tracker
          </Link>
        </div>

        {/* Search component pre-filled with current player */}
        <SearchComponent
          initialGameName={parsedGameName}
          initialTagLine={parsedTagLine}
          initialRegion={regionParam}
          loading={loading}
        />

        {/* View Mode Toggle */}
        <div className="w-full max-w-2xl mx-auto mt-4 mb-6">
          <div className="bg-white dark:bg-slate-900 rounded-lg shadow-md dark:shadow-black/30 p-1 flex">
            <button
              onClick={() => handleViewModeChange("match-history")}
              className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors ${
                viewMode === "match-history"
                  ? "bg-blue-600 text-white"
                  : "text-gray-600 dark:text-slate-400 hover:text-gray-800 dark:hover:text-slate-100 hover:bg-gray-100 dark:hover:bg-slate-800"
              }`}
            >
              📊 Match History
            </button>
            <button
              onClick={() => handleViewModeChange("live-game")}
              className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors ${
                viewMode === "live-game"
                  ? "bg-red-600 text-white"
                  : "text-gray-600 dark:text-slate-400 hover:text-gray-800 dark:hover:text-slate-100 hover:bg-gray-100 dark:hover:bg-slate-800"
              }`}
            >
              🔴 Live Game
            </button>
          </div>
        </div>

        {loading && <LoadingSpinner message={loadingMessage} />}

        {error && <ErrorDisplay error={error} onRetry={handleRetry} />}

        {viewMode === "match-history" && summonerData && !loading && !error && (
          <MatchHistory summonerData={summonerData} region={regionParam} />
        )}

        {viewMode === "live-game" && !loading && !error && (
          <>
            {liveGameData ? (
              <LiveGame liveGameData={liveGameData} />
            ) : (
              <NoActiveGame playerName={playerName} />
            )}
          </>
        )}
      </div>
    </main>
  );
}

export default function SummonerProfilePage() {
  return (
    <Suspense fallback={<LoadingSpinner message="Loading profile..." />}>
      <SummonerProfileContent />
    </Suspense>
  );
}
