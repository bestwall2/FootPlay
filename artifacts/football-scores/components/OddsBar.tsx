import React from "react";
import { StyleSheet, Text, View } from "react-native";

import { useColors } from "@/hooks/useColors";
import { IOdds } from "@/types/match";

interface Props {
  odds: IOdds;
}

const OddCell = ({ label, value }: { label: string; value: number }) => {
  const colors = useColors();
  return (
    <View
      style={[
        styles.cell,
        { backgroundColor: colors.elevated, borderColor: colors.border },
      ]}
    >
      <Text style={[styles.label, { color: colors.mutedForeground }]}>
        {label}
      </Text>
      <Text style={[styles.value, { color: colors.foreground }]}>
        {value > 0 ? value.toFixed(2) : "—"}
      </Text>
    </View>
  );
};

export function OddsBar({ odds }: Props) {
  return (
    <View style={styles.row}>
      <OddCell label="1" value={odds.home} />
      <OddCell label="X" value={odds.draw} />
      <OddCell label="2" value={odds.away} />
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    gap: 6,
  },
  cell: {
    flex: 1,
    paddingVertical: 6,
    paddingHorizontal: 8,
    borderRadius: 8,
    borderWidth: StyleSheet.hairlineWidth,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  label: {
    fontSize: 11,
    fontFamily: "Inter_500Medium",
    letterSpacing: 0.5,
  },
  value: {
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
  },
});
