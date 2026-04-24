import { FlashList } from "@shopify/flash-list";
import { Image } from "expo-image";
import * as Haptics from "expo-haptics";
import { Feather } from "@expo/vector-icons";
import React, { useMemo, useState } from "react";
import {
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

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
import { ILeague } from "@/types/match";

export default function LeaguesScreen() {
  const colors = useColors();
  const [search, setSearch] = useState("");
  const query = useFootballData(new Date());
  const favoriteLeagues = useFavoritesStore((s) => s.favoriteLeagues);
  const toggleLeague = useFavoritesStore((s) => s.toggleLeague);
  const haptics = useSettingsStore((s) => s.hapticsEnabled);

  const leagues = useMemo<ILeague[]>(() => {
    if (!query.data) return [];
    const term = search.trim().toLowerCase();
    if (!term) return query.data.leagues;
    return query.data.leagues.filter((l) =>
      l.name.toLowerCase().includes(term),
    );
  }, [query.data, search]);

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
          query.data ? `${query.data.leagues.length} competitions` : undefined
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
      </View>

      {query.isLoading && !query.data ? (
        <LoadingState label="Loading leagues…" />
      ) : query.isError && !query.data ? (
        <ErrorState
          message={query.error?.message ?? "Unable to load leagues"}
          onRetry={() => query.refetch()}
        />
      ) : leagues.length === 0 ? (
        <EmptyState
          title="No leagues found"
          description={
            search ? `No matches for "${search}"` : "Try a different day."
          }
          icon="award"
        />
      ) : (
        <FlashList
          data={leagues}
          keyExtractor={(item) => `${item.id}`}
          contentContainerStyle={{
            paddingHorizontal: 16,
            paddingBottom: Platform.OS === "web" ? 100 : 32,
          }}
          renderItem={({ item }) => {
            const isFav = favoriteLeagues.includes(item.id);
            return (
              <View
                style={[
                  styles.row,
                  {
                    backgroundColor: colors.card,
                    borderColor: colors.border,
                  },
                ]}
              >
                <Image
                  source={{ uri: item.imageUrl }}
                  style={styles.logo}
                  contentFit="contain"
                  transition={150}
                />
                <View style={styles.rowText}>
                  <Text
                    numberOfLines={1}
                    style={[styles.name, { color: colors.foreground }]}
                  >
                    {item.name}
                  </Text>
                  <Text
                    style={[
                      styles.meta,
                      { color: colors.mutedForeground },
                    ]}
                  >
                    {item.liveGames > 0
                      ? `${item.liveGames} live · ${item.totalGames} total`
                      : `${item.totalGames} matches`}
                  </Text>
                </View>
                <Pressable
                  onPress={() => handleToggle(item.id)}
                  hitSlop={10}
                  style={({ pressed }) => ({ opacity: pressed ? 0.6 : 1 })}
                >
                  <Feather
                    name="star"
                    size={20}
                    color={isFav ? colors.primary : colors.mutedForeground}
                  />
                </Pressable>
              </View>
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
  },
  searchBox: {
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
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    padding: 14,
    borderRadius: 14,
    borderWidth: StyleSheet.hairlineWidth,
    marginBottom: 8,
  },
  logo: {
    width: 32,
    height: 32,
  },
  rowText: {
    flex: 1,
  },
  name: {
    fontSize: 15,
    fontFamily: "Inter_600SemiBold",
  },
  meta: {
    fontSize: 12,
    fontFamily: "Inter_500Medium",
    marginTop: 2,
  },
});
