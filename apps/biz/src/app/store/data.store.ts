import { create } from "zustand";

type CacheEntry<T = any> = {
  data?: T;
  loading: boolean;
  error?: string;
  lastFetched?: number;
};

type DataStore = {
  cache: Record<string, CacheEntry>;
  fetch: <T>(
    key: string,
    fetcher: () => Promise<T>,
    options?: { force?: boolean }
  ) => Promise<T>;
  invalidate: (key: string) => void;
  clear: () => void;
};

export const useDataStore = create<DataStore>((set, get) => ({
  cache: {},

  fetch: async (key, fetcher, options) => {
    const entry = get().cache[key];

    // Return cached data if exists and not forced
    if (entry?.data && !options?.force) {
      return entry.data as any;
    }

    // If already loading, wait until it's done
    if (entry?.loading) {
      return new Promise((resolve, reject) => {
        const interval = setInterval(() => {
          const latest = get().cache[key];
          if (!latest?.loading) {
            clearInterval(interval);
            latest?.error ? reject(latest.error) : resolve(latest?.data);
          }
        }, 50);
      });
    }

    set((state) => ({
      cache: {
        ...state.cache,
        [key]: { ...state.cache[key], loading: true },
      },
    }));

    try {
      const data = await fetcher();

      set((state) => ({
        cache: {
          ...state.cache,
          [key]: {
            data,
            loading: false,
            error: undefined,
            lastFetched: Date.now(),
          },
        },
      }));

      return data;
    } catch (err: any) {
      set((state) => ({
        cache: {
          ...state.cache,
          [key]: {
            data: undefined,
            loading: false,
            error: err?.message || "Failed to fetch",
          },
        },
      }));

      throw err;
    }
  },

  invalidate: (key) =>
    set((state) => {
      const next = { ...state.cache };
      delete next[key];
      return { cache: next };
    }),

  clear: () => set({ cache: {} }),
}));