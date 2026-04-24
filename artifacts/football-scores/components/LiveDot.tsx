import { MotiView } from "moti";
import { Easing } from "react-native-reanimated";
import React from "react";
import { StyleSheet, View } from "react-native";

import { useColors } from "@/hooks/useColors";

interface Props {
  size?: number;
}

export function LiveDot({ size = 8 }: Props) {
  const colors = useColors();
  return (
    <View style={[styles.wrap, { width: size * 2, height: size * 2 }]}>
      <MotiView
        from={{ opacity: 0.5, scale: 1 }}
        animate={{ opacity: 0, scale: 2.4 }}
        transition={{
          type: "timing",
          duration: 1400,
          loop: true,
          easing: Easing.out(Easing.ease),
        }}
        style={[
          styles.pulse,
          {
            backgroundColor: colors.live,
            width: size,
            height: size,
            borderRadius: size / 2,
          },
        ]}
      />
      <View
        style={[
          styles.core,
          {
            backgroundColor: colors.live,
            width: size,
            height: size,
            borderRadius: size / 2,
          },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: "center",
    justifyContent: "center",
  },
  pulse: {
    position: "absolute",
  },
  core: {
    position: "absolute",
  },
});
