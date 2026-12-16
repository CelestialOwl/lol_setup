import {
  LeagueEntry,
  Participant,
  SummonerData,
  Team,
  TeammateInfo,
} from "@/types/riot-api";
import {
  PlayerMatchCard,
  TeamObjectivesSummary,
  TeamRosterEntry,
} from "./types";

function toObjectivesSummary(team?: Team): TeamObjectivesSummary | undefined {
  const obj = team?.objectives;
  if (!obj) return undefined;
  return {
    baron: obj.baron?.kills ?? 0,
    dragon: obj.dragon?.kills ?? 0,
    herald: obj.riftHerald?.kills ?? 0,
    tower: obj.tower?.kills ?? 0,
    voidgrubs: obj.horde?.kills ?? 0,
  };
}

function leagueEntryToTeammateInfo(entry: LeagueEntry, puuid: string): TeammateInfo {
  return {
    puuid,
    gameName: "",
    tier: entry.tier,
    rank: entry.rank,
    leaguePoints: entry.leaguePoints,
  };
}

const ROLE_ORDER: Record<string, number> = {
  TOP: 1,
  JUNGLE: 2,
  MIDDLE: 3,
  BOTTOM: 4,
  UTILITY: 5,
};

function toRosterEntry(
  participant: Participant,
  playerPuuid: string,
  gameDuration: number,
  ranksMap?: Record<string, LeagueEntry>
): TeamRosterEntry {
  const rankEntry = ranksMap?.[participant.puuid];
  const cs =
    (participant.totalMinionsKilled ?? 0) +
    (participant.neutralMinionsKilled ?? 0);
  const csPerMinute = gameDuration > 0 ? cs / (gameDuration / 60) : 0;

  return {
    assists: participant.assists ?? 0,
    championId: participant.championId,
    championName: participant.championName,
    cs,
    csPerMinute,
    damage: participant.totalDamageDealtToChampions ?? 0,
    deaths: participant.deaths ?? 0,
    gameName: participant.riotIdGameName || participant.summonerName,
    gold: participant.goldEarned ?? 0,
    initialRank: rankEntry
      ? leagueEntryToTeammateInfo(rankEntry, participant.puuid)
      : participant.teammateRankInfo,
    isPlayer: participant.puuid === playerPuuid,
    kills: participant.kills ?? 0,
    puuid: participant.puuid,
    role: participant.teamPosition,
    tagLine: participant.riotIdTagline,
  };
}

export function buildPlayerMatches(summonerData: SummonerData): PlayerMatchCard[] {
  const { account, matches, ranks } = summonerData;

  return matches.flatMap((match) => {
    const participants = match.info.participants;
    const playerData = participants.find(
      (participant) => participant.puuid === account.puuid
    );

    if (!playerData) {
      return [];
    }

    const allies = participants
      .filter((participant) => participant.teamId === playerData.teamId)
      .map((participant) =>
        toRosterEntry(participant, account.puuid, match.info.gameDuration, ranks)
      )
      // Sort by role order (TOP→JG→MID→BOT→SUP). Unknown roles go last.
      .sort((a, b) => (ROLE_ORDER[a.role ?? ""] ?? 6) - (ROLE_ORDER[b.role ?? ""] ?? 6));

    const enemies = participants
      .filter((participant) => participant.teamId !== playerData.teamId)
      .map((participant) =>
        toRosterEntry(participant, account.puuid, match.info.gameDuration, ranks)
      )
      .sort((a, b) => (ROLE_ORDER[a.role ?? ""] ?? 6) - (ROLE_ORDER[b.role ?? ""] ?? 6));

    const allyTeam = match.info.teams?.find(
      (team) => team.teamId === playerData.teamId
    );
    const enemyTeam = match.info.teams?.find(
      (team) => team.teamId !== playerData.teamId
    );

    const cs =
      (playerData.totalMinionsKilled ?? 0) +
      (playerData.neutralMinionsKilled ?? 0);
    const csPerMinute =
      match.info.gameDuration > 0 ? cs / (match.info.gameDuration / 60) : 0;

    return {
      allies,
      allyObjectives: toObjectivesSummary(allyTeam),
      assists: playerData.assists,
      champion: playerData.championName,
      championId: playerData.championId,
      cs,
      csPerMinute,
      damage: playerData.totalDamageDealtToChampions,
      deaths: playerData.deaths,
      enemies,
      enemyObjectives: toObjectivesSummary(enemyTeam),
      gameDate: new Date(match.info.gameEndTimestamp || match.info.gameCreation),
      gameDuration: match.info.gameDuration,
      gameMode: match.info.gameMode,
      gold: playerData.goldEarned,
      itemIds: [
        playerData.item0,
        playerData.item1,
        playerData.item2,
        playerData.item3,
        playerData.item4,
        playerData.item5,
        playerData.item6,
      ],
      kills: playerData.kills,
      matchId: match.metadata.matchId,
      role: playerData.teamPosition,
      spellIds: [playerData.summoner1Id, playerData.summoner2Id],
      win: playerData.win,
    };
  });
}

export function formatDuration(seconds: number): string {
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;
  return `${minutes}:${remainingSeconds.toString().padStart(2, "0")}`;
}

export function formatTimeAgo(date: Date): string {
  const diffSeconds = Math.max(0, Math.floor((Date.now() - date.getTime()) / 1000));

  if (diffSeconds < 60) return `${diffSeconds}s ago`;

  const diffMinutes = Math.floor(diffSeconds / 60);
  if (diffMinutes < 60) return `${diffMinutes}m ago`;

  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) return `${diffHours}h ago`;

  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 7) return `${diffDays}d ago`;

  const diffWeeks = Math.floor(diffDays / 7);
  if (diffWeeks < 5) return `${diffWeeks}w ago`;

  const diffMonths = Math.floor(diffDays / 30);
  if (diffMonths < 12) return `${diffMonths}mo ago`;

  return `${Math.floor(diffDays / 365)}y ago`;
}

export function formatKDA(
  kills: number,
  deaths: number,
  assists: number
): string {
  const kda = deaths === 0 ? kills + assists : (kills + assists) / deaths;
  return kda.toFixed(2);
}

export function formatCompactDamage(damage: number): string {
  const abs = Math.abs(damage);
  if (abs >= 1000) {
    return `${(abs / 1000).toFixed(1)}k`;
  }
  return `${Math.round(abs)}`;
}

export function buildSummonerHref(
  region: string,
  gameName: string,
  tagLine?: string
): string | undefined {
  const trimmedName = gameName.trim();
  if (!trimmedName) return undefined;

  let resolvedName = trimmedName;
  let resolvedTag = tagLine?.trim() ?? "";

  if (!resolvedTag && trimmedName.includes("#")) {
    const parts = trimmedName.split("#");
    resolvedName = parts[0].trim();
    resolvedTag = parts.slice(1).join("#").trim();
  }

  if (!resolvedTag) {
    resolvedTag =
      region === "euw1"
        ? "EUW"
        : region === "na1"
          ? "NA1"
          : region.toUpperCase();
  }

  if (!resolvedName || !resolvedTag) return undefined;

  const playerTag = `${encodeURIComponent(resolvedName)}-${encodeURIComponent(resolvedTag)}`;
  return `/summoner/${encodeURIComponent(region)}/${playerTag}`;
}

export function formatRank(
  rankData?: TeammateInfo
): string {
  if (!rankData?.tier || !rankData.rank) {
    return "Unranked";
  }

  if (
    rankData.tier === "MASTER" ||
    rankData.tier === "GRANDMASTER" ||
    rankData.tier === "CHALLENGER"
  ) {
    return `${rankData.tier.charAt(0) + rankData.tier.slice(1).toLowerCase()} ${
      rankData.leaguePoints || 0
    } LP`;
  }

  return `${rankData.tier.charAt(0) + rankData.tier.slice(1).toLowerCase()} ${
    rankData.rank
  } ${rankData.leaguePoints || 0} LP`;
}