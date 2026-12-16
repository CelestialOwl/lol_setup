"use client";

import React, { useEffect, useMemo, useState } from "react";
import MatchCard from "@/components/match-history/MatchCard";
import ProfileSummaryCard from "@/components/match-history/ProfileSummaryCard";
import {
  MatchHistoryProps,
  TeamRosterEntry,
} from "@/components/match-history/types";
import {
  buildPlayerMatches,
  formatRank,
} from "@/components/match-history/utils";
import { LeagueEntry, Match, MatchHistoryData } from "@/types/riot-api";

const PAGE_SIZE = 10;

function getPlayerRank(
  ranks: Record<string, LeagueEntry> | undefined,
  puuid: string
): LeagueEntry | undefined {
  if (!ranks) return undefined;
  return ranks[puuid];
}

export default function MatchHistory({
  summonerData,
  region,
}: MatchHistoryProps) {
  const { account, summoner } = summonerData;

  const [matches, setMatches] = useState<Match[]>(summonerData.matches);
  const [ranks, setRanks] = useState<Record<string, LeagueEntry>>(
    summonerData.ranks ?? {}
  );
  const [nextOffset, setNextOffset] = useState<number>(
    summonerData.matches.length
  );
  const [hasMore, setHasMore] = useState<boolean>(
    summonerData.matches.length > 0
  );
  const [loadingMore, setLoadingMore] = useState<boolean>(false);
  const [loadMoreError, setLoadMoreError] = useState<string | null>(null);

  useEffect(() => {
    setMatches(summonerData.matches);
    setRanks(summonerData.ranks ?? {});
    setNextOffset(summonerData.matches.length);
    setHasMore(summonerData.matches.length > 0);
    setLoadingMore(false);
    setLoadMoreError(null);
  }, [summonerData]);

  const effectiveSummonerData = useMemo(
    () => ({
      ...summonerData,
      matchHistory: matches.map((m) => m.metadata.matchId),
      matches,
      ranks,
    }),
    [summonerData, matches, ranks]
  );

  const playerMatches = useMemo(
    () => buildPlayerMatches(effectiveSummonerData),
    [effectiveSummonerData]
  );
  const playerRank = getPlayerRank(ranks, account.puuid);

  const getRankLabel = (participant: TeamRosterEntry): string => {
    return formatRank(participant.initialRank);
  };

  const handleLoadMore = async () => {
    if (loadingMore || !hasMore) return;

    setLoadingMore(true);
    setLoadMoreError(null);

    try {
      const params = new URLSearchParams({
        region,
        start: String(nextOffset),
        limit: String(PAGE_SIZE),
      });
      const res = await fetch(
        `/api/summoner/${encodeURIComponent(account.puuid)}/matches?${params.toString()}`
      );
      const data = (await res.json()) as MatchHistoryData & { error?: string };

      if (!res.ok) {
        throw new Error(data.error || "Failed to load more matches");
      }

      const incoming = data.matches ?? [];
      if (incoming.length === 0) {
        setHasMore(false);
        return;
      }

      const existingIds = new Set(matches.map((m) => m.metadata.matchId));
      const uniqueIncoming = incoming.filter(
        (m) => !existingIds.has(m.metadata.matchId)
      );

      if (uniqueIncoming.length === 0) {
        setLoadMoreError(
          "Received duplicate matches — rebuild or restart the Go API server so start/limit pagination takes effect."
        );
        return;
      }

      setMatches((prev) => {
        const seen = new Set(prev.map((m) => m.metadata.matchId));
        return [
          ...prev,
          ...uniqueIncoming.filter((m) => !seen.has(m.metadata.matchId)),
        ];
      });
      if (data.ranks) {
        setRanks((prev) => ({ ...prev, ...data.ranks }));
      }
      setNextOffset((prev) => prev + incoming.length);
      if (incoming.length < PAGE_SIZE) {
        setHasMore(false);
      }
    } catch (err) {
      setLoadMoreError(
        err instanceof Error ? err.message : "Failed to load more matches"
      );
    } finally {
      setLoadingMore(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-7xl p-6">
      <ProfileSummaryCard
        account={account}
        summoner={summoner}
        playerRank={playerRank}
        playerMatches={playerMatches}
      />

      <div className="space-y-4">
        <h3 className="mb-4 text-xl font-semibold text-slate-800 dark:text-slate-100">
          Recent Matches ({matches.length})
        </h3>

        {playerMatches.map((match) => (
          <MatchCard
            key={match.matchId}
            match={match}
            getRankLabel={getRankLabel}
            region={region}
          />
        ))}
      </div>

      {matches.length > 0 && (
        <div className="mt-6 flex flex-col items-center gap-2">
          {loadMoreError && (
            <p
              role="alert"
              className="text-sm font-medium text-rose-600 dark:text-rose-400"
            >
              {loadMoreError}
            </p>
          )}

          {hasMore ? (
            <button
              type="button"
              onClick={handleLoadMore}
              disabled={loadingMore}
              aria-busy={loadingMore}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-6 py-2.5 text-sm font-semibold text-slate-700 dark:text-slate-200 shadow-sm transition-colors hover:border-blue-300 dark:hover:border-blue-700 hover:text-blue-600 dark:hover:text-blue-400 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loadingMore ? (
                <>
                  <span
                    className="h-4 w-4 animate-spin rounded-full border-2 border-slate-300 border-t-blue-600 dark:border-slate-600 dark:border-t-blue-400"
                    aria-hidden="true"
                  />
                  Loading more matches...
                </>
              ) : (
                "Load More Matches"
              )}
            </button>
          ) : (
            <p className="text-sm text-slate-500 dark:text-slate-400">
              No more matches to load
            </p>
          )}
        </div>
      )}
    </div>
  );
}
