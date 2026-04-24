import axios, { AxiosError, AxiosInstance } from "axios";
import { format } from "date-fns";

const BASE_URL = "https://api.karimtv.live";

const BROWSER_HEADERS: Record<string, string> = {
  "User-Agent":
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/147.0.0.0 Safari/537.36",
  Origin: "https://www.kooora.one",
  Referer: "https://www.kooora.one/",
  Accept: "application/json, text/plain, */*",
  "Accept-Language": "en-US,en;q=0.9",
};

const client: AxiosInstance = axios.create({
  baseURL: BASE_URL,
  timeout: 15000,
  headers: BROWSER_HEADERS,
});

export interface AllScoresParams {
  date: Date;
  showOdds?: boolean;
}

export interface RawAllScoresResponse {
  lastUpdateId: number;
  ttl: number;
  sports: unknown[];
  countries: RawCountry[];
  competitions: RawCompetition[];
  competitors: unknown[];
  games: RawGame[];
}

export interface RawCountry {
  id: number;
  name: string;
  totalGames: number;
  liveGames: number;
  nameForURL: string;
  imageVersion: number;
  isInternational?: boolean;
}

export interface RawCompetition {
  id: number;
  countryId: number;
  sportId: number;
  name: string;
  totalGames: number;
  liveGames: number;
  popularityRank: number;
  color?: string;
  imageVersion: number;
  nameForURL: string;
  isInternational?: boolean;
}

export interface RawCompetitor {
  id: number;
  name: string;
  shortName?: string;
  symbolicName?: string;
  score: number;
  isWinner: boolean;
  nameForURL: string;
  imageVersion: number;
  color?: string;
  awayColor?: string;
  competitorNum: number;
  countryId: number;
  sportId: number;
}

export interface RawBetLine {
  num: number;
  name: string;
  rate: { decimal: number; fractional?: string };
  active: boolean;
}

export interface RawBet {
  id: number;
  lineId: number;
  name: string;
  bookmakerId: number;
  options: RawBetLine[];
}

export interface RawGame {
  id: number;
  sportId: number;
  competitionId: number;
  competitionDisplayName: string;
  startTime: string;
  statusGroup: number;
  statusText: string;
  shortStatusText: string;
  gameTime: number;
  gameTimeDisplay: string;
  homeCompetitor: RawCompetitor;
  awayCompetitor: RawCompetitor;
  roundName?: string;
  bets?: RawBet[];
  odds?: RawBet[];
  hasBets?: boolean;
}

const DATE_FMT = "dd/MM/yyyy";

const formatDate = (date: Date): string => format(date, DATE_FMT);

export const generateRequestParams = (
  params: AllScoresParams,
): Record<string, string> => {
  const dateStr = formatDate(params.date);
  return {
    startDate: dateStr,
    endDate: dateStr,
    showOdds: params.showOdds === false ? "false" : "true",
    sports: "1",
    _t: Date.now().toString(),
  };
};

export const fetchAllScores = async (
  params: AllScoresParams,
): Promise<RawAllScoresResponse> => {
  try {
    const queryParams = generateRequestParams(params);
    const response = await client.get<RawAllScoresResponse>("/allscores", {
      params: queryParams,
    });
    return response.data;
  } catch (err) {
    const axErr = err as AxiosError;
    if (axErr.response) {
      throw new Error(
        `KarimTV API error ${axErr.response.status}: ${axErr.response.statusText}`,
      );
    }
    if (axErr.request) {
      throw new Error("Network error - unable to reach KarimTV API");
    }
    throw new Error(`Unexpected error: ${(err as Error).message}`);
  }
};

export const buildCompetitorImageUrl = (
  id: number,
  imageVersion: number,
): string => `https://imagecache.365scores.com/image/upload/f_png,w_64,h_64,c_limit,q_auto:eco,dpr_2,d_Competitors:default1.png/v${imageVersion}/Competitors/${id}`;

export const buildCompetitionImageUrl = (
  id: number,
  imageVersion: number,
): string => `https://imagecache.365scores.com/image/upload/f_png,w_64,h_64,c_limit,q_auto:eco,dpr_2,d_Competitions:default1.png/v${imageVersion}/Competitions/${id}`;

export const buildCountryImageUrl = (
  id: number,
  imageVersion: number,
): string => `https://imagecache.365scores.com/image/upload/f_png,w_32,h_32,c_limit,q_auto:eco,dpr_2,d_Countries:default1.png/v${imageVersion}/Countries/${id}`;
