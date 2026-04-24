import {
  buildCompetitionImageUrl,
  buildCompetitorImageUrl,
  buildCountryImageUrl,
  RawAllScoresResponse,
  RawBet,
  RawCompetitor,
  RawGame,
} from "./apiService";
import {
  ICountry,
  IFootballData,
  ILeague,
  IMatch,
  IOdds,
  ITeam,
  MatchStatus,
} from "@/types/match";

const FOOTBALL_SPORT_ID = 1;

const STATUS_GROUP_MAP: Record<number, MatchStatus> = {
  1: "scheduled",
  2: "scheduled",
  3: "live",
  4: "ended",
  5: "postponed",
};

const cleanScore = (raw: number | undefined): number | null => {
  if (raw === undefined || raw === null) return null;
  if (raw < 0) return null;
  return raw;
};

const cleanTeam = (c: RawCompetitor): ITeam => ({
  id: c.id,
  name: c.name,
  shortName: c.shortName ?? c.name,
  symbolicName: c.symbolicName ?? (c.name?.slice(0, 3).toUpperCase() ?? ""),
  imageUrl: buildCompetitorImageUrl(c.id, c.imageVersion ?? 1),
  color: c.color ?? "#1E293B",
  score: cleanScore(c.score),
  isWinner: !!c.isWinner,
});

const cleanOdds = (bets: RawBet[] | undefined): IOdds | null => {
  if (!bets || bets.length === 0) return null;
  const main = bets.find((b) => b.options && b.options.length >= 2);
  if (!main) return null;
  const home = main.options.find(
    (o) => o.name === "1" || /home/i.test(o.name),
  );
  const draw = main.options.find(
    (o) => o.name === "X" || /draw|tie/i.test(o.name),
  );
  const away = main.options.find(
    (o) => o.name === "2" || /away/i.test(o.name),
  );
  if (!home || !away) return null;
  return {
    home: home.rate?.decimal ?? 0,
    draw: draw?.rate?.decimal ?? 0,
    away: away.rate?.decimal ?? 0,
  };
};

const isMatchLive = (g: RawGame): boolean => {
  if (g.statusGroup === 3) return true;
  const t = (g.statusText ?? "").toLowerCase();
  return /live|1st|2nd|half|extra|penalt/i.test(t) && !/ended|finished/i.test(t);
};

const cleanMatch = (g: RawGame): IMatch => {
  const status: MatchStatus =
    STATUS_GROUP_MAP[g.statusGroup] ?? "unknown";
  const live = isMatchLive(g);
  return {
    id: g.id,
    competitionId: g.competitionId,
    competitionName: g.competitionDisplayName,
    startTime: g.startTime,
    startTimestamp: new Date(g.startTime).getTime(),
    status: live ? "live" : status,
    statusText: g.statusText,
    shortStatusText: g.shortStatusText,
    gameTime: g.gameTime,
    gameTimeDisplay: g.gameTimeDisplay,
    isLive: live,
    hasEnded: g.statusGroup === 4,
    home: cleanTeam(g.homeCompetitor),
    away: cleanTeam(g.awayCompetitor),
    odds: cleanOdds(g.bets ?? g.odds),
    countryId: g.homeCompetitor?.countryId ?? 0,
    roundName: g.roundName ?? "",
  };
};

export const cleanFootballData = (
  raw: RawAllScoresResponse,
): IFootballData => {
  const games = (raw.games ?? []).filter(
    (g) => g.sportId === FOOTBALL_SPORT_ID,
  );

  const matches = games.map(cleanMatch).sort((a, b) => {
    if (a.isLive !== b.isLive) return a.isLive ? -1 : 1;
    return a.startTimestamp - b.startTimestamp;
  });

  const usedCompIds = new Set(games.map((g) => g.competitionId));

  const competitions = (raw.competitions ?? [])
    .filter((c) => c.sportId === FOOTBALL_SPORT_ID)
    .filter((c) => usedCompIds.has(c.id) || c.totalGames > 0);

  const leagues: ILeague[] = competitions
    .map((c) => ({
      id: c.id,
      countryId: c.countryId,
      name: c.name,
      imageUrl: buildCompetitionImageUrl(c.id, c.imageVersion ?? 1),
      totalGames: c.totalGames,
      liveGames: c.liveGames,
      popularityRank: c.popularityRank,
      color: c.color ?? "#10B981",
      isInternational: !!c.isInternational,
    }))
    .sort((a, b) => {
      if (a.liveGames !== b.liveGames) return b.liveGames - a.liveGames;
      return b.totalGames - a.totalGames;
    });

  const usedCountryIds = new Set(competitions.map((c) => c.countryId));
  const countries: ICountry[] = (raw.countries ?? [])
    .filter((c) => usedCountryIds.has(c.id))
    .map((c) => ({
      id: c.id,
      name: c.name,
      imageUrl: buildCountryImageUrl(c.id, c.imageVersion ?? 1),
      totalGames: c.totalGames,
      liveGames: c.liveGames,
    }));

  return {
    matches,
    leagues,
    countries,
    lastUpdateId: raw.lastUpdateId,
    fetchedAt: Date.now(),
  };
};

export const groupMatchesByLeague = (
  matches: IMatch[],
): Array<{ leagueName: string; competitionId: number; matches: IMatch[] }> => {
  const map = new Map<number, { leagueName: string; competitionId: number; matches: IMatch[] }>();
  for (const m of matches) {
    const entry = map.get(m.competitionId);
    if (entry) entry.matches.push(m);
    else
      map.set(m.competitionId, {
        leagueName: m.competitionName,
        competitionId: m.competitionId,
        matches: [m],
      });
  }
  return Array.from(map.values()).sort((a, b) => {
    const aLive = a.matches.some((m) => m.isLive);
    const bLive = b.matches.some((m) => m.isLive);
    if (aLive !== bLive) return aLive ? -1 : 1;
    return a.leagueName.localeCompare(b.leagueName);
  });
};
