/**
 * One-time migration from BloxdForge storage keys to PlanetBloxd keys.
 *
 * The rebrand renamed every `bloxdforge_*` localStorage key and the
 * IndexedDB database. Existing users must not lose settings, packs,
 * chat history or palettes, so every read falls back to the legacy
 * key and copies the value forward on first access.
 *
 * New code should only use the `planetbloxd_*` keys. This module is
 * the only place that still knows the old names.
 */

const LEGACY_PREFIX = "bloxdforge_";
const NEW_PREFIX = "planetbloxd_";

/** Map a legacy key to its PlanetBloxd replacement. */
export function toPlanetBloxdKey(key: string): string {
  if (key.startsWith(LEGACY_PREFIX)) {
    return NEW_PREFIX + key.slice(LEGACY_PREFIX.length);
  }
  if (key === "bloxdforge-creator-db") return "planetbloxd-creator-db";
  if (key === "bloxdforge_settings") return "planetbloxd_settings";
  if (key === "bloxdforge_recommendations") return "planetbloxd_recommendations";
  return key;
}

export function toLegacyKey(key: string): string {
  if (key.startsWith(NEW_PREFIX)) {
    return LEGACY_PREFIX + key.slice(NEW_PREFIX.length);
  }
  if (key === "planetbloxd-creator-db") return "bloxdforge-creator-db";
  return key;
}

/**
 * Read a value, falling back to the legacy BloxdForge key.
 * If only the legacy value exists it is copied to the new key.
 */
export function getWithLegacy(key: string): string | null {
  if (typeof window === "undefined") return null;
  const direct = window.localStorage.getItem(key);
  if (direct !== null) return direct;
  const legacy = toLegacyKey(key);
  if (legacy === key) return null;
  const legacyValue = window.localStorage.getItem(legacy);
  if (legacyValue !== null) {
    try {
      window.localStorage.setItem(key, legacyValue);
    } catch {
      /* storage full / private mode — value still returned */
    }
  }
  return legacyValue;
}

/** Remove both the new and legacy keys. */
export function removeWithLegacy(key: string): void {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(key);
  const legacy = toLegacyKey(key);
  if (legacy !== key) window.localStorage.removeItem(legacy);
}

/**
 * Migrate every known legacy key in one pass. Call once on app boot
 * (SettingsManager) so direct `localStorage.getItem` calls in older
 * components keep working even before they are updated.
 */
export function migrateAllLegacyKeys(): void {
  if (typeof window === "undefined") return;
  try {
    const legacyKeys: string[] = [];
    for (let i = 0; i < window.localStorage.length; i++) {
      const k = window.localStorage.key(i);
      if (k && k.startsWith(LEGACY_PREFIX)) legacyKeys.push(k);
    }
    for (const legacy of legacyKeys) {
      const next = toPlanetBloxdKey(legacy);
      if (window.localStorage.getItem(next) === null) {
        const value = window.localStorage.getItem(legacy);
        if (value !== null) window.localStorage.setItem(next, value);
      }
    }
  } catch {
    /* private mode etc. — migration is best-effort */
  }
}
