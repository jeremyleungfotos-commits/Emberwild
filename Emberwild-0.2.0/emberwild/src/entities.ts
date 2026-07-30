import {
  BoxGeometry,
  Color,
  Group,
  Mesh,
  MeshLambertMaterial,
  MeshStandardMaterial,
  Scene,
  Vector3,
} from "three";
import { BlockId } from "./content";
import { hash2 } from "./noise";
import type { BiomeId, Difficulty } from "./types";
import type { VoxelWorld } from "./voxelWorld";

export type CreatureType =
  | "mosskip"
  | "sunhorn"
  | "thornboar"
  | "emberhen"
  | "dunehopper"
  | "mirefrog"
  | "riverglint"
  | "burrower"
  | "skyfinch"
  | "frostback"
  | "lumenmoth"
  | "forgeguard"
  | "gloamling"
  | "bonewarden"
  | "weblurker"
  | "burstcap"
  | "mireslime"
  | "ashwraith"
  | "nightwing"
  | "tidewalker";

export type CreatureCategory = "passive" | "neutral" | "hostile";
type CreatureModel = "quadruped" | "biped" | "bird" | "crawler" | "slime" | "fish" | "golem" | "moth";
type CreatureBehavior = "wander" | "melee" | "ranged" | "burst";

export interface CreatureDefinition {
  id: CreatureType;
  name: string;
  category: CreatureCategory;
  model: CreatureModel;
  behavior: CreatureBehavior;
  habitats: BiomeId[];
  health: number;
  speed: number;
  damage: number;
  scale: number;
  colors: [number, number, number];
  drop: { item: string; min: number; max: number };
  flying?: boolean;
  water?: boolean;
  nightOnly?: boolean;
}

const creature = (
  id: CreatureType,
  name: string,
  category: CreatureCategory,
  model: CreatureModel,
  behavior: CreatureBehavior,
  habitats: BiomeId[],
  health: number,
  speed: number,
  damage: number,
  scale: number,
  colors: [number, number, number],
  drop: { item: string; min: number; max: number },
  extra: Partial<CreatureDefinition> = {},
): CreatureDefinition => ({
  id,
  name,
  category,
  model,
  behavior,
  habitats,
  health,
  speed,
  damage,
  scale,
  colors,
  drop,
  ...extra,
});

export const CREATURE_DEFINITIONS: Record<CreatureType, CreatureDefinition> = {
  mosskip: creature("mosskip", "Mooshüpfer", "passive", "quadruped", "wander", ["sunmeadow", "emberfen"], 12, 0.9, 0, 0.82, [0x5e9669, 0x83bd78, 0xf1c65b], { item: "wool", min: 1, max: 3 }),
  sunhorn: creature("sunhorn", "Sonnenhorn", "passive", "quadruped", "wander", ["sunmeadow", "verdantwilds"], 24, 0.72, 0, 1.18, [0x9d7252, 0xe4c485, 0x3c3029], { item: "meadow_milk", min: 1, max: 2 }),
  thornboar: creature("thornboar", "Dornkeiler", "neutral", "quadruped", "melee", ["sunmeadow", "ashlands", "verdantwilds"], 22, 1.25, 7, 1.0, [0x7d5544, 0xc59b75, 0xe7ddc0], { item: "raw_meat", min: 2, max: 3 }),
  emberhen: creature("emberhen", "Gluthuhn", "passive", "bird", "wander", ["sunmeadow", "amberreach"], 8, 1.05, 0, 0.62, [0xe8c890, 0xd96745, 0xffe884], { item: "bird_egg", min: 1, max: 2 }),
  dunehopper: creature("dunehopper", "Dünenspringer", "passive", "quadruped", "wander", ["amberreach", "azurecoast"], 9, 1.45, 0, 0.55, [0xc8915f, 0xf2d39d, 0x4d382c], { item: "leather", min: 1, max: 1 }),
  mirefrog: creature("mirefrog", "Moorfrosch", "passive", "quadruped", "wander", ["emberfen", "azurecoast"], 10, 1.0, 0, 0.52, [0x5da469, 0x9dd67b, 0xf0c94d], { item: "slime_gel", min: 1, max: 2 }),
  riverglint: creature("riverglint", "Flussglanz", "passive", "fish", "wander", ["azurecoast", "emberfen"], 8, 1.1, 0, 0.58, [0x58acc4, 0xb9ebe5, 0xf6c55c], { item: "shell", min: 1, max: 2 }, { water: true }),
  burrower: creature("burrower", "Schuppenwühler", "passive", "quadruped", "wander", ["ashlands", "amberreach"], 18, 0.75, 0, 0.72, [0x8c715f, 0xc6a67f, 0x51443e], { item: "scale", min: 1, max: 2 }),
  skyfinch: creature("skyfinch", "Himmelsfink", "passive", "bird", "wander", ["crystalhighlands", "verdantwilds"], 7, 1.4, 0, 0.48, [0x5c99d9, 0xf1d76c, 0xffffff], { item: "feather", min: 1, max: 2 }, { flying: true }),
  frostback: creature("frostback", "Reifrücken", "neutral", "quadruped", "melee", ["frostveil"], 36, 1.0, 11, 1.35, [0xdce9e7, 0x8eb0b0, 0x28393d], { item: "leather", min: 2, max: 4 }),
  lumenmoth: creature("lumenmoth", "Lumenfalter", "neutral", "moth", "wander", ["verdantwilds", "crystalhighlands", "sunmeadow"], 10, 1.25, 3, 0.55, [0xe4b942, 0x433a31, 0xbaffee], { item: "honey_resin", min: 1, max: 3 }, { flying: true }),
  forgeguard: creature("forgeguard", "Schmiedewächter", "neutral", "golem", "melee", ["sunmeadow", "ashlands"], 70, 0.62, 17, 1.45, [0x84909b, 0xbcc4c8, 0xff854c], { item: "forged_ingot", min: 2, max: 5 }),
  gloamling: creature("gloamling", "Gloamling", "hostile", "biped", "melee", ["sunmeadow", "verdantwilds", "frostveil"], 20, 1.75, 10, 0.95, [0x343244, 0x5c526b, 0xff6937], { item: "ember_core", min: 1, max: 2 }, { nightOnly: true }),
  bonewarden: creature("bonewarden", "Knochenwächter", "hostile", "biped", "ranged", ["amberreach", "crystalhighlands", "sunmeadow"], 18, 1.25, 9, 0.95, [0xd9d0b8, 0x7d786d, 0x6fd8dd], { item: "bone", min: 1, max: 3 }, { nightOnly: true }),
  weblurker: creature("weblurker", "Netzschleicher", "hostile", "crawler", "melee", ["verdantwilds", "emberfen"], 17, 2.05, 8, 0.88, [0x352d3e, 0x6d536f, 0xe95a77], { item: "string", min: 1, max: 3 }, { nightOnly: true }),
  burstcap: creature("burstcap", "Knallkappe", "hostile", "biped", "burst", ["sunmeadow", "verdantwilds", "ashlands"], 22, 1.35, 26, 0.94, [0x4f9a63, 0x2d5c40, 0xffd35e], { item: "plant_fiber", min: 2, max: 4 }, { nightOnly: true }),
  mireslime: creature("mireslime", "Moorschleim", "hostile", "slime", "melee", ["emberfen", "azurecoast"], 16, 1.1, 7, 0.9, [0x4c9b72, 0x8bd68f, 0xc2ffbd], { item: "slime_gel", min: 1, max: 4 }, { nightOnly: true }),
  ashwraith: creature("ashwraith", "Aschengeist", "hostile", "biped", "ranged", ["ashlands", "amberreach"], 26, 1.6, 12, 1.02, [0x3b3841, 0x76686b, 0xff8a54], { item: "coal_shard", min: 2, max: 4 }, { flying: true, nightOnly: true }),
  nightwing: creature("nightwing", "Nachtflügel", "hostile", "bird", "melee", ["crystalhighlands", "frostveil", "verdantwilds"], 14, 2.2, 8, 0.72, [0x302d4f, 0x655c91, 0x9d83ff], { item: "scale", min: 1, max: 3 }, { flying: true, nightOnly: true }),
  tidewalker: creature("tidewalker", "Gezeitenläufer", "hostile", "biped", "melee", ["azurecoast", "emberfen"], 24, 1.25, 11, 1.0, [0x3d7581, 0x6ea69b, 0x9debd8], { item: "shell", min: 1, max: 3 }, { water: true, nightOnly: true }),
};

interface Creature {
  id: number;
  definition: CreatureDefinition;
  root: Group;
  health: number;
  angle: number;
  attackCooldown: number;
  phase: number;
  provoked: boolean;
  burstCharge: number;
  hitFlash: number;
}

export interface CreatureDefeat {
  type: CreatureType;
  drop: { item: string; count: number };
  position: Vector3;
}

export class CreatureManager {
  private readonly scene: Scene;
  private readonly world: VoxelWorld;
  private readonly creatures: Creature[] = [];
  private spawnClock = 0;
  private nextId = 1;

  constructor(scene: Scene, world: VoxelWorld) {
    this.scene = scene;
    this.world = world;
  }

  update(
    dt: number,
    elapsed: number,
    player: Vector3,
    isNight: boolean,
    difficulty: Difficulty,
    onDamage: (amount: number, label: string) => void,
  ): void {
    this.spawnClock += dt;
    if (this.spawnClock > 1.8) {
      this.spawnClock = 0;
      this.trySpawn(player, isNight, difficulty);
    }

    for (let index = this.creatures.length - 1; index >= 0; index -= 1) {
      const active = this.creatures[index];
      const definition = active.definition;
      const position = active.root.position;
      const distance = position.distanceTo(player);
      active.attackCooldown = Math.max(0, active.attackCooldown - dt);
      active.hitFlash = Math.max(0, active.hitFlash - dt);
      active.phase += dt;
      active.root.scale.setScalar(definition.scale * (active.hitFlash > 0 ? 1.12 : 1));

      if (distance > 58) {
        this.remove(index);
        continue;
      }
      if (definition.category === "hostile" && (difficulty === "peaceful" || (definition.nightOnly && !isNight))) {
        active.root.scale.multiplyScalar(Math.max(0.01, 1 - dt * 1.8));
        if (active.root.scale.x < 0.08) this.remove(index);
        continue;
      }

      const aggressive = definition.category === "hostile" || (definition.category === "neutral" && active.provoked);
      if (definition.water) {
        this.updateWaterCreature(active, dt, elapsed, player, aggressive, difficulty, onDamage);
      } else if (aggressive) {
        const removed = this.updateAggressive(active, index, dt, player, difficulty, onDamage);
        if (removed) continue;
      } else {
        this.updatePassive(active, dt, elapsed, player);
      }
      this.updateHeight(active, dt, elapsed);
      this.animate(active, elapsed);
    }
  }

  attack(origin: Vector3, direction: Vector3, range: number, damage: number): CreatureDefeat | null {
    let best: { creature: Creature; index: number; distance: number } | null = null;
    this.creatures.forEach((active, index) => {
      const center = active.root.position.clone().add(new Vector3(0, active.definition.scale * 0.75, 0));
      const toCreature = center.sub(origin);
      const projection = toCreature.dot(direction);
      if (projection < 0 || projection > range) return;
      const miss = toCreature.sub(direction.clone().multiplyScalar(projection)).length();
      if (miss > Math.max(0.58, active.definition.scale * 0.82)) return;
      if (!best || projection < best.distance) best = { creature: active, index, distance: projection };
    });
    if (!best) return null;
    const hit = best as { creature: Creature; index: number; distance: number };
    hit.creature.health -= damage;
    hit.creature.provoked = true;
    hit.creature.hitFlash = 0.1;
    if (hit.creature.health > 0) return null;
    const definition = hit.creature.definition;
    const count = definition.drop.min + Math.floor(hash2(hit.creature.id, this.world.generator.seed, 0x91) * (definition.drop.max - definition.drop.min + 1));
    const result: CreatureDefeat = {
      type: definition.id,
      drop: { item: definition.drop.item, count },
      position: hit.creature.root.position.clone(),
    };
    this.remove(hit.index);
    return result;
  }

  aimedCreature(origin: Vector3, direction: Vector3, range: number): string | null {
    let closest = Number.POSITIVE_INFINITY;
    let label: string | null = null;
    this.creatures.forEach((active) => {
      const toCreature = active.root.position.clone().add(new Vector3(0, active.definition.scale * 0.75, 0)).sub(origin);
      const projection = toCreature.dot(direction);
      if (projection < 0 || projection > range) return;
      const miss = toCreature.sub(direction.clone().multiplyScalar(projection)).length();
      if (miss < Math.max(0.58, active.definition.scale * 0.82) && projection < closest) {
        closest = projection;
        label = `${active.definition.name} · ${Math.max(0, Math.ceil(active.health))}/${active.definition.health}`;
      }
    });
    return label;
  }

  dispose(): void {
    for (let index = this.creatures.length - 1; index >= 0; index -= 1) this.remove(index);
  }

  private trySpawn(player: Vector3, isNight: boolean, difficulty: Difficulty): void {
    if (this.creatures.length >= 16) return;
    const serial = this.nextId;
    const angle = hash2(serial, this.world.generator.seed, 17) * Math.PI * 2;
    const distance = 11 + hash2(serial, 91, this.world.generator.seed) * 19;
    const x = player.x + Math.sin(angle) * distance;
    const z = player.z + Math.cos(angle) * distance;
    const ground = this.world.findGround(x, z);
    if (ground < 1 || ground > 52) return;
    const atFeet = this.world.getBlock(x, ground, z);
    const water = atFeet === BlockId.Water;
    const biome = this.world.generator.biomeAt(x, z);
    const definition = this.pickDefinition(serial, biome, water, isNight, difficulty);
    if (!definition || Boolean(definition.water) !== water) return;
    if (!water && atFeet !== BlockId.Air) return;

    const root = this.createModel(definition);
    root.position.set(x, ground + (definition.water ? 0.25 : definition.flying ? 3.4 : 0), z);
    this.scene.add(root);
    this.creatures.push({
      id: serial,
      definition,
      root,
      health: definition.health,
      angle,
      attackCooldown: 0,
      phase: hash2(serial, 7, 11) * Math.PI * 2,
      provoked: false,
      burstCharge: 0,
      hitFlash: 0,
    });
    this.nextId += 1;
  }

  private pickDefinition(
    serial: number,
    biome: BiomeId,
    water: boolean,
    isNight: boolean,
    difficulty: Difficulty,
  ): CreatureDefinition | null {
    let pool = Object.values(CREATURE_DEFINITIONS).filter((definition) =>
      definition.habitats.includes(biome) && Boolean(definition.water) === water,
    );
    if (difficulty === "peaceful") pool = pool.filter((definition) => definition.category !== "hostile");
    else if (isNight) {
      const hostiles = pool.filter((definition) => definition.category === "hostile");
      const peaceful = pool.filter((definition) => definition.category !== "hostile");
      pool = hash2(serial, 55, this.world.generator.seed) > 0.3 && hostiles.length > 0 ? hostiles : peaceful;
    } else {
      pool = pool.filter((definition) => definition.category !== "hostile" && !definition.nightOnly);
    }
    if (pool.length === 0) return null;
    return pool[Math.floor(hash2(serial, 133, this.world.generator.seed) * pool.length)];
  }

  private updateAggressive(
    active: Creature,
    index: number,
    dt: number,
    player: Vector3,
    difficulty: Difficulty,
    onDamage: (amount: number, label: string) => void,
  ): boolean {
    const definition = active.definition;
    const position = active.root.position;
    const distance = position.distanceTo(player);
    const toward = player.clone().sub(position).setY(0);
    if (toward.lengthSq() > 0.01) toward.normalize();

    if (definition.behavior === "ranged") {
      if (distance > 8) position.addScaledVector(toward, definition.speed * dt);
      if (distance < 4.5) position.addScaledVector(toward, -definition.speed * 0.7 * dt);
      if (distance < 10 && active.attackCooldown <= 0) {
        onDamage(this.scaledDamage(definition.damage, difficulty), `${definition.name} trifft dich aus der Distanz`);
        active.attackCooldown = 1.8;
      }
    } else if (definition.behavior === "burst") {
      if (distance < 2.6) {
        active.burstCharge += dt;
        active.root.scale.setScalar(definition.scale * (1 + active.burstCharge * 0.18));
        if (active.burstCharge >= 1.05) {
          onDamage(this.scaledDamage(definition.damage, difficulty), `${definition.name} entlädt eine Druckwelle`);
          this.remove(index);
          return true;
        }
      } else {
        active.burstCharge = Math.max(0, active.burstCharge - dt * 0.8);
        if (distance < 18) position.addScaledVector(toward, definition.speed * dt);
      }
    } else {
      if (distance < 21 && distance > 1.15) position.addScaledVector(toward, definition.speed * dt);
      if (distance < 1.7 * definition.scale && active.attackCooldown <= 0) {
        onDamage(this.scaledDamage(definition.damage, difficulty), `${definition.name} greift dich an`);
        active.attackCooldown = 1.15;
      }
    }
    active.root.rotation.y = Math.atan2(toward.x, toward.z);
    return false;
  }

  private updatePassive(active: Creature, dt: number, elapsed: number, player: Vector3): void {
    const position = active.root.position;
    const distance = position.distanceTo(player);
    if (distance < 3.1 && active.definition.category === "passive") {
      const away = position.clone().sub(player).setY(0).normalize();
      position.addScaledVector(away, active.definition.speed * 1.8 * dt);
      active.root.rotation.y = Math.atan2(away.x, away.z);
    } else {
      active.angle += (hash2(active.id, Math.floor(elapsed / 2.8), 81) - 0.5) * dt * 0.9;
      position.x += Math.sin(active.angle) * active.definition.speed * dt;
      position.z += Math.cos(active.angle) * active.definition.speed * dt;
      active.root.rotation.y = active.angle;
    }
  }

  private updateWaterCreature(
    active: Creature,
    dt: number,
    elapsed: number,
    player: Vector3,
    aggressive: boolean,
    difficulty: Difficulty,
    onDamage: (amount: number, label: string) => void,
  ): void {
    const position = active.root.position;
    const distance = position.distanceTo(player);
    if (aggressive && distance < 13) {
      const toward = player.clone().sub(position).normalize();
      position.addScaledVector(toward, active.definition.speed * dt);
      active.root.rotation.y = Math.atan2(toward.x, toward.z);
      if (distance < 1.8 && active.attackCooldown <= 0) {
        onDamage(this.scaledDamage(active.definition.damage, difficulty), `${active.definition.name} greift aus dem Wasser an`);
        active.attackCooldown = 1.25;
      }
    } else {
      active.angle += (hash2(active.id, Math.floor(elapsed / 3), 37) - 0.5) * dt;
      position.x += Math.sin(active.angle) * active.definition.speed * dt;
      position.z += Math.cos(active.angle) * active.definition.speed * dt;
      active.root.rotation.y = active.angle;
    }
    const current = this.world.getBlock(position.x, position.y + 0.4, position.z);
    if (current !== BlockId.Water) {
      const ground = this.world.findGround(position.x, position.z);
      position.y += (ground + 0.2 - position.y) * Math.min(1, dt * 4);
    } else {
      position.y += Math.sin(elapsed * 1.8 + active.phase) * dt * 0.25;
    }
  }

  private updateHeight(active: Creature, dt: number, elapsed: number): void {
    if (active.definition.water) return;
    const position = active.root.position;
    const ground = this.world.findGround(position.x, position.z);
    if (active.definition.flying) {
      const target = ground + 3.4 + Math.sin(elapsed * 1.7 + active.phase) * 0.8;
      position.y += (target - position.y) * Math.min(1, dt * 2.4);
    } else {
      const bounce = active.definition.model === "slime" || active.definition.id === "mirefrog"
        ? Math.abs(Math.sin(elapsed * 3.2 + active.phase)) * 0.22
        : 0;
      position.y += (ground + bounce - position.y) * Math.min(1, dt * 8);
    }
  }

  private animate(active: Creature, elapsed: number): void {
    const stride = Math.sin(elapsed * active.definition.speed * 5 + active.phase);
    active.root.traverse((object) => {
      if (object.name.startsWith("leg-")) {
        const index = Number(object.name.slice(4)) || 0;
        object.rotation.x = stride * (index % 2 === 0 ? 0.45 : -0.45);
      } else if (object.name.startsWith("wing-")) {
        const index = Number(object.name.slice(5)) || 0;
        object.rotation.z = stride * (index % 2 === 0 ? 0.48 : -0.48);
      }
    });
    if (active.definition.model === "slime") {
      active.root.scale.y = active.definition.scale * (0.86 + Math.abs(stride) * 0.22);
    }
  }

  private scaledDamage(base: number, difficulty: Difficulty): number {
    return Math.max(1, base * (difficulty === "hard" ? 1.35 : difficulty === "easy" ? 0.68 : 1));
  }

  private createModel(definition: CreatureDefinition): Group {
    const root = new Group();
    root.name = definition.name;
    const primary = new MeshLambertMaterial({ color: definition.colors[0] });
    const secondary = new MeshLambertMaterial({ color: definition.colors[1] });
    const accent = new MeshStandardMaterial({
      color: definition.colors[2],
      emissive: new Color(definition.colors[2]).multiplyScalar(definition.category === "hostile" || definition.flying ? 0.35 : 0.08),
      emissiveIntensity: 0.7,
      roughness: 0.55,
    });
    const dark = new MeshLambertMaterial({ color: 0x242833 });
    const addBox = (
      name: string,
      size: [number, number, number],
      position: [number, number, number],
      material: MeshLambertMaterial | MeshStandardMaterial,
    ): Mesh => {
      const mesh = new Mesh(new BoxGeometry(...size), material);
      mesh.name = name;
      mesh.position.set(...position);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      root.add(mesh);
      return mesh;
    };

    if (definition.model === "biped" || definition.model === "golem") {
      const golem = definition.model === "golem";
      addBox("body", [golem ? 0.95 : 0.72, golem ? 1.0 : 0.82, golem ? 0.5 : 0.42], [0, golem ? 1.15 : 1.0, 0], primary);
      addBox("head", [golem ? 0.76 : 0.58, golem ? 0.62 : 0.58, golem ? 0.62 : 0.55], [0, golem ? 1.93 : 1.68, -0.04], secondary);
      addBox("eye-a", [0.1, 0.1, 0.05], [-0.16, golem ? 2.0 : 1.75, -0.34], accent);
      addBox("eye-b", [0.1, 0.1, 0.05], [0.16, golem ? 2.0 : 1.75, -0.34], accent);
      [-1, 1].forEach((side, index) => {
        addBox(`leg-${index}`, [0.24, golem ? 0.8 : 0.66, 0.26], [side * 0.22, golem ? 0.42 : 0.34, 0], primary);
        addBox(`arm-${index}`, [golem ? 0.25 : 0.18, golem ? 0.92 : 0.74, 0.22], [side * (golem ? 0.62 : 0.48), golem ? 1.1 : 1.04, 0], secondary);
      });
      if (definition.id === "bonewarden") {
        addBox("bow", [0.07, 0.9, 0.07], [0.52, 1.1, -0.28], accent).rotation.z = 0.35;
      }
      if (definition.id === "burstcap") {
        addBox("cap", [0.88, 0.2, 0.88], [0, 2.02, 0], accent);
      }
    } else if (definition.model === "quadruped") {
      addBox("body", [1.15, 0.62, 0.7], [0, 0.72, 0.05], primary);
      addBox("head", [0.58, 0.56, 0.58], [0, 0.9, -0.62], secondary);
      addBox("snout", [0.38, 0.26, 0.22], [0, 0.79, -0.99], secondary);
      addBox("eye-a", [0.08, 0.08, 0.04], [-0.16, 1.0, -0.92], dark);
      addBox("eye-b", [0.08, 0.08, 0.04], [0.16, 1.0, -0.92], dark);
      [-0.4, 0.4].forEach((x, xi) => {
        [-0.23, 0.33].forEach((z, zi) => addBox(`leg-${xi * 2 + zi}`, [0.18, 0.5, 0.18], [x, 0.28, z], primary));
      });
      if (["sunhorn", "thornboar", "frostback"].includes(definition.id)) {
        addBox("horn-a", [0.1, 0.35, 0.1], [-0.25, 1.22, -0.75], accent).rotation.z = -0.35;
        addBox("horn-b", [0.1, 0.35, 0.1], [0.25, 1.22, -0.75], accent).rotation.z = 0.35;
      }
      if (definition.id === "burrower") {
        for (let index = 0; index < 4; index += 1) addBox(`scale-${index}`, [0.22, 0.12, 0.52], [(index - 1.5) * 0.25, 1.05, 0.1], accent);
      }
    } else if (definition.model === "bird" || definition.model === "moth") {
      const moth = definition.model === "moth";
      addBox("body", [moth ? 0.42 : 0.48, moth ? 0.58 : 0.5, moth ? 0.42 : 0.44], [0, 0.75, 0], primary);
      addBox("head", [0.38, 0.35, 0.38], [0, 1.12, -0.13], secondary);
      addBox("beak", [0.18, 0.12, 0.22], [0, 1.08, -0.41], accent);
      const wingA = addBox("wing-0", [0.78, 0.08, 0.52], [-0.49, 0.83, 0.08], accent);
      const wingB = addBox("wing-1", [0.78, 0.08, 0.52], [0.49, 0.83, 0.08], accent);
      wingA.rotation.z = 0.18;
      wingB.rotation.z = -0.18;
      if (!moth) {
        addBox("leg-0", [0.08, 0.28, 0.08], [-0.12, 0.39, 0], primary);
        addBox("leg-1", [0.08, 0.28, 0.08], [0.12, 0.39, 0], primary);
      }
    } else if (definition.model === "crawler") {
      addBox("body", [0.9, 0.38, 1.0], [0, 0.48, 0.08], primary);
      addBox("head", [0.62, 0.48, 0.58], [0, 0.52, -0.63], secondary);
      addBox("eye-a", [0.12, 0.1, 0.05], [-0.17, 0.63, -0.94], accent);
      addBox("eye-b", [0.12, 0.1, 0.05], [0.17, 0.63, -0.94], accent);
      for (let index = 0; index < 8; index += 1) {
        const side = index < 4 ? -1 : 1;
        const row = index % 4;
        const leg = addBox(`leg-${index}`, [0.72, 0.1, 0.12], [side * 0.68, 0.34, -0.42 + row * 0.28], primary);
        leg.rotation.z = side * 0.24;
      }
    } else if (definition.model === "slime") {
      addBox("body", [1.0, 0.9, 1.0], [0, 0.52, 0], primary);
      addBox("core", [0.54, 0.48, 0.54], [0, 0.54, -0.18], secondary);
      addBox("eye-a", [0.12, 0.14, 0.05], [-0.22, 0.68, -0.52], accent);
      addBox("eye-b", [0.12, 0.14, 0.05], [0.22, 0.68, -0.52], accent);
    } else if (definition.model === "fish") {
      addBox("body", [0.62, 0.48, 1.05], [0, 0.58, 0], primary);
      const tail = addBox("tail", [0.08, 0.72, 0.58], [0, 0.58, 0.76], accent);
      tail.rotation.z = Math.PI / 4;
      addBox("eye-a", [0.08, 0.08, 0.04], [-0.18, 0.68, -0.54], dark);
      addBox("eye-b", [0.08, 0.08, 0.04], [0.18, 0.68, -0.54], dark);
    }

    root.scale.setScalar(definition.scale);
    return root;
  }

  private remove(index: number): void {
    const active = this.creatures[index];
    if (!active) return;
    this.scene.remove(active.root);
    const materials = new Set<MeshLambertMaterial | MeshStandardMaterial>();
    active.root.traverse((object) => {
      if (!(object instanceof Mesh)) return;
      object.geometry.dispose();
      const entries = Array.isArray(object.material) ? object.material : [object.material];
      entries.forEach((material) => materials.add(material as MeshLambertMaterial | MeshStandardMaterial));
    });
    materials.forEach((material) => material.dispose());
    this.creatures.splice(index, 1);
  }
}
