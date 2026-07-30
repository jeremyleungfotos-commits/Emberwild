import { CREATIVE_HOTBAR, ITEMS, RECIPES, type Recipe } from "./content";
import type { EquipSlot, GameMode, InventoryData } from "./types";

const SURVIVAL_HOTBAR: Array<string | null> = [
  null,
  null,
  null,
  null,
  null,
  null,
  null,
  null,
  null,
];

export class Inventory {
  readonly counts = new Map<string, number>();
  readonly durability = new Map<string, number>();
  readonly equipment: Partial<Record<EquipSlot, string>> = {};
  hotbar: Array<string | null>;
  selected = 0;
  readonly mode: GameMode;

  constructor(mode: GameMode, data?: InventoryData) {
    this.mode = mode;
    if (data) {
      Object.entries(data.counts).forEach(([id, count]) => {
        if (ITEMS[id] && count > 0) this.counts.set(id, Math.floor(count));
      });
      Object.entries(data.durability).forEach(([id, value]) => {
        if (ITEMS[id]) this.durability.set(id, value);
      });
      Object.entries(data.equipment ?? {}).forEach(([slot, id]) => {
        if (id && ITEMS[id]?.equipSlot === slot) this.equipment[slot as EquipSlot] = id;
      });
      this.hotbar = data.hotbar.slice(0, 9);
      while (this.hotbar.length < 9) this.hotbar.push(null);
      this.selected = Math.max(0, Math.min(8, data.selected));
    } else if (mode === "creative") {
      this.hotbar = [...CREATIVE_HOTBAR];
      Object.keys(ITEMS).forEach((id) => this.counts.set(id, 999));
    } else {
      this.hotbar = [...SURVIVAL_HOTBAR];
      this.add("sunberry", 3);
    }
  }

  count(itemId: string): number {
    return this.mode === "creative" ? 999 : (this.counts.get(itemId) ?? 0);
  }

  add(itemId: string, amount = 1): number {
    const item = ITEMS[itemId];
    if (!item || amount <= 0) return 0;
    if (this.mode === "creative") return amount;
    const before = this.count(itemId);
    const after = Math.min(999, before + Math.floor(amount));
    this.counts.set(itemId, after);
    if (item.maxStack === 1 && item.maxDurability && !this.durability.has(itemId)) {
      this.durability.set(itemId, item.maxDurability);
    }
    if (!this.hotbar.includes(itemId)) {
      const empty = this.hotbar.indexOf(null);
      if (empty >= 0) this.hotbar[empty] = itemId;
    }
    return after - before;
  }

  remove(itemId: string, amount = 1): boolean {
    if (this.mode === "creative") return true;
    const current = this.count(itemId);
    if (amount <= 0 || current < amount) return false;
    const next = current - amount;
    if (next === 0) {
      this.counts.delete(itemId);
      this.hotbar = this.hotbar.map((id) => (id === itemId ? null : id));
    } else {
      this.counts.set(itemId, next);
    }
    return true;
  }

  has(inputs: Array<{ item: string; count: number }>): boolean {
    return inputs.every((input) => this.count(input.item) >= input.count);
  }

  craft(recipe: Recipe): boolean {
    if (!this.has(recipe.inputs)) return false;
    if (this.mode !== "creative") {
      recipe.inputs.forEach((input) => this.remove(input.item, input.count));
    }
    this.add(recipe.output.item, recipe.output.count);
    return true;
  }

  craftById(recipeId: string): Recipe | null {
    const recipe = RECIPES.find((entry) => entry.id === recipeId);
    return recipe && this.craft(recipe) ? recipe : null;
  }

  selectedItem(): string | null {
    return this.hotbar[this.selected] ?? null;
  }

  assignSelected(itemId: string): boolean {
    if (!ITEMS[itemId] || this.count(itemId) <= 0) return false;
    this.hotbar = this.hotbar.map((id, index) => (index !== this.selected && id === itemId ? null : id));
    this.hotbar[this.selected] = itemId;
    return true;
  }

  equip(itemId: string): EquipSlot | null {
    const item = ITEMS[itemId];
    if (!item?.equipSlot || this.count(itemId) <= 0) return null;
    const slot = item.equipSlot;
    this.equipment[slot] = itemId;
    return slot;
  }

  armorValue(): number {
    return Object.values(this.equipment).reduce((total, itemId) => total + (itemId ? ITEMS[itemId]?.armor ?? 0 : 0), 0);
  }

  damageArmor(amount = 1): void {
    if (this.mode === "creative") return;
    Object.entries(this.equipment).forEach(([slot, itemId]) => {
      if (!itemId) return;
      const intact = this.useDurability(itemId, amount);
      if (!intact || this.count(itemId) <= 0) delete this.equipment[slot as EquipSlot];
    });
  }

  useDurability(itemId: string, amount = 1): boolean {
    const item = ITEMS[itemId];
    if (!item?.maxDurability || this.mode === "creative") return true;
    const next = (this.durability.get(itemId) ?? item.maxDurability) - amount;
    if (next <= 0) {
      this.durability.delete(itemId);
      this.remove(itemId, 1);
      return false;
    }
    this.durability.set(itemId, next);
    return true;
  }

  serialize(): InventoryData {
    return {
      counts: Object.fromEntries(this.counts),
      durability: Object.fromEntries(this.durability),
      hotbar: [...this.hotbar],
      selected: this.selected,
      equipment: { ...this.equipment },
    };
  }
}
