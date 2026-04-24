import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

interface FavoritesState {
  favoriteTeams: number[];
  favoriteLeagues: number[];
  toggleTeam: (id: number) => void;
  toggleLeague: (id: number) => void;
  isTeamFavorite: (id: number) => boolean;
  isLeagueFavorite: (id: number) => boolean;
}

export const useFavoritesStore = create<FavoritesState>()(
  persist(
    (set, get) => ({
      favoriteTeams: [],
      favoriteLeagues: [],
      toggleTeam: (id) =>
        set((s) => ({
          favoriteTeams: s.favoriteTeams.includes(id)
            ? s.favoriteTeams.filter((t) => t !== id)
            : [...s.favoriteTeams, id],
        })),
      toggleLeague: (id) =>
        set((s) => ({
          favoriteLeagues: s.favoriteLeagues.includes(id)
            ? s.favoriteLeagues.filter((l) => l !== id)
            : [...s.favoriteLeagues, id],
        })),
      isTeamFavorite: (id) => get().favoriteTeams.includes(id),
      isLeagueFavorite: (id) => get().favoriteLeagues.includes(id),
    }),
    {
      name: "fs-favorites",
      storage: createJSONStorage(() => AsyncStorage),
    },
  ),
);
