import { addDays, format, isSameDay, isToday, startOfDay } from "date-fns";
import * as Haptics from "expo-haptics";
import React, { useEffect, useMemo, useRef } from "react";
import {
  Dimensions,
  FlatList,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { useColors } from "@/hooks/useColors";
import { useSettingsStore } from "@/store/settingsStore";

interface Props {
  selectedDate: Date;
  onSelect: (date: Date) => void;
}

const DAYS_BEFORE = 30;
const DAYS_AFTER = 30;
const ITEM_WIDTH = 64;
const ITEM_GAP = 8;

export function DateScroller({ selectedDate, onSelect }: Props) {
  const colors = useColors();
  const hapticsEnabled = useSettingsStore((s) => s.hapticsEnabled);
  const listRef = useRef<FlatList<Date>>(null);

  const dates = useMemo(() => {
    const today = startOfDay(new Date());
    const arr: Date[] = [];
    for (let i = -DAYS_BEFORE; i <= DAYS_AFTER; i += 1) {
      arr.push(addDays(today, i));
    }
    return arr;
  }, []);

  const selectedIndex = useMemo(
    () => dates.findIndex((d) => isSameDay(d, selectedDate)),
    [dates, selectedDate],
  );

  useEffect(() => {
    if (selectedIndex < 0) return;
    const screenW = Dimensions.get("window").width;
    const offset =
      selectedIndex * (ITEM_WIDTH + ITEM_GAP) -
      screenW / 2 +
      ITEM_WIDTH / 2 +
      16;
    requestAnimationFrame(() => {
      listRef.current?.scrollToOffset({
        offset: Math.max(0, offset),
        animated: true,
      });
    });
  }, [selectedIndex]);

  const handlePress = (d: Date) => {
    if (hapticsEnabled && Platform.OS !== "web") {
      Haptics.selectionAsync();
    }
    onSelect(d);
  };

  return (
    <FlatList
      ref={listRef}
      data={dates}
      keyExtractor={(d) => d.toISOString()}
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.list}
      initialScrollIndex={DAYS_BEFORE}
      getItemLayout={(_, index) => ({
        length: ITEM_WIDTH + ITEM_GAP,
        offset: (ITEM_WIDTH + ITEM_GAP) * index,
        index,
      })}
      renderItem={({ item }) => {
        const selected = isSameDay(item, selectedDate);
        const today = isToday(item);
        return (
          <Pressable
            onPress={() => handlePress(item)}
            style={({ pressed }) => [
              styles.day,
              {
                backgroundColor: selected
                  ? colors.primary
                  : "transparent",
                borderColor: selected
                  ? colors.primary
                  : today
                    ? colors.primary
                    : colors.border,
                opacity: pressed ? 0.85 : 1,
              },
            ]}
          >
            <Text
              style={[
                styles.weekday,
                {
                  color: selected
                    ? colors.primaryForeground
                    : today
                      ? colors.primary
                      : colors.mutedForeground,
                },
              ]}
            >
              {format(item, "EEE").toUpperCase()}
            </Text>
            <Text
              style={[
                styles.dayNum,
                {
                  color: selected
                    ? colors.primaryForeground
                    : colors.foreground,
                },
              ]}
            >
              {format(item, "d")}
            </Text>
            <Text
              style={[
                styles.month,
                {
                  color: selected
                    ? colors.primaryForeground
                    : colors.mutedForeground,
                },
              ]}
            >
              {format(item, "MMM").toUpperCase()}
            </Text>
          </Pressable>
        );
      }}
    />
  );
}

const styles = StyleSheet.create({
  list: {
    paddingHorizontal: 16,
    gap: ITEM_GAP,
    paddingVertical: 8,
  },
  day: {
    width: ITEM_WIDTH,
    height: 80,
    borderRadius: 16,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 2,
  },
  weekday: {
    fontSize: 10,
    fontFamily: "Inter_700Bold",
    letterSpacing: 0.8,
  },
  dayNum: {
    fontSize: 22,
    fontFamily: "Inter_700Bold",
    letterSpacing: -0.5,
    fontVariant: ["tabular-nums"],
  },
  month: {
    fontSize: 9,
    fontFamily: "Inter_600SemiBold",
    letterSpacing: 0.6,
  },
});
