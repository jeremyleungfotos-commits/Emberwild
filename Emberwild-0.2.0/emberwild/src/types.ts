export type GameMode = "survival" | "creative" | "hardcore" | "spectator";
export type Difficulty = "peaceful" | "easy" | "normal" | "hard";
export type BiomeId =
  | "sunmeadow"
  | "amberreach"
  | "frostveil"
  | "emberfen"
  | "verdantwilds"
  | "crystalhighlands"
  | "ashlands"
  | "azurecoast";
export type EquipSlot = "head" | "chest" | "legs" | "feet";

export interface Vec3Data {
  x: number;
  y: number;
  z: number;
}

export interface Settings {
  renderDistance: number;
  fov: number;
  shadows: boolean;
  brightness: number;
  sensitivity: number;
  volume: number;
  highContrast: boolean;
  reducedMotion: boolean;
  subtitles: boolean;
  uiScale: number;
}

export interface WorldMeta {
  id: string;
  name: string;
  seedText: string;
  seed: number;
  mode: GameMode;
  difficulty: Difficulty;
  createdAt: number;
  updatedAt: number;
  playSeconds: number;
  day: number;
}

export interface InventoryData {
  counts: Record<string, number>;
  durability: Record<string, number>;
  hotbar: Array<string | null>;
  selected: number;
  equipment?: Partial<Record<EquipSlot, string>>;
}

export interface PlayerData {
  position: Vec3Data;
  rotation: { yaw: number; pitch: number };
  health: number;
  hunger: number;
  stamina: number;
  experience: number;
  level: number;
  spawn: Vec3Data;
}

export interface QuestData {
  index: number;
  progress: Record<string, number>;
}

export interface WorldSave {
  format: "emberworld";
  version: 1;
  meta: WorldMeta;
  player: PlayerData;
  inventory: InventoryData;
  overrides: Array<[string, number]>;
  timeOfDay: number;
  quest: QuestData;
}

export interface RaycastHit {
  block: { x: number; y: number; z: number };
  adjacent: { x: number; y: number; z: number };
  id: number;
  distance: number;
}

export interface SoundEvent {
  label: string;
  category: "step" | "break" | "place" | "hit" | "ui" | "ambient";
}

export const DEFAULT_SETTINGS: Settings = {
  renderDistance: 3,
  fov: 75,
  shadows: true,
  brightness: 125,
  sensitivity: 50,
  volume: 70,
  highContrast: false,
  reducedMotion: false,
  subtitles: true,
  uiScale: 100,
};
