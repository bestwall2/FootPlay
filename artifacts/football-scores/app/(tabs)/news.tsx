import { Feather } from "@expo/vector-icons";
import { FlashList } from "@shopify/flash-list";
import { format, isToday } from "date-fns";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { MotiView } from "moti";
import React, { useMemo } from "react";
import {
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { buildCompetitionImageUrl } from "@/api/apiService";
import { LiveDot } from "@/components/LiveDot";
import { MatchProgressRing } from "@/components/MatchProgressRing";
import { ScreenHeader } from "@/components/ScreenHeader";
import {
  EmptyState,
  ErrorState,
  LoadingState,
} from "@/components/StateViews";
import { useColors } from "@/hooks/useColors";
import { useFootballData } from "@/hooks/useFootballData";
import { IMatch } from "@/types/match";
import { buildDescription, buildSubtitle } from "@/utils/storyBuilder";

interface NewsItem {
  id: string;
  match: IMatch;
  tone: "live" | "result" | "upcoming";
}

const buildHeadlines = (matches: IMatch[]): NewsItem[] => {
  const items: NewsItem[] = [];

  const live = matches.filter((m) => m.isLive).slice(0, 8);
  for (const m of live) {
    items.push({ id: `live-${m.id}`, tone: "live", match: m });
  }

  const justEnded = matches
    .filter((m) => m.hasEnded)
    .sort((a, b) => b.startTimestamp - a.startTimestamp)
    .slice(0, 12);
  for (const m of justEnded) {
    items.push({ id: `res-${m.id}`, tone: "result", match: m });
  }

  const upcoming = matches
    .filter((m) => !m.hasEnded && !m.isLive)
    .sort((a, b) => a.startTimestamp - b.startTimestamp)
    .slice(0, 8);
  for (const m of upcoming) {
    items.push({ id: `up-${m.id}`, tone: "upcoming", match: m });
  }

  return items;
};

const headlineFor = (m: IMatch): string => {
  const home = m.home.score ?? 0;
  const away = m.away.score ?? 0;
  if (m.isLive) {
    if (home === away)
      return `${m.home.shortName} ${home}–${away} ${m.away.shortName} — all square`;
    const leader = home > away ? m.home.name : m.away.name;
    return `${leader} pull ahead in ${m.competitionName} clash`;
  }
  if (m.hasEnded) {
    if (m.home.isWinner) return `${m.home.name} edge ${m.away.name} ${home}–${away}`;
    if (m.away.isWinner) return `${m.away.name} stun ${m.home.name} ${away}–${home}`;
    return `${m.home.name} share spoils with ${m.away.name} ${home}–${away}`;
  }
  return `${m.home.name} face ${m.away.name}`;
};

const HeroStory = ({ item, onPress }: { item: NewsItem; onPress: () => void }) => {
  const colors = useColors();
  const m = item.match;
  return (
    <MotiView
      from={{ opacity: 0, translateY: 8 }}
      animate={{ opacity: 1, translateY: 0 }}
      transition={{ type: "timing", duration: 360 }}
    >
      <Pressable
        onPress={onPress}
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
          colors={["rgba(255,71,87,0.22)", "rgba(255,71,87,0.04)"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={StyleSheet.absoluteFill}
          pointerEvents="none"
        />
        <View style={styles.heroTop}>
          <MatchProgressRing
            minute={m.gameTime > 0 ? m.gameTime : 0}
            label={
              m.gameTime > 0
                ? `${m.gameTime}'`
                : (m.shortStatusText || "LIVE").slice(0, 4)
            }
            size={46}
            strokeWidth={3}
          />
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
          <Text style={[styles.heroScore, { color: colors.foreground }]}>
            {`${m.home.score ?? 0}  :  ${m.away.score ?? 0}`}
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
          {headlineFor(m)}
        </Text>
        <Text
          numberOfLines={3}
          style={[styles.heroDesc, { color: colors.mutedForeground }]}
        >
          {buildDescription(m)}
        </Text>
        <View style={styles.heroCta}>
          <Text style={[styles.heroCtaText, { color: colors.live }]}>
            Read full story
          </Text>
          <Feather name="arrow-right" size={14} color={colors.live} />
        </View>
      </Pressable>
    </MotiView>
  );
};

const StoryCard = ({
  item,
  index,
  onPress,
}: {
  item: NewsItem;
  index: number;
  onPress: () => void;
}) => {
  const colors = useColors();
  const m = item.match;

  const tone = item.tone === "live"
    ? colors.live
    : item.tone === "result"
      ? colors.success
      : colors.accent;

  const showScores = m.isLive || m.hasEnded;
  const home = m.home.score ?? 0;
  const away = m.away.score ?? 0;

  return (
    <MotiView
      from={{ opacity: 0, translateY: 6 }}
      animate={{ opacity: 1, translateY: 0 }}
      transition={{
        type: "timing",
        duration: 320,
        delay: Math.min(index * 30, 360),
      }}
    >
      <Pressable
        onPress={onPress}
        style={({ pressed }) => [
          styles.card,
          {
            backgroundColor: colors.card,
            borderColor: colors.border,
            opacity: pressed ? 0.92 : 1,
          },
        ]}
      >
        {/* Image strip - team crests collage */}
        <View style={styles.imageStrip}>
          <LinearGradient
            colors={[
              item.tone === "live"
                ? "rgba(255,71,87,0.18)"
                : item.tone === "result"
                  ? "rgba(0,210,106,0.14)"
                  : "rgba(0,210,106,0.08)",
              "transparent",
            ]}
            style={StyleSheet.absoluteFill}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          />
          <View
            style={[
              styles.imageCrest,
              { backgroundColor: colors.elevated, borderColor: colors.border },
            ]}
          >
            <Image
              source={{ uri: m.home.imageUrl }}
              style={styles.imageCrestImg}
              contentFit="contain"
              transition={150}
            />
          </View>
          <View style={styles.imageCenter}>
            {showScores ? (
              <Text style={[styles.imageScore, { color: colors.foreground }]}>
                {`${home} – ${away}`}
              </Text>
            ) : (
              <Text
                style={[styles.imageVs, { color: colors.mutedForeground }]}
              >
                vs
              </Text>
            )}
          </View>
          <View
            style={[
              styles.imageCrest,
              { backgroundColor: colors.elevated, borderColor: colors.border },
            ]}
          >
            <Image
              source={{ uri: m.away.imageUrl }}
              style={styles.imageCrestImg}
              contentFit="contain"
              transition={150}
            />
          </View>

          {/* tone badge */}
          <View
            style={[
              styles.toneBadge,
              {
                backgroundColor:
                  item.tone === "live"
                    ? colors.liveSoft
                    : "rgba(0,0,0,0.35)",
              },
            ]}
          >
            {item.tone === "live" ? (
              <>
                <LiveDot size={5} />
                <Text style={[styles.toneText, { color: tone }]}>
                  {m.gameTime > 0 ? `${m.gameTime}'` : "LIVE"}
                </Text>
              </>
            ) : item.tone === "result" ? (
              <>
                <Feather name="check-circle" size={9} color={tone} />
                <Text style={[styles.toneText, { color: tone }]}>FT</Text>
              </>
            ) : (
              <>
                <Feather name="clock" size={9} color={tone} />
                <Text style={[styles.toneText, { color: tone }]}>
                  {(() => {
                    try {
                      return format(new Date(m.startTime), "HH:mm");
                    } catch {
                      return "";
                    }
                  })()}
                </Text>
              </>
            )}
          </View>

          {/* league chip top-left */}
          <View
            style={[
              styles.leagueChip,
              { backgroundColor: "rgba(0,0,0,0.40)" },
            ]}
          >
            <Image
              source={{
                uri: buildCompetitionImageUrl(m.competitionId, 1),
              }}
              style={styles.leagueChipLogo}
              contentFit="contain"
            />
          </View>
        </View>

        {/* Content */}
        <View style={styles.cardContent}>
          <Text
            numberOfLines={2}
            style={[styles.cardTitle, { color: colors.foreground }]}
          >
            {headlineFor(m)}
          </Text>
          <Text
            numberOfLines={2}
            style={[styles.cardDesc, { color: colors.mutedForeground }]}
          >
            {buildDescription(m)}
          </Text>
          <View style={styles.cardFooter}>
            <Text
              numberOfLines={1}
              style={[styles.cardSub, { color: colors.mutedForeground }]}
            >
              {buildSubtitle(m)}
            </Text>
            <View style={styles.readMore}>
              <Text style={[styles.readMoreText, { color: tone }]}>
                Read more
              </Text>
              <Feather name="arrow-right" size={11} color={tone} />
            </View>
          </View>
        </View>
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

  const goToDetail = (m: IMatch) => {
    router.push(`/news/${m.id}`);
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
            heroItem ? (
              <HeroStory
                item={heroItem}
                onPress={() => goToDetail(heroItem.match)}
              />
            ) : null
          }
          renderItem={({ item, index }) => (
            <StoryCard
              item={item}
              index={index}
              onPress={() => goToDetail(item.match)}
            />
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },

  /* Hero */
  hero: {
    borderRadius: 20,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    overflow: "hidden",
    gap: 14,
  },
  heroTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  heroComp: {
    fontSize: 11,
    fontFamily: "Inter_700Bold",
    letterSpacing: 0.6,
    textTransform: "uppercase",
    flexShrink: 1,
    textAlign: "right",
  },
  heroCrests: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 18,
  },
  heroCrestWrap: {
    width: 56,
    height: 56,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    padding: 8,
  },
  heroCrest: { width: "100%", height: "100%" },
  heroScore: {
    fontSize: 30,
    fontFamily: "Inter_700Bold",
    fontVariant: ["tabular-nums"],
    letterSpacing: -0.6,
  },
  heroTitle: {
    fontSize: 17,
    fontFamily: "Inter_700Bold",
    letterSpacing: -0.3,
    lineHeight: 23,
    textAlign: "center",
  },
  heroDesc: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    lineHeight: 19,
    textAlign: "center",
    paddingHorizontal: 4,
  },
  heroCta: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  heroCtaText: {
    fontSize: 12,
    fontFamily: "Inter_700Bold",
    letterSpacing: 0.4,
    textTransform: "uppercase",
  },

  /* Card */
  card: {
    borderRadius: 16,
    borderWidth: StyleSheet.hairlineWidth,
    marginBottom: 12,
    overflow: "hidden",
  },
  imageStrip: {
    height: 110,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
    paddingHorizontal: 18,
    position: "relative",
  },
  imageCrest: {
    width: 56,
    height: 56,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    padding: 8,
    borderWidth: StyleSheet.hairlineWidth,
  },
  imageCrestImg: { width: "100%", height: "100%" },
  imageCenter: {
    alignItems: "center",
    justifyContent: "center",
    minWidth: 80,
  },
  imageScore: {
    fontSize: 22,
    fontFamily: "Inter_700Bold",
    fontVariant: ["tabular-nums"],
    letterSpacing: -0.4,
  },
  imageVs: {
    fontSize: 13,
    fontFamily: "Inter_700Bold",
    letterSpacing: 1.2,
    textTransform: "uppercase",
  },
  toneBadge: {
    position: "absolute",
    top: 10,
    right: 10,
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 999,
  },
  toneText: {
    fontSize: 9,
    fontFamily: "Inter_700Bold",
    letterSpacing: 0.6,
    fontVariant: ["tabular-nums"],
  },
  leagueChip: {
    position: "absolute",
    top: 10,
    left: 10,
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    padding: 3,
  },
  leagueChipLogo: { width: "100%", height: "100%" },
  cardContent: {
    padding: 14,
    gap: 6,
  },
  cardTitle: {
    fontSize: 15,
    fontFamily: "Inter_700Bold",
    lineHeight: 20,
    letterSpacing: -0.2,
  },
  cardDesc: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    lineHeight: 18,
  },
  cardFooter: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 6,
    gap: 12,
  },
  cardSub: {
    fontSize: 10,
    fontFamily: "Inter_600SemiBold",
    letterSpacing: 0.4,
    textTransform: "uppercase",
    flexShrink: 1,
  },
  readMore: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  readMoreText: {
    fontSize: 10,
    fontFamily: "Inter_700Bold",
    letterSpacing: 0.4,
    textTransform: "uppercase",
  },
});
