import { format, isToday } from "date-fns";
import { FlashList } from "@shopify/flash-list";
import { LinearGradient } from "expo-linear-gradient";
import { Image } from "expo-image";
import { Feather } from "@expo/vector-icons";
import { MotiView } from "moti";
import React, { useMemo } from "react";
import {
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { LiveDot } from "@/components/LiveDot";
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
  match: IMatch;
}

const headlineFor = (m: IMatch): string => {
  const home = m.home.score ?? 0;
  const away = m.away.score ?? 0;
  if (m.isLive) {
    return `${m.home.name} ${home}–${away} ${m.away.name}`;
  }
  if (m.hasEnded) {
    if (m.home.isWinner) return `${m.home.name} edge ${m.away.name} ${home}–${away}`;
    if (m.away.isWinner) return `${m.away.name} stun ${m.home.name} ${away}–${home}`;
    return `${m.home.name} share spoils with ${m.away.name} ${home}–${away}`;
  }
  return `${m.home.name} face ${m.away.name}`;
};

const buildHeadlines = (matches: IMatch[]): NewsItem[] => {
  const items: NewsItem[] = [];

  const live = matches.filter((m) => m.isLive).slice(0, 8);
  for (const m of live) {
    items.push({
      id: `live-${m.id}`,
      title: headlineFor(m),
      subtitle: m.competitionName,
      meta: m.gameTimeDisplay || m.shortStatusText || "LIVE",
      icon: "activity",
      tone: "live",
      match: m,
    });
  }

  const justEnded = matches
    .filter((m) => m.hasEnded)
    .sort((a, b) => b.startTimestamp - a.startTimestamp)
    .slice(0, 12);
  for (const m of justEnded) {
    items.push({
      id: `res-${m.id}`,
      title: headlineFor(m),
      subtitle: m.competitionName,
      meta: format(new Date(m.startTime), "HH:mm"),
      icon: "check-circle",
      tone: "result",
      match: m,
    });
  }

  const upcoming = matches
    .filter((m) => !m.hasEnded && !m.isLive)
    .sort((a, b) => a.startTimestamp - b.startTimestamp)
    .slice(0, 8);
  for (const m of upcoming) {
    items.push({
      id: `up-${m.id}`,
      title: headlineFor(m),
      subtitle: m.competitionName,
      meta: format(new Date(m.startTime), "HH:mm"),
      icon: "clock",
      tone: "upcoming",
      match: m,
    });
  }

  return items;
};

const HeroStory = ({ item }: { item: NewsItem }) => {
  const colors = useColors();
  const m = item.match;
  return (
    <MotiView
      from={{ opacity: 0, translateY: 8 }}
      animate={{ opacity: 1, translateY: 0 }}
      transition={{ type: "timing", duration: 360 }}
    >
      <Pressable
        style={({ pressed }) => [
          styles.hero,
          {
            backgroundColor: colors.card,
            borderColor: colors.live,
            opacity: pressed ? 0.95 : 1,
          },
        ]}
      >
        <LinearGradient
          colors={["rgba(239,68,68,0.22)", "rgba(239,68,68,0.04)"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={StyleSheet.absoluteFill}
          pointerEvents="none"
        />
        <View style={styles.heroTop}>
          <View style={styles.liveBadge}>
            <LiveDot size={6} />
            <Text style={[styles.liveText, { color: colors.live }]}>
              {item.meta}
            </Text>
          </View>
          <Text
            numberOfLines={1}
            style={[styles.heroComp, { color: colors.mutedForeground }]}
          >
            {m.competitionName}
          </Text>
        </View>
        <View style={styles.heroCrests}>
          <View
            style={[
              styles.heroCrestWrap,
              { backgroundColor: colors.elevated },
            ]}
          >
            <Image
              source={{ uri: m.home.imageUrl }}
              style={styles.heroCrest}
              contentFit="contain"
            />
          </View>
          <Text
            style={[styles.heroScore, { color: colors.foreground }]}
          >
            {`${m.home.score ?? 0} : ${m.away.score ?? 0}`}
          </Text>
          <View
            style={[
              styles.heroCrestWrap,
              { backgroundColor: colors.elevated },
            ]}
          >
            <Image
              source={{ uri: m.away.imageUrl }}
              style={styles.heroCrest}
              contentFit="contain"
            />
          </View>
        </View>
        <Text
          numberOfLines={2}
          style={[styles.heroTitle, { color: colors.foreground }]}
        >
          {item.title}
        </Text>
      </Pressable>
    </MotiView>
  );
};

export default function NewsScreen() {
  const colors = useColors();
  const today = useMemo(() => new Date(), []);
  const query = useFootballData(today);

  const headlines = useMemo(
    () => (query.data ? buildHeadlines(query.data.matches) : []),
    [query.data],
  );

  const heroItem = headlines.find((h) => h.tone === "live");
  const restHeadlines = heroItem
    ? headlines.filter((h) => h.id !== heroItem.id)
    : headlines;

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
        <LoadingState label="Building today's headlines…" count={4} />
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
          data={restHeadlines}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{
            paddingHorizontal: 16,
            paddingTop: 8,
            paddingBottom: Platform.OS === "web" ? 110 : 40,
          }}
          ListHeaderComponent={
            heroItem ? <HeroStory item={heroItem} /> : null
          }
          renderItem={({ item, index }) => (
            <MotiView
              from={{ opacity: 0, translateY: 6 }}
              animate={{ opacity: 1, translateY: 0 }}
              transition={{
                type: "timing",
                duration: 320,
                delay: Math.min(index * 30, 360),
              }}
            >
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
                        item.tone === "live"
                          ? colors.liveSoft
                          : "transparent",
                    },
                  ]}
                >
                  {item.meta}
                </Text>
              </View>
            </MotiView>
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
  hero: {
    borderRadius: 20,
    padding: 16,
    marginBottom: 14,
    borderWidth: 1,
    overflow: "hidden",
    gap: 16,
  },
  heroTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  liveBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  liveText: {
    fontSize: 11,
    fontFamily: "Inter_700Bold",
    letterSpacing: 0.6,
    textTransform: "uppercase",
    fontVariant: ["tabular-nums"],
  },
  heroComp: {
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
    letterSpacing: 0.6,
    textTransform: "uppercase",
    flexShrink: 1,
    textAlign: "right",
  },
  heroCrests: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 16,
  },
  heroCrestWrap: {
    width: 56,
    height: 56,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    padding: 8,
  },
  heroCrest: {
    width: "100%",
    height: "100%",
  },
  heroScore: {
    fontSize: 32,
    fontFamily: "Inter_700Bold",
    fontVariant: ["tabular-nums"],
    letterSpacing: -0.8,
  },
  heroTitle: {
    fontSize: 16,
    fontFamily: "Inter_600SemiBold",
    letterSpacing: -0.2,
    lineHeight: 22,
    textAlign: "center",
  },
  card: {
    flexDirection: "row",
    gap: 12,
    padding: 14,
    borderRadius: 14,
    borderWidth: StyleSheet.hairlineWidth,
    marginBottom: 8,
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
    letterSpacing: -0.1,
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
    fontVariant: ["tabular-nums"],
  },
});
