import { toWorkshopItem, type WorkshopAssetRow } from "./workshop";

const row = (overrides: Partial<WorkshopAssetRow> = {}): WorkshopAssetRow => ({
  id: "asset-1",
  type: "texture",
  title: "Nebula Pack",
  author: null,
  description: null,
  file_url: "https://cdn.example.test/nebula.zip",
  image_url: "https://cdn.example.test/nebula.png",
  content: null,
  tags: ["space"],
  is_ai: false,
  download_count: 4,
  created_at: "2026-12-12T00:00:00.000Z",
  updated_at: "2026-12-12T00:00:00.000Z",
  ...overrides,
});

describe("Supabase Workshop adapter", () => {
  it("maps texture records to Workshop texture items", () => {
    expect(toWorkshopItem(row())).toMatchObject({
      name: "Nebula Pack",
      author: "Unknown",
      file: "https://cdn.example.test/nebula.zip",
      img: "https://cdn.example.test/nebula.png",
      tags: ["space"],
    });
  });

  it("maps schematic records to build items", () => {
    expect(toWorkshopItem(row({
      type: "schematic",
      title: "Orbit Base",
      file_url: "https://cdn.example.test/orbit.schematic",
    }))).toMatchObject({ name: "Orbit Base", url: "https://cdn.example.test/orbit.schematic" });
  });

  it("maps script records with their content", () => {
    expect(toWorkshopItem(row({
      type: "script",
      title: "Welcome",
      content: "player.sendMessage('Hello');",
    }))).toMatchObject({
      title: "Welcome",
      code: "player.sendMessage('Hello');",
      hash: "asset-1",
    });
  });

  it("maps shader archives as downloadable ZIP assets", () => {
    expect(toWorkshopItem(row({
      type: "shader",
      title: "Soft Lighting",
      file_url: "https://cdn.example.test/soft-lighting.zip",
      image_url: null,
    }))).toMatchObject({
      name: "Soft Lighting",
      file: "https://cdn.example.test/soft-lighting.zip",
    });
  });
});
