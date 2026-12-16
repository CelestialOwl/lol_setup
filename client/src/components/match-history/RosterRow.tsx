"use client";

import React from "react";
import Link from "next/link";
import { getChampionImageUrl, getChampionInfo } from "@/data/champions";
import IconBox from "./IconBox";
import { TeamRosterEntry } from "./types";
import { buildSummonerHref, formatKDA } from "./utils";

interface RosterRowProps {
  participant: TeamRosterEntry;
  rankLabel: string;
  region: string;
}

export default function RosterRow({
  participant,
  rankLabel,
  region,
}: RosterRowProps) {
  const championInfo = getChampionInfo(participant.championId);
  const href = buildSummonerHref(
    region,
    participant.gameName,
    participant.tagLine
  );

  const kdaString = formatKDA(
    participant.kills,
    participant.deaths,
    participant.assists
  );
  const numericKda = Number(kdaString);
  const kdaRatioClass =
    numericKda >= 5
      ? "font-semibold text-amber-600 dark:text-amber-400"
      : numericKda >= 3
        ? "font-medium text-emerald-600 dark:text-emerald-400"
        : "text-slate-400 dark:text-slate-500";

  const fullTag = participant.tagLine
    ? `${participant.gameName}#${participant.tagLine}`
    : participant.gameName;

  const baseCardClasses = `group block h-full rounded-xl border px-2.5 py-2 transition-colors ${
    participant.isPlayer
      ? "border-blue-200 dark:border-blue-800 bg-blue-50/80 dark:bg-blue-900/20"
      : "border-slate-200 dark:border-slate-700 bg-slate-50/80 dark:bg-slate-800/50"
  }`;

  const content = (
    <div className="flex items-center gap-2">
      <IconBox
        src={getChampionImageUrl(championInfo.key)}
        alt={championInfo.name}
        fallback={participant.championId}
        className="h-8 w-8 shrink-0 rounded-md"
        title={championInfo.name}
      />
      <div className="min-w-0 flex-1">
        <p
          title={fullTag}
          className="truncate text-sm font-medium text-slate-800 dark:text-slate-100 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors"
        >
          {participant.gameName}
          {participant.tagLine && (
            <span className="text-slate-400 dark:text-slate-500">
              #{participant.tagLine}
            </span>
          )}
        </p>
        <p className="truncate text-xs text-slate-500 dark:text-slate-400">
          {rankLabel}
        </p>
      </div>
      <div
        data-testid="roster-cs"
        className="shrink-0 text-right font-mono leading-tight"
        title={`${participant.cs} CS (${participant.csPerMinute.toFixed(1)}/m)`}
      >
        <p className="text-xs font-medium text-slate-600 dark:text-slate-300">
          {participant.cs}
        </p>
        <p className="text-[11px] text-slate-400 dark:text-slate-500">
          {participant.csPerMinute.toFixed(1)}/m
        </p>
      </div>
      <div
        data-testid="roster-kda"
        className="shrink-0 text-right font-mono leading-tight"
        title={`${participant.kills}/${participant.deaths}/${participant.assists} (${kdaString}:1)`}
      >
        <p className="text-xs font-semibold text-slate-700 dark:text-slate-200">
          {participant.kills}/{participant.deaths}/{participant.assists}
        </p>
        <p className={`text-[11px] ${kdaRatioClass}`}>{kdaString}:1</p>
      </div>
    </div>
  );

  if (!href) {
    return <div className={baseCardClasses}>{content}</div>;
  }

  return (
    <Link
      href={href}
      prefetch={false}
      className={`${baseCardClasses} hover:border-blue-300 dark:hover:border-blue-700 hover:bg-white dark:hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500`}
    >
      {content}
    </Link>
  );
}
