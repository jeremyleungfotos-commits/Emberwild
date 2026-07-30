import type { WorldMeta, WorldSave } from "./types";

const INDEX_KEY = "emberwild.world-index.v1";
const WORLD_PREFIX = "emberwild.world.v1.";

interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export function parseSave(raw: string | null): WorldSave | null {
  if (!raw) return null;
  try {
    const value = JSON.parse(raw) as Partial<WorldSave>;
    if (value.format !== "emberworld" || value.version !== 1 || !value.meta || !value.player || !value.inventory) return null;
    return value as WorldSave;
  } catch {
    return null;
  }
}

export class SaveStore {
  private readonly storage: StorageLike;

  constructor(storage: StorageLike = window.localStorage) {
    this.storage = storage;
  }

  list(): WorldMeta[] {
    const index = this.readIndex();
    const valid = index.filter((meta) => this.load(meta.id) !== null);
    if (valid.length !== index.length) this.writeIndex(valid);
    return valid.sort((a, b) => b.updatedAt - a.updatedAt);
  }

  load(id: string): WorldSave | null {
    const primary = parseSave(this.storage.getItem(WORLD_PREFIX + id));
    if (primary) return primary;
    return parseSave(this.storage.getItem(`${WORLD_PREFIX + id}.tmp`));
  }

  save(world: WorldSave): void {
    const json = JSON.stringify(world);
    const key = WORLD_PREFIX + world.meta.id;
    this.storage.setItem(`${key}.tmp`, json);
    this.storage.setItem(key, json);
    this.storage.removeItem(`${key}.tmp`);
    const index = this.readIndex().filter((entry) => entry.id !== world.meta.id);
    index.push(world.meta);
    this.writeIndex(index);
  }

  delete(id: string): void {
    this.storage.removeItem(WORLD_PREFIX + id);
    this.storage.removeItem(`${WORLD_PREFIX + id}.tmp`);
    this.writeIndex(this.readIndex().filter((entry) => entry.id !== id));
  }

  private readIndex(): WorldMeta[] {
    try {
      const parsed = JSON.parse(this.storage.getItem(INDEX_KEY) ?? "[]") as unknown;
      return Array.isArray(parsed) ? (parsed as WorldMeta[]) : [];
    } catch {
      return [];
    }
  }

  private writeIndex(index: WorldMeta[]): void {
    this.storage.setItem(INDEX_KEY, JSON.stringify(index));
  }
}
