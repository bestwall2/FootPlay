import { Image } from "expo-image";
import { format } from "date-fns";
import { MotiView } from "moti";
import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { buildCompetitionImageUrl } from "@/api/apiService";
import { LiveDot } from "@/components/LiveDot";
import { MatchProgressRing } from "@/components/MatchProgressRing";
import { OddsBar } from "@/components/OddsBar";
import { useColors } from "@/hooks/useColors";
import { useSettingsStore } from "@/store/settingsStore";
import { IMatch } from "@/types/match";

interface Props {
  competitionId: number;
  leagueName: string;
  matches: IMatch[];
  onMatchPress?: (match: IMatch) => void;
  groupIndex?: number;
}

function statusLabel(match: IMatch): string {
  if (match.isLive) {
    if (match.statusText) return match.statusText;
    if (match.gameTime > 0) return `${match.gameTime}'`;
    return "Live";
  }
  if (match.hasEnded) return "Full Time";
  return "";
}

function timeLabel(match: IMatch): string {
  try {
    return format(new Date(match.startTime), "HH:mm");
  } catch {
    return "";
  }
}

const MatchRow = ({
  match,
  showDivider,
  onPress,
  showOdds,
}: {
  match: IMatch;
  showDivider: boolean;
  onPress?: (m: IMatch) => void;
  showOdds: boolean;
}) => {
  const colors = useColors();
  const live = match.isLive;
  const ended = match.hasEnded;
  const showScores = live || ended;

  const homeDim = ended && !match.home.isWinner;
  const awayDim = ended && !match.away.isWinner;

  const edgeLabel = live
    ? match.gameTime > 0
      ? `${match.gameTime}'`
      : "LIVE"
    : ended
      ? "FT"
      : timeLabel(match);

  const edgeColor = live
    ? colors.live
    : ended
      ? colors.mutedForeground
      : colors.foreground;

  const centerStatus = statusLabel(match);

  return (
    <Pressable
      onPress={() => onPress?.(match)}
      style={({ pressed }) => [
        styles.matchRow,
        {
          borderTopColor: colors.border,
          borderTopWidth: showDivider ? StyleSheet.hairlineWidth : 0,
          opacity: pressed ? 0.85 : 1,
        },
      ]}
    >
      {live && (
        <View
          style={[
            styles.liveStripe,
            { backgroundColor: colors.live },
          ]}
        />
      )}

      <View style={styles.matchInner}>
        <View style={styles.edge}>
          {live ? (
            <MatchProgressRing
              minute={match.gameTime > 0 ? match.gameTime : 0}
              label={
                match.gameTime > 0
                  ? `${match.gameTime}'`
                  : (match.shortStatusText || "LIVE").slice(0, 4)
              }
              size={36}
              strokeWidth={2.5}
            />
          ) : (
            <Text
              style={[
                styles.edgeText,
                {
                  color: edgeColor,
                  fontFamily: "Inter_600SemiBold",
                },
              ]}
            >
              {edgeLabel}
            </Text>
          )}
        </View>

        <View style={[styles.team, styles.teamLeft]}>
          <Text
            numberOfLines={1}
            style={[
              styles.teamName,
              {
                color: homeDim
                  ? colors.mutedForeground
                  : colors.foreground,
                fontFamily: match.home.isWinner
                  ? "Inter_700Bold"
                  : "Inter_500Medium",
                textAlign: "right",
              },
            ]}
          >
            {match.home.name}
          </Text>
          <View
            style={[
              styles.crestWrap,
              { backgroundColor: colors.elevated },
            ]}
          >
            <Image
              source={{ uri: match.home.imageUrl }}
              style={styles.crest}
              contentFit="contain"
              transition={150}
            />
          </View>
        </View>

        <View style={styles.center}>
          {showScores ? (
            <View style={styles.scoreRow}>
              <Text
                style={[
                  styles.scoreNum,
                  {
                    color: homeDim
                      ? colors.mutedForeground
                      : colors.foreground,
                  },
                ]}
              >
                {match.home.score ?? 0}
              </Text>
              <Text
                style={[
                  styles.scoreSep,
                  { color: colors.mutedForeground },
                ]}
              >
                −
              </Text>
              <Text
                style={[
                  styles.scoreNum,
                  {
                    color: awayDim
                      ? colors.mutedForeground
                      : colors.foreground,
                  },
                ]}
              >
                {match.away.score ?? 0}
              </Text>
            </View>
          ) : (
            <Text style={[styles.vsText, { color: colors.mutedForeground }]}>
              vs
            </Text>
          )}
          {centerStatus !== "" && (
            <Text
              numberOfLines={1}
              style={[
                styles.statusText,
                {
                  color: live
                    ? colors.live
                    : colors.mutedForeground,
                },
              ]}
            >
              {centerStatus}
            </Text>
          )}
        </View>

        <View style={[styles.team, styles.teamRight]}>
          <View
            style={[
              styles.crestWrap,
              { backgroundColor: colors.elevated },
            ]}
          >
            <Image
              source={{ uri: match.away.imageUrl }}
              style={styles.crest}
              contentFit="contain"
              transition={150}
            />
          </View>
          <Text
            numberOfLines={1}
            style={[
              styles.teamName,
              {
                color: awayDim
                  ? colors.mutedForeground
                  : colors.foreground,
                fontFamily: match.away.isWinner
                  ? "Inter_700Bold"
                  : "Inter_500Medium",
                textAlign: "left",
              },
            ]}
          >
            {match.away.name}
          </Text>
        </View>
      </View>

      {showOdds && match.odds && (
        <View
          style={[
            styles.oddsWrap,
            { borderTopColor: colors.border },
          ]}
        >
          <OddsBar odds={match.odds} />
        </View>
      )}
    </Pressable>
  );
};

export function LeagueGroup({
  competitionId,
  leagueName,
  matches,
  onMatchPress,
  groupIndex = 0,
}: Props) {
  const colors = useColors();
  const showOdds = useSettingsStore((s) => s.showOddsEnabled);
  const liveCount = matches.filter((m) => m.isLive).length;

  return (
    <MotiView
      from={{ opacity: 0, translateY: 8 }}
      animate={{ opacity: 1, translateY: 0 }}
      transition={{
        type: "timing",
        duration: 280,
        delay: Math.min(groupIndex * 40, 320),
      }}
      style={[
        styles.card,
        { backgroundColor: colors.card },
      ]}
    >
      {/* Header strip */}
      <View
        style={[
          styles.header,
          { borderBottomColor: colors.border },
        ]}
      >
        <View style={styles.dots}>
          <View style={[styles.dot, { backgroundColor: colors.mutedForeground }]} />
          <View style={[styles.dot, { backgroundColor: colors.mutedForeground }]} />
          <View style={[styles.dot, { backgroundColor: colors.mutedForeground }]} />
        </View>
        <View style={styles.headerRight}>
          {liveCount > 0 && (
            <View
              style={[
                styles.liveBadge,
                { backgroundColor: colors.liveSoft },
              ]}
            >
              <LiveDot size={5} />
              <Text style={[styles.liveText, { color: colors.live }]}>
                {liveCount} LIVE
              </Text>
            </View>
          )}
          <Text style={[styles.totalText, { color: colors.mutedForeground }]}>
            {matches.length}
          </Text>
          <Text
            numberOfLines={1}
            style={[styles.leagueName, { color: colors.foreground }]}
          >
            {leagueName}
          </Text>
          <View
            style={[
              styles.logoWrap,
              { backgroundColor: colors.elevated },
            ]}
          >
            <Image
              source={{ uri: buildCompetitionImageUrl(competitionId, 1) }}
              style={styles.logo}
              contentFit="contain"
              transition={150}
            />
          </View>
        </View>
      </View>

      {matches.map((m, i) => (
        <MatchRow
          key={m.id}
          match={m}
          showDivider={i > 0}
          onPress={onMatchPress}
          showOdds={showOdds}
        />
      ))}
    </MotiView>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 14,
    overflow: "hidden",
    marginBottom: 10,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  dots: {
    flexDirection: "row",
    gap: 3,
  },
  dot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    opacity: 0.65,
  },
  headerRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    flexShrink: 1,
  },
  liveBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  liveText: {
    fontSize: 9,
    fontFamily: "Inter_700Bold",
    letterSpacing: 0.7,
  },
  totalText: {
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
    letterSpacing: 0.3,
    fontVariant: ["tabular-nums"],
  },
  leagueName: {
    fontSize: 14,
    fontFamily: "Inter_700Bold",
    letterSpacing: -0.1,
    flexShrink: 1,
  },
  logoWrap: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
    padding: 4,
  },
  logo: {
    width: "100%",
    height: "100%",
  },
  matchRow: {
    position: "relative",
  },
  liveStripe: {
    position: "absolute",
    left: 0,
    top: 0,
    bottom: 0,
    width: 3,
  },
  matchInner: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 11,
    paddingHorizontal: 12,
  },
  edge: {
    width: 38,
    alignItems: "center",
    justifyContent: "center",
  },
  edgeText: {
    fontSize: 11,
    fontVariant: ["tabular-nums"],
    letterSpacing: 0.4,
  },
  team: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    minWidth: 0,
  },
  teamLeft: {
    justifyContent: "flex-end",
  },
  teamRight: {
    justifyContent: "flex-start",
  },
  teamName: {
    fontSize: 13,
    flexShrink: 1,
    letterSpacing: -0.1,
  },
  crestWrap: {
    width: 24,
    height: 24,
    borderRadius: 6,
    alignItems: "center",
    justifyContent: "center",
    padding: 3,
  },
  crest: {
    width: "100%",
    height: "100%",
  },
  center: {
    minWidth: 76,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 6,
  },
  scoreRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  scoreNum: {
    fontSize: 18,
    fontFamily: "Inter_700Bold",
    fontVariant: ["tabular-nums"],
    minWidth: 14,
    textAlign: "center",
  },
  scoreSep: {
    fontSize: 15,
    fontFamily: "Inter_500Medium",
    marginTop: -2,
  },
  vsText: {
    fontSize: 12,
    fontFamily: "Inter_600SemiBold",
    letterSpacing: 0.5,
    textTransform: "uppercase",
  },
  statusText: {
    fontSize: 9,
    fontFamily: "Inter_600SemiBold",
    letterSpacing: 0.5,
    marginTop: 2,
    textTransform: "uppercase",
  },
  oddsWrap: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
});
