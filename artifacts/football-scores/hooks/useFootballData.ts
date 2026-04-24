import { useQuery, UseQueryResult } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { AppState, AppStateStatus } from "react-native";

import { fetchAllScores } from "@/api/apiService";
import { cleanFootballData } from "@/api/cleaner";
import { useSettingsStore } from "@/store/settingsStore";
import { IFootballData } from "@/types/match";

const REFRESH_INTERVAL_MS = 20_000;

const useIsForeground = (): boolean => {
  const [isForeground, setIsForeground] = useState(
    AppState.currentState === "active",
  );

  useEffect(() => {
    const sub = AppState.addEventListener(
      "change",
      (next: AppStateStatus) => {
        setIsForeground(next === "active");
      },
    );
    return () => sub.remove();
  }, []);

  return isForeground;
};

export const useFootballData = (
  date: Date,
): UseQueryResult<IFootballData, Error> => {
  const isForeground = useIsForeground();
  const liveRefresh = useSettingsStore((s) => s.liveRefreshEnabled);

  const dateKey = `${date.getUTCFullYear()}-${date.getUTCMonth() + 1}-${date.getUTCDate()}`;

  return useQuery<IFootballData, Error>({
    queryKey: ["allscores", dateKey],
    queryFn: async () => {
      const raw = await fetchAllScores({ date, showOdds: true });
      return cleanFootballData(raw);
    },
    refetchInterval:
      isForeground && liveRefresh ? REFRESH_INTERVAL_MS : false,
    refetchIntervalInBackground: false,
    staleTime: 10_000,
    gcTime: 5 * 60_000,
    refetchOnWindowFocus: true,
    retry: 2,
  });
};
