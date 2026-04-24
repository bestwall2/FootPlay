import { Feather } from "@expo/vector-icons";
import React from "react";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { useColors } from "@/hooks/useColors";

export function LoadingState({ label = "Loading matches…" }: { label?: string }) {
  const colors = useColors();
  return (
    <View style={styles.center}>
      <ActivityIndicator color={colors.primary} size="small" />
      <Text style={[styles.helperText, { color: colors.mutedForeground }]}>
        {label}
      </Text>
    </View>
  );
}

interface ErrorStateProps {
  message: string;
  onRetry: () => void;
}

export function ErrorState({ message, onRetry }: ErrorStateProps) {
  const colors = useColors();
  return (
    <View style={styles.center}>
      <View
        style={[
          styles.iconBubble,
          { backgroundColor: colors.elevated, borderColor: colors.border },
        ]}
      >
        <Feather name="wifi-off" size={22} color={colors.destructive} />
      </View>
      <Text style={[styles.title, { color: colors.foreground }]}>
        Connection issue
      </Text>
      <Text style={[styles.helperText, { color: colors.mutedForeground }]}>
        {message}
      </Text>
      <Pressable
        onPress={onRetry}
        style={({ pressed }) => [
          styles.retryBtn,
          {
            backgroundColor: colors.primary,
            opacity: pressed ? 0.85 : 1,
          },
        ]}
      >
        <Text
          style={[styles.retryText, { color: colors.primaryForeground }]}
        >
          Retry
        </Text>
      </Pressable>
    </View>
  );
}

interface EmptyStateProps {
  title: string;
  description: string;
  icon?: keyof typeof Feather.glyphMap;
}

export function EmptyState({
  title,
  description,
  icon = "calendar",
}: EmptyStateProps) {
  const colors = useColors();
  return (
    <View style={styles.center}>
      <View
        style={[
          styles.iconBubble,
          { backgroundColor: colors.elevated, borderColor: colors.border },
        ]}
      >
        <Feather name={icon} size={22} color={colors.mutedForeground} />
      </View>
      <Text style={[styles.title, { color: colors.foreground }]}>{title}</Text>
      <Text style={[styles.helperText, { color: colors.mutedForeground }]}>
        {description}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 32,
    paddingVertical: 64,
    gap: 12,
  },
  iconBubble: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: StyleSheet.hairlineWidth,
    marginBottom: 4,
  },
  title: {
    fontSize: 16,
    fontFamily: "Inter_600SemiBold",
  },
  helperText: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
    lineHeight: 18,
  },
  retryBtn: {
    paddingHorizontal: 24,
    paddingVertical: 10,
    borderRadius: 999,
    marginTop: 8,
  },
  retryText: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
  },
});
