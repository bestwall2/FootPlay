import { Feather } from "@expo/vector-icons";
import React from "react";
import {
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { useColors } from "@/hooks/useColors";

const SkeletonBlock = ({
  width,
  height,
  radius = 6,
}: {
  width: number | `${number}%`;
  height: number;
  radius?: number;
  delay?: number;
}) => {
  const colors = useColors();
  return (
    <View
      style={{
        width,
        height,
        borderRadius: radius,
        backgroundColor: colors.elevated,
        opacity: 0.55,
      }}
    />
  );
};

const SkeletonCard = ({ delay }: { delay: number }) => {
  const colors = useColors();
  return (
    <View
      style={[
        styles.skelCard,
        { backgroundColor: colors.card, borderColor: colors.border },
      ]}
    >
      <View style={styles.skelHeader}>
        <SkeletonBlock width={48} height={14} radius={4} delay={delay} />
        <SkeletonBlock width={36} height={14} radius={4} delay={delay + 50} />
      </View>
      <View style={styles.skelTeams}>
        <View style={styles.skelTeamRow}>
          <SkeletonBlock width={28} height={28} radius={8} delay={delay + 100} />
          <SkeletonBlock
            width={"60%" as `${number}%`}
            height={14}
            radius={4}
            delay={delay + 150}
          />
        </View>
        <View style={styles.skelTeamRow}>
          <SkeletonBlock width={28} height={28} radius={8} delay={delay + 200} />
          <SkeletonBlock
            width={"50%" as `${number}%`}
            height={14}
            radius={4}
            delay={delay + 250}
          />
        </View>
      </View>
    </View>
  );
};

export function LoadingState({
  label,
  count = 5,
}: {
  label?: string;
  count?: number;
}) {
  const colors = useColors();
  return (
    <View style={styles.skelWrap}>
      {label && (
        <Text style={[styles.skelLabel, { color: colors.mutedForeground }]}>
          {label}
        </Text>
      )}
      {Array.from({ length: count }).map((_, i) => (
        <SkeletonCard key={i} delay={i * 100} />
      ))}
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
  skelWrap: {
    paddingHorizontal: 16,
    paddingTop: 8,
  },
  skelLabel: {
    fontSize: 12,
    fontFamily: "Inter_500Medium",
    paddingVertical: 8,
    textAlign: "center",
  },
  skelCard: {
    borderRadius: 18,
    padding: 14,
    marginBottom: 8,
    borderWidth: StyleSheet.hairlineWidth,
  },
  skelHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 14,
  },
  skelTeams: {
    gap: 12,
  },
  skelTeamRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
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
    fontFamily: "Inter_700Bold",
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
    fontFamily: "Inter_700Bold",
  },
});
