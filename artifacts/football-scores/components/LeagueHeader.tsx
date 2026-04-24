import { Image } from "expo-image";
import React from "react";
import { StyleSheet, Text, View } from "react-native";

import { useColors } from "@/hooks/useColors";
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
      <Image
        source={{ uri: buildCompetitionImageUrl(competitionId, 1) }}
        style={styles.logo}
        contentFit="contain"
        transition={150}
      />
      <View style={styles.titleWrap}>
        <Text
          numberOfLines={1}
          style={[styles.title, { color: colors.foreground }]}
        >
          {name}
        </Text>
        <Text style={[styles.meta, { color: colors.mutedForeground }]}>
          {liveCount > 0
            ? `${liveCount} live · ${totalCount} matches`
            : `${totalCount} matches`}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 4,
    paddingTop: 18,
    paddingBottom: 10,
    gap: 12,
  },
  logo: {
    width: 22,
    height: 22,
  },
  titleWrap: {
    flex: 1,
  },
  title: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
    letterSpacing: 0.2,
  },
  meta: {
    fontSize: 11,
    fontFamily: "Inter_500Medium",
    marginTop: 2,
    letterSpacing: 0.3,
  },
});
