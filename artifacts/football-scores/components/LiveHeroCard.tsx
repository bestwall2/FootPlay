import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { MotiView } from "moti";
import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { LiveDot } from "@/components/LiveDot";
import { PulseText } from "@/components/PulseText";
import { useColors } from "@/hooks/useColors";
import { IMatch } from "@/types/match";

interface Props {
  match: IMatch;
  onPress?: (match: IMatch) => void;
  index?: number;
}

export function LiveHeroCard({ match, onPress, index = 0 }: Props) {
  const colors = useColors();
  const home = match.home.score ?? 0;
  const away = match.away.score ?? 0;
  const minute =
    match.gameTimeDisplay ||
    (match.gameTime > 0 ? `${match.gameTime}'` : "") ||
    match.shortStatusText ||
    "LIVE";

  return (
    <MotiView
      from={{ opacity: 0, translateX: 12 }}
      animate={{ opacity: 1, translateX: 0 }}
      transition={{
        type: "timing",
        duration: 360,
        delay: Math.min(index * 60, 200),
      }}
    >
      <Pressable
        onPress={() => onPress?.(match)}
        style={({ pressed }) => [
          styles.card,
          {
            backgroundColor: colors.card,
            borderColor: colors.border,
            opacity: pressed ? 0.92 : 1,
          },
        ]}
      >
        <LinearGradient
          colors={["rgba(239,68,68,0.18)", "rgba(239,68,68,0.02)"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={StyleSheet.absoluteFill}
          pointerEvents="none"
        />

        <View style={styles.topRow}>
          <View style={styles.liveBadge}>
            <LiveDot size={6} />
            <Text style={[styles.liveText, { color: colors.live }]}>
              {minute}
            </Text>
          </View>
          <Text
            numberOfLines={1}
            style={[styles.competition, { color: colors.mutedForeground }]}
          >
            {match.competitionName}
          </Text>
        </View>

        <View style={styles.body}>
          <View style={styles.teamSide}>
            <View
              style={[
                styles.crestWrap,
                {
                  backgroundColor: colors.elevated,
                  borderColor: colors.border,
                },
              ]}
            >
              <Image
                source={{ uri: match.home.imageUrl }}
                style={styles.crest}
                contentFit="contain"
                transition={150}
              />
            </View>
            <Text
              numberOfLines={2}
              style={[styles.teamName, { color: colors.foreground }]}
            >
              {match.home.name}
            </Text>
          </View>

          <View style={styles.scoreCol}>
            <PulseText
              active
              style={[styles.score, { color: colors.foreground }]}
            >
              {`${home} : ${away}`}
            </PulseText>
          </View>

          <View style={styles.teamSide}>
            <View
              style={[
                styles.crestWrap,
                {
                  backgroundColor: colors.elevated,
                  borderColor: colors.border,
                },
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
              numberOfLines={2}
              style={[styles.teamName, { color: colors.foreground }]}
            >
              {match.away.name}
            </Text>
          </View>
        </View>
      </Pressable>
    </MotiView>
  );
}

const styles = StyleSheet.create({
  card: {
    width: 280,
    height: 168,
    borderRadius: 20,
    padding: 14,
    overflow: "hidden",
    borderWidth: StyleSheet.hairlineWidth,
    marginRight: 10,
    justifyContent: "space-between",
  },
  topRow: {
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
  competition: {
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
    letterSpacing: 0.4,
    textAlign: "right",
    flexShrink: 1,
    textTransform: "uppercase",
  },
  body: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
  },
  teamSide: {
    flex: 1,
    alignItems: "center",
    gap: 8,
  },
  crestWrap: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    padding: 6,
    borderWidth: StyleSheet.hairlineWidth,
  },
  crest: {
    width: "100%",
    height: "100%",
  },
  teamName: {
    fontSize: 12,
    fontFamily: "Inter_600SemiBold",
    textAlign: "center",
    letterSpacing: -0.1,
  },
  scoreCol: {
    paddingHorizontal: 8,
  },
  score: {
    fontSize: 26,
    fontFamily: "Inter_700Bold",
    fontVariant: ["tabular-nums"],
    letterSpacing: -0.5,
  },
});
