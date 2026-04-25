import React from "react";
import { StyleSheet, Text, View } from "react-native";
import Svg, { Circle } from "react-native-svg";

import { useColors } from "@/hooks/useColors";

interface Props {
  /** Current minute of the match (e.g., 17, 64, 90). */
  minute: number;
  /** Optional override for the centred label (defaults to `${minute}'`). */
  label?: string;
  /** Size of the ring in px. */
  size?: number;
  /** Stroke width of the ring. */
  strokeWidth?: number;
  /** Match length used to compute progress (default 90). */
  total?: number;
  /** Tint color for the active arc. Defaults to live red from theme. */
  color?: string;
}

/**
 * Circular progress ring used for live match minutes.
 *
 * Renders an SVG arc that fills from 0% at minute 0 to 100% at the given
 * `total` (default 90'). Past full-time the arc stays full and ticks into
 * an "extra" shade. The minute number is rendered in the center.
 */
export function MatchProgressRing({
  minute,
  label,
  size = 38,
  strokeWidth = 2.5,
  total = 90,
  color,
}: Props) {
  const colors = useColors();
  const tint = color ?? colors.live;

  const safeMinute = Math.max(0, minute);
  const progress = Math.min(safeMinute / total, 1);

  const radius = (size - strokeWidth) / 2;
  const center = size / 2;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - progress);

  const display = label ?? (safeMinute > 0 ? `${safeMinute}'` : "");

  return (
    <View style={[styles.wrap, { width: size, height: size }]}>
      <Svg
        width={size}
        height={size}
        style={StyleSheet.absoluteFill}
      >
        {/* track */}
        <Circle
          cx={center}
          cy={center}
          r={radius}
          stroke={colors.border}
          strokeWidth={strokeWidth}
          fill="none"
          opacity={0.6}
        />
        {/* progress arc */}
        <Circle
          cx={center}
          cy={center}
          r={radius}
          stroke={tint}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          fill="none"
          strokeDasharray={`${circumference} ${circumference}`}
          strokeDashoffset={dashOffset}
          transform={`rotate(-90 ${center} ${center})`}
        />
      </Svg>
      <Text
        style={[
          styles.label,
          {
            color: tint,
            fontSize: size <= 32 ? 9 : 10,
          },
        ]}
        numberOfLines={1}
      >
        {display}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: "center",
    justifyContent: "center",
  },
  label: {
    fontFamily: "Inter_700Bold",
    letterSpacing: 0.2,
    fontVariant: ["tabular-nums"],
    includeFontPadding: false,
    lineHeight: 12,
  },
});
