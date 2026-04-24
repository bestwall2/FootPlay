import { addDays, format, isSameDay, isToday, startOfDay } from "date-fns";
import * as Haptics from "expo-haptics";
import React, { useMemo, useRef } from "react";
import {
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

const DAYS_BEFORE = 14;
const DAYS_AFTER = 14;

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

  const initialIndex = DAYS_BEFORE;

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
      initialScrollIndex={initialIndex}
      getItemLayout={(_, index) => ({
        length: 64,
        offset: 64 * index,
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
                  : colors.elevated,
                borderColor: selected ? colors.primary : colors.border,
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
            {today && (
              <View
                style={[
                  styles.todayDot,
                  {
                    backgroundColor: selected
                      ? colors.primaryForeground
                      : colors.primary,
                  },
                ]}
              />
            )}
          </Pressable>
        );
      }}
    />
  );
}

const styles = StyleSheet.create({
  list: {
    paddingHorizontal: 16,
    gap: 8,
    paddingVertical: 8,
  },
  day: {
    width: 56,
    height: 68,
    borderRadius: 14,
    borderWidth: StyleSheet.hairlineWidth,
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
  },
  weekday: {
    fontSize: 10,
    fontFamily: "Inter_600SemiBold",
    letterSpacing: 0.8,
  },
  dayNum: {
    fontSize: 18,
    fontFamily: "Inter_700Bold",
  },
  todayDot: {
    position: "absolute",
    bottom: 8,
    width: 4,
    height: 4,
    borderRadius: 2,
  },
});
