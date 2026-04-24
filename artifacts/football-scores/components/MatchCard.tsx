import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { format } from "date-fns";
import { MotiView } from "moti";
import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { OddsBar } from "@/components/OddsBar";
import { PulseText } from "@/components/PulseText";
import { StatusPill } from "@/components/StatusPill";
import { useColors } from "@/hooks/useColors";
import { useSettingsStore } from "@/store/settingsStore";
import { IMatch } from "@/types/match";

interface Props {
  match: IMatch;
  onPress?: (match: IMatch) => void;
  index?: number;
}

const TeamRow = ({
  name,
  imageUrl,
  score,
  isWinner,
  isLive,
  showScore,
  ended,
}: {
  name: string;
  imageUrl: string;
  score: number | null;
  isWinner: boolean;
  isLive: boolean;
  showScore: boolean;
  ended: boolean;
}) => {
  const colors = useColors();
  const dim = ended && !isWinner;
  const nameColor = dim ? colors.mutedForeground : colors.foreground;
  const scoreColor = isLive
    ? colors.foreground
    : dim
      ? colors.mutedForeground
      : colors.foreground;

  return (
    <View style={styles.teamRow}>
      <View style={styles.teamLeft}>
        <View
          style={[
            styles.crestWrap,
            { backgroundColor: colors.elevated },
          ]}
        >
          <Image
            source={{ uri: imageUrl }}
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
              color: nameColor,
              fontFamily: isWinner
                ? "Inter_700Bold"
                : "Inter_500Medium",
            },
          ]}
        >
          {name}
        </Text>
      </View>
      {showScore ? (
        <PulseText
          active={isLive}
          style={[styles.score, { color: scoreColor }]}
        >
          {score === null ? "-" : score}
        </PulseText>
      ) : null}
    </View>
  );
};

export function MatchCard({ match, onPress, index = 0 }: Props) {
  const colors = useColors();
  const showOdds = useSettingsStore((s) => s.showOddsEnabled);

  const startLabel = (() => {
    try {
      return format(new Date(match.startTime), "HH:mm");
    } catch {
      return "";
    }
  })();

  const showScores = match.isLive || match.hasEnded;

  return (
    <MotiView
      from={{ opacity: 0, translateY: 8 }}
      animate={{ opacity: 1, translateY: 0 }}
      transition={{
        type: "timing",
        duration: 320,
        delay: Math.min(index * 28, 400),
      }}
    >
      <Pressable
        onPress={() => onPress?.(match)}
        style={({ pressed }) => [
          styles.card,
          {
            backgroundColor: colors.card,
            borderColor: match.isLive ? colors.live : colors.border,
            borderWidth: match.isLive ? 1 : StyleSheet.hairlineWidth,
            opacity: pressed ? 0.85 : 1,
            transform: [{ scale: pressed ? 0.99 : 1 }],
          },
        ]}
      >
        {match.isLive && (
          <LinearGradient
            colors={["rgba(239,68,68,0.10)", "rgba(239,68,68,0)"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={StyleSheet.absoluteFill}
            pointerEvents="none"
          />
        )}

        <View style={styles.header}>
          <StatusPill match={match} />
          {!showScores && (
            <Text
              style={[styles.kickoff, { color: colors.mutedForeground }]}
            >
              {startLabel}
            </Text>
          )}
        </View>

        <View style={styles.teams}>
          <TeamRow
            name={match.home.name}
            imageUrl={match.home.imageUrl}
            score={match.home.score}
            isWinner={match.home.isWinner}
            isLive={match.isLive}
            showScore={showScores}
            ended={match.hasEnded}
          />
          <TeamRow
            name={match.away.name}
            imageUrl={match.away.imageUrl}
            score={match.away.score}
            isWinner={match.away.isWinner}
            isLive={match.isLive}
            showScore={showScores}
            ended={match.hasEnded}
          />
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
    borderRadius: 18,
    padding: 14,
    marginBottom: 8,
    overflow: "hidden",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  kickoff: {
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
    fontVariant: ["tabular-nums"],
    letterSpacing: 0.3,
  },
  teams: {
    gap: 12,
  },
  teamRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  teamLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    flex: 1,
    marginRight: 12,
  },
  crestWrap: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    padding: 4,
  },
  crest: {
    width: "100%",
    height: "100%",
  },
  teamName: {
    fontSize: 15,
    flexShrink: 1,
    letterSpacing: -0.1,
  },
  score: {
    fontSize: 22,
    fontFamily: "Inter_700Bold",
    fontVariant: ["tabular-nums"],
    minWidth: 28,
    textAlign: "right",
  },
  oddsWrap: {
    marginTop: 14,
    paddingTop: 12,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
});
