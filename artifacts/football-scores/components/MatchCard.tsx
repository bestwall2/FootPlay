import { Image } from "expo-image";
import { format } from "date-fns";
import { MotiView } from "moti";
import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { LiveDot } from "@/components/LiveDot";
import { OddsBar } from "@/components/OddsBar";
import { useColors } from "@/hooks/useColors";
import { useSettingsStore } from "@/store/settingsStore";
import { IMatch } from "@/types/match";

interface Props {
  match: IMatch;
  onPress?: (match: IMatch) => void;
  index?: number;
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

export function MatchCard({ match, onPress, index = 0 }: Props) {
  const colors = useColors();
  const showOdds = useSettingsStore((s) => s.showOddsEnabled);

  const live = match.isLive;
  const ended = match.hasEnded;
  const showScores = live || ended;

  const homeDim = ended && !match.home.isWinner;
  const awayDim = ended && !match.away.isWinner;

  // Edge label: live minute, kickoff time, or empty for finished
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
    <MotiView
      from={{ opacity: 0, translateY: 6 }}
      animate={{ opacity: 1, translateY: 0 }}
      transition={{
        type: "timing",
        duration: 280,
        delay: Math.min(index * 22, 320),
      }}
    >
      <Pressable
        onPress={() => onPress?.(match)}
        style={({ pressed }) => [
          styles.card,
          {
            backgroundColor: colors.card,
            opacity: pressed ? 0.88 : 1,
          },
        ]}
      >
        <View style={styles.row}>
          {/* Edge: minute / time / FT */}
          <View style={styles.edge}>
            {live && (
              <View style={styles.liveDotWrap}>
                <LiveDot size={5} />
              </View>
            )}
            <Text
              style={[
                styles.edgeText,
                {
                  color: edgeColor,
                  fontFamily: live
                    ? "Inter_700Bold"
                    : "Inter_600SemiBold",
                },
              ]}
            >
              {edgeLabel}
            </Text>
          </View>

          {/* Home team */}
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

          {/* Center: score + status */}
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
              <Text
                style={[
                  styles.vsText,
                  { color: colors.mutedForeground },
                ]}
              >
                vs
              </Text>
            )}
            {centerStatus !== "" && (
              <Text
                style={[
                  styles.statusText,
                  {
                    color: live
                      ? colors.live
                      : colors.mutedForeground,
                  },
                ]}
                numberOfLines={1}
              >
                {centerStatus}
              </Text>
            )}
          </View>

          {/* Away team */}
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
    </MotiView>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 12,
    marginBottom: 6,
    overflow: "hidden",
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
  },
  edge: {
    width: 38,
    alignItems: "center",
    justifyContent: "center",
  },
  liveDotWrap: {
    marginBottom: 2,
  },
  edgeText: {
    fontSize: 12,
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
    width: 26,
    height: 26,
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
    minWidth: 78,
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
    fontSize: 19,
    fontFamily: "Inter_700Bold",
    fontVariant: ["tabular-nums"],
    minWidth: 14,
    textAlign: "center",
  },
  scoreSep: {
    fontSize: 16,
    fontFamily: "Inter_500Medium",
    marginTop: -2,
  },
  vsText: {
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
    letterSpacing: 0.5,
    textTransform: "uppercase",
  },
  statusText: {
    fontSize: 10,
    fontFamily: "Inter_600SemiBold",
    letterSpacing: 0.5,
    marginTop: 2,
    textTransform: "uppercase",
  },
  oddsWrap: {
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
});
