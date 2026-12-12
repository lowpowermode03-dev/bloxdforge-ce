import {
  getWithLegacy,
  migrateAllLegacyKeys,
  removeWithLegacy,
  toLegacyKey,
  toPlanetBloxdKey,
} from "@/lib/legacy-storage";

describe("PlanetBloxd legacy storage migration", () => {
  beforeEach(() => window.localStorage.clear());

  it("maps legacy namespaced keys to PlanetBloxd keys", () => {
    expect(toPlanetBloxdKey("bloxdforge_chat_sessions_v2")).toBe("planetbloxd_chat_sessions_v2");
    expect(toPlanetBloxdKey("bloxdforge-creator-db")).toBe("planetbloxd-creator-db");
    expect(toLegacyKey("planetbloxd_settings")).toBe("bloxdforge_settings");
  });

  it("reads legacy values and copies them forward", () => {
    window.localStorage.setItem("bloxdforge_settings", "saved-settings");

    expect(getWithLegacy("planetbloxd_settings")).toBe("saved-settings");
    expect(window.localStorage.getItem("planetbloxd_settings")).toBe("saved-settings");
  });

  it("migrates all legacy keys without overwriting PlanetBloxd data", () => {
    window.localStorage.setItem("bloxdforge_palette", "legacy-palette");
    window.localStorage.setItem("planetbloxd_palette", "new-palette");
    window.localStorage.setItem("bloxdforge_palette_backup", "backup-data");

    migrateAllLegacyKeys();

    expect(window.localStorage.getItem("planetbloxd_palette")).toBe("new-palette");
    expect(window.localStorage.getItem("planetbloxd_palette_backup")).toBe("backup-data");
  });

  it("removes both new and legacy versions", () => {
    window.localStorage.setItem("bloxdforge_settings", "old");
    window.localStorage.setItem("planetbloxd_settings", "new");

    removeWithLegacy("planetbloxd_settings");

    expect(window.localStorage.getItem("bloxdforge_settings")).toBeNull();
    expect(window.localStorage.getItem("planetbloxd_settings")).toBeNull();
  });
});
