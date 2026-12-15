"use client";

import React from "react";
import { Account, LeagueEntry, Summoner } from "@/types/riot-api";
import { PlayerMatchCard } from "./types";

function getProfileIconUrl(profileIconId: number) {
  return `/dragontail/16.11.1/img/profileicon/${profileIconId}.png`;
}

function getRankIconUrl(tier: string) {
  return `https://raw.communitydragon.org/latest/plugins/rcp-fe-lol-static-assets/global/default/images/ranked-mini-crests/${tier.toLowerCase()}.svg`;
}

interface ProfileSummaryCardProps {
  account: Account;
  summoner: Summoner;
  playerRank?: LeagueEntry;
  playerMatches: PlayerMatchCard[];
}

export default function ProfileSummaryCard({
  account,
  summoner,
  playerRank,
  playerMatches,
}: ProfileSummaryCardProps) {
  const getStreak = () => {
    if (playerMatches.length === 0) return { type: "none" as const, count: 0 };
    const firstResult = playerMatches[0].win;
    let count = 0;
    for (const match of playerMatches) {
      if (match.win === firstResult) count++;
      else break;
    }
    if (count < 2) return { type: "none" as const, count: 0 };
    return { type: firstResult ? ("win" as const) : ("loss" as const), count };
  };

  const streak = getStreak();
  const wins = playerMatches.filter((match) => match.win).length;
  const losses = playerMatches.length - wins;
  const winRate = playerMatches.length
    ? ((wins / playerMatches.length) * 100).toFixed(0)
    : "0";
  const avgDamage = playerMatches.length
    ? Math.round(
        playerMatches.reduce((sum, match) => sum + match.damage, 0) /
          playerMatches.length
      )
    : 0;

  return (
    <div className="mb-6 rounded-2xl bg-white dark:bg-slate-900 p-6 shadow-lg shadow-slate-200/70 dark:shadow-black/30">
      <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
        {/* Profile identity + Rank + Streak */}
        <div className="flex flex-wrap items-center gap-5">
          <div className="relative shrink-0">
            <img
              src={getProfileIconUrl(summoner.profileIconId)}
              alt="Profile Icon"
              className="h-20 w-20 rounded-xl border-2 border-slate-200 dark:border-slate-700 shadow-md"
            />
            <span className="absolute -bottom-2 left-1/2 -translate-x-1/2 rounded-full bg-slate-800 dark:bg-slate-700 px-2 py-0.5 text-xs font-bold text-white shadow">
              {summoner.summonerLevel}
            </span>
          </div>

          <div className="min-w-0">
            <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100">
              {account.gameName}
              <span className="text-slate-400 dark:text-slate-500">
                #{account.tagLine}
              </span>
            </h2>

            {playerRank ? (
              <div className="mt-1 flex items-center gap-2">
                <img
                  src={getRankIconUrl(playerRank.tier)}
                  alt={playerRank.tier}
                  className="h-6 w-6"
                />
                <span className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                  {playerRank.tier.charAt(0) +
                    playerRank.tier.slice(1).toLowerCase()}{" "}
                  {playerRank.rank} · {playerRank.leaguePoints} LP
                </span>
              </div>
            ) : (
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                Unranked
              </p>
            )}

            {playerRank && (
              <div className="mt-1 flex items-center gap-3 text-sm">
                <span className="font-medium text-emerald-600 dark:text-emerald-400">
                  {playerRank.wins}W
                </span>
                <span className="font-medium text-rose-600 dark:text-rose-400">
                  {playerRank.losses}L
                </span>
                <span className="text-slate-500 dark:text-slate-400">
                  {(
                    (playerRank.wins / (playerRank.wins + playerRank.losses)) *
                    100
                  ).toFixed(0)}
                  % WR
                </span>
              </div>
            )}
          </div>

          {streak.type !== "none" && (
            <div
              className={`flex items-center gap-1.5 rounded-xl px-3 py-2 ${
                streak.type === "win"
                  ? "border border-orange-200 dark:border-orange-800 bg-orange-50 dark:bg-orange-900/20"
                  : "border border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-900/20"
              }`}
            >
              <span className="text-xl" aria-hidden="true">
                {streak.type === "win" ? "🔥" : "🥶"}
              </span>
              <p
                className={`text-sm font-bold ${
                  streak.type === "win"
                    ? "text-orange-700 dark:text-orange-300"
                    : "text-blue-700 dark:text-blue-300"
                }`}
              >
                {streak.count} {streak.type === "win" ? "Win" : "Loss"} Streak
              </p>
            </div>
          )}
        </div>

        {/* Match Summary inside the same top profile card */}
        <div className="border-t border-slate-100 dark:border-slate-800 pt-4 lg:border-t-0 lg:border-l lg:border-slate-200 lg:dark:border-slate-800 lg:pt-0 lg:pl-8">
          <div className="mb-2.5 flex items-center justify-between gap-2">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Match Summary
            </h3>
            <span className="text-xs text-slate-400 dark:text-slate-500">
              Last {playerMatches.length}{" "}
              {playerMatches.length === 1 ? "game" : "games"}
            </span>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
            <div className="rounded-xl bg-slate-50 dark:bg-slate-800/70 px-3.5 py-2 text-center">
              <p className="text-xl font-bold text-emerald-600 dark:text-emerald-400">
                {wins}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">Wins</p>
            </div>
            <div className="rounded-xl bg-slate-50 dark:bg-slate-800/70 px-3.5 py-2 text-center">
              <p className="text-xl font-bold text-rose-600 dark:text-rose-400">
                {losses}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Losses
              </p>
            </div>
            <div className="rounded-xl bg-slate-50 dark:bg-slate-800/70 px-3.5 py-2 text-center">
              <p className="text-xl font-bold text-sky-600 dark:text-sky-400">
                {winRate}%
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Win Rate
              </p>
            </div>
            <div className="rounded-xl bg-slate-50 dark:bg-slate-800/70 px-3.5 py-2 text-center">
              <p className="text-xl font-bold text-slate-800 dark:text-slate-100">
                {avgDamage.toLocaleString()}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Avg Damage
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
