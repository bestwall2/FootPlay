export type MatchStatus = "scheduled" | "live" | "ended" | "postponed" | "unknown";

export interface ITeam {
  id: number;
  name: string;
  shortName: string;
  symbolicName: string;
  imageUrl: string;
  color: string;
  score: number | null;
  isWinner: boolean;
}

export interface IOdds {
  home: number;
  draw: number;
  away: number;
}

export interface IMatch {
  id: number;
  competitionId: number;
  competitionName: string;
  startTime: string;
  startTimestamp: number;
  status: MatchStatus;
  statusText: string;
  shortStatusText: string;
  gameTime: number;
  gameTimeDisplay: string;
  isLive: boolean;
  hasEnded: boolean;
  home: ITeam;
  away: ITeam;
  odds: IOdds | null;
  countryId: number;
  roundName: string;
}

export interface ILeague {
  id: number;
  countryId: number;
  name: string;
  imageUrl: string;
  totalGames: number;
  liveGames: number;
  popularityRank: number;
  color: string;
  isInternational: boolean;
}

export interface ICountry {
  id: number;
  name: string;
  imageUrl: string;
  totalGames: number;
  liveGames: number;
}

export interface IFootballData {
  matches: IMatch[];
  leagues: ILeague[];
  countries: ICountry[];
  lastUpdateId: number;
  fetchedAt: number;
}
