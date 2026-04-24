import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React from "react";
import {
  Platform,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from "react-native";

import { ScreenHeader } from "@/components/ScreenHeader";
import { useColors } from "@/hooks/useColors";
import { useFavoritesStore } from "@/store/favoritesStore";
import { useSettingsStore } from "@/store/settingsStore";

interface RowProps {
  icon: keyof typeof Feather.glyphMap;
  title: string;
  description: string;
  value: boolean;
  onToggle: () => void;
}

const SettingRow = ({
  icon,
  title,
  description,
  value,
  onToggle,
}: RowProps) => {
  const colors = useColors();
  return (
    <View
      style={[
        styles.row,
        { backgroundColor: colors.card, borderColor: colors.border },
      ]}
    >
      <View
        style={[
          styles.iconBubble,
          {
            backgroundColor: colors.elevated,
            borderColor: colors.border,
          },
        ]}
      >
        <Feather name={icon} size={16} color={colors.primary} />
      </View>
      <View style={styles.rowText}>
        <Text style={[styles.title, { color: colors.foreground }]}>
          {title}
        </Text>
        <Text style={[styles.sub, { color: colors.mutedForeground }]}>
          {description}
        </Text>
      </View>
      <Switch
        value={value}
        onValueChange={onToggle}
        trackColor={{ false: colors.elevated, true: colors.primary }}
        thumbColor="#FFFFFF"
        ios_backgroundColor={colors.elevated}
      />
    </View>
  );
};

const InfoRow = ({
  icon,
  label,
  value,
}: {
  icon: keyof typeof Feather.glyphMap;
  label: string;
  value: string;
}) => {
  const colors = useColors();
  return (
    <View
      style={[
        styles.row,
        { backgroundColor: colors.card, borderColor: colors.border },
      ]}
    >
      <View
        style={[
          styles.iconBubble,
          { backgroundColor: colors.elevated, borderColor: colors.border },
        ]}
      >
        <Feather name={icon} size={16} color={colors.accent} />
      </View>
      <View style={styles.rowText}>
        <Text style={[styles.title, { color: colors.foreground }]}>
          {label}
        </Text>
        <Text style={[styles.sub, { color: colors.mutedForeground }]}>
          {value}
        </Text>
      </View>
    </View>
  );
};

const SectionTitle = ({ children }: { children: string }) => {
  const colors = useColors();
  return (
    <Text style={[styles.section, { color: colors.mutedForeground }]}>
      {children}
    </Text>
  );
};

export default function SettingsScreen() {
  const colors = useColors();
  const settings = useSettingsStore();
  const favTeams = useFavoritesStore((s) => s.favoriteTeams);
  const favLeagues = useFavoritesStore((s) => s.favoriteLeagues);

  const handle = (fn: () => void) => () => {
    if (settings.hapticsEnabled && Platform.OS !== "web") {
      Haptics.selectionAsync();
    }
    fn();
  };

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <ScreenHeader title="Settings" subtitle="Personalize your scores" />

      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: 16,
          paddingBottom: Platform.OS === "web" ? 100 : 32,
        }}
        showsVerticalScrollIndicator={false}
      >
        <SectionTitle>LIVE</SectionTitle>
        <SettingRow
          icon="refresh-cw"
          title="Background refresh"
          description="Auto-refresh scores every 20 seconds"
          value={settings.liveRefreshEnabled}
          onToggle={handle(settings.toggleLiveRefresh)}
        />
        <SettingRow
          icon="bar-chart-2"
          title="Show odds"
          description="Display 1 / X / 2 odds on match cards"
          value={settings.showOddsEnabled}
          onToggle={handle(settings.toggleShowOdds)}
        />

        <SectionTitle>EXPERIENCE</SectionTitle>
        <SettingRow
          icon="smartphone"
          title="Haptic feedback"
          description="Subtle vibration on date and toggle taps"
          value={settings.hapticsEnabled}
          onToggle={settings.toggleHaptics}
        />

        <SectionTitle>FAVORITES</SectionTitle>
        <InfoRow
          icon="star"
          label="Saved leagues"
          value={
            favLeagues.length > 0
              ? `${favLeagues.length} pinned`
              : "Tap the star on any league to pin it"
          }
        />
        <InfoRow
          icon="users"
          label="Saved teams"
          value={
            favTeams.length > 0
              ? `${favTeams.length} pinned`
              : "Coming next: pin teams from match details"
          }
        />

        <SectionTitle>ABOUT</SectionTitle>
        <InfoRow icon="zap" label="Theme" value="Deep Midnight" />
        <InfoRow icon="globe" label="Data source" value="KarimTV · 365scores" />
        <InfoRow icon="info" label="Version" value="1.0.0" />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  section: {
    fontSize: 11,
    fontFamily: "Inter_700Bold",
    letterSpacing: 1.2,
    marginTop: 18,
    marginBottom: 8,
    paddingHorizontal: 4,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    padding: 14,
    borderRadius: 14,
    borderWidth: StyleSheet.hairlineWidth,
    marginBottom: 8,
  },
  iconBubble: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: StyleSheet.hairlineWidth,
  },
  rowText: {
    flex: 1,
  },
  title: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
  },
  sub: {
    fontSize: 12,
    fontFamily: "Inter_500Medium",
    marginTop: 2,
  },
});
