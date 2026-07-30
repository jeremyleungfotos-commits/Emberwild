import {
  BoxGeometry,
  CanvasTexture,
  Color,
  DynamicDrawUsage,
  Group,
  InstancedMesh,
  Matrix4,
  MeshLambertMaterial,
  NearestFilter,
  PlaneGeometry,
  Quaternion,
  Scene,
  SRGBColorSpace,
  Vector3,
} from "three";
import { BIOMES, BLOCKS, BlockId } from "./content";
import { floorDiv, hash3 } from "./noise";
import type { BlockMaterial } from "./textures";
import type { RaycastHit } from "./types";
import { CHUNK_SIZE, WORLD_MAX_Y, WORLD_MIN_Y, WorldGenerator } from "./worldgen";

interface ChunkVisual {
  key: string;
  cx: number;
  cz: number;
  group: Group;
}

const DIRECTIONS = [
  [1, 0, 0],
  [-1, 0, 0],
  [0, 1, 0],
  [0, -1, 0],
  [0, 0, 1],
  [0, 0, -1],
] as const;

function blockKey(x: number, y: number, z: number): string {
  return `${x},${y},${z}`;
}

function chunkKey(cx: number, cz: number): string {
  return `${cx},${cz}`;
}

export class VoxelWorld {
  readonly generator: WorldGenerator;
  readonly overrides = new Map<string, number>();
  readonly root = new Group();
  private readonly scene: Scene;
  private readonly materials: Map<BlockId, BlockMaterial>;
  private readonly geometry = new BoxGeometry(1, 1, 1);
  private readonly grassGeometry = new PlaneGeometry(0.88, 1.05).translate(0, 0.525, 0);
  private readonly grassMaterial = this.createFoliageMaterial(false);
  private readonly flowerMaterial = this.createFoliageMaterial(true);
  private readonly chunks = new Map<string, ChunkVisual>();
  private queue: Array<{ cx: number; cz: number; distance: number }> = [];
  private centerChunk = { x: Number.NaN, z: Number.NaN };
  private renderDistance = 2;
  private readonly matrix = new Matrix4();
  private readonly color = new Color();
  private readonly rotation = new Quaternion();

  constructor(scene: Scene, seed: number, materials: Map<BlockId, BlockMaterial>, overrides?: Array<[string, number]>) {
    this.scene = scene;
    this.materials = materials;
    this.generator = new WorldGenerator(seed);
    this.root.name = "voxel-world";
    this.scene.add(this.root);
    overrides?.forEach(([key, value]) => this.overrides.set(key, value));
  }

  getBlock(x: number, y: number, z: number): BlockId {
    const ix = Math.floor(x);
    const iy = Math.floor(y);
    const iz = Math.floor(z);
    const override = this.overrides.get(blockKey(ix, iy, iz));
    return (override ?? this.generator.getNaturalBlock(ix, iy, iz)) as BlockId;
  }

  setBlock(x: number, y: number, z: number, id: BlockId): void {
    const ix = Math.floor(x);
    const iy = Math.floor(y);
    const iz = Math.floor(z);
    if (iy < WORLD_MIN_Y || iy > WORLD_MAX_Y) return;
    const key = blockKey(ix, iy, iz);
    const natural = this.generator.getNaturalBlock(ix, iy, iz);
    if (id === natural) this.overrides.delete(key);
    else this.overrides.set(key, id);
    this.rebuildAt(ix, iz);
  }

  isSolid(x: number, y: number, z: number): boolean {
    return BLOCKS[this.getBlock(x, y, z)].solid;
  }

  findGround(x: number, z: number): number {
    for (let y = WORLD_MAX_Y; y >= WORLD_MIN_Y; y -= 1) {
      const id = this.getBlock(x, y, z);
      if (
        BLOCKS[id].solid
        && BLOCKS[id].style !== "leaf"
        && id !== BlockId.LumenCrystal
        && id !== BlockId.Cactus
      ) return y + 1;
    }
    return WORLD_MAX_Y;
  }

  primeAround(x: number, z: number, radius = 1): void {
    const centerX = floorDiv(Math.floor(x), CHUNK_SIZE);
    const centerZ = floorDiv(Math.floor(z), CHUNK_SIZE);
    for (let dz = -radius; dz <= radius; dz += 1) {
      for (let dx = -radius; dx <= radius; dx += 1) {
        const cx = centerX + dx;
        const cz = centerZ + dz;
        if (!this.chunks.has(chunkKey(cx, cz))) this.buildChunk(cx, cz);
      }
    }
    this.centerChunk = { x: centerX, z: centerZ };
  }

  updateStreaming(x: number, z: number, radius: number): void {
    const centerX = floorDiv(Math.floor(x), CHUNK_SIZE);
    const centerZ = floorDiv(Math.floor(z), CHUNK_SIZE);
    const changed = centerX !== this.centerChunk.x || centerZ !== this.centerChunk.z || radius !== this.renderDistance;
    if (changed) {
      this.renderDistance = radius;
      this.centerChunk = { x: centerX, z: centerZ };
      const desired = new Set<string>();
      const queue: Array<{ cx: number; cz: number; distance: number }> = [];
      for (let dz = -radius; dz <= radius; dz += 1) {
        for (let dx = -radius; dx <= radius; dx += 1) {
          const cx = centerX + dx;
          const cz = centerZ + dz;
          const key = chunkKey(cx, cz);
          desired.add(key);
          if (!this.chunks.has(key)) queue.push({ cx, cz, distance: Math.hypot(dx, dz) });
        }
      }
      this.chunks.forEach((chunk, key) => {
        if (!desired.has(key)) {
          this.root.remove(chunk.group);
          this.chunks.delete(key);
        }
      });
      this.queue = queue.sort((a, b) => a.distance - b.distance);
    }
    const next = this.queue.shift();
    if (next && !this.chunks.has(chunkKey(next.cx, next.cz))) this.buildChunk(next.cx, next.cz);
  }

  raycast(origin: Vector3, direction: Vector3, maxDistance = 7): RaycastHit | null {
    const dir = direction.clone().normalize();
    let last = {
      x: Math.floor(origin.x),
      y: Math.floor(origin.y),
      z: Math.floor(origin.z),
    };
    for (let distance = 0.05; distance <= maxDistance; distance += 0.05) {
      const point = origin.clone().addScaledVector(dir, distance);
      const current = {
        x: Math.floor(point.x),
        y: Math.floor(point.y),
        z: Math.floor(point.z),
      };
      if (current.x === last.x && current.y === last.y && current.z === last.z) continue;
      const id = this.getBlock(current.x, current.y, current.z);
      if (id !== BlockId.Air && id !== BlockId.Water && BLOCKS[id].solid) {
        return { block: current, adjacent: last, id, distance };
      }
      last = current;
    }
    return null;
  }

  serializeOverrides(): Array<[string, number]> {
    return [...this.overrides.entries()];
  }

  dispose(): void {
    this.queue = [];
    this.chunks.clear();
    this.root.clear();
    this.scene.remove(this.root);
    this.geometry.dispose();
    this.grassGeometry.dispose();
    this.grassMaterial.map?.dispose();
    this.flowerMaterial.map?.dispose();
    this.grassMaterial.dispose();
    this.flowerMaterial.dispose();
  }

  private isExposed(x: number, y: number, z: number, id: BlockId): boolean {
    return DIRECTIONS.some(([dx, dy, dz]) => {
      const neighbor = this.getBlock(x + dx, y + dy, z + dz);
      if (neighbor === BlockId.Air) return true;
      if (id === BlockId.Water) return neighbor !== BlockId.Water;
      return Boolean(BLOCKS[neighbor].transparent && neighbor !== id);
    });
  }

  private buildChunk(cx: number, cz: number): void {
    const key = chunkKey(cx, cz);
    const old = this.chunks.get(key);
    if (old) this.root.remove(old.group);

    const positions = new Map<BlockId, Array<[number, number, number]>>();
    const startX = cx * CHUNK_SIZE;
    const startZ = cz * CHUNK_SIZE;
    for (let lx = 0; lx < CHUNK_SIZE; lx += 1) {
      for (let lz = 0; lz < CHUNK_SIZE; lz += 1) {
        const x = startX + lx;
        const z = startZ + lz;
        for (let y = WORLD_MIN_Y; y <= WORLD_MAX_Y; y += 1) {
          const id = this.getBlock(x, y, z);
          if (id === BlockId.Air || !this.isExposed(x, y, z, id)) continue;
          const list = positions.get(id) ?? [];
          list.push([x, y, z]);
          positions.set(id, list);
        }
      }
    }

    const group = new Group();
    group.name = `chunk-${key}`;
    positions.forEach((entries, id) => {
      const material = this.materials.get(id);
      if (!material || entries.length === 0) return;
      const mesh = new InstancedMesh(this.geometry, material, entries.length);
      mesh.name = `${key}-${BLOCKS[id].key}`;
      mesh.castShadow = id !== BlockId.Water && id !== BlockId.Amberleaf;
      mesh.receiveShadow = id !== BlockId.Water;
      mesh.instanceMatrix.setUsage(DynamicDrawUsage);
      entries.forEach(([x, y, z], index) => {
        if (id === BlockId.Water) {
          this.matrix.makeScale(1, 0.86, 1);
          this.matrix.setPosition(x + 0.5, y + 0.43, z + 0.5);
        } else {
          this.matrix.makeTranslation(x + 0.5, y + 0.5, z + 0.5);
        }
        mesh.setMatrixAt(index, this.matrix);
        const variation = 0.84 + hash3(x, y, z, this.generator.seed) * 0.2;
        this.color.setRGB(variation, variation, variation);
        mesh.setColorAt(index, this.color);
      });
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
      mesh.computeBoundingSphere();
      group.add(mesh);
    });
    this.addFoliage(group, startX, startZ);
    this.chunks.set(key, { key, cx, cz, group });
    this.root.add(group);
  }

  private addFoliage(group: Group, startX: number, startZ: number): void {
    const grasses: Array<{ x: number; y: number; z: number; color: Color }> = [];
    const flowers: Array<{ x: number; y: number; z: number; color: Color }> = [];
    const eligible = new Set<BlockId>([
      BlockId.SunSod,
      BlockId.BogMoss,
      BlockId.VerdantSod,
      BlockId.FrostLoam,
      BlockId.Snow,
    ]);
    for (let lx = 0; lx < CHUNK_SIZE; lx += 1) {
      for (let lz = 0; lz < CHUNK_SIZE; lz += 1) {
        const x = startX + lx;
        const z = startZ + lz;
        if (this.generator.landmarkAt(x, z)) continue;
        const y = this.generator.heightAt(x, z);
        const surface = this.getBlock(x, y, z);
        if (!eligible.has(surface) || this.getBlock(x, y + 1, z) !== BlockId.Air) continue;
        const roll = hash3(x, y, z, this.generator.seed ^ 0x8a41);
        if (roll < 0.74) continue;
        const biome = BIOMES[this.generator.biomeAt(x, z)];
        const baseColor = new Color(BLOCKS[biome.surface].topColor ?? BLOCKS[biome.surface].accent);
        const entry = {
          x: x + 0.2 + hash3(x, y, z, this.generator.seed ^ 0x1133) * 0.6,
          y: y + 1.01,
          z: z + 0.2 + hash3(x, y, z, this.generator.seed ^ 0x3377) * 0.6,
          color: baseColor.offsetHSL((roll - 0.5) * 0.04, 0.05, (roll - 0.5) * 0.13),
        };
        if (roll > 0.94 && surface !== BlockId.Snow) {
          const flowerColors = [0xffd45e, 0xf17aa5, 0x79d7ff, 0xf4f0dc];
          entry.color.setHex(flowerColors[Math.floor(hash3(x, y, z, this.generator.seed ^ 0x7755) * flowerColors.length)]);
          flowers.push(entry);
        } else {
          grasses.push(entry);
        }
      }
    }
    this.addCrossInstances(group, grasses, this.grassMaterial, "wild-grass");
    this.addCrossInstances(group, flowers, this.flowerMaterial, "wild-flowers");
  }

  private addCrossInstances(
    group: Group,
    entries: Array<{ x: number; y: number; z: number; color: Color }>,
    material: MeshLambertMaterial,
    name: string,
  ): void {
    if (entries.length === 0) return;
    const first = new InstancedMesh(this.grassGeometry, material, entries.length);
    const second = new InstancedMesh(this.grassGeometry, material, entries.length);
    first.name = `${name}-a`;
    second.name = `${name}-b`;
    entries.forEach((entry, index) => {
      this.rotation.setFromAxisAngle(new Vector3(0, 1, 0), Math.PI / 4);
      this.matrix.compose(new Vector3(entry.x, entry.y, entry.z), this.rotation, new Vector3(1, 1, 1));
      first.setMatrixAt(index, this.matrix);
      this.rotation.setFromAxisAngle(new Vector3(0, 1, 0), -Math.PI / 4);
      this.matrix.compose(new Vector3(entry.x, entry.y, entry.z), this.rotation, new Vector3(1, 1, 1));
      second.setMatrixAt(index, this.matrix);
      first.setColorAt(index, entry.color);
      second.setColorAt(index, entry.color);
    });
    [first, second].forEach((mesh) => {
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
      mesh.computeBoundingSphere();
      mesh.receiveShadow = true;
      group.add(mesh);
    });
  }

  private createFoliageMaterial(flower: boolean): MeshLambertMaterial {
    const canvas = document.createElement("canvas");
    canvas.width = 16;
    canvas.height = 16;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas 2D ist nicht verfügbar.");
    ctx.clearRect(0, 0, 16, 16);
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(7, flower ? 6 : 2, 2, flower ? 10 : 14);
    ctx.fillRect(4, 8, 3, 6);
    ctx.fillRect(9, 5, 3, 9);
    ctx.fillRect(2, 11, 2, 4);
    ctx.fillRect(12, 10, 2, 5);
    if (flower) {
      ctx.fillRect(4, 2, 8, 5);
      ctx.fillRect(2, 4, 12, 2);
    }
    const texture = new CanvasTexture(canvas);
    texture.magFilter = NearestFilter;
    texture.minFilter = NearestFilter;
    texture.colorSpace = SRGBColorSpace;
    texture.generateMipmaps = false;
    return new MeshLambertMaterial({
      map: texture,
      transparent: true,
      alphaTest: 0.3,
      side: 2,
      vertexColors: true,
    });
  }

  private rebuildAt(x: number, z: number): void {
    const cx = floorDiv(x, CHUNK_SIZE);
    const cz = floorDiv(z, CHUNK_SIZE);
    const targets = [[cx, cz]];
    if (x % CHUNK_SIZE === 0) targets.push([cx - 1, cz]);
    if ((x + 1) % CHUNK_SIZE === 0) targets.push([cx + 1, cz]);
    if (z % CHUNK_SIZE === 0) targets.push([cx, cz - 1]);
    if ((z + 1) % CHUNK_SIZE === 0) targets.push([cx, cz + 1]);
    targets.forEach(([targetX, targetZ]) => {
      if (this.chunks.has(chunkKey(targetX, targetZ))) this.buildChunk(targetX, targetZ);
    });
  }
}
