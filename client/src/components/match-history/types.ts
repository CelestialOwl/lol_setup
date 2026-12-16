import { Participant, SummonerData, TeammateInfo } from "@/types/riot-api";

export interface MatchHistoryProps {
  summonerData: SummonerData;
  region: string;
}

export interface TeamRosterEntry {
  assists: number;
  championId: number;
  championName: string;
  cs: number;
  csPerMinute: number;
  damage: number;
  deaths: number;
  gameName: string;
  gold: number;
  initialRank?: TeammateInfo;
  isPlayer: boolean;
  kills: number;
  puuid: string;
  tagLine?: string;
  /** TOP | JUNGLE | MIDDLE | BOTTOM | UTILITY — from teamPosition in match data */
  role?: string;
}

export interface TeamObjectivesSummary {
  baron: number;
  dragon: number;
  herald: number;
  tower: number;
  voidgrubs: number;
}

export interface PlayerMatchCard {
  allies: TeamRosterEntry[];
  allyObjectives?: TeamObjectivesSummary;
  assists: number;
  champion: string;
  championId: number;
  cs: number;
  csPerMinute: number;
  damage: number;
  deaths: number;
  enemies: TeamRosterEntry[];
  enemyObjectives?: TeamObjectivesSummary;
  gameDate: Date;
  gameDuration: number;
  gameMode: string;
  gold: number;
  itemIds: number[];
  kills: number;
  matchId: string;
  /** Player's own role for this match: TOP | JUNGLE | MIDDLE | BOTTOM | UTILITY */
  role?: string;
  spellIds: [number, number];
  win: boolean;
}

export type ParticipantRankLabelGetter = (participant: TeamRosterEntry) => string;

export type RosterEntryFactory = (participant: Participant, playerPuuid: string) => TeamRosterEntry;
