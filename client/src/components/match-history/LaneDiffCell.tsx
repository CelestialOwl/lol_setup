"use client";

import React from "react";
import { TeamRosterEntry } from "./types";
import { formatCompactDamage } from "./utils";

const LANE_NAMES: Record<string, string> = {
  TOP: "Top",
  JUNGLE: "Jungle",
  MIDDLE: "Mid",
  BOTTOM: "Bot",
  UTILITY: "Support",
};

interface LaneDiffCellProps {
  ally?: TeamRosterEntry;
  enemy?: TeamRosterEntry;
}

export default function LaneDiffCell({ ally, enemy }: LaneDiffCellProps) {
  if (!ally || !enemy) {
    return <div className="w-[70px] sm:w-[82px] shrink-0" aria-hidden="true" />;
  }

  const dmgDiff = ally.damage - enemy.damage;
  const totalDamage = ally.damage + enemy.damage;
  const allyShare =
    totalDamage > 0 ? Math.round((ally.damage / totalDamage) * 100) : 50;

  const goldDiff = ally.gold - enemy.gold;

  const laneKey = ally.role || enemy.role || "";
  const laneName = LANE_NAMES[laneKey] ?? "Lane";
  const compactDmg = formatCompactDamage(Math.abs(dmgDiff));
  const compactGold = formatCompactDamage(Math.abs(goldDiff));

  const dmgText =
    dmgDiff > 0
      ? `◀ +${compactDmg}`
      : dmgDiff < 0
        ? `-${compactDmg} ▶`
        : "0";

  const dmgTextClass =
    dmgDiff > 0
      ? "text-emerald-700 dark:text-emerald-300"
      : dmgDiff < 0
        ? "text-rose-700 dark:text-rose-300"
        : "text-slate-500 dark:text-slate-400";

  const goldText =
    goldDiff > 0
      ? `+${compactGold}`
      : goldDiff < 0
        ? `-${compactGold}`
        : "0";

  const goldTextClass =
    goldDiff > 0
      ? "text-emerald-700 dark:text-emerald-300"
      : goldDiff < 0
        ? "text-rose-700 dark:text-rose-300"
        : "text-slate-500 dark:text-slate-400";

  const summaryTooltip = `${laneName} — ${ally.gameName}: ${ally.damage.toLocaleString()} dmg, ${ally.gold.toLocaleString()}g (${ally.kills}/${ally.deaths}/${ally.assists}) vs ${enemy.gameName}: ${enemy.damage.toLocaleString()} dmg, ${enemy.gold.toLocaleString()}g (${enemy.kills}/${enemy.deaths}/${enemy.assists})`;

  return (
    <div
      title={summaryTooltip}
      aria-label={summaryTooltip}
      className="flex w-[70px] sm:w-[82px] shrink-0 flex-col justify-center gap-1 rounded-lg border border-slate-200/80 dark:border-slate-700/80 bg-slate-50/90 dark:bg-slate-800/60 px-1.5 py-1"
    >
      <span
        data-testid="lane-damage-diff"
        className={`text-center font-mono text-[11px] font-semibold leading-none tracking-tight whitespace-nowrap ${dmgTextClass}`}
      >
        {dmgText}
      </span>

      <div
        className="flex h-1 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700"
        aria-hidden="true"
      >
        <div
          className="h-full bg-emerald-500 dark:bg-emerald-400"
          style={{ width: `${allyShare}%` }}
        />
        <div
          className="h-full bg-rose-500 dark:bg-rose-400"
          style={{ width: `${100 - allyShare}%` }}
        />
      </div>

      <div
        data-testid="lane-gold-diff"
        className="flex items-center justify-center gap-1 leading-none"
      >
        <svg
          viewBox="0 0 16 16"
          className="h-2.5 w-2.5 shrink-0 text-amber-500 dark:text-amber-400"
          fill="currentColor"
          aria-hidden="true"
        >
          <circle cx="8" cy="8" r="7" fillOpacity="0.25" />
          <circle cx="8" cy="8" r="5" />
        </svg>
        <span
          className={`font-mono text-[10px] font-semibold leading-none tracking-tight whitespace-nowrap ${goldTextClass}`}
        >
          {goldText}
        </span>
      </div>
    </div>
  );
}
