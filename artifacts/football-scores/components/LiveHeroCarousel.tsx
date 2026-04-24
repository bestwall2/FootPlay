import React from "react";
import { FlatList, StyleSheet, Text, View } from "react-native";

import { LiveDot } from "@/components/LiveDot";
import { LiveHeroCard } from "@/components/LiveHeroCard";
import { useColors } from "@/hooks/useColors";
import { IMatch } from "@/types/match";

interface Props {
  matches: IMatch[];
}

export function LiveHeroCarousel({ matches }: Props) {
  const colors = useColors();

  if (matches.length === 0) return null;

  const top = matches.slice(0, 8);

  return (
    <View style={styles.wrap}>
      <View style={styles.headerRow}>
        <View style={styles.titleRow}>
          <LiveDot size={6} />
          <Text style={[styles.title, { color: colors.foreground }]}>
            Live now
          </Text>
        </View>
        <Text style={[styles.count, { color: colors.mutedForeground }]}>
          {matches.length} match{matches.length === 1 ? "" : "es"}
        </Text>
      </View>
      <FlatList
        data={top}
        keyExtractor={(m) => `live-${m.id}`}
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.list}
        renderItem={({ item, index }) => (
          <LiveHeroCard match={item} index={index} />
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    paddingTop: 4,
    paddingBottom: 12,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    marginBottom: 10,
    marginTop: 6,
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  title: {
    fontSize: 15,
    fontFamily: "Inter_700Bold",
    letterSpacing: -0.2,
  },
  count: {
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
    letterSpacing: 0.5,
    textTransform: "uppercase",
  },
  list: {
    paddingHorizontal: 16,
    paddingRight: 6,
  },
});
