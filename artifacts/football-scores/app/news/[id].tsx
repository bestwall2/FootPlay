import { Feather } from "@expo/vector-icons";
import { format, isToday } from "date-fns";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { router, useLocalSearchParams } from "expo-router";
import { MotiView } from "moti";
import React, { useMemo } from "react";
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { buildCompetitionImageUrl } from "@/api/apiService";
import { MatchProgressRing } from "@/components/MatchProgressRing";
import { OddsBar } from "@/components/OddsBar";
import { useColors } from "@/hooks/useColors";
import { useFootballData } from "@/hooks/useFootballData";
import { IMatch } from "@/types/match";
import {
  buildArticle,
  buildDescription,
  buildSubtitle,
} from "@/utils/storyBuilder";

const findMatch = (matches: IMatch[] | undefined, id: number) =>
  matches?.find((m) => m.id === id);

export default function NewsDetailScreen() {
  const colors = useColors();
  const params = useLocalSearchParams<{ id: string }>();
  const matchId = Number(params.id);
  const today = useMemo(() => new Date(), []);
  const query = useFootballData(today);

  const match = findMatch(query.data?.matches, matchId);

  if (!match) {
    return (
      <SafeAreaView
        style={[styles.root, { backgroundColor: colors.background }]}
        edges={["top"]}
      >
        <Header onBack={() => router.back()} />
        <View style={styles.notFound}>
          <Feather name="alert-circle" size={32} color={colors.mutedForeground} />
          <Text style={[styles.notFoundText, { color: colors.foreground }]}>
            {query.isLoading ? "Loading story…" : "Story not available"}
          </Text>
          {!query.isLoading && (
            <Pressable
              onPress={() => router.back()}
              style={[
                styles.backCta,
                { backgroundColor: colors.elevated, borderColor: colors.border },
              ]}
            >
              <Text style={[styles.backCtaText, { color: colors.foreground }]}>
                Go back
              </Text>
            </Pressable>
          )}
        </View>
      </SafeAreaView>
    );
  }

  const home = match.home.score ?? 0;
  const away = match.away.score ?? 0;
  const showScores = match.isLive || match.hasEnded;
  const description = buildDescription(match);
  const article = buildArticle(match);
  const subtitle = buildSubtitle(match);

  const tone = match.isLive
    ? colors.live
    : match.hasEnded
      ? colors.success
      : colors.accent;

  const toneSoft = match.isLive
    ? colors.liveSoft
    : "rgba(0,210,106,0.12)";

  const kickoff = (() => {
    try {
      const d = new Date(match.startTime);
      const time = format(d, "HH:mm");
      const dateLabel = isToday(d)
        ? "Today"
        : format(d, "EEEE, MMM d");
      return `${dateLabel} · ${time}`;
    } catch {
      return "";
    }
  })();

  return (
    <SafeAreaView
      style={[styles.root, { backgroundColor: colors.background }]}
      edges={["top"]}
    >
      <Header onBack={() => router.back()} />
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingBottom: Platform.OS === "web" ? 60 : 40,
        }}
      >
        {/* Hero */}
        <MotiView
          from={{ opacity: 0, translateY: 8 }}
          animate={{ opacity: 1, translateY: 0 }}
          transition={{ type: "timing", duration: 320 }}
          style={[
            styles.hero,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          <LinearGradient
            colors={
              match.isLive
                ? ["rgba(255,71,87,0.20)", "rgba(255,71,87,0.02)"]
                : ["rgba(0,210,106,0.16)", "rgba(0,210,106,0.02)"]
            }
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={StyleSheet.absoluteFill}
            pointerEvents="none"
          />

          {/* status pill / progress */}
          <View style={styles.heroTop}>
            {match.isLive ? (
              <MatchProgressRing
                minute={match.gameTime > 0 ? match.gameTime : 0}
                label={
                  match.gameTime > 0
                    ? `${match.gameTime}'`
                    : (match.shortStatusText || "LIVE").slice(0, 4)
                }
                size={48}
                strokeWidth={3}
              />
            ) : (
              <View
                style={[
                  styles.statusPill,
                  { backgroundColor: toneSoft, borderColor: tone },
                ]}
              >
                <Feather
                  name={match.hasEnded ? "check-circle" : "clock"}
                  size={11}
                  color={tone}
                />
                <Text style={[styles.statusPillText, { color: tone }]}>
                  {match.hasEnded ? "Full Time" : "Upcoming"}
                </Text>
              </View>
            )}
            <View
              style={[
                styles.compChip,
                { backgroundColor: colors.elevated, borderColor: colors.border },
              ]}
            >
              <View style={[styles.compLogoWrap, { backgroundColor: colors.background }]}>
                <Image
                  source={{
                    uri: buildCompetitionImageUrl(match.competitionId, 1),
                  }}
                  style={styles.compLogo}
                  contentFit="contain"
                  transition={150}
                />
              </View>
              <Text
                numberOfLines={1}
                style={[styles.compName, { color: colors.foreground }]}
              >
                {match.competitionName}
              </Text>
            </View>
          </View>

          {/* Teams + score */}
          <View style={styles.matchup}>
            <TeamSide
              name={match.home.name}
              imageUrl={match.home.imageUrl}
              dim={match.hasEnded && !match.home.isWinner}
              winner={match.hasEnded && match.home.isWinner}
            />
            <View style={styles.scoreCol}>
              {showScores ? (
                <>
                  <Text
                    style={[styles.scoreText, { color: colors.foreground }]}
                  >
                    {`${home}  :  ${away}`}
                  </Text>
                  {match.isLive && match.gameTimeDisplay !== "" && (
                    <Text
                      style={[styles.scoreSub, { color: colors.live }]}
                      numberOfLines={1}
                    >
                      {match.gameTimeDisplay || "Live"}
                    </Text>
                  )}
                </>
              ) : (
                <>
                  <Text style={[styles.kickoffTime, { color: colors.foreground }]}>
                    {(() => {
                      try {
                        return format(new Date(match.startTime), "HH:mm");
                      } catch {
                        return "—";
                      }
                    })()}
                  </Text>
                  <Text
                    style={[styles.scoreSub, { color: colors.mutedForeground }]}
                  >
                    Kickoff
                  </Text>
                </>
              )}
            </View>
            <TeamSide
              name={match.away.name}
              imageUrl={match.away.imageUrl}
              dim={match.hasEnded && !match.away.isWinner}
              winner={match.hasEnded && match.away.isWinner}
            />
          </View>

          {/* meta */}
          <View
            style={[
              styles.metaRow,
              { borderTopColor: colors.border },
            ]}
          >
            <MetaItem
              icon="calendar"
              label={kickoff}
              color={colors.mutedForeground}
            />
            {match.roundName !== "" && (
              <MetaItem
                icon="hash"
                label={match.roundName}
                color={colors.mutedForeground}
              />
            )}
          </View>
        </MotiView>

        {/* Headline + Lead */}
        <View style={styles.body}>
          <Text style={[styles.kicker, { color: tone }]}>{subtitle}</Text>
          <Text style={[styles.headline, { color: colors.foreground }]}>
            {makeHeadline(match)}
          </Text>

          <Text
            style={[styles.lead, { color: colors.mutedForeground }]}
          >
            {description}
          </Text>

          {/* Article paragraphs */}
          {article.slice(1).map((para, i) => (
            <Text
              key={i}
              style={[styles.paragraph, { color: colors.foreground }]}
            >
              {para}
            </Text>
          ))}

          {/* Odds */}
          {match.odds && (
            <View
              style={[
                styles.oddsCard,
                { backgroundColor: colors.card, borderColor: colors.border },
              ]}
            >
              <Text
                style={[styles.oddsTitle, { color: colors.mutedForeground }]}
              >
                Match Odds
              </Text>
              <OddsBar odds={match.odds} />
            </View>
          )}

          {/* Read more / source */}
          <View
            style={[
              styles.footer,
              { borderTopColor: colors.border },
            ]}
          >
            <Feather name="info" size={12} color={colors.mutedForeground} />
            <Text
              style={[styles.footerText, { color: colors.mutedForeground }]}
            >
              Auto-generated from live KarimTV match data
            </Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const makeHeadline = (m: IMatch): string => {
  const h = m.home.score ?? 0;
  const a = m.away.score ?? 0;
  if (m.isLive) {
    if (h === a) return `${m.home.name} & ${m.away.name} locked at ${h}–${a}`;
    const leader = h > a ? m.home.name : m.away.name;
    return `${leader} lead in tense ${m.competitionName} clash`;
  }
  if (m.hasEnded) {
    if (h === a) return `${m.home.name} share spoils with ${m.away.name}`;
    const winner = m.home.isWinner ? m.home.name : m.away.name;
    const loser = m.home.isWinner ? m.away.name : m.home.name;
    const wS = m.home.isWinner ? h : a;
    const lS = m.home.isWinner ? a : h;
    if (Math.abs(h - a) >= 3) {
      return `${winner} dismantle ${loser} ${wS}–${lS}`;
    }
    return `${winner} edge ${loser} ${wS}–${lS}`;
  }
  return `${m.home.name} face ${m.away.name}`;
};

const Header = ({ onBack }: { onBack: () => void }) => {
  const colors = useColors();
  return (
    <View style={[styles.header, { borderBottomColor: colors.border }]}>
      <Pressable
        onPress={onBack}
        style={({ pressed }) => [
          styles.backBtn,
          {
            backgroundColor: colors.card,
            borderColor: colors.border,
            opacity: pressed ? 0.7 : 1,
          },
        ]}
        hitSlop={10}
      >
        <Feather name="chevron-left" size={20} color={colors.foreground} />
      </Pressable>
      <Text style={[styles.headerTitle, { color: colors.foreground }]}>
        Story
      </Text>
      <View style={styles.backBtnPlaceholder} />
    </View>
  );
};

const TeamSide = ({
  name,
  imageUrl,
  dim,
  winner,
}: {
  name: string;
  imageUrl: string;
  dim: boolean;
  winner: boolean;
}) => {
  const colors = useColors();
  return (
    <View style={styles.teamSide}>
      <View
        style={[
          styles.teamCrestWrap,
          { backgroundColor: colors.elevated, borderColor: colors.border },
        ]}
      >
        <Image
          source={{ uri: imageUrl }}
          style={styles.teamCrest}
          contentFit="contain"
          transition={180}
        />
      </View>
      <Text
        numberOfLines={2}
        style={[
          styles.teamName,
          {
            color: dim ? colors.mutedForeground : colors.foreground,
            fontFamily: winner ? "Inter_700Bold" : "Inter_600SemiBold",
          },
        ]}
      >
        {name}
      </Text>
      {winner && (
        <View style={styles.winnerRow}>
          <View style={[styles.winnerDot, { backgroundColor: colors.success }]} />
          <Text style={[styles.winnerText, { color: colors.success }]}>
            Winner
          </Text>
        </View>
      )}
    </View>
  );
};

const MetaItem = ({
  icon,
  label,
  color,
}: {
  icon: keyof typeof Feather.glyphMap;
  label: string;
  color: string;
}) => (
  <View style={styles.metaItem}>
    <Feather name={icon} size={12} color={color} />
    <Text style={[styles.metaText, { color }]} numberOfLines={1}>
      {label}
    </Text>
  </View>
);

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 14,
    paddingTop: 6,
    paddingBottom: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 12,
    borderWidth: StyleSheet.hairlineWidth,
    alignItems: "center",
    justifyContent: "center",
  },
  backBtnPlaceholder: { width: 36, height: 36 },
  headerTitle: {
    fontSize: 14,
    fontFamily: "Inter_700Bold",
    letterSpacing: 0.4,
    textTransform: "uppercase",
  },
  hero: {
    margin: 14,
    borderRadius: 18,
    padding: 16,
    borderWidth: StyleSheet.hairlineWidth,
    overflow: "hidden",
    gap: 18,
  },
  heroTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
  },
  statusPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    borderWidth: StyleSheet.hairlineWidth,
  },
  statusPillText: {
    fontSize: 11,
    fontFamily: "Inter_700Bold",
    letterSpacing: 0.5,
    textTransform: "uppercase",
  },
  compChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingLeft: 4,
    paddingRight: 12,
    paddingVertical: 4,
    borderRadius: 999,
    borderWidth: StyleSheet.hairlineWidth,
    flexShrink: 1,
  },
  compLogoWrap: {
    width: 26,
    height: 26,
    borderRadius: 13,
    alignItems: "center",
    justifyContent: "center",
    padding: 3,
  },
  compLogo: { width: "100%", height: "100%" },
  compName: {
    fontSize: 12,
    fontFamily: "Inter_600SemiBold",
    flexShrink: 1,
  },
  matchup: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  teamSide: {
    flex: 1,
    alignItems: "center",
    gap: 8,
  },
  teamCrestWrap: {
    width: 64,
    height: 64,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    padding: 8,
    borderWidth: StyleSheet.hairlineWidth,
  },
  teamCrest: { width: "100%", height: "100%" },
  teamName: {
    fontSize: 13,
    textAlign: "center",
    letterSpacing: -0.1,
    paddingHorizontal: 4,
  },
  winnerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  winnerDot: {
    width: 5,
    height: 5,
    borderRadius: 3,
  },
  winnerText: {
    fontSize: 9,
    fontFamily: "Inter_700Bold",
    letterSpacing: 0.6,
    textTransform: "uppercase",
  },
  scoreCol: {
    minWidth: 96,
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
  },
  scoreText: {
    fontSize: 30,
    fontFamily: "Inter_700Bold",
    fontVariant: ["tabular-nums"],
    letterSpacing: -0.8,
  },
  kickoffTime: {
    fontSize: 26,
    fontFamily: "Inter_700Bold",
    fontVariant: ["tabular-nums"],
    letterSpacing: -0.4,
  },
  scoreSub: {
    fontSize: 10,
    fontFamily: "Inter_700Bold",
    letterSpacing: 0.6,
    textTransform: "uppercase",
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 16,
    paddingTop: 12,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  metaItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  metaText: {
    fontSize: 11,
    fontFamily: "Inter_500Medium",
    letterSpacing: 0.2,
  },
  body: {
    paddingHorizontal: 16,
    paddingTop: 4,
    gap: 12,
  },
  kicker: {
    fontSize: 11,
    fontFamily: "Inter_700Bold",
    letterSpacing: 0.7,
    textTransform: "uppercase",
  },
  headline: {
    fontSize: 22,
    fontFamily: "Inter_700Bold",
    letterSpacing: -0.5,
    lineHeight: 28,
  },
  lead: {
    fontSize: 15,
    fontFamily: "Inter_500Medium",
    lineHeight: 22,
    letterSpacing: -0.1,
  },
  paragraph: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    lineHeight: 21,
    letterSpacing: -0.05,
  },
  oddsCard: {
    marginTop: 8,
    padding: 14,
    borderRadius: 14,
    borderWidth: StyleSheet.hairlineWidth,
    gap: 10,
  },
  oddsTitle: {
    fontSize: 11,
    fontFamily: "Inter_700Bold",
    letterSpacing: 0.6,
    textTransform: "uppercase",
  },
  footer: {
    marginTop: 16,
    paddingTop: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  footerText: {
    fontSize: 11,
    fontFamily: "Inter_500Medium",
  },
  notFound: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 16,
    paddingHorizontal: 24,
  },
  notFoundText: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
    textAlign: "center",
  },
  backCta: {
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: StyleSheet.hairlineWidth,
  },
  backCtaText: {
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
  },
});

