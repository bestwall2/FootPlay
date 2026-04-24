import { MotiView } from "moti";
import { Easing } from "react-native-reanimated";
import React from "react";
import { StyleProp, StyleSheet, Text, TextStyle, View } from "react-native";

interface Props {
  children: React.ReactNode;
  active: boolean;
  style?: StyleProp<TextStyle>;
}

export function PulseText({ children, active, style }: Props) {
  if (!active) {
    return <Text style={style}>{children}</Text>;
  }

  return (
    <View style={styles.wrap}>
      <MotiView
        from={{ opacity: 1, scale: 1 }}
        animate={{ opacity: 0.55, scale: 1.06 }}
        transition={{
          type: "timing",
          duration: 900,
          loop: true,
          repeatReverse: true,
          easing: Easing.inOut(Easing.ease),
        }}
      >
        <Text style={style}>{children}</Text>
      </MotiView>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: "center",
    justifyContent: "center",
  },
});
