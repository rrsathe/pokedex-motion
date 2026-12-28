"use client";

import { createContext, useCallback, useContext, useMemo, useSyncExternalStore } from "react";
import type { PokemonType } from "@/types/pokedex";

export interface TeamMember {
  id: number;
  slug: string;
  name: string;
  types: [PokemonType] | [PokemonType, PokemonType];
  spriteUrl: string;
}

interface PersistedPokedexState {
  shinyMode: boolean;
  favoriteIds: number[];
  team: TeamMember[];
}

const STORAGE_KEY = "pokedex:state:v1";

const DEFAULT_STARTER_TEAM: TeamMember[] = [
  {
    id: 1,
    slug: "bulbasaur",
    name: "Bulbasaur",
    types: ["grass", "poison"],
    spriteUrl:
      "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/1.png",
  },
  {
    id: 4,
    slug: "charmander",
    name: "Charmander",
    types: ["fire"],
    spriteUrl:
      "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/4.png",
  },
  {
    id: 7,
    slug: "squirtle",
    name: "Squirtle",
    types: ["water"],
    spriteUrl:
      "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/7.png",
  },
];

const SERVER_SNAPSHOT: PersistedPokedexState = {
  shinyMode: false,
  favoriteIds: [],
  team: DEFAULT_STARTER_TEAM,
};

let cachedState: PersistedPokedexState | null = null;
const listeners = new Set<() => void>();

function readInitialClientState(): PersistedPokedexState {
  if (typeof window === "undefined") return SERVER_SNAPSHOT;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const seeded: PersistedPokedexState = {
        shinyMode: false,
        favoriteIds: [],
        team: DEFAULT_STARTER_TEAM,
      };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(seeded));
      return seeded;
    }
    const parsed = JSON.parse(raw) as Partial<PersistedPokedexState>;
    return {
      shinyMode: Boolean(parsed.shinyMode),
      favoriteIds: Array.isArray(parsed.favoriteIds)
        ? parsed.favoriteIds.filter((x): x is number => typeof x === "number")
        : [],
      team: Array.isArray(parsed.team) ? parsed.team.slice(0, 6) : DEFAULT_STARTER_TEAM,
    };
  } catch {
    return SERVER_SNAPSHOT;
  }
}

function getClientSnapshot(): PersistedPokedexState {
  if (cachedState === null) {
    cachedState = readInitialClientState();
  }
  return cachedState;
}

function getServerSnapshot(): PersistedPokedexState {
  return SERVER_SNAPSHOT;
}

function updateClientState(
  updater: (prev: PersistedPokedexState) => PersistedPokedexState
) {
  const next = updater(getClientSnapshot());
  cachedState = next;
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage quota errors
    }
  }
  for (const listener of listeners) {
    listener();
  }
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  if (typeof window === "undefined") {
    return () => {
      listeners.delete(listener);
    };
  }
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) {
      cachedState = readInitialClientState();
      for (const l of listeners) l();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

interface PokedexStoreContextValue {
  shinyMode: boolean;
  favoriteIds: number[];
  team: TeamMember[];
  setShinyMode: (next: boolean) => void;
  toggleShinyMode: () => void;
  isFavorite: (id: number) => boolean;
  toggleFavorite: (id: number) => void;
  addToTeam: (member: TeamMember) => { ok: boolean; reason?: "full" | "duplicate" };
  removeFromTeam: (id: number) => void;
  reorderTeam: (fromIndex: number, toIndex: number) => void;
  seedStarterTrio: () => void;
  resetAllData: () => void;
}

const PokedexStoreContext = createContext<PokedexStoreContextValue | null>(null);

export function PokedexStoreProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const state = useSyncExternalStore(
    subscribe,
    getClientSnapshot,
    getServerSnapshot
  );

  const setShinyMode = useCallback((next: boolean) => {
    updateClientState((prev) => ({ ...prev, shinyMode: next }));
  }, []);

  const toggleShinyMode = useCallback(() => {
    updateClientState((prev) => ({ ...prev, shinyMode: !prev.shinyMode }));
  }, []);

  const isFavorite = useCallback(
    (id: number) => state.favoriteIds.includes(id),
    [state.favoriteIds]
  );

  const toggleFavorite = useCallback((id: number) => {
    updateClientState((prev) => {
      const exists = prev.favoriteIds.includes(id);
      return {
        ...prev,
        favoriteIds: exists
          ? prev.favoriteIds.filter((x) => x !== id)
          : [...prev.favoriteIds, id],
      };
    });
  }, []);

  const addToTeam = useCallback(
    (member: TeamMember): { ok: boolean; reason?: "full" | "duplicate" } => {
      const current = getClientSnapshot().team;
      if (current.some((m) => m.id === member.id)) {
        return { ok: false, reason: "duplicate" };
      }
      if (current.length >= 6) {
        return { ok: false, reason: "full" };
      }
      updateClientState((prev) => ({
        ...prev,
        team: [...prev.team, member],
      }));
      return { ok: true };
    },
    []
  );

  const removeFromTeam = useCallback((id: number) => {
    updateClientState((prev) => ({
      ...prev,
      team: prev.team.filter((m) => m.id !== id),
    }));
  }, []);

  const reorderTeam = useCallback((fromIndex: number, toIndex: number) => {
    updateClientState((prev) => {
      if (
        fromIndex === toIndex ||
        fromIndex < 0 ||
        toIndex < 0 ||
        fromIndex >= prev.team.length ||
        toIndex >= prev.team.length
      ) {
        return prev;
      }
      const nextTeam = [...prev.team];
      const [moved] = nextTeam.splice(fromIndex, 1);
      nextTeam.splice(toIndex, 0, moved);
      return { ...prev, team: nextTeam };
    });
  }, []);

  const seedStarterTrio = useCallback(() => {
    updateClientState((prev) => ({
      ...prev,
      team: DEFAULT_STARTER_TEAM,
    }));
  }, []);

  const resetAllData = useCallback(() => {
    updateClientState(() => ({
      shinyMode: false,
      favoriteIds: [],
      team: [],
    }));
  }, []);

  const value = useMemo<PokedexStoreContextValue>(
    () => ({
      shinyMode: state.shinyMode,
      favoriteIds: state.favoriteIds,
      team: state.team,
      setShinyMode,
      toggleShinyMode,
      isFavorite,
      toggleFavorite,
      addToTeam,
      removeFromTeam,
      reorderTeam,
      seedStarterTrio,
      resetAllData,
    }),
    [
      state.shinyMode,
      state.favoriteIds,
      state.team,
      setShinyMode,
      toggleShinyMode,
      isFavorite,
      toggleFavorite,
      addToTeam,
      removeFromTeam,
      reorderTeam,
      seedStarterTrio,
      resetAllData,
    ]
  );

  return (
    <PokedexStoreContext.Provider value={value}>
      {children}
    </PokedexStoreContext.Provider>
  );
}

export function usePokedexStore(): PokedexStoreContextValue {
  const ctx = useContext(PokedexStoreContext);
  if (!ctx) {
    throw new Error("usePokedexStore must be used inside PokedexStoreProvider");
  }
  return ctx;
}
