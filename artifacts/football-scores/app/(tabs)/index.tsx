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
import { LeagueGroup } from "@/components/LeagueGroup";
import { LiveDot } from "@/components/LiveDot";
import { LiveHeroCarousel } from "@/components/LiveHeroCarousel";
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
  | { kind: "hero"; matches: IMatch[] }
  | {
      kind: "group";
      competitionId: number;
      name: string;
      matches: IMatch[];
      groupIndex: number;
    };

const FilterChip = ({
  label,
  active,
  onPress,
  badge,
  liveDot,
}: {
  label: string;
  active: boolean;
  onPress: () => void;
  badge?: number;
  liveDot?: boolean;
}) => {
  const colors = useColors();
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.chip,
        {
          backgroundColor: active ? colors.foreground : colors.elevated,
          borderColor: active ? colors.foreground : colors.border,
          opacity: pressed ? 0.85 : 1,
        },
      ]}
    >
      {liveDot && !active && <LiveDot size={5} />}
      <Text
        style={[
          styles.chipText,
          {
            color: active ? colors.background : colors.foreground,
          },
        ]}
      >
        {label}
      </Text>
      {badge !== undefined && badge > 0 && (
        <View
          style={[
            styles.badge,
            {
              backgroundColor: active
                ? colors.background
                : colors.live,
            },
          ]}
        >
          <Text
            style={[
              styles.badgeText,
              {
                color: active ? colors.foreground : "#FFFFFF",
              },
            ]}
          >
            {badge}
          </Text>
        </View>
      )}
    </Pressable>
  );
};

export default function ScoresScreen() {
  const colors = useColors();
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [filter, setFilter] = useState<"all" | "live" | "finished">("all");

  const query = useFootballData(selectedDate);
  const data = query.data;
  const matches = data?.matches ?? [];

  const liveMatches = useMemo(
    () => matches.filter((m) => m.isLive),
    [matches],
  );
  const finishedMatches = useMemo(
    () => matches.filter((m) => m.hasEnded),
    [matches],
  );

  const filtered = useMemo(() => {
    if (filter === "live") return liveMatches;
    if (filter === "finished") return finishedMatches;
    return matches;
  }, [matches, filter, liveMatches, finishedMatches]);

  const rows: ListRow[] = useMemo(() => {
    const flat: ListRow[] = [];
    const showHero = filter !== "live" && liveMatches.length > 0;
    if (showHero) {
      flat.push({ kind: "hero", matches: liveMatches });
    }
    const grouped = groupMatchesByLeague(filtered);
    grouped.forEach((g, idx) => {
      flat.push({
        kind: "group",
        competitionId: g.competitionId,
        name: g.leagueName,
        matches: g.matches,
        groupIndex: idx,
      });
    });
    return flat;
  }, [filtered, liveMatches, filter]);

  const subtitle = isToday(selectedDate)
    ? `Today · ${format(selectedDate, "MMM d")}`
    : format(selectedDate, "EEEE, MMM d");

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <ScreenHeader title="Scores" subtitle={subtitle} />

      <DateScroller selectedDate={selectedDate} onSelect={setSelectedDate} />

      <View style={styles.filterRow}>
        <FilterChip
          label="All"
          active={filter === "all"}
          onPress={() => setFilter("all")}
          badge={matches.length}
        />
        <FilterChip
          label="Live"
          active={filter === "live"}
          onPress={() => setFilter("live")}
          badge={liveMatches.length}
          liveDot
        />
        <FilterChip
          label="Finished"
          active={filter === "finished"}
          onPress={() => setFilter("finished")}
          badge={finishedMatches.length}
        />
      </View>

      {query.isLoading && !data ? (
        <LoadingState />
      ) : query.isError && !data ? (
        <ErrorState
          message={query.error?.message ?? "Unable to load matches"}
          onRetry={() => query.refetch()}
        />
      ) : rows.length === 0 ? (
        <EmptyState
          title={
            filter === "live"
              ? "No live matches"
              : filter === "finished"
                ? "No finished matches"
                : "No matches scheduled"
          }
          description={
            filter === "live"
              ? "Nothing kicking off right now. Try again soon."
              : "Pick a different day to find more games."
          }
          icon={filter === "live" ? "activity" : "calendar"}
        />
      ) : (
        <FlashList
          data={rows}
          keyExtractor={(item, idx) => {
            if (item.kind === "hero") return `hero-${idx}`;
            return `g-${item.competitionId}-${idx}`;
          }}
          contentContainerStyle={{
            paddingHorizontal: 0,
            paddingTop: 4,
            paddingBottom: Platform.OS === "web" ? 110 : 40,
          }}
          refreshControl={
            <RefreshControl
              refreshing={query.isFetching && !!data}
              onRefresh={() => query.refetch()}
              tintColor={colors.primary}
            />
          }
          renderItem={({ item }) => {
            if (item.kind === "hero") {
              return <LiveHeroCarousel matches={item.matches} />;
            }
            return (
              <View style={styles.bodyPad}>
                <LeagueGroup
                  competitionId={item.competitionId}
                  leagueName={item.name}
                  matches={item.matches}
                  groupIndex={item.groupIndex}
                />
              </View>
            );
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
                  Updated {format(new Date(data.fetchedAt), "HH:mm:ss")}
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
  bodyPad: {
    paddingHorizontal: 16,
  },
  filterRow: {
    flexDirection: "row",
    gap: 6,
    paddingHorizontal: 16,
    paddingTop: 6,
    paddingBottom: 8,
  },
  chip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: StyleSheet.hairlineWidth,
  },
  chipText: {
    fontSize: 11,
    fontFamily: "Inter_700Bold",
    letterSpacing: 0.3,
  },
  badge: {
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    paddingHorizontal: 4,
    alignItems: "center",
    justifyContent: "center",
  },
  badgeText: {
    fontSize: 9,
    fontFamily: "Inter_700Bold",
    letterSpacing: 0.2,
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
    fontVariant: ["tabular-nums"],
  },
});
