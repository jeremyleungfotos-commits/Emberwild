import { QUESTS } from "./content";
import type { QuestData } from "./types";

export class QuestTracker {
  index: number;
  readonly progress: Record<string, number>;

  constructor(data?: QuestData) {
    this.index = Math.max(0, Math.min(QUESTS.length, data?.index ?? 0));
    this.progress = { ...(data?.progress ?? {}) };
  }

  current() {
    return QUESTS[this.index] ?? null;
  }

  record(event: string, amount = 1): { completed: boolean; reward?: { item: string; count: number }; title?: string } {
    const quest = this.current();
    if (!quest || quest.event !== event) return { completed: false };
    this.progress[quest.id] = Math.min(quest.target, (this.progress[quest.id] ?? 0) + amount);
    if (this.progress[quest.id] < quest.target) return { completed: false };
    const result = { completed: true, reward: quest.reward, title: quest.title };
    this.index += 1;
    return result;
  }

  value(): number {
    const quest = this.current();
    return quest ? (this.progress[quest.id] ?? 0) : 0;
  }

  serialize(): QuestData {
    return { index: this.index, progress: { ...this.progress } };
  }
}
