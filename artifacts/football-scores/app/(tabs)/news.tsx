import { format, isToday } from "date-fns";
import { FlashList } from "@shopify/flash-list";
import { Feather } from "@expo/vector-icons";
import React, { useMemo } from "react";
import { Platform, StyleSheet, Text, View } from "react-native";

import { ScreenHeader } from "@/components/ScreenHeader";
import {
  EmptyState,
  ErrorState,
  LoadingState,
} from "@/components/StateViews";
import { useColors } from "@/hooks/useColors";
import { useFootballData } from "@/hooks/useFootballData";
import { IMatch } from "@/types/match";

interface NewsItem {
  id: string;
  title: string;
  subtitle: string;
  meta: string;
  icon: keyof typeof Feather.glyphMap;
  tone: "live" | "result" | "upcoming";
}

const buildHeadlines = (matches: IMatch[]): NewsItem[] => {
  const items: NewsItem[] = [];

  const live = matches.filter((m) => m.isLive).slice(0, 6);
  for (const m of live) {
    const home = m.home.score ?? 0;
    const away = m.away.score ?? 0;
    items.push({
      id: `live-${m.id}`,
      title: `${m.home.name} ${home}–${away} ${m.away.name}`,
      subtitle: `${m.competitionName} · live now`,
      meta: m.gameTimeDisplay || m.shortStatusText || "LIVE",
      icon: "activity",
      tone: "live",
    });
  }

  const justEnded = matches
    .filter((m) => m.hasEnded)
    .sort((a, b) => b.startTimestamp - a.startTimestamp)
    .slice(0, 8);
  for (const m of justEnded) {
    const home = m.home.score ?? 0;
    const away = m.away.score ?? 0;
    const winner =
      m.home.isWinner
        ? `${m.home.name} beat ${m.away.name}`
        : m.away.isWinner
          ? `${m.away.name} beat ${m.home.name}`
          : `${m.home.name} drew ${m.away.name}`;
    items.push({
      id: `res-${m.id}`,
      title: `${winner} ${home}–${away}`,
      subtitle: m.competitionName,
      meta: format(new Date(m.startTime), "HH:mm"),
      icon: "check-circle",
      tone: "result",
    });
  }

  const upcoming = matches
    .filter((m) => !m.hasEnded && !m.isLive)
    .sort((a, b) => a.startTimestamp - b.startTimestamp)
    .slice(0, 6);
  for (const m of upcoming) {
    items.push({
      id: `up-${m.id}`,
      title: `${m.home.name} vs ${m.away.name}`,
      subtitle: m.competitionName,
      meta: format(new Date(m.startTime), "HH:mm"),
      icon: "clock",
      tone: "upcoming",
    });
  }

  return items;
};

export default function NewsScreen() {
  const colors = useColors();
  const today = useMemo(() => new Date(), []);
  const query = useFootballData(today);

  const headlines = useMemo(
    () => (query.data ? buildHeadlines(query.data.matches) : []),
    [query.data],
  );

  const subtitle = isToday(today)
    ? "Today's matchday brief"
    : format(today, "EEEE, MMM d");

  const toneColor = (tone: NewsItem["tone"]) => {
    if (tone === "live") return colors.live;
    if (tone === "result") return colors.success;
    return colors.accent;
  };

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <ScreenHeader title="News" subtitle={subtitle} />

      {query.isLoading && !query.data ? (
        <LoadingState label="Building today's headlines…" />
      ) : query.isError && !query.data ? (
        <ErrorState
          message={query.error?.message ?? "Unable to load news"}
          onRetry={() => query.refetch()}
        />
      ) : headlines.length === 0 ? (
        <EmptyState
          title="No headlines yet"
          description="Live results and recent finals will appear here as the day unfolds."
          icon="zap"
        />
      ) : (
        <FlashList
          data={headlines}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{
            paddingHorizontal: 16,
            paddingTop: 8,
            paddingBottom: Platform.OS === "web" ? 100 : 32,
          }}
          renderItem={({ item }) => (
            <View
              style={[
                styles.card,
                {
                  backgroundColor: colors.card,
                  borderColor: colors.border,
                },
              ]}
            >
              <View
                style={[
                  styles.iconBubble,
                  {
                    backgroundColor: colors.elevated,
                    borderColor: colors.border,
                  },
                ]}
              >
                <Feather
                  name={item.icon}
                  size={16}
                  color={toneColor(item.tone)}
                />
              </View>
              <View style={styles.cardText}>
                <Text
                  numberOfLines={2}
                  style={[styles.title, { color: colors.foreground }]}
                >
                  {item.title}
                </Text>
                <Text
                  numberOfLines={1}
                  style={[styles.sub, { color: colors.mutedForeground }]}
                >
                  {item.subtitle}
                </Text>
              </View>
              <Text
                style={[
                  styles.meta,
                  {
                    color: toneColor(item.tone),
                    backgroundColor:
                      item.tone === "live" ? colors.liveSoft : "transparent",
                  },
                ]}
              >
                {item.meta}
              </Text>
            </View>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  card: {
    flexDirection: "row",
    gap: 12,
    padding: 14,
    borderRadius: 14,
    borderWidth: StyleSheet.hairlineWidth,
    marginBottom: 10,
    alignItems: "center",
  },
  iconBubble: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: StyleSheet.hairlineWidth,
  },
  cardText: {
    flex: 1,
  },
  title: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
    lineHeight: 19,
  },
  sub: {
    fontSize: 12,
    fontFamily: "Inter_500Medium",
    marginTop: 3,
  },
  meta: {
    fontSize: 11,
    fontFamily: "Inter_700Bold",
    letterSpacing: 0.6,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    overflow: "hidden",
  },
});
