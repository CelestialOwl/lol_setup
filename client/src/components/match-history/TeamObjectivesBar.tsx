"use client";

import React from "react";
import { TeamObjectivesSummary } from "./types";

interface TeamObjectivesBarProps {
  align?: "left" | "right";
  objectives?: TeamObjectivesSummary;
  testId: string;
}

export default function TeamObjectivesBar({
  align = "left",
  objectives,
  testId,
}: TeamObjectivesBarProps) {
  if (!objectives) {
    return <div />;
  }

  const items = [
    {
      key: "baron",
      label: "Baron Nashor",
      count: objectives.baron,
      colorClass: "text-purple-600 dark:text-purple-400",
      icon: (
        <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="currentColor" aria-hidden="true">
          <path d="M2 13L3.5 5L6.5 8.5L8 3L9.5 8.5L12.5 5L14 13H2Z" />
        </svg>
      ),
    },
    {
      key: "dragon",
      label: "Dragons",
      count: objectives.dragon,
      colorClass: "text-amber-600 dark:text-amber-400",
      icon: (
        <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="currentColor" aria-hidden="true">
          <path d="M8.5 1.5C6 4 4 6.2 4 9a4 4 0 008 0c0-1.9-1-3.6-2.2-5-.2 1.4-1 2.2-1.8 2.5.4-1.5.7-3.2.5-5z" />
        </svg>
      ),
    },
    {
      key: "herald",
      label: "Rift Herald",
      count: objectives.herald,
      colorClass: "text-violet-600 dark:text-violet-400",
      icon: (
        <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="currentColor" aria-hidden="true">
          <path d="M8 3C4.5 3 1.7 5.6 1 8c.7 2.4 3.5 5 7 5s6.3-2.6 7-5c-.7-2.4-3.5-5-7-5zm0 8a3 3 0 110-6 3 3 0 010 6zm0-4.5a1.5 1.5 0 100 3 1.5 1.5 0 000-3z" />
        </svg>
      ),
    },
    {
      key: "voidgrubs",
      label: "Voidgrubs",
      count: objectives.voidgrubs,
      colorClass: "text-indigo-500 dark:text-indigo-400",
      icon: (
        <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="currentColor" aria-hidden="true">
          <circle cx="5" cy="6" r="2.2" />
          <circle cx="11" cy="6" r="2.2" />
          <circle cx="8" cy="11" r="2.2" />
        </svg>
      ),
    },
    {
      key: "tower",
      label: "Towers",
      count: objectives.tower,
      colorClass: "text-sky-600 dark:text-sky-400",
      icon: (
        <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="currentColor" aria-hidden="true">
          <path d="M3 2h2v2h2V2h2v2h2V2h2v4l-1.5 1.5V14h-7V7.5L3 6V2z" />
        </svg>
      ),
    },
  ];

  return (
    <div
      data-testid={testId}
      className={`flex flex-wrap items-center gap-2.5 rounded-lg border border-slate-200/80 dark:border-slate-700/80 bg-slate-50/80 dark:bg-slate-800/50 px-2.5 py-1 ${
        align === "right" ? "justify-end" : "justify-start"
      }`}
    >
      {items.map((item) => {
        const active = item.count > 0;
        const tip = `${item.label}: ${item.count}`;
        return (
          <span
            key={item.key}
            title={tip}
            aria-label={tip}
            className={`inline-flex items-center gap-1 font-mono text-xs ${
              active
                ? "font-bold text-slate-800 dark:text-slate-100"
                : "font-medium text-slate-400 dark:text-slate-500 opacity-50"
            }`}
          >
            <span className={item.colorClass}>{item.icon}</span>
            <span>{item.count}</span>
          </span>
        );
      })}
    </div>
  );
}
