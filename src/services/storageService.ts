/**
 * Abstract Local Storage service.
 * All components/stores must use this — never access localStorage directly.
 */

export const storageService = {
  /**
   * Retrieve and parse a value by key.
   * Returns null if the key doesn't exist or JSON parsing fails.
   */
  getData<T>(key: string): T | null {
    try {
      const raw = localStorage.getItem(key);
      if (raw === null) return null;
      return JSON.parse(raw) as T;
    } catch {
      console.warn(`[storage] Failed to parse key "${key}"`);
      return null;
    }
  },

  /**
   * Serialize and store a value by key.
   */
  setData<T>(key: string, value: T): void {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      console.error(`[storage] Failed to save key "${key}"`);
    }
  },

  /**
   * Remove a key from storage.
   */
  removeData(key: string): void {
    localStorage.removeItem(key);
  },

  /**
   * Check whether a key exists.
   */
  hasData(key: string): boolean {
    return localStorage.getItem(key) !== null;
  },
};
