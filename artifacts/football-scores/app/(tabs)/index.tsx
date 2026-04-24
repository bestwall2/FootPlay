import { FlashList } from "@shopify/flash-list";
import { format, isToday } from "date-fns";
import { Feather } from "@expo/vector-icons";
import React, { useMemo, useState } from "react";
import {
  Platform,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { groupMatchesByLeague } from "@/api/cleaner";
import { DateScroller } from "@/components/DateScroller";
import { LeagueHeader } from "@/components/LeagueHeader";
import { LiveDot } from "@/components/LiveDot";
import { MatchCard } from "@/components/MatchCard";
import { ScreenHeader } from "@/components/ScreenHeader";
import {
  EmptyState,
  ErrorState,
  LoadingState,
} from "@/components/StateViews";
import { useColors } from "@/hooks/useColors";
import { useFootballData } from "@/hooks/useFootballData";
import { IMatch } from "@/types/match";

type ListRow =
  | { kind: "header"; competitionId: number; name: string; live: number; total: number }
  | { kind: "match"; match: IMatch };

export default function ScoresScreen() {
  const colors = useColors();
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [liveOnly, setLiveOnly] = useState<boolean>(false);

  const query = useFootballData(selectedDate);
  const data = query.data;

  const liveCount = useMemo(
    () => (data?.matches ?? []).filter((m) => m.isLive).length,
    [data],
  );

  const rows: ListRow[] = useMemo(() => {
    if (!data) return [];
    const matches = liveOnly
      ? data.matches.filter((m) => m.isLive)
      : data.matches;
    const grouped = groupMatchesByLeague(matches);
    const flat: ListRow[] = [];
    for (const g of grouped) {
      const liveInGroup = g.matches.filter((m) => m.isLive).length;
      flat.push({
        kind: "header",
        competitionId: g.competitionId,
        name: g.leagueName,
        live: liveInGroup,
        total: g.matches.length,
      });
      for (const m of g.matches) {
        flat.push({ kind: "match", match: m });
      }
    }
    return flat;
  }, [data, liveOnly]);

  const subtitle = isToday(selectedDate)
    ? "Today"
    : format(selectedDate, "EEEE, MMM d");

  const liveBadgeColor = liveCount > 0 ? colors.live : colors.mutedForeground;

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <ScreenHeader
        title="Scores"
        subtitle={subtitle}
        rightSlot={
          <Pressable
            onPress={() => setLiveOnly((v) => !v)}
            style={({ pressed }) => [
              styles.liveToggle,
              {
                backgroundColor: liveOnly
                  ? colors.live
                  : colors.elevated,
                borderColor: liveOnly ? colors.live : colors.border,
                opacity: pressed ? 0.85 : 1,
              },
            ]}
          >
            {!liveOnly && <LiveDot size={5} />}
            <Text
              style={[
                styles.liveToggleText,
                {
                  color: liveOnly ? "#FFFFFF" : liveBadgeColor,
                },
              ]}
            >
              {liveOnly ? "All" : "Live"}
              {liveCount > 0 && !liveOnly ? ` · ${liveCount}` : ""}
            </Text>
          </Pressable>
        }
      />

      <DateScroller selectedDate={selectedDate} onSelect={setSelectedDate} />

      {query.isLoading && !data ? (
        <LoadingState />
      ) : query.isError && !data ? (
        <ErrorState
          message={query.error?.message ?? "Unable to load matches"}
          onRetry={() => query.refetch()}
        />
      ) : rows.length === 0 ? (
        <EmptyState
          title={liveOnly ? "No live matches" : "No matches scheduled"}
          description={
            liveOnly
              ? "Nothing kicking off right now. Try again soon."
              : "Pick a different day to find more games."
          }
          icon={liveOnly ? "activity" : "calendar"}
        />
      ) : (
        <FlashList
          data={rows}
          keyExtractor={(item, idx) =>
            item.kind === "header"
              ? `h-${item.competitionId}-${idx}`
              : `m-${item.match.id}`
          }
          contentContainerStyle={{
            paddingHorizontal: 16,
            paddingTop: 4,
            paddingBottom: Platform.OS === "web" ? 100 : 32,
          }}
          refreshControl={
            <RefreshControl
              refreshing={query.isFetching && !!data}
              onRefresh={() => query.refetch()}
              tintColor={colors.primary}
            />
          }
          renderItem={({ item }) => {
            if (item.kind === "header") {
              return (
                <LeagueHeader
                  competitionId={item.competitionId}
                  name={item.name}
                  liveCount={item.live}
                  totalCount={item.total}
                />
              );
            }
            return <MatchCard match={item.match} />;
          }}
          getItemType={(item) => item.kind}
          ListFooterComponent={
            data ? (
              <View style={styles.footer}>
                <Feather
                  name="refresh-cw"
                  size={11}
                  color={colors.mutedForeground}
                />
                <Text
                  style={[
                    styles.footerText,
                    { color: colors.mutedForeground },
                  ]}
                >
                  Updated{" "}
                  {format(new Date(data.fetchedAt), "HH:mm:ss")}
                </Text>
              </View>
            ) : null
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  liveToggle: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: StyleSheet.hairlineWidth,
  },
  liveToggleText: {
    fontSize: 12,
    fontFamily: "Inter_700Bold",
    letterSpacing: 0.5,
  },
  footer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 6,
    paddingVertical: 24,
  },
  footerText: {
    fontSize: 11,
    fontFamily: "Inter_500Medium",
    letterSpacing: 0.4,
  },
});
