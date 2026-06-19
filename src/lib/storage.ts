// ─── Maqra — AsyncStorage Helpers ──────────────────────────────────────────
// Thin wrapper around AsyncStorage that serialises / deserialises JSON and
// provides a typed API consumed by the Zustand persist middleware.

import AsyncStorage from '@react-native-async-storage/async-storage';

export const STORAGE_KEYS = {
  LIBRARY_STORE: 'maqra:library-store',
} as const;

/** Persist a JSON-serialisable value under a given key. */
export async function saveData<T>(key: string, value: T): Promise<void> {
  try {
    const json = JSON.stringify(value);
    await AsyncStorage.setItem(key, json);
  } catch (err) {
    console.error('[Maqra] saveData error', err);
  }
}

/** Load and parse a JSON value from AsyncStorage. Returns null if missing. */
export async function loadData<T>(key: string): Promise<T | null> {
  try {
    const json = await AsyncStorage.getItem(key);
    if (json === null) return null;
    return JSON.parse(json) as T;
  } catch (err) {
    console.error('[Maqra] loadData error', err);
    return null;
  }
}

/** Remove a value from AsyncStorage. */
export async function removeData(key: string): Promise<void> {
  try {
    await AsyncStorage.removeItem(key);
  } catch (err) {
    console.error('[Maqra] removeData error', err);
  }
}

/**
 * Zustand StateStorage adapter for the persist middleware.
 * Zustand persist expects { getItem, setItem, removeItem } returning
 * string | null (or promises thereof).
 */
export const zustandAsyncStorage = {
  getItem: async (name: string): Promise<string | null> => {
    return AsyncStorage.getItem(name);
  },
  setItem: async (name: string, value: string): Promise<void> => {
    await AsyncStorage.setItem(name, value);
  },
  removeItem: async (name: string): Promise<void> => {
    await AsyncStorage.removeItem(name);
  },
};
