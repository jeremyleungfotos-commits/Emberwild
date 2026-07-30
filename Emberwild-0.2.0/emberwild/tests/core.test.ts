import { describe, expect, it } from "vitest";
import mainSource from "../src/main.ts?raw";
import indexHtml from "../index.html?raw";
import { BLOCKS, ITEMS, RECIPES } from "../src/content";
import { CREATURE_DEFINITIONS } from "../src/entities";
import { Inventory } from "../src/inventory";
import { hash2, seedFromString } from "../src/noise";
import { parseSave, SaveStore } from "../src/saveStore";
import type { WorldSave } from "../src/types";
import { LANDMARK_KINDS, WorldGenerator } from "../src/worldgen";

class MemoryStorage {
  private readonly values = new Map<string, string>();

  getItem(key: string): string | null {
    return this.values.get(key) ?? null;
  }

  setItem(key: string, value: string): void {
    this.values.set(key, value);
  }

  removeItem(key: string): void {
    this.values.delete(key);
  }
}

function exampleSave(): WorldSave {
  return {
    format: "emberworld",
    version: 1,
    meta: {
      id: "test-world",
      name: "Testkern",
      seedText: "amber-test",
      seed: seedFromString("amber-test"),
      mode: "survival",
      difficulty: "normal",
      createdAt: 10,
      updatedAt: 20,
      playSeconds: 0,
      day: 1,
    },
    player: {
      position: { x: 0, y: 12, z: 0 },
      rotation: { yaw: 0, pitch: 0 },
      health: 100,
      hunger: 100,
      stamina: 100,
      experience: 0,
      level: 0,
      spawn: { x: 0, y: 12, z: 0 },
    },
    inventory: new Inventory("survival").serialize(),
    overrides: [["0,11,0", 0]],
    timeOfDay: 0.3,
    quest: { index: 0, progress: {} },
  };
}

describe("deterministische Weltbasis", () => {
  it("wandelt denselben Seed-Text immer gleich um", () => {
    expect(seedFromString("amber-horizon")).toBe(seedFromString("amber-horizon"));
    expect(seedFromString("amber-horizon")).not.toBe(seedFromString("frost-horizon"));
  });

  it("liefert stabile Hash- und Höhendaten", () => {
    expect(hash2(18, -42, 12345)).toBe(hash2(18, -42, 12345));
    const first = new WorldGenerator(12345);
    const second = new WorldGenerator(12345);
    const samples = [
      [0, 0],
      [16, 16],
      [-75, 28],
      [322, -190],
    ] as const;
    expect(samples.map(([x, z]) => first.heightAt(x, z))).toEqual(
      samples.map(([x, z]) => second.heightAt(x, z)),
    );
    expect(samples.map(([x, z]) => first.biomeAt(x, z))).toEqual(
      samples.map(([x, z]) => second.biomeAt(x, z)),
    );
  });

  it("erzeugt Grundstein und eine begehbare Oberfläche", () => {
    const world = new WorldGenerator(98765);
    expect(world.getNaturalBlock(0, -3, 0)).not.toBe(0);
    const height = world.heightAt(0, 0);
    expect(world.getNaturalBlock(0, height, 0)).not.toBe(0);
    expect(world.getNaturalBlock(0, 46, 0)).toBe(0);
  });

  it("erzeugt reproduzierbare, tatsächlich gebaute Landmarken", () => {
    const first = new WorldGenerator(437829);
    const second = new WorldGenerator(437829);
    let landmark = null;
    for (let x = -56; x <= 56 && !landmark; x += 1) {
      for (let z = -56; z <= 56 && !landmark; z += 1) landmark = first.landmarkAt(x, z);
    }
    expect(landmark).not.toBeNull();
    expect(second.landmarkAt(landmark!.x, landmark!.z)).toEqual(landmark);
    let structureBlocks = 0;
    for (let x = landmark!.x - landmark!.radius; x <= landmark!.x + landmark!.radius; x += 1) {
      for (let z = landmark!.z - landmark!.radius; z <= landmark!.z + landmark!.radius; z += 1) {
        for (let y = landmark!.baseY + 1; y <= landmark!.baseY + 15; y += 1) {
          if (first.getNaturalBlock(x, y, z) !== 0) structureBlocks += 1;
        }
      }
    }
    expect(structureBlocks).toBeGreaterThan(30);
  });

  it("verteilt alle acht Biome über eine grosse Weltregion", () => {
    const world = new WorldGenerator(814273);
    const biomes = new Set<string>();
    for (let x = -3200; x <= 3200; x += 96) {
      for (let z = -3200; z <= 3200; z += 96) biomes.add(world.biomeAt(x, z));
    }
    expect(biomes.size).toBe(8);
  });
});

describe("erweiterter Inhaltskatalog", () => {
  it("enthält den zugesagten Umfang an Blöcken, Gegenständen, Rezepten, Kreaturen und Bauwerken", () => {
    expect(Object.keys(BLOCKS).length).toBeGreaterThanOrEqual(49);
    expect(Object.keys(ITEMS).length).toBeGreaterThanOrEqual(110);
    expect(RECIPES.length).toBeGreaterThanOrEqual(60);
    expect(Object.keys(CREATURE_DEFINITIONS).length).toBe(20);
    expect(LANDMARK_KINDS).toHaveLength(8);
  });

  it("verweist in allen Rezepten nur auf registrierte Gegenstände", () => {
    const recipeIds = new Set<string>();
    RECIPES.forEach((recipe) => {
      expect(recipeIds.has(recipe.id), `doppelte Rezept-ID ${recipe.id}`).toBe(false);
      recipeIds.add(recipe.id);
      expect(ITEMS[recipe.output.item], `fehlende Ausgabe ${recipe.output.item}`).toBeDefined();
      recipe.inputs.forEach((input) => {
        expect(ITEMS[input.item], `fehlende Zutat ${input.item}`).toBeDefined();
        expect(input.count).toBeGreaterThan(0);
      });
    });
  });

  it("liefert für jede Kreatur gültige Beute und mindestens ein Habitat", () => {
    Object.values(CREATURE_DEFINITIONS).forEach((definition) => {
      expect(ITEMS[definition.drop.item], `${definition.id} hat ungültige Beute`).toBeDefined();
      expect(definition.habitats.length).toBeGreaterThan(0);
      expect(definition.health).toBeGreaterThan(0);
    });
  });

  it("verwendet auch bei Bonusbeute nur registrierte Gegenstände", () => {
    Object.values(BLOCKS).forEach((definition) => {
      if (definition.drop) expect(ITEMS[definition.drop]).toBeDefined();
      if (definition.bonusDrop) {
        expect(ITEMS[definition.bonusDrop.item]).toBeDefined();
        expect(definition.bonusDrop.chance).toBeGreaterThan(0);
        expect(definition.bonusDrop.chance).toBeLessThanOrEqual(1);
      }
    });
  });
});

describe("Inventar und Fertigung", () => {
  it("verbraucht Zutaten und erzeugt das Ergebnis", () => {
    const inventory = new Inventory("survival");
    inventory.add("emberwood", 2);
    const recipe = RECIPES.find((entry) => entry.id === "planks");
    expect(recipe).toBeDefined();
    expect(inventory.craft(recipe!)).toBe(true);
    expect(inventory.count("emberwood")).toBe(1);
    expect(inventory.count("ember_plank")).toBe(4);
  });

  it("verhindert Fertigung ohne Zutaten", () => {
    const inventory = new Inventory("survival");
    const recipe = RECIPES.find((entry) => entry.id === "ember-blade");
    expect(inventory.craft(recipe!)).toBe(false);
    expect(inventory.count("ember_blade")).toBe(0);
  });

  it("behandelt den freien Modus als unbegrenzt", () => {
    const inventory = new Inventory("creative");
    expect(inventory.remove("crafted_stone", 500)).toBe(true);
    expect(inventory.count("crafted_stone")).toBe(999);
  });

  it("legt Rüstung an, berechnet Schutz und speichert die Ausrüstung", () => {
    const inventory = new Inventory("survival");
    inventory.add("forged_helm", 1);
    inventory.add("forged_chest", 1);
    expect(inventory.equip("forged_helm")).toBe("head");
    expect(inventory.equip("forged_chest")).toBe("chest");
    expect(inventory.armorValue()).toBe(12);
    const restored = new Inventory("survival", inventory.serialize());
    expect(restored.equipment.head).toBe("forged_helm");
    expect(restored.equipment.chest).toBe("forged_chest");
    expect(restored.armorValue()).toBe(12);
  });
});

describe("versionierte Spielstände", () => {
  it("speichert, listet und lädt eine Welt", () => {
    const storage = new MemoryStorage();
    const saves = new SaveStore(storage);
    const world = exampleSave();
    saves.save(world);
    expect(saves.list()).toHaveLength(1);
    expect(saves.load(world.meta.id)).toEqual(world);
  });

  it("weist beschädigte oder fremde Daten zurück", () => {
    expect(parseSave("{kaputt")).toBeNull();
    expect(parseSave(JSON.stringify({ format: "other", version: 1 }))).toBeNull();
  });

  it("entfernt Welt und Indexeintrag gemeinsam", () => {
    const storage = new MemoryStorage();
    const saves = new SaveStore(storage);
    const world = exampleSave();
    saves.save(world);
    saves.delete(world.meta.id);
    expect(saves.load(world.meta.id)).toBeNull();
    expect(saves.list()).toEqual([]);
  });
});

describe("Benutzeroberfläche", () => {
  it("enthält für alle statisch abgefragten ID-Selektoren ein HTML-Element", () => {
    const ids = [...mainSource.matchAll(/\$(?:<[^>]+>)?\(\s*["']#([A-Za-z0-9_-]+)["']\s*\)/g)].map((match) => match[1]);
    expect(ids.length).toBeGreaterThan(30);
    [...new Set(ids)].forEach((id) => expect(indexHtml, `HTML-ID #${id} fehlt`).toContain(`id="${id}"`));
  });
});
