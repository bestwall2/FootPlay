import { FlashList } from "@shopify/flash-list";
import { Image } from "expo-image";
import * as Haptics from "expo-haptics";
import { Feather } from "@expo/vector-icons";
import { MotiView } from "moti";
import React, { useMemo, useState } from "react";
import {
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import { LiveDot } from "@/components/LiveDot";
import { ScreenHeader } from "@/components/ScreenHeader";
import {
  EmptyState,
  ErrorState,
  LoadingState,
} from "@/components/StateViews";
import { useColors } from "@/hooks/useColors";
import { useFootballData } from "@/hooks/useFootballData";
import { useFavoritesStore } from "@/store/favoritesStore";
import { useSettingsStore } from "@/store/settingsStore";
import { ICountry, ILeague } from "@/types/match";

type Row =
  | { kind: "section"; title: string; live: number; total: number }
  | { kind: "league"; league: ILeague };

export default function LeaguesScreen() {
  const colors = useColors();
  const [search, setSearch] = useState("");
  const [showFavOnly, setShowFavOnly] = useState(false);
  const query = useFootballData(new Date());
  const favoriteLeagues = useFavoritesStore((s) => s.favoriteLeagues);
  const toggleLeague = useFavoritesStore((s) => s.toggleLeague);
  const haptics = useSettingsStore((s) => s.hapticsEnabled);

  const rows = useMemo<Row[]>(() => {
    if (!query.data) return [];
    const term = search.trim().toLowerCase();
    let leagues = query.data.leagues;

    if (showFavOnly) {
      leagues = leagues.filter((l) => favoriteLeagues.includes(l.id));
    }
    if (term) {
      leagues = leagues.filter((l) => l.name.toLowerCase().includes(term));
    }

    const countriesById = new Map<number, ICountry>();
    for (const c of query.data.countries) countriesById.set(c.id, c);

    const grouped = new Map<string, { country: string; items: ILeague[] }>();
    for (const lg of leagues) {
      const country = lg.isInternational
        ? "International"
        : countriesById.get(lg.countryId)?.name ?? "Other";
      const entry = grouped.get(country);
      if (entry) entry.items.push(lg);
      else grouped.set(country, { country, items: [lg] });
    }

    const sorted = Array.from(grouped.values()).sort((a, b) => {
      const aLive = a.items.reduce((s, x) => s + x.liveGames, 0);
      const bLive = b.items.reduce((s, x) => s + x.liveGames, 0);
      if (aLive !== bLive) return bLive - aLive;
      return a.country.localeCompare(b.country);
    });

    const out: Row[] = [];
    for (const g of sorted) {
      const live = g.items.reduce((s, x) => s + x.liveGames, 0);
      const total = g.items.reduce((s, x) => s + x.totalGames, 0);
      out.push({ kind: "section", title: g.country, live, total });
      for (const lg of g.items) {
        out.push({ kind: "league", league: lg });
      }
    }
    return out;
  }, [query.data, search, showFavOnly, favoriteLeagues]);

  const handleToggle = (id: number) => {
    if (haptics && Platform.OS !== "web") {
      Haptics.selectionAsync();
    }
    toggleLeague(id);
  };

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <ScreenHeader
        title="Leagues"
        subtitle={
          query.data
            ? `${query.data.leagues.length} competitions today`
            : undefined
        }
      />

      <View style={styles.searchWrap}>
        <View
          style={[
            styles.searchBox,
            { backgroundColor: colors.elevated, borderColor: colors.border },
          ]}
        >
          <Feather
            name="search"
            size={16}
            color={colors.mutedForeground}
          />
          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="Search competitions"
            placeholderTextColor={colors.mutedForeground}
            style={[styles.input, { color: colors.foreground }]}
          />
        </View>
        <Pressable
          onPress={() => setShowFavOnly((v) => !v)}
          style={({ pressed }) => [
            styles.favToggle,
            {
              backgroundColor: showFavOnly
                ? colors.primary
                : colors.elevated,
              borderColor: showFavOnly ? colors.primary : colors.border,
              opacity: pressed ? 0.85 : 1,
            },
          ]}
        >
          <Feather
            name="star"
            size={16}
            color={
              showFavOnly ? colors.primaryForeground : colors.mutedForeground
            }
          />
        </Pressable>
      </View>

      {query.isLoading && !query.data ? (
        <LoadingState label="Loading leagues…" count={4} />
      ) : query.isError && !query.data ? (
        <ErrorState
          message={query.error?.message ?? "Unable to load leagues"}
          onRetry={() => query.refetch()}
        />
      ) : rows.length === 0 ? (
        <EmptyState
          title={
            showFavOnly ? "No favorite leagues yet" : "No leagues found"
          }
          description={
            showFavOnly
              ? "Tap the star next to any competition to pin it here."
              : search
                ? `No matches for "${search}"`
                : "Try a different day."
          }
          icon="award"
        />
      ) : (
        <FlashList
          data={rows}
          keyExtractor={(item, idx) =>
            item.kind === "section"
              ? `s-${item.title}-${idx}`
              : `l-${item.league.id}`
          }
          contentContainerStyle={{
            paddingHorizontal: 16,
            paddingBottom: Platform.OS === "web" ? 110 : 40,
          }}
          getItemType={(item) => item.kind}
          renderItem={({ item, index }) => {
            if (item.kind === "section") {
              return (
                <View style={styles.section}>
                  <Text
                    style={[
                      styles.sectionTitle,
                      { color: colors.mutedForeground },
                    ]}
                  >
                    {item.title.toUpperCase()}
                  </Text>
                  <View style={styles.sectionMeta}>
                    {item.live > 0 && (
                      <View style={styles.sectionLive}>
                        <LiveDot size={4} />
                        <Text
                          style={[
                            styles.sectionLiveText,
                            { color: colors.live },
                          ]}
                        >
                          {item.live}
                        </Text>
                      </View>
                    )}
                    <Text
                      style={[
                        styles.sectionCount,
                        { color: colors.mutedForeground },
                      ]}
                    >
                      {item.total}
                    </Text>
                  </View>
                </View>
              );
            }
            const lg = item.league;
            const isFav = favoriteLeagues.includes(lg.id);
            return (
              <MotiView
                from={{ opacity: 0, translateY: 4 }}
                animate={{ opacity: 1, translateY: 0 }}
                transition={{
                  type: "timing",
                  duration: 240,
                  delay: Math.min(index * 12, 200),
                }}
              >
                <View
                  style={[
                    styles.row,
                    {
                      backgroundColor: colors.card,
                      borderColor: colors.border,
                    },
                  ]}
                >
                  <View
                    style={[
                      styles.logoWrap,
                      {
                        backgroundColor: colors.elevated,
                        borderColor: colors.border,
                      },
                    ]}
                  >
                    <Image
                      source={{ uri: lg.imageUrl }}
                      style={styles.logo}
                      contentFit="contain"
                      transition={150}
                    />
                  </View>
                  <View style={styles.rowText}>
                    <Text
                      numberOfLines={1}
                      style={[styles.name, { color: colors.foreground }]}
                    >
                      {lg.name}
                    </Text>
                    <View style={styles.rowMeta}>
                      {lg.liveGames > 0 && (
                        <View style={styles.liveTag}>
                          <LiveDot size={4} />
                          <Text
                            style={[styles.liveTagText, { color: colors.live }]}
                          >
                            {lg.liveGames} LIVE
                          </Text>
                        </View>
                      )}
                      <Text
                        style={[
                          styles.meta,
                          { color: colors.mutedForeground },
                        ]}
                      >
                        {lg.totalGames} match
                        {lg.totalGames === 1 ? "" : "es"}
                      </Text>
                    </View>
                  </View>
                  <Pressable
                    onPress={() => handleToggle(lg.id)}
                    hitSlop={10}
                    style={({ pressed }) => ({
                      opacity: pressed ? 0.6 : 1,
                    })}
                  >
                    <Feather
                      name="star"
                      size={20}
                      color={isFav ? colors.primary : colors.mutedForeground}
                    />
                  </Pressable>
                </View>
              </MotiView>
            );
          }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  searchWrap: {
    paddingHorizontal: 16,
    paddingTop: 4,
    paddingBottom: 12,
    flexDirection: "row",
    gap: 8,
  },
  searchBox: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: StyleSheet.hairlineWidth,
  },
  input: {
    flex: 1,
    fontSize: 14,
    fontFamily: "Inter_500Medium",
    padding: 0,
  },
  favToggle: {
    width: 42,
    height: 42,
    borderRadius: 12,
    borderWidth: StyleSheet.hairlineWidth,
    alignItems: "center",
    justifyContent: "center",
  },
  section: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 4,
    paddingTop: 18,
    paddingBottom: 8,
  },
  sectionTitle: {
    fontSize: 11,
    fontFamily: "Inter_700Bold",
    letterSpacing: 1.4,
  },
  sectionMeta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  sectionLive: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  sectionLiveText: {
    fontSize: 11,
    fontFamily: "Inter_700Bold",
    fontVariant: ["tabular-nums"],
  },
  sectionCount: {
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
    fontVariant: ["tabular-nums"],
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 12,
    borderRadius: 14,
    borderWidth: StyleSheet.hairlineWidth,
    marginBottom: 8,
  },
  logoWrap: {
    width: 38,
    height: 38,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    padding: 6,
    borderWidth: StyleSheet.hairlineWidth,
  },
  logo: {
    width: "100%",
    height: "100%",
  },
  rowText: {
    flex: 1,
  },
  name: {
    fontSize: 15,
    fontFamily: "Inter_700Bold",
    letterSpacing: -0.1,
  },
  rowMeta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginTop: 3,
  },
  liveTag: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  liveTagText: {
    fontSize: 10,
    fontFamily: "Inter_700Bold",
    letterSpacing: 0.6,
  },
  meta: {
    fontSize: 11,
    fontFamily: "Inter_500Medium",
    letterSpacing: 0.3,
  },
});
