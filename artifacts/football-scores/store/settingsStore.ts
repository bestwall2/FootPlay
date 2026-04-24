import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

interface SettingsState {
  liveRefreshEnabled: boolean;
  hapticsEnabled: boolean;
  showOddsEnabled: boolean;
  toggleLiveRefresh: () => void;
  toggleHaptics: () => void;
  toggleShowOdds: () => void;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      liveRefreshEnabled: true,
      hapticsEnabled: true,
      showOddsEnabled: true,
      toggleLiveRefresh: () =>
        set((s) => ({ liveRefreshEnabled: !s.liveRefreshEnabled })),
      toggleHaptics: () =>
        set((s) => ({ hapticsEnabled: !s.hapticsEnabled })),
      toggleShowOdds: () =>
        set((s) => ({ showOddsEnabled: !s.showOddsEnabled })),
    }),
    {
      name: "fs-settings",
      storage: createJSONStorage(() => AsyncStorage),
    },
  ),
);
