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
    <View style={styles.wrap}>
      <View
        style={[
          styles.logoWrap,
          { backgroundColor: colors.elevated, borderColor: colors.border },
        ]}
      >
        <Image
          source={{ uri: buildCompetitionImageUrl(competitionId, 1) }}
          style={styles.logo}
          contentFit="contain"
          transition={150}
        />
      </View>
      <View style={styles.titleWrap}>
        <Text
          numberOfLines={1}
          style={[styles.title, { color: colors.foreground }]}
        >
          {name}
        </Text>
        <View style={styles.metaRow}>
          {liveCount > 0 && (
            <View style={styles.liveBadge}>
              <LiveDot size={4} />
              <Text style={[styles.liveText, { color: colors.live }]}>
                {liveCount} LIVE
              </Text>
            </View>
          )}
          <Text style={[styles.meta, { color: colors.mutedForeground }]}>
            {totalCount} match{totalCount === 1 ? "" : "es"}
          </Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 4,
    paddingTop: 22,
    paddingBottom: 10,
    gap: 10,
  },
  logoWrap: {
    width: 28,
    height: 28,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    padding: 4,
    borderWidth: StyleSheet.hairlineWidth,
  },
  logo: {
    width: "100%",
    height: "100%",
  },
  titleWrap: {
    flex: 1,
  },
  title: {
    fontSize: 14,
    fontFamily: "Inter_700Bold",
    letterSpacing: -0.1,
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginTop: 3,
  },
  liveBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  liveText: {
    fontSize: 10,
    fontFamily: "Inter_700Bold",
    letterSpacing: 0.7,
  },
  meta: {
    fontSize: 11,
    fontFamily: "Inter_500Medium",
    letterSpacing: 0.3,
  },
});
