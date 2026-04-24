import { Image } from "expo-image";
import { format } from "date-fns";
import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { LiveDot } from "@/components/LiveDot";
import { OddsBar } from "@/components/OddsBar";
import { PulseText } from "@/components/PulseText";
import { useColors } from "@/hooks/useColors";
import { useSettingsStore } from "@/store/settingsStore";
import { IMatch } from "@/types/match";

interface Props {
  match: IMatch;
  onPress?: (match: IMatch) => void;
}

const TeamRow = ({
  name,
  imageUrl,
  score,
  isWinner,
  isLive,
  ended,
}: {
  name: string;
  imageUrl: string;
  score: number | null;
  isWinner: boolean;
  isLive: boolean;
  ended: boolean;
}) => {
  const colors = useColors();
  const dim = ended && !isWinner;
  return (
    <View style={styles.teamRow}>
      <View style={styles.teamLeft}>
        <Image
          source={{ uri: imageUrl }}
          style={styles.crest}
          contentFit="contain"
          transition={150}
        />
        <Text
          numberOfLines={1}
          style={[
            styles.teamName,
            {
              color: dim ? colors.mutedForeground : colors.foreground,
              fontFamily: isWinner
                ? "Inter_600SemiBold"
                : "Inter_500Medium",
            },
          ]}
        >
          {name}
        </Text>
      </View>
      <PulseText
        active={isLive}
        style={[
          styles.score,
          {
            color: isLive
              ? colors.live
              : dim
                ? colors.mutedForeground
                : colors.foreground,
          },
        ]}
      >
        {score === null ? "-" : score}
      </PulseText>
    </View>
  );
};

export function MatchCard({ match, onPress }: Props) {
  const colors = useColors();
  const showOdds = useSettingsStore((s) => s.showOddsEnabled);

  const startLabel = (() => {
    try {
      return format(new Date(match.startTime), "HH:mm");
    } catch {
      return "";
    }
  })();

  return (
    <Pressable
      onPress={() => onPress?.(match)}
      style={({ pressed }) => [
        styles.card,
        {
          backgroundColor: colors.card,
          borderColor: match.isLive ? colors.live : colors.border,
          opacity: pressed ? 0.85 : 1,
        },
      ]}
    >
      <View style={styles.header}>
        <View style={styles.statusWrap}>
          {match.isLive ? (
            <View style={styles.liveBadgeWrap}>
              <LiveDot size={6} />
              <Text style={[styles.liveText, { color: colors.live }]}>
                {match.gameTimeDisplay || match.shortStatusText || "LIVE"}
              </Text>
            </View>
          ) : match.hasEnded ? (
            <Text
              style={[
                styles.statusText,
                { color: colors.mutedForeground },
              ]}
            >
              FT
            </Text>
          ) : (
            <Text
              style={[
                styles.statusText,
                { color: colors.mutedForeground },
              ]}
            >
              {startLabel}
            </Text>
          )}
        </View>
      </View>

      <View style={styles.teams}>
        <TeamRow
          name={match.home.name}
          imageUrl={match.home.imageUrl}
          score={match.home.score}
          isWinner={match.home.isWinner}
          isLive={match.isLive}
          ended={match.hasEnded}
        />
        <TeamRow
          name={match.away.name}
          imageUrl={match.away.imageUrl}
          score={match.away.score}
          isWinner={match.away.isWinner}
          isLive={match.isLive}
          ended={match.hasEnded}
        />
      </View>

      {showOdds && match.odds && (
        <View style={styles.oddsWrap}>
          <OddsBar odds={match.odds} />
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    padding: 14,
    borderWidth: StyleSheet.hairlineWidth,
    marginBottom: 10,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
  },
  statusWrap: {
    minWidth: 56,
  },
  liveBadgeWrap: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  liveText: {
    fontSize: 11,
    fontFamily: "Inter_700Bold",
    letterSpacing: 0.6,
    textTransform: "uppercase",
  },
  statusText: {
    fontSize: 12,
    fontFamily: "Inter_500Medium",
    letterSpacing: 0.4,
  },
  teams: {
    gap: 10,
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
  crest: {
    width: 24,
    height: 24,
  },
  teamName: {
    fontSize: 15,
    flexShrink: 1,
  },
  score: {
    fontSize: 20,
    fontFamily: "Inter_700Bold",
    minWidth: 24,
    textAlign: "right",
  },
  oddsWrap: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: "rgba(255,255,255,0.04)",
  },
});
