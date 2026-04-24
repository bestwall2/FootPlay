import React from "react";
import { StyleSheet, Text, View } from "react-native";

import { LiveDot } from "@/components/LiveDot";
import { useColors } from "@/hooks/useColors";
import { IMatch } from "@/types/match";

interface Props {
  match: IMatch;
  size?: "sm" | "md";
}

export function StatusPill({ match, size = "sm" }: Props) {
  const colors = useColors();
  const padV = size === "sm" ? 4 : 6;
  const padH = size === "sm" ? 8 : 10;
  const fontSize = size === "sm" ? 10 : 11;

  if (match.isLive) {
    const label =
      match.gameTimeDisplay ||
      (match.gameTime > 0 ? `${match.gameTime}'` : "") ||
      match.shortStatusText ||
      "LIVE";
    return (
      <View
        style={[
          styles.pill,
          {
            backgroundColor: colors.liveSoft,
            paddingVertical: padV,
            paddingHorizontal: padH,
          },
        ]}
      >
        <LiveDot size={size === "sm" ? 5 : 6} />
        <Text
          style={[
            styles.text,
            { color: colors.live, fontSize, marginLeft: 6 },
          ]}
        >
          {label}
        </Text>
      </View>
    );
  }

  if (match.hasEnded) {
    return (
      <View
        style={[
          styles.pill,
          {
            backgroundColor: colors.elevated,
            paddingVertical: padV,
            paddingHorizontal: padH,
          },
        ]}
      >
        <Text
          style={[
            styles.text,
            { color: colors.mutedForeground, fontSize },
          ]}
        >
          FT
        </Text>
      </View>
    );
  }

  return (
    <View
      style={[
        styles.pill,
        {
          backgroundColor: colors.elevated,
          paddingVertical: padV,
          paddingHorizontal: padH,
        },
      ]}
    >
      <Text
        style={[
          styles.text,
          { color: colors.mutedForeground, fontSize },
        ]}
      >
        {match.shortStatusText || "Sched"}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 999,
    alignSelf: "flex-start",
  },
  text: {
    fontFamily: "Inter_700Bold",
    letterSpacing: 0.6,
    textTransform: "uppercase",
  },
});
