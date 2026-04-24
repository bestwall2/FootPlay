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
        { backgroundColor: colors.card },
      ]}
    >
      <SkeletonBlock width={28} height={12} radius={3} delay={delay} />
      <View style={styles.skelTeam}>
        <SkeletonBlock
          width={"55%" as `${number}%`}
          height={12}
          radius={3}
          delay={delay + 50}
        />
        <SkeletonBlock width={24} height={24} radius={6} delay={delay + 100} />
      </View>
      <View style={styles.skelScore}>
        <SkeletonBlock width={42} height={18} radius={4} delay={delay + 150} />
      </View>
      <View style={styles.skelTeam}>
        <SkeletonBlock width={24} height={24} radius={6} delay={delay + 200} />
        <SkeletonBlock
          width={"55%" as `${number}%`}
          height={12}
          radius={3}
          delay={delay + 250}
        />
      </View>
    </View>
  );
};

const SkeletonLeagueHeader = ({ delay }: { delay: number }) => {
  const colors = useColors();
  return (
    <View
      style={[
        styles.skelLeagueHeader,
        { backgroundColor: colors.card, borderColor: colors.border },
      ]}
    >
      <SkeletonBlock width={12} height={12} radius={3} delay={delay} />
      <View style={styles.skelLeagueRight}>
        <SkeletonBlock width={120} height={14} radius={3} delay={delay + 50} />
        <SkeletonBlock width={28} height={28} radius={14} delay={delay + 100} />
      </View>
    </View>
  );
};

export function LoadingState({
  label,
  count = 6,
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
      <SkeletonLeagueHeader delay={0} />
      {Array.from({ length: 3 }).map((_, i) => (
        <SkeletonCard key={`a-${i}`} delay={i * 60} />
      ))}
      <SkeletonLeagueHeader delay={150} />
      {Array.from({ length: Math.max(1, count - 4) }).map((_, i) => (
        <SkeletonCard key={`b-${i}`} delay={200 + i * 60} />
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
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 12,
    marginBottom: 6,
    gap: 12,
  },
  skelTeam: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    minWidth: 0,
  },
  skelScore: {
    minWidth: 78,
    alignItems: "center",
  },
  skelLeagueHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 12,
    paddingVertical: 12,
    marginTop: 16,
    marginBottom: 6,
    borderRadius: 12,
    borderWidth: StyleSheet.hairlineWidth,
  },
  skelLeagueRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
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
