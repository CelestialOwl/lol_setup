"use client";

import { useCallback, useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

export interface TrackedPlayer {
  gameName: string;
  tagLine: string;
  region: string;
  /** Resolved after the player is added via /api/summoner */
  puuid?: string;
  profileIconId?: number;
  summonerLevel?: number;
}

const MAX_PLAYERS = 5;

function encodePlayers(players: TrackedPlayer[]): string[] {
  return players.map(
    (p) => `${encodeURIComponent(p.gameName)}#${encodeURIComponent(p.tagLine)}:${p.region}${p.puuid ? `:${p.puuid}` : ""}`
  );
}

function decodePlayers(params: string[]): TrackedPlayer[] {
  return params.flatMap((raw) => {
    // format: gameName%23tagLine:region[:puuid]
    const colonIdx = raw.indexOf(":");
    if (colonIdx === -1) return [];
    const nameTag = decodeURIComponent(raw.slice(0, colonIdx));
    const rest = raw.slice(colonIdx + 1);

    const hashIdx = nameTag.indexOf("#");
    if (hashIdx === -1) return [];

    const gameName = nameTag.slice(0, hashIdx);
    const tagLine = nameTag.slice(hashIdx + 1);

    const restParts = rest.split(":");
    const region = restParts[0];
    const puuid = restParts[1] ?? undefined;

    if (!gameName || !tagLine || !region) return [];
    return [{ gameName, tagLine, region, puuid }];
  });
}

export function useTrackedPlayers() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [players, setPlayersState] = useState<TrackedPlayer[]>(() =>
    decodePlayers(searchParams.getAll("p")).slice(0, MAX_PLAYERS)
  );

  // Sync URL query params after players state commits.
  useEffect(() => {
    const params = new URLSearchParams();
    encodePlayers(players).forEach((v) => params.append("p", v));
    const nextQuery = params.toString();
    if (nextQuery === searchParams.toString()) return;
    router.replace(nextQuery ? `${pathname}?${nextQuery}` : pathname, { scroll: false });
  }, [players, pathname, router, searchParams]);

  const addPlayer = useCallback((player: TrackedPlayer) => {
    setPlayersState((prev) => {
      if (prev.length >= MAX_PLAYERS) return prev;
      const already = prev.some(
        (p) =>
          p.gameName.toLowerCase() === player.gameName.toLowerCase() &&
          p.tagLine.toLowerCase() === player.tagLine.toLowerCase() &&
          p.region === player.region
      );
      if (already) return prev;
      return [...prev, player];
    });
  }, []);

  const removePlayer = useCallback((index: number) => {
    setPlayersState((prev) => prev.filter((_, i) => i !== index));
  }, []);

  const updatePlayer = useCallback(
    (index: number, patch: Partial<TrackedPlayer>) => {
      setPlayersState((prev) =>
        prev.map((p, i) => (i === index ? { ...p, ...patch } : p))
      );
    },
    []
  );

  return {
    players,
    canAdd: players.length < MAX_PLAYERS,
    addPlayer,
    removePlayer,
    updatePlayer,
  };
}
