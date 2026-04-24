import { Image } from "expo-image";
import React from "react";
import { StyleSheet, Text, View } from "react-native";

import { useColors } from "@/hooks/useColors";
import { LiveDot } from "@/components/LiveDot";
import { buildCompetitionImageUrl } from "@/api/apiService";

interface Props {
  competitionId: number;
  name: string;
  liveCount: number;
  totalCount: number;
}

export function LeagueHeader({
  competitionId,
  name,
  liveCount,
  totalCount,
}: Props) {
  const colors = useColors();
  return (
    <View
      style={[
        styles.wrap,
        { backgroundColor: colors.card, borderColor: colors.border },
      ]}
    >
      <View style={styles.dots}>
        <View style={[styles.dot, { backgroundColor: colors.mutedForeground }]} />
        <View style={[styles.dot, { backgroundColor: colors.mutedForeground }]} />
        <View style={[styles.dot, { backgroundColor: colors.mutedForeground }]} />
      </View>
      <View style={styles.right}>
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
        <Text style={[styles.meta, { color: colors.mutedForeground }]}>
          {totalCount}
        </Text>
        <Text
          numberOfLines={1}
          style={[styles.title, { color: colors.foreground }]}
        >
          {name}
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
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginTop: 16,
    marginBottom: 6,
    borderRadius: 12,
    borderWidth: StyleSheet.hairlineWidth,
  },
  dots: {
    flexDirection: "row",
    gap: 3,
  },
  dot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    opacity: 0.7,
  },
  right: {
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
    paddingVertical: 3,
    borderRadius: 6,
  },
  liveText: {
    fontSize: 9,
    fontFamily: "Inter_700Bold",
    letterSpacing: 0.7,
  },
  meta: {
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
    letterSpacing: 0.3,
    fontVariant: ["tabular-nums"],
  },
  title: {
    fontSize: 14,
    fontFamily: "Inter_700Bold",
    letterSpacing: -0.1,
    flexShrink: 1,
  },
  logoWrap: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    padding: 4,
  },
  logo: {
    width: "100%",
    height: "100%",
  },
});
